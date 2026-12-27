-- 0022: Pro homework submissions and lesson progression approval.
create table public.homework_assignments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  instructions_i18n jsonb check (app.valid_i18n(instructions_i18n)),
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index homework_assignments_lesson_idx on public.homework_assignments(lesson_id,status);
alter table public.homework_assignments enable row level security;
create policy homework_assignments_read on public.homework_assignments for select to authenticated
  using ((status = 'published' and app.user_is_premium((select auth.uid()))) or app.is_super_admin());
create policy homework_assignments_admin on public.homework_assignments for all to authenticated
  using (app.is_super_admin()) with check (app.is_super_admin());
grant select, insert, update, delete on public.homework_assignments to authenticated;

create table public.homework_submissions (
  id bigint generated always as identity primary key,
  assignment_id uuid not null references public.homework_assignments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer_text text,
  file_path text,
  status text not null default 'submitted' check (status in ('submitted','approved','needs_revision')),
  admin_feedback text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id),
  check (nullif(trim(coalesce(answer_text,'')), '') is not null or file_path is not null)
);
create index homework_submissions_user_idx on public.homework_submissions(user_id,submitted_at desc);
create index homework_submissions_assignment_idx on public.homework_submissions(assignment_id,status);
alter table public.homework_submissions enable row level security;
create policy homework_submissions_read on public.homework_submissions for select to authenticated
  using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.homework_submissions from anon, authenticated;
grant select on public.homework_submissions to authenticated;

insert into storage.buckets(id,name,public,file_size_limit)
values ('homework','homework',false,10485760)
on conflict (id) do update set public=false, file_size_limit=10485760;

create policy homework_objects_read on storage.objects for select to authenticated
  using (bucket_id='homework' and ((storage.foldername(name))[1]=(select auth.uid())::text or app.is_super_admin()));
create policy homework_objects_own_insert on storage.objects for insert to authenticated
  with check (bucket_id='homework' and (storage.foldername(name))[1]=(select auth.uid())::text
    and (storage.foldername(name))[2]='homework' and app.current_is_premium());

create or replace function public.submit_homework(p_assignment uuid, p_answer text default null, p_file_path text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id bigint; v_answer text := nullif(trim(coalesce(p_answer,'')), '');
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not app.user_is_premium(v_uid) then raise exception 'PREMIUM_REQUIRED'; end if;
  if not exists (select 1 from public.homework_assignments where id=p_assignment and status='published') then
    raise exception 'HOMEWORK_NOT_AVAILABLE';
  end if;
  if v_answer is null and p_file_path is null then raise exception 'EMPTY_SUBMISSION'; end if;
  if p_file_path is not null and p_file_path not like v_uid::text || '/homework/' || p_assignment::text || '/%' then
    raise exception 'INVALID_FILE_PATH';
  end if;
  insert into public.homework_submissions(assignment_id,user_id,answer_text,file_path)
  values (p_assignment,v_uid,v_answer,p_file_path) returning id into v_id;
  return v_id;
end $$;

create or replace function public.admin_review_homework(p_submission bigint, p_status text, p_feedback text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('approved','needs_revision') then raise exception 'BAD_STATUS'; end if;
  update public.homework_submissions
     set status=p_status, admin_feedback=nullif(trim(coalesce(p_feedback,'')), ''),
         reviewed_at=now(), reviewed_by=auth.uid()
   where id=p_submission;
  if not found then raise exception 'SUBMISSION_NOT_FOUND'; end if;
end $$;

create or replace function app.homework_ok(p_user uuid, p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not app.user_is_premium(p_user) or not exists (
    select 1 from public.homework_assignments a
    where a.lesson_id=p_lesson and a.status='published'
      and not exists (
        select 1 from public.homework_submissions s
        where s.assignment_id=a.id and s.user_id=p_user and s.status='approved'
      )
  );
$$;

create or replace function app.lesson_ok(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_lesson is null or app.is_super_admin() or exists (
    select 1 from public.lessons l
    where l.id=p_lesson and l.status='published' and app.can_access(l.access_level)
      and not exists (
        select 1 from public.lessons prev
        join public.units pu on pu.id=prev.unit_id
        join public.courses pc on pc.id=pu.course_id
        join public.units cu on cu.id=l.unit_id
        join public.courses cc on cc.id=cu.course_id
        where pc.level_id=cc.level_id and pc.status='published' and pu.status='published' and prev.status='published'
          and (pc.sort_order,pu.sort_order,prev.sort_order,prev.id) < (cc.sort_order,cu.sort_order,l.sort_order,l.id)
          and not app.homework_ok((select auth.uid()),prev.id)
      )
  );
$$;

create or replace function public.complete_lesson(p_lesson uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_level_id uuid;
  v_lvl int;
  v_cur int;
  v_course_order int;
  v_unit_order int;
  v_lesson_order int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select c.level_id, hl.level, c.sort_order, u.sort_order, l.sort_order
    into v_level_id, v_lvl, v_course_order, v_unit_order, v_lesson_order
  from public.lessons l
  join public.units u on u.id = l.unit_id
  join public.courses c on c.id = u.course_id
  join public.hsk_levels hl on hl.id = c.level_id
  where l.id = p_lesson and l.status = 'published'
    and u.status = 'published' and c.status = 'published'
    and app.can_access(l.access_level);
  if not found then raise exception 'LESSON_NOT_AVAILABLE'; end if;

  select hl.level into v_cur
  from public.student_level_state s
  join public.hsk_levels hl on hl.id = s.current_level_id
  where s.user_id = v_uid;
  if v_cur is null then raise exception 'LEVEL_STATE_MISSING'; end if;
  if v_lvl > v_cur then raise exception 'LEVEL_LOCKED'; end if;
  if not app.homework_ok(v_uid,p_lesson) then raise exception 'HOMEWORK_NOT_APPROVED'; end if;

  if exists (
    select 1
    from public.lessons prev
    join public.units pu on pu.id = prev.unit_id
    join public.courses pc on pc.id = pu.course_id
    where pc.level_id = v_level_id and pc.status = 'published'
      and pu.status = 'published' and prev.status = 'published'
      and app.can_access(prev.access_level)
      and (pc.sort_order, pu.sort_order, prev.sort_order, prev.id)
          < (v_course_order, v_unit_order, v_lesson_order, p_lesson)
      and not exists (
        select 1 from public.student_progress sp
        where sp.user_id = v_uid and sp.lesson_id = prev.id and sp.status = 'completed'
      )
  ) then
    raise exception 'PREVIOUS_LESSONS_INCOMPLETE';
  end if;

  insert into public.student_progress(user_id, lesson_id, status, completed_at)
  values (v_uid, p_lesson, 'completed', now())
  on conflict (user_id, lesson_id) do update
    set status = 'completed',
        completed_at = case when public.student_progress.status = 'completed'
          then public.student_progress.completed_at else now() end;

  perform app.award_xp(v_uid, app.setting_num('xp.lesson', 10)::int, 'lesson_completed',
    'lesson:' || v_uid || ':' || p_lesson);
  perform app.touch_streak(v_uid);
  perform app.check_badges(v_uid);
end $$;

revoke all on function public.submit_homework(uuid,text,text), public.admin_review_homework(bigint,text,text) from public,anon;
grant execute on function public.submit_homework(uuid,text,text), public.admin_review_homework(bigint,text,text) to authenticated;
grant execute on function app.homework_ok(uuid,uuid) to authenticated;
