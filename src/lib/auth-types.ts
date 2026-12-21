export interface AuthUser {
  id: string;
  name: string;
  email: string;
  handle: string;
  avatarColor: string;
  accentColor: string;
  createdAt: string;
}

export interface SignInPayload {
  identifier: string;
  password: string;
}

export interface SignUpPayload {
  name: string;
  handle: string;
  email: string;
  password: string;
}

export interface AuthSessionResponse {
  user: AuthUser | null;
}

export interface AuthErrorResponse {
  error: string;
}

export interface DemoAccountHint {
  name: string;
  email: string;
  handle: string;
  roleLabel: string;
  nationLabel: string;
  avatarColor: string;
}

export const DEMO_ACCOUNTS: DemoAccountHint[] = [
  {
    name: "Tunde",
    email: "tunde@devrepublic.civ",
    handle: "@tunde",
    roleLabel: "Founder · Guild Architect",
    nationLabel: "DevRepublic & Solaria",
    avatarColor: "#0ea5e9",
  },
  {
    name: "Nova",
    email: "nova@devrepublic.civ",
    handle: "@nova_dev",
    roleLabel: "Chancellor",
    nationLabel: "DevRepublic",
    avatarColor: "#f59e0b",
  },
  {
    name: "Zen",
    email: "zen@devrepublic.civ",
    handle: "@zen_systems",
    roleLabel: "Civic Treasurer",
    nationLabel: "DevRepublic",
    avatarColor: "#14b8a6",
  },
  {
    name: "Aria",
    email: "aria@solaria.civ",
    handle: "@aria_synth",
    roleLabel: "Chief Curator",
    nationLabel: "Solaria Commons",
    avatarColor: "#f59e0b",
  },
];
