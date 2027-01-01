-- Allow anonymous visitors to read only the public homepage banner setting.
-- RLS keeps every other app_settings row inaccessible to anon.
grant select on table public.app_settings to anon;
drop policy if exists app_settings_public_banner_read on public.app_settings;
create policy app_settings_public_banner_read
  on public.app_settings
  for select
  to anon
  using (key = 'site.banner');
