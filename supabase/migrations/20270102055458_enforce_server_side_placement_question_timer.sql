alter table public.exam_attempt_questions
  add column if not exists question_started_at timestamptz;

do $migration$
declare
  v_def text;
begin
  v_def := pg_get_functiondef('public.next_placement_question(uuid)'::regprocedure);
  if position('question_started_at' in v_def) = 0 then
    v_def := replace(v_def, '  v_result jsonb;', '  v_result jsonb;' || chr(10) || '  v_question_started_at timestamptz;');
    v_def := replace(
      v_def,
      'return app.question_json(v_pending);',
      'update public.exam_attempt_questions' || chr(10) ||
      '    set question_started_at = coalesce(question_started_at, now())' || chr(10) ||
      '    where attempt_id = p_attempt and question_id = v_pending' || chr(10) ||
      '    returning question_started_at into v_question_started_at;' || chr(10) ||
      '    return app.question_json(v_pending) || jsonb_build_object(''question_started_at'', v_question_started_at);'
    );
    execute v_def;
  end if;

  v_def := pg_get_functiondef('public.save_exam_answer(uuid,uuid,jsonb)'::regprocedure);
  if position('v_question_started_at' in v_def) = 0 then
    v_def := replace(v_def, 'v_has_grammar boolean:=false;', 'v_has_grammar boolean:=false; v_question_started_at timestamptz;');
    v_def := replace(
      v_def,
      E' if not exists(select 1 from public.exam_attempt_questions where attempt_id=p_attempt and question_id=p_question) then\n   raise exception ''QUESTION_NOT_IN_ATTEMPT'';\n end if;',
      E' if not exists(select 1 from public.exam_attempt_questions where attempt_id=p_attempt and question_id=p_question) then\n   raise exception ''QUESTION_NOT_IN_ATTEMPT'';\n end if;\n' ||
      E' if a.exam_type = ''placement'' then\n' ||
      E'   update public.exam_attempt_questions\n      set question_started_at = coalesce(question_started_at, now())\n    where attempt_id = p_attempt and question_id = p_question\n    returning question_started_at into v_question_started_at;\n' ||
      E'   if now() >= v_question_started_at + interval ''30 seconds'' then\n     p_answer := jsonb_build_object(''skipped'', true);\n   end if;\n end if;'
    );
    execute v_def;
  end if;
end
$migration$;
