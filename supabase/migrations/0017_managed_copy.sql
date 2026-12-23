begin;
create table public.copy_revisions (
 id uuid primary key default gen_random_uuid(),
 page_key text not null check(length(page_key)<=100 and page_key ~ '^[a-z][a-z0-9-]*(/[a-z][a-z0-9-]*)?$'),
 version integer not null check(version>0),
 title text not null check(length(trim(title)) between 3 and 120),
 intro text not null check(length(trim(intro)) between 12 and 350),
 body text not null default '' check(length(body)<=18000),
 state text not null default 'draft' check(state in ('draft','review','approved','released','withdrawn','superseded')),
 created_by uuid not null references public.profiles,
 created_at timestamptz not null default now(),
 release_at timestamptz,
 unique(page_key,version)
);
create table public.copy_events (
 id bigint generated always as identity primary key,
 revision_id uuid not null references public.copy_revisions,
 actor uuid not null references public.profiles,
 action text not null,
 recorded_at timestamptz not null default now()
);
alter table public.copy_revisions enable row level security;
alter table public.copy_events enable row level security;
revoke all on public.copy_revisions,public.copy_events from public,anon,authenticated;
grant select on public.copy_revisions,public.copy_events to authenticated;
create policy copy_editor_read on public.copy_revisions for select to authenticated
 using(public.has_role('administrator') or public.has_role('content_editor'));
create policy copy_event_read on public.copy_events for select to authenticated
 using(public.has_role('administrator') or public.has_role('content_editor'));

create view public.published_copy with (security_barrier=true) as
select distinct on (page_key) page_key,title,intro,body
from public.copy_revisions
where state='released' and release_at<=now()
order by page_key,version desc;
revoke all on public.published_copy from public,anon,authenticated;
grant select on public.published_copy to anon,authenticated;

create function public.edit_public_copy(
 target text, expected integer, operation text, content jsonb default '{}',
 release_time timestamptz default null
) returns uuid
language plpgsql security definer set search_path='' as $$
declare
 admin boolean:=public.has_role('administrator');
 current_revision public.copy_revisions;
 changed uuid;
begin
 if not (admin or public.has_role('content_editor')) then raise exception 'denied'; end if;
 if target is null or length(target)>100 or target !~ '^[a-z][a-z0-9-]*(/[a-z][a-z0-9-]*)?$'
 then raise exception 'invalid page'; end if;
 perform pg_advisory_xact_lock(hashtext('managed-copy:'||target));
 select * into current_revision from public.copy_revisions where page_key=target order by version desc limit 1;
 if expected is distinct from coalesce(current_revision.version,0) then raise exception 'version changed'; end if;
 if operation='save' and coalesce(current_revision.state,'draft') in ('draft','released','withdrawn') then
  if current_revision.state='draft' then
   update public.copy_revisions set state='superseded' where id=current_revision.id;
  end if;
  insert into public.copy_revisions(page_key,version,title,intro,body,created_by)
  values(target,coalesce(current_revision.version,0)+1,trim(content->>'title'),trim(content->>'intro'),coalesce(trim(content->>'body'),''),auth.uid())
  returning id into changed;
 elsif operation='review' and current_revision.state='draft' then
  update public.copy_revisions set state='review' where id=current_revision.id returning id into changed;
 elsif operation='revise' and current_revision.state in ('review','approved') and (admin or current_revision.state='review') then
  update public.copy_revisions set state='draft' where id=current_revision.id returning id into changed;
 elsif admin and operation='approve' and current_revision.state='review' then
  if target like 'policy/%' and length(current_revision.body)<80 then raise exception 'policy text required'; end if;
  update public.copy_revisions set state='approved' where id=current_revision.id returning id into changed;
 elsif admin and operation='publish' and current_revision.state='approved' then
  if release_time is not null and not isfinite(release_time) then raise exception 'invalid release'; end if;
  update public.copy_revisions set state='withdrawn'
   where page_key=target and state='released' and release_at>now();
  update public.copy_revisions set state='released',release_at=coalesce(release_time,now())
   where id=current_revision.id returning id into changed;
 elsif admin and operation='withdraw' then
  update public.copy_revisions set state='withdrawn' where page_key=target and state='released';
  if found then changed:=current_revision.id; end if;
 end if;
 if changed is null then raise exception 'invalid transition'; end if;
 insert into public.copy_events(revision_id,actor,action) values(changed,auth.uid(),operation);
 return changed;
end $$;
revoke all on function public.edit_public_copy(text,integer,text,jsonb,timestamptz) from public,anon;
grant execute on function public.edit_public_copy(text,integer,text,jsonb,timestamptz) to authenticated;
commit;
