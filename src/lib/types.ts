export type DistrictId =
  | "plaza"
  | "library"
  | "amphitheater"
  | "observatory"
  | "workshop"
  | "market"
  | "lounge";

export type GovernanceModel =
  | "republic"
  | "council"
  | "direct_democracy"
  | "meritocracy";

export interface GovernanceRules {
  model: GovernanceModel;
  quorumPercent: number;
  approvalThresholdPercent: number;
  electionCycleDays: number;
  proposalCooldownDays: number;
  pointIssuancePolicy: "treasury_only" | "council_approved" | "proposal_required";
  membershipPolicy: "open" | "invite_only" | "application";
  votingWeight: "one_citizen_one_vote" | "reputation_weighted";
}

export interface ConstitutionArticle {
  id: string;
  number: string;
  title: string;
  body: string;
  ratifiedAt: string;
  amendedBy: string;
  version: number;
}

export interface LeadershipRole {
  id: string;
  title: string;
  holderCitizenId: string;
  termEndsAt: string;
  powers: string[];
}

export interface Citizen {
  id: string;
  userId?: string;
  name: string;
  handle: string;
  avatarColor: string;
  accentColor: string;
  role: "Founder" | "Councilor" | "Treasurer" | "Builder" | "Citizen";
  title: string;
  points: number;
  reputation: number;
  joinedAt: string;
  district: DistrictId;
  statusMessage: string;
  isCurrentUser?: boolean;
}

export type ProposalVoteChoice = "for" | "against" | "abstain";

export interface Proposal {
  id: string;
  title: string;
  summary: string;
  category:
    | "constitution"
    | "treasury"
    | "governance"
    | "competition"
    | "infrastructure";
  authorId: string;
  createdAt: string;
  closesAt: string;
  status: "active" | "passed" | "rejected" | "executed";
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  voters: Record<string, ProposalVoteChoice>;
  requestedPoints?: number;
}

export interface ElectionCandidate {
  citizenId: string;
  platform: string;
  votes: number;
  voters: string[];
}

export interface Election {
  id: string;
  officeTitle: string;
  roleId: string;
  description: string;
  status: "open" | "completed";
  startsAt: string;
  endsAt: string;
  candidates: ElectionCandidate[];
  winnerCitizenId?: string;
}

export interface Business {
  id: string;
  name: string;
  tagline: string;
  category: "engineering" | "design" | "media" | "education" | "civic" | "studio";
  ownerCitizenId: string;
  pricePoints: number;
  serviceUnit: string;
  totalOrders: number;
  revenuePoints: number;
  rating: number;
  district: DistrictId;
}

export interface CommunityProject {
  id: string;
  title: string;
  description: string;
  type: "competition" | "public_good" | "hackathon" | "guild_build";
  leadCitizenId: string;
  goalPoints: number;
  fundedPoints: number;
  progressPercent: number;
  participants: string[];
  status: "recruiting" | "in_progress" | "completed";
  deadline: string;
}

export interface EconomyTransaction {
  id: string;
  timestamp: string;
  type:
    | "mint_issuance"
    | "citizen_reward"
    | "service_purchase"
    | "project_pledge"
    | "transfer"
    | "competition_prize";
  fromLabel: string;
  toLabel: string;
  amount: number;
  memo: string;
  district: DistrictId;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actorName: string;
  actorAvatarColor: string;
  district: DistrictId;
  actionText: string;
  detail: string;
  reactions: {
    heart: number;
    fire: number;
    spark: number;
  };
  userReacted: Array<"heart" | "fire" | "spark">;
}

export interface InviteRecord {
  id: string;
  code: string;
  createdBy: string;
  createdAt: string;
  uses: number;
  maxUses: number;
  roleOnJoin: "Citizen" | "Builder";
}

export interface Nation {
  id: string;
  slug: string;
  name: string;
  motto: string;
  description: string;
  emblem: string;
  primaryColor: string;
  foundedAt: string;
  totalCitizenCount: number;
  onlineCount: number;
  currencyName: string;
  currencySymbol: string;
  treasuryPoints: number;
  totalIssuedPoints: number;
  nonRedeemableNotice: string;
  governance: GovernanceRules;
  constitution: ConstitutionArticle[];
  leadership: LeadershipRole[];
  citizens: Citizen[];
  proposals: Proposal[];
  elections: Election[];
  businesses: Business[];
  projects: CommunityProject[];
  transactions: EconomyTransaction[];
  activities: ActivityEvent[];
  invites: InviteRecord[];
}

export interface DistrictMeta {
  id: DistrictId;
  label: string;
  shortLabel: string;
  subtitle: string;
  civicRole: string;
}

export const DISTRICTS: Record<DistrictId, DistrictMeta> = {
  plaza: {
    id: "plaza",
    label: "Central Plaza",
    shortLabel: "Plaza",
    subtitle: "Nation Identity, Leadership & Civic Pulse",
    civicRole: "Capitol & Overview",
  },
  library: {
    id: "library",
    label: "Grand Library",
    shortLabel: "Library",
    subtitle: "Constitution, Articles & Governance Rules",
    civicRole: "Constitution & Law",
  },
  amphitheater: {
    id: "amphitheater",
    label: "Civic Amphitheater",
    shortLabel: "Amphitheater",
    subtitle: "Proposals, Ballots & Live Elections",
    civicRole: "Voting & Elections",
  },
  observatory: {
    id: "observatory",
    label: "Treasury Observatory",
    shortLabel: "Observatory",
    subtitle: "Public Economy Dashboard & Non-Redeemable Points",
    civicRole: "Public Economy",
  },
  workshop: {
    id: "workshop",
    label: "Makers Workshop",
    shortLabel: "Workshop",
    subtitle: "Community Projects, Hackathons & Competitions",
    civicRole: "Projects & Contests",
  },
  market: {
    id: "market",
    label: "Guild & Studio Row",
    shortLabel: "Studios",
    subtitle: "Citizen Businesses, Guilds & Point Services",
    civicRole: "Businesses & Services",
  },
  lounge: {
    id: "lounge",
    label: "Social Lounge & Cafe",
    shortLabel: "Lounge",
    subtitle: "Citizens Directory, Roles & Invite Portal",
    civicRole: "Citizens & Invites",
  },
};
