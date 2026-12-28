-- 0033: Admin-uploaded PDF books and readers in the Library.
create table if not exists public.library_assets (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null unique references public.library_items(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);
alter table public.library_assets enable row level security;
drop policy if exists library_assets_read on public.library_assets;
create policy library_assets_read on public.library_assets for select to authenticated using (
  exists (select 1 from public.library_items i where i.id = item_id and i.status = 'published' and app.can_access(i.access_level))
  or app.is_super_admin()
);
drop policy if exists library_assets_admin on public.library_assets;
create policy library_assets_admin on public.library_assets for all to authenticated
  using (app.is_super_admin()) with check (app.is_super_admin());
