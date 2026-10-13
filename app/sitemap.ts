
import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const generatedAt = new Date();

  const pages: MetadataRoute.Sitemap = staticPages.map(
    (path): MetadataRoute.Sitemap[number] => ({
      url: `${baseUrl}${path}`,
      lastModified: generatedAt,
      changeFrequency: path === "" ? "daily" : "weekly",
      priority: path === "" ? 1 : 0.7,
    })
  );

  const { data, error } = await supabase
    .from("Opportunities")
    .select("slug, created_at, category")
    .not("slug", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Sitemap: unable to fetch opportunities", error);
    return pages;
  }

  const opportunityPages: MetadataRoute.Sitemap = (data ?? []).flatMap(
    (opportunity): MetadataRoute.Sitemap => {
      if (!opportunity.slug) {
        return [];
      }

      const category = getCategoryRoute(opportunity.category);

      if (!category) {
        return [];
      }

      return [
        {
          url: `${baseUrl}/${category}/${encodeURIComponent(
            opportunity.slug
          )}`,
          lastModified: opportunity.created_at
            ? new Date(opportunity.created_at)
            : undefined,
          changeFrequency: "weekly",
          priority: 0.8,
        },
      ];
    }
  );

  return [...pages, ...opportunityPages];
}
