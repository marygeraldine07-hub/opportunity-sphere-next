
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import OpportunityListing from "@/app/components/OpportunityListing";

const getCachedOpportunities = unstable_cache(
  async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Supabase configuration is missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data, error } = await supabase
      .from("Opportunities")
      .select(
        "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, featured, slug, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      throw new Error(
        `Unable to load opportunities: ${error.message}`
      );
    }

    // Keep the existing component's expected data shape,
    // without caching the long descriptions.
    return (data ?? []).map((opportunity) => ({
      ...opportunity,
      description: "",
    }));
  },
  ["opportunity-listing-data-v2"],
  {
    revalidate: 60,
    tags: ["opportunities"],
  }
);

export default async function OpportunitiesPage() {
  const opportunities = await getCachedOpportunities();

  return (
    <OpportunityListing
      category="all"
      initialOpportunities={opportunities}
    />
  );
}
