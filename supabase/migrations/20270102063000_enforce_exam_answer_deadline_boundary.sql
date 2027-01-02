create or replace function public.save_exam_answer(p_attempt uuid, p_question uuid, p_answer jsonb)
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
 if a.expires_at is not null and now()>=a.expires_at then
   update public.exam_attempts set status='expired' where id=p_attempt and user_id=auth.uid() and status='in_progress';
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
