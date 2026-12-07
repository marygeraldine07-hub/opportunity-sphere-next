
import { connection } from "next/server";
import { sql } from "@/lib/neon";

export async function getPublishedOpportunities() {
  // Wait for the incoming request before accessing the current time.
  await connection();

  try {
    // Fetch published opportunities from Neon.
    // Scheduled opportunities remain hidden until their publication time.
    const data = await sql`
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
      ORDER BY
        publish_at DESC NULLS LAST,
        created_at DESC
      LIMIT 1000
    `;

    return data ?? [];
  } catch (error) {
    console.error("Error fetching published opportunities from Neon:", error);
    return [];
  }
}
