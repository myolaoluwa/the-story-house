begin;
create function public.team_access(op text, args jsonb) returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); person uuid:=(args->>'person')::uuid; job text; reason text:=trim(args->>'reason'); manager_id uuid:=(args->>'manager')::uuid;
begin
 if me is null or length(coalesce(reason,'')) not between 5 and 1000 then raise exception 'invalid request'; end if;
 if op='apply' then
  if args->>'requested' not in ('scout','staff') or length(trim(args->>'name')) not between 2 and 100 then raise exception 'invalid application'; end if;
  insert into operations.applications(applicant,display_name,requested,reason) values(me,trim(args->>'name'),args->>'requested',reason);
  person:=me;
 elsif op in ('issue','revoke_code') and public.has_role('scout') then
  person:=me;
  update operations.codes set revoked=now() where scout=me and revoked is null;
  if op='issue' then insert into operations.codes(scout) values(me); end if;
 elsif public.has_role('administrator') and person<>me then
  if op in ('approve','reject') then
   update operations.applications set state=op where applicant=person and state='pending' returning requested into job;
   if not found then raise exception 'missing'; end if;
   if op='approve' then
    insert into public.profiles(id,display_name,account_status) select person,display_name,'active' from operations.applications where applicant=person on conflict(id) do nothing;
    if not exists(select from public.profiles where id=person and account_status='active') then raise exception 'inactive'; end if;
    insert into public.role_memberships(user_id,role,status,granted_by) values(person,job,'approved',me)
    on conflict(user_id,role) do update set status='approved', granted_by=me;
   end if;
  elsif op='remove_role' and args->>'requested' in ('staff','scout') then
   update public.role_memberships set status='revoked' where user_id=person and role=args->>'requested' and status='approved';
   if not found then raise exception 'missing'; end if;
   if args->>'requested'='scout' then update operations.codes set revoked=now() where scout=person and revoked is null;
   else delete from operations.roster where member=person; end if;
  elsif op='add_member' and operations.active(manager_id,'project_manager') and operations.active(person,'staff') then
   insert into operations.roster values(manager_id,person);
  elsif op='remove_member' then delete from operations.roster where manager=manager_id and member=person;
  else raise exception 'invalid access change'; end if;
 else raise exception 'denied'; end if;
 insert into operations.audit(actor,action,target,rationale) values(me,op,person,concat_ws(' ',job,args->>'requested',manager_id::text,reason));
end $$;

create function public.lead_action(lead_id uuid,op text,args jsonb) returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); e public.enquiries; note_text text:=trim(args->>'note'); target uuid:=nullif(args->>'target','')::uuid;
 next_state public.enquiry_status; next_staff uuid; due timestamptz; blocked boolean;
begin
 select * into e from public.enquiries where id=lead_id for update;
 if not found or not public.can_work(e.assigned_to) or coalesce(length(note_text),0) not between 3 and 1800 then raise exception 'invalid operation'; end if;
 next_state:=e.status; next_staff:=e.assigned_to;
 blocked:=exists(select from operations.suppression where email=lower(trim(e.email)));
 if op='assign' and public.can_manage(e.assigned_to) and public.can_manage(target)
 and (target is null or operations.active(target,'staff') or operations.active(target,'project_manager')) then
  next_staff:=target;
  if target is not null then update public.follow_up_tasks set owner_id=target where enquiry_id=e.id and completed is null; end if;
 elsif op='override' and public.has_role('administrator') and (target is null or operations.active(target,'scout')) then
  update public.enquiries set scout=target,attribution='override-v1' where id=e.id;
  note_text:=concat_ws(' ',note_text,'from',coalesce(e.scout::text,'none'),'to',coalesce(target::text,'none'));
 elsif op='review' and public.can_manage(e.assigned_to) and args->>'result' in ('clear','duplicate') then
  update public.enquiries set review=args->>'result' where id=e.id;
  note_text:=concat_ws(' ',e.review,'to',args->>'result',note_text);
 elsif op='suppress' then
  insert into operations.suppression values(lower(trim(e.email)),now()) on conflict do nothing;
  update public.notification_outbox set status='dead_letter',last_error='suppressed' where kind='enquiry_ack' and status in ('queued','failed') and enquiry_id in (select id from public.enquiries where lower(trim(email))=lower(trim(e.email)));
 elsif op='status' then
  next_state:=(args->>'status')::public.enquiry_status;
  if next_state is null or next_state in ('converted_to_client','project_confirmed') or e.status in ('converted_to_client','project_confirmed') or next_state=e.status
   or ((blocked or e.review<>'clear') and next_state<>'not_interested') then raise exception 'invalid transition'; end if;
  if next_state='consultation_scheduled' and not exists(select from public.follow_up_tasks where enquiry_id=e.id and kind='consultation' and completed is null) then raise exception 'schedule first'; end if;
  update public.enquiries set qualified_at=case when next_state in ('interested','consultation_scheduled','quotation_sent') then coalesce(qualified_at,now()) else qualified_at end,
   quoted_at=case when next_state='quotation_sent' then coalesce(quoted_at,now()) else quoted_at end where id=e.id;
 elsif op in ('followup','consultation') and e.assigned_to is not null and not blocked and e.review='clear' then
  due:=(args->>'due')::timestamptz;
  if not isfinite(due) then raise exception 'invalid date'; end if;
  insert into public.follow_up_tasks(enquiry_id,owner_id,due_at,task,kind) values(e.id,e.assigned_to,due,note_text,op);
 elsif op='complete' then
  update public.follow_up_tasks set completed=now() where id=target and enquiry_id=e.id and completed is null;
  if not found then raise exception 'missing'; end if;
 elsif op is distinct from 'note' then raise exception 'denied'; end if;
 update public.enquiries set assigned_to=next_staff,status=next_state where id=e.id;
 insert into public.enquiry_events(enquiry_id,actor_id,previous_status,new_status,note,action,previous_owner,next_owner)
 values(e.id,me,e.status,next_state,note_text,op,e.assigned_to,next_staff);
