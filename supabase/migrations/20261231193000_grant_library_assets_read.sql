-- Allow signed-in students to read library asset metadata.
-- Row visibility remains restricted by the existing library_assets_read RLS policy.
grant select on table public.library_assets to authenticated;
