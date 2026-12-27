-- 0011 (v2): access-control, grading and progression fixes. Supersedes parts of 0003, 0004, 0006, 0007, 0008.
--  A. video files/URLs move to video_assets (gated by Free/Premium); catalog rows stay readable as metadata only
--  B. rubric-based scoring for free_writing / audio_response; placement result is provisional until they are graded
--  C. placement only RECOMMENDS a level; verified progression (lessons + final exam) is the only way to unlock levels
--  D. app.lesson_ok(NULL) no longer grants access; unlinked content follows an explicit per-row access level

-- ===================== A. videos =====================
create table public.video_assets (
  video_id uuid primary key references public.video_lessons(id) on delete cascade,
  storage_path text,
  external_url text
);
insert into public.video_assets(video_id, storage_path, external_url)
  select id, storage_path, external_url from public.video_lessons where storage_path is not null or external_url is not null;
alter table public.video_lessons drop column storage_path, drop column external_url;
alter table public.video_assets enable row level security;
create policy video_assets_read on public.video_assets for select to authenticated using (
  exists (select 1 from public.video_lessons v where v.id = video_id and v.status = 'published' and app.can_access(v.access_level))
  or app.is_super_admin());
create policy video_assets_admin on public.video_assets for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

-- ===================== D. lesson access =====================
create or replace function app.lesson_ok(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_lesson is not null and exists (
    select 1 from public.lessons l
    where l.id = p_lesson and (l.status = 'published' or app.is_super_admin()) and app.can_access(l.access_level));
$$;
create or replace function app.content_ok(p_lesson uuid, p_access public.access_level) returns boolean
language sql stable security definer set search_path = '' as $$
  select case when p_lesson is null then app.can_access(p_access) else app.lesson_ok(p_lesson) end;
$$;
create or replace function app.exercise_ok(p_lesson uuid, p_article uuid, p_access public.access_level) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when p_lesson is not null then app.lesson_ok(p_lesson)
    when p_article is not null then exists (select 1 from public.culture_articles a
        where a.id = p_article and (a.status = 'published' or app.is_super_admin()) and app.can_access(a.access_level))
    else app.can_access(p_access) end;
$$;

alter table public.vocabulary_items add column access_level public.access_level;
alter table public.grammar_points add column access_level public.access_level;
alter table public.exercises add column access_level public.access_level;
update public.vocabulary_items set access_level = case when lesson_id is null then 'premium'::public.access_level else 'free'::public.access_level end;
update public.grammar_points set access_level = case when lesson_id is null then 'premium'::public.access_level else 'free'::public.access_level end;
update public.exercises set access_level = case when lesson_id is null and culture_article_id is null then 'premium'::public.access_level else 'free'::public.access_level end;
alter table public.vocabulary_items alter column access_level set not null;
alter table public.grammar_points alter column access_level set not null;
alter table public.exercises alter column access_level set not null;
insert into public.access_policies(module, default_level, is_confirmed, note) values
  ('vocabulary_items','premium',false,'UNRESOLVED: access for vocabulary NOT linked to a lesson (deny-by-default placeholder). Linked items follow their lesson.'),
  ('grammar_points','premium',false,'UNRESOLVED: access for grammar NOT linked to a lesson. Linked items follow their lesson.'),
  ('exercises','premium',false,'UNRESOLVED: access for exercises NOT linked to a lesson or culture article. Linked items follow them.')
  on conflict (module) do nothing;
create trigger vocabulary_items_access before insert on public.vocabulary_items for each row execute function app.apply_default_access();
create trigger grammar_points_access before insert on public.grammar_points for each row execute function app.apply_default_access();
create trigger exercises_access before insert on public.exercises for each row execute function app.apply_default_access();

drop policy vocabulary_items_read on public.vocabulary_items;
create policy vocabulary_items_read on public.vocabulary_items for select to authenticated
  using ((status = 'published' and app.content_ok(lesson_id, access_level)) or app.is_super_admin());
drop policy grammar_points_read on public.grammar_points;
create policy grammar_points_read on public.grammar_points for select to authenticated
  using ((status = 'published' and app.content_ok(lesson_id, access_level)) or app.is_super_admin());
drop policy exercises_read on public.exercises;
create policy exercises_read on public.exercises for select to authenticated
  using ((status = 'published' and app.exercise_ok(lesson_id, culture_article_id, access_level)) or app.is_super_admin());
drop policy questions_practice_read on public.questions;
create policy questions_practice_read on public.questions for select to authenticated using (
  (status = 'published' and pool in ('practice','culture') and exists (
     select 1 from public.exercises e where e.id = exercise_id and e.status = 'published'
       and app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level)))
  or app.is_super_admin());

