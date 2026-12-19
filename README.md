# Civitas — Digital Societies & Miniature Civilizations

**Civitas** is an interactive web application for founding, visualizing, and governing digital societies (micro-nations). Citizens explore a full-viewport isometric city canvas where every architectural landmark represents a live civic institution—from drafting a constitution and running elections to overseeing a transparent non-redeemable points economy, funding community hackathons, and booking peer-run studios.

Built with **Next.js 15**, **React 19**, **TypeScript**, and **Tailwind CSS v4**, Civitas ships ready to run locally with rich pre-seeded demo societies persisted to `localStorage`, alongside a clean repository abstraction and a ready-to-run PostgreSQL schema (`supabase/schema.sql`) for upgrading to Supabase.

---

## Table of Contents

- [Overview & Core Concepts](#overview--core-concepts)
- [Features & Civic Districts](#features--civic-districts)
  - [Interactive Isometric City Canvas](#1-interactive-isometric-city-canvas)
  - [The 7 Civic Districts](#2-the-7-civic-districts)
  - [Multi-Nation Switching & Founding](#3-multi-nation-switching--founding)
  - [Live Nation Feed & Quick Dock](#4-live-nation-feed--quick-dock)
- [Pre-Seeded Demo Societies](#pre-seeded-demo-societies)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation & Local Development](#installation--local-development)
  - [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Architecture & State Management](#architecture--state-management)
  - [Component Hierarchy](#component-hierarchy)
  - [Context API (`NationProvider` / `useNation`)](#context-api-nationprovider--usenation)
  - [Persistence Layer (`NationRepository`)](#persistence-layer-nationrepository)
- [Data Model Reference](#data-model-reference)
- [Database Schema & Supabase Migration](#database-schema--supabase-migration)
- [Design System & Styling](#design-system--styling)
- [Non-Redeemable Points Policy](#non-redeemable-points-policy)
- [Current Scope & Roadmap](#current-scope--roadmap)

---

## Overview & Core Concepts

Civitas models an online community as a miniature civilization with four interlocking pillars:

1. **Spatial Civic Hub:** Rather than burying governance behind flat tabs, each core workflow is anchored to an interactive building on an isometric SVG city map with roaming citizen avatars and live activity badges.
2. **Configurable Governance:** Every nation defines its own constitutional charter, governance model (`Republic`, `Steward Council`, `Direct Democracy`, or `Builder Meritocracy`), quorum, approval threshold, voting weight, and elected leadership offices.
3. **Transparent Non-Redeemable Economy:** Each society operates its own internal community points (e.g., `DEV` DevCredits or `SOL` Solar Sparks) with a public treasury, auditable issuance controls, peer transfers, studio commerce, and project patronage.
4. **Civic Pulse & Collaboration:** Every governance action, economic transaction, project pledge, and citizenship welcome automatically feeds into the live **Nation Feed**, giving citizens real-time visibility across every district.

---

## Features & Civic Districts

### 1. Interactive Isometric City Canvas

Implemented in `src/components/IsometricCityCanvas.tsx`, the city map fills the entire viewport (`100vw × 100vh`) and provides:

- **Pan & Zoom Controls:** Drag anywhere on the ground plane to pan (`x ∈ [-240, 240]`, `y ∈ [-160, 160]`), or use the bottom-left camera bar to zoom between `80%` and `145%` (in `12%` increments) and reset the view.
- **Animated City Infrastructure:** Isometric sandstone grid, glowing cyan energy conduits with flowing light pulses, warm amber intersection nodes, stylized greenery, a pulsing Capitol beacon orb, and a floating holographic stage inside the Amphitheater.
- **Interactive Landmarks & Live Badges:** Hovering any building lifts it with a cyan drop shadow and displays a floating district tooltip. Clicking opens that district's slide-over drawer. Each building tag displays a live numeric badge:
  - **Central Plaza:** Count of leadership seats
  - **Grand Library:** Count of constitutional articles
  - **Civic Amphitheater:** Count of active proposals + open elections
  - **Treasury Observatory:** Count of public ledger transactions
  - **Makers Workshop:** Count of active (non-completed) projects
  - **Guild & Studio Row:** Count of registered citizen businesses
  - **Social Lounge:** Count of listed citizens
- **Roaming Citizen Avatars:** Up to 10 citizens stroll smoothly along the city promenade between their home district and a central walkway loop (updated on a `120ms` tick). Clicking any avatar opens the **Social Lounge** drawer with that citizen highlighted and ready for point transfers.

---

### 2. The 7 Civic Districts

Clicking a building, selecting it from the bottom quick-dock, or using the drawer's quick-switcher strip opens a right-hand glassmorphic slide-over drawer (`max-w-[470px]`):

| District ID | Landmark Name | Civic Role | Component | Core Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| `plaza` | **Central Plaza** | Capitol & Overview | `PlazaDrawer.tsx` | Nation identity card, key civic metrics, non-redeemable notice, Elected Leadership Council, district quick-directory, demo state reset |
| `library` | **Grand Library** | Constitution & Law | `LibraryDrawer.tsx` | View, ratify, and amend versioned constitutional articles; edit national governance parameters |
| `amphitheater` | **Civic Amphitheater** | Voting & Elections | `AmphitheaterDrawer.tsx` | Submit proposals (with optional treasury grants), vote Aye/Nay/Abstain, tally & execute proposals; launch elections, nominate candidates, vote, and certify winners |
| `observatory` | **Treasury Observatory** | Public Economy | `ObservatoryDrawer.tsx` | Supply/reserve/commerce/project KPIs, circulating vs. treasury visual bar, top 5 citizen balances chart, mint/reward issuance console, full public transparency ledger |
| `workshop` | **Makers Workshop** | Projects & Contests | `WorkshopDrawer.tsx` | Launch competitions, hackathons, public goods, and guild builds; pledge citizen points toward goals; join project teams |
| `market` | **Guild & Studio Row** | Businesses & Services | `MarketDrawer.tsx` | Register citizen-owned studios/services priced in community points; book peer services (automatically updating balances, orders, revenue, and ledger) |
| `lounge` | **Social Lounge & Cafe** | Citizens & Invites | `LoungeDrawer.tsx` | Searchable citizen directory with reputation & status; peer-to-peer point transfers; generate shareable invite passes; onboard/admit new citizens directly onto the map |

#### Detailed Workflow Mechanics

- **Constitutional Versioning (`LibraryDrawer`):**
  - Adding an article automatically assigns the next Roman numeral (`Article I`, `Article II`, …), sets `version: 1`, stamps today's ISO date, and credits the current user.
  - Amending an article increments `version`, updates `amendedBy` and `ratifiedAt`, and logs an event to the Nation Feed.
- **Proposal Tallying & Execution (`AmphitheaterDrawer`):**
  - Citizens can vote `for` (Aye), `against` (Nay), or `abstain`, and may change their vote while the proposal is `active`.
  - Clicking **Tally & Finalize** computes decisive approval as `round(votesFor / (votesFor + votesAgainst) * 100)`.
  - If decisive approval meets or exceeds `governance.approvalThresholdPercent`, the proposal passes; if it includes `requestedPoints`, up to `min(requestedPoints, treasuryPoints)` is immediately disbursed from the Civic Treasury, a `mint_issuance` ledger entry is recorded, and the status becomes `executed` (otherwise `passed`). If it falls short, it is marked `rejected`.
- **Election Certification (`AmphitheaterDrawer`):**
  - Citizens can launch elections linked to any seat in `nation.leadership`, nominate any citizen not already on the ballot with a platform statement, and cast/switch a single ballot per election.
  - Clicking **Certify & Install Winner** closes the election, records `winnerCitizenId`, and automatically updates `holderCitizenId` on the matching leadership role in the Central Plaza.
- **Point Issuance & Transfers (`ObservatoryDrawer` & `LoungeDrawer`):**
  - **Mint to Treasury:** Increases both `treasuryPoints` and `totalIssuedPoints` and logs a `mint_issuance` transaction.
  - **Reward Citizen:** Draws from `treasuryPoints` first (minting only any shortfall into `totalIssuedPoints`), credits the recipient's balance, increases their reputation by `+2` (capped at `100`), and logs a `citizen_reward` transaction.
  - **Peer Transfers:** Validates the sender's balance, deducts from the current user, credits the recipient, and logs a `transfer` transaction.
- **Citizen Studios & Workshops (`MarketDrawer` & `WorkshopDrawer`):**
  - **Booking a Service:** Validates balance, transfers points from the current user to the studio owner (self-bookings run as a "Test Booking" without self-deducting net balance while still tracking orders/revenue), increments `totalOrders` and `revenuePoints`, and logs a `service_purchase`.
  - **Pledging to a Project:** Deducts points from the current user, increases `fundedPoints` and `progressPercent`, promotes status from `recruiting` to `in_progress` once 100% funded, and logs a `project_pledge`.
- **Citizen Onboarding (`LoungeDrawer`):**
  - Generating an invite creates a formatted code (e.g., `DEV-XXXX-123`) with a copyable URL (`/?nation=<slug>&invite=<code>`).
  - Admitting a citizen via the **Admit Invited Citizen Now** form grants `500` starter points from the Civic Treasury, increments `totalCitizenCount` and `onlineCount`, assigns an avatar palette color, logs a `citizen_reward` transaction, and immediately renders the newcomer on the isometric map.

---

### 3. Multi-Nation Switching & Founding

- **Top-Left Nation Switcher:** Displays the active nation's emblem, name, total citizen count, and live online count. Clicking opens a dropdown listing all digital societies along with a shortcut to found a new one.
- **Top-Left Points Pill (`lg+` screens):** Displays the current user's point balance and currency symbol; clicking jumps directly to the **Treasury Observatory**.
- **Top-Right Pill Navigation:** Provides quick access to **Capitol** (`plaza`), **Economy** (`observatory`), **Invite** (`lounge` on the Invites tab), and **Found Nation**.
- **Found a Digital Nation Modal (`FoundNationModal.tsx`):** Lets users bootstrap a complete society from scratch with custom:
  - Name, 2-character emblem, motto, society description, and founder name
  - Non-redeemable points name, 3–5 character symbol, and genesis treasury reserve
  - Governance model, quorum percentage (`5%–80%`), and approval threshold (`50%–90%`)
  - Custom Constitution Article I (automatically paired with a default Article II covering the non-redeemable economy)
  - Auto-bootstraps the founder (`5,000` pts, `Founding Chancellor`), a starter civic envoy (`Nova`, `1,500` pts), Chancellor & Civic Treasurer offices, an inaugural community challenge proposal, a Founding Welcome Commons project, a genesis mint ledger entry, a founding activity event, and a 50-use founder invite pass.

---

### 4. Live Nation Feed & Quick Dock

Implemented in `src/components/NationFeed.tsx`, anchored at the bottom-center of the screen:

- **Collapsible Feed Panel:** Displays up to the 12 most recent matching events (out of a 40-event rolling history per nation).
- **District Filtering:** Filter events by `All`, `Plaza`, `Votes` (`amphitheater`), `Library`, `Workshop`, `Economy` (`observatory`), `Studios` (`market`), or `Lounge`.
- **Deep Links & Reactions:** Clicking an event's district/timestamp badge opens that district's drawer. Citizens can toggle `heart`, `fire`, and `spark` reactions on any event.
- **Inline Broadcast Composer:** Post custom civic pulse updates directly into the currently selected district (or `plaza` when viewing `All`).
- **Bottom Quick-Dock Bar:** Toggle the feed panel open/closed and jump directly into the Lounge, Library, Amphitheater, Observatory, Workshop, or Market drawers.

---

## Pre-Seeded Demo Societies

On first load (or after clicking **Reset Local Demo State to Initial Seed** in the Central Plaza), Civitas initializes two distinct societies defined in `src/lib/seed.ts`:

| Attribute | DevRepublic | Solaria Commons |
| :--- | :--- | :--- |
| **Emblem / Slug** | `DR` / `devrepublic` | `SC` / `solaria-commons` |
| **Motto** | *Code in Common, Govern in the Open* | *Craft Beauty, Share Stewardship* |
| **Theme** | 5,000-developer digital civilization | 1,280-member creative civilization of artists & musicians |
| **Governance Model** | Parliamentary Republic (`25%` quorum, `60%` approval) | Direct Democracy (`20%` quorum, `55%` approval) |
| **Points Currency** | `DevCredits` (`DEV`) | `Solar Sparks` (`SOL`) |
| **Treasury / Issued** | `184,500` / `642,000 DEV` | `72,000` / `215,000 SOL` |
| **Citizens (Profiled / Total)** | 8 citizens / 5,042 total (318 live) | 4 citizens / 1,284 total (96 live) |
| **Current User Persona** | Tunde (`@tunde`, Founder / Founding Guild Architect, `14,800 DEV`) | Tunde (`@tunde`, Treasurer / Sparks Steward, `6,400 SOL`) |
| **Seeded Content** | 5 articles, 3 offices, 3 proposals, 2 elections, 5 studios, 4 projects, 6 transactions, 6 feed events, 2 invites | 2 articles, 2 offices, 1 proposal, 1 election, 2 studios, 1 project, 2 transactions, 2 feed events, 1 invite |

---

## Tech Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) (App Router, `reactStrictMode: true`) | `^15.3.3` |
| **UI Library** | [React](https://react.dev/) & React DOM | `^19.1.0` |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (`strict: true`) | `^5.8.3` |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) + `@tailwindcss/postcss` | `^4.1.8` |
| **Icons** | [Lucide React](https://lucide.dev/) | `^0.511.0` |
| **Typography** | Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) via `next/font/google` | Built-in |
| **Client Persistence** | Browser `localStorage` via `NationRepository` abstraction | Built-in |
| **Database Schema** | PostgreSQL / [Supabase](https://supabase.com/) SQL schema (`supabase/schema.sql`) | Ready to deploy |

---

## Getting Started

### Prerequisites

- **Node.js** `18.18+` (Node.js `20 LTS` or `22 LTS` recommended for Next.js 15)
- **npm** (bundled with Node.js)

### Installation & Local Development

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the development server:**

   ```bash
   npm run dev
   ```

3. **Open the application:**

   Visit [http://localhost:3000](http://localhost:3000) in your browser. All changes made inside the app are automatically saved to `localStorage` under the key `civitas_digital_nations_v1`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server with hot module replacement. |
| `npm run build` | Compiles and builds the production application bundle. |
| `npm run start` | Runs the compiled production server (requires `npm run build` first). |
| `npm run lint` | Runs `next lint` to check for code quality and linting issues. |

---

## Project Structure

```text
.
├── next.config.ts                     # Next.js configuration (reactStrictMode: true)
├── package.json                       # Dependencies and npm scripts
├── postcss.config.mjs                 # Tailwind CSS v4 PostCSS plugin config
├── tsconfig.json                      # TypeScript strict config with @/* -> ./src/* alias
├── supabase/
│   └── schema.sql                     # Ready-to-run PostgreSQL / Supabase relational schema
└── src/
    ├── app/
    │   ├── globals.css                # Theme tokens, glassmorphic HUD utilities, SVG keyframes
    │   ├── layout.tsx                 # Root layout, Google Font loading, page metadata
    │   └── page.tsx                   # Entry page wrapping <CivitasApp /> in <NationProvider />
    ├── components/
    │   ├── CivitasApp.tsx             # Top-level viewport shell, HUD bars, drawer router, toasts
    │   ├── IsometricCityCanvas.tsx    # Full-viewport interactive isometric SVG city & avatars
    │   ├── NationFeed.tsx             # Floating collapsible Nation Feed & quick-dock bar
    │   ├── FoundNationModal.tsx       # Modal form for founding new digital societies
    │   └── drawers/
    │       ├── PlazaDrawer.tsx        # Central Plaza: identity, leadership council, reset
    │       ├── LibraryDrawer.tsx      # Grand Library: constitution editor & governance rules
    │       ├── AmphitheaterDrawer.tsx # Civic Amphitheater: proposals & live elections
    │       ├── ObservatoryDrawer.tsx  # Treasury Observatory: KPIs, charts, minting, ledger
    │       ├── WorkshopDrawer.tsx     # Makers Workshop: projects, competitions & pledges
    │       ├── MarketDrawer.tsx       # Guild & Studio Row: citizen businesses & bookings
    │       └── LoungeDrawer.tsx       # Social Lounge: citizen directory, transfers & invites
    └── lib/
        ├── types.ts                   # Core TypeScript domain models & DISTRICTS metadata
        ├── seed.ts                    # Initial seed data for DevRepublic & Solaria Commons
        ├── repository.ts              # NationRepository interface, LocalNationRepository & helpers
        └── nation-context.tsx         # React Context provider & all civic state mutations
```

---

## Architecture & State Management

### Component Hierarchy

```mermaid
flowchart TD
    Page["src/app/page.tsx"] --> Provider["NationProvider (nation-context.tsx)"]
    Provider --> App["CivitasApp.tsx"]
    App --> Canvas["IsometricCityCanvas.tsx"]
    App --> Feed["NationFeed.tsx"]
    App --> Modal["FoundNationModal.tsx"]
    App --> Drawer["Active District Slide-Over Drawer"]
    Drawer --> Plaza["PlazaDrawer"]
    Drawer --> Library["LibraryDrawer"]
    Drawer --> Amphitheater["AmphitheaterDrawer"]
    Drawer --> Observatory["ObservatoryDrawer"]
    Drawer --> Workshop["WorkshopDrawer"]
    Drawer --> Market["MarketDrawer"]
    Drawer --> Lounge["LoungeDrawer"]
    Provider <--> Repo["nationRepository (repository.ts)"]
    Repo <--> Storage[("localStorage / Future Supabase")]
```

### Context API (`NationProvider` / `useNation`)

All client state and domain logic live in `src/lib/nation-context.tsx` and are consumed via the `useNation()` hook.

- **Hydration & Persistence Strategy:**
  1. Initial React state starts with `INITIAL_NATIONS` so server-side rendering and initial client paint match without hydration mismatches.
  2. On mount (`useEffect`), `nationRepository.loadNations()` loads any persisted societies from `localStorage` and sets `hydrated = true`.
  3. Subsequent state updates automatically persist back to `localStorage` via `nationRepository.saveNations(nations)`.
- **Exported State & Actions:**
  - **Read State:** `nations`, `activeNation`, `currentUser`, `toast`
  - **Nation Management:** `selectNation`, `createNation`, `resetDemoData`, `showToast`
  - **Citizenship & Invites:** `createInvite`, `admitCitizen`
  - **Constitution & Governance:** `addConstitutionArticle`, `updateConstitutionArticle`, `updateGovernanceRules`
  - **Democracy:** `createProposal`, `voteProposal`, `finalizeProposal`, `createElection`, `nominateCandidate`, `voteElection`, `closeElection`
  - **Economy & Commerce:** `issuePoints`, `transferPoints`, `createBusiness`, `purchaseService`
  - **Projects & Feed:** `createProject`, `pledgeToProject`, `joinProject`, `postActivity`, `toggleReaction`

### Persistence Layer (`NationRepository`)

`src/lib/repository.ts` defines a decoupled persistence contract:

```ts
export interface NationRepository {
  loadNations(): Nation[];
  saveNations(nations: Nation[]): void;
  resetToSeed(): Nation[];
}
```

- The default implementation, `LocalNationRepository`, reads and writes JSON under `localStorage` key `civitas_digital_nations_v1`, falls back safely during SSR or private-browsing quota errors, and uses `structuredClone(INITIAL_NATIONS)` to prevent accidental seed mutation.
- Helper utilities exported alongside the repository: `generateId(prefix)`, `nowTimeLabel()`, and `todayIsoDate()`.

---

## Data Model Reference

All domain types are defined in `src/lib/types.ts`:

- **`DistrictId`:** `"plaza" | "library" | "amphitheater" | "observatory" | "workshop" | "market" | "lounge"`
- **`GovernanceModel`:** `"republic" | "council" | "direct_democracy" | "meritocracy"`
- **`GovernanceRules`:** `model`, `quorumPercent`, `approvalThresholdPercent`, `electionCycleDays`, `proposalCooldownDays`, `pointIssuancePolicy`, `membershipPolicy`, `votingWeight`
- **`Nation`:** Root aggregate containing identity (`id`, `slug`, `name`, `motto`, `description`, `emblem`, `primaryColor`, `foundedAt`), population metrics (`totalCitizenCount`, `onlineCount`), economy fields (`currencyName`, `currencySymbol`, `treasuryPoints`, `totalIssuedPoints`, `nonRedeemableNotice`), `governance`, and collections for `constitution`, `leadership`, `citizens`, `proposals`, `elections`, `businesses`, `projects`, `transactions`, `activities`, and `invites`.
- **`Citizen`:** `id`, `name`, `handle`, `avatarColor`, `accentColor`, `role` (`Founder | Councilor | Treasurer | Builder | Citizen`), `title`, `points`, `reputation`, `joinedAt`, `district`, `statusMessage`, `isCurrentUser?`
- **`ConstitutionArticle`:** `id`, `number`, `title`, `body`, `ratifiedAt`, `amendedBy`, `version`
- **`LeadershipRole`:** `id`, `title`, `holderCitizenId`, `termEndsAt`, `powers[]`
- **`Proposal`:** `id`, `title`, `summary`, `category`, `authorId`, `createdAt`, `closesAt`, `status` (`active | passed | rejected | executed`), `votesFor`, `votesAgainst`, `votesAbstain`, `voters`, `requestedPoints?`
- **`Election` & `ElectionCandidate`:** `id`, `officeTitle`, `roleId`, `description`, `status` (`open | completed`), `startsAt`, `endsAt`, `candidates[]`, `winnerCitizenId?`
- **`Business`:** `id`, `name`, `tagline`, `category`, `ownerCitizenId`, `pricePoints`, `serviceUnit`, `totalOrders`, `revenuePoints`, `rating`, `district`
- **`CommunityProject`:** `id`, `title`, `description`, `type`, `leadCitizenId`, `goalPoints`, `fundedPoints`, `progressPercent`, `participants[]`, `status` (`recruiting | in_progress | completed`), `deadline`
- **`EconomyTransaction`:** `id`, `timestamp`, `type` (`mint_issuance | citizen_reward | service_purchase | project_pledge | transfer | competition_prize`), `fromLabel`, `toLabel`, `amount`, `memo`, `district`
- **`ActivityEvent`:** `id`, `timestamp`, `actorName`, `actorAvatarColor`, `district`, `actionText`, `detail`, `reactions` (`heart`, `fire`, `spark`), `userReacted[]`
- **`InviteRecord`:** `id`, `code`, `createdBy`, `createdAt`, `uses`, `maxUses`, `roleOnJoin` (`Citizen | Builder`)

---

## Database Schema & Supabase Migration

`supabase/schema.sql` provides a ready-to-run PostgreSQL schema mirroring the core domain entities with cascading foreign keys (`on delete cascade`):

| Table | Purpose | Key Columns |
| :--- | :--- | :--- |
| `nations` | Core society record & treasury totals | `id`, `slug` (unique), `name`, `motto`, `emblem`, `currency_name`, `currency_symbol`, `treasury_points`, `total_issued_points`, `governance_rules` (`jsonb`) |
| `citizens` | Nation members & balances | `id`, `nation_id`, `user_id`, `name`, `handle`, `role`, `title`, `points`, `reputation`, `district`, `status_message` |
| `constitution_articles` | Versioned charter articles | `id`, `nation_id`, `article_number`, `title`, `body`, `version`, `amended_by`, `ratified_at` |
| `proposals` | Legislative & grant proposals | `id`, `nation_id`, `author_citizen_id`, `title`, `summary`, `category`, `status`, `votes_for`, `votes_against`, `votes_abstain`, `requested_points`, `closes_at` |
| `elections` | Office elections & candidate ballots | `id`, `nation_id`, `office_title`, `description`, `status`, `candidates` (`jsonb`), `winner_citizen_id`, `starts_at`, `ends_at` |
| `businesses` | Citizen studios & services | `id`, `nation_id`, `owner_citizen_id`, `name`, `tagline`, `category`, `price_points`, `service_unit`, `total_orders`, `revenue_points`, `district` |
| `community_projects` | Competitions & public goods | `id`, `nation_id`, `lead_citizen_id`, `title`, `description`, `project_type`, `goal_points`, `funded_points`, `progress_percent`, `status`, `deadline` |
| `economy_transactions` | Public transparency ledger | `id`, `nation_id`, `tx_type`, `from_label`, `to_label`, `amount`, `memo`, `district`, `created_at` |
| `activity_events` | Nation Feed timeline & reactions | `id`, `nation_id`, `actor_name`, `district`, `action_text`, `detail`, `reactions` (`jsonb`), `created_at` |

### Connecting to Supabase

To transition from local browser storage to a live Supabase backend:

1. Create a Supabase project and execute `supabase/schema.sql` in the SQL Editor (or via Supabase CLI migrations).
2. Install `@supabase/supabase-js` and configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. Add Row Level Security (RLS) policies and Supabase Auth linking `auth.users(id)` to `citizens.user_id`.
4. Extend `NationRepository` (or introduce an async repository adapter in `src/lib/repository.ts`) backed by Supabase queries and Realtime subscriptions.
5. *(Optional for full UI parity)* Add tables/columns for `leadership_roles`, `invites`, per-voter proposal ballot records, and project participant joins.

---

## Design System & Styling

Defined in `src/app/globals.css` and `src/app/layout.tsx`:

- **Visual Theme:** Warm sandstone architectural map (`#f4ece0` / `#e7dbc7`) contrasted with dark ink typography (`#2c2825`), translucent cyan glassmorphic HUD overlays (`.hud-cyan-glass`, `.hud-cyan-pill`), and warm parchment slide-over drawers (`.civic-drawer-glass`).
- **Typography:**
  - Display headings: `Space Grotesk` (`.font-display`)
  - Body UI: `Plus Jakarta Sans` (`--font-sans`)
  - Numeric metrics, balances, dates & codes: `JetBrains Mono` with `tabular-nums` (`.font-mono-num`)
- **Custom CSS Animations:**
  - `.animate-pulse-glow` — Capitol beacon orb pulsing effect
  - `.animate-energy-flow` — Dashed light-flow along cyan city conduits
  - `.animate-float-gentle` — Floating holographic stage prism in the Amphitheater
  - `.iso-building` / `.iso-building-active` — Hover lift and cyan glow feedback on isometric structures

---

## Non-Redeemable Points Policy

All point systems inside Civitas (such as `DEV` DevCredits, `SOL` Solar Sparks, or any custom currency created when founding a nation) are **strictly non-redeemable community recognition and participation points**. They exist solely within their respective digital society for governance, peer services, competitions, and project patronage, carry **zero cash value**, and cannot be exchanged for fiat currency or cryptocurrency.

---

## Current Scope & Roadmap

Civitas currently runs as a self-contained client-side interactive prototype with full civic workflows:

- **Current Prototype Limitations:**
  - State persists per browser via `localStorage` (`civitas_digital_nations_v1`) rather than a shared multi-user database.
  - Authentication and role-based access enforcement are not yet wired; the active persona defaults to the citizen flagged `isCurrentUser` (e.g., `Tunde`).
  - Copying an invite pass generates a shareable URL (`/?nation=<slug>&invite=<code>`), while onboarding is tested locally through the **Admit Invited Citizen Now** form.
- **Suggested Next Steps for Production:**
  - Wire Supabase Auth, PostgreSQL persistence (`supabase/schema.sql`), and Realtime updates for live multiplayer activity feeds and citizen presence.
  - Enforce governance permissions (e.g., restricting treasury minting according to `pointIssuancePolicy` and applying `reputation_weighted` vote calculations).
  - Add URL query parameter handling on load so visiting `/?nation=<slug>&invite=<code>` opens a guided citizen join flow.
  - Add automated unit and end-to-end tests covering proposal tallying, election certification, and point accounting invariants.
