"use client";

import React, { useMemo, useState } from "react";
import { useNation } from "@/lib/nation-context";
import { DISTRICTS, DistrictId } from "@/lib/types";
import {
  MessageSquare,
  Users,
  BookOpen,
  Vote,
  Landmark,
  Hammer,
  Store,
  ChevronDown,
  ChevronUp,
  Send,
  Heart,
  Flame,
  Sparkles,
} from "lucide-react";

interface NationFeedProps {
  activeDistrict: DistrictId | null;
  onSelectDistrict: (district: DistrictId) => void;
}

const FILTER_TABS: Array<{ id: "all" | DistrictId; label: string }> = [
  { id: "all", label: "All" },
  { id: "plaza", label: "Plaza" },
  { id: "amphitheater", label: "Votes" },
  { id: "library", label: "Library" },
  { id: "workshop", label: "Workshop" },
  { id: "observatory", label: "Economy" },
  { id: "market", label: "Studios" },
  { id: "lounge", label: "Lounge" },
];

export function NationFeed({
  activeDistrict,
  onSelectDistrict,
}: NationFeedProps) {
  const { activeNation, postActivity, toggleReaction } = useNation();
  const [expanded, setExpanded] = useState(true);
  const [filter, setFilter] = useState<"all" | DistrictId>("all");
  const [draft, setDraft] = useState("");

  const filteredEvents = useMemo(() => {
    if (filter === "all") return activeNation.activities;
    return activeNation.activities.filter((a) => a.district === filter);
  }, [activeNation.activities, filter]);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    postActivity(filter === "all" ? "plaza" : filter, draft);
    setDraft("");
  };

  const dockItems: Array<{
    id: DistrictId;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "lounge", label: "Citizens & Invites", icon: <Users className="h-4 w-4" /> },
    { id: "library", label: "Constitution & Rules", icon: <BookOpen className="h-4 w-4" /> },
    { id: "amphitheater", label: "Proposals & Elections", icon: <Vote className="h-4 w-4" /> },
    { id: "observatory", label: "Public Economy", icon: <Landmark className="h-4 w-4" /> },
    { id: "workshop", label: "Projects & Contests", icon: <Hammer className="h-4 w-4" /> },
    { id: "market", label: "Citizen Studios", icon: <Store className="h-4 w-4" /> },
  ];

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(410px,calc(100vw-2rem))] -translate-x-1/2 flex-col items-center gap-2">
      {/* Main Translucent Cyan City Feed Card (inspired by reference image) */}
      {expanded && (
        <div className="hud-cyan-glass pointer-events-auto flex w-full flex-col overflow-hidden rounded-2xl text-white">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/20 px-3.5 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />
              <span className="font-display text-xs font-bold tracking-wide">
                Nation Feed
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-50">
                {activeNation.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="rounded-full p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
              title="Minimize Nation Feed"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* District Filter Strip */}
          <div className="flex flex-wrap items-center gap-1 border-b border-white/15 px-2.5 py-1.5">
            {FILTER_TABS.map((t) => {
              const isActive = filter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                    isActive
                      ? "bg-white text-cyan-900 shadow-xs"
                      : "text-cyan-50/90 hover:bg-white/15"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Activity Stream */}
          <div className="slim-scroll max-h-36 space-y-2 overflow-y-auto px-3 py-2">
            {filteredEvents.length === 0 ? (
              <div className="py-5 text-center text-xs text-cyan-50/80">
                No recent updates in this district yet. Post one below!
              </div>
            ) : (
              filteredEvents.slice(0, 12).map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl bg-white/10 px-2.5 py-2 backdrop-blur-xs transition hover:bg-white/15"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/80"
                        style={{ backgroundColor: ev.actorAvatarColor }}
                      />
                      <span className="font-bold text-white">{ev.actorName}</span>
                      <span className="truncate text-cyan-50/90">
                        {ev.actionText}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectDistrict(ev.district)}
                      className="shrink-0 rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-cyan-50 hover:bg-white/25"
                    >
                      {DISTRICTS[ev.district].shortLabel} · {ev.timestamp}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-white/90">
                    {ev.detail}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {(
                      [
                        ["heart", Heart, ev.reactions.heart],
                        ["fire", Flame, ev.reactions.fire],
                        ["spark", Sparkles, ev.reactions.spark],
                      ] as const
                    ).map(([kind, Icon, count]) => {
                      const reacted = ev.userReacted.includes(kind);
                      return (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => toggleReaction(ev.id, kind)}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                            reacted
                              ? "bg-white text-cyan-900"
                              : "bg-white/15 text-white/90 hover:bg-white/25"
                          }`}
                        >
                          <Icon className="h-2.5 w-2.5" />
                          <span className="font-mono-num">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Inline Civic Pulse Post */}
          <form
            onSubmit={handlePost}
            className="flex items-center gap-1.5 border-t border-white/20 bg-black/10 px-2.5 py-1.5"
          >
            <input
              type="text"
              placeholder={`Broadcast to ${
                filter === "all" ? "Central Plaza" : DISTRICTS[filter].label
              }...`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="flex-1 bg-transparent px-2 py-1 text-xs text-white placeholder:text-cyan-100/75 focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center justify-center rounded-lg bg-white/20 p-1.5 text-white transition hover:bg-white hover:text-cyan-900"
              title="Post update"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Bottom Translucent Cyan Quick-Dock Bar (mirrors reference image icon bar) */}
      <div className="hud-cyan-pill pointer-events-auto flex items-center gap-1 rounded-2xl px-2 py-1.5 text-white">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
            expanded
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-white hover:bg-white/15"
          }`}
          title={expanded ? "Collapse Nation Feed" : "Expand Nation Feed"}
        >
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Feed</span>
          {!expanded && <ChevronUp className="h-3.5 w-3.5" />}
        </button>

        <div className="mx-0.5 h-5 w-px bg-white/25" />

        {dockItems.map((item) => {
          const isOpen = activeDistrict === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectDistrict(item.id)}
              title={item.label}
              className={`rounded-xl p-2 transition ${
                isOpen
                  ? "bg-white text-cyan-900 shadow-xs"
                  : "text-white/95 hover:bg-white/20"
              }`}
            >
              {item.icon}
            </button>
          );
        })}
      </div>
    </div>
  );
}