-- storage: the videos bucket now follows video_assets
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

-- ===================== B/C. grading and progression =====================
alter table public.questions add column lesson_id uuid references public.lessons(id) on delete set null, add column topic text;
alter table public.exam_answers add column rubric jsonb, add column ai_rubric jsonb, add column ai_feedback text;
alter table public.exam_attempts add column pending_manual int not null default 0, add column provisional boolean not null default false, add column weak_topics jsonb;
comment on column public.exam_attempts.estimated_level is 'RECOMMENDED starting point from the placement test. NOT a verified level; never changes student_level_state.';
alter table public.learning_path_items drop constraint learning_path_items_item_type_check;
alter table public.learning_path_items add constraint learning_path_items_item_type_check check (item_type in ('lesson','review','exercise','exam','revision'));

insert into public.app_settings(key, value, is_confirmed, description) values
  ('grading.weights','{"grammar":1,"vocabulary":1,"structure":1,"relevance":1,"pronunciation":1}',false,'UNRESOLVED: weights of rubric criteria (each criterion is scored 0-5; criteria grammar, vocabulary, structure, relevance are confirmed)'),
  ('exam.eligibility_scope','"all"',false,'UNRESOLVED: "all" = every published lesson of the level must be completed before the final exam; "accessible" = only lessons the student can open'),
  ('xp.daily_cap','0',false,'0 = no daily XP cap')
  on conflict (key) do nothing;

create or replace function app.rubric_criteria(p_type text) returns text[] language sql immutable as $$
  select case p_type
    when 'free_writing' then array['grammar','vocabulary','structure','relevance']
    when 'audio_response' then array['pronunciation','grammar','vocabulary','relevance']
    else array[]::text[] end;
$$;

-- score = max_score * weighted mean of (criterion / 5). Rejects incomplete or out-of-range rubrics.
create or replace function app.rubric_score(p_type text, p_rubric jsonb, p_max numeric) returns numeric
language plpgsql stable security definer set search_path = '' as $$
declare c text; v numeric; w numeric; tot numeric := 0; wsum numeric := 0;
        weights jsonb := coalesce((select value from public.app_settings where key = 'grading.weights'), '{}'::jsonb);
begin
  foreach c in array app.rubric_criteria(p_type) loop
    if p_rubric is null or not (p_rubric ? c) then raise exception 'RUBRIC_INCOMPLETE'; end if;
    v := (p_rubric ->> c)::numeric;
    if v < 0 or v > 5 then raise exception 'RUBRIC_OUT_OF_RANGE'; end if;
    w := coalesce((weights ->> c)::numeric, 1);
    tot := tot + (v / 5) * w; wsum := wsum + w;
  end loop;
  if wsum = 0 then raise exception 'RUBRIC_INVALID'; end if;
  return round(p_max * tot / wsum, 2);
end $$;

