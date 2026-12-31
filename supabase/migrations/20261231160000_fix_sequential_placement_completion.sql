-- Correct six-stage Placement Test configuration and stage-aware completion guard.
update public.exam_blueprints
set sections = jsonb_build_array(
  jsonb_build_object('pool','placement','count',10,'skill','listening'),
  jsonb_build_object('pool','placement','count',10,'skill','reading'),
  jsonb_build_object('pool','placement','count',10,'skill','writing'),
  jsonb_build_object('pool','placement','count',10,'skill','vocab_grammar')
),
pass_percent = 60,
min_section_percent = null
where exam_type = 'placement' and status = 'published';

create or replace function app.guard_placement_attempt()
returns trigger
language plpgsql
security definer
set search_path to ''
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
    if jsonb_array_length(v_bp.sections) <> 4
       or exists (
         select 1 from jsonb_array_elements(v_bp.sections) s
         where (s->>'count')::int <> 10
            or (s->>'skill') not in ('listening','reading','writing','vocab_grammar')
       ) then
      raise exception 'PLACEMENT_BLUEPRINT_INVALID';
    end if;
    select count(*) into v_bad
    from public.hsk_levels hl
    cross join unnest(array['listening','reading','writing','vocab_grammar']::text[]) sk(skill)
    where (
      select count(*) from public.questions q
      where q.level_id = hl.id and q.pool = 'placement'
        and q.status = 'published' and q.skill::text = sk.skill
    ) <> 10;
    if v_bad > 0 then raise exception 'PLACEMENT_TEST_NOT_READY'; end if;
  end if;

  if tg_op = 'UPDATE' and new.exam_type = 'placement'
     and new.status = 'graded' and old.status is distinct from 'graded' then
    v_expected := new.placement_stage::int * 40;
    select count(*) into v_assigned from public.exam_attempt_questions aq where aq.attempt_id = new.id;
    select count(*) into v_answered from public.exam_answers x
      where x.attempt_id = new.id and x.answer is not null and x.answer <> 'null'::jsonb;
    select count(*) into v_bad
    from generate_series(1, new.placement_stage::int) stage_no
    cross join unnest(array['listening','reading','writing','vocab_grammar']::text[]) sk(skill)
    where (
      select count(*) from public.exam_attempt_questions aq
      join public.questions q on q.id = aq.question_id
      join public.hsk_levels hl on hl.id = q.level_id
      where aq.attempt_id = new.id and hl.level = stage_no and q.skill::text = sk.skill
    ) <> 10;
    if v_assigned <> v_expected or v_answered <> v_expected or v_bad > 0 then
      raise exception 'PLACEMENT_STAGE_INCOMPLETE';
    end if;
  end if;
  return new;
end;
$function$;

create or replace function public.save_exam_answer(p_attempt uuid,p_question uuid,p_answer jsonb)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
 a public.exam_attempts; q public.questions; k jsonb; v_ok boolean; v_text text;
 v_chars int; v_sentences int; v_level int; v_score numeric:=0; v_max numeric; v_min_chars int;
begin
 select * into a from public.exam_attempts where id=p_attempt and user_id=auth.uid() for update;
 if not found or a.status<>'in_progress' then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
 if a.expires_at is not null and now()>a.expires_at then
   update public.exam_attempts set status='expired' where id=p_attempt;
   raise exception 'EXPIRED';
 end if;
 if not exists(select 1 from public.exam_attempt_questions where attempt_id=p_attempt and question_id=p_question) then
   raise exception 'QUESTION_NOT_IN_ATTEMPT';
 end if;
 select * into q from public.questions where id=p_question;
 v_max:=coalesce(q.max_score,1);
 if a.exam_type='placement' and q.type='free_writing' then
  if p_answer->>'skipped'='true' then v_text:='';
  else v_text:=btrim(coalesce(p_answer #>> '{}',p_answer->>'text',p_answer->>'answer','')); end if;
  select hl.level into v_level from public.hsk_levels hl where hl.id=q.level_id;
  v_chars:=length(regexp_replace(v_text,'[^一-龥㐀-䶿]','','g'));
  v_sentences:=length(regexp_replace(v_text,'[^。！？.!?]','','g'));
  v_min_chars:=case when v_level<=2 then 5 when v_level<=4 then 10 else 16 end;
  if length(v_text)>=4 then v_score:=v_score+0.25*v_max; end if;
  if v_chars>=greatest(2,coalesce(v_level,1)*2) then v_score:=v_score+0.25*v_max; end if;
  if v_chars>=v_min_chars then v_score:=v_score+0.25*v_max; end if;
  if v_sentences>=1 and (v_level<=2 or v_sentences>=2) then v_score:=v_score+0.25*v_max; end if;
  v_ok:=v_score>=0.6*v_max;
  insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct,score,max_score,needs_review,graded_by,feedback,rubric)
  values(p_attempt,p_question,p_answer,now(),v_ok,v_score,v_max,false,'auto',
    'Rule-based rubric: response length, Chinese character count, level-appropriate length, and sentence punctuation.',
    jsonb_build_object('method','deterministic_no_ai','criteria',jsonb_build_array('response length','Chinese content','level-appropriate length','sentence punctuation')))
  on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),
    is_correct=excluded.is_correct,score=excluded.score,max_score=excluded.max_score,
    needs_review=false,graded_by='auto',feedback=excluded.feedback,rubric=excluded.rubric;
  return;
 end if;
 if a.exam_type='placement' then
  select correct into k from public.question_keys where question_id=p_question;
  v_ok:=app.auto_score(q.type,p_answer,k);
  insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct,score,max_score,needs_review,graded_by)
  values(p_attempt,p_question,p_answer,now(),v_ok,case when v_ok then v_max else 0 end,v_max,false,'auto')
  on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),
    is_correct=excluded.is_correct,score=excluded.score,max_score=excluded.max_score,
    needs_review=false,graded_by='auto';
  return;
 end if;
 insert into public.exam_answers(attempt_id,question_id,answer,answered_at)
 values(p_attempt,p_question,p_answer,now())
 on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=excluded.answered_at;
end;
$function$;
