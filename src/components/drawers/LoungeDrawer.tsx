"use client";

import React, { useState } from "react";
import { useNation } from "@/lib/nation-context";
import { Citizen, DISTRICTS, DistrictId } from "@/lib/types";
import {
  Users,
  UserPlus,
  Copy,
  Check,
  Send,
  Sparkles,
  Search,
} from "lucide-react";

export function LoungeDrawer({
  highlightedCitizenId,
  initialTab = "citizens",
}: {
  highlightedCitizenId?: string | null;
  initialTab?: "citizens" | "invites";
}) {
  const {
    activeNation,
    currentUser,
    createInvite,
    admitCitizen,
    transferPoints,
    showToast,
  } = useNation();

  const [tab, setTab] = useState<"citizens" | "invites">(initialTab);
  const [search, setSearch] = useState("");
  const [sendTargetId, setSendTargetId] = useState<string | null>(
    highlightedCitizenId ?? null
  );
  const [sendAmount, setSendAmount] = useState("200");
  const [sendMemo, setSendMemo] = useState("");

  // Invite creation
  const [inviteRole, setInviteRole] = useState<"Citizen" | "Builder">("Builder");
  const [inviteMaxUses, setInviteMaxUses] = useState("25");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Simulate / admit citizen
  const [newName, setNewName] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [newTitle, setNewTitle] = useState("Systems Builder");
  const [newRole, setNewRole] = useState<Citizen["role"]>("Builder");
  const [newDistrict, setNewDistrict] = useState<DistrictId>("lounge");

  const filteredCitizens = activeNation.citizens.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.handle.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q)
    );
  });

  const handleCopyInvite = (code: string) => {
    const shareUrl = `${window.location.origin}/?nation=${activeNation.slug}&invite=${code}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedCode(code);
    showToast(`Copied invite link (${code})`);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSendPoints = (e: React.FormEvent, toId: string) => {
    e.preventDefault();
    const ok = transferPoints(toId, Number(sendAmount) || 0, sendMemo);
    if (ok) {
      setSendTargetId(null);
      setSendMemo("");
    }
  };

  const handleAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    admitCitizen(
      newName,
      newHandle.trim() || newName.trim().toLowerCase(),
      newTitle,
      newRole,
      newDistrict
    );
    setNewName("");
    setNewHandle("");
    setTab("citizens");
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-200/70 p-1">
        <button
          type="button"
          onClick={() => setTab("citizens")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "citizens"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Citizens ({activeNation.totalCitizenCount.toLocaleString()})
        </button>
        <button
          type="button"
          onClick={() => setTab("invites")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "invites"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" />
          Invite Citizens
        </button>
      </div>

      {tab === "citizens" ? (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              placeholder="Search citizens by name, handle, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-8 pr-3 text-xs focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5">
            {filteredCitizens.map((cit) => {
              const isHighlighted = highlightedCitizenId === cit.id;
              const isSending = sendTargetId === cit.id;
              return (
                <div
                  key={cit.id}
                  className={`rounded-2xl border p-3.5 transition ${
                    isHighlighted
                      ? "border-cyan-500 bg-cyan-50/60 shadow-sm"
                      : "border-stone-200 bg-white/95 shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                        style={{ backgroundColor: cit.avatarColor }}
                      >
                        {cit.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-stone-900">
                            {cit.name}
                          </span>
                          {cit.isCurrentUser && (
                            <span className="rounded bg-cyan-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              You
                            </span>
                          )}
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                            {cit.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {cit.handle} · {cit.title}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono-num text-xs font-bold text-cyan-900">
                        {cit.points.toLocaleString()} {activeNation.currencySymbol}
                      </div>
                      <div className="text-[10px] font-medium text-emerald-700">
                        Rep {cit.reputation}/100
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-stone-600">
                    <span className="truncate italic">“{cit.statusMessage}”</span>
                    <span className="shrink-0 rounded bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
                      @ {DISTRICTS[cit.district].shortLabel}
                    </span>
                  </div>

                  {!cit.isCurrentUser && (
                    <div className="mt-2.5 border-t border-stone-100 pt-2.5">
                      {isSending ? (
                        <form
                          onSubmit={(e) => handleSendPoints(e, cit.id)}
                          className="space-y-2"
                        >
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min={10}
                              max={currentUser.points}
                              value={sendAmount}
                              onChange={(e) => setSendAmount(e.target.value)}
                              className="font-mono-num w-24 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Reason (e.g., Great code review!)"
                              value={sendMemo}
                              onChange={(e) => setSendMemo(e.target.value)}
                              className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSendTargetId(null)}
                              className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-stone-500"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1 text-[11px] font-bold text-white"
                            >
                              <Send className="h-3 w-3" /> Send{" "}
                              {activeNation.currencySymbol}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSendTargetId(cit.id)}
                          className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-700 hover:underline"
                        >
                          <Send className="h-3 w-3" />
                          Send non-redeemable {activeNation.currencySymbol} points
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Generate Invite Pass */}
          <div className="rounded-2xl border border-cyan-300/70 bg-cyan-50/50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-950">
              <Sparkles className="h-4 w-4 text-cyan-600" />
              Generate Shareable Citizenship Invite Link
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-stone-600">
                  Role on Join
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) =>
                    setInviteRole(e.target.value as "Citizen" | "Builder")
                  }
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="Citizen">Citizen</option>
                  <option value="Builder">Builder</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-600">
                  Max Uses
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={inviteMaxUses}
                  onChange={(e) => setInviteMaxUses(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                createInvite(inviteRole, Math.max(1, Number(inviteMaxUses) || 25))
              }
              className="w-full rounded-xl bg-cyan-600 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-cyan-700"
            >
              Generate Invite Pass
            </button>

            <div className="space-y-2 pt-1">
              {activeNation.invites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-3 py-2"
                >
                  <div>
                    <div className="font-mono-num text-xs font-bold text-stone-900">
                      {inv.code}
                    </div>
                    <div className="text-[10px] text-stone-500">
                      {inv.roleOnJoin} · {inv.uses}/{inv.maxUses} claimed
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(inv.code)}
                    className="flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 transition hover:bg-cyan-100 hover:text-cyan-900"
                  >
                    {copiedCode === inv.code ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Link
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Admit / Onboard New Citizen Immediately */}
          <form
            onSubmit={handleAdmit}
            className="space-y-3 rounded-2xl border border-stone-200 bg-white/95 p-4"
          >
            <div>
              <h5 className="font-display text-xs font-bold uppercase tracking-wider text-stone-800">
                Admit Invited Citizen Now
              </h5>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Grants 500 starter non-redeemable {activeNation.currencySymbol} and
                spawns their avatar live on the isometric city map.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Citizen name (e.g., Ada)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="@handle"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Civic title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-xs"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as Citizen["role"])}
                className="rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs"
              >
                <option value="Builder">Builder</option>
                <option value="Citizen">Citizen</option>
                <option value="Councilor">Councilor</option>
              </select>
              <select
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value as DistrictId)}
                className="rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs"
              >
                {Object.values(DISTRICTS).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.shortLabel}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-stone-900 py-2 text-xs font-bold text-white transition hover:bg-stone-700"
            >
              Welcome Citizen & Grant 500 {activeNation.currencySymbol}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
