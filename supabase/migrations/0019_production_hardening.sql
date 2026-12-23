begin;
alter table operations.uploads
 add column purpose text, add column extension text, add column bytes integer;

create function public.begin_direct_upload(project uuid, person uuid, file uuid, kind text, ext text, size_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if ext not in ('pdf','txt','docx','epub','png','jpeg','webp') or ext is null
  or size_bytes is null or size_bytes not between 1 and
   (case when ext in ('png','jpeg','webp') then 15728640 else 26214400 end)
 then raise exception 'invalid file'; end if;
 perform pg_advisory_xact_lock(hashtext('direct-upload:'||person::text));
 if (select count(*) from operations.uploads where actor=person and bytes is not null and expires>now())>=12 then
  raise exception 'upload limit';
 end if;
 perform public.reserve_upload(project,person,file,kind);
 -- Storage capabilities remain valid for two hours. Retain failed reservations
 -- beyond that window so cleanup cannot allow a previously signed object to return.
 update operations.uploads set expires=now()+interval '3 hours',
 purpose=kind,extension=ext,bytes=size_bytes where fid=file;
end $$;

create function public.direct_upload_intent(project uuid, person uuid, file uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('registered',false,'bytes',u.bytes) from operations.uploads u
 where u.fid=file and u.pid=project and u.actor=person and not u.cleaning and u.expires>now() and u.bytes is not null
 union all
 select jsonb_build_object('registered',true,'bytes',f.bytes) from public.project_files f
 where f.id=file and f.project_id=project and f.uploader=person
$$;

create function public.finish_direct_upload(project uuid, person uuid, file uuid, stored_bytes integer)
returns void language plpgsql security definer set search_path='' as $$
declare intent operations.uploads;
begin
 perform 1 from public.projects where id=project for update;
 if exists(select from public.project_files where id=file and project_id=project and uploader=person and bytes=stored_bytes) then return; end if;
 select * into intent from operations.uploads where fid=file and pid=project and actor=person
  and not cleaning and expires>now() and bytes=stored_bytes;
 if not found then raise exception 'invalid upload'; end if;
 perform public.register_file(project,person,file,intent.purpose,intent.extension,stored_bytes,
   intent.purpose||' '||left(file::text,8)||'.'||intent.extension);
end $$;
revoke all on function public.begin_direct_upload(uuid,uuid,uuid,text,text,integer),
 public.direct_upload_intent(uuid,uuid,uuid),public.finish_direct_upload(uuid,uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.begin_direct_upload(uuid,uuid,uuid,text,text,integer),
 public.direct_upload_intent(uuid,uuid,uuid),public.finish_direct_upload(uuid,uuid,uuid,integer) to service_role;

create table operations.intake_buckets (
 source_key text not null check(source_key ~ '^[a-f0-9]{64}$'),
 window_start timestamptz not null,
 hits smallint not null default 1,
 primary key(source_key,window_start)
);
create function public.intake_allow(source text) returns boolean
language plpgsql security definer set search_path='' as $$
declare count_hits smallint;
begin
 insert into operations.intake_buckets(source_key,window_start)
 values(source,date_bin(interval '10 minutes',now(),timestamptz '2000-01-01 UTC'))
 on conflict(source_key,window_start) do update
 set hits=operations.intake_buckets.hits+1 where operations.intake_buckets.hits<12
 returning hits into count_hits;
 return count_hits is not null;
end $$;
create function public.prune_intake_limits() returns void
language sql security definer set search_path='' as $$
 delete from operations.intake_buckets where window_start < now()-interval '24 hours';
$$;
revoke all on function public.intake_allow(text),public.prune_intake_limits() from public,anon,authenticated;
grant execute on function public.intake_allow(text),public.prune_intake_limits() to service_role;

create function public.public_intake_summary() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.has_role('administrator') then raise exception 'denied'; end if;
 return jsonb_build_object(
  'quotes',(select count(*) from public.enquiries where submitted_by is null and created_at>=now()-interval '30 days' and request_kind='quote'),
  'consultations',(select count(*) from public.enquiries where submitted_by is null and created_at>=now()-interval '30 days' and request_kind='consultation'),
  'general',(select count(*) from public.enquiries where submitted_by is null and created_at>=now()-interval '30 days' and request_kind='general'),
  'public_applications',(select count(*) from public.submissions where confirmed_at>=now()-interval '30 days')
 );
end $$;
revoke all on function public.public_intake_summary() from public,anon,authenticated;
grant execute on function public.public_intake_summary() to authenticated;
commit;
