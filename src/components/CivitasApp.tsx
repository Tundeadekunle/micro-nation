"use client";

import React, { useState } from "react";
import { useNation } from "@/lib/nation-context";
import { useAuth } from "@/lib/auth-context";
import { Citizen, DISTRICTS, DistrictId } from "@/lib/types";
import { AuthGate } from "./AuthGate";
import { IsometricCityCanvas } from "./IsometricCityCanvas";
import { NationFeed } from "./NationFeed";
import { FoundNationModal } from "./FoundNationModal";
import { PlazaDrawer } from "./drawers/PlazaDrawer";
import { LibraryDrawer } from "./drawers/LibraryDrawer";
import { AmphitheaterDrawer } from "./drawers/AmphitheaterDrawer";
import { ObservatoryDrawer } from "./drawers/ObservatoryDrawer";
import { WorkshopDrawer } from "./drawers/WorkshopDrawer";
import { MarketDrawer } from "./drawers/MarketDrawer";
import { LoungeDrawer } from "./drawers/LoungeDrawer";
import {
  ChevronDown,
  Coins,
  Globe,
  Landmark,
  LogOut,
  Plus,
  UserPlus,
  Users,
  X,
  CheckCircle2,
} from "lucide-react";

export function CivitasApp() {
  const { user, loading, signOut } = useAuth();
  const { nations, activeNation, currentUser, selectNation, toast } = useNation();

  const [activeDistrict, setActiveDistrict] = useState<DistrictId | null>(null);
  const [loungeInitialTab, setLoungeInitialTab] = useState<"citizens" | "invites">(
    "citizens"
  );
  const [highlightedCitizenId, setHighlightedCitizenId] = useState<string | null>(
    null
  );
  const [showNationMenu, setShowNationMenu] = useState(false);
  const [showFoundModal, setShowFoundModal] = useState(false);

  const handleSignOut = async () => {
    setActiveDistrict(null);
    setShowNationMenu(false);
    setShowFoundModal(false);
    await signOut();
  };

  if (loading) {
    return (
      <main
        className="flex h-screen w-screen items-center justify-center"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, #fbf6ec 0%, #f1e7d5 58%, #e5d6be 100%)",
        }}
      >
        <div
          role="status"
          className="civic-drawer-glass flex items-center gap-3 rounded-2xl border border-cyan-200 px-5 py-3.5 text-xs font-semibold text-stone-700 shadow-lg"
        >
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-500" />
          <span>Verifying Civic Passport...</span>
        </div>
      </main>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  const openDistrict = (district: DistrictId) => {
    setHighlightedCitizenId(null);
    if (district === "lounge") setLoungeInitialTab("citizens");
    setActiveDistrict(district);
  };

  const openInvitePortal = () => {
    setHighlightedCitizenId(null);
    setLoungeInitialTab("invites");
    setActiveDistrict("lounge");
  };

  const handleSelectCitizen = (citizen: Citizen) => {
    setHighlightedCitizenId(citizen.id);
    setLoungeInitialTab("citizens");
    setActiveDistrict("lounge");
  };

  const activeDistrictMeta = activeDistrict ? DISTRICTS[activeDistrict] : null;

  return (
    <main className="relative h-screen w-screen overflow-hidden">
      {/* Full-viewport Interactive Isometric City */}
      <IsometricCityCanvas
        nation={activeNation}
        activeDistrict={activeDistrict}
        onSelectDistrict={openDistrict}
        onSelectCitizen={handleSelectCitizen}
      />

      {/* ==================== TOP-LEFT NATION SWITCHER & STATUS HUD ==================== */}
      <div className="fixed left-4 top-4 z-30 flex flex-wrap items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNationMenu((s) => !s)}
            className="flex items-center gap-2.5 rounded-full border border-stone-400/35 bg-[#fcf8f0]/92 py-1.5 pl-2 pr-3.5 shadow-md backdrop-blur-md transition hover:border-cyan-500/60"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-600 font-display text-xs font-bold text-white shadow-xs">
              {activeNation.emblem}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 font-display text-xs font-bold leading-tight text-stone-900">
                <span>{activeNation.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-500" />
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-stone-500">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="font-mono-num">
                  {activeNation.totalCitizenCount.toLocaleString()} citizens
                </span>
                <span>·</span>
                <span className="font-mono-num text-cyan-800 font-semibold">
                  {activeNation.onlineCount} live
                </span>
              </div>
            </div>
          </button>

          {showNationMenu && (
            <div className="absolute left-0 mt-2 w-72 overflow-hidden rounded-2xl border border-stone-300/70 bg-[#fcf8f0]/98 p-2 shadow-xl backdrop-blur-lg">
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Digital Societies ({nations.length})
              </div>
              <div className="space-y-1">
                {nations.map((n) => {
                  const isSelected = n.id === activeNation.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        selectNation(n.id);
                        setShowNationMenu(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition ${
                        isSelected
                          ? "bg-cyan-100/80 text-cyan-950"
                          : "hover:bg-stone-200/60 text-stone-800"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-600 font-display text-[11px] font-bold text-white">
                          {n.emblem}
                        </div>
                        <div>
                          <div className="text-xs font-bold">{n.name}</div>
                          <div className="font-mono-num text-[10px] text-stone-500">
                            {n.totalCitizenCount.toLocaleString()} citizens ·{" "}
                            {n.currencySymbol}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="rounded-full bg-cyan-600 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 border-t border-stone-200 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowNationMenu(false);
                    setShowFoundModal(true);
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-600 py-2 text-xs font-bold text-white transition hover:bg-cyan-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create a New Digital Nation
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Citizen Points Balance Pill */}
        <button
          type="button"
          onClick={() => openDistrict("observatory")}
          className="hidden items-center gap-1.5 rounded-full border border-stone-400/35 bg-[#fcf8f0]/90 px-3 py-2 text-xs font-semibold text-stone-800 shadow-md backdrop-blur-md transition hover:border-amber-400 lg:flex"
          title="Open Public Economy Observatory"
        >
          <Coins className="h-3.5 w-3.5 text-amber-600" />
          <span className="font-mono-num font-bold">
            {currentUser.points.toLocaleString()}
          </span>
          <span className="text-[11px] font-bold text-cyan-800">
            {activeNation.currencySymbol}
          </span>
        </button>

        {/* Signed-in Citizen Passport & Sign Out Pill */}
        <div
          data-testid="user-account-pill"
          className="flex items-center gap-2 rounded-full border border-stone-400/35 bg-[#fcf8f0]/92 py-1 pl-1.5 pr-2 shadow-md backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => handleSelectCitizen(currentUser)}
            className="flex items-center gap-1.5 rounded-full pr-1 text-left transition hover:opacity-85"
            title={`Signed in as ${user.name} (${user.email})`}
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-xs"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="hidden text-xs font-bold text-stone-800 sm:inline">
              {user.name}
            </span>
          </button>
          <span className="h-4 w-px bg-stone-300" aria-hidden="true" />
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-stone-600 transition hover:bg-rose-100 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* ==================== TOP-RIGHT TRANSLUCENT CYAN PILL NAV (REFERENCE STYLE) ==================== */}
      <nav
        aria-label="Primary civic navigation"
        className="hud-cyan-pill fixed right-4 top-4 z-30 flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold text-white"
      >
        <button
          type="button"
          onClick={() => openDistrict("plaza")}
          aria-label="Capitol & Nation Overview"
          title="Capitol & Nation Overview"
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${
            activeDistrict === "plaza"
              ? "bg-white text-cyan-900 shadow-xs"
              : "hover:bg-white/15"
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Capitol</span>
        </button>
        <button
          type="button"
          onClick={() => openDistrict("observatory")}
          aria-label="Public Economy Dashboard"
          title="Public Economy Dashboard"
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${
            activeDistrict === "observatory"
              ? "bg-white text-cyan-900 shadow-xs"
              : "hover:bg-white/15"
          }`}
        >
          <Landmark className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Economy</span>
        </button>
        <button
          type="button"
          onClick={openInvitePortal}
          aria-label="Invite Citizens"
          title="Invite Citizens"
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${
            activeDistrict === "lounge" && loungeInitialTab === "invites"
              ? "bg-white text-cyan-900 shadow-xs"
              : "hover:bg-white/15"
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Invite</span>
        </button>
        <button
          type="button"
          onClick={() => setShowFoundModal(true)}
          aria-label="Found a New Digital Nation"
          title="Found a New Digital Nation"
          className="ml-0.5 flex items-center gap-1 rounded-full bg-white px-3 py-1 font-bold text-cyan-900 shadow-xs transition hover:bg-cyan-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Found Nation</span>
        </button>
      </nav>

      {/* ==================== FLOATING BOTTOM-CENTER NATION FEED & DOCK ==================== */}
      <NationFeed
        activeDistrict={activeDistrict}
        onSelectDistrict={openDistrict}
      />

      {/* ==================== RIGHT SLIDE-OVER CIVIC BUILDING DRAWER ==================== */}
      {activeDistrict && activeDistrictMeta && (
        <aside
          aria-label={activeDistrictMeta.label}
          className="civic-drawer-glass fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-[470px] flex-col"
        >
          {/* Drawer Header */}
          <div className="border-b border-stone-300/60 bg-gradient-to-r from-cyan-50/85 via-[#fcf8f0] to-amber-50/70 px-5 pb-3 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-cyan-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-900">
                  {activeDistrictMeta.civicRole}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-stone-900">
                  {activeDistrictMeta.label}
                </h2>
                <p className="text-xs text-stone-500">
                  {activeDistrictMeta.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDistrict(null)}
                className="rounded-full border border-stone-300/70 bg-white/80 p-1.5 text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900"
                title="Close panel and return to map"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick District Switcher Strip */}
            <div className="mt-3 flex flex-wrap gap-1">
              {(Object.keys(DISTRICTS) as DistrictId[]).map((dId) => {
                const isSelected = activeDistrict === dId;
                return (
                  <button
                    key={dId}
                    type="button"
                    onClick={() => openDistrict(dId)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      isSelected
                        ? "bg-cyan-600 text-white shadow-xs"
                        : "bg-stone-200/70 text-stone-600 hover:bg-stone-300/70"
                    }`}
                  >
                    {DISTRICTS[dId].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drawer Content */}
          <div className="slim-scroll-dark flex-1 overflow-y-auto px-5 py-4">
            {activeDistrict === "plaza" && (
              <PlazaDrawer onNavigateDistrict={openDistrict} />
            )}
            {activeDistrict === "library" && <LibraryDrawer />}
            {activeDistrict === "amphitheater" && <AmphitheaterDrawer />}
            {activeDistrict === "observatory" && <ObservatoryDrawer />}
            {activeDistrict === "workshop" && <WorkshopDrawer />}
            {activeDistrict === "market" && <MarketDrawer />}
            {activeDistrict === "lounge" && (
              <LoungeDrawer
                key={`${activeNation.id}-${loungeInitialTab}-${highlightedCitizenId ?? "none"}`}
                highlightedCitizenId={highlightedCitizenId}
                initialTab={loungeInitialTab}
              />
            )}
          </div>
        </aside>
      )}

      {/* ==================== CREATE DIGITAL NATION MODAL ==================== */}
      <FoundNationModal
        open={showFoundModal}
        onClose={() => setShowFoundModal(false)}
      />

      {/* ==================== LIVE ACTION TOAST ==================== */}
      {toast && (
        <div
          className={`pointer-events-none fixed top-20 z-50 flex items-center gap-2 rounded-full border border-cyan-300 bg-stone-900/92 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-all ${
            activeDistrict ? "left-6" : "left-1/2 -translate-x-1/2"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Subtle onboarding hint pill when no drawer is open */}
      {!activeDistrict && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-20 hidden items-center gap-2 rounded-full border border-stone-400/30 bg-[#fcf8f0]/88 px-3.5 py-1.5 text-[11px] font-medium text-stone-700 shadow-sm backdrop-blur-md lg:flex">
          <Users className="h-3.5 w-3.5 text-cyan-700" />
          <span>Click any building or citizen to govern {activeNation.name}</span>
        </div>
      )}
    </main>
  );
}
