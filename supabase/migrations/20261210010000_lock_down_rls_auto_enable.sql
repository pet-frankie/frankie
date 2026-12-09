-- Security Advisor: rls_auto_enable() is SECURITY DEFINER and was callable through the API.
-- It's only meant to run from Supabase's event trigger, which doesn't need these grants.
do $$ begin
  if exists (select 1 from pg_proc where proname = 'rls_auto_enable' and pronamespace = 'public'::regnamespace) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
