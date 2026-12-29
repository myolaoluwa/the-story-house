begin;

insert into storage.buckets(id,name,public,file_size_limit)
values
  ('story-portfolio-quarantine','story-portfolio-quarantine',false,15728640),
  ('story-portfolio','story-portfolio',true,15728640)
on conflict (id) do update set
  public=excluded.public,
  file_size_limit=excluded.file_size_limit;

create table public.portfolio_items(
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check(length(trim(title)) between 2 and 150),
  description text not null check(length(trim(description)) between 20 and 1200),
  genre text not null default '',
  service text not null default '',
  kind text not null check(kind in ('book_cover','book_interior','illustration','campaign_asset','other')),
  status public.content_status not null default 'draft',
  rights_status text not null default 'pending' check(rights_status in ('pending','approved','rejected')),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portfolio_assets(
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolio_items(id) on delete cascade,
  storage_key text unique not null,
  public_key text,
  file_name text not null,
  mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
  bytes integer not null check(bytes between 1 and 15728640),
  alt_text text not null check(length(trim(alt_text)) between 5 and 300),
  scan_status public.scan_status not null default 'pending',
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);

alter table public.portfolio_items enable row level security;
alter table public.portfolio_assets enable row level security;
revoke all on public.portfolio_items,public.portfolio_assets from public,anon,authenticated;
grant select on public.portfolio_items,public.portfolio_assets to anon,authenticated;

create policy portfolio_items_public_read on public.portfolio_items
  for select to anon,authenticated
  using(status='published' and rights_status='approved');
create policy portfolio_assets_public_read on public.portfolio_assets
  for select to anon,authenticated
  using(status='published' and scan_status='clean');

create policy portfolio_public_read on storage.objects
  for select to anon,authenticated
  using(bucket_id='story-portfolio');

create index portfolio_items_status on public.portfolio_items(status,updated_at desc);
create index portfolio_assets_item on public.portfolio_assets(portfolio_id,status);

commit;
