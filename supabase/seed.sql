-- Sample data. Only loads into empty tables.
begin;
do $$ begin if not exists (select 1 from platforms) then
insert into platforms (id, name, fee, sort) values
  ('rover', 'Rover', 20, 0),
  ('wag', 'Wag', 40, 1),
  ('private', 'Private', 0, 2);
end if; end $$;
do $$ begin if not exists (select 1 from services) then
insert into services (platform_id, slug, name, unit, price, sort) values
  ('rover', 'boarding', 'Boarding', 'per night', 60, 0),
  ('rover', 'house-sitting', 'House sitting', 'per night', 70, 1),
  ('rover', 'drop-in-visit', 'Drop-in visit', 'per visit', 25, 2),
  ('rover', 'dog-walking', 'Dog walking', 'per 30 min', 22, 3),
  ('rover', 'doggy-day-care', 'Doggy day care', 'per day', 40, 4),
  ('wag', 'dog-walking', 'Dog walking', 'per walk', 30, 0),
  ('wag', 'drop-in-visit', 'Drop-in visit', 'per visit', 25, 1),
  ('private', 'drop-in-visit', 'Drop-in visit', 'per visit', 45, 0),
  ('private', 'boarding', 'Boarding', 'per night', 45, 1);
end if; end $$;
do $$ begin if not exists (select 1 from clients) then
insert into clients (id, name, platforms, since, phone, email, address, past_net, past_bookings, past_last, past_last_service) values
  ('priya-shah', 'Priya Shah', array['private']::text[], 'Jan 2025', '(415) 555-0118', 'priya.shah@email.com', null, 2545, 21, null, null),
  ('jordan-lee', 'Jordan Lee', array['rover']::text[], 'Mar 2025', '(415) 555-0142', 'jordan.lee@email.com', '2140 Larkin St, San Francisco', 2054, 15, null, null),
  ('elena-park', 'Elena Park', array['rover']::text[], 'Jun 2025', null, null, null, 1692, 13, null, null),
  ('tom-nguyen', 'Tom Nguyen', array['rover', 'private']::text[], 'Aug 2025', null, null, null, 1160, 7, null, null),
  ('sam-whitaker', 'Sam Whitaker', array['wag']::text[], 'Feb 2025', null, null, null, 1084, 29, null, null),
  ('hannah-cole', 'Hannah Cole', array['rover']::text[], 'Sep 2025', null, null, null, 876, 10, null, null),
  ('marcus-bell', 'Marcus Bell', array['wag']::text[], 'Apr 2025', null, null, null, 710, 20, null, null),
  ('ava-moreno', 'Ava Moreno', array['wag']::text[], 'Oct 2025', null, null, null, 525, 5, null, null),
  ('leah-kim', 'Leah Kim', array['rover']::text[], 'Nov 2025', null, null, null, 462.4, 4, null, null),
  ('jorge-ramirez', 'Jorge Ramirez', array['private']::text[], 'Jul 2026', null, null, null, 180, 4, '2026-10-03', 'Drop-in visit');
end if; end $$;
do $$ begin if not exists (select 1 from pets) then
insert into pets (client_id, name, kind, meta, notes, sort) values
  ('priya-shah', 'Mochi', 'Cat', 'Domestic shorthair ' || chr(183) || ' 6 yrs', null, 0),
  ('jordan-lee', 'Biscuit', 'Dog', 'Golden Retriever ' || chr(183) || ' 4 yrs ' || chr(183) || ' 70 lb', 'Allergic to chicken. Two walks a day, loves the park on Larkin.', 0),
  ('elena-park', 'Pepper & Salt', 'Dogs', 'Two schnauzers ' || chr(183) || ' 3 and 5 yrs', null, 0),
  ('tom-nguyen', 'Kiwi', 'Bird', 'Cockatiel ' || chr(183) || ' 2 yrs', null, 0),
  ('sam-whitaker', 'Duke', 'Dog', 'Boxer ' || chr(183) || ' 7 yrs', null, 0),
  ('hannah-cole', 'Otis', 'Dog', 'Beagle ' || chr(183) || ' 5 yrs', null, 0),
  ('marcus-bell', 'Luna', 'Dog', 'Husky mix ' || chr(183) || ' 3 yrs', null, 0),
  ('ava-moreno', 'Clover', 'Rabbit', 'Holland Lop ' || chr(183) || ' 1 yr', null, 0),
  ('leah-kim', 'Nala', 'Dog', 'Shiba Inu ' || chr(183) || ' 2 yrs', null, 0),
  ('jorge-ramirez', 'Pickles', 'Cat', null, null, 0);
