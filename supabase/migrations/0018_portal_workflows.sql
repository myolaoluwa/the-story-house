begin;

-- Quote lines inherit the visibility of their parent quote. Staff without
-- quotation access still cannot use this policy to read draft pricing.
alter policy item_scope on public.quote_items using(
 exists(select from public.quotes q where q.id=quote_items.quote_id)
 or exists(select from public.projects p where p.quote_id=quote_items.quote_id and public.project_role(p.id) is not null)
);

alter table public.correspondence add column request_key uuid;
create unique index correspondence_request_key
 on public.correspondence(sender,request_key) where request_key is not null;
create index project_support_queue on public.correspondence(project_id,created_at desc)
 where kind in ('support','scope');

create function public.submit_support(project uuid, request uuid, message text) returns uuid
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); previous public.correspondence; result uuid;
begin
 if request is null or coalesce(length(trim(message)),0) not between 1 and 4000 then raise exception 'invalid request'; end if;
 -- Check current access under the project lock, including on duplicate retries.
 perform 1 from public.projects where id=project and client_id=actor and not client_revoked for update;
 if not found or public.project_role(project) is distinct from 'client' then raise exception 'denied'; end if;
 perform pg_advisory_xact_lock(hashtext(actor::text||':'||request::text));
 select * into previous from public.correspondence where sender=actor and request_key=request;
 if found then
  if (previous.project_id,previous.body) is distinct from (project,trim(message)) then raise exception 'changed request'; end if;
  return previous.id;
 end if;
 result:=public.delivery_action(project,'support',jsonb_build_object('body',message));
 update public.correspondence set request_key=request where id=result;
 return result;
end $$;
revoke all on function public.submit_support(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.submit_support(uuid,uuid,text) to authenticated;

alter table public.projects add column target_date date check(isfinite(target_date));
create function public.set_project_target(project uuid, target date) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.projects where id=project for update;
 if coalesce(public.project_role(project),'') not in ('admin','manager') then raise exception 'denied'; end if;
 if target is not null and not isfinite(target) then raise exception 'invalid date'; end if;
 update public.projects set target_date=target where id=project and target_date is distinct from target;
 if found then
  insert into operations.audit(actor,action,target,rationale)
  values(auth.uid(),'project_target',project,coalesce(target::text,'cleared'));
 end if;
end $$;
revoke all on function public.set_project_target(uuid,date) from public,anon,authenticated;
grant execute on function public.set_project_target(uuid,date) to authenticated;

create table public.portal_preferences(
 user_id uuid primary key references public.profiles,
 display_name text not null default '' check(length(trim(display_name))<=100),
 timezone text not null default 'UTC' check(length(timezone)<=80)
);
alter table public.portal_preferences enable row level security;
revoke all on public.portal_preferences from public,anon,authenticated;
grant select on public.portal_preferences to authenticated;
create policy own_portal_preferences on public.portal_preferences for select to authenticated
 using(user_id=auth.uid() and public.has_role('client'));
create function public.save_portal_preferences(preferred_name text, time_zone text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.has_role('client') then raise exception 'denied'; end if;
 if not exists(select from pg_timezone_names where name=time_zone) then raise exception 'invalid time zone'; end if;
 insert into public.portal_preferences(user_id,display_name,timezone)
 values(auth.uid(),trim(preferred_name),time_zone)
 on conflict(user_id) do update set display_name=excluded.display_name,timezone=excluded.timezone;
end $$;
revoke all on function public.save_portal_preferences(text,text) from public,anon,authenticated;
grant execute on function public.save_portal_preferences(text,text) to authenticated;
commit;
