"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNation } from "@/lib/nation-context";
import {
  Landmark,
  Coins,
  ShieldAlert,
  TrendingUp,
  ArrowUpRight,
  Gift,
  PlusCircle,
} from "lucide-react";

export function ObservatoryDrawer() {
  const { activeNation, issuePoints } = useNation();

  const [issueMode, setIssueMode] = useState<"reward_citizen" | "mint_to_treasury">(
    "reward_citizen"
  );
  const [targetCitizenId, setTargetCitizenId] = useState(
    activeNation.citizens[1]?.id ?? activeNation.citizens[0]?.id ?? ""
  );
  const [amount, setAmount] = useState("1000");
  const [memo, setMemo] = useState("");

  useEffect(() => {
    if (!activeNation.citizens.some((c) => c.id === targetCitizenId)) {
      setTargetCitizenId(
        activeNation.citizens[1]?.id ?? activeNation.citizens[0]?.id ?? ""
      );
    }
  }, [activeNation.id, activeNation.citizens, targetCitizenId]);

  const metrics = useMemo(() => {
    const citizenHeld = activeNation.citizens.reduce((s, c) => s + c.points, 0);
    const projectFunded = activeNation.projects.reduce((s, p) => s + p.fundedPoints, 0);
    const businessVolume = activeNation.businesses.reduce(
      (s, b) => s + b.revenuePoints,
      0
    );
    const circulating = Math.max(
      citizenHeld,
      activeNation.totalIssuedPoints - activeNation.treasuryPoints
    );
    const treasuryPct = Math.round(
      (activeNation.treasuryPoints / Math.max(1, activeNation.totalIssuedPoints)) * 100
    );
    const circulationPct = Math.max(0, 100 - treasuryPct);

    const topCitizens = [...activeNation.citizens]
      .sort((a, b) => b.points - a.points)
      .slice(0, 5);

    return {
      citizenHeld,
      projectFunded,
      businessVolume,
      circulating,
      treasuryPct,
      circulationPct,
      topCitizens,
    };
  }, [activeNation]);

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) return;
    issuePoints({
      mode: issueMode,
      targetCitizenId: issueMode === "reward_citizen" ? targetCitizenId : undefined,
      amount: numeric,
      memo,
    });
    setMemo("");
  };

  return (
    <div className="space-y-5">
      {/* Non-redeemable Compliance Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-cyan-300/80 bg-cyan-50/80 p-3.5 text-xs text-cyan-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
        <div>
          <span className="font-bold">
            Public Non-Redeemable Points Observatory ({activeNation.currencyName} ·{" "}
            {activeNation.currencySymbol})
          </span>
          <p className="mt-0.5 text-[11px] leading-relaxed text-cyan-900/80">
            {activeNation.nonRedeemableNotice}
          </p>
        </div>
      </div>

      {/* Headline Economy KPIs */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Total Issued Supply</span>
            <Landmark className="h-3.5 w-3.5 text-cyan-600" />
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold text-stone-900">
            {activeNation.totalIssuedPoints.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-cyan-700">
            {activeNation.currencySymbol} (Non-Redeemable)
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Civic Treasury Reserve</span>
            <Coins className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold text-stone-900">
            {activeNation.treasuryPoints.toLocaleString()}
          </div>
          <div className="text-[10px] font-semibold text-amber-700">
            {metrics.treasuryPct}% of total supply
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Studio Commerce Vol.</span>
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold text-stone-900">
            {metrics.businessVolume.toLocaleString()}
          </div>
          <div className="text-[10px] font-medium text-emerald-700">
            Across {activeNation.businesses.length} citizen studios
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white/95 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Project & Contest Pools</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-indigo-600" />
          </div>
          <div className="font-mono-num mt-1 text-lg font-bold text-stone-900">
            {metrics.projectFunded.toLocaleString()}
          </div>
          <div className="text-[10px] font-medium text-indigo-700">
            Funded across {activeNation.projects.length} builds
          </div>
        </div>
      </div>

      {/* Supply Distribution & Top Holders Visual Bar */}
      <div className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h5 className="font-display text-xs font-bold uppercase tracking-wider text-stone-800">
            Supply Allocation & Citizen Distribution
          </h5>
          <span className="font-mono-num text-[11px] font-semibold text-cyan-800">
            {metrics.circulationPct}% Circulating
          </span>
        </div>

        <div className="flex h-3 overflow-hidden rounded-full bg-stone-200">
          <div
            className="bg-gradient-to-r from-cyan-500 to-sky-400 transition-all"
            style={{ width: `${metrics.circulationPct}%` }}
            title="Circulating among citizens & projects"
          />
          <div
            className="bg-amber-400 transition-all"
            style={{ width: `${metrics.treasuryPct}%` }}
            title="Held in Civic Treasury"
          />
        </div>
        <div className="flex justify-between text-[10px] font-semibold text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-500" /> Circulating (
            {metrics.circulating.toLocaleString()} {activeNation.currencySymbol})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Treasury Reserve (
            {activeNation.treasuryPoints.toLocaleString()} {activeNation.currencySymbol})
          </span>
        </div>

        {/* Top Citizen Point Balances Mini Bar Chart */}
        <div className="space-y-2 border-t border-stone-100 pt-3">
          <div className="text-[11px] font-bold text-stone-600">
            Top Citizen Balances
          </div>
          {metrics.topCitizens.map((cit) => {
            const maxPts = metrics.topCitizens[0]?.points || 1;
            const barW = Math.max(8, Math.round((cit.points / maxPts) * 100));
            return (
              <div key={cit.id} className="flex items-center gap-2 text-xs">
                <span className="w-16 truncate font-semibold text-stone-700">
                  {cit.name}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${barW}%`,
                      backgroundColor: cit.avatarColor,
                    }}
                  />
                </div>
                <span className="font-mono-num w-20 text-right text-[11px] font-bold text-stone-800">
                  {cit.points.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Issue Non-Redeemable Points Panel */}
      <form
        onSubmit={handleIssue}
        className="space-y-3 rounded-2xl border border-amber-300/70 bg-gradient-to-br from-amber-50/70 to-white p-4 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <h5 className="font-display text-xs font-bold uppercase tracking-wider text-amber-950">
            Issue Non-Redeemable {activeNation.currencySymbol}
          </h5>
          <span className="rounded bg-amber-200/70 px-2 py-0.5 text-[10px] font-bold text-amber-950">
            Policy: {activeNation.governance.pointIssuancePolicy.replace("_", " ")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-amber-100/70 p-1">
          <button
            type="button"
            onClick={() => setIssueMode("reward_citizen")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
              issueMode === "reward_citizen"
                ? "bg-white text-amber-950 shadow-xs"
                : "text-amber-800"
            }`}
          >
            <Gift className="h-3.5 w-3.5" /> Reward Citizen
          </button>
          <button
            type="button"
            onClick={() => setIssueMode("mint_to_treasury")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold transition ${
              issueMode === "mint_to_treasury"
                ? "bg-white text-amber-950 shadow-xs"
                : "text-amber-800"
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" /> Mint to Treasury
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {issueMode === "reward_citizen" ? (
            <select
              value={targetCitizenId}
              onChange={(e) => setTargetCitizenId(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              {activeNation.citizens.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.role})
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-600">
              Destination: Civic Treasury
            </div>
          )}
          <input
            type="number"
            min={50}
            step={50}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Points amount"
            className="font-mono-num rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold"
          />
        </div>

        <input
          type="text"
          required
          placeholder="Public audit memo (e.g., Hackathon judging reward, Q1 public goods reserve)"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
        />

        <button
          type="submit"
          className="w-full rounded-xl bg-amber-600 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700"
        >
          {issueMode === "reward_citizen"
            ? `Disburse ${Number(amount || 0).toLocaleString()} ${activeNation.currencySymbol} Reward`
            : `Mint ${Number(amount || 0).toLocaleString()} ${activeNation.currencySymbol} to Treasury`}
        </button>
      </form>

      {/* Public Economy Ledger */}
      <div>
        <h5 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-stone-700">
          Public Transparency Ledger ({activeNation.transactions.length})
        </h5>
        <div className="space-y-2">
          {activeNation.transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-white/95 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                  <span className="truncate">{tx.fromLabel}</span>
                  <span className="text-stone-400">→</span>
                  <span className="truncate text-cyan-800">{tx.toLabel}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-stone-500">{tx.memo}</div>
                <div className="mt-1 flex items-center gap-2 text-[10px] text-stone-400">
                  <span className="font-mono-num">{tx.timestamp}</span>
                  <span>·</span>
                  <span className="uppercase">{tx.type.replace("_", " ")}</span>
                </div>
              </div>
              <div className="font-mono-num shrink-0 rounded-lg bg-cyan-50 px-2 py-1 text-xs font-bold text-cyan-900">
                +{tx.amount.toLocaleString()} {activeNation.currencySymbol}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
