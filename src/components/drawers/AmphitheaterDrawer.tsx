"use client";

import React, { useState } from "react";
import { useNation } from "@/lib/nation-context";
import { Proposal } from "@/lib/types";
import {
  Vote,
  Award,
  Plus,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
  UserPlus,
  Gavel,
} from "lucide-react";

export function AmphitheaterDrawer() {
  const {
    activeNation,
    currentUser,
    createProposal,
    voteProposal,
    finalizeProposal,
    createElection,
    nominateCandidate,
    voteElection,
    closeElection,
  } = useNation();

  const [tab, setTab] = useState<"proposals" | "elections">("proposals");
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [propTitle, setPropTitle] = useState("");
  const [propSummary, setPropSummary] = useState("");
  const [propCategory, setPropCategory] = useState<Proposal["category"]>("governance");
  const [propPoints, setPropPoints] = useState("");

  const [showElectionForm, setShowElectionForm] = useState(false);
  const [elecOffice, setElecOffice] = useState("");
  const [elecRoleId, setElecRoleId] = useState(activeNation.leadership[0]?.id ?? "");
  const [elecDesc, setElecDesc] = useState("");
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);

  const [nominatingElectionId, setNominatingElectionId] = useState<string | null>(null);
  const [nomineeId, setNomineeId] = useState("");
  const [nomineePlatform, setNomineePlatform] = useState("");

  const citizenMap = new Map(activeNation.citizens.map((c) => [c.id, c]));

  const handleCreateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propTitle.trim() || !propSummary.trim()) return;
    createProposal({
      title: propTitle,
      summary: propSummary,
      category: propCategory,
      requestedPoints: propPoints ? Number(propPoints) : undefined,
    });
    setPropTitle("");
    setPropSummary("");
    setPropPoints("");
    setShowProposalForm(false);
  };

  const handleCreateElection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!elecOffice.trim() || selectedCandidates.length < 1) return;
    createElection({
      officeTitle: elecOffice,
      roleId: elecRoleId || activeNation.leadership[0]?.id || "custom-role",
      description:
        elecDesc.trim() || `Citizen election for ${elecOffice.trim()} in ${activeNation.name}.`,
      candidateIds: selectedCandidates,
    });
    setElecOffice("");
    setElecDesc("");
    setSelectedCandidates([]);
    setShowElectionForm(false);
  };

  const handleNominate = (e: React.FormEvent, electionId: string) => {
    e.preventDefault();
    if (!nomineeId || !nomineePlatform.trim()) return;
    nominateCandidate(electionId, nomineeId, nomineePlatform);
    setNominatingElectionId(null);
    setNomineeId("");
    setNomineePlatform("");
  };

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-stone-200/70 p-1">
        <button
          type="button"
          onClick={() => setTab("proposals")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "proposals"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <Vote className="h-3.5 w-3.5" />
          Proposals ({activeNation.proposals.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("elections")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
            tab === "elections"
              ? "bg-white text-cyan-900 shadow-xs"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          <Award className="h-3.5 w-3.5" />
          Elections ({activeNation.elections.length})
        </button>
      </div>

      {/* Governance Rule Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-200 bg-cyan-50/70 px-3.5 py-2 text-[11px] font-medium text-cyan-950">
        <span>
          Approval Threshold:{" "}
          <strong className="font-mono-num">
            {activeNation.governance.approvalThresholdPercent}%
          </strong>
        </span>
        <span>
          Quorum:{" "}
          <strong className="font-mono-num">
            {activeNation.governance.quorumPercent}%
          </strong>
        </span>
        <span className="capitalize">
          {activeNation.governance.votingWeight.replaceAll("_", " ")}
        </span>
      </div>

      {tab === "proposals" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-bold text-stone-900">
              Assembly Proposals
            </h4>
            <button
              type="button"
              onClick={() => setShowProposalForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-full bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Proposal
            </button>
          </div>

          {showProposalForm && (
            <form
              onSubmit={handleCreateProposal}
              className="space-y-3 rounded-2xl border border-cyan-300 bg-cyan-50/60 p-4"
            >
              <div className="text-xs font-bold text-cyan-900">
                Submit Proposal to the Amphitheater
              </div>
              <input
                type="text"
                required
                placeholder="Proposal title"
                value={propTitle}
                onChange={(e) => setPropTitle(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Describe what this proposal changes or funds..."
                value={propSummary}
                onChange={(e) => setPropSummary(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={propCategory}
                  onChange={(e) =>
                    setPropCategory(e.target.value as Proposal["category"])
                  }
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="governance">Governance Rule</option>
                  <option value="treasury">Treasury Grant</option>
                  <option value="competition">Competition / Event</option>
                  <option value="constitution">Constitutional Amendment</option>
                  <option value="infrastructure">Civic Infrastructure</option>
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder={`Optional ${activeNation.currencySymbol} grant`}
                  value={propPoints}
                  onChange={(e) => setPropPoints(e.target.value)}
                  className="font-mono-num rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProposalForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-700"
                >
                  Publish Proposal
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {activeNation.proposals.map((prop) => {
              const author = citizenMap.get(prop.authorId);
              const myVote = prop.voters[currentUser.id];
              const total = prop.votesFor + prop.votesAgainst + prop.votesAbstain;
              const decisive = prop.votesFor + prop.votesAgainst;
              const approvalPct =
                decisive > 0 ? Math.round((prop.votesFor / decisive) * 100) : 0;

              return (
                <div
                  key={prop.id}
                  className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-700">
                      {prop.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        prop.status === "active"
                          ? "bg-cyan-100 text-cyan-800"
                          : prop.status === "passed" || prop.status === "executed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {prop.status}
                    </span>
                  </div>

                  <h5 className="mt-2 font-display text-sm font-bold text-stone-900">
                    {prop.title}
                  </h5>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    {prop.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                    <span>By {author?.name ?? "Citizen"}</span>
                    <span>·</span>
                    <span>Closes {prop.closesAt}</span>
                    {prop.requestedPoints ? (
                      <>
                        <span>·</span>
                        <span className="font-mono-num font-semibold text-amber-800">
                          Requests {prop.requestedPoints.toLocaleString()}{" "}
                          {activeNation.currencySymbol}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {/* Vote bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span className="text-emerald-700">
                        Aye {prop.votesFor.toLocaleString()} ({approvalPct}%)
                      </span>
                      <span className="text-rose-700">
                        Nay {prop.votesAgainst.toLocaleString()}
                      </span>
                      <span className="text-stone-500">
                        Abstain {prop.votesAbstain.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-stone-200">
                      <div
                        className="bg-emerald-500 transition-all"
                        style={{
                          width: `${total > 0 ? (prop.votesFor / total) * 100 : 0}%`,
                        }}
                      />
                      <div
                        className="bg-rose-400 transition-all"
                        style={{
                          width: `${total > 0 ? (prop.votesAgainst / total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>

                  {prop.status === "active" && (
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => voteProposal(prop.id, "for")}
                          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            myVote === "for"
                              ? "bg-emerald-600 text-white"
                              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" /> Aye
                        </button>
                        <button
                          type="button"
                          onClick={() => voteProposal(prop.id, "against")}
                          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            myVote === "against"
                              ? "bg-rose-600 text-white"
                              : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" /> Nay
                        </button>
                        <button
                          type="button"
                          onClick={() => voteProposal(prop.id, "abstain")}
                          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            myVote === "abstain"
                              ? "bg-stone-700 text-white"
                              : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                          }`}
                        >
                          <MinusCircle className="h-3.5 w-3.5" /> Abstain
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => finalizeProposal(prop.id)}
                        className="flex items-center gap-1 rounded-lg border border-cyan-300 bg-cyan-50 px-2.5 py-1.5 text-[11px] font-bold text-cyan-800 hover:bg-cyan-100"
                      >
                        <Gavel className="h-3.5 w-3.5" />
                        Tally & Finalize
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-bold text-stone-900">
              National Elections
            </h4>
            <button
              type="button"
              onClick={() => setShowElectionForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-full bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Run Election
            </button>
          </div>

          {showElectionForm && (
            <form
              onSubmit={handleCreateElection}
              className="space-y-3 rounded-2xl border border-cyan-300 bg-cyan-50/60 p-4"
            >
              <div className="text-xs font-bold text-cyan-900">
                Launch a New Leadership Election
              </div>
              <input
                type="text"
                required
                placeholder="Election title (e.g., Guild Architect — Spring Term)"
                value={elecOffice}
                onChange={(e) => setElecOffice(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <select
                value={elecRoleId}
                onChange={(e) => setElecRoleId(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                {activeNation.leadership.map((r) => (
                  <option key={r.id} value={r.id}>
                    Office Seat: {r.title}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                placeholder="Role responsibilities and mandate..."
                value={elecDesc}
                onChange={(e) => setElecDesc(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <div>
                <div className="mb-1.5 text-[11px] font-bold text-stone-700">
                  Select Initial Candidates ({selectedCandidates.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeNation.citizens.map((cit) => {
                    const checked = selectedCandidates.includes(cit.id);
                    return (
                      <button
                        key={cit.id}
                        type="button"
                        onClick={() =>
                          setSelectedCandidates((prev) =>
                            checked
                              ? prev.filter((id) => id !== cit.id)
                              : [...prev, cit.id]
                          )
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                          checked
                            ? "border-cyan-600 bg-cyan-600 text-white"
                            : "border-stone-300 bg-white text-stone-700"
                        }`}
                      >
                        {cit.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowElectionForm(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={selectedCandidates.length === 0}
                  className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Open Polls
                </button>
              </div>
            </form>
          )}

          {activeNation.elections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
              No elections scheduled yet. Click “Run Election” to open citizen polls.
            </div>
          ) : (
            <div className="space-y-4">
              {activeNation.elections.map((elec) => {
                const totalVotes = elec.candidates.reduce((s, c) => s + c.votes, 0);
                const eligibleNominees = activeNation.citizens.filter(
                  (c) => !elec.candidates.some((cand) => cand.citizenId === c.id)
                );

                return (
                  <div
                    key={elec.id}
                    className="rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            elec.status === "open"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {elec.status === "open" ? "Polls Open" : "Certified"}
                        </span>
                        <h5 className="mt-1.5 font-display text-sm font-bold text-stone-900">
                          {elec.officeTitle}
                        </h5>
                        <p className="mt-0.5 text-xs text-stone-600">
                          {elec.description}
                        </p>
                      </div>
                      <span className="font-mono-num shrink-0 text-[11px] font-semibold text-stone-500">
                        {totalVotes.toLocaleString()} votes
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      {elec.candidates.map((cand) => {
                        const cit = citizenMap.get(cand.citizenId);
                        const pct =
                          totalVotes > 0
                            ? Math.round((cand.votes / totalVotes) * 100)
                            : 0;
                        const isMyChoice = cand.voters.includes(currentUser.id);
                        const isWinner = elec.winnerCitizenId === cand.citizenId;

                        return (
                          <div
                            key={cand.citizenId}
                            className={`rounded-xl border p-3 transition ${
                              isWinner
                                ? "border-amber-400 bg-amber-50/70"
                                : isMyChoice
                                ? "border-cyan-400 bg-cyan-50/50"
                                : "border-stone-200 bg-stone-50/60"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                                  style={{
                                    backgroundColor: cit?.avatarColor ?? "#0ea5e9",
                                  }}
                                >
                                  {(cit?.name ?? "?").slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                                    <span>{cit?.name ?? "Citizen"}</span>
                                    {isWinner && (
                                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                                        <CheckCircle2 className="h-3 w-3" /> Elected
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-stone-500">
                                    {cit?.title}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="font-mono-num text-xs font-bold text-stone-800">
                                  {cand.votes.toLocaleString()} ({pct}%)
                                </span>
                                {elec.status === "open" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      voteElection(elec.id, cand.citizenId)
                                    }
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                      isMyChoice
                                        ? "bg-cyan-600 text-white"
                                        : "border border-cyan-500 bg-white text-cyan-800 hover:bg-cyan-50"
                                    }`}
                                  >
                                    {isMyChoice ? "Voted" : "Vote"}
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="mt-2 text-[11px] leading-relaxed text-stone-600">
                              “{cand.platform}”
                            </p>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
                              <div
                                className="h-full rounded-full bg-cyan-500 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {elec.status === "open" && (
                      <div className="mt-3.5 space-y-2.5 border-t border-stone-100 pt-3">
                        <div className="flex items-center justify-between gap-2">
                          {eligibleNominees.length > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setNominatingElectionId((prev) =>
                                  prev === elec.id ? null : elec.id
                                )
                              }
                              className="flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Nominate Candidate
                            </button>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => closeElection(elec.id)}
                            className="rounded-lg bg-stone-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-stone-700"
                          >
                            Certify & Install Winner
                          </button>
                        </div>

                        {nominatingElectionId === elec.id && (
                          <form
                            onSubmit={(e) => handleNominate(e, elec.id)}
                            className="space-y-2 rounded-xl border border-cyan-200 bg-cyan-50/60 p-3"
                          >
                            <select
                              required
                              value={nomineeId}
                              onChange={(e) => setNomineeId(e.target.value)}
                              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                            >
                              <option value="">Choose citizen to nominate...</option>
                              {eligibleNominees.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name} ({c.title})
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              required
                              placeholder="Campaign platform summary..."
                              value={nomineePlatform}
                              onChange={(e) => setNomineePlatform(e.target.value)}
                              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Add to Ballot
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
