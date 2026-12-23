begin;
alter table public.notification_outbox add column task_id uuid references public.follow_up_tasks;
create unique index one_task_reminder on public.notification_outbox(task_id) where task_id is not null;

create function operations.sync_reminder() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.completed is null then
  insert into public.notification_outbox(task_id,enquiry_id,idempotency_key,kind,next_attempt_at)
    values(new.id,new.enquiry_id,'task:'||new.id,'internal_task_due',new.due_at)
    on conflict(idempotency_key) do nothing;
 else
  update public.notification_outbox set status='dead_letter',last_error='completed before dispatch'
   where task_id=new.id and status in ('queued','failed');
 end if;
 return new;
end $$;
create trigger task_reminder after insert or update of completed on public.follow_up_tasks
 for each row execute function operations.sync_reminder();

-- Resolve the current recipient at dispatch. Never store contact details in the job.
create function public.task_recipient(job uuid) returns uuid language sql stable security definer set search_path='' as $$
 select t.owner_id from public.notification_outbox n join public.follow_up_tasks t on t.id=n.task_id
 join public.enquiries e on e.id=t.enquiry_id
 where n.id=job and n.kind='internal_task_due' and n.status in ('queued','processing','failed')
 and t.completed is null and t.due_at<=now() and t.owner_id=e.assigned_to and e.review='clear'
 and (operations.active(t.owner_id,'staff') or operations.active(t.owner_id,'project_manager'))
 and not exists(select from operations.suppression s where s.email=lower(trim(e.email)))
$$;
revoke all on function public.task_recipient(uuid) from public,anon,authenticated;
grant execute on function public.task_recipient(uuid) to service_role;
commit;
