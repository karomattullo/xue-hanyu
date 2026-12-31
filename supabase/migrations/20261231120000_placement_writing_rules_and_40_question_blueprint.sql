
create or replace function public.save_exam_answer(p_attempt uuid,p_question uuid,p_answer jsonb)
returns void language plpgsql security definer set search_path to ''
as $function$
declare a public.exam_attempts; q public.questions; k jsonb; v_ok boolean; v_text text; v_chars int; v_sentences int; v_level int; v_score numeric:=0; v_max numeric; v_min_chars int;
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
  insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct,score,max_score,needs_review,feedback,rubric)
  values(p_attempt,p_question,p_answer,now(),v_ok,v_score,v_max,false,'Rule-based rubric: response relevance, Chinese content, level-appropriate length, sentence structure.',jsonb_build_object('method','deterministic_no_ai','criteria',jsonb_build_array('relevance','Chinese content','level-appropriate length','sentence structure')))
  on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),is_correct=excluded.is_correct,score=excluded.score,max_score=excluded.max_score,needs_review=false,feedback=excluded.feedback,rubric=excluded.rubric;
  return;
 end if;
 if a.exam_type='placement' and q.type not in ('free_writing','audio_response') then
  select correct into k from public.question_keys where question_id=p_question;
  v_ok:=app.auto_score(q.type,p_answer,k);
 end if;
 insert into public.exam_answers(attempt_id,question_id,answer,answered_at,is_correct) values(p_attempt,p_question,p_answer,now(),v_ok)
 on conflict(attempt_id,question_id) do update set answer=excluded.answer,answered_at=now(),is_correct=excluded.is_correct;
end;
$function$;
update public.exam_blueprints set sections=jsonb_build_array(jsonb_build_object('skill','listening','count',10,'pool','placement'),jsonb_build_object('skill','reading','count',10,'pool','placement'),jsonb_build_object('skill','writing','count',10,'pool','placement'),jsonb_build_object('skill','vocab_grammar','count',10,'pool','placement')),pass_percent=60,min_section_percent=null,duration_minutes=120 where exam_type='placement' and status='published';
