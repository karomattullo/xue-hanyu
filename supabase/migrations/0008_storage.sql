-- 0008: private storage buckets + object policies
insert into storage.buckets(id, name, public, file_size_limit) values
  ('presentations','presentations', false, 52428800),
  ('videos','videos', false, 524288000),
  ('audio','audio', false, 52428800),
  ('library','library', false, 52428800),
  ('images','images', false, 5242880),
  ('avatars','avatars', false, 2097152),
  ('speaking','speaking', false, 10485760)
on conflict (id) do nothing;

create or replace function app.can_read_object(p_bucket text, p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_first text := split_part(p_name, '/', 1);
begin
  if app.is_super_admin() then return true; end if;
  if p_bucket in ('avatars','images') then return true; end if;
  if p_bucket = 'speaking' then return v_first = (select auth.uid())::text; end if;
  if p_bucket = 'presentations' then
    return exists (select 1 from public.presentation_files f join public.presentations p on p.id = f.presentation_id
      where f.storage_path = p_name and p.status = 'published' and app.can_access(p.access_level)
        and (f.kind <> 'original_pptx' or p.allow_download));
  end if;
  if p_bucket = 'videos' then
    return exists (select 1 from public.video_lessons v where v.storage_path = p_name and v.status = 'published' and app.can_access(v.access_level));
  end if;
  if p_bucket = 'library' then
    return exists (select 1 from public.library_items i where i.id::text = v_first and i.status = 'published' and app.can_access(i.access_level));
  end if;
  if p_bucket = 'audio' then
    if v_first = 'public' then return true; end if;
    if v_first = 'library' then
      return exists (select 1 from public.library_items i where i.id::text = split_part(p_name, '/', 2) and i.status = 'published' and app.can_access(i.access_level));
    end if;
    if v_first = 'lesson' then return app.lesson_ok(split_part(p_name, '/', 2)::uuid); end if;
  end if;
  return false;
exception when others then return false;
end $$;
grant execute on function app.can_read_object(text, text) to authenticated;

create policy objects_read on storage.objects for select to authenticated using (app.can_read_object(bucket_id, name));
create policy objects_admin_write on storage.objects for all to authenticated
  using (bucket_id in ('presentations','videos','audio','library','images') and app.is_super_admin())
  with check (bucket_id in ('presentations','videos','audio','library','images') and app.is_super_admin());
create policy objects_own_write on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','speaking') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy objects_own_update on storage.objects for update to authenticated
  using (bucket_id in ('avatars','speaking') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy objects_own_delete on storage.objects for delete to authenticated
  using (bucket_id in ('avatars','speaking') and (storage.foldername(name))[1] = (select auth.uid())::text);
