-- Bookings point at a client record instead of storing the client's name.
-- Safe to run more than once: it only touches bookings that aren't linked yet.

alter table bookings add column if not exists client_id text references clients (id) on delete restrict;
create index if not exists bookings_client_id_idx on bookings (client_id);

-- Bookings now store the link; the old name column stays for history but is no longer required.
alter table bookings alter column client drop not null;

-- Names on bookings with no matching client record become new clients (one per name, per owner).
insert into clients (id, user_id, name, platforms, since)
select 'client-' || gen_random_uuid(), b.user_id, min(b.client), array[min(b.platform)], to_char(now(), 'Mon YYYY')
from bookings b
where b.client_id is null
  and b.client is not null
  and not exists (
    select 1 from clients c where lower(c.name) = lower(b.client) and c.user_id is not distinct from b.user_id
  )
group by b.user_id, lower(b.client);

-- Link every unlinked booking to its owner's client with the same name.
update bookings b
set client_id = c.id
from clients c
where b.client_id is null
  and lower(c.name) = lower(b.client)
  and c.user_id is not distinct from b.user_id;
