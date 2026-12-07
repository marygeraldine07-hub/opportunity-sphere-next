
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "opportunity_admin_session";

const SESSION_DURATION_SECONDS = 60 * 60 * 8;

type AdminSession = {
  email: string;
  expiresAt: number;
};

function getAdminEmail() {
  return (
    process.env.OPPORTUNITY_ADMIN_EMAIL
      ?.trim()
      .toLowerCase() ?? ""
  );
}

function getSessionSecret() {
  return process.env.OPPORTUNITY_ADMIN_SESSION_SECRET ?? "";
}

function sign(value: string) {
  const secret = getSessionSecret();

  if (secret.length < 32) {
    throw new Error(
      "OPPORTUNITY_ADMIN_SESSION_SECRET must contain at least 32 characters."
    );
  }

  return createHmac("sha256", secret)
    .update(value)
    .digest("base64url");
}

export function createAdminSessionToken(email: string) {
  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    expiresAt:
      Math.floor(Date.now() / 1000) +
      SESSION_DURATION_SECONDS,
  };

  const encoded = Buffer.from(
    JSON.stringify(payload)
  ).toString("base64url");

  return `${encoded}.${sign(encoded)}`;
}

export function verifyAdminSessionToken(
  token: string
): AdminSession | null {
  try {
    const [
      encoded,
      suppliedSignature,
      extra,
    ] = token.split(".");

    if (!encoded || !suppliedSignature || extra) {
      return null;
    }

    const expectedSignature = sign(encoded);

    const supplied = Buffer.from(suppliedSignature);
    const expected = Buffer.from(expectedSignature);

    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;

    const adminEmail = getAdminEmail();

    if (
      !payload ||
      typeof payload.email !== "string" ||
      payload.email.toLowerCase() !== adminEmail ||
      typeof payload.expiresAt !== "number" ||
      payload.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getVerifiedOpportunityAdmin(
  request: NextRequest
) {
  const adminEmail = getAdminEmail();

  if (!adminEmail) {
    console.error("OPPORTUNITY_ADMIN_EMAIL is missing.");
    return null;
  }

  const token = request.cookies.get(
    ADMIN_SESSION_COOKIE
  )?.value;

  if (!token) {
    return null;
  }

  const session = verifyAdminSessionToken(token);

  if (!session) {
    return null;
  }

  return {
    id: session.email,
    email: session.email,
  };
}

export const ADMIN_SESSION_MAX_AGE =
  SESSION_DURATION_SECONDS;
