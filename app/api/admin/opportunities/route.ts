
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getVerifiedOpportunityAdmin } from "@/lib/admin-auth";

type OpportunityInsert = {
  title: string;
  slug: string;
  organization: string;
  category: string[];
  country: string;
  field: string[];
  study_level: string[];
  funding: string | null;
  deadline: string | null;
  description: string;
  application_link: string;
  image_url: string | null;
  featured: boolean;
  publication_status: "published" | "scheduled" | "draft";
  publish_at: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function isOpportunityInsert(value: unknown): value is OpportunityInsert {
  if (!isRecord(value)) return false;

  return (
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    typeof value.slug === "string" &&
    value.slug.trim().length > 0 &&
    typeof value.organization === "string" &&
    isStringArray(value.category) &&
    typeof value.country === "string" &&
    isStringArray(value.field) &&
    isStringArray(value.study_level) &&
    (typeof value.funding === "string" || value.funding === null) &&
    (typeof value.deadline === "string" || value.deadline === null) &&
    typeof value.description === "string" &&
    typeof value.application_link === "string" &&
    (typeof value.image_url === "string" || value.image_url === null) &&
    typeof value.featured === "boolean" &&
    ["published", "scheduled", "draft"].includes(
      String(value.publication_status)
    ) &&
    (typeof value.publish_at === "string" || value.publish_at === null)
  );
}

export async function GET(request: NextRequest) {
  await connection();

  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 401 }
    );
  }

  try {
    const opportunities = await sql`
      SELECT
        id,
        title,
        organization,
        category,
        country,
        study_level,
        funding,
        deadline,
        image_url,
        featured,
        created_at,
        slug
      FROM "Opportunities"
      ORDER BY created_at DESC
    `;

    return NextResponse.json({ opportunities });
  } catch (error) {
    console.error("Admin opportunities fetch failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve opportunities." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  await connection();

  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 401 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (!isOpportunityInsert(body)) {
    return NextResponse.json(
      { error: "The opportunity data is incomplete or invalid." },
      { status: 400 }
    );
  }

  if (
    body.publication_status === "scheduled" &&
    !body.publish_at
  ) {
    return NextResponse.json(
      { error: "A publication date is required for scheduled opportunities." },
      { status: 400 }
    );
  }

  try {
    const result = await sql`
      INSERT INTO "Opportunities" (
        title,
        slug,
        organization,
        category,
        country,
        field,
        study_level,
        funding,
        deadline,
        description,
        application_link,
        image_url,
        featured,
        publication_status,
        publish_at
      )
      VALUES (
        ${body.title.trim()},
        ${body.slug.trim()},
        ${body.organization.trim()},
        ${body.category}::text[],
        ${body.country.trim()},
        ${body.field}::text[],
        ${JSON.stringify(body.study_level)},
        ${body.funding},
        ${body.deadline}::date,
        ${body.description},
        ${body.application_link},
        ${body.image_url},
        ${body.featured},
        ${body.publication_status},
        ${body.publish_at}::timestamptz
      )
      RETURNING
        id,
        title,
        slug,
        publication_status,
        publish_at,
        created_at
    `;

    return NextResponse.json(
      {
        message: "Opportunity added successfully.",
        opportunity: result[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin opportunity insertion failed:", error);

    return NextResponse.json(
      { error: "Unable to save the opportunity to the database." },
      { status: 500 }
    );
  }
}
