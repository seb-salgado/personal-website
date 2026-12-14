import { NextRequest, NextResponse } from "next/server";
import { grantAccess } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { password } = await request.json();

  if (!process.env.PORTFOLIO_PASSWORD) {
    return NextResponse.json({ error: "Password is not configured" }, { status: 500 });
  }

  if (password !== process.env.PORTFOLIO_PASSWORD) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  await grantAccess(response);
  return response;
}
