begin;
alter policy outbox_read on public.notification_outbox using(public.has_role('administrator'));
alter table public.notification_outbox add column cancelled_at timestamptz;
update public.notification_outbox set cancelled_at=now()
where last_error in ('suppressed','completed before dispatch');

create function operations.mark_cancelled() returns trigger language plpgsql set search_path='' as $$
begin
 if new.last_error in ('suppressed','completed before dispatch') then new.cancelled_at:=now(); end if;
 return new;
end $$;
create trigger mark_cancelled before update on public.notification_outbox
for each row execute function operations.mark_cancelled();

create or replace function public.retry_notification(job uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.has_role('administrator') then raise exception 'denied'; end if;
 update public.notification_outbox n set status='queued',attempts=0,next_attempt_at=now(),last_error=null
 where id=job and status in ('failed','dead_letter') and cancelled_at is null
 and (task_id is null or exists(select from public.follow_up_tasks t where t.id=n.task_id and t.completed is null))
 and (kind in ('staff_intake','review_needed') or not exists(
 select from operations.suppression s where s.email in (
 select lower(trim(email)) from public.enquiries where id=n.enquiry_id
 union all select lower(trim(email)) from public.submissions where id=n.submission_id)));
 if not found then raise exception 'notification unavailable'; end if;
 insert into operations.audit(actor,action,target,rationale) values(auth.uid(),'notification_retry',job,'queued by administrator');
end $$;

create view public.invoice_balances with (security_invoker=true) as
select i.*,p.client_id, p.client_revoked, paid.total paid,
 case when i.state='void' then 0 else i.amount-paid.total end remaining,
 case when i.state<>'issued' then i.state when paid.total=i.amount then 'paid'
 when paid.total=0 and paid.entries>0 then 'refunded' when i.due<current_date then 'overdue'
 when paid.total>0 then 'partially paid' else 'issued' end status
from public.invoices i join public.projects p on p.id=i.project_id
cross join lateral (select coalesce(sum(amount),0)::bigint total,count(*) entries from public.payments where invoice_id=i.id) paid;
revoke all on public.invoice_balances from public,anon,authenticated;
grant select on public.invoice_balances to authenticated;
commit;
