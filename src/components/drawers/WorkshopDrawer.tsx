"use client";

import React, { useState } from "react";
import { useNation } from "@/lib/nation-context";
import { CommunityProject } from "@/lib/types";
import { Hammer, Trophy, Plus, Users, Coins, Calendar } from "lucide-react";

export function WorkshopDrawer() {
  const {
    activeNation,
    currentUser,
    createProject,
    pledgeToProject,
    joinProject,
  } = useNation();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<CommunityProject["type"]>("competition");
  const [goalPoints, setGoalPoints] = useState("5000");
  const [deadline, setDeadline] = useState("2027-01-30");
  const [pledgeAmounts, setPledgeAmounts] = useState<Record<string, string>>({});

  const citizenMap = new Map(activeNation.citizens.map((c) => [c.id, c]));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createProject({
      title,
      description,
      type,
      goalPoints: Number(goalPoints) || 5000,
      deadline,
    });
    setTitle("");
    setDescription("");
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-display text-sm font-bold text-stone-900">
            Community Projects & Competitions
          </h4>
          <p className="text-xs text-stone-500">
            Co-fund hackathons, open tools, and civic builds with{" "}
            {activeNation.currencySymbol}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 rounded-full bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Launch
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-2xl border border-cyan-300 bg-cyan-50/60 p-4"
        >
          <div className="text-xs font-bold text-cyan-900">
            Start a Community Project or Competition
          </div>
          <input
            type="text"
            required
            placeholder="Project or competition title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Describe goals, prizes, or deliverables..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={type}
              onChange={(e) =>
                setType(e.target.value as CommunityProject["type"])
              }
              className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="competition">Competition</option>
              <option value="hackathon">Hackathon</option>
              <option value="public_good">Public Good</option>
              <option value="guild_build">Guild Build</option>
            </select>
            <input
              type="number"
              min={100}
              required
              placeholder="Goal points"
              value={goalPoints}
              onChange={(e) => setGoalPoints(e.target.value)}
              className="font-mono-num rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="font-mono-num rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Publish Project
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {activeNation.projects.map((proj) => {
          const lead = citizenMap.get(proj.leadCitizenId);
          const joined = proj.participants.includes(currentUser.id);
          const fundedPct = Math.min(
            100,
            Math.round((proj.fundedPoints / proj.goalPoints) * 100)
          );
          const customPledge = pledgeAmounts[proj.id] ?? "250";

          return (
            <div
              key={proj.id}
              className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-800">
                  {proj.type === "competition" || proj.type === "hackathon" ? (
                    <Trophy className="h-3 w-3" />
                  ) : (
                    <Hammer className="h-3 w-3" />
                  )}
                  {proj.type.replace("_", " ")}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    proj.status === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : proj.status === "in_progress"
                      ? "bg-cyan-100 text-cyan-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {proj.status.replace("_", " ")}
                </span>
              </div>

              <h5 className="mt-2 font-display text-sm font-bold text-stone-900">
                {proj.title}
              </h5>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {proj.description}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                <span>Lead: {lead?.name ?? "Citizen"}</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> {proj.participants.length} builders
                </span>
                <span className="inline-flex items-center gap-1 font-mono-num">
                  <Calendar className="h-3 w-3" /> {proj.deadline}
                </span>
              </div>

              {/* Funding Progress */}
              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-semibold">
                  <span className="font-mono-num text-cyan-900">
                    {proj.fundedPoints.toLocaleString()} /{" "}
                    {proj.goalPoints.toLocaleString()} {activeNation.currencySymbol}
                  </span>
                  <span className="font-mono-num text-stone-600">{fundedPct}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all"
                    style={{ width: `${fundedPct}%` }}
                  />
                </div>
              </div>

              {proj.status !== "completed" && (
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={50}
                      step={50}
                      value={customPledge}
                      onChange={(e) =>
                        setPledgeAmounts((prev) => ({
                          ...prev,
                          [proj.id]: e.target.value,
                        }))
                      }
                      className="font-mono-num w-20 rounded-lg border border-stone-300 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        pledgeToProject(proj.id, Number(customPledge) || 250)
                      }
                      className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-amber-600"
                    >
                      <Coins className="h-3.5 w-3.5" />
                      Pledge {activeNation.currencySymbol}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={joined}
                    onClick={() => joinProject(proj.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      joined
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-cyan-600 text-white hover:bg-cyan-700"
                    }`}
                  >
                    {joined ? "Joined Team" : "Join Project"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
