begin;
create schema if not exists operations;
revoke all on schema operations from public, anon, authenticated;

create table operations.roster(
 manager uuid references public.profiles, member uuid references public.profiles,
 primary key(manager,member)
);
create table operations.applications(
 applicant uuid primary key references auth.users, display_name text not null,
 requested text not null check(requested in ('scout','staff')), reason text not null,
 state text not null default 'pending', created_at timestamptz default now()
);
create table operations.audit(
 id uuid primary key default gen_random_uuid(), actor uuid references auth.users,
 action text not null, target uuid, rationale text, happened timestamptz default now()
);
create table operations.codes(
 code uuid primary key default gen_random_uuid(), scout uuid not null references public.profiles,
 issued timestamptz default now(), revoked timestamptz
);
create unique index one_active on operations.codes(scout) where revoked is null;
create table operations.touches(
 id uuid primary key default gen_random_uuid(), code uuid references operations.codes not null,
 touched timestamptz not null default now(), origin text not null default '/request-a-quote'
);
create table operations.suppression(email text primary key, recorded timestamptz default now());
create table operations.settings(
 singleton boolean primary key default true check(singleton),
 days integer not null default 30 check(days between 1 and 90)
);
insert into operations.settings default values;
alter table public.enquiries
 alter column consent_at drop not null,
 add column submitted_by uuid references public.profiles,
 add column scout uuid references public.profiles,
 add column source text not null default 'Website',
 add column contact text, add column social text, add column site text, add column book text, add column genre text,
 add column attribution text, add column window_days int, add column touch_id uuid references operations.touches,
 add column review text not null default 'clear' check(review in ('clear','pending','duplicate')),
 add column qualified_at timestamptz, add column quoted_at timestamptz;
create index lead_email on public.enquiries(lower(trim(email)));
create index lead_staff on public.enquiries(assigned_to,created_at);
create index lead_scout on public.enquiries(scout,created_at);
alter table public.enquiry_events add column action text default 'created',
 add column previous_owner uuid, add column next_owner uuid;
create index lead_history on public.enquiry_events(enquiry_id,created_at);
create table public.follow_up_tasks(
 id uuid primary key default gen_random_uuid(), enquiry_id uuid references public.enquiries not null,
 owner_id uuid references public.profiles not null, due_at timestamptz not null, task text not null,
 kind text not null check(kind in ('followup','consultation')), completed timestamptz, created_at timestamptz default now()
);
create index pending_work on public.follow_up_tasks(owner_id,due_at) where completed is null;
alter table public.follow_up_tasks enable row level security;
drop policy "staff read assigned enquiries" on public.enquiries;
drop policy "staff update assigned enquiries" on public.enquiries;
revoke all on public.enquiries,public.enquiry_events,public.follow_up_tasks from public,anon,authenticated;
grant select on public.enquiries,public.enquiry_events,public.follow_up_tasks to authenticated;

create function operations.active(person uuid, job text) returns boolean language sql stable set search_path='' as $$
 select exists(select from public.profiles p join public.role_memberships m on m.user_id=p.id
 where p.id=person and p.account_status='active' and m.status='approved' and m.role=job)
