-- 0026: Placement Test assigns and opens the detected HSK level automatically.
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
    -- Approved placement behavior: directly set the student's starting HSK level.
    v_acc := app.setting_num('placement.level_accuracy', 0.6);
    select coalesce(max(t.level), 1) into v_est from (
      select hl.level, avg(case when x.is_correct then 1.0 else 0.0 end) as acc
      from public.exam_answers x join public.questions q on q.id = x.question_id join public.hsk_levels hl on hl.id = q.level_id
      where x.attempt_id = p_attempt and x.is_correct is not null group by hl.level) t where t.acc >= v_acc;
    update public.exam_attempts set estimated_level = v_est where id = p_attempt;
    insert into public.student_level_state(user_id, current_level_id, level_started_at)
      select a.user_id, id, now() from public.hsk_levels where level = v_est
      on conflict (user_id) do update set current_level_id = excluded.current_level_id, level_started_at = excluded.level_started_at;
    insert into public.learning_profiles(user_id, estimated_level, skill_scores, weaknesses, placement_attempt_id)
    values (a.user_id, v_est, v_by, (select coalesce(jsonb_agg(e.key order by e.value::numeric), '[]'::jsonb) from (select * from jsonb_each_text(v_by) order by value::numeric limit 2) e), p_attempt)
    on conflict (user_id) do update set estimated_level = excluded.estimated_level, skill_scores = excluded.skill_scores,
      weaknesses = excluded.weaknesses, placement_attempt_id = excluded.placement_attempt_id, updated_at = now();
    perform app.generate_path(a.user_id);
  end if;
end $$;