create or replace function app.award_xp(p_user uuid, p_amount int, p_reason text, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_total int; v_lvl int; v_cap numeric := app.setting_num('xp.daily_cap', 0); v_today numeric; v_amt int := p_amount;
begin
  if v_amt is null or v_amt <= 0 then return; end if;
  if v_cap > 0 then
    select coalesce(sum(amount), 0) into v_today from public.xp_transactions where user_id = p_user and app.app_day(created_at) = app.app_day();
    v_amt := least(v_amt, greatest(0, v_cap - v_today))::int;
    if v_amt <= 0 then return; end if;
  end if;
  insert into public.xp_transactions(user_id, amount, reason, idempotency_key) values (p_user, v_amt, p_reason, p_key) on conflict (idempotency_key) do nothing;
  if not found then return; end if;
  update public.user_stats set xp_total = xp_total + v_amt, updated_at = now() where user_id = p_user returning xp_total into v_total;
  select coalesce(max(level), 1) into v_lvl from public.student_levels where min_xp <= v_total;
  update public.user_stats set student_level = v_lvl where user_id = p_user;
end $$;

create or replace function app.generate_path(p_user uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_path uuid; v_level uuid; v_cur int; v_rec int; v_today date := app.app_day(); v_due int; v_note text;
begin
  select s.current_level_id, hl.level into v_level, v_cur from public.student_level_state s join public.hsk_levels hl on hl.id = s.current_level_id where s.user_id = p_user;
  select estimated_level into v_rec from public.learning_profiles where user_id = p_user;
  v_note := 'Remaining lessons of your current verified level, one per day.';
  if v_rec is not null and v_rec > v_cur then
    v_note := v_note || ' Placement suggested HSK ' || v_rec || ', but every level must still be completed and its final exam passed before the next one opens.';
  end if;
  update public.learning_paths set status = 'superseded' where user_id = p_user and status = 'active';
  insert into public.learning_paths(user_id, generated_by, rationale) values (p_user, 'rules', v_note) returning id into v_path;
  insert into public.learning_path_items(path_id, position, item_type, item_id, label, scheduled_for)
  select v_path, row_number() over (order by c.sort_order, u.sort_order, l.sort_order), 'lesson', l.id, l.title_i18n ->> 'en',
         v_today + (row_number() over (order by c.sort_order, u.sort_order, l.sort_order) - 1)::int
  from public.lessons l
  join public.units u on u.id = l.unit_id and u.status = 'published'
  join public.courses c on c.id = u.course_id and c.status = 'published' and c.level_id = v_level
  where l.status = 'published' and not exists (select 1 from public.student_progress sp where sp.user_id = p_user and sp.lesson_id = l.id);
  select count(*) into v_due from public.review_schedule where user_id = p_user and due_at <= now();
  if v_due > 0 then
    insert into public.learning_path_items(path_id, position, item_type, label, scheduled_for) values (v_path, 0, 'review', v_due || ' words to review', v_today);
  end if;
  return v_path;
end $$;

create or replace function app.add_revision_items(p_user uuid, p_weak jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_path uuid; w jsonb; v_day date := app.app_day() + 1; n int := 0;
begin
  select id into v_path from public.learning_paths where user_id = p_user and status = 'active';
  if v_path is null then v_path := app.generate_path(p_user); end if;
  for w in select jsonb_array_elements(coalesce(p_weak, '[]'::jsonb)) loop
    if (w ->> 'lesson_id') is not null then
      n := n + 1;
      insert into public.learning_path_items(path_id, position, item_type, item_id, label, scheduled_for)
      select v_path, -n, 'revision', l.id, 'Revise: ' || coalesce(l.title_i18n ->> 'en', 'lesson'), v_day
      from public.lessons l
      where l.id = (w ->> 'lesson_id')::uuid
        and not exists (select 1 from public.learning_path_items i where i.path_id = v_path and i.item_type = 'revision' and i.item_id = l.id and i.scheduled_for >= app.app_day());
    end if;
  end loop;
end $$;

create or replace function app.finalize_attempt(p_attempt uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.exam_attempts; bp public.exam_blueprints; v_pct numeric; v_thr numeric; v_min numeric; v_by jsonb; v_weak jsonb;
        v_passed boolean; v_cur smallint; v_next uuid; v_est int; v_acc numeric; v_pending int;
begin
  select * into a from public.exam_attempts where id = p_attempt for update;
  if not found or a.status = 'expired' then return; end if;
  if a.status = 'graded' and not a.provisional then return; end if;
  select * into bp from public.exam_blueprints where id = a.blueprint_id;
  select count(*) into v_pending from public.exam_answers where attempt_id = p_attempt and needs_review and score is null;
  if v_pending > 0 and a.exam_type <> 'placement' then
    update public.exam_attempts set status = 'grading', pending_manual = v_pending where id = p_attempt;
    return;
  end if;
  -- totals use every SCORED answer (auto-scored, rubric-scored by admin, or AI when permitted). Unscored placement writing waits.
  select coalesce(sum(x.score), 0) * 100.0 / nullif(sum(x.max_score), 0) into v_pct from public.exam_answers x where x.attempt_id = p_attempt and x.score is not null;
  v_pct := coalesce(v_pct, 0);
  select coalesce(jsonb_object_agg(s.section, round(s.pct, 2)), '{}'::jsonb) into v_by from (
    select aq.section, coalesce(sum(x.score), 0) * 100.0 / nullif(sum(x.max_score), 0) as pct
    from public.exam_attempt_questions aq join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
    where aq.attempt_id = p_attempt and x.score is not null group by aq.section) s;
  v_thr := case when a.exam_type = 'final' then app.setting_num('exam.final.pass_percent', 70)
                else coalesce(bp.pass_percent, (select pass_percent from public.hsk_levels where id = a.level_id), 70) end;
  v_min := coalesce(bp.min_section_percent, (select (value #>> '{}')::numeric from public.app_settings where key = 'exam.min_section_percent' and value <> 'null'::jsonb));
  v_passed := v_pct >= v_thr;   -- unrounded comparison: 69.999 does not pass
  if v_min is not null and exists (select 1 from jsonb_each_text(v_by) e where e.value::numeric < v_min) then v_passed := false; end if;
  if a.exam_type = 'placement' then v_passed := null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('lesson_id', t.lesson_id, 'topic', t.topic, 'section', t.section, 'wrong', t.n) order by t.n desc), '[]'::jsonb) into v_weak from (
    select q.lesson_id, q.topic, aq.section, count(*) as n
    from public.exam_attempt_questions aq join public.questions q on q.id = aq.question_id
    join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
    where aq.attempt_id = p_attempt and x.score is not null and x.score < x.max_score
    group by q.lesson_id, q.topic, aq.section order by count(*) desc limit 5) t;
  update public.exam_attempts
     set status = 'graded', score_percent = round(v_pct, 2), score_by_skill = v_by, passed = v_passed, graded_at = now(),
         pending_manual = v_pending, provisional = (a.exam_type = 'placement' and v_pending > 0), weak_topics = v_weak
   where id = p_attempt;

  if a.exam_type = 'final' and v_passed then
    insert into public.level_completions(user_id, level_id, exam_attempt_id) values (a.user_id, a.level_id, p_attempt) on conflict (user_id, level_id) do nothing;
    select level into v_cur from public.hsk_levels where id = a.level_id;
    select id into v_next from public.hsk_levels where level = v_cur + 1;
    if v_next is not null then update public.student_level_state set current_level_id = v_next, level_started_at = now() where user_id = a.user_id; end if;
    perform app.award_xp(a.user_id, app.setting_num('xp.exam_pass', 100)::int, 'level_passed', 'final:' || p_attempt);
    if coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'certificates.issue_on_level_pass'), false) then
      perform app.issue_certificate(a.user_id, a.level_id, p_attempt);
    end if;
    perform app.check_badges(a.user_id);
    perform app.generate_path(a.user_id);
  elsif a.exam_type <> 'placement' and v_passed is false then
    perform app.add_revision_items(a.user_id, v_weak);   -- failed: revise the weak topics (rule-based detection)
  elsif a.exam_type = 'placement' then
    -- recommendation only. student_level_state is NEVER changed here.
    v_acc := app.setting_num('placement.level_accuracy', 0.6);
    select coalesce(max(t.level), 1) into v_est from (
      select hl.level, avg(case when x.is_correct then 1.0 else 0.0 end) as acc
      from public.exam_answers x join public.questions q on q.id = x.question_id join public.hsk_levels hl on hl.id = q.level_id
      where x.attempt_id = p_attempt and x.is_correct is not null group by hl.level) t where t.acc >= v_acc;
    update public.exam_attempts set estimated_level = v_est where id = p_attempt;
    insert into public.learning_profiles(user_id, estimated_level, skill_scores, weaknesses, placement_attempt_id)
    values (a.user_id, v_est, v_by, (select coalesce(jsonb_agg(e.key order by e.value::numeric), '[]'::jsonb) from (select * from jsonb_each_text(v_by) order by value::numeric limit 2) e), p_attempt)
    on conflict (user_id) do update set estimated_level = excluded.estimated_level, skill_scores = excluded.skill_scores,
      weaknesses = excluded.weaknesses, placement_attempt_id = excluded.placement_attempt_id, updated_at = now();
    perform app.generate_path(a.user_id);
  end if;
end $$;

create or replace function public.submit_exam_attempt(p_attempt uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare a public.exam_attempts; r record; v_ok boolean; v_ans jsonb; v_status text;
begin
  select * into a from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found or a.status <> 'in_progress' then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
  for r in select aq.question_id, q.type, q.max_score, k.correct from public.exam_attempt_questions aq
             join public.questions q on q.id = aq.question_id left join public.question_keys k on k.question_id = q.id
            where aq.attempt_id = p_attempt loop
    insert into public.exam_answers(attempt_id, question_id, answer) values (p_attempt, r.question_id, null) on conflict do nothing;
    select answer into v_ans from public.exam_answers where attempt_id = p_attempt and question_id = r.question_id;
    if r.type in ('free_writing','audio_response') then
      if v_ans is null or v_ans = 'null'::jsonb or v_ans = '""'::jsonb then   -- nothing submitted: scores 0, nothing to grade
        update public.exam_answers set is_correct = false, score = 0, max_score = r.max_score, needs_review = false, graded_by = 'auto'
         where attempt_id = p_attempt and question_id = r.question_id;
      else
        update public.exam_answers set needs_review = true, max_score = r.max_score, score = null, is_correct = null
         where attempt_id = p_attempt and question_id = r.question_id;
      end if;
    else
      v_ok := app.auto_score(r.type, v_ans, r.correct);
      update public.exam_answers set is_correct = v_ok, score = case when v_ok then r.max_score else 0 end, max_score = r.max_score, needs_review = false, graded_by = 'auto'
       where attempt_id = p_attempt and question_id = r.question_id;
    end if;
  end loop;
  update public.exam_attempts set submitted_at = now() where id = p_attempt;
  perform app.finalize_attempt(p_attempt);
  select status::text into v_status from public.exam_attempts where id = p_attempt;
  return v_status;
end $$;

drop function public.admin_grade_answer(uuid, uuid, numeric, text);
create or replace function public.admin_grade_answer(p_attempt uuid, p_question uuid, p_rubric jsonb, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.exam_answers; q public.questions; v_score numeric;
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  select * into x from public.exam_answers where attempt_id = p_attempt and question_id = p_question and needs_review;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  select * into q from public.questions where id = p_question;
  v_score := app.rubric_score(q.type, p_rubric, x.max_score);
  update public.exam_answers set rubric = p_rubric, score = v_score, is_correct = (v_score >= x.max_score * 0.6), feedback = p_feedback, graded_by = 'admin'
   where attempt_id = p_attempt and question_id = p_question;
  perform app.finalize_attempt(p_attempt);
  perform app.write_audit('exam.grade', 'exam_attempts', p_attempt::text, jsonb_build_object('question', p_question, 'score', v_score, 'rubric', p_rubric));
end $$;

-- service role only (Edge Function "ai"): stores the AI rubric as a SUGGESTION; applies it only for non-final exams when exam.writing_grader = 'ai'
create or replace function public.ai_set_rubric(p_attempt uuid, p_question uuid, p_rubric jsonb, p_feedback text) returns text
language plpgsql security definer set search_path = '' as $$
declare x public.exam_answers; q public.questions; a public.exam_attempts; v_score numeric; v_mode text;
begin
  select * into x from public.exam_answers where attempt_id = p_attempt and question_id = p_question and needs_review;
  if not found then raise exception 'NOTHING_TO_GRADE'; end if;
  select * into q from public.questions where id = p_question; select * into a from public.exam_attempts where id = p_attempt;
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

create or replace function public.start_exam_attempt(p_type public.exam_type, p_level uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); bp public.exam_blueprints; v_id uuid; v_sec jsonb; v_q uuid; v_cnt int; v_pos int := 0;
        v_cur uuid; v_curlvl int; v_lvl int; v_level uuid := p_level; v_scope text;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  update public.exam_attempts set status = 'expired' where user_id = v_uid and status = 'in_progress' and expires_at is not null and expires_at < now();
  if exists (select 1 from public.exam_attempts where user_id = v_uid and exam_type = p_type and status = 'in_progress') then raise exception 'ATTEMPT_ACTIVE'; end if;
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
                 and not exists (select 1 from public.student_progress sp where sp.user_id = v_uid and sp.lesson_id = l.id)) then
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

create or replace function public.complete_lesson(p_lesson uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_lvl int; v_cur int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.lessons l where l.id = p_lesson and l.status = 'published' and app.can_access(l.access_level)) then raise exception 'LESSON_NOT_AVAILABLE'; end if;
  select hl.level into v_lvl from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id join public.hsk_levels hl on hl.id = c.level_id where l.id = p_lesson;
  select hl.level into v_cur from public.student_level_state s join public.hsk_levels hl on hl.id = s.current_level_id where s.user_id = v_uid;
  if v_lvl > v_cur then raise exception 'LEVEL_LOCKED'; end if;   -- a locked level's lessons cannot be pre-completed
  insert into public.student_progress(user_id, lesson_id) values (v_uid, p_lesson) on conflict do nothing;
  perform app.award_xp(v_uid, app.setting_num('xp.lesson', 10)::int, 'lesson_completed', 'lesson:' || v_uid || ':' || p_lesson);
  perform app.touch_streak(v_uid);
  perform app.check_badges(v_uid);
end $$;

create or replace function public.add_to_review(p_vocab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.vocabulary_items v where v.id = p_vocab and v.status = 'published' and app.content_ok(v.lesson_id, v.access_level)) then raise exception 'ITEM_NOT_AVAILABLE'; end if;
  insert into public.review_schedule(user_id, vocabulary_id) values (auth.uid(), p_vocab) on conflict do nothing;
end $$;

create or replace function public.submit_exercise(p_exercise uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); e public.exercises; q record; v_ok boolean; v_total int := 0; v_right int := 0; v_res jsonb := '[]'::jsonb; v_pct numeric; v_lvl int; v_cur int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into e from public.exercises where id = p_exercise and status = 'published';
  if not found or not app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level) then raise exception 'EXERCISE_NOT_AVAILABLE'; end if;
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

-- ===================== security hardening =====================
create table public.rate_limits (key text not null, window_start timestamptz not null, hits int not null default 0, primary key (key, window_start));
alter table public.rate_limits enable row level security;
create or replace function public.hit_rate_limit(p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds); v_hits int;
begin
  insert into public.rate_limits(key, window_start, hits) values (p_key, v_start, 1)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1 returning hits into v_hits;
  if random() < 0.01 then delete from public.rate_limits where window_start < now() - interval '1 day'; end if;
  return v_hits <= p_max;
end $$;

-- students may not forge AI/analysis results or rewrite other columns
drop policy writing_submissions_own on public.writing_submissions;
create policy writing_submissions_select on public.writing_submissions for select to authenticated using (user_id = (select auth.uid()));
create policy writing_submissions_insert on public.writing_submissions for insert to authenticated with check (user_id = (select auth.uid()) and ai_feedback is null);
create policy writing_submissions_delete on public.writing_submissions for delete to authenticated using (user_id = (select auth.uid()));
drop policy speaking_submissions_own on public.speaking_submissions;
create policy speaking_submissions_select on public.speaking_submissions for select to authenticated using (user_id = (select auth.uid()));
create policy speaking_submissions_insert on public.speaking_submissions for insert to authenticated
  with check (user_id = (select auth.uid()) and analysis is null and status in ('recorded','analysis_unavailable'));
create policy speaking_submissions_delete on public.speaking_submissions for delete to authenticated using (user_id = (select auth.uid()));
drop policy goal_tasks_own on public.goal_tasks;
create policy goal_tasks_select on public.goal_tasks for select to authenticated using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())));
create policy goal_tasks_insert on public.goal_tasks for insert to authenticated with check (generated_by = 'user' and exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())));
create policy goal_tasks_update on public.goal_tasks for update to authenticated using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())));
create policy goal_tasks_delete on public.goal_tasks for delete to authenticated using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())));

