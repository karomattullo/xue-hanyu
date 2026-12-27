-- 0006: internal helpers (schema app) and client/admin RPCs (schema public)

create or replace function app.lesson_ok(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_lesson is null or exists (
    select 1 from public.lessons l
    where l.id = p_lesson and (l.status = 'published' or app.is_super_admin()) and app.can_access(l.access_level));
$$;

create or replace function app.award_xp(p_user uuid, p_amount int, p_reason text, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_total int; v_lvl int;
begin
  if p_amount is null or p_amount <= 0 then return; end if;
  insert into public.xp_transactions(user_id, amount, reason, idempotency_key)
  values (p_user, p_amount, p_reason, p_key) on conflict (idempotency_key) do nothing;
  if not found then return; end if;
  update public.user_stats set xp_total = xp_total + p_amount, updated_at = now()
   where user_id = p_user returning xp_total into v_total;
  select coalesce(max(level), 1) into v_lvl from public.student_levels where min_xp <= v_total;
  update public.user_stats set student_level = v_lvl where user_id = p_user;
end $$;

create or replace function app.touch_streak(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_today date := app.app_day(); v_last date; v_cur int;
begin
  select last_study_day, streak_current into v_last, v_cur from public.user_stats where user_id = p_user;
  if v_last = v_today then return; end if;
  if v_last = v_today - 1 then v_cur := v_cur + 1; else v_cur := 1; end if;
  update public.user_stats
     set streak_current = v_cur, streak_longest = greatest(streak_longest, v_cur),
         last_study_day = v_today, updated_at = now()
   where user_id = p_user;
end $$;

create or replace function app.check_badges(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare b record; v_val numeric;
begin
  for b in select * from public.badges where id not in (select badge_id from public.user_badges where user_id = p_user) loop
    v_val := case b.criteria ->> 'type'
      when 'lessons_completed' then (select count(*) from public.student_progress where user_id = p_user and status = 'completed')
      when 'xp_total' then (select xp_total from public.user_stats where user_id = p_user)
      when 'streak' then (select streak_longest from public.user_stats where user_id = p_user)
      when 'levels_completed' then (select count(*) from public.level_completions where user_id = p_user)
      else null end;
    if v_val is not null and v_val >= coalesce((b.criteria ->> 'count')::numeric, 1e9) then
      insert into public.user_badges(user_id, badge_id) values (p_user, b.id) on conflict do nothing;
    end if;
  end loop;
end $$;

create or replace function app.question_json(p_q uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', q.id, 'skill', q.skill, 'type', q.type, 'prompt', q.prompt,
                            'options', q.options, 'max_score', q.max_score)
  from public.questions q where q.id = p_q;
$$;

create or replace function app.auto_score(p_type text, p_answer jsonb, p_key jsonb) returns boolean
language plpgsql immutable as $$
begin
  if p_key is null or p_answer is null then return false; end if;
  if p_type in ('single_choice','true_false','ordering') then
    return p_answer = (p_key -> 'answer');
  elsif p_type in ('fill_blank','short_text','dictation') then
    return exists (select 1 from jsonb_array_elements_text(p_key -> 'answers') a
                   where lower(btrim(a)) = lower(btrim(p_answer #>> '{}')));
  end if;
  return false;
end $$;

-- ---------- learning path (rule based) ----------
create or replace function app.generate_path(p_user uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_path uuid; v_level uuid; v_today date := app.app_day(); v_due int;
begin
  select current_level_id into v_level from public.student_level_state where user_id = p_user;
  update public.learning_paths set status = 'superseded' where user_id = p_user and status = 'active';
  insert into public.learning_paths(user_id, generated_by, rationale)
  values (p_user, 'rules', 'Remaining lessons of the current HSK level in course order, one per day.')
  returning id into v_path;
  insert into public.learning_path_items(path_id, position, item_type, item_id, label, scheduled_for)
  select v_path, row_number() over (order by c.sort_order, u.sort_order, l.sort_order), 'lesson', l.id,
         l.title_i18n ->> 'en',
         v_today + (row_number() over (order by c.sort_order, u.sort_order, l.sort_order) - 1)::int
  from public.lessons l
  join public.units u on u.id = l.unit_id and u.status = 'published'
  join public.courses c on c.id = u.course_id and c.status = 'published' and c.level_id = v_level
  where l.status = 'published'
    and not exists (select 1 from public.student_progress sp where sp.user_id = p_user and sp.lesson_id = l.id);
  select count(*) into v_due from public.review_schedule where user_id = p_user and due_at <= now();
  if v_due > 0 then
    insert into public.learning_path_items(path_id, position, item_type, label, scheduled_for)
    values (v_path, 0, 'review', v_due || ' words to review', v_today);
  end if;
  return v_path;
end $$;

create or replace function public.generate_learning_path() returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  return app.generate_path(auth.uid());
end $$;

-- ---------- certificates ----------
create or replace function app.issue_certificate(p_user uuid, p_level uuid, p_attempt uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.certificates(certificate_code, user_id, level_id, exam_attempt_id, student_name)
  select 'HYA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)), p_user, p_level, p_attempt, pr.display_name
  from public.profiles pr where pr.id = p_user
  on conflict (user_id, level_id) do nothing;
end $$;

create or replace function public.verify_certificate(p_code text)
returns table(valid boolean, level smallint, issued_at timestamptz, student_name text, revoked boolean)
language sql stable security definer set search_path = '' as $$
  select (c.revoked_at is null), l.level, c.issued_at,
         case when coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'certificates.public_show_name'), false)
              then c.student_name else null end,
         (c.revoked_at is not null)
  from public.certificates c join public.hsk_levels l on l.id = c.level_id
  where c.certificate_code = upper(btrim(p_code));
$$;

-- ---------- lessons, exercises, SRS ----------
create or replace function public.complete_lesson(p_lesson uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.lessons l where l.id = p_lesson and l.status = 'published' and app.can_access(l.access_level)) then
    raise exception 'LESSON_NOT_AVAILABLE';
  end if;
  insert into public.student_progress(user_id, lesson_id) values (v_uid, p_lesson) on conflict do nothing;
  perform app.award_xp(v_uid, app.setting_num('xp.lesson', 10)::int, 'lesson_completed', 'lesson:' || v_uid || ':' || p_lesson);
  perform app.touch_streak(v_uid);
  perform app.check_badges(v_uid);
end $$;

create or replace function public.add_to_review(p_vocab uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.vocabulary_items v where v.id = p_vocab and v.status = 'published' and app.lesson_ok(v.lesson_id)) then
    raise exception 'ITEM_NOT_AVAILABLE';
  end if;
  insert into public.review_schedule(user_id, vocabulary_id) values (auth.uid(), p_vocab) on conflict do nothing;
end $$;

create or replace function public.review_submit(p_vocab uuid, p_grade int) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); r public.review_schedule; v_ease numeric; v_int int; v_rep int; v_lapses int;
        v_prev int; v_state text; v_due timestamptz;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_grade < 0 or p_grade > 5 then raise exception 'BAD_GRADE'; end if;
  select * into r from public.review_schedule where user_id = v_uid and vocabulary_id = p_vocab;
  if not found then raise exception 'NOT_SCHEDULED'; end if;
  v_ease := r.ease; v_int := r.interval_days; v_rep := r.repetitions; v_lapses := r.lapses; v_prev := r.interval_days;
  if p_grade < 3 then
    v_rep := 0; v_int := 0; v_lapses := v_lapses + 1; v_state := 'relearning';
    v_due := now() + interval '10 minutes';
    insert into public.mistake_history(user_id, vocabulary_id, skill) values (v_uid, p_vocab, 'vocab_grammar')
      on conflict (user_id, vocabulary_id) do update set wrong_count = public.mistake_history.wrong_count + 1, last_wrong_at = now();
  else
    v_rep := v_rep + 1;
    if v_rep = 1 then v_int := 1; elsif v_rep = 2 then v_int := 6; else v_int := round(v_int * v_ease)::int; end if;
    v_ease := greatest(1.3, v_ease + (0.1 - (5 - p_grade) * (0.08 + (5 - p_grade) * 0.02)));
    v_state := case when v_rep < 3 then 'learning' else 'review' end;
    v_due := now() + make_interval(days => v_int);
  end if;
  update public.review_schedule
     set ease = v_ease, interval_days = v_int, repetitions = v_rep, lapses = v_lapses, state = v_state,
         due_at = v_due, last_reviewed_at = now(),
         is_mastered = (v_int >= app.setting_num('srs.mastered_interval_days', 21))
   where user_id = v_uid and vocabulary_id = p_vocab;
  insert into public.review_history(user_id, vocabulary_id, grade, prev_interval, new_interval)
  values (v_uid, p_vocab, p_grade, v_prev, v_int);
  perform app.award_xp(v_uid, app.setting_num('xp.review', 2)::int, 'review',
          'review:' || v_uid || ':' || p_vocab || ':' || extract(epoch from now())::bigint);
  perform app.touch_streak(v_uid);
  return v_due;
end $$;

create or replace function public.submit_exercise(p_exercise uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); e public.exercises; q record; v_ok boolean; v_total int := 0; v_right int := 0;
        v_res jsonb := '[]'; v_pct numeric;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into e from public.exercises where id = p_exercise and status = 'published';
  if not found or not app.lesson_ok(e.lesson_id) then raise exception 'EXERCISE_NOT_AVAILABLE'; end if;
  for q in select qu.id, qu.type, qu.skill, k.correct, k.explanation_i18n
           from public.questions qu left join public.question_keys k on k.question_id = qu.id
           where qu.exercise_id = p_exercise and qu.status = 'published' order by qu.sort_order loop
    if q.type in ('free_writing','audio_response') then
      v_res := v_res || jsonb_build_object('question_id', q.id, 'manual', true);
    else
      v_ok := app.auto_score(q.type, p_answers -> q.id::text, q.correct);
      v_total := v_total + 1;
      if v_ok then v_right := v_right + 1;
      else
        insert into public.mistake_history(user_id, question_id, skill) values (v_uid, q.id, q.skill)
          on conflict (user_id, question_id) do update set wrong_count = public.mistake_history.wrong_count + 1, last_wrong_at = now();
      end if;
      v_res := v_res || jsonb_build_object('question_id', q.id, 'correct', v_ok,
                 'correct_answer', q.correct, 'explanation', q.explanation_i18n);
    end if;
  end loop;
  v_pct := case when v_total = 0 then 0 else round(v_right * 100.0 / v_total, 2) end;
  insert into public.exercise_results(user_id, exercise_id, score_percent, detail) values (v_uid, p_exercise, v_pct, v_res);
  perform app.award_xp(v_uid, app.setting_num('xp.exercise', 5)::int, 'exercise',
          'exercise:' || v_uid || ':' || p_exercise || ':' || app.app_day());
  perform app.touch_streak(v_uid);
  return jsonb_build_object('score_percent', v_pct, 'results', v_res);
end $$;

-- ---------- Premium ----------
create or replace function public.request_premium() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_plan public.plans; v_code text; v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_plan from public.plans where code = 'premium_30d' and is_active;
  if not found then raise exception 'NO_PLAN'; end if;
  if (select count(*) from public.payments where user_id = v_uid and status = 'pending') >= 3 then
    raise exception 'TOO_MANY_PENDING';
  end if;
  v_code := 'HY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.payments(user_id, plan_id, request_code, amount, currency)
  values (v_uid, v_plan.id, v_code, v_plan.price_amount, v_plan.currency) returning id into v_id;
  return jsonb_build_object('payment_id', v_id, 'request_code', v_code, 'amount', v_plan.price_amount, 'currency', v_plan.currency);
end $$;

create or replace function public.admin_activate_subscription(p_payment uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare p public.payments; v_plan public.plans; v_sub uuid;
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  select * into p from public.payments where id = p_payment for update;
  if not found or p.status <> 'pending' then raise exception 'PAYMENT_NOT_PENDING'; end if;
  if exists (select 1 from public.subscriptions s where s.user_id = p.user_id and s.status = 'active' and s.ends_at > now()) then
    raise exception 'ALREADY_ACTIVE';  -- interim behaviour for UNRESOLVED U-13
  end if;
  select * into v_plan from public.plans where id = p.plan_id;
  insert into public.subscriptions(user_id, plan_id, payment_id, starts_at, ends_at, activated_by)
  values (p.user_id, p.plan_id, p.id, now(), now() + make_interval(days => v_plan.duration_days), auth.uid())
  returning id into v_sub;
  update public.payments set status = 'verified', verified_by = auth.uid(), verified_at = now() where id = p.id;
  insert into public.notifications(user_id, category, title, body)
  values (p.user_id, 'premium', 'Premium activated', 'Your Premium is active for ' || v_plan.duration_days || ' days.');
  perform app.write_audit('subscription.activate', 'subscriptions', v_sub::text, jsonb_build_object('payment', p.id, 'user', p.user_id));
  return v_sub;
end $$;

create or replace function public.admin_reject_payment(p_payment uuid, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  update public.payments set status = 'rejected', admin_note = p_note, verified_by = auth.uid(), verified_at = now()
   where id = p_payment and status = 'pending';
  perform app.write_audit('payment.reject', 'payments', p_payment::text, jsonb_build_object('note', p_note));
end $$;

create or replace function public.admin_revoke_subscription(p_sub uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  update public.subscriptions set status = 'revoked', revoked_at = now(), revoked_by = auth.uid(), revoke_reason = p_reason
   where id = p_sub and status = 'active';
  perform app.write_audit('subscription.revoke', 'subscriptions', p_sub::text, jsonb_build_object('reason', p_reason));
end $$;

-- ---------- exams ----------
create or replace function app.finalize_attempt(p_attempt uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.exam_attempts; bp public.exam_blueprints; v_pct numeric; v_thr numeric; v_min numeric;
        v_by_skill jsonb; v_passed boolean; v_cur smallint; v_next uuid; v_est int; v_acc numeric;
begin
  select * into a from public.exam_attempts where id = p_attempt for update;
  if a.status = 'graded' then return; end if;
  select * into bp from public.exam_blueprints where id = a.blueprint_id;
  select coalesce(sum(x.score), 0) * 100.0 / nullif(sum(x.max_score), 0) into v_pct
    from public.exam_answers x where x.attempt_id = p_attempt and x.score is not null;
  v_pct := coalesce(v_pct, 0);
  select coalesce(jsonb_object_agg(s.section, round(s.pct, 2)), '{}') into v_by_skill from (
    select aq.section, coalesce(sum(x.score), 0) * 100.0 / nullif(sum(x.max_score), 0) as pct
    from public.exam_attempt_questions aq join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
    where aq.attempt_id = p_attempt and x.score is not null group by aq.section) s;
  v_thr := case when a.exam_type = 'final' then app.setting_num('exam.final.pass_percent', 70)
                else coalesce(bp.pass_percent, (select pass_percent from public.hsk_levels where id = a.level_id), 70) end;
  v_min := coalesce(bp.min_section_percent, (select (value #>> '{}')::numeric from public.app_settings where key = 'exam.min_section_percent' and value <> 'null'::jsonb));
  v_passed := v_pct >= v_thr;
  if v_min is not null and exists (select 1 from jsonb_each_text(v_by_skill) e where e.value::numeric < v_min) then
    v_passed := false;
  end if;
  if a.exam_type = 'placement' then v_passed := null; end if;
  update public.exam_attempts
     set status = 'graded', score_percent = round(v_pct, 2), score_by_skill = v_by_skill, passed = v_passed, graded_at = now()
   where id = p_attempt;

  if a.exam_type = 'final' and v_passed then
    insert into public.level_completions(user_id, level_id, exam_attempt_id) values (a.user_id, a.level_id, p_attempt)
      on conflict (user_id, level_id) do nothing;
    select level into v_cur from public.hsk_levels where id = a.level_id;
    select id into v_next from public.hsk_levels where level = v_cur + 1;
    if v_next is not null then
      update public.student_level_state set current_level_id = v_next, level_started_at = now() where user_id = a.user_id;
    end if;
    perform app.award_xp(a.user_id, app.setting_num('xp.exam_pass', 100)::int, 'level_passed', 'final:' || p_attempt);
    if coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'certificates.issue_on_level_pass'), false) then
      perform app.issue_certificate(a.user_id, a.level_id, p_attempt);
    end if;
    perform app.check_badges(a.user_id);
    perform app.generate_path(a.user_id);
  elsif a.exam_type = 'placement' then
    v_acc := app.setting_num('placement.level_accuracy', 0.6);
    select coalesce(max(t.level), 1) into v_est from (
      select hl.level, avg(case when x.is_correct then 1.0 else 0.0 end) as acc
      from public.exam_answers x join public.questions q on q.id = x.question_id join public.hsk_levels hl on hl.id = q.level_id
      where x.attempt_id = p_attempt and x.is_correct is not null group by hl.level) t where t.acc >= v_acc;
    update public.exam_attempts set estimated_level = v_est where id = p_attempt;
    update public.student_level_state set current_level_id = (select id from public.hsk_levels where level = v_est), level_started_at = now()
     where user_id = a.user_id;
    insert into public.learning_profiles(user_id, estimated_level, skill_scores, weaknesses, placement_attempt_id)
    values (a.user_id, v_est, v_by_skill,
            (select coalesce(jsonb_agg(e.key order by e.value::numeric), '[]') from (select * from jsonb_each_text(v_by_skill) order by value::numeric limit 2) e),
            p_attempt)
    on conflict (user_id) do update set estimated_level = excluded.estimated_level, skill_scores = excluded.skill_scores,
      weaknesses = excluded.weaknesses, placement_attempt_id = excluded.placement_attempt_id, updated_at = now();
    perform app.generate_path(a.user_id);
  end if;
end $$;

create or replace function public.start_exam_attempt(p_type public.exam_type, p_level uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); bp public.exam_blueprints; v_id uuid; v_sec jsonb; v_q uuid; v_cnt int; v_pos int := 0;
        v_cur uuid; v_level uuid := p_level; v_n int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  update public.exam_attempts set status = 'expired'
   where user_id = v_uid and status = 'in_progress' and expires_at is not null and expires_at < now();
  if exists (select 1 from public.exam_attempts where user_id = v_uid and exam_type = p_type and status = 'in_progress') then
    raise exception 'ATTEMPT_ACTIVE';
  end if;
  if p_type = 'placement' then v_level := null; end if;
  if p_type in ('mock','progress','final') and v_level is null then raise exception 'LEVEL_REQUIRED'; end if;
  if p_type = 'final' then
    select current_level_id into v_cur from public.student_level_state where user_id = v_uid;
    if v_cur is distinct from v_level then raise exception 'NOT_CURRENT_LEVEL'; end if;
    select count(*) into v_n from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
     where c.level_id = v_level and l.status = 'published' and u.status = 'published' and c.status = 'published';
    if v_n = 0 then raise exception 'NO_LESSONS'; end if;
    if exists (select 1 from public.lessons l join public.units u on u.id = l.unit_id join public.courses c on c.id = u.course_id
               where c.level_id = v_level and l.status = 'published' and u.status = 'published' and c.status = 'published'
                 and not exists (select 1 from public.student_progress sp where sp.user_id = v_uid and sp.lesson_id = l.id)) then
      raise exception 'LESSONS_INCOMPLETE';
    end if;
    if exists (select 1 from public.exam_attempts where user_id = v_uid and exam_type = 'final' and level_id = v_level
               and attempt_date = app.app_day()
               and (status <> 'expired' or coalesce((select (value #>> '{}')::boolean from public.app_settings where key = 'exam.abandoned_counts'), true))) then
      raise exception 'DAILY_LIMIT';
    end if;
  end if;
  select * into bp from public.exam_blueprints
   where exam_type = p_type and status = 'published' and level_id is not distinct from v_level
   order by created_at desc limit 1;
  if not found then raise exception 'NO_BLUEPRINT'; end if;
  insert into public.exam_attempts(user_id, exam_type, level_id, blueprint_id, expires_at, attempt_date)
  values (v_uid, p_type, v_level, bp.id,
          case when bp.duration_minutes is null then null else now() + make_interval(mins => bp.duration_minutes) end,
          app.app_day())
  returning id into v_id;
  if p_type <> 'placement' then
    for v_sec in select jsonb_array_elements(bp.sections) loop
      v_cnt := 0;
      for v_q in select q.id from public.questions q
                  where q.status = 'published' and q.skill = (v_sec ->> 'skill')::public.skill
                    and q.pool = coalesce(v_sec ->> 'pool', p_type::text)
                    and (q.level_id is null or q.level_id = v_level)
                  order by random() limit (v_sec ->> 'count')::int loop
        v_pos := v_pos + 1; v_cnt := v_cnt + 1;
        insert into public.exam_attempt_questions(attempt_id, question_id, position, section)
        values (v_id, v_q, v_pos, (v_sec ->> 'skill')::public.skill);
      end loop;
      if v_cnt < (v_sec ->> 'count')::int then raise exception 'EXAM_NOT_READY'; end if;
    end loop;
  end if;
  return v_id;
end $$;

create or replace function public.next_placement_question(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); a public.exam_attempts; bp public.exam_blueprints; v_sec jsonb; v_skill public.skill;
        v_need int; v_have int; v_target int; v_lvl int; v_ok boolean; v_found boolean; v_q uuid; v_pending uuid;
begin
  select * into a from public.exam_attempts where id = p_attempt and user_id = v_uid and exam_type = 'placement' and status = 'in_progress';
  if not found then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
  select * into bp from public.exam_blueprints where id = a.blueprint_id;
  select aq.question_id into v_pending from public.exam_attempt_questions aq
    left join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
   where aq.attempt_id = p_attempt and x.question_id is null order by aq.position limit 1;
  if v_pending is not null then return app.question_json(v_pending); end if;
  for v_sec in select jsonb_array_elements(bp.sections) loop
    v_skill := (v_sec ->> 'skill')::public.skill; v_need := (v_sec ->> 'count')::int;
    select count(*) into v_have from public.exam_attempt_questions where attempt_id = p_attempt and section = v_skill;
    continue when v_have >= v_need;
    select hl.level, x.is_correct into v_lvl, v_ok
      from public.exam_attempt_questions aq join public.questions q on q.id = aq.question_id
      join public.hsk_levels hl on hl.id = q.level_id
      join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
     where aq.attempt_id = p_attempt and aq.section = v_skill order by aq.position desc limit 1;
    v_found := found;
    v_target := case when not v_found then 3 when v_ok is true then least(6, v_lvl + 1)
                     when v_ok is false then greatest(1, v_lvl - 1) else v_lvl end;
    select q.id into v_q from public.questions q join public.hsk_levels hl on hl.id = q.level_id
     where q.status = 'published' and q.pool = 'placement' and q.skill = v_skill
       and q.id not in (select question_id from public.exam_attempt_questions where attempt_id = p_attempt)
     order by abs(hl.level - v_target), random() limit 1;
    continue when v_q is null;
    insert into public.exam_attempt_questions(attempt_id, question_id, position, section)
    values (p_attempt, v_q, (select count(*) + 1 from public.exam_attempt_questions where attempt_id = p_attempt), v_skill);
    return app.question_json(v_q);
  end loop;
  return null;
end $$;

create or replace function public.get_exam_questions(p_attempt uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_att public.exam_attempts;
begin
  select * into v_att from public.exam_attempts where id = p_attempt and user_id = auth.uid();
  if not found then raise exception 'ATTEMPT_NOT_FOUND'; end if;
  return jsonb_build_object('attempt', jsonb_build_object('id', v_att.id, 'exam_type', v_att.exam_type, 'status', v_att.status,
           'expires_at', v_att.expires_at, 'level_id', v_att.level_id),
    'questions', (select coalesce(jsonb_agg(app.question_json(aq.question_id)
           || jsonb_build_object('position', aq.position, 'section', aq.section, 'answer', x.answer) order by aq.position), '[]')
      from public.exam_attempt_questions aq
      left join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
     where aq.attempt_id = p_attempt));
end $$;

create or replace function public.save_exam_answer(p_attempt uuid, p_question uuid, p_answer jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.exam_attempts; q public.questions; k jsonb; v_ok boolean;
begin
  select * into a from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found or a.status <> 'in_progress' then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
  if a.expires_at is not null and now() > a.expires_at then
    update public.exam_attempts set status = 'expired' where id = p_attempt;
    raise exception 'EXPIRED';
  end if;
  if not exists (select 1 from public.exam_attempt_questions where attempt_id = p_attempt and question_id = p_question) then
    raise exception 'QUESTION_NOT_IN_ATTEMPT';
  end if;
  select * into q from public.questions where id = p_question;
  if a.exam_type = 'placement' and q.type not in ('free_writing','audio_response') then
    select correct into k from public.question_keys where question_id = p_question;
    v_ok := app.auto_score(q.type, p_answer, k);
  end if;
  insert into public.exam_answers(attempt_id, question_id, answer, answered_at, is_correct)
  values (p_attempt, p_question, p_answer, now(), v_ok)
  on conflict (attempt_id, question_id) do update set answer = excluded.answer, answered_at = now(), is_correct = excluded.is_correct;
end $$;

create or replace function public.submit_exam_attempt(p_attempt uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare a public.exam_attempts; r record; v_ok boolean; v_pending int;
begin
  select * into a from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found or a.status not in ('in_progress') then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
  for r in select aq.question_id, q.type, q.max_score, k.correct from public.exam_attempt_questions aq
             join public.questions q on q.id = aq.question_id left join public.question_keys k on k.question_id = q.id
            where aq.attempt_id = p_attempt loop
    insert into public.exam_answers(attempt_id, question_id, answer) values (p_attempt, r.question_id, null) on conflict do nothing;
    if r.type in ('free_writing','audio_response') then
      update public.exam_answers set needs_review = true, max_score = r.max_score, score = null
       where attempt_id = p_attempt and question_id = r.question_id;
    else
      v_ok := app.auto_score(r.type, (select answer from public.exam_answers where attempt_id = p_attempt and question_id = r.question_id), r.correct);
      update public.exam_answers set is_correct = v_ok, score = case when v_ok then r.max_score else 0 end,
             max_score = r.max_score, needs_review = false, graded_by = 'auto'
       where attempt_id = p_attempt and question_id = r.question_id;
    end if;
  end loop;
  update public.exam_attempts set submitted_at = now() where id = p_attempt;
  select count(*) into v_pending from public.exam_answers where attempt_id = p_attempt and needs_review and score is null;
  -- placement is finalized immediately; free-writing answers stay pending (excluded from the estimate)
  if v_pending > 0 and a.exam_type <> 'placement' then
    update public.exam_attempts set status = 'grading' where id = p_attempt;
    return 'grading';
  end if;
  perform app.finalize_attempt(p_attempt);
  return 'graded';
end $$;

create or replace function public.admin_grade_answer(p_attempt uuid, p_question uuid, p_score numeric, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_max numeric;
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  select max_score into v_max from public.exam_answers where attempt_id = p_attempt and question_id = p_question and needs_review;
  if v_max is null then raise exception 'NOTHING_TO_GRADE'; end if;
  if p_score < 0 or p_score > v_max then raise exception 'BAD_SCORE'; end if;
  update public.exam_answers set score = p_score, is_correct = (p_score >= v_max), feedback = p_feedback, graded_by = 'admin'
   where attempt_id = p_attempt and question_id = p_question;
  if not exists (select 1 from public.exam_answers where attempt_id = p_attempt and needs_review and score is null) then
    perform app.finalize_attempt(p_attempt);
  end if;
  perform app.write_audit('exam.grade', 'exam_attempts', p_attempt::text, jsonb_build_object('question', p_question, 'score', p_score));
end $$;

create or replace function public.get_attempt_review(p_attempt uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and (user_id = auth.uid() or app.is_super_admin());
  if not found then raise exception 'ATTEMPT_NOT_FOUND'; end if;
  if a.status <> 'graded' and not app.is_super_admin() then raise exception 'NOT_GRADED'; end if;
  return jsonb_build_object('attempt', to_jsonb(a), 'items',
    (select coalesce(jsonb_agg(jsonb_build_object('question', app.question_json(aq.question_id), 'section', aq.section,
        'answer', x.answer, 'is_correct', x.is_correct, 'score', x.score, 'max_score', x.max_score, 'feedback', x.feedback,
        'correct', k.correct, 'explanation', k.explanation_i18n) order by aq.position), '[]')
     from public.exam_attempt_questions aq
     left join public.exam_answers x on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
     left join public.question_keys k on k.question_id = aq.question_id
     where aq.attempt_id = p_attempt));
end $$;

-- ---------- AI quota (service role only) ----------
create or replace function app.consume_ai_message(p_user uuid, p_limit int) returns int
language plpgsql security definer set search_path = '' as $$
declare v_used int;
begin
  insert into public.ai_usage(user_id, usage_date, messages_used) values (p_user, app.app_day(), 1)
  on conflict (user_id, usage_date) do update set messages_used = public.ai_usage.messages_used + 1
    where public.ai_usage.messages_used < p_limit
  returning messages_used into v_used;
  return v_used;  -- null = limit reached
end $$;
create or replace function public.consume_ai_message(p_user uuid, p_limit int) returns int
language sql security definer set search_path = '' as $$ select app.consume_ai_message(p_user, p_limit); $$;

-- ---------- leaderboards, directory, admin lists ----------
create or replace function public.get_leaderboard(p_scope text, p_level int default null)
returns table(rank bigint, display_name text, avatar_path text, xp int, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select row_number() over (order by s.xp_total desc, p.created_at), p.display_name, p.avatar_path, s.xp_total, (p.id = auth.uid())
  from public.user_stats s
  join public.profiles p on p.id = s.user_id
  join public.user_settings us on us.user_id = s.user_id
  join public.student_level_state st on st.user_id = s.user_id
  join public.hsk_levels hl on hl.id = st.current_level_id
  where auth.uid() is not null and (us.privacy_leaderboard or p.id = auth.uid())
    and (p_scope = 'global' or hl.level = p_level)
  order by 1 limit 50;
$$;

create or replace function public.get_public_learners()
returns table(display_name text, avatar_path text, hsk_level smallint, xp int)
language sql stable security definer set search_path = '' as $$
  select p.display_name, p.avatar_path, hl.level, s.xp_total
  from public.user_settings us join public.profiles p on p.id = us.user_id
  join public.user_stats s on s.user_id = us.user_id
  join public.student_level_state st on st.user_id = us.user_id
  join public.hsk_levels hl on hl.id = st.current_level_id
  where auth.uid() is not null and us.privacy_find_me and us.privacy_profile_visible and p.id <> auth.uid()
  order by s.xp_total desc limit 100;
$$;

create or replace function public.admin_list_students()
returns table(id uuid, display_name text, email text, created_at timestamptz, hsk_level smallint, xp int, premium_until timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  return query
  select p.id, p.display_name, u.email::text, p.created_at, hl.level, s.xp_total,
         (select max(sb.ends_at) from public.subscriptions sb where sb.user_id = p.id and sb.status = 'active' and sb.ends_at > now())
  from public.profiles p join auth.users u on u.id = p.id
  join public.user_stats s on s.user_id = p.id
  join public.student_level_state st on st.user_id = p.id
  join public.hsk_levels hl on hl.id = st.current_level_id
  order by p.created_at desc limit 500;
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  return jsonb_build_object(
    'students', (select count(*) from public.profiles),
    'active_premium', (select count(distinct user_id) from public.subscriptions where status = 'active' and ends_at > now()),
    'pending_payments', (select count(*) from public.payments where status = 'pending'),
    'lessons_published', (select count(*) from public.lessons where status = 'published'),
    'attempts_last_7d', (select count(*) from public.exam_attempts where started_at > now() - interval '7 days'),
    'ai_messages_today', (select coalesce(sum(messages_used), 0) from public.ai_usage where usage_date = app.app_day()),
    'open_reports', (select count(*) from public.community_reports where status = 'open'),
    'ungraded_answers', (select count(*) from public.exam_answers where needs_review and score is null),
    'demo_rows', (select count(*) from public.courses where is_demo) + (select count(*) from public.vocabulary_items where is_demo));
end $$;

create or replace function public.admin_remove_demo_content() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  delete from public.exercises where is_demo;   -- cascades to questions/keys
  delete from public.questions where is_demo;
  delete from public.presentations where is_demo;
  delete from public.vocabulary_items where is_demo;
  delete from public.grammar_points where is_demo;
  delete from public.dictionary_entries where is_demo;
  delete from public.characters where is_demo;
  delete from public.video_lessons where is_demo;
  delete from public.library_items where is_demo;
  delete from public.culture_articles where is_demo;
  delete from public.lessons where is_demo;
  delete from public.units where is_demo;
  delete from public.courses where is_demo;
  perform app.write_audit('demo.remove', 'content', null, null);
end $$;

-- ---------- community ----------
create or replace function public.create_post(p_group uuid, p_kind text, p_title text, p_body text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if (select count(*) from public.community_posts where author_id = v_uid and created_at > now() - interval '1 hour')
       >= app.setting_num('community.max_posts_per_hour', 5) then raise exception 'RATE_LIMIT'; end if;
  insert into public.community_posts(author_id, group_id, kind, title, body)
  values (v_uid, p_group, p_kind, btrim(p_title), btrim(p_body)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.create_comment(p_post uuid, p_body text, p_is_answer boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from public.community_posts where id = p_post and status = 'visible') then raise exception 'POST_NOT_FOUND'; end if;
  if (select count(*) from public.community_comments where author_id = v_uid and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'RATE_LIMIT';
  end if;
  insert into public.community_comments(post_id, author_id, body, is_answer) values (p_post, v_uid, btrim(p_body), p_is_answer) returning id into v_id;
  update public.community_posts set comment_count = comment_count + 1 where id = p_post;
  return v_id;
end $$;

create or replace function public.toggle_like(p_type text, p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_liked boolean;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if exists (select 1 from public.community_likes where user_id = v_uid and target_type = p_type and target_id = p_id) then
    delete from public.community_likes where user_id = v_uid and target_type = p_type and target_id = p_id; v_liked := false;
  else
    insert into public.community_likes values (v_uid, p_type, p_id); v_liked := true;
  end if;
  if p_type = 'post' then
    update public.community_posts set like_count = (select count(*) from public.community_likes where target_type = 'post' and target_id = p_id) where id = p_id;
  end if;
  return v_liked;
end $$;

create or replace function public.report_content(p_type text, p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  insert into public.community_reports(reporter_id, target_type, target_id, reason) values (auth.uid(), p_type, p_id, p_reason)
  on conflict do nothing;
end $$;

create or replace function public.admin_moderate(p_type text, p_id uuid, p_status text, p_report uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_super_admin() then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('visible','hidden','removed') then raise exception 'BAD_STATUS'; end if;
  if p_type = 'post' then update public.community_posts set status = p_status where id = p_id;
  else update public.community_comments set status = p_status where id = p_id; end if;
  if p_report is not null then
    update public.community_reports set status = case when p_status = 'visible' then 'dismissed' else 'actioned' end, handled_by = auth.uid() where id = p_report;
  end if;
  perform app.write_audit('moderate.' || p_status, p_type, p_id::text, null);
end $$;

-- community views (author names without exposing profiles)
create or replace view public.community_posts_v as
  select p.id, p.group_id, p.kind, p.title, p.body, p.status, p.like_count, p.comment_count, p.created_at,
         p.author_id, pr.display_name as author_name, pr.avatar_path as author_avatar
  from public.community_posts p join public.profiles pr on pr.id = p.author_id
  where p.status = 'visible' or app.is_super_admin() or p.author_id = auth.uid();
create or replace view public.community_comments_v as
  select c.id, c.post_id, c.body, c.is_answer, c.status, c.created_at, c.author_id, pr.display_name as author_name
  from public.community_comments c join public.profiles pr on pr.id = c.author_id
  where c.status = 'visible' or app.is_super_admin() or c.author_id = auth.uid();

-- ---------- triggers ----------
do $$ declare t text; begin
  for t in select table_name from information_schema.columns
           where table_schema = 'public' and column_name = 'updated_at'
             and table_name in (select tablename from pg_tables where schemaname = 'public') loop
    execute format('create trigger %I before update on public.%I for each row execute function app.touch_updated_at()', t || '_touch', t);
  end loop;
  for t in select unnest(array['courses','lessons','presentations','video_lessons','library_items','culture_articles']) loop
    execute format('create trigger %I before insert on public.%I for each row execute function app.apply_default_access()', t || '_access', t);
  end loop;
end $$;

-- exam attempts: fix attempt_date server-side
-- (set in start_exam_attempt; no client insert policy exists)

-- seed: CONFIRMED placement structure (PRD 7): 10 listening, 10 reading, 10 writing, 10 vocab/grammar
insert into public.exam_blueprints(exam_type, level_id, title, sections, status)
values ('placement', null, 'Placement test (internal, not official HSK)',
  '[{"skill":"listening","count":10,"pool":"placement"},{"skill":"reading","count":10,"pool":"placement"},{"skill":"writing","count":10,"pool":"placement"},{"skill":"vocab_grammar","count":10,"pool":"placement"}]',
  'published');
