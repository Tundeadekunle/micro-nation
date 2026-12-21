import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  registerUser,
} from "@/lib/auth-server";
import { SignUpPayload } from "@/lib/auth-types";

export async function POST(request: NextRequest) {
  let body: Partial<SignUpPayload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const result = registerUser({
    name: body.name ?? "",
    handle: body.handle ?? "",
    email: body.email ?? "",
    password: body.password ?? "",
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  const token = createSessionToken(result.user);
  const response = NextResponse.json({ user: result.user }, { status: 201 });
  response.cookies.set({
    ...getSessionCookieOptions(),
    value: token,
  });
  return response;
}
