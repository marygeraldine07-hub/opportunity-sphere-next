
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
  "/competitions",
  "/courses-training",
  "/study-abroad",
  "/phd-research",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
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
  competition: "competitions",
  competitions: "competitions",
  "course & training": "courses-training",
  "courses & training": "courses-training",
  "course and training": "courses-training",
  "courses and training": "courses-training",
  "study abroad": "study-abroad",
  "phd & research": "phd-research",
  "phd and research": "phd-research",
};

function getCategoryRoute(category: unknown): string {
  // Your category column may be an array in Supabase.
  const value = Array.isArray(category) ? category[0] : category;

  if (typeof value !== "string" || !value.trim()) {
    return "opportunities";
  }

  const normalized = value.trim().toLowerCase();

  return categoryRoutes[normalized] ?? "opportunities";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const { data, error } = await supabase
    .from("Opportunities")
    .select("slug, created_at, category")
    .not("slug", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Sitemap: unable to fetch opportunities", error);
    return pages;
  }

  const opportunityPages: MetadataRoute.Sitemap = (data ?? [])
    .filter((opportunity) => Boolean(opportunity.slug))
    .map((opportunity) => {
      const category = getCategoryRoute(opportunity.category);

      return {
        url: `${baseUrl}/${category}/${encodeURIComponent(
          opportunity.slug!
        )}`,
        lastModified: opportunity.created_at
          ? new Date(opportunity.created_at)
          : undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      };
    });

  return [...pages, ...opportunityPages];
}
