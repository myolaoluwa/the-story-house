begin;
create table public.quotes(
 id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries,
 version int not null, title text not null, scope text not null, terms text not null, schedule text not null,
 revisions int not null check(revisions between 0 and 100), currency text not null check(currency ~ '^[A-Z]{3}$'),
 precision_digits int not null check(precision_digits between 0 and 3),
 expires_at timestamptz not null, created_by uuid not null references public.profiles,
 client_id uuid references public.profiles, issued_at timestamptz, approved_by uuid references public.profiles,
 state text not null default 'draft' check(state in ('draft','issued','superseded','accepted','declined')),
 decided_at timestamptz, decided_by uuid references public.profiles, created_at timestamptz default now(),
 unique(enquiry_id,version)
);
create unique index current_offer on public.quotes(enquiry_id) where state in ('issued','accepted');
create index client_quotes on public.quotes(client_id);
create table public.quote_items(
 id uuid primary key default gen_random_uuid(),quote_id uuid not null references public.quotes,
 label text not null check(length(trim(label)) between 1 and 200), amount bigint not null check(amount between 0 and 1000000000000)
);
create index quote_lines on public.quote_items(quote_id);
create table public.projects(
 id uuid primary key default gen_random_uuid(), enquiry_id uuid unique not null references public.enquiries,
 quote_id uuid unique not null references public.quotes, title text not null, client_id uuid not null references public.profiles,
 manager_id uuid not null references public.profiles,staff_id uuid references public.profiles,
 client_revoked boolean default false not null, state text not null default 'active' check(state in ('active','review','revision','delivered','archived')),
 created_at timestamptz default now()
);
create index projects_client on public.projects(client_id);
create index projects_manager on public.projects(manager_id);
create index projects_staff on public.projects(staff_id);
create table public.milestones(
 id uuid primary key default gen_random_uuid(),project_id uuid not null references public.projects,
 position int not null,label text not null check(length(trim(label)) between 1 and 200), completed_at timestamptz,
 unique(project_id,position)
);

create function public.activate_client() returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null) then raise exception 'verify first'; end if;
 insert into public.profiles(id,account_status) values(me,'active') on conflict(id) do nothing;
 insert into public.role_memberships(user_id,role,status) values(me,'client','approved') on conflict(user_id,role) do nothing;
 if not public.has_role('client') then raise exception 'inactive'; end if;
end $$;

create function public.project_role(pid uuid) returns text language sql stable security definer set search_path='' as $$
 select case when public.has_role('administrator') then 'admin'
 when manager_id=auth.uid() and public.has_role('project_manager') then 'manager'
 when staff_id=auth.uid() and public.has_role('staff') then 'staff'
 when client_id=auth.uid() and not client_revoked and public.has_role('client') then 'client' end
 from public.projects where id=pid
$$;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
revoke all on public.projects,public.milestones,public.quotes,public.quote_items from public,anon,authenticated;
grant select on public.projects,public.milestones,public.quotes,public.quote_items to authenticated;
create policy project_scope on public.projects for select to authenticated using(public.project_role(id) is not null);
create policy milestone_scope on public.milestones for select to authenticated using(public.project_role(project_id) is not null);
create policy offer_scope on public.quotes for select to authenticated using(
 (client_id=auth.uid() and public.has_role('client') and state in ('issued','declined'))
 or exists(select from public.projects p where p.quote_id=quotes.id and public.project_role(p.id)<>'staff')
 or ((public.has_role('project_manager') or public.has_role('administrator')) and exists(select from public.enquiries e where e.id=quotes.enquiry_id))
);
create policy item_scope on public.quote_items for select to authenticated using(
 exists (
   select 1 from public.quotes q join public.projects p on p.quote_id=q.id
   where q.id=quote_items.quote_id and public.project_role(p.id) is not null
 )
 or exists (
   select 1 from public.quotes q
   where q.id=quote_items.quote_id and q.client_id=auth.uid() and public.has_role('client')
 )
 or (
   public.has_role('administrator')
   and exists (
     select 1 from public.quotes q join public.enquiries e on e.id=q.enquiry_id
     where q.id=quote_items.quote_id
   )
 )
);