update storage.buckets set allowed_mime_types = array['application/pdf','application/vnd.openxmlformats-officedocument.presentationml.presentation'] where id = 'presentations';
update storage.buckets set allowed_mime_types = array['video/mp4','video/webm','video/quicktime'] where id = 'videos';
update storage.buckets set allowed_mime_types = array['audio/mpeg','audio/mp4','audio/wav','audio/webm','audio/ogg','audio/x-m4a'] where id in ('audio','speaking');
update storage.buckets set allowed_mime_types = array['application/pdf','image/png','image/jpeg','image/webp','audio/mpeg'] where id = 'library';
update storage.buckets set allowed_mime_types = array['image/png','image/jpeg','image/webp'] where id in ('images','avatars');

-- ===================== privileges (re-issued in full; last statement wins) =====================
do $$ declare f record; begin   -- only our own functions (extension functions are left alone)
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname in ('public','app') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on public.video_assets to authenticated;
revoke all on public.rate_limits from anon, authenticated;
revoke update on public.writing_submissions, public.speaking_submissions from authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name, bio, country, avatar_path) on public.profiles to authenticated;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke update on public.goal_tasks from authenticated;
grant update (done, title, due_on) on public.goal_tasks to authenticated;

grant execute on function app.is_super_admin(), app.current_is_premium(), app.can_access(public.access_level), app.lesson_ok(uuid),
  app.content_ok(uuid, public.access_level), app.exercise_ok(uuid, uuid, public.access_level), app.can_read_object(text, text) to authenticated;
