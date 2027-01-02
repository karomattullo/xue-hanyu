do $migration$
declare
  v_def text;
  v_old text;
  v_new text;
begin
  v_def := pg_get_functiondef('public.save_exam_answer(uuid,uuid,jsonb)'::regprocedure);
  v_old := '   update public.exam_attempt_questions' || chr(10) ||
           '      set question_started_at = coalesce(question_started_at, now())' || chr(10) ||
           '    where attempt_id = p_attempt and question_id = p_question' || chr(10) ||
           '    returning question_started_at into v_question_started_at;' || chr(10) ||
           '   if now() >= v_question_started_at + interval ''30 seconds'' then';
  v_new := '   select question_started_at into v_question_started_at' || chr(10) ||
           '     from public.exam_attempt_questions' || chr(10) ||
           '    where attempt_id = p_attempt and question_id = p_question;' || chr(10) ||
           '   if v_question_started_at is null then' || chr(10) ||
           '     raise exception ''QUESTION_NOT_STARTED'';' || chr(10) ||
           '   end if;' || chr(10) ||
           '   if now() >= v_question_started_at + interval ''30 seconds'' then';
  if position(v_old in v_def) = 0 then
    raise exception 'EXPECTED_TIMER_BLOCK_NOT_FOUND';
  end if;
  v_def := replace(v_def, v_old, v_new);
  execute v_def;
end
$migration$;
