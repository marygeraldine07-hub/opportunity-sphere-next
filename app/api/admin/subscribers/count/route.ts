
import { NextRequest, NextResponse } from "next/server";

import { sql } from "@/lib/neon";
import { getVerifiedOpportunityAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  // Keep authentication outside the try/catch.
  // This allows Next.js to handle its prerender interruption correctly.
  const admin = await getVerifiedOpportunityAdmin(request);

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in again." },
      { status: 401 }
    );
  }

  try {
    const result = await sql`
      SELECT COUNT(*)::int AS count
      FROM "Subscribers"
      WHERE active = TRUE
    `;

    return NextResponse.json({
      success: true,
      count: result[0]?.count ?? 0,
    });
  } catch (error) {
    console.error("Subscriber count API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to retrieve subscriber count.",
      },
      { status: 500 }
    );
  }
}
