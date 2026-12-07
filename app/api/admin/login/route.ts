
import { NextRequest, NextResponse } from "next/server";
import { promisify } from "node:util";
import {
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
} from "@/lib/admin-auth";

const scrypt = promisify(scryptCallback);

async function verifyPassword(
  password: string,
  encodedHash: string
) {
  const parts = encodedHash.split("$");

  if (
    parts.length !== 3 ||
    parts[0] !== "scrypt"
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(parts[1], "base64url");
    const expected = Buffer.from(parts[2], "base64url");

    if (salt.length < 16 || expected.length !== 64) {
      return false;
    }

    const actual = (await scrypt(
      password,
      salt,
      64
    )) as Buffer;

    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminEmail =
      process.env.OPPORTUNITY_ADMIN_EMAIL
        ?.trim()
        .toLowerCase();

    const passwordHash =
      process.env.OPPORTUNITY_ADMIN_PASSWORD_HASH;

    const sessionSecret =
      process.env.OPPORTUNITY_ADMIN_SESSION_SECRET;

    if (
      !adminEmail ||
      !passwordHash ||
      !sessionSecret ||
      sessionSecret.length < 32
    ) {
      console.error(
        "Admin authentication environment is incomplete."
      );

      return NextResponse.json(
        { error: "Admin login is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (
      !email ||
      !password ||
      email.length > 254 ||
      password.length > 1024
    ) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 400 }
      );
    }

    const emailMatches = email === adminEmail;

    const passwordMatches = await verifyPassword(
      password,
      passwordHash
    );

    if (!emailMatches || !passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
    });

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: createAdminSessionToken(adminEmail),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      {
        error: "Unable to sign in. Please try again.",
      },
      { status: 500 }
    );
  }
}
