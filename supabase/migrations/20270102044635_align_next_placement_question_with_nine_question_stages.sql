-- Align sequential Placement Test progression with the current 9-question HSK-stage blueprint.
-- Each HSK stage contains 3 listening, 3 reading, and 3 vocabulary/grammar questions.
create or replace function public.next_placement_question(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  a public.exam_attempts;
  v_skill public.skill;
  v_q uuid;
  v_pending uuid;
  v_count int;
  v_skill_count int;
  v_pos int;
  v_pct numeric;
  v_pass boolean;
  v_high smallint;
  v_total numeric;
  v_max numeric;
  v_level_id uuid;
  v_result jsonb;
begin
  select * into a
  from public.exam_attempts
  where id = p_attempt
    and user_id = v_uid
    and exam_type = 'placement'
    and status = 'in_progress'
  for update;

  if not found then
    raise exception 'ATTEMPT_NOT_ACTIVE';
  end if;

  if a.placement_stage_result is not null then
    if coalesce((a.placement_stage_result->>'finished')::boolean, false) then
      return a.placement_stage_result;
    end if;
    update public.exam_attempts
      set placement_stage_result = null
      where id = p_attempt;
    select * into a from public.exam_attempts where id = p_attempt;
  end if;

  -- Return an already assigned unanswered question for this HSK stage.
  select aq.question_id into v_pending
  from public.exam_attempt_questions aq
  left join public.exam_answers x
    on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
  join public.questions q on q.id = aq.question_id
  join public.hsk_levels hl on hl.id = q.level_id
  where aq.attempt_id = p_attempt
    and hl.level = a.placement_stage
    and q.skill in ('listening','reading','vocab_grammar')
    and x.question_id is null
  order by aq.position
  limit 1;

  if v_pending is not null then
    return app.question_json(v_pending);
  end if;

  -- Fill only missing questions, preserving any answers already saved.
  select coalesce(max(position), 0)
    into v_pos
    from public.exam_attempt_questions
    where attempt_id = p_attempt;

  for v_skill in
    select unnest(array['listening','reading','vocab_grammar']::public.skill[])
  loop
    select count(*) into v_skill_count
    from public.exam_attempt_questions aq
    join public.questions q on q.id = aq.question_id
    join public.hsk_levels hl on hl.id = q.level_id
    where aq.attempt_id = p_attempt
      and hl.level = a.placement_stage
      and q.skill = v_skill;

    for v_q in
      select q.id
      from public.questions q
      join public.hsk_levels hl on hl.id = q.level_id
      where q.status = 'published'
        and q.pool = 'placement'
        and q.skill = v_skill
        and hl.level = a.placement_stage
        and not exists (
          select 1
          from public.exam_attempt_questions existing
          where existing.attempt_id = p_attempt
            and existing.question_id = q.id
        )
      order by random()
      limit greatest(0, 3 - v_skill_count)
    loop
      v_pos := v_pos + 1;
      insert into public.exam_attempt_questions(attempt_id, question_id, position, section)
      values (p_attempt, v_q, v_pos, v_skill);
      v_skill_count := v_skill_count + 1;
    end loop;
  end loop;

  select count(*) into v_count
  from public.exam_attempt_questions aq
  join public.questions q on q.id = aq.question_id
  join public.hsk_levels hl on hl.id = q.level_id
  where aq.attempt_id = p_attempt
    and hl.level = a.placement_stage
    and q.skill in ('listening','reading','vocab_grammar');

  if v_count <> 9 then
    raise exception 'PLACEMENT_STAGE_NOT_READY: HSK %, found % of 9',
      a.placement_stage, v_count;
  end if;

  select aq.question_id into v_pending
  from public.exam_attempt_questions aq
  left join public.exam_answers x
    on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
  join public.questions q on q.id = aq.question_id
  join public.hsk_levels hl on hl.id = q.level_id
  where aq.attempt_id = p_attempt
    and hl.level = a.placement_stage
    and q.skill in ('listening','reading','vocab_grammar')
    and x.question_id is null
  order by aq.position
  limit 1;

  if v_pending is not null then
    return app.question_json(v_pending);
  end if;

  select coalesce(sum(x.score), 0), coalesce(sum(x.max_score), 0)
    into v_total, v_max
  from public.exam_attempt_questions aq
  join public.questions q on q.id = aq.question_id
  join public.hsk_levels hl on hl.id = q.level_id
  join public.exam_answers x
    on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
  where aq.attempt_id = p_attempt
    and hl.level = a.placement_stage
    and q.skill in ('listening','reading','vocab_grammar');

  if v_max = 0 then
    raise exception 'PLACEMENT_STAGE_NOT_SCORED';
  end if;

  v_pct := round(v_total * 100 / v_max, 2);
  v_pass := v_pct >= 60;
  v_high := case
    when v_pass then a.placement_stage
    else coalesce((select max(x) from unnest(a.placement_passed_levels) x), 0)
  end;

  if v_pass and a.placement_stage < 6 then
    v_result := jsonb_build_object(
      'stage_complete', true,
      'passed', true,
      'stage', a.placement_stage,
      'score', v_pct,
      'highest_passed', a.placement_stage,
      'finished', false
    );
    update public.exam_attempts
    set placement_passed_levels = array_append(placement_passed_levels, a.placement_stage),
        placement_stage = placement_stage + 1,
        placement_stage_result = v_result
    where id = p_attempt;
    return v_result;
  end if;

  if v_pass then
    v_high := 6;
  end if;

  select id into v_level_id
  from public.hsk_levels
  where level = v_high;

  update public.exam_attempts
  set status = 'graded',
      submitted_at = now(),
      graded_at = now(),
      score_percent = v_pct,
      passed = v_pass,
      estimated_level = nullif(v_high, 0),
      provisional = false,
      pending_manual = 0,
      placement_passed_levels = case
        when v_pass then array_append(placement_passed_levels, 6)
        else placement_passed_levels
      end,
      placement_stage_result = jsonb_build_object(
        'stage_complete', true,
        'passed', v_pass,
        'stage', a.placement_stage,
        'score', v_pct,
        'highest_passed', v_high,
        'finished', true
      )
  where id = p_attempt;

  if v_high > 0 then
    insert into public.student_level_state(user_id, current_level_id, level_started_at)
    values (a.user_id, v_level_id, now())
    on conflict (user_id) do update
      set current_level_id = excluded.current_level_id,
          level_started_at = excluded.level_started_at;

    insert into public.learning_profiles(
      user_id, estimated_level, skill_scores, weaknesses, placement_attempt_id
    )
    values (a.user_id, v_high, '{}'::jsonb, '[]'::jsonb, p_attempt)
    on conflict (user_id) do update
      set estimated_level = excluded.estimated_level,
          placement_attempt_id = excluded.placement_attempt_id,
          updated_at = now();
  end if;

  return (
    select placement_stage_result
    from public.exam_attempts
    where id = p_attempt
  );
end;
$function$;
