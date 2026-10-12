
import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

const baseUrl = "https://www.opportunitysphere.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const pages: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const { data, error } = await supabase
    .from("Opportunities")
    .select("slug, created_at")
    .not("slug", "is", null)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Sitemap: unable to fetch opportunities", error);
    return pages;
  }

  const opportunityPages: MetadataRoute.Sitemap = (data ?? [])
    .filter((opportunity) => Boolean(opportunity.slug))
    .map((opportunity) => ({
      url: `${baseUrl}/opportunity/${opportunity.slug}`,
      lastModified: opportunity.created_at
        ? new Date(opportunity.created_at)
        : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...pages, ...opportunityPages];
}
