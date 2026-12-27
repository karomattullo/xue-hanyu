-- 0013: security and progression hardening
-- Safe to apply after 0012. Does not alter existing user data.

-- Premium subscription display must not advertise a future subscription as active.
create or replace function public.my_entitlements() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'premium', app.user_is_premium((select auth.uid())),
    'premium_until', (select max(s.ends_at) from public.subscriptions s
      where s.user_id = (select auth.uid()) and s.status = 'active'
        and s.starts_at <= now() and s.ends_at > now()),
    'is_admin', app.is_super_admin());
$$;

-- Images referenced by questions follow the same access rules as the question.
-- Avatars remain readable to signed-in users; arbitrary image objects do not.
create or replace function app.can_read_object(p_bucket text, p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_first text := split_part(p_name, '/', 1);
begin
  if app.is_super_admin() then return true; end if;
  if p_bucket = 'avatars' then return true; end if;
  if p_bucket = 'images' then
    return exists (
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
      where a.storage_path = p_name and v.status = 'published' and app.can_access(v.access_level));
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

-- A lesson is readable/completable only when it is in the current or a previous HSK
-- level and every earlier published lesson the student can access is completed.
create or replace function app.lesson_ok(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_lesson is not null and (
    app.is_super_admin()
    or exists (
      select 1
      from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
      join public.hsk_levels target_level on target_level.id = c.level_id
      join public.student_level_state state on state.user_id = (select auth.uid())
      join public.hsk_levels current_level on current_level.id = state.current_level_id
      where l.id = p_lesson and l.status = 'published'
        and u.status = 'published' and c.status = 'published'
        and app.can_access(l.access_level)
        and target_level.level <= current_level.level
        and not exists (
          select 1
          from public.lessons prev
          join public.units pu on pu.id = prev.unit_id
          join public.courses pc on pc.id = pu.course_id
          where pc.level_id = c.level_id and pc.status = 'published'
            and pu.status = 'published' and prev.status = 'published'
            and app.can_access(prev.access_level)
            and (pc.sort_order, pu.sort_order, prev.sort_order, prev.id)
                < (c.sort_order, u.sort_order, l.sort_order, l.id)
            and not exists (
              select 1 from public.student_progress sp
              where sp.user_id = (select auth.uid())
                and sp.lesson_id = prev.id and sp.status = 'completed'
            )
        )
    )
  );
$$;

-- Lesson metadata itself must not reveal locked lesson rows through direct table reads.
drop policy if exists lessons_read on public.lessons;
create policy lessons_read on public.lessons for select to authenticated
  using (app.lesson_ok(id) or app.is_super_admin());

-- Presentation metadata and files follow their parent lesson's unlock state.
drop policy if exists presentations_read on public.presentations;
create policy presentations_read on public.presentations for select to authenticated
  using ((status = 'published' and app.lesson_ok(lesson_id) and app.can_access(access_level)) or app.is_super_admin());
drop policy if exists pfiles_read on public.presentation_files;
create policy pfiles_read on public.presentation_files for select to authenticated
  using (
    exists (select 1 from public.presentations p where p.id = presentation_id
      and p.status = 'published' and app.lesson_ok(p.lesson_id) and app.can_access(p.access_level))
    or app.is_super_admin()
  );

-- XP must still update if a user's stats row was missing for any reason.
create or replace function app.award_xp(p_user uuid, p_amount int, p_reason text, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_total int; v_lvl int; v_cap numeric := app.setting_num('xp.daily_cap', 0); v_today numeric; v_amt int := p_amount;
begin
  if p_user is null or v_amt is null or v_amt <= 0 then return; end if;
  if v_cap > 0 then
    select coalesce(sum(amount), 0) into v_today from public.xp_transactions
      where user_id = p_user and app.app_day(created_at) = app.app_day();
    v_amt := least(v_amt, greatest(0, v_cap - v_today))::int;
    if v_amt <= 0 then return; end if;
  end if;
  insert into public.user_stats(user_id) values (p_user) on conflict (user_id) do nothing;
  insert into public.xp_transactions(user_id, amount, reason, idempotency_key)
    values (p_user, v_amt, p_reason, p_key) on conflict (idempotency_key) do nothing;
  if not found then return; end if;
  update public.user_stats set xp_total = xp_total + v_amt, updated_at = now()
    where user_id = p_user returning xp_total into v_total;
  select coalesce(max(level), 1) into v_lvl from public.student_levels where min_xp <= v_total;
  update public.user_stats set student_level = v_lvl where user_id = p_user;
end $$;

-- Do not permit a second exam while the previous attempt is awaiting manual grading.
drop index if exists public.exam_one_active;
create unique index exam_one_active on public.exam_attempts(user_id, exam_type)
  where status in ('in_progress','grading');

create or replace function public.start_exam_attempt(p_type public.exam_type, p_level uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); bp public.exam_blueprints; v_id uuid; v_sec jsonb; v_q uuid; v_cnt int; v_pos int := 0;
        v_cur uuid; v_curlvl int; v_lvl int; v_level uuid := p_level; v_scope text;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  update public.exam_attempts set status = 'expired' where user_id = v_uid and status = 'in_progress' and expires_at is not null and expires_at < now();
  if exists (select 1 from public.exam_attempts where user_id = v_uid and exam_type = p_type and status in ('in_progress','grading')) then raise exception 'ATTEMPT_ACTIVE'; end if;
  if p_type = 'placement' then v_level := null; end if;
  if p_type in ('mock','progress','final') and v_level is null then raise exception 'LEVEL_REQUIRED'; end if;
  select s.current_level_id, hl.level into v_cur, v_curlvl from public.student_level_state s join public.hsk_levels hl on hl.id = s.current_level_id where s.user_id = v_uid;
  if p_type in ('mock','progress','final') then
    select level into v_lvl from public.hsk_levels where id = v_level;
    if v_lvl is null or v_lvl > v_curlvl then raise exception 'NOT_CURRENT_LEVEL'; end if;   -- no exams for locked levels
  end if;
  if p_type = 'final' then
    if v_cur is distinct from v_level then raise exception 'NOT_CURRENT_LEVEL'; end if;
    if exists (select 1 from public.level_completions where user_id = v_uid and level_id = v_level) then raise exception 'LEVEL_ALREADY_COMPLETED'; end if;
    v_scope := coalesce(app.setting('exam.eligibility_scope') #>> '{}', 'all');
    if not exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
                   where c.level_id = v_level and l.status = 'published' and u.status = 'published' and c.status = 'published') then raise exception 'NO_LESSONS'; end if;
    if exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
               where c.level_id = v_level and l.status = 'published' and u.status = 'published' and c.status = 'published'
                 and (v_scope = 'all' or app.can_access(l.access_level))
                 and not exists (select 1 from public.student_progress sp where sp.user_id = v_uid and sp.lesson_id = l.id and sp.status = 'completed')) then
      raise exception 'LESSONS_INCOMPLETE';
    end if;
    if exists (select 1 from public.exam_attempts where user_id = v_uid and exam_type = 'final' and level_id = v_level and attempt_date = app.app_day()
               and (status <> 'expired' or coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'exam.abandoned_counts'), true))) then
      raise exception 'DAILY_LIMIT';
    end if;
  end if;
  select * into bp from public.exam_blueprints where exam_type = p_type and status = 'published' and level_id is not distinct from v_level order by created_at desc limit 1;
  if not found then raise exception 'NO_BLUEPRINT'; end if;
  insert into public.exam_attempts(user_id, exam_type, level_id, blueprint_id, expires_at, attempt_date)
  values (v_uid, p_type, v_level, bp.id, case when bp.duration_minutes is null then null else now() + make_interval(mins => bp.duration_minutes) end, app.app_day())
  returning id into v_id;
  if p_type <> 'placement' then
    for v_sec in select jsonb_array_elements(bp.sections) loop
      v_cnt := 0;
      for v_q in select q.id from public.questions q where q.status = 'published' and q.skill = (v_sec ->> 'skill')::public.skill
                    and q.pool = coalesce(v_sec ->> 'pool', p_type::text) and (q.level_id is null or q.level_id = v_level)
                  order by random() limit (v_sec ->> 'count')::int loop
        v_pos := v_pos + 1; v_cnt := v_cnt + 1;
        insert into public.exam_attempt_questions(attempt_id, question_id, position, section) values (v_id, v_q, v_pos, (v_sec ->> 'skill')::public.skill);
      end loop;
      if v_cnt < (v_sec ->> 'count')::int then raise exception 'EXAM_NOT_READY'; end if;
    end loop;
  end if;
  return v_id;
