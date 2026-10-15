import { createClient } from "@supabase/supabase-js";
import { Suspense } from "react";
import OpportunityListing from "@/app/components/OpportunityListing";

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
  description: string | null;
};

function OpportunitiesLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-4 h-4 w-40 rounded bg-gray-200" />
        <div className="mb-4 h-10 w-3/4 max-w-xl rounded bg-gray-200" />
        <div className="mb-8 h-5 w-full max-w-2xl rounded bg-gray-100" />

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-12 rounded-lg bg-gray-200"
            />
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Supabase configuration is missing.");
  } else {
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);

      const { data, error } = await supabase
        .from("Opportunities")
        .select(
          "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, featured, slug, created_at, description"
        )
        .order("created_at", { ascending: false })
        .limit(1000);

      if (error) {
        console.error(
          "Unable to load opportunities:",
          error.message
        );
      } else {
        opportunities = (data ?? []) as Opportunity[];
      }
    } catch (error) {
      console.error(
        "Unexpected error loading opportunities:",
        error
      );
    }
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