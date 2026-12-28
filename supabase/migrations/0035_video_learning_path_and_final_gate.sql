-- 0035: Include linked videos in rule-based paths and require them before the final exam.
create or replace function app.generate_path(p_user uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_path uuid;
  v_level uuid;
  v_cur int;
  v_rec int;
  v_today date := app.app_day();
  v_due int;
  v_note text;
  v_pos int;
begin
  select s.current_level_id, hl.level into v_level, v_cur
  from public.student_level_state s
  join public.hsk_levels hl on hl.id = s.current_level_id
  where s.user_id = p_user;
  select estimated_level into v_rec from public.learning_profiles where user_id = p_user;
  v_note := 'Remaining lessons and linked videos of your current verified level, one task per day.';
  if v_rec is not null and v_rec > v_cur then
    v_note := v_note || ' Placement suggested HSK ' || v_rec || ', but every level must still be completed and its final exam passed before the next one opens.';
  end if;
  update public.learning_paths set status = 'superseded' where user_id = p_user and status = 'active';
  insert into public.learning_paths(user_id, generated_by, rationale)
  values (p_user, 'rules', v_note) returning id into v_path;

  insert into public.learning_path_items(path_id, position, item_type, item_id, label, scheduled_for)
  select v_path, row_number() over (order by c.sort_order, u.sort_order, l.sort_order),
         'lesson', l.id, coalesce(l.title_i18n ->> 'tg', l.title_i18n ->> 'en'),
         v_today + (row_number() over (order by c.sort_order, u.sort_order, l.sort_order) - 1)::int
  from public.lessons l
  join public.units u on u.id = l.unit_id and u.status = 'published'
  join public.courses c on c.id = u.course_id and c.status = 'published' and c.level_id = v_level
  where l.status = 'published'
    and not exists (select 1 from public.student_progress sp where sp.user_id = p_user and sp.lesson_id = l.id);

  select coalesce(max(position), 0) into v_pos
  from public.learning_path_items where path_id = v_path;
  insert into public.learning_path_items(path_id, position, item_type, item_id, label, scheduled_for)
  select v_path, v_pos + row_number() over (order by v.sort_order, v.created_at),
         'video', v.id, coalesce(v.title_i18n ->> 'tg', v.title_i18n ->> 'en'),
         v_today + (v_pos + row_number() over (order by v.sort_order, v.created_at) - 1)::int
  from public.video_lessons v
  where v.status = 'published' and v.level_id = v_level
    and not exists (select 1 from public.video_progress vp where vp.user_id = p_user and vp.video_id = v.id and vp.completed);

  select count(*) into v_due from public.review_schedule where user_id = p_user and due_at <= now();
  if v_due > 0 then
    insert into public.learning_path_items(path_id, position, item_type, label, scheduled_for)
    values (v_path, 0, 'review', v_due || ' words to review', v_today);
  end if;
  return v_path;
end;
$$;

create or replace function app.guard_final_exam_video_completion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.exam_type = 'final' and exists (
    select 1 from public.video_lessons v
    where v.status = 'published' and v.level_id = new.level_id
      and not exists (
        select 1 from public.video_progress vp
        where vp.user_id = new.user_id and vp.video_id = v.id and vp.completed
      )
  ) then
    raise exception 'VIDEOS_INCOMPLETE';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_final_exam_video_completion on public.exam_attempts;
create trigger guard_final_exam_video_completion
before insert on public.exam_attempts
for each row execute function app.guard_final_exam_video_completion();
