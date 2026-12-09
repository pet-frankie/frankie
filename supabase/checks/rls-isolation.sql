-- Checks that one account can't see or change another account's data.
-- Run in the Supabase SQL editor. It only reads, and rolls back at the end.
begin;

-- Pretend to be a signed-in user who owns nothing.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}', true);

do $$
declare
  visible bigint;
  changed bigint;
begin
  select (select count(*) from platforms) + (select count(*) from services) + (select count(*) from clients)
       + (select count(*) from pets) + (select count(*) from bookings)
    into visible;

  with u as (update bookings set price = price returning 1) select count(*) into changed from u;

  if visible = 0 and changed = 0 then
    raise notice 'PASS: another account sees 0 rows and can change 0 rows.';
  else
    raise exception 'FAIL: another account can see % rows and change % rows.', visible, changed;
  end if;
end $$;

rollback;
