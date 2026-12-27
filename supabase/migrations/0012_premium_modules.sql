-- 0012 (v2): AI Teacher, Writing and Speaking are PREMIUM ONLY (confirmed). Enforced in the database / Edge Functions, not only in the UI.
-- Premium status is evaluated from subscriptions (status = 'active' and now() < ends_at) on EVERY request, so expiry takes effect immediately.

create or replace function app.skill_requires_premium(p_skill public.skill) returns boolean
language sql immutable as $$ select p_skill in ('writing','speaking'); $$;

create or replace function app.user_is_premium(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r where r.user_id = p_user and r.role = 'super_admin')
      or exists (select 1 from public.subscriptions s where s.user_id = p_user and s.status = 'active' and now() >= s.starts_at and now() < s.ends_at);
$$;

-- what the client/Edge Functions may ask about the CURRENT user (authoritative, evaluated now)
create or replace function public.my_entitlements() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'premium', app.user_is_premium((select auth.uid())),
    'premium_until', (select max(s.ends_at) from public.subscriptions s where s.user_id = (select auth.uid()) and s.status = 'active' and s.ends_at > now()),
    'is_admin', app.is_super_admin());
$$;

-- practice content of Writing / Speaking is hidden from Free students at the row level
drop policy exercises_read on public.exercises;
create policy exercises_read on public.exercises for select to authenticated using (
  (status = 'published' and app.exercise_ok(lesson_id, culture_article_id, access_level)
     and (not app.skill_requires_premium(skill) or app.current_is_premium()))
  or app.is_super_admin());
drop policy questions_practice_read on public.questions;
create policy questions_practice_read on public.questions for select to authenticated using (
  (status = 'published' and pool in ('practice','culture')
     and (not app.skill_requires_premium(skill) or app.current_is_premium())
     and exists (select 1 from public.exercises e where e.id = exercise_id and e.status = 'published'
                   and app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level)))
  or app.is_super_admin());

-- submissions: only Premium students may create them; nobody but the service role writes AI/analysis fields
drop policy writing_submissions_insert on public.writing_submissions;
create policy writing_submissions_insert on public.writing_submissions for insert to authenticated
  with check (user_id = (select auth.uid()) and ai_feedback is null and app.current_is_premium());
drop policy speaking_submissions_insert on public.speaking_submissions;
create policy speaking_submissions_insert on public.speaking_submissions for insert to authenticated
  with check (user_id = (select auth.uid()) and analysis is null and status in ('recorded','analysis_unavailable') and app.current_is_premium());
drop policy ai_conversations_write on public.ai_conversations;   -- conversations are created by the Edge Function (service role) after the Premium check

-- recordings: Free students cannot upload to the speaking bucket
drop policy objects_own_write on storage.objects;
create policy objects_own_write on storage.objects for insert to authenticated with check (
  (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  -- practice recordings need Premium; exam answers (<uid>/exam/...) are allowed for every student so exams stay possible
  or (bucket_id = 'speaking' and (storage.foldername(name))[1] = (select auth.uid())::text
      and (app.current_is_premium() or (storage.foldername(name))[2] = 'exam')));

create or replace function public.submit_exercise(p_exercise uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); e public.exercises; q record; v_ok boolean; v_total int := 0; v_right int := 0; v_res jsonb := '[]'::jsonb; v_pct numeric; v_lvl int; v_cur int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into e from public.exercises where id = p_exercise and status = 'published';
  if not found or not app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level) then raise exception 'EXERCISE_NOT_AVAILABLE'; end if;
  if app.skill_requires_premium(e.skill) and not app.user_is_premium(v_uid) then raise exception 'PREMIUM_REQUIRED'; end if;
  if e.level_id is not null then
    select level into v_lvl from public.hsk_levels where id = e.level_id;
    select hl.level into v_cur from public.student_level_state s join public.hsk_levels hl on hl.id = s.current_level_id where s.user_id = v_uid;
    if v_lvl > v_cur then raise exception 'LEVEL_LOCKED'; end if;
  end if;
  for q in select qu.id, qu.type, qu.skill, k.correct, k.explanation_i18n from public.questions qu left join public.question_keys k on k.question_id = qu.id
           where qu.exercise_id = p_exercise and qu.status = 'published' order by qu.sort_order loop
    if q.type in ('free_writing','audio_response') then
      v_res := v_res || jsonb_build_object('question_id', q.id, 'manual', true);
    else
      v_ok := app.auto_score(q.type, p_answers -> q.id::text, q.correct); v_total := v_total + 1;
      if v_ok then v_right := v_right + 1;
      else insert into public.mistake_history(user_id, question_id, skill) values (v_uid, q.id, q.skill)
        on conflict (user_id, question_id) do update set wrong_count = public.mistake_history.wrong_count + 1, last_wrong_at = now(); end if;
      v_res := v_res || jsonb_build_object('question_id', q.id, 'correct', v_ok, 'correct_answer', q.correct, 'explanation', q.explanation_i18n);
    end if;
  end loop;
  v_pct := case when v_total = 0 then 0 else round(v_right * 100.0 / v_total, 2) end;
  insert into public.exercise_results(user_id, exercise_id, score_percent, detail) values (v_uid, p_exercise, v_pct, v_res);
  perform app.award_xp(v_uid, app.setting_num('xp.exercise', 5)::int, 'exercise', 'exercise:' || v_uid || ':' || p_exercise || ':' || app.app_day());
  perform app.touch_streak(v_uid);
  return jsonb_build_object('score_percent', v_pct, 'results', v_res);
