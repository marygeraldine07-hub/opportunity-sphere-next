
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";

const PAGE_SIZE = 12;

type SortOption = "newest" | "oldest" | "deadline";

const CATEGORY_ALIASES: Record<string, [string, string]> = {
  scholarship: ["scholarship", ""],
  scholarships: ["scholarship", ""],
  job: ["job", ""],
  jobs: ["job", ""],
  internship: ["internship", ""],
  internships: ["internship", ""],
  grant: ["grant", ""],
  grants: ["grant", ""],
  fellowship: ["fellowship", ""],
  fellowships: ["fellowship", ""],
  conference: ["conference", ""],
  conferences: ["conference", ""],
  "course-training": ["course", "training"],
  "courses-training": ["course", "training"],
  "phd-research": ["phd", "research"],
  "phd": ["phd", "research"],
};

function getPositiveInteger(value: string | null, fallback: number): number {
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

function getSortOption(value: string | null): SortOption {
  if (value === "oldest" || value === "deadline") {
    return value;
  }

  return "newest";
}

export async function GET(request: NextRequest) {
  await connection();

  const params = request.nextUrl.searchParams;

  const requestedPage = getPositiveInteger(params.get("page"), 1);
  const search = (params.get("search") ?? "").trim();
  const country = (params.get("country") ?? "all").trim();
  const funding = (params.get("funding") ?? "all").trim();
  const sort = getSortOption(params.get("sort"));
  const includeExpired = params.get("includeExpired") === "true";

  const category = (params.get("category") ?? "")
    .trim()
    .toLowerCase();

  const categoryMatches = CATEGORY_ALIASES[category] ?? ["", ""];

  try {
    const countResult = await sql`
      SELECT COUNT(*) AS total
      FROM "Opportunities"
      WHERE
        publication_status = 'published'
        AND (
          publish_at IS NULL
          OR publish_at <= NOW()
        )
        AND (
          ${includeExpired}
          OR deadline IS NULL
          OR deadline >= (NOW() AT TIME ZONE 'Africa/Lagos')::date
        )
        AND (
          ${categoryMatches[0]} = ''
          OR EXISTS (
            SELECT 1
            FROM unnest(category) AS c(value)
            WHERE
              LOWER(c.value) LIKE '%' || ${categoryMatches[0]} || '%'
              OR (
                ${categoryMatches[1]} <> ''
                AND LOWER(c.value) LIKE '%' || ${categoryMatches[1]} || '%'
              )
          )
        )
        AND (
          ${country} = ''
          OR LOWER(${country}) = 'all'
          OR LOWER(COALESCE(country, '')) = LOWER(${country})
        )
        AND (
          ${funding} = ''
          OR LOWER(${funding}) = 'all'
          OR LOWER(COALESCE(funding, '')) = LOWER(${funding})
        )
        AND (
          ${search} = ''
          OR title ILIKE '%' || ${search} || '%'
          OR COALESCE(organization, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(country, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(description, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(category::text, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(field::text, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(study_level, '') ILIKE '%' || ${search} || '%'
        )
    `;

    const total = Number(countResult[0]?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(requestedPage, totalPages);
    const offset = (page - 1) * PAGE_SIZE;

    const opportunities = await sql`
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
        application_link,
        image_url,
        featured,
        slug,
        created_at,
        publish_at,
        description,
        publication_status
      FROM "Opportunities"
      WHERE
        publication_status = 'published'
        AND (
          publish_at IS NULL
          OR publish_at <= NOW()
        )
        AND (
          ${includeExpired}
          OR deadline IS NULL
          OR deadline >= (NOW() AT TIME ZONE 'Africa/Lagos')::date
        )
        AND (
          ${categoryMatches[0]} = ''
          OR EXISTS (
            SELECT 1
            FROM unnest(category) AS c(value)
            WHERE
              LOWER(c.value) LIKE '%' || ${categoryMatches[0]} || '%'
              OR (
                ${categoryMatches[1]} <> ''
                AND LOWER(c.value) LIKE '%' || ${categoryMatches[1]} || '%'
              )
          )
        )
        AND (
          ${country} = ''
          OR LOWER(${country}) = 'all'
          OR LOWER(COALESCE(country, '')) = LOWER(${country})
        )
        AND (
          ${funding} = ''
          OR LOWER(${funding}) = 'all'
          OR LOWER(COALESCE(funding, '')) = LOWER(${funding})
        )
        AND (
          ${search} = ''
          OR title ILIKE '%' || ${search} || '%'
          OR COALESCE(organization, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(country, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(description, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(category::text, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(field::text, '') ILIKE '%' || ${search} || '%'
          OR COALESCE(study_level, '') ILIKE '%' || ${search} || '%'
        )
      ORDER BY
        CASE WHEN ${sort} = 'newest' THEN created_at END DESC,
        CASE WHEN ${sort} = 'oldest' THEN created_at END ASC,
        CASE WHEN ${sort} = 'deadline' THEN deadline END ASC NULLS LAST,
        created_at DESC
      LIMIT ${PAGE_SIZE}
      OFFSET ${offset}
    `;

    const countryResult = await sql`
      SELECT DISTINCT country
      FROM "Opportunities"
      WHERE
        publication_status = 'published'
        AND (
          publish_at IS NULL
          OR publish_at <= NOW()
        )
        AND country IS NOT NULL
        AND BTRIM(country) <> ''
      ORDER BY country ASC
    `;

    const countries = countryResult
      .map((item) => String(item.country ?? "").trim())
      .filter(Boolean);

    return NextResponse.json({
      opportunities,
      total,
      page,
      totalPages,
      countries,
    });
  } catch (error) {
    console.error("Public opportunities API failed:", error);

    return NextResponse.json(
      { error: "Unable to retrieve opportunities. Please try again." },
      { status: 500 }
    );
  }
}
