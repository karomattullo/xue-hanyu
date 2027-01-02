create or replace function public.submit_exam_attempt(p_attempt uuid)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare
  a public.exam_attempts;
  r record;
  v_ok boolean;
  v_ans jsonb;
  v_status text;
begin
  select * into a
  from public.exam_attempts
  where id = p_attempt and user_id = auth.uid()
  for update;

  if not found or a.status <> 'in_progress' then
    raise exception 'ATTEMPT_NOT_ACTIVE';
  end if;

  -- Enforce the server-side deadline even if the client submits after its timer.
  if a.expires_at is not null and now() >= a.expires_at then
    update public.exam_attempts
       set status = 'expired'
     where id = p_attempt and user_id = auth.uid() and status = 'in_progress';
    return 'expired';
  end if;

  for r in
    select aq.question_id, q.type, q.max_score, k.correct
    from public.exam_attempt_questions aq
    join public.questions q on q.id = aq.question_id
    left join public.question_keys k on k.question_id = q.id
    where aq.attempt_id = p_attempt
  loop
    insert into public.exam_answers(attempt_id, question_id, answer)
    values (p_attempt, r.question_id, null)
    on conflict do nothing;

    select answer into v_ans
    from public.exam_answers
    where attempt_id = p_attempt and question_id = r.question_id;

    if r.type in ('free_writing','audio_response') then
      if v_ans is null or v_ans = 'null'::jsonb or v_ans = '""'::jsonb then
        update public.exam_answers
           set is_correct = false, score = 0, max_score = r.max_score,
               needs_review = false, graded_by = 'auto'
         where attempt_id = p_attempt and question_id = r.question_id;
      else
        update public.exam_answers
           set needs_review = true, max_score = r.max_score,
               score = null, is_correct = null
         where attempt_id = p_attempt and question_id = r.question_id;
      end if;
    else
      v_ok := app.auto_score(r.type, v_ans, r.correct);
      update public.exam_answers
         set is_correct = v_ok,
             score = case when v_ok then r.max_score else 0 end,
             max_score = r.max_score, needs_review = false, graded_by = 'auto'
       where attempt_id = p_attempt and question_id = r.question_id;
    end if;
  end loop;

  update public.exam_attempts
     set submitted_at = now()
   where id = p_attempt and user_id = auth.uid();

  perform app.finalize_attempt(p_attempt);

  select status::text into v_status
  from public.exam_attempts
  where id = p_attempt;

  return v_status;
end
$function$;