end $$;

-- AI quotas. Chat: ai_usage (per day). Other metered features: feature_usage. Both refuse non-Premium users inside the database.
create table public.feature_usage (user_id uuid not null references auth.users(id) on delete cascade, usage_date date not null, feature text not null, used int not null default 0, primary key (user_id, usage_date, feature));
alter table public.feature_usage enable row level security;
create policy feature_usage_own_read on public.feature_usage for select to authenticated using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.feature_usage from anon, authenticated;
grant select on public.feature_usage to authenticated;

create or replace function app.consume_ai_message(p_user uuid, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_used int;
begin
  if not app.user_is_premium(p_user) then raise exception 'PREMIUM_REQUIRED'; end if;
  insert into public.ai_usage(user_id, usage_date, messages_used) values (p_user, app.app_day(), 1)
  on conflict (user_id, usage_date) do update set messages_used = public.ai_usage.messages_used + 1 where public.ai_usage.messages_used < p_limit
  returning messages_used into v_used;
  return v_used;   -- null = daily limit reached
end $$;

create or replace function public.consume_feature(p_user uuid, p_feature text, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_used int;
begin
  if not app.user_is_premium(p_user) then raise exception 'PREMIUM_REQUIRED'; end if;
  insert into public.feature_usage(user_id, usage_date, feature, used) values (p_user, app.app_day(), p_feature, 1)
  on conflict (user_id, usage_date, feature) do update set used = public.feature_usage.used + 1 where public.feature_usage.used < p_limit
  returning used into v_used;
  return v_used;
end $$;

-- the exam-writing AI suggestion is a Premium feature too (Free students are graded by the administrator's rubric only)
create or replace function public.ai_set_rubric(p_attempt uuid, p_question uuid, p_rubric jsonb, p_feedback text) returns text
language plpgsql security definer set search_path = '' as $$
declare x public.exam_answers; q public.questions; a public.exam_attempts; v_score numeric; v_mode text;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  if not found or not app.user_is_premium(a.user_id) then raise exception 'PREMIUM_REQUIRED'; end if;
  select * into x from public.exam_answers where attempt_id = p_attempt and question_id = p_question and needs_review;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  select * into q from public.questions where id = p_question;
  if q.type <> 'free_writing' then raise exception 'AI_CANNOT_GRADE_THIS_TYPE'; end if;
  v_score := app.rubric_score(q.type, p_rubric, x.max_score);
  update public.exam_answers set ai_rubric = p_rubric, ai_feedback = p_feedback where attempt_id = p_attempt and question_id = p_question;
  v_mode := coalesce(app.setting('exam.writing_grader') #>> '{}', 'admin');
  if v_mode = 'ai' and a.exam_type <> 'final' and x.score is null then
    update public.exam_answers set rubric = p_rubric, score = v_score, is_correct = (v_score >= x.max_score * 0.6), feedback = p_feedback, graded_by = 'ai'
     where attempt_id = p_attempt and question_id = p_question;
    perform app.finalize_attempt(p_attempt);
    return 'applied';
  end if;
  return 'suggestion';
end $$;

-- service role stores analysis/feedback for the student's own submissions (students cannot write these columns)
create or replace function public.store_submission_result(p_kind text, p_id uuid, p_user uuid, p_result jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_kind = 'writing' then
    update public.writing_submissions set ai_feedback = p_result where id = p_id and user_id = p_user;
  elsif p_kind = 'speaking' then
    update public.speaking_submissions set analysis = p_result, status = coalesce(p_result ->> 'status', 'analyzed') where id = p_id and user_id = p_user;
  else raise exception 'BAD_KIND'; end if;
end $$;

-- confirmed by the new specification: Free students have no AI Teacher access. Other limits are cost-protection placeholders.
update public.app_settings set value = '0', is_confirmed = true, description = 'AI Teacher is Premium-only (confirmed): Free = 0 messages' where key = 'ai.limit.free';
insert into public.app_settings(key, value, is_confirmed, description) values
  ('ai.free_tasks','[]',false,'UNRESOLVED: extra AI tasks Free students may use (goals, recommend). chat, writing and speaking are always Premium'),
  ('ai.limit.writing_per_day','20',false,'cost protection (Workers AI free pool is 10,000 neurons/day for everyone)'),
  ('ai.limit.speaking_per_day','20',false,'cost protection'),
  ('ai.limit.tts_per_day','50',false,'cost protection'),
  ('ai.global_daily_calls','400',false,'hard cap on provider calls per day for the whole platform (protects the free provider quota)'),
  ('premium.alif_number','"757543300"',true,'Alif Mobi number shown in payment instructions'),
  ('premium.locked_modules','["ai_teacher","writing","speaking"]',true,'Premium-only modules (confirmed)')
  on conflict (key) do nothing;

do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','app') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
grant execute on function app.is_super_admin(), app.current_is_premium(), app.can_access(public.access_level), app.lesson_ok(uuid),
  app.content_ok(uuid, public.access_level), app.exercise_ok(uuid, uuid, public.access_level), app.can_read_object(text, text),
  app.skill_requires_premium(public.skill) to authenticated;
grant execute on function public.complete_lesson(uuid), public.add_to_review(uuid), public.review_submit(uuid, int),
  public.submit_exercise(uuid, jsonb), public.request_premium(), public.generate_learning_path(), public.log_study_time(int), public.my_entitlements(),
  public.start_exam_attempt(public.exam_type, uuid), public.next_placement_question(uuid), public.get_exam_questions(uuid),
  public.save_exam_answer(uuid, uuid, jsonb), public.submit_exam_attempt(uuid), public.get_attempt_review(uuid),
  public.get_leaderboard(text, int), public.get_public_learners(), public.create_post(uuid, text, text, text),
  public.create_comment(uuid, text, boolean), public.toggle_like(text, uuid), public.report_content(text, uuid, text),
  public.admin_activate_subscription(uuid), public.admin_reject_payment(uuid, text), public.admin_revoke_subscription(uuid, text),
  public.admin_grade_answer(uuid, uuid, jsonb, text), public.admin_list_students(), public.admin_stats(),
  public.admin_remove_demo_content(), public.admin_moderate(text, uuid, text, uuid) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
grant execute on function public.consume_ai_message(uuid, int), public.consume_feature(uuid, text, int), public.hit_rate_limit(text, int, int),
  public.ai_set_rubric(uuid, uuid, jsonb, text), public.store_submission_result(text, uuid, uuid, jsonb) to service_role;
grant usage on schema app to service_role;
grant execute on function app.consume_ai_message(uuid, int), app.award_xp(uuid, int, text, text), app.issue_certificate(uuid, uuid, uuid) to service_role;
grant execute on function app.dispatch_reminders() to service_role;
