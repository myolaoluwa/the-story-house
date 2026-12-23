begin;
-- A public receipt route uses the server credential to look up a UUID and
-- its review status. New projects do not automatically grant table access.
revoke select on public.submissions from service_role;
grant select (id, state) on public.submissions to service_role;

-- The preparation contract relies on explicit access and existing RLS.
revoke all on public.profiles, public.role_memberships from anon, authenticated;
grant select on public.profiles, public.role_memberships to authenticated;
revoke all on function public.has_role(text) from public, anon;
grant execute on function public.has_role(text) to authenticated, service_role;
commit;
