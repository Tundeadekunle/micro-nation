"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ActivityEvent,
  Business,
  Citizen,
  CommunityProject,
  ConstitutionArticle,
  DistrictId,
  Election,
  GovernanceRules,
  Nation,
  Proposal,
  ProposalVoteChoice,
} from "./types";
import {
  generateId,
  nationRepository,
  nowTimeLabel,
  todayIsoDate,
} from "./repository";
import { INITIAL_NATIONS } from "./seed";
import { useAuth } from "./auth-context";
import { AuthUser } from "./auth-types";

interface CreateNationInput {
  name: string;
  motto: string;
  description: string;
  emblem: string;
  currencyName: string;
  currencySymbol: string;
  initialTreasury: number;
  governanceModel: GovernanceRules["model"];
  quorumPercent: number;
  approvalThresholdPercent: number;
  founderName: string;
  firstArticleTitle: string;
  firstArticleBody: string;
}

interface NationContextValue {
  nations: Nation[];
  activeNation: Nation;
  currentUser: Citizen;
  selectNation: (nationId: string) => void;
  resetDemoData: () => void;
  createNation: (input: CreateNationInput) => void;
  createInvite: (roleOnJoin: "Citizen" | "Builder", maxUses: number) => string;
  admitCitizen: (name: string, handle: string, title: string, role: Citizen["role"], district: DistrictId) => void;
  addConstitutionArticle: (title: string, body: string) => void;
  updateConstitutionArticle: (articleId: string, title: string, body: string) => void;
  updateGovernanceRules: (rules: GovernanceRules) => void;
  createProposal: (input: {
    title: string;
    summary: string;
    category: Proposal["category"];
    requestedPoints?: number;
  }) => void;
  voteProposal: (proposalId: string, choice: ProposalVoteChoice) => void;
  finalizeProposal: (proposalId: string) => void;
  createElection: (input: {
    officeTitle: string;
    roleId: string;
    description: string;
    candidateIds: string[];
  }) => void;
  nominateCandidate: (electionId: string, citizenId: string, platform: string) => void;
  voteElection: (electionId: string, candidateCitizenId: string) => void;
  closeElection: (electionId: string) => void;
  issuePoints: (input: {
    mode: "mint_to_treasury" | "reward_citizen";
    targetCitizenId?: string;
    amount: number;
    memo: string;
  }) => void;
  transferPoints: (toCitizenId: string, amount: number, memo: string) => boolean;
  createBusiness: (input: {
    name: string;
    tagline: string;
    category: Business["category"];
    pricePoints: number;
    serviceUnit: string;
  }) => void;
  purchaseService: (businessId: string) => boolean;
  createProject: (input: {
    title: string;
    description: string;
    type: CommunityProject["type"];
    goalPoints: number;
    deadline: string;
  }) => void;
  pledgeToProject: (projectId: string, amount: number) => boolean;
  joinProject: (projectId: string) => void;
  postActivity: (district: DistrictId, detail: string) => void;
  toggleReaction: (activityId: string, kind: "heart" | "fire" | "spark") => void;
  toast: string | null;
  showToast: (message: string) => void;
}

const NationContext = createContext<NationContextValue | null>(null);

const AVATAR_PALETTE = [
  ["#0ea5e9", "#38bdf8"],
  ["#f59e0b", "#fbbf24"],
  ["#10b981", "#34d399"],
  ["#ec4899", "#f472b6"],
  ["#8b5cf6", "#a78bfa"],
  ["#14b8a6", "#2dd4bf"],
  ["#f97316", "#fb923c"],
];

function matchesAuthUser(citizen: Citizen, authUser: AuthUser): boolean {
  if (citizen.userId && citizen.userId === authUser.id) return true;
  return citizen.handle.toLowerCase() === authUser.handle.toLowerCase();
}

