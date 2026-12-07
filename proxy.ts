
import { NextRequest, NextResponse } from "next/server";
import { getOpportunityPath } from "@/lib/opportunity-path";
import { sql } from "@/lib/neon";

type OpportunityRecord = {
  id: string | number;
  slug: string | null;
  category: string[] | string | null;
};

async function findOpportunity(
  identifier: string
): Promise<OpportunityRecord | null> {
  try {
    const bySlug = await sql`
      SELECT id, slug, category
      FROM "Opportunities"
      WHERE slug = ${identifier}
      LIMIT 1
    `;

    if (bySlug.length > 0) {
      return bySlug[0] as OpportunityRecord;
    }

    // Support legacy URLs containing a numeric database ID.
    if (/^\d+$/.test(identifier)) {
      const byId = await sql`
        SELECT id, slug, category
        FROM "Opportunities"
        WHERE id::text = ${identifier}
        LIMIT 1
      `;

      if (byId.length > 0) {
        return byId[0] as OpportunityRecord;
      }
    }

    return null;
  } catch (error) {
    console.error("Neon opportunity lookup failed:", error);
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const identifier = request.nextUrl.pathname
    .split("/")
    .filter(Boolean)
    .slice(1)
    .join("/");

  if (!identifier) {
    return NextResponse.next();
  }

  let decodedIdentifier: string;

  try {
    decodedIdentifier = decodeURIComponent(identifier);
  } catch {
    return NextResponse.next();
  }

  const opportunity = await findOpportunity(decodedIdentifier);

  if (!opportunity) {
    return NextResponse.next();
  }

  const destination = getOpportunityPath(opportunity);

  // Do not redirect if the category is missing or unrecognised.
  if (destination.startsWith("/opportunity/")) {
    return NextResponse.next();
  }

  const target = new URL(destination, request.url);

  if (target.pathname === request.nextUrl.pathname) {
    return NextResponse.next();
  }

  return NextResponse.redirect(target, 308);
}

export const config = {
  matcher: ["/opportunity/:path*"],
};
