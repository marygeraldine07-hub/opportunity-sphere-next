
import { NextRequest, NextResponse } from "next/server";
import { getOpportunityPath } from "@/lib/opportunity-path";

type OpportunityRecord = {
  id: string | number;
  slug: string | null;
  category: string[] | string | null;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function findOpportunity(
  identifier: string
): Promise<OpportunityRecord | null> {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  const lookup = async (
    column: "slug" | "id"
  ): Promise<OpportunityRecord | null> => {
    const url = new URL("/rest/v1/Opportunities", supabaseUrl);

    url.searchParams.set(
      "select",
      "id,slug,category"
    );
    url.searchParams.set(column, `eq.${identifier}`);
    url.searchParams.set("limit", "1");

    const response = await fetch(url.toString(), {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const records =
      (await response.json()) as OpportunityRecord[];

    return records[0] ?? null;
  };

  try {
    const bySlug = await lookup("slug");

    if (bySlug) {
      return bySlug;
    }

    // If the old URL contains a numeric database ID,
    // try looking up the opportunity by its ID.
    if (/^\d+$/.test(identifier)) {
      return await lookup("id");
    }

    return null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const identifier = request.nextUrl.pathname
    .split("/")
    .filter(Boolean)
    .slice(1)
    .join("/");

  if (!identifier) {
    return NextResponse.next();
  }

  let decodedIdentifier: string;

  try {
    decodedIdentifier = decodeURIComponent(identifier);
  } catch {
    return NextResponse.next();
  }

  const opportunity = await findOpportunity(decodedIdentifier);

  if (!opportunity) {
    return NextResponse.next();
  }

  const destination = getOpportunityPath(opportunity);

  // Do not redirect if the category is missing or unrecognised.
  if (destination.startsWith("/opportunity/")) {
    return NextResponse.next();
  }

  const target = new URL(destination, request.url);

  if (target.pathname === request.nextUrl.pathname) {
    return NextResponse.next();
  }

  return NextResponse.redirect(target, 308);
}

export const config = {
  matcher: ["/opportunity/:path*"],
};
