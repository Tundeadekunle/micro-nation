import { NextRequest, NextResponse } from "next/server";
import {
  authenticateUser,
  createSessionToken,
  getSessionCookieOptions,
} from "@/lib/auth-server";

export async function POST(request: NextRequest) {
  let body: { identifier?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const identifier = (body.identifier ?? body.email ?? "").trim();
  const password = body.password ?? "";

  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Please enter your email or handle and password." },
      { status: 400 }
    );
  }

  const user = authenticateUser(identifier, password);
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email/handle or password." },
      { status: 401 }
    );
  }

  const token = createSessionToken(user);
  const response = NextResponse.json({ user }, { status: 200 });
  response.cookies.set({
    ...getSessionCookieOptions(),
    value: token,
  });
  return response;
}
