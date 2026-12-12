import { NextRequest, NextResponse } from "next/server";
import { CASE_STUDIES_COOKIE, verifyToken } from "@/lib/auth";

// Lives under /case-studies because the access cookie is scoped to that path, so the
// homepage has no other way to learn whether this visitor already entered the password.
export async function GET(request: NextRequest) {
  const token = request.cookies.get(CASE_STUDIES_COOKIE)?.value;
  const unlocked = token ? await verifyToken(token) : false;
  return NextResponse.json({ unlocked }, { headers: { "Cache-Control": "no-store" } });
}