end $$;

-- Completing a lesson is the authoritative progression action: parents must be published,
-- and all earlier accessible lessons in the same HSK level must already be completed.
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

-- Grading RPCs must not overwrite an already finalised, non-provisional result.
create or replace function public.admin_grade_answer(p_attempt uuid, p_question uuid, p_rubric jsonb, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.exam_answers; q public.questions; a public.exam_attempts; v_score numeric;
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  select * into a from public.exam_attempts where id = p_attempt for update;
  if not found or (a.status <> 'grading' and not (a.status = 'graded' and a.provisional)) then
    raise exception 'ATTEMPT_NOT_GRADEABLE';
  end if;
  select * into x from public.exam_answers
    where attempt_id = p_attempt and question_id = p_question and needs_review and score is null for update;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  select * into q from public.questions where id = p_question;
  v_score := app.rubric_score(q.type, p_rubric, x.max_score);
  update public.exam_answers set rubric = p_rubric, score = v_score,
    is_correct = (v_score >= x.max_score * 0.6), feedback = p_feedback, graded_by = 'admin'
    where attempt_id = p_attempt and question_id = p_question and score is null;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  perform app.finalize_attempt(p_attempt);
  perform app.write_audit('exam.grade', 'exam_attempts', p_attempt::text,
    jsonb_build_object('question', p_question, 'score', v_score, 'rubric', p_rubric));
end $$;

create or replace function public.ai_set_rubric(p_attempt uuid, p_question uuid, p_rubric jsonb, p_feedback text) returns text
language plpgsql security definer set search_path = '' as $$
declare x public.exam_answers; q public.questions; a public.exam_attempts; v_score numeric; v_mode text;
begin
  select * into a from public.exam_attempts where id = p_attempt for update;
  if not found or not app.user_is_premium(a.user_id) then raise exception 'PREMIUM_REQUIRED'; end if;
  if a.status <> 'grading' and not (a.status = 'graded' and a.provisional) then
    raise exception 'ATTEMPT_NOT_GRADEABLE';
  end if;
  select * into x from public.exam_answers
    where attempt_id = p_attempt and question_id = p_question and needs_review and score is null for update;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  select * into q from public.questions where id = p_question;
  if q.type <> 'free_writing' then raise exception 'AI_CANNOT_GRADE_THIS_TYPE'; end if;
  v_score := app.rubric_score(q.type, p_rubric, x.max_score);
  update public.exam_answers set ai_rubric = p_rubric, ai_feedback = p_feedback
    where attempt_id = p_attempt and question_id = p_question and score is null;
  v_mode := coalesce(app.setting('exam.writing_grader') #>> '{}', 'admin');
  if v_mode = 'ai' and a.exam_type <> 'final' then
    update public.exam_answers set rubric = p_rubric, score = v_score,
      is_correct = (v_score >= x.max_score * 0.6), feedback = p_feedback, graded_by = 'ai'
      where attempt_id = p_attempt and question_id = p_question and score is null;
    if found then
      perform app.finalize_attempt(p_attempt);
      return 'applied';
    end if;
  end if;
  return 'suggestion';
end $$;

-- Quotas are hard limits, including the configured value zero.
create or replace function app.consume_ai_message(p_user uuid, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_used int;
begin
  if not app.user_is_premium(p_user) then raise exception 'PREMIUM_REQUIRED'; end if;
  if p_user is null or p_limit is null or p_limit < 1 then return null; end if;
  insert into public.ai_usage(user_id, usage_date, messages_used)
    values (p_user, app.app_day(), 1)
  on conflict (user_id, usage_date) do update
    set messages_used = public.ai_usage.messages_used + 1
    where public.ai_usage.messages_used < p_limit
  returning messages_used into v_used;
  return v_used;
end $$;

create or replace function public.consume_feature(p_user uuid, p_feature text, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_used int;
begin
  if not app.user_is_premium(p_user) then raise exception 'PREMIUM_REQUIRED'; end if;
  if p_user is null or p_feature not in ('writing','speaking','tts') then raise exception 'BAD_FEATURE'; end if;
  if p_limit is null or p_limit < 1 then return null; end if;
  insert into public.feature_usage(user_id, usage_date, feature, used)
    values (p_user, app.app_day(), p_feature, 1)
  on conflict (user_id, usage_date, feature) do update
    set used = public.feature_usage.used + 1
    where public.feature_usage.used < p_limit
  returning used into v_used;
  return v_used;
end $$;

create or replace function public.hit_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_start timestamptz;
  v_hits int;
begin
  if p_key is null or length(p_key) < 1 or length(p_key) > 200
     or p_max is null or p_max < 1 or p_window_seconds is null or p_window_seconds < 1 then
    raise exception 'BAD_RATE_LIMIT_ARGUMENTS';
  end if;
  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_limits(key, window_start, hits) values (p_key, v_start, 1)
  on conflict (key, window_start) do update
    set hits = public.rate_limits.hits + 1
  returning hits into v_hits;
  if random() < 0.01 then delete from public.rate_limits where window_start < now() - interval '1 day'; end if;
  return v_hits <= p_max;
end $$;

-- Remove the remaining mutable search_path settings reported by the database linter.
-- All referenced application objects are schema-qualified; PostgreSQL built-ins remain
-- available through pg_catalog even with an empty search_path.
alter function app.auto_score(text, jsonb, jsonb) set search_path = '';
alter function app.touch_updated_at() set search_path = '';
alter function app.valid_i18n(jsonb) set search_path = '';

-- Expose only community author display fields through a separately protected projection.
-- This allows the community views to run as SECURITY INVOKER instead of bypassing RLS.
create table if not exists public.community_authors (
  id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null,
  avatar_path text
);
alter table public.community_authors enable row level security;
drop policy if exists community_authors_read on public.community_authors;
create policy community_authors_read on public.community_authors
  for select to authenticated using (true);
revoke all on public.community_authors from anon, authenticated;
grant select on public.community_authors to authenticated;

create or replace function app.sync_community_author() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.community_authors where id = old.id;
    return old;
  end if;
  insert into public.community_authors(id, display_name, avatar_path)
    values (new.id, new.display_name, new.avatar_path)
  on conflict (id) do update
    set display_name = excluded.display_name, avatar_path = excluded.avatar_path;
  return new;
end $$;
revoke all on function app.sync_community_author() from public, anon, authenticated;

insert into public.community_authors(id, display_name, avatar_path)
select id, display_name, avatar_path from public.profiles
on conflict (id) do update
  set display_name = excluded.display_name, avatar_path = excluded.avatar_path;

drop trigger if exists profiles_sync_community_author on public.profiles;
create trigger profiles_sync_community_author
after insert or update of display_name, avatar_path or delete on public.profiles
for each row execute function app.sync_community_author();

create or replace view public.community_posts_v with (security_invoker = true) as
  select p.id, p.group_id, p.kind, p.title, p.body, p.status, p.like_count, p.comment_count, p.created_at,
         p.author_id, pr.display_name as author_name, pr.avatar_path as author_avatar
  from public.community_posts p join public.community_authors pr on pr.id = p.author_id
  where p.status = 'visible' or app.is_super_admin() or p.author_id = (select auth.uid());
create or replace view public.community_comments_v with (security_invoker = true) as
  select c.id, c.post_id, c.body, c.is_answer, c.status, c.created_at, c.author_id, pr.display_name as author_name
  from public.community_comments c join public.community_authors pr on pr.id = c.author_id
  where c.status = 'visible' or app.is_super_admin() or c.author_id = (select auth.uid());
