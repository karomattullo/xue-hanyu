-- Enforce profile visibility for avatar paths in community and Storage.
-- Private profiles keep their avatar path only in profiles; community readers
-- cannot retrieve the path, and Storage blocks reads by other learners.

create or replace function app.sync_community_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'DELETE' then
    delete from public.community_authors where id = old.id;
    return old;
  end if;

  insert into public.community_authors(id, display_name, avatar_path)
  values (
    new.id,
    new.display_name,
    case
      when exists (
        select 1 from public.user_settings us
        where us.user_id = new.id and us.privacy_profile_visible is true
      ) then new.avatar_path
      else null
    end
  )
  on conflict (id) do update
    set display_name = excluded.display_name,
        avatar_path = excluded.avatar_path;

  return new;
end
$function$;

create or replace function app.sync_community_author_privacy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'DELETE' then
    update public.community_authors
      set avatar_path = null
      where id = old.user_id;
    return old;
  end if;

  update public.community_authors ca
    set avatar_path = case
      when new.privacy_profile_visible is true then p.avatar_path
      else null
    end
  from public.profiles p
  where p.id = new.user_id
    and ca.id = new.user_id;

  return new;
end
$function$;

drop trigger if exists user_settings_sync_community_author_privacy
  on public.user_settings;
create trigger user_settings_sync_community_author_privacy
  after insert or update on public.user_settings
  for each row execute function app.sync_community_author_privacy();

drop trigger if exists user_settings_clear_community_author_avatar
  on public.user_settings;
create trigger user_settings_clear_community_author_avatar
  after delete on public.user_settings
  for each row execute function app.sync_community_author_privacy();

update public.community_authors ca
set avatar_path = case
  when coalesce(us.privacy_profile_visible, false) is true then p.avatar_path
  else null
end
from public.profiles p
left join public.user_settings us on us.user_id = p.id
where ca.id = p.id;

create or replace function app.can_read_object(p_bucket text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_first text := split_part(p_name, '/', 1);
begin
  if app.is_super_admin() then return true; end if;

  if p_bucket = 'avatars' then
    return v_first = (select auth.uid())::text
      or exists (
        select 1
        from public.user_settings us
        where us.user_id::text = v_first
          and us.privacy_profile_visible is true
      );
  end if;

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

  if p_bucket = 'speaking' then
    return v_first = (select auth.uid())::text;
  end if;

  if p_bucket = 'presentations' then
    return exists (
      select 1 from public.presentation_files f
      join public.presentations p on p.id = f.presentation_id
      where f.storage_path = p_name and p.status = 'published'
        and app.lesson_ok(p.lesson_id) and app.can_access(p.access_level)
        and (f.kind <> 'original_pptx' or p.allow_download)
    );
  end if;

  if p_bucket = 'videos' then
    return exists (
      select 1 from public.video_assets a
      join public.video_lessons v on v.id = a.video_id
      where a.storage_path = p_name and app.can_view_video(v.id)
    );
  end if;

  if p_bucket = 'library' then
    return exists (
      select 1 from public.library_items i
      where i.id::text = v_first and i.status = 'published'
        and app.can_access(i.access_level)
    );
  end if;

  if p_bucket = 'audio' then
    if v_first = 'public' then return true; end if;
    if v_first = 'library' then
      return exists (
        select 1 from public.library_items i
        where i.id::text = split_part(p_name, '/', 2)
          and i.status = 'published' and app.can_access(i.access_level)
      );
    end if;
    if v_first = 'lesson' then
      return app.lesson_ok(split_part(p_name, '/', 2)::uuid);
    end if;
  end if;

  return false;
exception when others then
  return false;
end
$function$;
