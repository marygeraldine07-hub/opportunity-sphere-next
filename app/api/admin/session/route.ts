
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  getVerifiedOpportunityAdmin,
} from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const admin = await getVerifiedOpportunityAdmin(request);

  return NextResponse.json({
    authenticated: Boolean(admin),
  });
}