grant execute on function public.complete_lesson(uuid), public.add_to_review(uuid), public.review_submit(uuid, int),
  public.submit_exercise(uuid, jsonb), public.request_premium(), public.generate_learning_path(), public.log_study_time(int),
  public.start_exam_attempt(public.exam_type, uuid), public.next_placement_question(uuid), public.get_exam_questions(uuid),
  public.save_exam_answer(uuid, uuid, jsonb), public.submit_exam_attempt(uuid), public.get_attempt_review(uuid),
  public.get_leaderboard(text, int), public.get_public_learners(), public.create_post(uuid, text, text, text),
  public.create_comment(uuid, text, boolean), public.toggle_like(text, uuid), public.report_content(text, uuid, text),
  public.admin_activate_subscription(uuid), public.admin_reject_payment(uuid, text), public.admin_revoke_subscription(uuid, text),
  public.admin_grade_answer(uuid, uuid, jsonb, text), public.admin_list_students(), public.admin_stats(),
  public.admin_remove_demo_content(), public.admin_moderate(text, uuid, text, uuid) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
grant execute on function public.consume_ai_message(uuid, int), public.hit_rate_limit(text, int, int), public.ai_set_rubric(uuid, uuid, jsonb, text) to service_role;
grant usage on schema app to service_role;
grant execute on function app.consume_ai_message(uuid, int), app.award_xp(uuid, int, text, text), app.issue_certificate(uuid, uuid, uuid) to service_role;
revoke all on function app.dispatch_reminders() from public, anon, authenticated;
grant execute on function app.dispatch_reminders() to service_role;