$$;
create function public.can_manage(person uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.has_role('administrator') or (public.has_role('project_manager') and exists(
 select from operations.roster where manager=auth.uid() and member=person))
$$;
create function public.can_work(person uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.can_manage(person) or (person is not null and person=auth.uid() and (public.has_role('staff') or public.has_role('project_manager')))
$$;
create policy assigned_work on public.enquiries for select to authenticated using(public.can_work(assigned_to));
create policy assigned_history on public.enquiry_events for select to authenticated using(exists(select from public.enquiries e where e.id=enquiry_id));
create policy assigned_tasks on public.follow_up_tasks for select to authenticated using(exists(select from public.enquiries e where e.id=enquiry_id));

create function public.record_touch(ref uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare token uuid;
begin
 insert into operations.touches(code) select code from operations.codes where code=ref and revoked is null and operations.active(scout,'scout') returning id into token;
 return token;
end $$;
revoke all on function public.record_touch(uuid) from public,anon,authenticated;
grant execute on function public.record_touch(uuid) to service_role;

create function operations.intake(payload jsonb,actor uuid) returns jsonb language plpgsql set search_path='' as $$
declare address text:=lower(trim(payload->>'email')); retry text; lead public.enquiries; owner uuid;
 days_limit int; origin uuid; model text; possible boolean; valid_code uuid;
begin
 if address is null or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or length(address)>240
 or length(payload::text)>16000 or length(trim(coalesce(payload->>'name',''))) not between 2 and 120
 or length(trim(coalesce(payload->>'brief',''))) not between 10 and 4000
 or length(trim(coalesce(payload->>'service',''))) not between 2 and 120
 or length(trim(coalesce(payload->>'stage',''))) not between 2 and 80
 or length(coalesce(payload->>'idempotencyKey','')) not between 12 and 120 then raise exception 'invalid intake'; end if;
 retry:=coalesce(actor::text,'web')||':'||(payload->>'idempotencyKey');
 perform pg_advisory_xact_lock(hashtext(address));
 select * into lead from public.enquiries where idempotency_key=retry;
 if found then
  if lead.email<>address then raise exception 'invalid retry'; end if;
  return jsonb_build_object('reference',lead.reference,'duplicate',true);
 end if;
 if (select count(*) from public.enquiries where lower(trim(email))=address and submitted_by is not distinct from actor and created_at>now()-interval '1 hour')>=5 then raise exception 'limit'; end if;
 select days into days_limit from operations.settings;
 if actor is not null then
  if not operations.active(actor,'scout') or length(trim(coalesce(payload->>'source','')))<5 or length(trim(coalesce(payload->>'book','')))<1 then raise exception 'invalid source'; end if;
  owner:=actor; model:='manual-v1';
 else
  select c.scout,t.id into owner,origin from operations.touches t join operations.codes c using(code)
  where t.id in (select value::uuid from jsonb_array_elements_text(coalesce(payload->'touches','[]')) as a(value))
  and t.touched>now()-make_interval(days=>days_limit) and c.revoked is null and operations.active(c.scout,'scout')
  order by t.touched,t.id limit 1 for share of c;
  if found then model:='first-eligible-v1';
  elsif nullif(payload->>'ref','') is not null then
   valid_code:=(payload->>'ref')::uuid;
   select scout into owner from operations.codes where code=valid_code and revoked is null and operations.active(scout,'scout') for share;
   if found then model:='explicit-v1'; end if;
  end if;
 end if;
 select exists(select from public.enquiries where lower(trim(email))=address) into possible;
 insert into public.enquiries(reference,name,email,service_slug,author_stage,brief,consent_at,idempotency_key,submitted_by,scout,source,contact,social,site,book,genre,attribution,window_days,touch_id,review)
 values('TSH-'||gen_random_uuid(),payload->>'name',address,payload->>'service',payload->>'stage',payload->>'brief',
 case when actor is null then now() end,retry,actor,owner,case when actor is null then 'Website' else payload->>'source' end,
 payload->>'contact',payload->>'social',payload->>'site',payload->>'book',payload->>'genre',model,days_limit,origin,
 case when possible then 'pending' else 'clear' end) returning * into lead;
 insert into public.enquiry_events(enquiry_id,actor_id,new_status) values(lead.id,actor,'new');
 insert into public.notification_outbox(idempotency_key,enquiry_id,kind) values('staff:'||lead.id,lead.id,'staff_intake');
 if actor is null and not exists(select from operations.suppression where email=address) then
  insert into public.notification_outbox(idempotency_key,enquiry_id,kind) values('ack:'||lead.id,lead.id,'enquiry_ack');
 end if;
 return jsonb_build_object('reference',lead.reference,'duplicate',false);
end $$;
create function public.receive_enquiry(payload jsonb) returns jsonb language sql security definer set search_path='' as $$select operations.intake(payload,null)$$;
revoke all on function public.receive_enquiry(jsonb) from public,anon,authenticated;
grant execute on function public.receive_enquiry(jsonb) to service_role;
create function public.scout_lead(payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not public.has_role('scout') then raise exception 'denied'; end if;
 return operations.intake(payload,auth.uid());
end $$;
revoke all on function public.scout_lead(jsonb) from public,anon;
grant execute on function public.scout_lead(jsonb) to authenticated;
commit;