create function public.offer_action(lead uuid,op text,args jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); e public.enquiries; q public.quotes; recipient uuid; pid uuid; revision int;
begin
 select * into e from public.enquiries where id=lead for update;
 if not found or me is null then raise exception 'denied'; end if;
 if op in ('accept','decline') then
  select * into q from public.quotes where id=(args->>'quote')::uuid and enquiry_id=lead and client_id=me;
  if not found or not public.has_role('client') then raise exception 'denied'; end if;
  if q.state='accepted' and op='accept' then
   select id into pid from public.projects where quote_id=q.id and not client_revoked;
   if pid is null then raise exception 'revoked'; end if;
   return pid;
  end if;
  if q.state<>'issued' or q.expires_at<=now() or e.review<>'clear' then raise exception 'offer unavailable'; end if;
  update public.quotes set state=case when op='accept' then 'accepted' else 'declined' end, decided_at=now(),decided_by=me where id=q.id;
  if op='accept' then
   if not (operations.active(q.approved_by,'administrator') or operations.active(q.approved_by,'project_manager')) or
    not (operations.active(q.approved_by,'administrator') or e.assigned_to=q.approved_by or exists(select from operations.roster where manager=q.approved_by and member=e.assigned_to)) or e.assigned_to is null then raise exception 'reassign first'; end if;
   insert into public.projects(enquiry_id,quote_id,title,client_id,manager_id,staff_id)
   values(lead,q.id,q.title,me,q.approved_by,case when operations.active(e.assigned_to,'staff') then e.assigned_to end) returning id into pid;
   insert into public.milestones(project_id,position,label) values(pid,1,'Project brief'),(pid,2,'Production'),(pid,3,'Client review'),(pid,4,'Final delivery');
   insert into public.enquiry_events(enquiry_id,actor_id,previous_status,new_status,action)
   values(lead,me,e.status,'project_confirmed','accepted'),(lead,me,'project_confirmed','converted_to_client','project_created');
   update public.enquiries set status='converted_to_client' where id=lead;
   insert into public.notification_outbox(enquiry_id,idempotency_key,kind) values(lead,'project:'||pid,'project_created');
  end if;
 else
  if not public.can_work(e.assigned_to) or not (public.has_role('administrator') or public.has_role('project_manager'))
   or e.review<>'clear' or e.assigned_to is null or e.status in ('converted_to_client','not_interested')
   or exists(select from operations.suppression where email=lower(trim(e.email))) then raise exception 'denied'; end if;
  select coalesce(max(version),0) into revision from public.quotes where enquiry_id=lead;
  if op='draft' then
   if coalesce(length(trim(args->>'title')),0) not between 2 and 160 or coalesce(length(trim(args->>'scope')),0) not between 10 and 5000
   or coalesce(length(trim(args->>'terms')),0) not between 5 and 5000 or coalesce(length(trim(args->>'schedule')),0) not between 5 and 2000
   or jsonb_array_length(args->'items') not between 1 and 20 then raise exception 'incomplete'; end if;
   insert into public.quotes(enquiry_id,version,title,scope,terms,schedule,revisions,currency,precision_digits,expires_at,created_by)
   values(lead,revision+1,args->>'title',args->>'scope',args->>'terms',args->>'schedule',(args->>'revisions')::int,args->>'currency',(args->>'digits')::int,(args->>'expires')::timestamptz,me) returning * into q;
   insert into public.quote_items(quote_id,label,amount) select q.id,item->>'label',(item->>'amount')::bigint from jsonb_array_elements(args->'items') item;
   if not exists(select from public.quote_items where quote_id=q.id and amount>0) or not isfinite(q.expires_at) or q.expires_at<=now() then raise exception 'invalid terms'; end if;
  elsif op='issue' then
   select * into q from public.quotes where id=(args->>'quote')::uuid and enquiry_id=lead and state='draft' and version=revision and expires_at>now();
   if not found then raise exception 'draft unavailable'; end if;
   select id into strict recipient from auth.users where lower(email)=lower(trim(e.email)) and email_confirmed_at is not null and operations.active(id,'client');
   if recipient=me or recipient=e.assigned_to then raise exception 'conflict'; end if;
   update public.quotes set state='superseded' where enquiry_id=lead and state='issued';
   update public.quotes set client_id=recipient,state='issued',issued_at=now(),approved_by=me where id=q.id;
   update public.enquiries set status='quotation_sent',qualified_at=coalesce(qualified_at,now()),quoted_at=coalesce(quoted_at,now()) where id=lead;
   insert into public.enquiry_events(enquiry_id,actor_id,previous_status,new_status,action) values(lead,me,e.status,'quotation_sent','quote_issued');
   insert into public.notification_outbox(enquiry_id,idempotency_key,kind) values(lead,'quote:'||q.id,'quote_issued');
  else raise exception 'unknown operation'; end if;
 end if;
 insert into operations.audit(actor,action,target) values(me,'quote_'||op,q.id);
 return coalesce(pid,q.id);
end $$;
revoke all on function public.project_role(uuid),public.activate_client(),public.offer_action(uuid,text,jsonb) from public,anon;
grant execute on function public.project_role(uuid),public.activate_client(),public.offer_action(uuid,text,jsonb) to authenticated;
commit;
