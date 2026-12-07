
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";

export async function POST(request: NextRequest) {
  try {
    await connection();

    const body = await request.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || email.length > 254) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE "Subscribers"
      SET
        active = FALSE,
        confirmation_token = NULL
      WHERE LOWER(email) = ${email}
      RETURNING id, email
    `;

    if (result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "We couldn't find this email address in our subscriber records.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "You have been successfully unsubscribed from Opportunity Sphere updates.",
    });
  } catch (error) {
    console.error("Unsubscribe API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to process your request. Please try again.",
      },
      { status: 500 }
    );
  }
}
