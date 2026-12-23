begin;

create index notification_queue on public.notification_outbox(status,next_attempt_at,attempts);
grant select on public.notification_outbox to authenticated;
grant select,update on public.notification_outbox to service_role;

create policy outbox_read on public.notification_outbox for select to authenticated using(
  public.has_role('administrator') or public.has_role('project_manager')
);

create function public.retry_notification(job uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  if not public.has_role('administrator') then raise exception 'denied'; end if;
  update public.notification_outbox
  set status='queued', attempts=0, next_attempt_at=now(), last_error=null
  where id=job and status in ('failed','dead_letter');
  insert into operations.audit(actor,action,target,rationale)
  values(auth.uid(),'notification_retry',job,'queued by administrator');
end $$;

revoke all on function public.retry_notification(uuid) from public,anon,authenticated;
grant execute on function public.retry_notification(uuid) to authenticated;

create function public.operational_summary() returns jsonb
language plpgsql security definer set search_path='' as $$
declare summary jsonb;
begin
  if not (
    public.has_role('administrator')
    or public.has_role('project_manager')
    or public.has_role('content_editor')
  ) then raise exception 'denied'; end if;

  select jsonb_build_object(
    'queued', (select count(*) from public.notification_outbox where status='queued'),
    'processing', (select count(*) from public.notification_outbox where status='processing'),
    'failed', (select count(*) from public.notification_outbox where status='failed'),
    'dead_letter', (select count(*) from public.notification_outbox where status='dead_letter'),
    'draft_entries', (select count(*) from public.entries where status='draft'),
    'review_entries', (select count(*) from public.entries where status='review'),
    'pending_applications', (select count(*) from public.submissions where state='submitted'),
    'under_review_applications', (select count(*) from public.submissions where state='under_review')
  ) into summary;
  return summary;
end $$;

revoke all on function public.operational_summary() from public,anon,authenticated;
grant execute on function public.operational_summary() to authenticated;

commit;
