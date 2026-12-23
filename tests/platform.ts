// Minimal platform schemas for local PostgreSQL policy tests. No external Auth or Storage calls.
export const platform=`
alter table auth.users add column email text, add column email_confirmed_at timestamptz;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant usage on schema storage to anon,authenticated;
grant select,insert on storage.objects to anon,authenticated;
create policy test_permissive on storage.objects for all using(true) with check(true);
`
