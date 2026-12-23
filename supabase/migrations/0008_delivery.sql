begin;
insert into storage.buckets(id,name,public,file_size_limit) values('story-private','story-private',false,26214400);
create policy story_server_only on storage.objects as restrictive for all to anon,authenticated
 using(bucket_id<>'story-private') with check(bucket_id<>'story-private');

create table public.project_files(
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects,
 uploader uuid not null references public.profiles, kind text not null check(kind in ('material','receipt','deliverable')),
 extension text not null check(extension in ('pdf','txt','png','jpeg','webp','docx','epub')),
 bytes int not null check(bytes between 1 and 26214400), scan public.scan_status not null default 'pending',
 version int, label text not null check(length(trim(label)) between 1 and 160),
 shared_at timestamptz, created_at timestamptz default now(),unique(project_id,version)
);
create table operations.scans(
 file_id uuid primary key references public.project_files, attempts int not null default 0,
 lease uuid, due timestamptz not null default now(), finished timestamptz
);
create table public.decisions(
 id uuid primary key default gen_random_uuid(),project_id uuid references public.projects not null,
 file_id uuid unique references public.project_files not null, actor uuid not null references public.profiles,
 decision text not null check(decision in ('approve','revise')),comment text,created_at timestamptz default now()
);
create index project_decisions on public.decisions(project_id);
create table public.correspondence(
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects,
 sender uuid not null references public.profiles, sender_role text not null,
 kind text not null check(kind in ('message','support','scope')),body text not null check(length(trim(body)) between 1 and 4000),
 resolved_at timestamptz,created_at timestamptz default now()
);
create index project_thread on public.correspondence(project_id,created_at);
alter table public.project_files enable row level security;
alter table public.decisions enable row level security;
alter table public.correspondence enable row level security;
revoke all on public.project_files,public.decisions,public.correspondence from public,anon,authenticated;
grant select on public.project_files,public.decisions,public.correspondence to authenticated;
create policy file_scope on public.project_files for select to authenticated using(
 public.project_role(project_id) is not null and
 (kind<>'receipt' or public.project_role(project_id)<>'staff') and
 (kind<>'deliverable' or shared_at is not null or public.project_role(project_id)<>'client'));
create policy review_scope on public.decisions for select to authenticated using(public.project_role(project_id) is not null);
create policy thread_scope on public.correspondence for select to authenticated using(public.project_role(project_id) is not null);

create function public.delivery_action(pid uuid,op text,args jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); access_role text; p public.projects; f public.project_files; target uuid:=(args->>'target')::uuid;
 result uuid; message text:=trim(args->>'body'); allowance int;
begin
 select * into p from public.projects where id=pid for update;
 access_role:=public.project_role(pid);
 if access_role is null then raise exception 'denied'; end if;
 if op in ('message','support','scope') then
  insert into public.correspondence(project_id,sender,sender_role,kind,body) values(pid,me,access_role,op,message) returning id into result;
 elsif op='resolve' and access_role<>'client' then
  update public.correspondence set resolved_at=now() where id=target and project_id=pid and kind in ('support','scope') and resolved_at is null returning id into result;
 elsif op='revoke' and access_role in ('manager','admin') then
  update public.projects set client_revoked=true where id=pid returning id into result;
 elsif op='assign' and access_role in ('manager','admin') and (target is null or (public.can_manage(target) and operations.active(target,'staff') and target<>p.client_id)) then
  update public.projects set staff_id=target where id=pid returning id into result;
 elsif op='milestone' and access_role<>'client' and p.state in ('active','revision') then
  update public.milestones set completed_at=now() where id=target and project_id=pid and completed_at is null and position<3
  and position=(select min(position) from public.milestones where project_id=pid and completed_at is null) returning id into result;
 elsif op='share' and access_role<>'client' and p.state in ('active','revision') then
  update public.project_files set shared_at=now() where id=target and project_id=pid and kind='deliverable' and scan='clean' and shared_at is null
   and version>(select coalesce(max(version),0) from public.project_files where project_id=pid and shared_at is not null) returning id into result;
  update public.projects set state='review' where id=pid;
  update public.milestones set completed_at=now() where project_id=pid and position<3 and completed_at is null;
 elsif op in ('approve','revise') and access_role='client' and p.state='review' then
  select * into f from public.project_files where project_id=pid and shared_at is not null order by version desc limit 1;
  if target is null or target is distinct from f.id or f.scan<>'clean' or coalesce(length(message),0)>4000 then raise exception 'wrong version'; end if;
  if op='revise' then
   select revisions into allowance from public.quotes where id=p.quote_id;
   if coalesce(length(message),0)<3 or (select count(*) from public.decisions where project_id=pid and decision='revise')>=allowance then raise exception 'scope review required'; end if;
  end if;
  insert into public.decisions(project_id,file_id,actor,decision,comment) values(pid,target,me,op,message) returning id into result;
  update public.projects set state=case when op='approve' then 'delivered' else 'revision' end where id=pid;
  if op='approve' then update public.milestones set completed_at=now() where project_id=pid and completed_at is null; end if;
 elsif op='archive' and access_role in ('admin','manager') and p.state='delivered' then
  update public.projects set state='archived' where id=pid returning id into result;
 end if;
 if result is null then raise exception 'invalid operation'; end if;
 insert into operations.audit(actor,action,target,rationale) values(me,'delivery_'||op,pid,coalesce(target,result)::text);
 if op in ('message','support','scope','share','approve','revise') then
  insert into public.notification_outbox(enquiry_id,kind,idempotency_key) values(p.enquiry_id,'project_'||op,op||':'||result);
 end if;
 return result;