end $$;

create function public.team_directory() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'display', (select display_name from public.profiles where id=auth.uid()),
 'code',(select code from operations.codes where scout=auth.uid() and revoked is null and public.has_role('scout')),
 'applications',(select jsonb_agg(a) from operations.applications a where public.has_role('administrator') and state='pending'),
 'members',(select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'role',r.role)) from public.profiles p join public.role_memberships r on r.user_id=p.id where p.account_status='active' and r.status='approved' and r.role in ('staff','project_manager','scout') and (public.has_role('administrator') or (r.role='staff' and public.can_manage(p.id)) or p.id=auth.uid())),
 'roster',(select jsonb_agg(r) from operations.roster r where public.has_role('administrator') or (manager=auth.uid() and public.has_role('project_manager')))
 )
$$;
create function public.pipeline(area text, exporting boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if area='scout' and public.has_role('scout') then
  select jsonb_agg(jsonb_build_object('reference',reference,'created',created_at,'service',service_slug,
    'name',case when submitted_by=auth.uid() then name end,'book',case when submitted_by=auth.uid() then book end,
    'status',status,'qualified',qualified_at is not null,'quoted',quoted_at is not null,
    'method',attribution,'due',(select min(due_at) from public.follow_up_tasks where enquiry_id=e.id and completed is null and kind='followup')
   ) order by created_at desc) into result from public.enquiries e where scout=auth.uid() and review='clear';
 elsif area='staff' and (public.has_role('staff') or public.has_role('project_manager') or public.has_role('administrator')) then
  select jsonb_agg(jsonb_build_object('id',id,'reference',reference,'created',created_at,'service',service_slug,
   'name',name,'book',book,'status',status,'review',review,'assigned',assigned_to,'scout',scout,'method',attribution,
   'qualified',qualified_at is not null,'quoted',quoted_at is not null,
   'blocked',exists(select from operations.suppression where email=lower(trim(e.email))),
   'due',(select min(due_at) from public.follow_up_tasks where enquiry_id=e.id and completed is null)
   ) order by created_at desc) into result from public.enquiries e where public.can_work(assigned_to);
 else raise exception 'denied'; end if;
 if exporting then
  select jsonb_agg(value-array['id','name','book','assigned','scout']) into result from jsonb_array_elements(result);
  insert into operations.audit(actor,action,rationale) values(auth.uid(),'export',area||' rows '||coalesce(jsonb_array_length(result),0));
 end if;
 return coalesce(result,'[]'::jsonb);
end $$;
revoke all on function public.team_access(text,jsonb),public.team_directory(),public.pipeline(text,boolean),public.lead_action(uuid,text,jsonb),public.can_work(uuid),public.can_manage(uuid) from public,anon;
grant execute on function public.team_access(text,jsonb),public.team_directory(),public.pipeline(text,boolean),public.lead_action(uuid,text,jsonb),public.can_work(uuid),public.can_manage(uuid) to authenticated;
commit;
