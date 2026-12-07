
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { randomUUID } from "node:crypto";

const SENDER = {
  name: "Opportunity Sphere",
  email: "updates@opportunitysphere.com",
};

const SITE_URL =
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.opportunitysphere.com";

function isValidEmail(email: string): boolean {
  if (!email || email.length > 254 || email.includes("..")) {
    return false;
  }

  const pattern =
    /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

  if (!pattern.test(email)) return false;

  const [localPart, domain] = email.split("@");

  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".")
  ) {
    return false;
  }

  const labels = domain.split(".");

  return (
    labels.every(
      (label) =>
        label.length > 0 &&
        !label.startsWith("-") &&
        !label.endsWith("-")
    ) &&
    /^[a-zA-Z]{2,}$/.test(labels[labels.length - 1])
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: NextRequest) {
  await connection();

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request. Please try again.",
        },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request.",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const rawEmail = data.email;
    const website = data.website;

    // Silently accept spam-trap submissions without processing them.
    if (typeof website === "string" && website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    if (typeof rawEmail !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const email = rawEmail.trim().toLowerCase();

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.BREVO_API_KEY;

    if (!apiKey) {
      console.error("Subscription API: BREVO_API_KEY is not configured.");

      return NextResponse.json(
        {
          success: false,
          message: "The subscription service is temporarily unavailable.",
        },
        { status: 500 }
      );
    }

    // Check for an existing subscriber without changing their record.
    const existing = await sql`
      SELECT id, active, confirmed
      FROM "Subscribers"
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (
      existing.length > 0 &&
      existing[0].active === true &&
      existing[0].confirmed === true
    ) {
      return NextResponse.json({
        success: true,
        alreadySubscribed: true,
      });
    }

    const token = randomUUID();

    if (existing.length > 0) {
      // Reuse the existing record and preserve its ID.
      // A new confirmation is required before it becomes active again.
      await sql`
        UPDATE "Subscribers"
        SET
          active = false,
          confirmed = false,
          confirmed_at = NULL,
          confirmation_token = ${token}
        WHERE id = ${existing[0].id}
      `;
    } else {
      // New subscribers must confirm before becoming active.
      await sql`
        INSERT INTO "Subscribers" (
          email,
          active,
          confirmed,
          confirmation_token,
          confirmed_at
        )
        VALUES (
          ${email},
          false,
          false,
          ${token},
          NULL
        )
        ON CONFLICT (email)
        DO UPDATE SET
          active = false,
          confirmed = false,
          confirmed_at = NULL,
          confirmation_token = ${token}
      `;
    }

    const confirmationUrl =
      `${SITE_URL.replace(/\/+$/, "")}/api/confirm-subscription?token=${encodeURIComponent(token)}`;

    const safeEmail = escapeHtml(email);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#1e293b;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
            <div style="padding:30px 24px;background:#0f172a;color:#ffffff;text-align:center;">
              <h1 style="margin:0;font-size:26px;">Opportunity Sphere</h1>
              <p style="margin:10px 0 0;color:#cbd5e1;">Discover opportunities. Build your future.</p>
            </div>

            <div style="padding:32px 24px;">
              <h2 style="margin:0 0 16px;color:#0f172a;">Confirm your subscription</h2>

              <p style="line-height:1.7;color:#475569;">
                Thank you for subscribing to Opportunity Sphere.
                We are pleased to keep you informed about scholarships,
                jobs, internships, grants, fellowships, conferences,
                courses and other opportunities.
              </p>

              <p style="line-height:1.7;color:#475569;">
                Please confirm your email address
                (<strong>${safeEmail}</strong>) by clicking the button below.
              </p>

              <div style="text-align:center;margin:30px 0;">
                <a
                  href="${confirmationUrl}"
                  style="display:inline-block;padding:15px 28px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;"
                >
                  Confirm My Subscription
                </a>
              </div>

              <p style="font-size:13px;line-height:1.7;color:#64748b;">
                If the button does not work, copy and paste this link into
                your browser:
                <br />
                <a href="${confirmationUrl}" style="color:#059669;overflow-wrap:anywhere;">
                  ${confirmationUrl}
                </a>
              </p>

              <p style="font-size:13px;line-height:1.7;color:#64748b;">
                If you did not request this subscription, you can ignore
                this email.
              </p>
            </div>

            <div style="padding:18px 24px;background:#f1f5f9;text-align:center;color:#64748b;font-size:12px;">
              Opportunity Sphere<br />
              <a href="${SITE_URL}" style="color:#059669;">${SITE_URL}</a>
            </div>
          </div>
        </body>
      </html>
    `;

    const brevoResponse = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: SENDER,
          to: [{ email }],
          subject: "Confirm your Opportunity Sphere subscription",
          htmlContent,
          textContent: `
Thank you for subscribing to Opportunity Sphere.

Please confirm your email address by visiting this link:

${confirmationUrl}

If you did not request this subscription, you can ignore this email.
          `.trim(),
        }),
      }
    );

    if (!brevoResponse.ok) {
      const errorDetails = await brevoResponse.text();

      console.error(
        "Brevo subscription confirmation email failed:",
        brevoResponse.status,
        errorDetails
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Your details were saved, but we could not send the confirmation email. Please try again shortly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Confirmation email sent successfully.",
    });
  } catch (error) {
    console.error("Subscription API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while subscribing. Please try again.",
      },
      { status: 500 }
    );
  }
}
