-- Landing page waitlist. Visitors can add their email; nobody can read the list through the API.
-- Read it in the Supabase dashboard (Table editor -> waitlist).

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  care_type text check (care_type is null or char_length(care_type) <= 40),
  source text check (source is null or char_length(source) <= 40),
  created_at timestamptz not null default now()
);
create unique index if not exists waitlist_email_key on waitlist (lower(email));

alter table waitlist enable row level security;
drop policy if exists "anyone can join" on waitlist;
create policy "anyone can join" on waitlist for insert to anon, authenticated with check (true);
-- No select, update or delete policies: the list is private.
