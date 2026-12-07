
import { connection, NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/neon";

const SITE_URL =
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.opportunitysphere.com";

const SENDER = {
  name: "Opportunity Sphere",
  email: "updates@opportunitysphere.com",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function redirectWithStatus(status: string) {
  const url = new URL(
    "/subscription-confirmed",
    SITE_URL
  );

  url.searchParams.set("status", status);

  return NextResponse.redirect(url);
}

async function sendWelcomeEmail(email: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    console.error(
      "Welcome email: BREVO_API_KEY is not configured."
    );
    return false;
  }

  const safeEmail = escapeHtml(email);

  const exploreUrl = `${SITE_URL.replace(/\/+$/, "")}/opportunities`;
  const unsubscribeUrl =
    `${SITE_URL.replace(/\/+$/, "")}/unsubscribe?email=${encodeURIComponent(email)}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,sans-serif;color:#1e293b;">
        <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <div style="padding:36px 24px;background:#0f172a;text-align:center;color:#ffffff;">
            <h1 style="margin:0;font-size:28px;">Opportunity Sphere</h1>
            <p style="margin:12px 0 0;color:#cbd5e1;">
              Discover opportunities. Build your future.
            </p>
          </div>

          <div style="padding:32px 26px;">
            <h2 style="margin:0 0 16px;color:#0f172a;">
              Welcome to Opportunity Sphere!
            </h2>

            <p style="line-height:1.8;color:#475569;">
              Congratulations! Your email address
              (<strong>${safeEmail}</strong>) has been confirmed.
              You are now subscribed to Opportunity Sphere.
            </p>

            <p style="line-height:1.8;color:#475569;">
              We will keep you informed about opportunities that can
              support your academic, professional and personal development.
              Look out for updates covering:
            </p>

            <ul style="padding-left:22px;line-height:2;color:#475569;">
              <li>Scholarships and PhD opportunities</li>
              <li>Jobs and career opportunities</li>
              <li>Grants and funding opportunities</li>
              <li>Internships and fellowships</li>
              <li>Conferences and academic events</li>
              <li>Competitions and courses</li>
              <li>Training and professional development</li>
            </ul>

            <div style="text-align:center;margin:32px 0;">
              <a
                href="${exploreUrl}"
                style="display:inline-block;padding:15px 30px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;"
              >
                Explore Opportunities
              </a>
            </div>

            <p style="line-height:1.8;color:#475569;">
              Thank you for joining our community. We look forward to
              helping you discover opportunities worth pursuing.
            </p>
          </div>

          <div style="padding:22px 24px;background:#f8fafc;text-align:center;color:#64748b;font-size:12px;line-height:1.8;">
            You are receiving this email because you subscribed to
            Opportunity Sphere.
            <br />
            <a href="${unsubscribeUrl}" style="color:#059669;">
              Unsubscribe
            </a>
            <br />
            <a href="${SITE_URL}" style="color:#059669;">
              Opportunity Sphere
            </a>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const response = await fetch(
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
          subject: "🎉 Welcome to Opportunity Sphere",
          htmlContent,
          textContent: `
Welcome to Opportunity Sphere!

Your email address has been confirmed and you are now subscribed.

You will receive updates about scholarships, PhD opportunities, jobs,
grants, internships, fellowships, conferences, competitions and courses.

Explore opportunities:
${exploreUrl}

Unsubscribe:
${unsubscribeUrl}
          `.trim(),
        }),
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error(
        "Brevo welcome email failed:",
        response.status,
        errorDetails
      );

      return false;
    }

    return true;
  } catch (error) {
    console.error("Welcome email request failed:", error);
    return false;
  }
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const token = request.nextUrl.searchParams.get("token");

    if (!token || token.length > 200) {
      return redirectWithStatus("invalid");
    }

    const subscribers = await sql`
      SELECT id, email, active, confirmed
      FROM "Subscribers"
      WHERE confirmation_token = ${token}
      LIMIT 1
    `;

    if (subscribers.length === 0) {
      return redirectWithStatus("invalid");
    }

    const subscriber = subscribers[0];

    if (
      subscriber.active === true &&
      subscriber.confirmed === true
    ) {
      return redirectWithStatus("already-confirmed");
    }

    const updated = await sql`
      UPDATE "Subscribers"
      SET
        active = true,
        confirmed = true,
        confirmed_at = NOW(),
        confirmation_token = NULL
      WHERE id = ${subscriber.id}
        AND confirmation_token = ${token}
      RETURNING email
    `;

    if (updated.length === 0) {
      return redirectWithStatus("invalid");
    }

    // Confirmation remains successful even if the welcome email fails.
    await sendWelcomeEmail(updated[0].email);

    return redirectWithStatus("confirmed");
  } catch (error) {
    console.error("Subscription confirmation failed:", error);

    return redirectWithStatus("error");
  }
}
