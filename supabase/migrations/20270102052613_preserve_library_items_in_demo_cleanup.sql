create or replace function public.admin_remove_demo_content()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  delete from public.exercises where is_demo;
  delete from public.questions where is_demo;
  delete from public.presentations where is_demo;
  delete from public.vocabulary_items where is_demo;
  delete from public.grammar_points where is_demo;
  delete from public.dictionary_entries where is_demo;
  delete from public.characters where is_demo;
  delete from public.video_lessons where is_demo;
  -- Library records are intentionally preserved; cleanup must never delete them.
  delete from public.culture_articles where is_demo;
  delete from public.lessons where is_demo;
  delete from public.units where is_demo;
  delete from public.courses where is_demo;
  perform app.write_audit('demo.remove', 'content', null, null);
end
$function$;