export function NationProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const [nations, setNations] = useState<Nation[]>(INITIAL_NATIONS);
  const [activeNationId, setActiveNationId] = useState<string>(INITIAL_NATIONS[0].id);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const loaded = nationRepository.loadNations();
    setNations(loaded);
    setActiveNationId(loaded[0].id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      nationRepository.saveNations(nations);
    }
  }, [nations, hydrated]);

  const rawActiveNation = useMemo(() => {
    return nations.find((n) => n.id === activeNationId) ?? nations[0];
  }, [nations, activeNationId]);

  const isAuthUserEnrolled = useMemo(() => {
    if (!authUser) return true;
    return rawActiveNation.citizens.some((c) => matchesAuthUser(c, authUser));
  }, [rawActiveNation, authUser]);

  // Automatically enroll the signed-in user as a citizen if they are not yet in the active nation
  useEffect(() => {
    if (!hydrated || !authUser || isAuthUserEnrolled) return;
    setNations((prev) => {
      const targetNation = prev.find((n) => n.id === activeNationId) ?? prev[0];
      if (!targetNation) return prev;
      const alreadyCitizen = targetNation.citizens.some((c) =>
        matchesAuthUser(c, authUser)
      );
      if (alreadyCitizen) return prev;

      const starterPoints = 500;
      const enrolledCitizen: Citizen = {
        id: generateId("cit"),
        userId: authUser.id,
        name: authUser.name,
        handle: authUser.handle,
        avatarColor: authUser.avatarColor,
        accentColor: authUser.accentColor,
        role: "Citizen",
        title: "Verified Citizen",
        points: starterPoints,
        reputation: 50,
        joinedAt: todayIsoDate(),
        district: "plaza",
        statusMessage: `Exploring ${targetNation.name} as a verified citizen`,
        isCurrentUser: true,
      };

      return prev.map((n) =>
        n.id === targetNation.id
          ? {
              ...n,
              totalCitizenCount: n.totalCitizenCount + 1,
              onlineCount: n.onlineCount + 1,
              citizens: [...n.citizens, enrolledCitizen],
            }
          : n
      );
    });
  }, [hydrated, authUser, activeNationId, isAuthUserEnrolled]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3400);
  };

  const activeNation = useMemo(() => {
    if (!authUser) return rawActiveNation;
    return {
      ...rawActiveNation,
      citizens: rawActiveNation.citizens.map((c) => ({
        ...c,
        isCurrentUser: matchesAuthUser(c, authUser),
      })),
    };
  }, [rawActiveNation, authUser]);

  const currentUser = useMemo(() => {
    if (authUser) {
      const matched = activeNation.citizens.find((c) => matchesAuthUser(c, authUser));
      if (matched) return matched;
      return {
        id: `pending-${authUser.id}`,
        userId: authUser.id,
        name: authUser.name,
        handle: authUser.handle,
        avatarColor: authUser.avatarColor,
        accentColor: authUser.accentColor,
        role: "Citizen" as const,
        title: "Verified Citizen",
        points: 500,
        reputation: 50,
        joinedAt: todayIsoDate(),
        district: "plaza" as const,
        statusMessage: `Exploring ${activeNation.name}`,
        isCurrentUser: true,
      };
    }
    return activeNation.citizens.find((c) => c.isCurrentUser) ?? activeNation.citizens[0];
  }, [activeNation, authUser]);

  const mutateActiveNation = (updater: (nation: Nation) => Nation) => {
    setNations((prev) =>
      prev.map((n) => (n.id === activeNation.id ? updater(n) : n))
    );
  };

  const prependActivity = (
    nation: Nation,
    district: DistrictId,
    actionText: string,
    detail: string,
    actor?: Citizen
  ): ActivityEvent[] => {
    const speaker = actor ?? currentUser;
    const event: ActivityEvent = {
      id: generateId("act"),
      timestamp: nowTimeLabel(),
      actorName: speaker.name,
      actorAvatarColor: speaker.avatarColor,
      district,
      actionText,
      detail,
      reactions: { heart: 1, fire: 0, spark: 1 },
      userReacted: [],
    };
    return [event, ...nation.activities].slice(0, 40);
  };

  const selectNation = (nationId: string) => {
    setActiveNationId(nationId);
  };

  const resetDemoData = () => {
    const fresh = nationRepository.resetToSeed();
    setNations(fresh);
    setActiveNationId(fresh[0].id);
    showToast("Demo societies reset to initial civic state");
  };

  const createNation = (input: CreateNationInput) => {
    const id = generateId("nation");
    const founderId = generateId("cit");
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const founder: Citizen = {
      id: founderId,
      userId: authUser?.id,
      name: input.founderName.trim() || authUser?.name || "Tunde",
      handle:
        authUser?.handle ||
        `@${(input.founderName.trim() || "founder").toLowerCase().replace(/\s+/g, "_")}`,
      avatarColor: authUser?.avatarColor || "#0ea5e9",
      accentColor: authUser?.accentColor || "#38bdf8",
      role: "Founder",
      title: "Founding Chancellor",
      points: 5000,
      reputation: 100,
      joinedAt: todayIsoDate(),
      district: "plaza",
      statusMessage: `Drafting the founding charter of ${input.name}`,
      isCurrentUser: true,
    };

    const pioneer: Citizen = {
      id: generateId("cit"),
      name: "Nova",
      handle: "@nova_envoy",
      avatarColor: "#f59e0b",
      accentColor: "#fbbf24",
      role: "Builder",
      title: "Civic Envoy",
      points: 1500,
      reputation: 78,
      joinedAt: todayIsoDate(),
      district: "library",
      statusMessage: "Cataloging founding articles in the Grand Library",
    };

    const symbol = input.currencySymbol.toUpperCase().slice(0, 5) || "PTS";

    const newNation: Nation = {
      id,
      slug: slug || id,
      name: input.name.trim(),
      motto: input.motto.trim() || "Built Together, Governed Openly",
      description:
        input.description.trim() ||
        `A newly founded digital society powered by non-redeemable ${symbol} community points.`,
      emblem: (input.emblem.trim() || input.name.slice(0, 2)).toUpperCase().slice(0, 2),
      primaryColor: "#06b6d4",
      foundedAt: todayIsoDate(),
      totalCitizenCount: 2,
      onlineCount: 2,
      currencyName: input.currencyName.trim() || "Civic Points",
      currencySymbol: symbol,
      treasuryPoints: input.initialTreasury,
      totalIssuedPoints: input.initialTreasury + 6500,
      nonRedeemableNotice: `${symbol} are non-redeemable community points exclusive to ${input.name}. They have no cash value and cannot be exchanged for fiat or crypto.`,
      governance: {
        model: input.governanceModel,
        quorumPercent: input.quorumPercent,
        approvalThresholdPercent: input.approvalThresholdPercent,
        electionCycleDays: 60,
        proposalCooldownDays: 2,
        pointIssuancePolicy: "council_approved",
        membershipPolicy: "invite_only",
        votingWeight: "one_citizen_one_vote",
      },
      constitution: [
        {
          id: generateId("art"),
          number: "Article I",
          title: input.firstArticleTitle.trim() || "Founding Sovereignty & Civic Charter",
          body:
            input.firstArticleBody.trim() ||
            `${input.name} is a self-governing digital society where citizens ratify laws, elect stewards, and collaborate using non-redeemable ${symbol} points.`,
          ratifiedAt: todayIsoDate(),
          amendedBy: founder.name,
          version: 1,
        },
        {
          id: generateId("art"),
          number: "Article II",
          title: "Non-Redeemable Community Economy",
          body: `All ${input.currencyName} (${symbol}) exist strictly for recognition, peer services, and public project patronage within ${input.name}. Every issuance is auditable in the Treasury Observatory.`,
          ratifiedAt: todayIsoDate(),
          amendedBy: founder.name,
          version: 1,
        },
      ],
      leadership: [
        {
          id: generateId("role"),
          title: "Chancellor",
          holderCitizenId: founderId,
          termEndsAt: "2027-02-15",
          powers: ["Convene Assembly", "Ratify Proposals", "Issue Invites"],
        },
        {
          id: generateId("role"),
          title: "Civic Treasurer",
          holderCitizenId: founderId,
          termEndsAt: "2027-02-15",
          powers: [`Issue Non-Redeemable ${symbol}`, "Publish Economy Reports"],
        },
      ],
      citizens: [founder, pioneer],
      proposals: [
        {
          id: generateId("prop"),
          title: `Launch the Inaugural ${input.name} Community Challenge`,
          summary: `Allocate 2,500 non-redeemable ${symbol} from the Treasury to reward early contributors who invite citizens and build starter projects.`,
          category: "competition",
          authorId: founderId,
          createdAt: todayIsoDate(),
          closesAt: "2026-12-30",
          status: "active",
          votesFor: 2,
          votesAgainst: 0,
          votesAbstain: 0,
          voters: { [founderId]: "for" },
          requestedPoints: 2500,
        },
      ],
      elections: [],
      businesses: [],
      projects: [
        {
          id: generateId("proj"),
          title: `${input.name} Founding Welcome Commons`,
          description:
            "Build our nation's onboarding handbook, starter guilds, and first citizen competition.",
          type: "public_good",
          leadCitizenId: founderId,
          goalPoints: 5000,
          fundedPoints: 1500,
          progressPercent: 30,
          participants: [founderId, pioneer.id],
          status: "recruiting",
          deadline: "2027-01-20",
        },
      ],
      transactions: [
        {
          id: generateId("tx"),
          timestamp: nowTimeLabel(),
          type: "mint_issuance",
          fromLabel: "Genesis Mint",
          toLabel: "Civic Treasury",
          amount: input.initialTreasury,
          memo: `Founding non-redeemable ${symbol} reserve`,
          district: "observatory",
        },
      ],
      activities: [
        {
          id: generateId("act"),
          timestamp: nowTimeLabel(),
          actorName: founder.name,
          actorAvatarColor: founder.avatarColor,
          district: "plaza",
          actionText: `founded ${input.name}!`,
          detail: `Charter ratified with ${input.initialTreasury.toLocaleString()} non-redeemable ${symbol} in the Civic Treasury.`,
          reactions: { heart: 5, fire: 4, spark: 6 },
          userReacted: [],
        },
      ],
      invites: [
        {
          id: generateId("inv"),
          code: `${symbol}-FOUNDER-${Math.floor(1000 + Math.random() * 9000)}`,
          createdBy: founder.name,
          createdAt: todayIsoDate(),
          uses: 0,
          maxUses: 50,
          roleOnJoin: "Citizen",
        },
      ],
    };

    setNations((prev) => [newNation, ...prev]);
    setActiveNationId(newNation.id);
    showToast(`Founded digital nation "${newNation.name}"!`);
  };

  const createInvite = (roleOnJoin: "Citizen" | "Builder", maxUses: number): string => {
    const code = `${activeNation.currencySymbol}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    mutateActiveNation((nation) => ({
      ...nation,
      invites: [
        {
          id: generateId("inv"),
          code,
          createdBy: currentUser.name,
          createdAt: todayIsoDate(),
          uses: 0,
          maxUses,
          roleOnJoin,
        },
        ...nation.invites,
      ],
      activities: prependActivity(
        nation,
        "lounge",
        "minted a new citizenship invite pass",
        `Code ${code} (${roleOnJoin}, up to ${maxUses} citizens) is live at Social Lounge.`
      ),
    }));
    showToast(`Invite code ${code} created`);
    return code;
  };

  const admitCitizen = (
    name: string,
    handle: string,
    title: string,
    role: Citizen["role"],
    district: DistrictId
  ) => {
    const [avatarColor, accentColor] =
      AVATAR_PALETTE[activeNation.citizens.length % AVATAR_PALETTE.length];
    const cleanHandle = handle.startsWith("@")
      ? handle
      : `@${handle.toLowerCase().replace(/\s+/g, "_")}`;

    const starterPoints = 500;
    const newcomer: Citizen = {
      id: generateId("cit"),
      name: name.trim(),
      handle: cleanHandle,
      avatarColor,
      accentColor,
      role,
      title: title.trim() || "New Citizen",
      points: starterPoints,
      reputation: 50,
      joinedAt: todayIsoDate(),
      district,
      statusMessage: `Just arrived in ${activeNation.name}!`,
    };

    mutateActiveNation((nation) => ({
      ...nation,
      totalCitizenCount: nation.totalCitizenCount + 1,
      onlineCount: nation.onlineCount + 1,
      treasuryPoints: Math.max(0, nation.treasuryPoints - starterPoints),
      citizens: [...nation.citizens, newcomer],
      transactions: [
        {
          id: generateId("tx"),
          timestamp: nowTimeLabel(),
          type: "citizen_reward",
          fromLabel: "Civic Treasury",
          toLabel: newcomer.name,
          amount: starterPoints,
          memo: "Welcome citizenship grant (non-redeemable)",
          district: "lounge",
        },
        ...nation.transactions,
      ],
      activities: prependActivity(
        nation,
        "lounge",
        `welcomed ${newcomer.name} (${newcomer.handle}) as a citizen`,
        `Granted ${starterPoints} starter ${nation.currencySymbol} and assigned to ${district}.`,
        newcomer
      ),
    }));
    showToast(`${newcomer.name} joined ${activeNation.name} (+500 ${activeNation.currencySymbol})`);
  };

  const addConstitutionArticle = (title: string, body: string) => {
    mutateActiveNation((nation) => {
      const romanIndex = nation.constitution.length + 1;
      const article: ConstitutionArticle = {
        id: generateId("art"),
        number: `Article ${toRoman(romanIndex)}`,
        title: title.trim(),
        body: body.trim(),
        ratifiedAt: todayIsoDate(),
        amendedBy: currentUser.name,
        version: 1,
      };
      return {
        ...nation,
        constitution: [...nation.constitution, article],
        activities: prependActivity(
          nation,
          "library",
          `ratified ${article.number}: "${article.title}"`,
          "Published to the Grand Library constitutional archive."
        ),
      };
    });
    showToast("New constitutional article ratified");
  };

  const updateConstitutionArticle = (articleId: string, title: string, body: string) => {
    mutateActiveNation((nation) => {
      const target = nation.constitution.find((a) => a.id === articleId);
      return {
        ...nation,
        constitution: nation.constitution.map((a) =>
          a.id === articleId
            ? {
                ...a,
                title: title.trim(),
                body: body.trim(),
                version: a.version + 1,
                amendedBy: currentUser.name,
                ratifiedAt: todayIsoDate(),
              }
            : a
        ),
        activities: prependActivity(
          nation,
          "library",
          `amended ${target?.number ?? "Article"} (v${(target?.version ?? 1) + 1})`,
          `Updated "${title.trim()}" in the Grand Library.`
        ),
      };
    });
    showToast("Constitutional article amended");
  };

  const updateGovernanceRules = (rules: GovernanceRules) => {
    mutateActiveNation((nation) => ({
      ...nation,
      governance: rules,
      activities: prependActivity(
        nation,
        "library",
        "updated national governance rules",
        `Model: ${rules.model.replace("_", " ")} · Quorum ${rules.quorumPercent}% · Approval ${rules.approvalThresholdPercent}%.`
      ),
    }));
    showToast("Governance rules saved");
  };

  const createProposal = (input: {
    title: string;
    summary: string;
    category: Proposal["category"];
    requestedPoints?: number;
  }) => {
    const proposal: Proposal = {
      id: generateId("prop"),
      title: input.title.trim(),
      summary: input.summary.trim(),
      category: input.category,
      authorId: currentUser.id,
      createdAt: todayIsoDate(),
      closesAt: "2026-12-28",
      status: "active",
      votesFor: 1,
      votesAgainst: 0,
      votesAbstain: 0,
      voters: { [currentUser.id]: "for" },
      requestedPoints: input.requestedPoints,
    };

    mutateActiveNation((nation) => ({
      ...nation,
      proposals: [proposal, ...nation.proposals],
      activities: prependActivity(
        nation,
        "amphitheater",
        `submitted proposal: "${proposal.title}"`,
        proposal.requestedPoints
          ? `Requests ${proposal.requestedPoints.toLocaleString()} ${nation.currencySymbol} from the Treasury.`
          : "Open for citizen voting in the Civic Amphitheater."
      ),
    }));
    showToast("Proposal published to Amphitheater");
  };

  const voteProposal = (proposalId: string, choice: ProposalVoteChoice) => {
    mutateActiveNation((nation) => {
      const target = nation.proposals.find((p) => p.id === proposalId);
      if (!target || target.status !== "active") return nation;

      const prevChoice = target.voters[currentUser.id];
      let votesFor = target.votesFor;
      let votesAgainst = target.votesAgainst;
      let votesAbstain = target.votesAbstain;

      if (prevChoice === "for") votesFor = Math.max(0, votesFor - 1);
      if (prevChoice === "against") votesAgainst = Math.max(0, votesAgainst - 1);
      if (prevChoice === "abstain") votesAbstain = Math.max(0, votesAbstain - 1);

      if (choice === "for") votesFor += 1;
      if (choice === "against") votesAgainst += 1;
      if (choice === "abstain") votesAbstain += 1;

      return {
        ...nation,
        proposals: nation.proposals.map((p) =>
          p.id === proposalId
            ? {
                ...p,
                votesFor,
                votesAgainst,
                votesAbstain,
                voters: { ...p.voters, [currentUser.id]: choice },
              }
            : p
        ),
        activities: prependActivity(
          nation,
          "amphitheater",
          `voted ${choice.toUpperCase()} on "${target.title}"`,
          `Live tally: ${votesFor} Aye / ${votesAgainst} Nay / ${votesAbstain} Abstain.`
        ),
      };
    });
    showToast(`Recorded your ${choice.toUpperCase()} ballot`);
  };

  const finalizeProposal = (proposalId: string) => {
    mutateActiveNation((nation) => {
      const target = nation.proposals.find((p) => p.id === proposalId);
      if (!target || target.status !== "active") return nation;

      const totalDecisive = target.votesFor + target.votesAgainst;
      const approvalPct =
        totalDecisive > 0 ? Math.round((target.votesFor / totalDecisive) * 100) : 0;
      const passed = approvalPct >= nation.governance.approvalThresholdPercent;

      const disburseAmount =
        passed && target.requestedPoints ? Math.min(target.requestedPoints, nation.treasuryPoints) : 0;

      return {
        ...nation,
        treasuryPoints: nation.treasuryPoints - disburseAmount,
        proposals: nation.proposals.map((p) =>
          p.id === proposalId
            ? { ...p, status: passed ? (disburseAmount > 0 ? "executed" : "passed") : "rejected" }
            : p
        ),
        transactions:
          disburseAmount > 0
            ? [
                {
                  id: generateId("tx"),
                  timestamp: nowTimeLabel(),
                  type: "mint_issuance",
                  fromLabel: "Civic Treasury",
                  toLabel: target.title.slice(0, 32),
                  amount: disburseAmount,
                  memo: "Executed passed Amphitheater proposal",
                  district: "amphitheater",
                },
                ...nation.transactions,
              ]
            : nation.transactions,
        activities: prependActivity(
          nation,
          "amphitheater",
          `${passed ? "ratified" : "closed"} proposal "${target.title}"`,
          passed
            ? `Passed with ${approvalPct}% approval${disburseAmount > 0 ? ` — ${disburseAmount.toLocaleString()} ${nation.currencySymbol} disbursed.` : "."}`
            : `Did not reach ${nation.governance.approvalThresholdPercent}% approval threshold (${approvalPct}%).`
        ),
      };
    });
    showToast("Proposal tallied & finalized");
  };

  const createElection = (input: {
    officeTitle: string;
    roleId: string;
    description: string;
    candidateIds: string[];
  }) => {
    const election: Election = {
      id: generateId("elec"),
      officeTitle: input.officeTitle.trim(),
      roleId: input.roleId,
      description: input.description.trim(),
      status: "open",
      startsAt: todayIsoDate(),
      endsAt: "2027-01-05",
      candidates: input.candidateIds.map((cid) => ({
        citizenId: cid,
        platform: "Committed to open governance, transparent treasury stewardship, and citizen collaboration.",
        votes: 0,
        voters: [],
      })),
    };

    mutateActiveNation((nation) => ({
      ...nation,
      elections: [election, ...nation.elections],
      activities: prependActivity(
        nation,
        "amphitheater",
        `opened election for ${election.officeTitle}`,
        `${election.candidates.length} candidates on the ballot in the Civic Amphitheater.`
      ),
    }));
    showToast(`Election opened: ${election.officeTitle}`);
  };

  const nominateCandidate = (electionId: string, citizenId: string, platform: string) => {
    mutateActiveNation((nation) => {
      const election = nation.elections.find((e) => e.id === electionId);
      const citizen = nation.citizens.find((c) => c.id === citizenId);
      if (!election || !citizen) return nation;
      if (election.candidates.some((c) => c.citizenId === citizenId)) return nation;

      return {
        ...nation,
        elections: nation.elections.map((e) =>
          e.id === electionId
            ? {
                ...e,
                candidates: [
                  ...e.candidates,
                  { citizenId, platform: platform.trim(), votes: 0, voters: [] },
                ],
              }
            : e
        ),
        activities: prependActivity(
          nation,
          "amphitheater",
          `nominated ${citizen.name} for ${election.officeTitle}`,
          platform.trim()
        ),
      };
    });
    showToast("Candidate added to ballot");
  };

  const voteElection = (electionId: string, candidateCitizenId: string) => {
    mutateActiveNation((nation) => {
      const election = nation.elections.find((e) => e.id === electionId);
      if (!election || election.status !== "open") return nation;
      const candidateCitizen = nation.citizens.find((c) => c.id === candidateCitizenId);

      const updatedCandidates = election.candidates.map((cand) => {
        const hadVoted = cand.voters.includes(currentUser.id);
        if (cand.citizenId === candidateCitizenId) {
          return hadVoted
            ? cand
            : { ...cand, votes: cand.votes + 1, voters: [...cand.voters, currentUser.id] };
        }
        return hadVoted
          ? {
              ...cand,
              votes: Math.max(0, cand.votes - 1),
              voters: cand.voters.filter((v) => v !== currentUser.id),
            }
          : cand;
      });

      return {
        ...nation,
        elections: nation.elections.map((e) =>
          e.id === electionId ? { ...e, candidates: updatedCandidates } : e
        ),
        activities: prependActivity(
          nation,
          "amphitheater",
          `cast a ballot in ${election.officeTitle}`,
          `Voted for ${candidateCitizen?.name ?? "candidate"} at the Amphitheater.`
        ),
      };
    });
    showToast("Election ballot recorded");
  };

  const closeElection = (electionId: string) => {
    mutateActiveNation((nation) => {
      const election = nation.elections.find((e) => e.id === electionId);
      if (!election || election.status !== "open" || election.candidates.length === 0) {
        return nation;
      }
      const winner = [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
      const winnerCitizen = nation.citizens.find((c) => c.id === winner.citizenId);

      return {
        ...nation,
        elections: nation.elections.map((e) =>
          e.id === electionId
            ? { ...e, status: "completed", winnerCitizenId: winner.citizenId }
            : e
        ),
        leadership: nation.leadership.map((role) =>
          role.id === election.roleId
            ? { ...role, holderCitizenId: winner.citizenId }
            : role
        ),
        activities: prependActivity(
          nation,
          "plaza",
          `certified ${winnerCitizen?.name ?? "winner"} as ${election.officeTitle}`,
          `Won with ${winner.votes.toLocaleString()} citizen ballots. Leadership Council updated.`
        ),
      };
    });
    showToast("Election certified & winner installed in leadership!");
  };

  const issuePoints = (input: {
    mode: "mint_to_treasury" | "reward_citizen";
    targetCitizenId?: string;
    amount: number;
    memo: string;
  }) => {
    const amt = Math.max(1, Math.round(input.amount));
    mutateActiveNation((nation) => {
      if (input.mode === "mint_to_treasury") {
        return {
          ...nation,
          treasuryPoints: nation.treasuryPoints + amt,
          totalIssuedPoints: nation.totalIssuedPoints + amt,
          transactions: [
            {
              id: generateId("tx"),
              timestamp: nowTimeLabel(),
              type: "mint_issuance",
              fromLabel: "Treasury Mint",
              toLabel: "Civic Treasury",
              amount: amt,
              memo: input.memo.trim() || "Authorized non-redeemable point issuance",
              district: "observatory",
            },
            ...nation.transactions,
          ],
          activities: prependActivity(
            nation,
            "observatory",
            `issued ${amt.toLocaleString()} non-redeemable ${nation.currencySymbol} to Treasury`,
            input.memo.trim() || "Recorded transparently on the Public Economy Dashboard."
          ),
        };
      }

      const target = nation.citizens.find((c) => c.id === input.targetCitizenId);
      if (!target) return nation;
      const fromTreasury = Math.min(amt, nation.treasuryPoints);
      const freshlyMinted = amt - fromTreasury;

      return {
        ...nation,
        treasuryPoints: nation.treasuryPoints - fromTreasury,
        totalIssuedPoints: nation.totalIssuedPoints + freshlyMinted,
        citizens: nation.citizens.map((c) =>
          c.id === target.id
            ? { ...c, points: c.points + amt, reputation: Math.min(100, c.reputation + 2) }
            : c
        ),
        transactions: [
          {
            id: generateId("tx"),
            timestamp: nowTimeLabel(),
            type: "citizen_reward",
            fromLabel: "Civic Treasury",
            toLabel: target.name,
            amount: amt,
            memo: input.memo.trim() || "Civic contribution reward",
            district: "observatory",
          },
          ...nation.transactions,
        ],
        activities: prependActivity(
          nation,
          "observatory",
          `awarded ${amt.toLocaleString()} ${nation.currencySymbol} to ${target.name}`,
          input.memo.trim() || "Civic contribution recognition."
        ),
      };
    });
    showToast(`Issued ${amt.toLocaleString()} non-redeemable ${activeNation.currencySymbol}`);
  };

  const transferPoints = (toCitizenId: string, amount: number, memo: string): boolean => {
    const amt = Math.round(amount);
    if (amt <= 0 || currentUser.points < amt) {
      showToast(`Insufficient ${activeNation.currencySymbol} balance`);
      return false;
    }
    const target = activeNation.citizens.find((c) => c.id === toCitizenId);
    if (!target || target.id === currentUser.id) return false;

    mutateActiveNation((nation) => ({
      ...nation,
      citizens: nation.citizens.map((c) => {
        if (c.id === currentUser.id) return { ...c, points: c.points - amt };
        if (c.id === target.id) return { ...c, points: c.points + amt };
        return c;
      }),
      transactions: [
        {
          id: generateId("tx"),
          timestamp: nowTimeLabel(),
          type: "transfer",
          fromLabel: currentUser.name,
          toLabel: target.name,
          amount: amt,
          memo: memo.trim() || "Peer community points transfer",
          district: "observatory",
        },
        ...nation.transactions,
      ],
      activities: prependActivity(
        nation,
        "observatory",
        `sent ${amt.toLocaleString()} ${nation.currencySymbol} to ${target.name}`,
        memo.trim() || "Peer recognition in the community ledger."
      ),
    }));
    showToast(`Sent ${amt.toLocaleString()} ${activeNation.currencySymbol} to ${target.name}`);
    return true;
  };

  const createBusiness = (input: {
    name: string;
    tagline: string;
    category: Business["category"];
    pricePoints: number;
    serviceUnit: string;
  }) => {
    const biz: Business = {
      id: generateId("biz"),
      name: input.name.trim(),
      tagline: input.tagline.trim(),
      category: input.category,
      ownerCitizenId: currentUser.id,
      pricePoints: Math.max(10, Math.round(input.pricePoints)),
      serviceUnit: input.serviceUnit.trim() || "per service",
      totalOrders: 0,
      revenuePoints: 0,
      rating: 5.0,
      district: "market",
    };

    mutateActiveNation((nation) => ({
      ...nation,
      businesses: [biz, ...nation.businesses],
      activities: prependActivity(
        nation,
        "market",
        `opened "${biz.name}" in Guild & Studio Row`,
        `${biz.tagline} (${biz.pricePoints} ${nation.currencySymbol} ${biz.serviceUnit}).`
      ),
    }));
    showToast(`Registered business "${biz.name}"`);
  };

  const purchaseService = (businessId: string): boolean => {
    const biz = activeNation.businesses.find((b) => b.id === businessId);
    if (!biz) return false;
    if (currentUser.points < biz.pricePoints) {
      showToast(`Need ${biz.pricePoints} ${activeNation.currencySymbol} to book this service`);
      return false;
    }

    mutateActiveNation((nation) => ({
      ...nation,
      citizens: nation.citizens.map((c) => {
        if (c.id === currentUser.id && c.id !== biz.ownerCitizenId) {
          return { ...c, points: c.points - biz.pricePoints };
        }
        if (c.id === biz.ownerCitizenId && c.id !== currentUser.id) {
          return { ...c, points: c.points + biz.pricePoints };
        }
        return c;
      }),
      businesses: nation.businesses.map((b) =>
        b.id === businessId
          ? {
              ...b,
              totalOrders: b.totalOrders + 1,
              revenuePoints: b.revenuePoints + b.pricePoints,
            }
          : b
      ),
      transactions: [
        {
          id: generateId("tx"),
          timestamp: nowTimeLabel(),
          type: "service_purchase",
          fromLabel: currentUser.name,
          toLabel: biz.name,
          amount: biz.pricePoints,
          memo: `Booked citizen service (${biz.serviceUnit})`,
          district: "market",
        },
        ...nation.transactions,
      ],
      activities: prependActivity(
        nation,
        "market",
        `booked "${biz.name}" for ${biz.pricePoints} ${nation.currencySymbol}`,
        `Order #${biz.totalOrders + 1} fulfilled in Guild & Studio Row.`
      ),
    }));
    showToast(`Booked ${biz.name} (-${biz.pricePoints} ${activeNation.currencySymbol})`);
    return true;
  };

  const createProject = (input: {
    title: string;
    description: string;
    type: CommunityProject["type"];
    goalPoints: number;
    deadline: string;
  }) => {
    const project: CommunityProject = {
      id: generateId("proj"),
      title: input.title.trim(),
      description: input.description.trim(),
      type: input.type,
      leadCitizenId: currentUser.id,
      goalPoints: Math.max(100, Math.round(input.goalPoints)),
      fundedPoints: 0,
      progressPercent: 10,
      participants: [currentUser.id],
      status: "recruiting",
      deadline: input.deadline || "2027-01-30",
    };

    mutateActiveNation((nation) => ({
      ...nation,
      projects: [project, ...nation.projects],
      activities: prependActivity(
        nation,
        "workshop",
        `launched ${project.type.replace("_", " ")}: "${project.title}"`,
        `Goal: ${project.goalPoints.toLocaleString()} ${nation.currencySymbol} · Recruiting citizens in the Workshop.`
      ),
    }));
    showToast(`Launched project "${project.title}"`);
  };

  const pledgeToProject = (projectId: string, amount: number): boolean => {
    const amt = Math.round(amount);
    if (amt <= 0 || currentUser.points < amt) {
      showToast(`Insufficient ${activeNation.currencySymbol} balance`);
      return false;
    }
    const project = activeNation.projects.find((p) => p.id === projectId);
    if (!project) return false;

    mutateActiveNation((nation) => ({
      ...nation,
      citizens: nation.citizens.map((c) =>
        c.id === currentUser.id ? { ...c, points: c.points - amt } : c
      ),
      projects: nation.projects.map((p) => {
        if (p.id !== projectId) return p;
        const funded = p.fundedPoints + amt;
        const pct = Math.min(100, Math.round((funded / p.goalPoints) * 100));
        return {
          ...p,
          fundedPoints: funded,
          progressPercent: Math.max(p.progressPercent, pct),
          status: pct >= 100 ? "in_progress" : p.status,
        };
      }),
      transactions: [
        {
          id: generateId("tx"),
          timestamp: nowTimeLabel(),
          type: "project_pledge",
          fromLabel: currentUser.name,
          toLabel: project.title.slice(0, 32),
          amount: amt,
          memo: "Community project patronage",
          district: "workshop",
        },
        ...nation.transactions,
      ],
      activities: prependActivity(
        nation,
        "workshop",
        `pledged ${amt.toLocaleString()} ${nation.currencySymbol} to "${project.title}"`,
        "Community pool updated in the Makers Workshop."
      ),
    }));
    showToast(`Pledged ${amt.toLocaleString()} ${activeNation.currencySymbol} to ${project.title}`);
    return true;
  };

  const joinProject = (projectId: string) => {
    mutateActiveNation((nation) => {
      const project = nation.projects.find((p) => p.id === projectId);
      if (!project || project.participants.includes(currentUser.id)) return nation;
      return {
        ...nation,
        projects: nation.projects.map((p) =>
          p.id === projectId
            ? { ...p, participants: [...p.participants, currentUser.id] }
            : p
        ),
        activities: prependActivity(
          nation,
          "workshop",
          `joined "${project.title}"`,
          `Now ${project.participants.length + 1} citizens building together.`
        ),
      };
    });
    showToast("Joined community project team!");
  };

  const postActivity = (district: DistrictId, detail: string) => {
    if (!detail.trim()) return;
    mutateActiveNation((nation) => ({
      ...nation,
      activities: prependActivity(
        nation,
        district,
        "posted a civic pulse update",
        detail.trim()
      ),
    }));
  };

  const toggleReaction = (activityId: string, kind: "heart" | "fire" | "spark") => {
    mutateActiveNation((nation) => ({
      ...nation,
      activities: nation.activities.map((a) => {
        if (a.id !== activityId) return a;
        const already = a.userReacted.includes(kind);
        return {
          ...a,
          reactions: {
            ...a.reactions,
            [kind]: Math.max(0, a.reactions[kind] + (already ? -1 : 1)),
          },
          userReacted: already
            ? a.userReacted.filter((k) => k !== kind)
            : [...a.userReacted, kind],
        };
      }),
    }));
  };

  return (
    <NationContext.Provider
      value={{
        nations,
        activeNation,
        currentUser,
        selectNation,
        resetDemoData,
        createNation,
        createInvite,
        admitCitizen,
        addConstitutionArticle,
        updateConstitutionArticle,
        updateGovernanceRules,
        createProposal,
        voteProposal,
        finalizeProposal,
        createElection,
        nominateCandidate,
        voteElection,
        closeElection,
        issuePoints,
        transferPoints,
        createBusiness,
        purchaseService,
        createProject,
        pledgeToProject,
        joinProject,
        postActivity,
        toggleReaction,
        toast,
        showToast,
      }}
    >
      {children}
    </NationContext.Provider>
  );
}

export function useNation() {
  const ctx = useContext(NationContext);
  if (!ctx) {
    throw new Error("useNation must be used within a NationProvider");
  }
  return ctx;
}

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = num;
  let out = "";
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out || `${num}`;
}
