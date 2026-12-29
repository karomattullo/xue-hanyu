-- 0023: expose the homework progression gate to the lesson UI and enforce it on submissions.
create or replace function public.can_open_lesson(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.lesson_ok(p_lesson);
$$;
revoke all on function public.can_open_lesson(uuid) from public, anon;
grant execute on function public.can_open_lesson(uuid) to authenticated;

drop policy if exists homework_assignments_read on public.homework_assignments;
create policy homework_assignments_read on public.homework_assignments for select to authenticated
  using (
    (status = 'published' and app.user_is_premium((select auth.uid())) and app.lesson_ok(lesson_id))
    or app.is_super_admin()
  );

create or replace function public.submit_homework(p_assignment uuid, p_answer text default null, p_file_path text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id bigint; v_answer text := nullif(trim(coalesce(p_answer,'')), ''); v_lesson uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not app.user_is_premium(v_uid) then raise exception 'PREMIUM_REQUIRED'; end if;
  select lesson_id into v_lesson from public.homework_assignments where id=p_assignment and status='published';
  if not found then raise exception 'HOMEWORK_NOT_AVAILABLE'; end if;
  if not app.lesson_ok(v_lesson) then raise exception 'LESSON_LOCKED'; end if;
  if v_answer is null and p_file_path is null then raise exception 'EMPTY_SUBMISSION'; end if;
  if p_file_path is not null and p_file_path not like v_uid::text || '/homework/' || p_assignment::text || '/%' then
    raise exception 'INVALID_FILE_PATH';
  end if;
  insert into public.homework_submissions(assignment_id,user_id,answer_text,file_path)
  values (p_assignment,v_uid,v_answer,p_file_path) returning id into v_id;
  return v_id;
end $$;
