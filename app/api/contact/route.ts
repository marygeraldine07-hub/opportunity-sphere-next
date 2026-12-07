
import { NextRequest, NextResponse } from "next/server";

const SENDER = {
  name: "Opportunity Sphere",
  email: "updates@opportunitysphere.com",
};

const RECIPIENT = "ebeleejiofor6080@gmail.com";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isValidEmail(email: string): boolean {
  if (email.length > 254) return false;

  const pattern =
    /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

  if (!pattern.test(email) || email.includes("..")) return false;

  const [localPart, domain] = email.split("@");

  if (
    !localPart ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    !domain
  ) {
    return false;
  }

  const labels = domain.split(".");

  return labels.every(
    (label) =>
      label.length > 0 &&
      !label.startsWith("-") &&
      !label.endsWith("-")
  ) && /^[a-zA-Z]{2,}$/.test(labels[labels.length - 1]);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      subject,
      message,
      website,
    } = body ?? {};

    // Silently accept spam-trap submissions without sending an email.
    if (typeof website === "string" && website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "Please complete all fields." },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return NextResponse.json(
        { success: false, error: "Please complete all fields." },
        { status: 400 }
      );
    }

    if (cleanName.length > 150) {
      return NextResponse.json(
        { success: false, error: "Please keep your name within 150 characters." },
        { status: 400 }
      );
    }

    if (!isValidEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (cleanSubject.length > 200) {
      return NextResponse.json(
        { success: false, error: "Please keep your subject within 200 characters." },
        { status: 400 }
      );
    }

    if (cleanMessage.length > 5000) {
      return NextResponse.json(
        { success: false, error: "Your message is too long. Please keep it under 5,000 characters." },
        { status: 400 }
      );
    }

    const apiKey = process.env.BREVO_API_KEY;

    if (!apiKey) {
      console.error("Contact form: BREVO_API_KEY is not configured.");

      return NextResponse.json(
        { success: false, error: "Unable to send your message right now." },
        { status: 500 }
      );
    }

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeSubject = escapeHtml(cleanSubject);
    const safeMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, "<br>");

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
          to: [
            {
              email: RECIPIENT,
              name: "Opportunity Sphere",
            },
          ],
          replyTo: {
            email: cleanEmail,
            name: cleanName,
          },
          subject: `Opportunity Sphere Contact: ${cleanSubject}`,
          htmlContent: `
            <!DOCTYPE html>
            <html>
              <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#1e293b;">
                <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
                  <div style="padding:24px;background:#0f172a;color:#ffffff;">
                    <h2 style="margin:0;font-size:22px;">New Contact Form Message</h2>
                    <p style="margin:8px 0 0;color:#cbd5e1;">Opportunity Sphere</p>
                  </div>

                  <div style="padding:24px;">
                    <p><strong>Name:</strong> ${safeName}</p>
                    <p><strong>Email:</strong> ${safeEmail}</p>
                    <p><strong>Subject:</strong> ${safeSubject}</p>

                    <div style="margin-top:24px;">
                      <strong>Message:</strong>
                      <div style="margin-top:10px;padding:16px;background:#f8fafc;border-radius:8px;line-height:1.7;overflow-wrap:anywhere;">
                        ${safeMessage}
                      </div>
                    </div>
                  </div>

                  <div style="padding:16px 24px;background:#f1f5f9;color:#64748b;font-size:12px;">
                    This message was submitted through the Opportunity Sphere contact form.
                  </div>
                </div>
              </body>
            </html>
          `,
        }),
      }
    );

    if (!brevoResponse.ok) {
      const errorDetails = await brevoResponse.text();

      console.error(
        "Brevo contact email failed:",
        brevoResponse.status,
        errorDetails
      );

      return NextResponse.json(
        {
          success: false,
          error: "Unable to send your message right now.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to send your message right now.",
      },
      { status: 500 }
    );
  }
}
