-- Each signed-in sitter owns their rows. The app talks to Supabase with the
-- signed-in user's session, and these RLS policies limit every query to their own data.

alter table platforms add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();
alter table services add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();
alter table clients add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();
alter table pets add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();
alter table bookings add column if not exists user_id uuid references auth.users (id) on delete cascade default auth.uid();

-- Platform ids like "rover" repeat across users, so they're unique per user instead of globally.
alter table services drop constraint if exists services_platform_id_fkey;
alter table platforms drop constraint if exists platforms_pkey;
alter table platforms add column if not exists key uuid not null default gen_random_uuid();
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'platforms_key_pkey') then
    alter table platforms add constraint platforms_key_pkey primary key (key);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'platforms_user_id_id_key') then
    alter table platforms add constraint platforms_user_id_id_key unique (user_id, id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'services_platform_fk') then
    alter table services add constraint services_platform_fk foreign key (user_id, platform_id)
      references platforms (user_id, id) on delete cascade on update cascade;
  end if;
end $$;

create index if not exists platforms_user_idx on platforms (user_id);
create index if not exists services_user_idx on services (user_id);
create index if not exists clients_user_idx on clients (user_id);
create index if not exists pets_user_idx on pets (user_id);
create index if not exists bookings_user_idx on bookings (user_id);

do $$
declare t text;
begin
  foreach t in array array['platforms', 'services', 'clients', 'pets', 'bookings'] loop
    execute format('drop policy if exists "own rows" on %I', t);
    execute format(
      'create policy "own rows" on %I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      t
    );
  end loop;
end $$;
