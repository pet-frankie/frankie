-- Frankie: platforms and their service rates, clients and pets, bookings.
-- The app reads and writes through server actions with the service key,
-- so RLS is on with no policies: the public anon key can't touch these tables.

create table if not exists platforms (
  id text primary key,
  name text not null,
  fee numeric not null default 0,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  platform_id text not null references platforms (id) on delete cascade,
  slug text not null,
  name text not null,
  unit text not null,
  price numeric not null default 0,
  sort integer not null default 0
);
create index if not exists services_platform_idx on services (platform_id);

create table if not exists clients (
  id text primary key,
  name text not null,
  platforms text[] not null default '{}',
  since text,
  phone text,
  email text,
  address text,
  -- Totals from before the bookings stored here.
  past_net numeric not null default 0,
  past_bookings integer not null default 0,
  past_last date,
  past_last_service text,
  created_at timestamptz not null default now()
);

create table if not exists pets (
  id uuid primary key default gen_random_uuid(),
  client_id text not null references clients (id) on delete cascade,
  name text not null,
  kind text not null default 'Pet',
  meta text,
  notes text,
  sort integer not null default 0
);
create index if not exists pets_client_idx on pets (client_id);

create table if not exists bookings (
  id text primary key,
  start_date date not null,
  end_date date,
  client text not null,
  pet text not null default '',
  platform text not null,
  service text not null,
  price numeric not null default 0,
  fee_pct numeric not null default 0,
  start_time text,
  end_time text,
  created_at timestamptz not null default now()
);
create index if not exists bookings_start_idx on bookings (start_date desc);
create index if not exists bookings_client_idx on bookings (client);

alter table platforms enable row level security;
alter table services enable row level security;
alter table clients enable row level security;
alter table pets enable row level security;
alter table bookings enable row level security;
