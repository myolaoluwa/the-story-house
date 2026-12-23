begin;
alter table public.services enable row level security;
alter table public.service_categories enable row level security;
alter table public.enquiry_events enable row level security;
drop policy "anonymous can create enquiries" on public.enquiries;
drop policy "owners insert private media" on public.media_assets;
drop policy "owners read own media" on public.media_assets;
create or replace function public.has_role(required_role text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.role_memberships r join public.profiles p on p.id=r.user_id
 where r.user_id=auth.uid() and r.role=required_role and r.status='approved' and p.account_status='active')
$$;

create table public.submissions(
 id uuid primary key default gen_random_uuid(), retry uuid unique not null,
 kind text not null check(kind in ('authors','books','testimonials')),
 email text not null, title text not null, body text not null, context text not null,
 permission boolean not null, confirmed_at timestamptz not null default now(),
 state text not null default 'submitted' check(state in ('submitted','under_review','changes_requested','approved','rejected','archived'))
);
create index submissions_limit on public.submissions(email,confirmed_at);
alter table public.notification_outbox add column submission_id uuid references public.submissions;
create function public.apply_feature(payload jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare ref uuid; address text:=lower(payload->>'email');
begin
 perform pg_advisory_xact_lock(hashtext(address));
 select id into ref from public.submissions where retry=(payload->>'retry')::uuid and email=address;
 if found then return ref; end if;
 if (select count(*) from public.submissions where email=address and confirmed_at>now()-interval '1 hour')>=4 then raise exception 'limit'; end if;
 insert into public.submissions(retry,kind,email,title,body,context,permission)
 values((payload->>'retry')::uuid,payload->>'kind',address,payload->>'title',payload->>'body',payload->>'context',(payload->>'permission')::boolean) returning id into ref;
 insert into public.notification_outbox(idempotency_key,submission_id,kind)
 select ref::text||k,ref,k from unnest(array['application_received','review_needed']) k;
 return ref;
end $$;
revoke all on function public.apply_feature(jsonb) from public,anon,authenticated;
grant execute on function public.apply_feature(jsonb) to service_role;

create table public.entries(
 id uuid primary key default gen_random_uuid(), submission_id uuid unique references public.submissions,
 kind text not null check(kind in ('authors','books','testimonials','blog')),
 slug text not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug <> 'submit'),
 title text not null check(length(trim(title)) between 2 and 150),
 body text not null check(length(trim(body)) between 20 and 30000),
 byline text not null, genre text not null default '', format text not null default '', category text not null default '',
 link text check(link ~ '^https://[a-zA-Z0-9.-]+[.][a-zA-Z]+(/[^[:space:]]*)?$'),
 published_on date, author_id uuid references public.entries,
 status public.content_status not null default 'draft', evidence text, rights_until timestamptz, revoked boolean not null default false,
 starts timestamptz not null default now(), slot text check(slot in ('featured','recommended','monthly','bestseller','success')),
 ends timestamptz, claim_source text,
 search tsvector generated always as (to_tsvector('simple',title||' '||body||' '||byline||' '||genre||' '||category)) stored,
 unique(kind,slug),
 check(kind='blog' or submission_id is not null),
 check(slot is null or ends>starts and ends is not null),
 check(slot is distinct from 'bestseller' or (kind='books' and coalesce(claim_source,'') ~ '^https://[^ ]+[.][^ ]+')),
 check(status not in ('approved','published') or (length(trim(coalesce(evidence,'')))>=10 and length(trim(byline))>0 and (kind<>'blog' or published_on is not null)))
);
create index discovery_text on public.entries using gin(search);
create table public.editorial_history(id uuid primary key default gen_random_uuid(),actor uuid references public.profiles, resource uuid not null, entity text not null, snapshot jsonb not null, recorded timestamptz default now());
alter table public.submissions enable row level security;
alter table public.entries enable row level security;
alter table public.editorial_history enable row level security;
revoke all on public.submissions,public.entries,public.editorial_history from public,anon,authenticated;
grant select,update(state) on public.submissions to authenticated;
grant select,insert,update on public.entries to authenticated;
grant select on public.editorial_history to authenticated;
create policy intake_review on public.submissions for all to authenticated using(public.has_role('administrator'));
create policy history_read on public.editorial_history for select to authenticated using(public.has_role('administrator'));
create policy editorial on public.entries for all to authenticated using(public.has_role('administrator') or public.has_role('content_editor') and status in ('draft','review'))
 with check(public.has_role('administrator') or public.has_role('content_editor') and status in ('draft','review'));
create function public.editorial_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='submissions' then
  if not (old.state in ('submitted','changes_requested') and new.state='under_review' or old.state='under_review' and new.state in ('approved','rejected','changes_requested') or new.state='archived') then raise exception 'invalid decision'; end if;
  insert into public.notification_outbox(idempotency_key,submission_id,kind) values(gen_random_uuid()::text,new.id,'review_status');
 else
  if tg_op='INSERT' then
   if new.status<>'draft' then raise exception 'draft required'; end if;
  else
   if (new.id,new.kind,new.slug,new.submission_id) is distinct from (old.id,old.kind,old.slug,old.submission_id) or old.revoked then raise exception 'immutable'; end if;
   if new.status<>old.status and not ((old.status,new.status) in (('draft','review'),('review','approved'),('approved','published'),('review','draft')) or new.status='archived') then raise exception 'invalid transition'; end if;
   if (old.status in ('review','approved','published') or new.status<>'draft') and (to_jsonb(old)-array['status','search','revoked'])<>(to_jsonb(new)-array['status','search','revoked']) then raise exception 'return to draft'; end if;
  end if;
  if new.submission_id is not null and not new.revoked and not exists(select from public.submissions s where s.id=new.submission_id and s.kind=new.kind and s.permission and s.state='approved') then raise exception 'permission required'; end if;
  if new.author_id is not null and (new.kind<>'books' or not exists(select from public.entries a where a.id=new.author_id and a.kind='authors')) then raise exception 'invalid author'; end if;
 end if;
 insert into public.editorial_history(actor,resource,entity,snapshot) values(auth.uid(),new.id,tg_table_name,case when tg_table_name='submissions' then jsonb_build_object('state',to_jsonb(new)->'state') else to_jsonb(new)-'search' end);
 return new;
end $$;
create trigger submission_history before update on public.submissions for each row execute function public.editorial_guard();
create trigger entry_history before insert or update on public.entries for each row execute function public.editorial_guard();
commit;
