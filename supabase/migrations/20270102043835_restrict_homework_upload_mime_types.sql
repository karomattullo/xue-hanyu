do $$
declare
  updated_count integer;
begin
  update storage.buckets
     set allowed_mime_types = array['image/jpeg','image/png','image/webp']
   where id = 'homework'
     and public = false
     and file_size_limit = 10485760
     and allowed_mime_types is null;
  get diagnostics updated_count = row_count;
  if updated_count <> 1 then
    raise exception 'Expected to update exactly the private 10 MB homework bucket with unrestricted MIME types; updated % rows', updated_count;
  end if;
end $$;
