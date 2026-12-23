begin;
create view public.publications with (security_barrier=true) as
with live as (
 select e.* from public.entries e left join public.submissions s on s.id=e.submission_id
 where e.status='published' and not e.revoked and e.starts<=now() and (e.rights_until is null or e.rights_until>now())
 and (e.kind='blog' and e.published_on<=current_date or s.permission and s.state='approved')
)
select e.kind,e.slug,e.title,e.body,e.byline,e.link,e.genre,e.format,e.category,e.published_on,a.slug author_slug,
 case when e.ends>now() then e.slot end slot,
 case when e.published_on>current_date then 'upcoming' when e.published_on>=current_date-30 then 'new' end release,
 e.search from live e left join live a on a.id=e.author_id
 where e.author_id is null or a.id is not null;
revoke all on public.publications from public,anon,authenticated;
grant select on public.publications to anon,authenticated;
commit;
