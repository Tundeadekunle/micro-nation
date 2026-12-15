-- Civitas: Digital Societies & Miniature Civilizations
-- Ready-to-run Supabase / PostgreSQL schema mirroring src/lib/types.ts

create table if not exists nations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  motto text not null,
  description text not null,
  emblem text not null,
  primary_color text not null default '#06b6d4',
  currency_name text not null,
  currency_symbol text not null,
  treasury_points bigint not null default 50000,
  total_issued_points bigint not null default 50000,
  governance_rules jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists citizens (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  user_id uuid,
  name text not null,
  handle text not null,
  role text not null default 'Citizen',
  title text not null default 'Citizen',
  points bigint not null default 500,
  reputation integer not null default 50,
  district text not null default 'plaza',
  status_message text default '',
  joined_at timestamptz not null default now()
);

create table if not exists constitution_articles (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  article_number text not null,
  title text not null,
  body text not null,
  version integer not null default 1,
  amended_by text not null,
  ratified_at timestamptz not null default now()
);

create table if not exists proposals (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  author_citizen_id uuid references citizens(id),
  title text not null,
  summary text not null,
  category text not null,
  status text not null default 'active',
  votes_for integer not null default 0,
  votes_against integer not null default 0,
  votes_abstain integer not null default 0,
  requested_points bigint,
  closes_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists elections (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  office_title text not null,
  description text not null,
  status text not null default 'open',
  candidates jsonb not null default '[]'::jsonb,
  winner_citizen_id uuid references citizens(id),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null
);

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  owner_citizen_id uuid references citizens(id),
  name text not null,
  tagline text not null,
  category text not null,
  price_points bigint not null,
  service_unit text not null,
  total_orders integer not null default 0,
  revenue_points bigint not null default 0,
  district text not null default 'market'
);

create table if not exists community_projects (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  lead_citizen_id uuid references citizens(id),
  title text not null,
  description text not null,
  project_type text not null,
  goal_points bigint not null,
  funded_points bigint not null default 0,
  progress_percent integer not null default 0,
  status text not null default 'recruiting',
  deadline date not null
);

create table if not exists economy_transactions (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  tx_type text not null,
  from_label text not null,
  to_label text not null,
  amount bigint not null,
  memo text not null,
  district text not null,
  created_at timestamptz not null default now()
);

create table if not exists activity_events (
  id uuid primary key default gen_random_uuid(),
  nation_id uuid not null references nations(id) on delete cascade,
  actor_name text not null,
  district text not null,
  action_text text not null,
  detail text not null,
  reactions jsonb not null default '{"heart":0,"fire":0,"spark":0}'::jsonb,
  created_at timestamptz not null default now()
);
