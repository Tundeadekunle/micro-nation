"use client";

import React, { useEffect, useState } from "react";
import { useNation } from "@/lib/nation-context";
import { useAuth } from "@/lib/auth-context";
import { GovernanceModel } from "@/lib/types";
import { X, Flag, Sparkles } from "lucide-react";

export function FoundNationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { createNation, currentUser } = useNation();
  const { user: authUser } = useAuth();

  const [name, setName] = useState("");
  const [emblem, setEmblem] = useState("");
  const [motto, setMotto] = useState("");
  const [description, setDescription] = useState("");
  const [founderName, setFounderName] = useState(authUser?.name ?? currentUser.name);

  useEffect(() => {
    if (open) {
      setFounderName(authUser?.name ?? currentUser.name);
    }
  }, [open, authUser?.name, currentUser.name]);
  const [currencyName, setCurrencyName] = useState("Civic Credits");
  const [currencySymbol, setCurrencySymbol] = useState("CIV");
  const [initialTreasury, setInitialTreasury] = useState("100000");
  const [governanceModel, setGovernanceModel] = useState<GovernanceModel>("republic");
  const [quorumPercent, setQuorumPercent] = useState("25");
  const [approvalThresholdPercent, setApprovalThresholdPercent] = useState("60");
  const [firstArticleTitle, setFirstArticleTitle] = useState(
    "Founding Sovereignty & Citizen Rights"
  );
  const [firstArticleBody, setFirstArticleBody] = useState(
    "All verified citizens hold an equal vote in the Amphitheater, transparent access to the Treasury Observatory, and the right to establish studios and community projects."
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createNation({
      name,
      emblem: emblem || name.slice(0, 2),
      motto,
      description,
      founderName,
      currencyName,
      currencySymbol,
      initialTreasury: Math.max(1000, Number(initialTreasury) || 100000),
      governanceModel,
      quorumPercent: Number(quorumPercent) || 25,
      approvalThresholdPercent: Number(approvalThresholdPercent) || 60,
      firstArticleTitle,
      firstArticleBody,
    });
    setName("");
    setEmblem("");
    setMotto("");
    setDescription("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="found-nation-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 p-4 backdrop-blur-xs"
    >
      <div className="civic-drawer-glass flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-cyan-200/70 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200/90 bg-gradient-to-r from-cyan-50/90 to-amber-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-white shadow-sm">
              <Flag className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="found-nation-title"
                className="font-display text-lg font-bold text-stone-900"
              >
                Found a Digital Nation
              </h2>
              <p className="text-xs text-stone-500">
                Establish identity, governance rules, constitution & non-redeemable
                points.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Found Nation modal"
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="slim-scroll-dark flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-3">
              <label className="block text-xs font-bold text-stone-800">
                Nation Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Nova Guild Republic"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Emblem
              </label>
              <input
                type="text"
                maxLength={2}
                placeholder="NG"
                value={emblem}
                onChange={(e) => setEmblem(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-center font-display text-xs font-bold uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-800">
                National Motto
              </label>
              <input
                type="text"
                placeholder="e.g., Build Openly, Govern Fairly"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Founder Name
              </label>
              <input
                type="text"
                required
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-800">
              Society Description
            </label>
            <textarea
              rows={2}
              placeholder="Who are your citizens and what will your miniature civilization build together?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          {/* Non-Redeemable Points Economy */}
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50/60 p-3.5 space-y-2.5">
            <div className="text-xs font-bold text-amber-950">
              Internal Non-Redeemable Community Points
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-stone-700">
                  Points Name
                </label>
                <input
                  type="text"
                  required
                  value={currencyName}
                  onChange={(e) => setCurrencyName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-700">
                  Symbol (3-5 chars)
                </label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={currencySymbol}
                  onChange={(e) =>
                    setCurrencySymbol(e.target.value.toUpperCase())
                  }
                  className="font-mono-num mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-700">
                  Genesis Treasury
                </label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={initialTreasury}
                  onChange={(e) => setInitialTreasury(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Governance Rules */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Governance Model
              </label>
              <select
                value={governanceModel}
                onChange={(e) =>
                  setGovernanceModel(e.target.value as GovernanceModel)
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="republic">Republic</option>
                <option value="council">Steward Council</option>
                <option value="direct_democracy">Direct Democracy</option>
                <option value="meritocracy">Meritocracy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Quorum (%)
              </label>
              <input
                type="number"
                min={5}
                max={80}
                value={quorumPercent}
                onChange={(e) => setQuorumPercent(e.target.value)}
                className="font-mono-num mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Approval (%)
              </label>
              <input
                type="number"
                min={50}
                max={90}
                value={approvalThresholdPercent}
                onChange={(e) => setApprovalThresholdPercent(e.target.value)}
                className="font-mono-num mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          {/* Starter Constitutional Article I */}
          <div className="space-y-2 rounded-2xl border border-stone-200 bg-white/80 p-3.5">
            <div className="text-xs font-bold text-stone-800">
              Constitution — Article I
            </div>
            <input
              type="text"
              required
              value={firstArticleTitle}
              onChange={(e) => setFirstArticleTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold"
            />
            <textarea
              rows={3}
              required
              value={firstArticleBody}
              onChange={(e) => setFirstArticleBody(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-200/70"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-cyan-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-700"
            >
              <Sparkles className="h-4 w-4" />
              Found Digital Nation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
