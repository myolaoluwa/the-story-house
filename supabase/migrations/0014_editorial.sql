create or replace function public.editorial_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='submissions' then
  if not (old.state in ('submitted','changes_requested') and new.state='under_review' or old.state='under_review' and new.state in ('approved','rejected','changes_requested') or new.state='archived') then raise exception 'invalid decision'; end if;
  insert into public.notification_outbox(idempotency_key,submission_id,kind) values(gen_random_uuid()::text,new.id,'review_status');
 else
  if tg_op='INSERT' then
   if new.status<>'draft' then raise exception 'draft required'; end if;
  else
   if (new.id,new.kind,new.slug,new.submission_id) is distinct from (old.id,old.kind,old.slug,old.submission_id) or old.revoked then raise exception 'immutable'; end if;
   if new.status<>old.status and not ((old.status,new.status) in (('draft','review'),('review','approved'),('approved','published'),('review','draft'),('approved','draft'),('published','draft')) or new.status='archived') then raise exception 'invalid transition'; end if;
   if (old.status in ('review','approved','published') or new.status<>'draft') and (to_jsonb(old)-array['status','search','revoked'])<>(to_jsonb(new)-array['status','search','revoked']) then raise exception 'return to draft'; end if;
  end if;
  if new.submission_id is not null and not new.revoked and not exists(select from public.submissions s where s.id=new.submission_id and s.kind=new.kind and s.permission and s.state='approved') then raise exception 'permission required'; end if;
  if new.author_id is not null and (new.kind<>'books' or not exists(select from public.entries a where a.id=new.author_id and a.kind='authors')) then raise exception 'invalid author'; end if;
 end if;
 insert into public.editorial_history(actor,resource,entity,snapshot) values(auth.uid(),new.id,tg_table_name,case when tg_table_name='submissions' then jsonb_build_object('state',to_jsonb(new)->'state') else to_jsonb(new)-'search' end);
 return new;
end $$;
