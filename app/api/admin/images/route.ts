
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getVerifiedOpportunityAdmin } from "@/lib/admin-auth";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";


const MAX_FILE_SIZE = 100 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function getR2Client() {
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 credentials are not configured.");
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    await connection();

    const admin = await getVerifiedOpportunityAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in again." },
        { status: 401 }
      );
    }

    const records = await sql`
      SELECT id, title, image_url, organization
      FROM "Opportunities"
      ORDER BY created_at DESC
    `;

    return NextResponse.json({
      success: true,
      records: records.map((record) => ({
        id: record.id,
        title: record.title || "Untitled opportunity",
        image_url: record.image_url || null,
        organization: record.organization || null,
      })),
    });
  } catch (error) {
    console.error("Admin image records error:", error);

    return NextResponse.json(
      { error: "Could not load opportunity images." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connection();

    const admin = await getVerifiedOpportunityAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in again." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const id = formData.get("id");
    const file = formData.get("file");

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "A valid opportunity ID is required." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES[file.type]) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP and GIF images are supported." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "The image must be smaller than or equal to 100 KB." },
        { status: 400 }
      );
    }

    const publicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/+$/, "");
    const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;

    if (!publicUrl || !bucketName) {
      return NextResponse.json(
        { error: "Cloudflare R2 bucket settings are not configured." },
        { status: 503 }
      );
    }

    const existing = await sql`
      SELECT id
      FROM "Opportunities"
      WHERE id::text = ${id}
      LIMIT 1
    `;

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Opportunity not found." },
        { status: 404 }
      );
    }

    const extension = ALLOWED_TYPES[file.type];
    const key = `opportunities/${crypto.randomUUID()}.${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const client = getR2Client();

    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: file.type,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );

    const imageUrl = `${publicUrl}/${key}`;

    await sql`
      UPDATE "Opportunities"
      SET image_url = ${imageUrl},
          updated_at = NOW()
      WHERE id::text = ${id}
    `;

    return NextResponse.json({
      success: true,
      image_url: imageUrl,
      message: "Image uploaded successfully.",
    });
  } catch (error) {
    console.error("Admin image upload error:", error);

    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 500 }
    );
  }
}
