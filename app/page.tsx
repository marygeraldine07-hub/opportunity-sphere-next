import { createClient } from "@supabase/supabase-js";
import { Suspense } from "react";
import HomeClient from "@/app/components/HomeClient";
import type { Opportunity } from "@/app/types/opportunity";

function HomeLoading() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="mx-auto mb-4 h-8 max-w-md rounded bg-gray-200" />
          <div className="mx-auto mb-10 h-4 max-w-xl rounded bg-gray-100" />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-48 rounded-xl border border-gray-100 bg-gray-50"
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

async function HomeContent() {
  let opportunities: Opportunity[] = [];
  let errorMessage: string | null = null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    errorMessage =
      "Supabase environment variables are missing. Please check your .env.local file.";
  } else {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data, error } = await supabase
        .from("Opportunities")
        .select(
          "id, title, organization, category, country, field, study_level, funding, deadline, description, application_link, image_url, featured, created_at, slug"
        )
        .order("created_at", { ascending: false })
        .limit(1000);

      if (error) {
        console.error("Supabase homepage error:", error.message);

        errorMessage =
          "We could not load opportunities right now. Please try again shortly.";
      } else {
        opportunities = (data ?? []) as Opportunity[];
      }
    } catch (error) {
      console.error("Homepage loading error:", error);

      errorMessage =
        "We could not load opportunities right now. Please try again shortly.";
    }
  }

  return (
    <HomeClient
      initialOpportunities={opportunities}
      initialError={errorMessage ?? ""}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}