end if; end $$;
do $$ begin if not exists (select 1 from bookings) then
insert into bookings (id, start_date, end_date, client_id, client, pet, platform, service, price, fee_pct, start_time, end_time) values
  ('seed-1', '2026-12-02', '2026-12-05', 'jordan-lee', 'Jordan Lee', 'Biscuit ' || chr(183) || ' Dog', 'rover', 'Boarding', 240, 20, null, null),
  ('seed-2', '2026-12-04', null, 'priya-shah', 'Priya Shah', 'Mochi ' || chr(183) || ' Cat', 'private', 'Drop-in visit', 45, 0, null, null),
  ('seed-3', '2026-12-06', null, 'sam-whitaker', 'Sam Whitaker', 'Duke ' || chr(183) || ' Dog', 'wag', 'Dog walking', 30, 40, null, null),
  ('seed-4', '2026-12-07', '2026-12-09', 'elena-park', 'Elena Park', 'Pepper & Salt', 'rover', 'Boarding', 180, 20, null, null),
  ('seed-5', '2026-12-10', null, 'marcus-bell', 'Marcus Bell', 'Luna ' || chr(183) || ' Dog', 'wag', 'Drop-in visit', 25, 40, null, null),
  ('seed-6', '2026-12-12', '2026-12-14', 'priya-shah', 'Priya Shah', 'Mochi ' || chr(183) || ' Cat', 'private', 'Boarding', 135, 0, null, null),
  ('seed-7', '2026-12-15', null, 'hannah-cole', 'Hannah Cole', 'Otis ' || chr(183) || ' Dog', 'rover', 'House sitting', 35, 20, null, null),
  ('seed-8', '2026-12-18', '2026-12-22', 'tom-nguyen', 'Tom Nguyen', 'Kiwi ' || chr(183) || ' Bird', 'rover', 'House sitting', 200, 20, null, null),
  ('seed-9', '2026-11-28', null, 'tom-nguyen', 'Tom Nguyen', 'Kiwi ' || chr(183) || ' Bird', 'rover', 'Drop-in visit', 25, 20, null, null),
  ('seed-10', '2026-11-25', null, 'hannah-cole', 'Hannah Cole', 'Otis ' || chr(183) || ' Dog', 'rover', 'House sitting', 70, 20, null, null),
  ('seed-11', '2026-11-22', '2026-11-24', 'priya-shah', 'Priya Shah', 'Mochi ' || chr(183) || ' Cat', 'private', 'Boarding', 135, 0, null, null),
  ('seed-12', '2026-11-20', null, 'sam-whitaker', 'Sam Whitaker', 'Duke ' || chr(183) || ' Dog', 'wag', 'Dog walking', 30, 40, null, null),
  ('seed-13', '2026-11-18', null, 'marcus-bell', 'Marcus Bell', 'Luna ' || chr(183) || ' Dog', 'wag', 'Drop-in visit', 25, 40, null, null),
  ('seed-14', '2026-11-07', '2026-11-09', 'elena-park', 'Elena Park', 'Pepper & Salt', 'rover', 'Boarding', 180, 20, null, null),
  ('seed-15', '2026-11-14', '2026-11-16', 'jordan-lee', 'Jordan Lee', 'Biscuit ' || chr(183) || ' Dog', 'rover', 'Boarding', 180, 20, null, null),
  ('seed-16', '2026-11-21', null, 'ava-moreno', 'Ava Moreno', 'Clover ' || chr(183) || ' Rabbit', 'wag', 'Drop-in visit', 25, 40, null, null),
  ('seed-17', '2026-11-15', null, 'leah-kim', 'Leah Kim', 'Nala ' || chr(183) || ' Dog', 'rover', 'Dog walking', 22, 20, null, null),
  ('seed-18', '2026-10-30', null, 'jordan-lee', 'Jordan Lee', 'Biscuit ' || chr(183) || ' Dog', 'rover', 'Drop-in visit', 25, 20, null, null);
end if; end $$;
commit;
