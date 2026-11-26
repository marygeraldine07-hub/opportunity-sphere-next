
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { Suspense } from "react";
import OpportunityListing from "@/app/components/OpportunityListing";

export const metadata: Metadata = {
  title: "All Opportunities | Scholarships, Jobs, Grants & More",
  description:
    "Explore scholarships, jobs, internships, grants, fellowships, conferences, courses, and research opportunities on Opportunity Sphere.",
  alternates: {
    canonical: "/opportunities",
  },
};

type Opportunity = {
  id: string | number;
  title: string;
  organization: string | null;
  category: string[] | string | null;
  country: string | null;
  study_level: string[] | string | null;
  field: string[] | string | null;
  funding: string | null;
  deadline: string | null;
  application_link: string | null;
  image_url: string | null;
  featured: boolean | null;
  slug: string | null;
  created_at: string | null;
  publish_at: string | null;
  publication_status: string | null;
  description: string | null;
};

type OpportunityRow = Opportunity;

function shortenDescription(
  description: string | null,
  maxLength = 180
): string | null {
  if (!description) return null;

  const cleaned = description.replace(/\s+/g, " ").trim();

  if (cleaned.length <= maxLength) return cleaned;

  const shortened = cleaned.slice(0, maxLength);
  const lastSpace = shortened.lastIndexOf(" ");

  const readable =
    lastSpace > 120 ? shortened.slice(0, lastSpace) : shortened;

  return `${readable.trimEnd()}…`;
}

const getCachedOpportunities = unstable_cache(
  async (): Promise<Opportunity[]> => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Supabase configuration is missing.");
      return [];
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("Opportunities")
      .select(
        "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, featured, slug, created_at, publish_at, description, publication_status"
      )
      .eq("publication_status", "published")
      .or(`publish_at.is.null,publish_at.lte.${now}`)
      .order("publish_at", {
        ascending: false,
        nullsFirst: false,
      })
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      console.error("Unable to load opportunities:", error.message);
      return [];
    }

    return ((data ?? []) as OpportunityRow[]).map((opportunity) => ({
      ...opportunity,
      description: shortenDescription(opportunity.description),
    }));
  },
  ["all-opportunities-listing-v5"],
  {
    // Refresh frequently so newly published scheduled records appear promptly.
    revalidate: 30,
    tags: ["opportunities"],
  }
);

function OpportunitiesLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-4 h-4 w-40 rounded bg-gray-200" />
        <div className="mb-4 h-10 w-3/4 max-w-xl rounded bg-gray-200" />
        <div className="mb-8 h-5 w-full max-w-2xl rounded bg-gray-100" />

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-12 rounded-lg bg-gray-200" />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="h-40 bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 rounded bg-gray-200" />
                <div className="h-5 w-full rounded bg-gray-200" />
                <div className="h-4 w-3/4 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

async function OpportunitiesContent() {
  let opportunities: Opportunity[] = [];

  try {
    opportunities = await getCachedOpportunities();
  } catch (error) {
    console.error("Unexpected error loading opportunities:", error);
  }

  return (
    <OpportunityListing
      category="all"
      initialOpportunities={opportunities}
    />
  );
}

export default function OpportunitiesPage() {
  return (
    <Suspense fallback={<OpportunitiesLoading />}>
      <OpportunitiesContent />
    </Suspense>
  );
}
