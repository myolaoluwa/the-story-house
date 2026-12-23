begin;
create table operations.uploads(
 fid uuid primary key, pid uuid not null references public.projects, actor uuid not null,
 expires timestamptz not null default now()+interval '1 hour', cleaning boolean not null default false);
create function public.reserve_upload(project uuid,person uuid,file uuid,purpose text) returns void
language plpgsql security definer set search_path='' as $$
declare p public.projects; client boolean; operator boolean;
begin
 select * into strict p from public.projects where id=project;
 client:=p.client_id=person and not p.client_revoked and operations.active(person,'client');
 operator:=operations.active(person,'administrator') or (p.manager_id=person and operations.active(person,'project_manager')) or (p.staff_id=person and operations.active(person,'staff'));
 if (case when purpose='deliverable' then operator and p.state in ('active','revision')
 when purpose='receipt' then client when purpose='material' then (operator or client) and p.state not in ('delivered','archived') else false end) is not true then raise exception 'denied'; end if;
 insert into operations.uploads(fid,pid,actor) values(file,project,person);
end $$;
create function operations.consume_upload() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from operations.uploads where fid=new.id and actor=new.uploader and pid=new.project_id and not cleaning and expires>now();
 if not found then raise exception 'upload expired'; end if;
 return new;
end $$;
create trigger consume_upload before insert on public.project_files for each row execute function operations.consume_upload();

create function public.cleanup_upload(done uuid default null) returns text language plpgsql security definer set search_path='' as $$
declare object_key text;
begin
 if done is not null then delete from operations.uploads where fid=done and cleaning; return null; end if;
 update operations.uploads set cleaning=true,expires=now()+interval '10 minutes'
 where fid=(select u.fid from operations.uploads u where u.expires<=now()
 and not exists(select from public.project_files f where f.id=u.fid)
 order by expires limit 1 for update skip locked)
 returning pid::text||'/'||fid::text into object_key;
 return object_key;
end $$;

alter table public.notification_outbox add column lease uuid;
create function public.claim_notice() returns uuid language plpgsql security definer set search_path='' as $$
declare token uuid;
begin
 update public.notification_outbox set status='dead_letter',lease=null,last_error='delivery unconfirmed'
 where status='processing' and next_attempt_at<=now() and attempts>=6;
 update public.notification_outbox set status='processing',attempts=attempts+1,lease=gen_random_uuid(),next_attempt_at=now()+interval '5 minutes'
 where id=(select id from public.notification_outbox where status in ('queued','failed','processing')
 and cancelled_at is null and next_attempt_at<=now() and attempts<6 order by next_attempt_at,id limit 1 for update skip locked)
 returning lease into token;
 return token;
end $$;
create function public.resolve_notice(token uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare n public.notification_outbox; address text; internal boolean:=false;
begin
 select * into strict n from public.notification_outbox where lease=token and status='processing' and next_attempt_at>now() and cancelled_at is null;
 if n.kind in ('staff_intake','review_needed','project_created','project_material','project_support','project_message','project_scope','project_approve','project_revise') then
  internal:=true;
 elsif n.kind='internal_task_due' then
  select email into address from auth.users where id=public.task_recipient(n.id) and email_confirmed_at is not null;
 elsif n.kind in ('application_received','review_status') then
  select email into address from public.submissions where id=n.submission_id;
 elsif n.kind='enquiry_ack' then
  select email into address from public.enquiries where id=n.enquiry_id and consent_at is not null;
 elsif n.kind='quote_issued' then
  select u.email into address from public.quotes q join auth.users u on u.id=q.client_id
  where 'quote:'||q.id=n.idempotency_key and q.state='issued' and q.expires_at>now() and operations.active(u.id,'client') and u.email_confirmed_at is not null;
 elsif n.kind in ('invoice_issued','project_share') then
  select u.email into address from public.projects p join auth.users u on u.id=p.client_id
  where p.enquiry_id=n.enquiry_id and not p.client_revoked and operations.active(u.id,'client') and u.email_confirmed_at is not null
  and ((n.kind='project_share' and p.state='review') or exists(select from public.invoices i where i.project_id=p.id and i.state='issued' and 'invoice:'||i.id=n.idempotency_key));
 else raise exception 'missing template'; end if;
 if not internal and (address is null or exists(select from operations.suppression where email=lower(trim(address)))) then
  update public.notification_outbox set status='dead_letter',cancelled_at=now(),last_error='ineligible',lease=null where lease=token;
  return null;
 end if;
 return jsonb_build_object('id',n.id,'kind',n.kind,'address',address,'internal',internal);
end $$;
create function public.finish_notice(token uuid,accepted boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.notification_outbox set status=case when accepted then 'sent' when attempts>=6 then 'dead_letter' else 'failed' end,
 last_error=case when not accepted then 'delivery unconfirmed' end,lease=null,next_attempt_at=now()+make_interval(secs=>60*power(2,attempts))
 where lease=token and status='processing' and next_attempt_at>now();
 if not found then raise exception 'stale lease'; end if;
end $$;
revoke all on function public.reserve_upload(uuid,uuid,uuid,text),public.cleanup_upload(uuid),public.claim_notice(),public.resolve_notice(uuid),public.finish_notice(uuid,boolean) from public,anon,authenticated;
grant execute on function public.reserve_upload(uuid,uuid,uuid,text),public.cleanup_upload(uuid),public.claim_notice(),public.resolve_notice(uuid),public.finish_notice(uuid,boolean) to service_role;
commit;
