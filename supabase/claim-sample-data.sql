-- Gives the existing sample data (rows with no owner yet) to the first account that signed in.
-- Run once in the Supabase SQL editor after you've signed in to Frankie.
do $$
declare owner uuid := (select id from auth.users order by created_at limit 1);
begin
  if owner is null then
    raise exception 'Sign in to Frankie once before running this.';
  end if;
  update platforms set user_id = owner where user_id is null;
  update services set user_id = owner where user_id is null;
  update clients set user_id = owner where user_id is null;
  update pets set user_id = owner where user_id is null;
  update bookings set user_id = owner where user_id is null;
end $$;