end $$;

-- File mutations are exclusively available through the server and scanner worker.
create function public.register_file(pid uuid,actor uuid,fid uuid,purpose text,ext text,size_bytes int,description text) returns void
language plpgsql security definer set search_path='' as $$
declare p public.projects; number int; client boolean; operator boolean;
begin
 select * into strict p from public.projects where id=pid for update;
 client:=p.client_id=actor and not p.client_revoked and operations.active(actor,'client');
 operator:=operations.active(actor,'administrator') or (p.manager_id=actor and operations.active(actor,'project_manager')) or (p.staff_id=actor and operations.active(actor,'staff'));
 if (case when purpose='deliverable' then operator and p.state in ('active','revision')
 when purpose='receipt' then client when purpose='material' then (operator or client) and p.state not in ('delivered','archived') else false end) is not true then raise exception 'denied'; end if;
 if purpose='deliverable' then select coalesce(max(version),0)+1 into number from public.project_files where project_id=pid; end if;
 insert into public.project_files(id,project_id,uploader,kind,extension,bytes,version,label) values(fid,pid,actor,purpose,ext,size_bytes,number,description);
 insert into operations.scans(file_id) values(fid);
 insert into operations.audit(actor,action,target) values(actor,'quarantine',fid);
end $$;
create function public.lease_scan() returns jsonb language plpgsql security definer set search_path='' as $$
declare job operations.scans;
begin
 update operations.scans set attempts=attempts+1,lease=gen_random_uuid(),due=now()+interval '5 minutes'
 where file_id=(select file_id from operations.scans where finished is null and due<=now() and attempts<6 order by due limit 1 for update skip locked)
 returning * into job;
 return (select jsonb_build_object('lease',job.lease,'file',f.id,'project',f.project_id,'bytes',f.bytes,'extension',f.extension) from public.project_files f where f.id=job.file_id);
end $$;
create function public.finish_scan(token uuid,verdict text) returns void language plpgsql security definer set search_path='' as $$
declare fid uuid;
begin
 if verdict not in ('clean','rejected','unavailable') then raise exception 'invalid scan'; end if;
 update operations.scans set lease=null,finished=case when verdict<>'unavailable' then now() end,
 due=now()+make_interval(secs=>power(2,attempts)*30+random()*20) where lease=token and finished is null and due>now() returning file_id into strict fid;
 update public.project_files set scan=verdict::public.scan_status where id=fid;
 if verdict='clean' then
 insert into public.notification_outbox(enquiry_id,kind,idempotency_key)
 select p.enquiry_id,'project_material','file:'||fid from public.project_files f join public.projects p on p.id=f.project_id where f.id=fid and f.kind<>'deliverable';
 end if;
end $$;
create function public.authorize_download(fid uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare f public.project_files; access_role text;
begin
 select * into f from public.project_files where id=fid and scan='clean';
 access_role:=public.project_role(f.project_id);
 if access_role is null or (f.kind='deliverable' and f.shared_at is null and access_role='client') or (f.kind='receipt' and access_role='staff') then raise exception 'denied'; end if;
 insert into operations.audit(actor,action,target) values(auth.uid(),'download_authorized',fid);
 return jsonb_build_object('project',f.project_id,'extension',f.extension,'bytes',f.bytes);
end $$;
revoke all on function public.delivery_action(uuid,text,jsonb),public.authorize_download(uuid) from public,anon;
grant execute on function public.delivery_action(uuid,text,jsonb),public.authorize_download(uuid) to authenticated;
revoke all on function public.register_file(uuid,uuid,uuid,text,text,int,text),public.lease_scan(),public.finish_scan(uuid,text) from public,anon,authenticated;
grant execute on function public.register_file(uuid,uuid,uuid,text,text,int,text),public.lease_scan(),public.finish_scan(uuid,text) to service_role;
commit;
