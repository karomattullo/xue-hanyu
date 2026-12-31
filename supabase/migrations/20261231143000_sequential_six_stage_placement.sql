-- Sequential six-stage Placement Test: 10 questions per skill per HSK level.
alter table public.exam_attempts
  add column if not exists placement_stage smallint not null default 1,
  add column if not exists placement_passed_levels smallint[] not null default '{}',
  add column if not exists placement_stage_result jsonb;

update public.exam_blueprints
set sections=jsonb_build_array(
 jsonb_build_object('skill','listening','count',60,'pool','placement'),
 jsonb_build_object('skill','reading','count',60,'pool','placement'),
 jsonb_build_object('skill','writing','count',60,'pool','placement'),
 jsonb_build_object('skill','vocab_grammar','count',60,'pool','placement')
),pass_percent=60,min_section_percent=null,duration_minutes=360
where exam_type='placement' and status='published';

create or replace function app.guard_placement_attempt()
returns trigger language plpgsql security definer set search_path to ''
as $$
declare v_bp public.exam_blueprints; v_required int; v_assigned int; v_answered int; v_level smallint; v_skill public.skill;
begin
 if tg_op='INSERT' and new.exam_type='placement' then
  select * into v_bp from public.exam_blueprints where id=new.blueprint_id;
  if not found then raise exception 'PLACEMENT_TEST_NOT_CONFIGURED'; end if;
  for v_level in select level from public.hsk_levels order by level loop
   foreach v_skill in array array['listening','reading','writing','vocab_grammar']::public.skill[] loop
    select count(*) into v_assigned from public.questions q join public.hsk_levels hl on hl.id=q.level_id
     where q.status='published' and q.pool='placement' and q.skill=v_skill and hl.level=v_level;
    if v_assigned<10 then raise exception 'PLACEMENT_TEST_NOT_READY: HSK %, skill %, found % of 10',v_level,v_skill,v_assigned; end if;
   end loop;
  end loop;
 end if;
 if tg_op='UPDATE' and new.exam_type='placement' and new.status='graded' and old.status is distinct from 'graded' then
  select count(*) into v_assigned from public.exam_attempt_questions where attempt_id=new.id;
  select count(*) into v_answered from public.exam_answers where attempt_id=new.id and answer is not null and answer<>'null'::jsonb;
  if v_assigned<40 or v_answered<40 then raise exception 'PLACEMENT_TEST_INCOMPLETE'; end if;
 end if;
 return new;
end $$;

create or replace function public.next_placement_question(p_attempt uuid)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare
 v_uid uuid:=auth.uid(); a public.exam_attempts; v_skill public.skill; v_q uuid; v_pending uuid;
 v_count int; v_pct numeric; v_pass boolean; v_high smallint; v_total numeric; v_max numeric;
 v_level_id uuid; v_result jsonb;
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
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage and x.question_id is null order by aq.position limit 1;
 if v_pending is not null then return app.question_json(v_pending); end if;
 select count(*) into v_count from public.exam_attempt_questions aq join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_count=0 then
  foreach v_skill in array array['listening','reading','writing','vocab_grammar']::public.skill[] loop
   for v_q in select q.id from public.questions q join public.hsk_levels hl on hl.id=q.level_id
    where q.status='published' and q.pool='placement' and q.skill=v_skill and hl.level=a.placement_stage
    and not exists(select 1 from public.exam_attempt_questions x where x.attempt_id=p_attempt and x.question_id=q.id)
    order by random() limit 10 loop
    insert into public.exam_attempt_questions(attempt_id,question_id,position,section)
    values(p_attempt,v_q,(select coalesce(max(position),0)+1 from public.exam_attempt_questions where attempt_id=p_attempt),v_skill);
   end loop;
  end loop;
  select aq.question_id into v_pending from public.exam_attempt_questions aq join public.questions q on q.id=aq.question_id
  join public.hsk_levels hl on hl.id=q.level_id where aq.attempt_id=p_attempt and hl.level=a.placement_stage order by aq.position limit 1;
  if v_pending is not null then return app.question_json(v_pending); end if;
 end if;
 select count(*) into v_count from public.exam_attempt_questions aq join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_count<40 then raise exception 'PLACEMENT_STAGE_NOT_READY: HSK %, found % of 40',a.placement_stage,v_count; end if;
 select coalesce(sum(x.score),0),coalesce(sum(x.max_score),0) into v_total,v_max from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id join public.hsk_levels hl on hl.id=q.level_id
 join public.exam_answers x on x.attempt_id=aq.attempt_id and x.question_id=aq.question_id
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
 update public.exam_attempts set status='graded',submitted_at=now(),graded_at=now(),score_percent=v_pct,passed=v_pass,
  estimated_level=v_high,provisional=false,pending_manual=0,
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
end $$;

revoke all on function public.next_placement_question(uuid) from public;
grant execute on function public.next_placement_question(uuid) to authenticated;
-- Score objective Placement answers immediately; stage progression depends on persisted scores.
create or replace function public.save_exam_answer(p_attempt uuid,p_question uuid,p_answer jsonb)
returns void language plpgsql security definer set search_path to ''
as $function$
declare
 a public.exam_attempts; q public.questions; k jsonb; v_ok boolean; v_text text;
 v_chars int; v_sentences int; v_level int; v_score numeric:=0; v_max numeric; v_min_chars int;
begin
 select * into a from public.exam_attempts where id=p_attempt and user_id=auth.uid() for update;
 if not found or a.status<>'in_progress' then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;
 if a.expires_at is not null and now()>a.expires_at then update public.exam_attempts set status='expired' where id=p_attempt; raise exception 'EXPIRED'; end if;
 if not exists(select 1 from public.exam_attempt_questions where attempt_id=p_attempt and question_id=p_question) then raise exception 'QUESTION_NOT_IN_ATTEMPT'; end if;
 select * into q from public.questions where id=p_question; v_max:=coalesce(q.max_score,1);
 if a.exam_type='placement' and q.type='free_writing' then
  v_text:=btrim(coalesce(p_answer #>> '{}',p_answer->>'text',p_answer->>'answer',''));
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
  values(p_attempt,p_question,p_answer,now(),v_ok,v_score,v_max,false,'auto','Rule-based rubric: response length, Chinese character count, and sentence punctuation.',jsonb_build_object('method','deterministic_no_ai','criteria',jsonb_build_array('response length','Chinese content','level-appropriate length','sentence punctuation')))
  on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),is_correct=excluded.is_correct,score=excluded.score,max_score=excluded.max_score,needs_review=false,graded_by='auto',feedback=excluded.feedback,rubric=excluded.rubric;
  return;
 end if;
 if a.exam_type='placement' then
  select correct into k from public.question_keys where question_id=p_question;
  v_ok:=app.auto_score(q.type,p_answer,k);
  insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct,score,max_score,needs_review,graded_by)
  values(p_attempt,p_question,p_answer,now(),v_ok,case when v_ok then v_max else 0 end,v_max,false,'auto')
  on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),is_correct=excluded.is_correct,score=excluded.score,max_score=excluded.max_score,needs_review=false,graded_by='auto';
  return;
 end if;
 insert into public.exam_answers(attempt_id,question_id,answer,answered_at) values(p_attempt,p_question,p_answer,now())
 on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=excluded.answer,answered_at=excluded.answered_at;
end;
$function$;
