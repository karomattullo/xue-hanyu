
-- Old adaptive placement attempts cannot be resumed by the new staged engine.
-- Expire only incompatible partial attempts; preserve valid stage boundaries.
update public.exam_attempts a
set status='expired', submitted_at=coalesce(a.submitted_at,now())
where a.exam_type='placement' and a.status in ('in_progress','grading')
  and a.placement_stage_result is null
  and (select count(*) from public.exam_attempt_questions aq where aq.attempt_id=a.id)
      not in (0, a.placement_stage::int * 40);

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

-- Highest passed level may be zero when a learner fails HSK 1; store NULL
-- in estimated_level because the column's check constraint does not accept 0.
create or replace function public.next_placement_question(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
 v_uid uuid:=auth.uid(); a public.exam_attempts; v_skill public.skill;
 v_q uuid; v_pending uuid; v_count int; v_pct numeric; v_pass boolean; v_high smallint;
 v_total numeric; v_max numeric; v_level_id uuid; v_result jsonb;
begin
 select * into a from public.exam_attempts where id=p_attempt and user_id=v_uid and exam_type='placement' and status='in_progress' for update;
 if not found then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
 if a.placement_stage_result is not null then
   if coalesce((a.placement_stage_result->>'finished')::boolean,false) then return a.placement_stage_result; end if;
   update public.exam_attempts set placement_stage_result=null where id=p_attempt;
   select * into a from public.exam_attempts where id=p_attempt;
 end if;
 select aq.question_id into v_pending from public.exam_attempt_questions aq
 left join public.exam_answers x on x.attempt_id=aq.attempt_id and x.question_id=aq.question_id
 join public.questions q on q.id=aq.question_id join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage and x.question_id is null
 order by aq.position limit 1;
 if v_pending is not null then return app.question_json(v_pending); end if;
 select count(*) into v_count from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_count=0 then
   for v_skill in select unnest(array['listening','reading','writing','vocab_grammar']::public.skill[]) loop
     for v_q in select q.id from public.questions q join public.hsk_levels hl on hl.id=q.level_id
       where q.status='published' and q.pool='placement' and q.skill=v_skill and hl.level=a.placement_stage
       and not exists(select 1 from public.exam_attempt_questions x where x.attempt_id=p_attempt and x.question_id=q.id)
       order by random() limit 10 loop
       insert into public.exam_attempt_questions(attempt_id,question_id,position,section)
       values(p_attempt,v_q,(select coalesce(max(position),0)+1 from public.exam_attempt_questions where attempt_id=p_attempt),v_skill);
     end loop;
   end loop;
   select aq.question_id into v_pending from public.exam_attempt_questions aq
   join public.questions q on q.id=aq.question_id join public.hsk_levels hl on hl.id=q.level_id
   where aq.attempt_id=p_attempt and hl.level=a.placement_stage order by aq.position limit 1;
   if v_pending is not null then return app.question_json(v_pending); end if;
 end if;
 select count(*) into v_count from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_count<40 then raise exception 'PLACEMENT_STAGE_NOT_READY: HSK %, found % of 40',a.placement_stage,v_count; end if;
 select coalesce(sum(x.score),0),coalesce(sum(x.max_score),0) into v_total,v_max
 from public.exam_attempt_questions aq join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id join public.exam_answers x on x.attempt_id=aq.attempt_id and x.question_id=aq.question_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_max=0 then raise exception 'PLACEMENT_STAGE_NOT_SCORED'; end if;
 v_pct:=round(v_total*100/v_max,2); v_pass:=v_pct>=60;
 v_high:=case when v_pass then a.placement_stage else coalesce((select max(x) from unnest(a.placement_passed_levels) x),0) end;
 if v_pass and a.placement_stage<6 then
   v_result:=jsonb_build_object('stage_complete',true,'passed',true,'stage',a.placement_stage,'score',v_pct,'highest_passed',a.placement_stage,'finished',false);
   update public.exam_attempts set placement_passed_levels=array_append(placement_passed_levels,a.placement_stage),
     placement_stage=placement_stage+1,placement_stage_result=v_result where id=p_attempt;
   return v_result;
 end if;
 if v_pass then v_high:=6; end if;
 select id into v_level_id from public.hsk_levels where level=v_high;
 update public.exam_attempts set status='graded',submitted_at=now(),graded_at=now(),score_percent=v_pct,
   passed=v_pass,estimated_level=nullif(v_high,0),provisional=false,pending_manual=0,
   placement_passed_levels=case when v_pass then array_append(placement_passed_levels,6) else placement_passed_levels end,
   placement_stage_result=jsonb_build_object('stage_complete',true,'passed',v_pass,'stage',a.placement_stage,'score',v_pct,'highest_passed',v_high,'finished',true)
 where id=p_attempt;
 if v_high>0 then
   insert into public.student_level_state(user_id,current_level_id,level_started_at) values(a.user_id,v_level_id,now())
   on conflict(user_id) do update set current_level_id=excluded.current_level_id,level_started_at=excluded.level_started_at;
   insert into public.learning_profiles(user_id,estimated_level,skill_scores,weaknesses,placement_attempt_id)
   values(a.user_id,v_high,'{}'::jsonb,'[]'::jsonb,p_attempt)
   on conflict(user_id) do update set estimated_level=excluded.estimated_level,placement_attempt_id=excluded.placement_attempt_id,updated_at=now();
 end if;
 return (select placement_stage_result from public.exam_attempts where id=p_attempt);
end;
$function$;

-- Deterministic writing evaluation includes level-specific grammar structures.
create or replace function public.save_exam_answer(p_attempt uuid,p_question uuid,p_answer jsonb)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
 a public.exam_attempts; q public.questions; k jsonb; v_ok boolean; v_text text;
 v_chars int; v_sentences int; v_level int; v_score numeric:=0; v_max numeric;
 v_min_chars int; v_min_sentences int; v_patterns text[]; v_pattern text; v_has_grammar boolean:=false;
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
  v_min_chars:=case when v_level=1 then 5 when v_level=2 then 8 when v_level=3 then 12 when v_level=4 then 20 when v_level=5 then 35 else 50 end;
  v_min_sentences:=case when v_level<=2 then 1 when v_level<=4 then 2 else 3 end;
  v_patterns:=case
   when v_level=1 then array['是','有','喜欢','在','不','吗','了','和','也','很','去','吃','喝','买','想','要']
   when v_level=2 then array['有','喜欢','因为','所以','但是','比','了','过','正在','先','再','从','到','坐','想','打算','一起','已经','可以','应该','如果','就']
   when v_level=3 then array['因为','所以','如果','就','虽然','但是','比','了','把','一边','又','不仅','而且','除了','想','打算','计划','每天','希望']
   when v_level=4 then array['因为','所以','不仅','而且','虽然','但是','如果','就','把','被','除了','以外','既然','无论','都','由于','与其','不如','因此','然而']
   when v_level=5 then array['随着','因此','然而','与此同时','不可否认','归根结底','从长远来看','尽管','还是','只要','之所以','是因为','相对而言','总的来说','不仅','更','采取措施','权衡']
   else array['不可否认','与此同时','关键在于','归根结底','从长远来看','尽管','仍然','有望','从而','相较而言','权衡利弊','二者不可偏废','相辅相成','不应仅仅依靠','各尽其责','协同','势必','终身学习','在……的基础上']
  end;
  foreach v_pattern in array v_patterns loop
    if position(v_pattern in v_text)>0 then v_has_grammar:=true; exit; end if;
  end loop;
  if length(v_text)>=4 then v_score:=v_score+0.20*v_max; end if;
  if v_chars>=2 then v_score:=v_score+0.20*v_max; end if;
  if v_chars>=v_min_chars then v_score:=v_score+0.20*v_max; end if;
  if v_sentences>=v_min_sentences then v_score:=v_score+0.20*v_max; end if;
  if v_has_grammar then v_score:=v_score+0.20*v_max; end if;
  v_ok:=v_score>=0.6*v_max;
  insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct,score,max_score,needs_review,graded_by,feedback,rubric)
  values(p_attempt,p_question,p_answer,now(),v_ok,v_score,v_max,false,'auto',
    'Deterministic writing rubric: response length, Chinese character count, level-specific minimum length, sentence count, and HSK-level grammar marker.',
    jsonb_build_object('method','deterministic_no_ai','criteria',jsonb_build_array('response length','Chinese character count','level-specific minimum length','sentence count','HSK-level grammar structure')))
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
