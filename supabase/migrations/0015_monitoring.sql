create or replace function public.operational_summary() returns jsonb
language plpgsql security definer set search_path='' as $$
declare summary jsonb;
begin
  if not (
    public.has_role('administrator')
  ) then raise exception 'denied'; end if;

  select jsonb_build_object(
    'queued', (select count(*) from public.notification_outbox where status='queued'),
    'processing', (select count(*) from public.notification_outbox where status='processing'),
    'failed', (select count(*) from public.notification_outbox where status='failed'),
    'dead_letter', (select count(*) from public.notification_outbox where status='dead_letter' and cancelled_at is null),
    'cancelled',(select count(*) from public.notification_outbox where cancelled_at is not null),
    'scan_failures',(select count(*) from operations.scans where attempts>=6 and finished is null and due<=now()),
    'overdue_uploads',(select count(*) from operations.uploads where expires<=now()),
    'draft_entries', (select count(*) from public.entries where status='draft'),
    'review_entries', (select count(*) from public.entries where status='review'),
    'pending_applications', (select count(*) from public.submissions where state='submitted'),
    'under_review_applications', (select count(*) from public.submissions where state='under_review')
  ) into summary;
  return summary;
end $$;

