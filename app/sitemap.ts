
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { sql } from "@/lib/neon";

const baseUrl = "https://www.opportunitysphere.com";

const staticPages = [
  "",
  "/opportunities",
  "/scholarships",
  "/jobs",
  "/internships",
  "/grants",
  "/fellowships",
  "/conferences",
  "/courses-training",
  "/phd-research",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
  "/disclaimer",
  "/cookie-policy",
];

const categoryRoutes: Record<string, string> = {
  scholarship: "scholarships",
  scholarships: "scholarships",
  job: "jobs",
  jobs: "jobs",
  internship: "internships",
  internships: "internships",
  grant: "grants",
  grants: "grants",
  fellowship: "fellowships",
  fellowships: "fellowships",
  conference: "conferences",
  conferences: "conferences",
  "course & training": "courses-training",
  "courses & training": "courses-training",
  "course and training": "courses-training",
  "courses and training": "courses-training",
  "phd & research": "phd-research",
  "phd and research": "phd-research",
};

type SitemapOpportunity = {
  slug: string | null;
  created_at: string | Date | null;
  publish_at: string | Date | null;
  category: string | string[] | null;
};

function getCategoryRoute(category: unknown): string | null {
  const value = Array.isArray(category) ? category[0] : category;

  if (typeof value !== "string" || !value.trim()) {
    return "opportunities";
  }

  const normalized = value.trim().toLowerCase();

  if (
    normalized === "competition" ||
    normalized === "competitions" ||
    normalized === "study abroad"
  ) {
    return null;
  }

  return categoryRoutes[normalized] ?? "opportunities";
}

function toValidDate(
  value: string | Date | null
): Date | undefined {
  if (!value) {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Wait for an incoming request before querying Neon.
  await connection();

  const generatedAt = new Date();

  const pages: MetadataRoute.Sitemap = staticPages.map(
    (path): MetadataRoute.Sitemap[number] => ({
      url: `${baseUrl}${path}`,
      lastModified: generatedAt,
      changeFrequency: path === "" ? "daily" : "weekly",
      priority: path === "" ? 1 : 0.7,
    })
  );

  try {
    const data = await sql`
      SELECT
        slug,
        created_at,
        publish_at,
        category
      FROM "Opportunities"
      WHERE slug IS NOT NULL
        AND slug <> ''
        AND publication_status = 'published'
        AND (
          publish_at IS NULL
          OR publish_at <= NOW()
        )
      ORDER BY
        COALESCE(publish_at, created_at) DESC
    `;

    const opportunities = data as SitemapOpportunity[];

    const opportunityPages: MetadataRoute.Sitemap =
      opportunities.flatMap((opportunity) => {
        if (!opportunity.slug) {
          return [];
        }

        const category = getCategoryRoute(opportunity.category);

        if (!category) {
          return [];
        }

        const lastModified =
          toValidDate(opportunity.publish_at) ??
          toValidDate(opportunity.created_at);

        return [
          {
            url: `${baseUrl}/${category}/${encodeURIComponent(
              opportunity.slug
            )}`,
            ...(lastModified ? { lastModified } : {}),
            changeFrequency: "weekly",
            priority: 0.8,
          },
        ];
      });

    return [...pages, ...opportunityPages];
  } catch (error) {
    console.error(
      "Sitemap: unable to fetch opportunities from Neon",
      error
    );

    return pages;
  }
}
