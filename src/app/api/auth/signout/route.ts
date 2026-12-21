import { NextResponse } from "next/server";
import { getSessionCookieOptions } from "@/lib/auth-server";

export async function POST() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({
    ...getSessionCookieOptions(),
    value: "",
    maxAge: 0,
  });
  return response;
}
