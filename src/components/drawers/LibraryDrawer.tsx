"use client";

import React, { useEffect, useState } from "react";
import { useNation } from "@/lib/nation-context";
import { GovernanceModel, GovernanceRules } from "@/lib/types";
import { BookOpen, Sliders, Plus, Pencil, Check, X } from "lucide-react";

export function LibraryDrawer() {
  const {
    activeNation,
    addConstitutionArticle,
    updateConstitutionArticle,
    updateGovernanceRules,
  } = useNation();

  const [tab, setTab] = useState<"constitution" | "governance">("constitution");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const [rules, setRules] = useState<GovernanceRules>(activeNation.governance);
  const [electionCycleInput, setElectionCycleInput] = useState(
    String(activeNation.governance.electionCycleDays)
  );

  useEffect(() => {
    setRules(activeNation.governance);
    setElectionCycleInput(String(activeNation.governance.electionCycleDays));
  }, [activeNation.id, activeNation.governance]);

  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    addConstitutionArticle(newTitle, newBody);
    setNewTitle("");
    setNewBody("");
    setShowAddForm(false);
  };

  const handleSaveEdit = (articleId: string) => {
    if (!editTitle.trim() || !editBody.trim()) return;
    updateConstitutionArticle(articleId, editTitle, editBody);
    setEditingId(null);
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedCycle = Math.min(
      365,
      Math.max(7, Number(electionCycleInput) || activeNation.governance.electionCycleDays)
    );
    const nextRules = { ...rules, electionCycleDays: clampedCycle };
    setRules(nextRules);
    setElectionCycleInput(String(clampedCycle));
    updateGovernanceRules(nextRules);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-200/70 p-1">
        <button
          type="button"
          onClick={() => setTab("constitution")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "constitution"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Constitution ({activeNation.constitution.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("governance")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "governance"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Governance Rules
        </button>
      </div>

      {tab === "constitution" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-sm font-bold text-stone-900">
                Charter of {activeNation.name}
              </h4>
              <p className="text-xs text-stone-500">
                Ratified foundational articles & versioned amendments.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-full bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Article
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddArticle}
              className="space-y-3 rounded-2xl border border-cyan-300 bg-cyan-50/60 p-4"
            >
              <div className="text-xs font-bold text-cyan-900">
                Draft New Constitutional Article
              </div>
              <input
                type="text"
                required
                placeholder="Article title (e.g., Open Code & Public Archives)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
              />
              <textarea
                required
                rows={3}
                placeholder="Write the constitutional provision..."
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-cyan-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-200/70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-700"
                >
                  Ratify Article
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {activeNation.constitution.map((article) => {
              const isEditing = editingId === article.id;
              return (
                <div
                  key={article.id}
                  className="rounded-2xl border border-stone-200/90 bg-white/95 p-4 shadow-xs"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-cyan-400 px-2.5 py-1.5 text-xs font-bold text-stone-900"
                      />
                      <textarea
                        rows={4}
                        value={editBody}
                        onChange={(e) => setEditBody(e.target.value)}
                        className="w-full rounded-lg border border-cyan-400 px-2.5 py-1.5 text-xs text-stone-800"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600"
                        >
                          <X className="h-3 w-3" /> Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(article.id)}
                          className="flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          <Check className="h-3 w-3" /> Save Amendment
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                              {article.number}
                            </span>
                            <span className="font-mono-num text-[10px] text-stone-400">
                              v{article.version} · {article.ratifiedAt}
                            </span>
                          </div>
                          <h5 className="mt-1.5 font-display text-sm font-bold text-stone-900">
                            {article.title}
                          </h5>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(article.id);
                            setEditTitle(article.title);
                            setEditBody(article.body);
                          }}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-cyan-700"
                          title="Amend article"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-stone-600">
                        {article.body}
                      </p>
                      <div className="mt-2.5 text-[10px] font-medium text-stone-400">
                        Ratified / Amended by {article.amendedBy}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSaveRules} className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white/95 p-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-800">
                Governance System
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    ["republic", "Parliamentary Republic"],
                    ["council", "Steward Council"],
                    ["direct_democracy", "Direct Democracy"],
                    ["meritocracy", "Builder Meritocracy"],
                  ] as Array<[GovernanceModel, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRules({ ...rules, model: value })}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      rules.model === value
                        ? "border-cyan-500 bg-cyan-50 text-cyan-900"
                        : "border-stone-200 bg-stone-50/70 text-stone-600 hover:border-stone-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex justify-between text-xs font-bold text-stone-800">
                  <span>Proposal Quorum</span>
                  <span className="font-mono-num text-cyan-700">
                    {rules.quorumPercent}%
                  </span>
                </label>
                <input
                  type="range"
                  min={5}
                  max={75}
                  step={5}
                  value={rules.quorumPercent}
                  onChange={(e) =>
                    setRules({ ...rules, quorumPercent: Number(e.target.value) })
                  }
                  className="mt-2 w-full accent-cyan-600"
                />
              </div>

              <div>
                <label className="flex justify-between text-xs font-bold text-stone-800">
                  <span>Approval Threshold</span>
                  <span className="font-mono-num text-cyan-700">
                    {rules.approvalThresholdPercent}%
                  </span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={85}
                  step={5}
                  value={rules.approvalThresholdPercent}
                  onChange={(e) =>
                    setRules({
                      ...rules,
                      approvalThresholdPercent: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-cyan-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-800">
                  Election Cycle (Days)
                </label>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={electionCycleInput}
                  onChange={(e) => setElectionCycleInput(e.target.value)}
                  className="font-mono-num mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-800">
                  Voting Weight
                </label>
                <select
                  value={rules.votingWeight}
                  onChange={(e) =>
                    setRules({
                      ...rules,
                      votingWeight: e.target.value as GovernanceRules["votingWeight"],
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="one_citizen_one_vote">1 Citizen = 1 Vote</option>
                  <option value="reputation_weighted">Reputation-Weighted</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-800">
                  Point Issuance Policy
                </label>
                <select
                  value={rules.pointIssuancePolicy}
                  onChange={(e) =>
                    setRules({
                      ...rules,
                      pointIssuancePolicy: e.target
                        .value as GovernanceRules["pointIssuancePolicy"],
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="treasury_only">Treasurer Only</option>
                  <option value="council_approved">Council Approved</option>
                  <option value="proposal_required">Proposal Vote Required</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-800">
                  Citizenship Policy
                </label>
                <select
                  value={rules.membershipPolicy}
                  onChange={(e) =>
                    setRules({
                      ...rules,
                      membershipPolicy: e.target
                        .value as GovernanceRules["membershipPolicy"],
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="open">Open Entry</option>
                  <option value="invite_only">Citizen Invite Only</option>
                  <option value="application">Application Review</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-cyan-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-cyan-700"
          >
            Save & Ratify Governance Rules
          </button>
        </form>
      )}
    </div>
  );
}
