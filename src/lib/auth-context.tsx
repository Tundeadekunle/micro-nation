"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  AuthErrorResponse,
  AuthSessionResponse,
  AuthUser,
  SignInPayload,
  SignUpPayload,
} from "./auth-types";

export type AuthActionResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  authNotice: string | null;
  signIn: (payload: SignInPayload) => Promise<AuthActionResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  clearAuthNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
}) {
  const hasInitial = initialUser !== undefined;
  const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
  const [loading, setLoading] = useState(!hasInitial);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    if (hasInitial) return;
    let cancelled = false;

    async function hydrateSession() {
      try {
        const res = await fetch("/api/auth/session", {
          method: "GET",
          credentials: "same-origin",
        });
        if (!res.ok) {
          if (!cancelled) setUser(null);
          return;
        }
        const data = (await res.json()) as AuthSessionResponse;
        if (!cancelled) {
          setUser(data.user ?? null);
        }
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrateSession();
    return () => {
      cancelled = true;
    };
  }, [hasInitial]);

  const signIn = useCallback(async (payload: SignInPayload): Promise<AuthActionResult> => {
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: AuthUser } & Partial<AuthErrorResponse>;
      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || "Unable to sign in." };
      }
      setUser(data.user);
      setAuthNotice(null);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Network error while signing in. Please try again." };
    }
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload): Promise<AuthActionResult> => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { user?: AuthUser } & Partial<AuthErrorResponse>;
      if (!res.ok || !data.user) {
        return { ok: false, error: data.error || "Unable to create account." };
      }
      setUser(data.user);
      setAuthNotice(null);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Network error while creating account. Please try again." };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/signout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Clear local session even if request fails
    }
    setUser(null);
    setAuthNotice("You have been signed out.");
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authNotice,
        signIn,
        signUp,
        signOut,
        clearAuthNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
