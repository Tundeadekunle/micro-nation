"use client";

import React from "react";
import { useNation } from "@/lib/nation-context";
import { DISTRICTS, DistrictId } from "@/lib/types";
import {
  Crown,
  Users,
  Landmark,
  ScrollText,
  Vote,
  Hammer,
  Store,
  ShieldCheck,
  Sparkles,
  RotateCcw,
} from "lucide-react";

export function PlazaDrawer({
  onNavigateDistrict,
}: {
  onNavigateDistrict: (d: DistrictId) => void;
}) {
  const { activeNation, resetDemoData } = useNation();

  const citizenMap = new Map(activeNation.citizens.map((c) => [c.id, c]));
  const activeProposals = activeNation.proposals.filter((p) => p.status === "active").length;
  const openElections = activeNation.elections.filter((e) => e.status === "open").length;

  const quickDistricts: Array<{ id: DistrictId; icon: React.ReactNode; stat: string }> = [
    {
      id: "library",
      icon: <ScrollText className="h-4 w-4 text-amber-700" />,
      stat: `${activeNation.constitution.length} Articles`,
    },
    {
      id: "amphitheater",
      icon: <Vote className="h-4 w-4 text-cyan-700" />,
      stat: `${activeProposals} Proposals · ${openElections} Elections`,
    },
    {
      id: "observatory",
      icon: <Landmark className="h-4 w-4 text-emerald-700" />,
      stat: `${activeNation.treasuryPoints.toLocaleString()} ${activeNation.currencySymbol}`,
    },
    {
      id: "workshop",
      icon: <Hammer className="h-4 w-4 text-indigo-700" />,
      stat: `${activeNation.projects.length} Projects`,
    },
    {
      id: "market",
      icon: <Store className="h-4 w-4 text-orange-700" />,
      stat: `${activeNation.businesses.length} Studios`,
    },
    {
      id: "lounge",
      icon: <Users className="h-4 w-4 text-sky-700" />,
      stat: `${activeNation.totalCitizenCount.toLocaleString()} Citizens`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Identity Hero Card */}
      <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-50/90 via-white to-amber-50/70 p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-600 font-display text-xl font-bold text-white shadow-md">
            {activeNation.emblem}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-stone-900">
                {activeNation.name}
              </h3>
              <span className="rounded-full bg-cyan-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-cyan-800">
                {activeNation.governance.model.replace("_", " ")}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-medium italic text-cyan-900/80">
              “{activeNation.motto}”
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              {activeNation.description}
            </p>
          </div>
        </div>

        {/* Key Civic Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-stone-200/80 bg-white/80 p-3">
            <div className="text-[11px] font-medium text-stone-500">Citizens</div>
            <div className="font-mono-num mt-0.5 text-lg font-bold text-stone-900">
              {activeNation.totalCitizenCount.toLocaleString()}
            </div>
            <div className="text-[10px] font-medium text-emerald-700">
              {activeNation.onlineCount} active now
            </div>
          </div>
          <div className="rounded-xl border border-stone-200/80 bg-white/80 p-3">
            <div className="text-[11px] font-medium text-stone-500">Treasury</div>
            <div className="font-mono-num mt-0.5 text-lg font-bold text-stone-900">
              {(activeNation.treasuryPoints / 1000).toFixed(1)}k
            </div>
            <div className="text-[10px] font-medium text-cyan-700">
              {activeNation.currencySymbol} points
            </div>
          </div>
          <div className="rounded-xl border border-stone-200/80 bg-white/80 p-3">
            <div className="text-[11px] font-medium text-stone-500">Founded</div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-stone-900">
              {activeNation.foundedAt}
            </div>
            <div className="text-[10px] font-medium text-stone-500">
              Quorum {activeNation.governance.quorumPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* Non-redeemable Points Charter Badge */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-50/80 p-3.5 text-xs text-amber-950">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <span className="font-semibold">Non-Redeemable Community Economy:</span>{" "}
          {activeNation.nonRedeemableNotice}
        </div>
      </div>

      {/* Leadership Council */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h4 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-stone-700">
            <Crown className="h-4 w-4 text-amber-600" />
            Elected Leadership Structure
          </h4>
          <button
            type="button"
            onClick={() => onNavigateDistrict("amphitheater")}
            className="text-xs font-semibold text-cyan-700 hover:underline"
          >
            Run election →
          </button>
        </div>
        <div className="space-y-2.5">
          {activeNation.leadership.map((role) => {
            const holder = citizenMap.get(role.holderCitizenId);
            return (
              <div
                key={role.id}
                className="rounded-xl border border-stone-200 bg-white/90 p-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                      style={{ backgroundColor: holder?.avatarColor ?? "#0ea5e9" }}
                    >
                      {(holder?.name ?? "?").slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-cyan-800">
                        {role.title}
                      </div>
                      <div className="text-sm font-semibold text-stone-900">
                        {holder?.name ?? "Vacant"}{" "}
                        <span className="text-xs font-normal text-stone-500">
                          {holder?.handle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-num rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-medium text-stone-600">
                    Term ends {role.termEndsAt}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {role.powers.map((power) => (
                    <span
                      key={power}
                      className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                    >
                      {power}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Civic Districts Directory */}
      <div>
        <h4 className="mb-2.5 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-stone-700">
          <Sparkles className="h-4 w-4 text-cyan-600" />
          Explore Civic Districts
        </h4>
        <div className="grid grid-cols-2 gap-2.5">
          {quickDistricts.map((item) => {
            const meta = DISTRICTS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateDistrict(item.id)}
                className="group rounded-xl border border-stone-200 bg-white/90 p-3 text-left transition hover:border-cyan-400 hover:bg-cyan-50/40"
              >
                <div className="flex items-center justify-between">
                  {item.icon}
                  <span className="text-[10px] font-semibold text-stone-400 group-hover:text-cyan-700">
                    Open →
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-stone-900">
                  {meta.label}
                </div>
                <div className="mt-0.5 text-[11px] text-stone-500">{item.stat}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Demo Data Reset */}
      <div className="border-t border-stone-200/80 pt-4">
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-100/80 px-3 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-200/70"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Local Demo State to Initial Seed
        </button>
      </div>
    </div>
  );
}
