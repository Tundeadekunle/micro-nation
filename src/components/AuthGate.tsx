"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { DEMO_ACCOUNTS } from "@/lib/auth-types";
import {
  ShieldCheck,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Globe,
} from "lucide-react";

export function AuthGate() {
  const { signIn, signUp, authNotice, clearAuthNotice } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Sign-up fields
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: "signin" | "signup") => {
    setMode(nextMode);
    setError(null);
    clearAuthNotice();
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await signIn({ identifier, password });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await signUp({
      name,
      handle: handle.trim() || name.trim().toLowerCase().replace(/\s+/g, "_"),
      email,
      password: signUpPassword,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setMode("signin");
    setIdentifier(demoEmail);
    setPassword("civitas123");
    setError(null);
    clearAuthNotice();
  };

  return (
    <div
      className="relative flex min-h-screen w-screen items-center justify-center overflow-y-auto px-4 py-8"
      style={{
        background:
          "radial-gradient(circle at 50% 38%, #fbf6ec 0%, #f1e7d5 56%, #e5d6be 100%)",
      }}
    >
      {/* Subtle isometric grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(34,211,238,0.22), transparent 36%), radial-gradient(circle at 82% 75%, rgba(245,158,11,0.18), transparent 40%)",
        }}
      />

      <section
        aria-label="Civitas Authentication"
        className="civic-drawer-glass relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-cyan-200/80 shadow-2xl"
      >
        {/* Header */}
        <div className="border-b border-stone-200/80 bg-gradient-to-r from-cyan-50/90 via-[#fcf8f0] to-amber-50/80 px-6 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-md">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-900">
                <ShieldCheck className="h-3 w-3" />
                Civic Passport
              </div>
              <h1 className="mt-1 font-display text-xl font-bold text-stone-900">
                Welcome to Civitas
              </h1>
            </div>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            Sign in with your citizen passport to govern digital societies, vote in
            the Amphitheater, manage non-redeemable points, and found new nations.
          </p>

          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-stone-200/75 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => switchMode("signin")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                mode === "signin"
                  ? "bg-white text-cyan-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => switchMode("signup")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                mode === "signup"
                  ? "bg-white text-cyan-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create Account
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="px-6 py-5">
          {authNotice && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300/70 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{authNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {mode === "signin" ? (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="signin-identifier"
                  className="block text-xs font-bold text-stone-800"
                >
                  Email or Citizen Handle
                </label>
                <input
                  id="signin-identifier"
                  name="identifier"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="tunde@devrepublic.civ or @tunde"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-bold text-stone-800"
                >
                  Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-3.5 pr-10 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:text-stone-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-700 disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? "Signing in..." : "Sign In to Civitas"}
              </button>

              {/* Demo Accounts Quick-Fill */}
              <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 p-3.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-950">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    Demo Citizen Passports
                  </span>
                  <span className="font-mono-num text-[10px] font-semibold text-amber-800">
                    pw: civitas123
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {DEMO_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.email}
                      type="button"
                      onClick={() => fillDemoAccount(acct.email)}
                      className="flex items-center gap-2 rounded-xl border border-stone-200/90 bg-white/95 px-2.5 py-2 text-left transition hover:border-cyan-400 hover:bg-cyan-50/50"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: acct.avatarColor }}
                      >
                        {acct.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11px] font-bold text-stone-900">
                          {acct.name}
                        </span>
                        <span className="block truncate text-[10px] text-stone-500">
                          {acct.handle}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-bold text-stone-800"
                  >
                    Display Name
                  </label>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    required
                    placeholder="e.g., Ada"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-handle"
                    className="block text-xs font-bold text-stone-800"
                  >
                    Citizen Handle
                  </label>
                  <input
                    id="signup-handle"
                    name="handle"
                    type="text"
                    placeholder="@ada_builds"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-bold text-stone-800"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="ada@civitas.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-bold text-stone-800"
                >
                  Password
                </label>
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-700 disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {submitting ? "Creating passport..." : "Create Civic Passport"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
