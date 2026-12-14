import { NextRequest, NextResponse } from "next/server";
import { grantAccess } from "@/lib/auth";

// A link that opens the site with the case studies already unlocked. The code is its own
// secret, not the password: change or remove INVITE_CODE to turn the link off. A wrong or
// old code still lands on the home page, just locked.
//
// It has to land on the home page, not a case study: the access cookie is SameSite=Strict,
// so a browser coming from another site wouldn't send it along on the redirect.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const response = NextResponse.redirect(new URL("/", request.url));
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex");

  if (process.env.INVITE_CODE && code === process.env.INVITE_CODE) {
    await grantAccess(response);
  }

  return response;
}
