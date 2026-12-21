import crypto from "crypto";
import { AuthUser, SignUpPayload } from "./auth-types";

export const SESSION_COOKIE_NAME = "civitas_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface StoredAuthRecord extends AuthUser {
  passwordHash: string;
}

interface SessionPayload {
  sub: string;
  name: string;
  email: string;
  handle: string;
  avatarColor: string;
  accentColor: string;
  createdAt: string;
  iat: number;
  exp: number;
}

const AVATAR_PAIRS: Array<[string, string]> = [
  ["#0ea5e9", "#38bdf8"],
  ["#f59e0b", "#fbbf24"],
  ["#10b981", "#34d399"],
  ["#ec4899", "#f472b6"],
  ["#8b5cf6", "#a78bfa"],
  ["#14b8a6", "#2dd4bf"],
  ["#f97316", "#fb923c"],
];

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "civitas-local-dev-secret-key-replace-in-production"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuffer = Buffer.from(keyHex, "hex");
    const derivedBuffer = crypto.scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
  } catch {
    return false;
  }
}

export function createSessionToken(user: AuthUser): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    handle: user.handle,
    avatarColor: user.avatarColor,
    accentColor: user.accentColor,
    createdAt: user.createdAt,
    iat: now,
    exp: now + SESSION_TTL_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): AuthUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!decoded || typeof decoded.exp !== "number" || decoded.exp <= Date.now()) {
      return null;
    }
    if (!decoded.sub || !decoded.email || !decoded.handle || !decoded.name) {
      return null;
    }
    return {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      handle: decoded.handle,
      avatarColor: decoded.avatarColor,
      accentColor: decoded.accentColor,
      createdAt: decoded.createdAt,
    };
  } catch {
    return null;
  }
}

function buildSeedRecords(): Map<string, StoredAuthRecord> {
  const defaultHash = hashPassword("civitas123");
  const seedUsers: StoredAuthRecord[] = [
    {
      id: "user-tunde",
      name: "Tunde",
      email: "tunde@devrepublic.civ",
      handle: "@tunde",
      avatarColor: "#0ea5e9",
      accentColor: "#38bdf8",
      createdAt: "2025-09-14",
      passwordHash: defaultHash,
    },
    {
      id: "user-nova",
      name: "Nova",
      email: "nova@devrepublic.civ",
      handle: "@nova_dev",
      avatarColor: "#f59e0b",
      accentColor: "#fbbf24",
      createdAt: "2025-09-14",
      passwordHash: defaultHash,
    },
    {
      id: "user-zen",
      name: "Zen",
      email: "zen@devrepublic.civ",
      handle: "@zen_systems",
      avatarColor: "#14b8a6",
      accentColor: "#2dd4bf",
      createdAt: "2025-09-16",
      passwordHash: defaultHash,
    },
    {
      id: "user-aria",
      name: "Aria",
      email: "aria@solaria.civ",
      handle: "@aria_synth",
      avatarColor: "#f59e0b",
      accentColor: "#fbbf24",
      createdAt: "2026-02-04",
      passwordHash: defaultHash,
    },
  ];
  return new Map(seedUsers.map((u) => [u.id, u]));
}

const globalForAuth = globalThis as unknown as {
  __civitasAuthUsers?: Map<string, StoredAuthRecord>;
};

function getUserStore(): Map<string, StoredAuthRecord> {
  if (!globalForAuth.__civitasAuthUsers) {
    globalForAuth.__civitasAuthUsers = buildSeedRecords();
  }
  return globalForAuth.__civitasAuthUsers;
}

export function resetAuthStore(): void {
  globalForAuth.__civitasAuthUsers = buildSeedRecords();
}

function toPublicUser(record: StoredAuthRecord): AuthUser {
  const { passwordHash: _ignored, ...user } = record;
  void _ignored;
  return user;
}

export function normalizeHandle(raw: string): string {
  const stripped = raw.trim().replace(/^@+/, "").toLowerCase();
  const clean = stripped.replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
  return clean ? `@${clean}` : "";
}

export function authenticateUser(
  identifier: string,
  password: string
): AuthUser | null {
  const cleaned = identifier.trim().toLowerCase();
  if (!cleaned || !password) return null;

  const store = getUserStore();
  const handleCandidate = cleaned.startsWith("@") ? cleaned : `@${cleaned}`;

  for (const record of store.values()) {
    const emailMatch = record.email.toLowerCase() === cleaned;
    const handleMatch = record.handle.toLowerCase() === handleCandidate;
    if (emailMatch || handleMatch) {
      if (verifyPassword(password, record.passwordHash)) {
        return toPublicUser(record);
      }
      return null;
    }
  }
  return null;
}

export type RegisterUserResult =
  | { ok: true; user: AuthUser }
  | { ok: false; status: 400 | 409; error: string };

export function registerUser(input: SignUpPayload): RegisterUserResult {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";
  const handle = normalizeHandle(input.handle || name);
  const password = input.password ?? "";

  if (name.length < 2 || name.length > 50) {
    return {
      ok: false,
      status: 400,
      error: "Display name must be between 2 and 50 characters.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      status: 400,
      error: "Please enter a valid email address.",
    };
  }

  if (!handle || handle.length < 3 || handle.length > 26) {
    return {
      ok: false,
      status: 400,
      error: "Citizen handle must be 2 to 25 letters, numbers, or underscores.",
    };
  }

  if (password.length < 6) {
    return {
      ok: false,
      status: 400,
      error: "Password must be at least 6 characters long.",
    };
  }

  const store = getUserStore();
  for (const existing of store.values()) {
    if (existing.email.toLowerCase() === email) {
      return {
        ok: false,
        status: 409,
        error: "An account with this email address already exists.",
      };
    }
    if (existing.handle.toLowerCase() === handle.toLowerCase()) {
      return {
        ok: false,
        status: 409,
        error: `The citizen handle ${handle} is already taken.`,
      };
    }
  }

  const [avatarColor, accentColor] =
    AVATAR_PAIRS[store.size % AVATAR_PAIRS.length];
  const record: StoredAuthRecord = {
    id: `user-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`,
    name,
    email,
    handle,
    avatarColor,
    accentColor,
    createdAt: new Date().toISOString().slice(0, 10),
    passwordHash: hashPassword(password),
  };

  store.set(record.id, record);
  return { ok: true, user: toPublicUser(record) };
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
