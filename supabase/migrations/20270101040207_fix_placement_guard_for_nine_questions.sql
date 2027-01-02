-- Keep the Placement Test database guard aligned with the active 3×3 format.
-- Each HSK stage contains 3 Listening, 3 Reading and 3 Vocabulary & Grammar questions.

update public.exam_blueprints
set sections = jsonb_build_array(
  jsonb_build_object('pool','placement','count',3,'skill','listening'),
  jsonb_build_object('pool','placement','count',3,'skill','reading'),
  jsonb_build_object('pool','placement','count',3,'skill','vocab_grammar')
), updated_at = now()
where exam_type = 'placement' and status = 'published';

create or replace function app.guard_placement_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_bp public.exam_blueprints;
  v_assigned int;
  v_answered int;
  v_bad int;
  v_expected int;
begin
  if tg_op = 'INSERT' and new.exam_type = 'placement' then
    select * into v_bp from public.exam_blueprints where id = new.blueprint_id;
    if not found then raise exception 'PLACEMENT_TEST_NOT_CONFIGURED'; end if;

    if jsonb_array_length(v_bp.sections) <> 3
       or exists (
         select 1 from jsonb_array_elements(v_bp.sections) s
         where (s->>'count')::int <> 3
            or (s->>'skill') not in ('listening','reading','vocab_grammar')
       ) then
      raise exception 'PLACEMENT_BLUEPRINT_INVALID';
    end if;

    select count(*) into v_bad
    from public.hsk_levels hl
    cross join unnest(array['listening','reading','vocab_grammar']::text[]) sk(skill)
    where (
      select count(*) from public.questions q
      where q.level_id = hl.id
        and q.pool = 'placement'
        and q.status = 'published'
        and q.skill::text = sk.skill
    ) < 3;

    if v_bad > 0 then raise exception 'PLACEMENT_TEST_NOT_READY'; end if;
  end if;

  if tg_op = 'UPDATE' and new.exam_type = 'placement'
     and new.status = 'graded' and old.status is distinct from 'graded' then
    v_expected := new.placement_stage::int * 9;

    select count(*) into v_assigned
    from public.exam_attempt_questions aq
    where aq.attempt_id = new.id;

    select count(*) into v_answered
    from public.exam_answers x
    where x.attempt_id = new.id
      and x.answer is not null
      and x.answer <> 'null'::jsonb;

    select count(*) into v_bad
    from generate_series(1, new.placement_stage::int) stage_no
    cross join unnest(array['listening','reading','vocab_grammar']::text[]) sk(skill)
    where (
      select count(*)
      from public.exam_attempt_questions aq
      join public.questions q on q.id = aq.question_id
      join public.hsk_levels hl on hl.id = q.level_id
      where aq.attempt_id = new.id
        and hl.level = stage_no
        and q.skill::text = sk.skill
    ) <> 3;

    if v_assigned <> v_expected or v_answered <> v_expected or v_bad > 0 then
      raise exception 'PLACEMENT_STAGE_INCOMPLETE';
    end if;
  end if;

  return new;
end;
$function$;
