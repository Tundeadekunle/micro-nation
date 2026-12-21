import React from "react";
import { render, RenderOptions } from "@testing-library/react";
import { vi } from "vitest";
import { AuthProvider } from "@/lib/auth-context";
import { NationProvider } from "@/lib/nation-context";
import { CivitasApp } from "@/components/CivitasApp";
import { AuthUser } from "@/lib/auth-types";
import {
  authenticateUser,
  createSessionToken,
  registerUser,
  resetAuthStore,
  verifySessionToken,
} from "@/lib/auth-server";

export const TEST_TUNDE_USER: AuthUser = {
  id: "user-tunde",
  name: "Tunde",
  email: "tunde@devrepublic.civ",
  handle: "@tunde",
  avatarColor: "#0ea5e9",
  accentColor: "#38bdf8",
  createdAt: "2025-09-14",
};

/**
 * Installs an in-memory fetch bridge wired directly to the real server-side
 * auth primitives (scrypt password verification, HMAC session tokens, and
 * cookie jar state) so UI tests exercise the real auth logic end-to-end.
 */
export function installAuthFetchBridge(initialCookieToken?: string) {
  resetAuthStore();
  let sessionCookie: string | undefined = initialCookieToken;

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const method = (init?.method ?? "GET").toUpperCase();

    if (url === "/api/auth/session" && method === "GET") {
      const user = verifySessionToken(sessionCookie);
      return new Response(JSON.stringify({ user }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url === "/api/auth/signin" && method === "POST") {
      const body = JSON.parse((init?.body as string) || "{}");
      const identifier = (body.identifier ?? body.email ?? "").trim();
      const password = body.password ?? "";
      if (!identifier || !password) {
        return new Response(
          JSON.stringify({ error: "Please enter your email or handle and password." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const user = authenticateUser(identifier, password);
      if (!user) {
        return new Response(
          JSON.stringify({ error: "Invalid email/handle or password." }),
          { status: 401, headers: { "Content-Type": "application/json" } }
        );
      }
      sessionCookie = createSessionToken(user);
      return new Response(JSON.stringify({ user }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url === "/api/auth/signup" && method === "POST") {
      const body = JSON.parse((init?.body as string) || "{}");
      const result = registerUser({
        name: body.name ?? "",
        handle: body.handle ?? "",
        email: body.email ?? "",
        password: body.password ?? "",
      });
      if (!result.ok) {
        return new Response(JSON.stringify({ error: result.error }), {
          status: result.status,
          headers: { "Content-Type": "application/json" },
        });
      }
      sessionCookie = createSessionToken(result.user);
      return new Response(JSON.stringify({ user: result.user }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url === "/api/auth/signout" && method === "POST") {
      sessionCookie = undefined;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: `Unhandled route ${method} ${url}` }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  });

  vi.stubGlobal("fetch", fetchMock);

  return {
    fetchMock,
    getSessionCookie: () => sessionCookie,
    setSessionCookie: (token: string | undefined) => {
      sessionCookie = token;
    },
  };
}

export function renderCivitasApp(
  options?: { initialUser?: AuthUser | null } & Omit<RenderOptions, "wrapper">
) {
  const { initialUser, ...renderOptions } = options ?? {};
  return render(
    <AuthProvider initialUser={initialUser}>
      <NationProvider>
        <CivitasApp />
      </NationProvider>
    </AuthProvider>,
    renderOptions
  );
}
