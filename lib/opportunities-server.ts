
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Supabase configuration is missing. Please check your environment variables."
  );
}

const supabaseServer = createClient(
  supabaseUrl,
  supabaseAnonKey
);

export async function getPublishedOpportunities() {
  // Wait for the incoming request before accessing the current time.
  await connection();

  // Scheduled opportunities must remain hidden until their publication time.
  const now = new Date().toISOString();

  const { data, error } = await supabaseServer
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
    .order("created_at", {
      ascending: false,
    })
    .limit(1000);

  if (error) {
    console.error("Error fetching published opportunities:", error);
    return [];
  }

  return data ?? [];
}
