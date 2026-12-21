// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  authenticateUser,
  createSessionToken,
  hashPassword,
  normalizeHandle,
  registerUser,
  resetAuthStore,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth-server";
import { GET as sessionGET } from "@/app/api/auth/session/route";
import { POST as signinPOST } from "@/app/api/auth/signin/route";
import { POST as signupPOST } from "@/app/api/auth/signup/route";
import { POST as signoutPOST } from "@/app/api/auth/signout/route";

describe("Authentication crypto, store, and Next.js API routes", () => {
  beforeEach(() => {
    resetAuthStore();
  });

  describe("auth-server primitives", () => {
    it("hashes passwords with random salts and verifies accurately", () => {
      const hash1 = hashPassword("super-secret-42");
      const hash2 = hashPassword("super-secret-42");

      expect(hash1).not.toEqual(hash2);
      expect(verifyPassword("super-secret-42", hash1)).toBe(true);
      expect(verifyPassword("super-secret-42", hash2)).toBe(true);
      expect(verifyPassword("wrong-password", hash1)).toBe(false);
      expect(verifyPassword("super-secret-42", "malformed-hash")).toBe(false);
    });

    it("signs and verifies HMAC session tokens and rejects tampered or malformed tokens", () => {
      const user = authenticateUser("tunde@devrepublic.civ", "civitas123");
      expect(user).not.toBeNull();

      const token = createSessionToken(user!);
      const verified = verifySessionToken(token);
      expect(verified).toEqual(user);

      // Tampered payload
      const [payload, sig] = token.split(".");
      const fakePayload = Buffer.from(
        JSON.stringify({ sub: "user-evil", email: "evil@x.com", name: "Evil", handle: "@evil", exp: Date.now() + 99999 }),
        "utf8"
      ).toString("base64url");
      expect(verifySessionToken(`${fakePayload}.${sig}`)).toBeNull();

      // Tampered signature
      expect(verifySessionToken(`${payload}.invalidsignature`)).toBeNull();
      expect(verifySessionToken("not-a-valid-token")).toBeNull();
      expect(verifySessionToken(undefined)).toBeNull();
    });

    it("normalizes handles consistently", () => {
      expect(normalizeHandle("Ada Lovelace")).toBe("@ada_lovelace");
      expect(normalizeHandle("@@@Builder-99")).toBe("@builder_99");
      expect(normalizeHandle("   ")).toBe("");
    });

    it("authenticates seeded users by email or handle (case-insensitive)", () => {
      expect(authenticateUser("TUNDE@DEVREPUBLIC.CIV", "civitas123")?.name).toBe("Tunde");
      expect(authenticateUser("@nova_dev", "civitas123")?.name).toBe("Nova");
      expect(authenticateUser("zen_systems", "civitas123")?.name).toBe("Zen");
      expect(authenticateUser("tunde@devrepublic.civ", "wrong")).toBeNull();
      expect(authenticateUser("unknown@example.com", "civitas123")).toBeNull();
    });

    it("validates registration inputs and prevents duplicate email or handle", () => {
      expect(
        registerUser({ name: "A", handle: "@a", email: "a@b.co", password: "password123" })
      ).toMatchObject({ ok: false, status: 400 });

      expect(
        registerUser({ name: "Ada", handle: "@ada", email: "not-an-email", password: "password123" })
      ).toMatchObject({ ok: false, status: 400 });

      expect(
        registerUser({ name: "Ada", handle: "@ada", email: "ada@civitas.org", password: "123" })
      ).toMatchObject({ ok: false, status: 400 });

      expect(
        registerUser({ name: "Dup Email", handle: "@unique1", email: "tunde@devrepublic.civ", password: "password123" })
      ).toMatchObject({ ok: false, status: 409 });

      expect(
        registerUser({ name: "Dup Handle", handle: "@tunde", email: "unique@civitas.org", password: "password123" })
      ).toMatchObject({ ok: false, status: 409 });

      const created = registerUser({
        name: "Ada Lovelace",
        handle: "ada_civic",
        email: "Ada@Civitas.org",
        password: "strongpassword",
      });
      expect(created.ok).toBe(true);
      if (created.ok) {
        expect(created.user.email).toBe("ada@civitas.org");
        expect(created.user.handle).toBe("@ada_civic");
      }
    });
  });

  describe("API route handlers (/api/auth/*)", () => {
    it("GET /api/auth/session returns null user when unauthenticated", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/session");
      const res = await sessionGET(req);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ user: null });
    });

    it("POST /api/auth/signin authenticates user, sets HttpOnly cookie, and session route verifies it", async () => {
      const badReq = new NextRequest("http://localhost:3000/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "tunde@devrepublic.civ", password: "nope" }),
      });
      const badRes = await signinPOST(badReq);
      expect(badRes.status).toBe(401);

      const missingReq = new NextRequest("http://localhost:3000/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "", password: "" }),
      });
      const missingRes = await signinPOST(missingReq);
      expect(missingRes.status).toBe(400);

      const req = new NextRequest("http://localhost:3000/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: "tunde@devrepublic.civ", password: "civitas123" }),
      });
      const res = await signinPOST(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.name).toBe("Tunde");
      expect(data.user.handle).toBe("@tunde");

      const cookie = res.cookies.get(SESSION_COOKIE_NAME);
      expect(cookie).toBeDefined();
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.sameSite).toBe("lax");
      expect(cookie?.value).toBeTruthy();

      // Verify cookie against GET /api/auth/session
      const sessionReq = new NextRequest("http://localhost:3000/api/auth/session", {
        headers: { Cookie: `${SESSION_COOKIE_NAME}=${cookie!.value}` },
      });
      const sessionRes = await sessionGET(sessionReq);
      expect(sessionRes.status).toBe(200);
      expect((await sessionRes.json()).user.email).toBe("tunde@devrepublic.civ");
    });

    it("POST /api/auth/signup registers a new account, sets session cookie, and rejects duplicates", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Grace Hopper",
          handle: "@grace_compiler",
          email: "grace@civitas.org",
          password: "compiler123",
        }),
      });
      const res = await signupPOST(req);
      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body.user.name).toBe("Grace Hopper");
      expect(body.user.handle).toBe("@grace_compiler");
      expect(res.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();

      // Duplicate signup should fail with 409
      const dupReq = new NextRequest("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Grace Clone",
          handle: "@grace_two",
          email: "grace@civitas.org",
          password: "compiler123",
        }),
      });
      const dupRes = await signupPOST(dupReq);
      expect(dupRes.status).toBe(409);
    });

    it("POST /api/auth/signout clears the session cookie", async () => {
      const res = await signoutPOST();
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      const clearedCookie = res.cookies.get(SESSION_COOKIE_NAME);
      expect(clearedCookie?.value).toBe("");
      expect(clearedCookie?.maxAge).toBe(0);
    });
  });
});
