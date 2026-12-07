
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { getVerifiedOpportunityAdmin } from "@/lib/admin-auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type OpportunityUpdate = {
  title: string;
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

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function isOpportunityUpdate(value: unknown): value is OpportunityUpdate {
  if (!isRecord(value)) return false;

  return (
    typeof value.title === "string" &&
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

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  await connection();

  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid opportunity ID." },
      { status: 400 }
    );
  }

  try {
    const result = await sql`
      SELECT
        id,
        title,
        organization,
        category,
        country,
        study_level,
        field,
        funding,
        deadline,
        description,
        application_link,
        image_url,
        featured,
        publication_status,
        publish_at,
        created_at,
        slug
      FROM "Opportunities"
      WHERE id = ${id}::uuid
      LIMIT 1
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Opportunity not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ opportunity: result[0] });
  } catch (error) {
    console.error("Admin opportunity fetch failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve this opportunity." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  await connection();

  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid opportunity ID." },
      { status: 400 }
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

  if (!isRecord(body)) {
    return NextResponse.json(
      { error: "Invalid update data." },
      { status: 400 }
    );
  }

  try {
    // Preserve the existing Featured-only update used by the dashboard.
    if (
      Object.keys(body).length === 1 &&
      typeof body.featured === "boolean"
    ) {
      const result = await sql`
        UPDATE "Opportunities"
        SET featured = ${body.featured}
        WHERE id = ${id}::uuid
        RETURNING id, featured
      `;

      if (result.length === 0) {
        return NextResponse.json(
          { error: "Opportunity not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({ opportunity: result[0] });
    }

    if (!isOpportunityUpdate(body)) {
      return NextResponse.json(
        { error: "The opportunity update data is incomplete or invalid." },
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

    const result = await sql`
      UPDATE "Opportunities"
      SET
        title = ${body.title},
        organization = ${body.organization},
        category = ${body.category}::text[],
        country = ${body.country},
        field = ${body.field}::text[],
        study_level = ${JSON.stringify(body.study_level)},
        funding = ${body.funding},
        deadline = ${body.deadline}::date,
        description = ${body.description},
        application_link = ${body.application_link},
        image_url = ${body.image_url},
        featured = ${body.featured},
        publication_status = ${body.publication_status},
        publish_at = ${body.publish_at}::timestamptz,
        updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING id, title, featured, publication_status, publish_at
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Opportunity not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ opportunity: result[0] });
  } catch (error) {
    console.error("Admin opportunity update failed:", error);

    return NextResponse.json(
      { error: "Unable to update this opportunity." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  await connection();

  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid opportunity ID." },
      { status: 400 }
    );
  }

  try {
    const result = await sql`
      DELETE FROM "Opportunities"
      WHERE id = ${id}::uuid
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Opportunity not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, id: result[0].id });
  } catch (error) {
    console.error("Admin opportunity deletion failed:", error);

    return NextResponse.json(
      { error: "Unable to delete opportunity." },
      { status: 500 }
    );
  }
}
