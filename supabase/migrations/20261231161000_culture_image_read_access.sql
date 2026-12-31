create or replace function app.can_read_object(p_bucket text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare v_first text := split_part(p_name, '/', 1);
begin
  if app.is_super_admin() then return true; end if;
  if p_bucket = 'avatars' then return true; end if;
  if p_bucket = 'images' then
    return exists (
      select 1 from public.culture_articles a
      where a.status = 'published' and a.image_path = p_name
        and app.can_access(a.access_level)
    ) or exists (
      select 1 from public.questions q
      where q.status = 'published' and q.prompt ->> 'image_path' = p_name
        and (
          (q.pool in ('practice','culture') and exists (
            select 1 from public.exercises e
            where e.id = q.exercise_id and e.status = 'published'
              and app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level)
              and (not app.skill_requires_premium(q.skill) or app.current_is_premium())
          ))
          or exists (
            select 1 from public.exam_attempt_questions aq
            join public.exam_attempts a on a.id = aq.attempt_id
            where aq.question_id = q.id and a.user_id = (select auth.uid())
              and a.status in ('in_progress','grading','graded')
          )
        )
    );
  end if;
  if p_bucket = 'speaking' then return v_first = (select auth.uid())::text; end if;
  if p_bucket = 'presentations' then
    return exists (select 1 from public.presentation_files f join public.presentations p on p.id = f.presentation_id
      where f.storage_path = p_name and p.status = 'published'
        and app.lesson_ok(p.lesson_id) and app.can_access(p.access_level)
        and (f.kind <> 'original_pptx' or p.allow_download));
  end if;
  if p_bucket = 'videos' then
    return exists (select 1 from public.video_assets a join public.video_lessons v on v.id = a.video_id
      where a.storage_path = p_name and app.can_view_video(v.id));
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
end $function$;
