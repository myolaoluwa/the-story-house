begin;
alter table public.enquiries
 add column request_kind text not null default 'quote' check (request_kind in ('quote','consultation','general')),
 add column word_count integer check (word_count between 1 and 9999999),
 add column target_date date check (isfinite(target_date)),
 add column availability text check (availability is null or (length(availability)<=240 and request_kind='consultation'));

create or replace function operations.intake(payload jsonb,actor uuid) returns jsonb language plpgsql set search_path='' as $$
declare address text:=lower(trim(payload->>'email')); retry text; lead public.enquiries; owner uuid;
 days_limit int; origin uuid; model text; possible boolean; valid_code uuid;
 request_kind text:=coalesce(payload->>'intent','quote');
 word_count integer:=nullif(payload->>'wordCount','')::integer;
 target_date date:=nullif(payload->>'targetDate','')::date;
 availability text:=nullif(trim(payload->>'availability'),'');
begin
 if address is null or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or length(address)>240
 or (actor is null and length(payload->>'genre')>80)
 or request_kind not in ('quote','consultation','general')
 or (availability is not null and request_kind<>'consultation')
 or length(payload::text)>16000 or length(trim(coalesce(payload->>'name',''))) not between 2 and 120
 or length(trim(coalesce(payload->>'brief',''))) not between 10 and 4000
 or length(trim(coalesce(payload->>'service',''))) not between 2 and 120
 or length(trim(coalesce(payload->>'stage',''))) not between 2 and 80
 or length(coalesce(payload->>'idempotencyKey','')) not between 12 and 120 then raise exception 'invalid intake'; end if;
 retry:=coalesce(actor::text,'web')||':'||(payload->>'idempotencyKey');
 perform pg_advisory_xact_lock(hashtext(address));
 select * into lead from public.enquiries where idempotency_key=retry;
 if found then
  if (lead.email,lead.name,lead.service_slug,lead.author_stage,lead.brief,lead.request_kind,nullif(trim(lead.genre),''),lead.word_count,lead.target_date,lead.availability) is distinct from
  (address,payload->>'name',payload->>'service',payload->>'stage',payload->>'brief',request_kind,nullif(trim(payload->>'genre'),''),word_count,target_date,availability) then raise exception 'changed intake'; end if;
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
 insert into public.enquiries(reference,name,email,service_slug,author_stage,brief,consent_at,idempotency_key,submitted_by,scout,source,contact,social,site,book,genre,attribution,window_days,touch_id,review,request_kind,word_count,target_date,availability)
 values('TSH-'||gen_random_uuid(),payload->>'name',address,payload->>'service',payload->>'stage',payload->>'brief',
 case when actor is null then now() end,retry,actor,owner,case when actor is null then 'Website' else payload->>'source' end,
 payload->>'contact',payload->>'social',payload->>'site',payload->>'book',nullif(trim(payload->>'genre'),''),model,days_limit,origin,
 case when possible then 'pending' else 'clear' end,request_kind,word_count,target_date,availability) returning * into lead;
 insert into public.enquiry_events(enquiry_id,actor_id,new_status) values(lead.id,actor,'new');
 insert into public.notification_outbox(idempotency_key,enquiry_id,kind) values('staff:'||lead.id,lead.id,'staff_intake');
 if actor is null and not exists(select from operations.suppression where email=address) then
  insert into public.notification_outbox(idempotency_key,enquiry_id,kind) values('ack:'||lead.id,lead.id,'enquiry_ack');
 end if;
 return jsonb_build_object('reference',lead.reference,'duplicate',false);
end $$;

commit;
