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
 v_pct numeric;
 v_pass boolean;
 v_high smallint;
 v_total numeric;
 v_max numeric;
 v_level_id uuid;
 v_result jsonb;
begin
 select * into a from public.exam_attempts
 where id=p_attempt and user_id=v_uid and exam_type='placement' and status='in_progress'
 for update;
 if not found then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;

 if a.placement_stage_result is not null then
   if coalesce((a.placement_stage_result->>'finished')::boolean,false) then return a.placement_stage_result; end if;
   update public.exam_attempts set placement_stage_result=null where id=p_attempt;
   select * into a from public.exam_attempts where id=p_attempt;
 end if;

 select aq.question_id into v_pending
 from public.exam_attempt_questions aq
 left join public.exam_answers x on x.attempt_id=aq.attempt_id and x.question_id=aq.question_id
 join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage and x.question_id is null
 order by aq.position limit 1;
 if v_pending is not null then return app.question_json(v_pending); end if;

 select count(*) into v_count
 from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;

 if v_count=0 then
   for v_skill in select unnest(array['listening','reading','vocab_grammar']::public.skill[]) loop
     for v_q in
       select q.id
       from public.questions q
       join public.hsk_levels hl on hl.id=q.level_id
       where q.status='published' and q.pool='placement'
         and q.skill=v_skill and hl.level=a.placement_stage
         and not exists (
           select 1 from public.exam_attempt_questions x
           where x.attempt_id=p_attempt and x.question_id=q.id
         )
       order by random() limit 3
     loop
       insert into public.exam_attempt_questions(attempt_id,question_id,position,section)
       values (
         p_attempt,
         v_q,
         (select coalesce(max(position),0)+1 from public.exam_attempt_questions where attempt_id=p_attempt),
         v_skill
       );
     end loop;
   end loop;

   select aq.question_id into v_pending
   from public.exam_attempt_questions aq
   join public.questions q on q.id=aq.question_id
   join public.hsk_levels hl on hl.id=q.level_id
   where aq.attempt_id=p_attempt and hl.level=a.placement_stage
   order by aq.position limit 1;
   if v_pending is not null then return app.question_json(v_pending); end if;
 end if;

 select count(*) into v_count
 from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_count<9 then
   raise exception 'PLACEMENT_STAGE_NOT_READY: HSK %, found % of 9',a.placement_stage,v_count;
 end if;

 select coalesce(sum(x.score),0),coalesce(sum(x.max_score),0)
 into v_total,v_max
 from public.exam_attempt_questions aq
 join public.questions q on q.id=aq.question_id
 join public.hsk_levels hl on hl.id=q.level_id
 join public.exam_answers x on x.attempt_id=aq.attempt_id and x.question_id=aq.question_id
 where aq.attempt_id=p_attempt and hl.level=a.placement_stage;
 if v_max=0 then raise exception 'PLACEMENT_STAGE_NOT_SCORED'; end if;

 v_pct:=round(v_total*100/v_max,2);
 v_pass:=v_pct>=60;
 v_high:=case when v_pass then a.placement_stage
              else coalesce((select max(x) from unnest(a.placement_passed_levels) x),0) end;

 if v_pass and a.placement_stage<6 then
   v_result:=jsonb_build_object(
     'stage_complete',true,'passed',true,'stage',a.placement_stage,
     'score',v_pct,'highest_passed',a.placement_stage,'finished',false
   );
   update public.exam_attempts
   set placement_passed_levels=array_append(placement_passed_levels,a.placement_stage),
       placement_stage=placement_stage+1,
       placement_stage_result=v_result
   where id=p_attempt;
   return v_result;
 end if;

 if v_pass then v_high:=6; end if;
 select id into v_level_id from public.hsk_levels where level=v_high;
 update public.exam_attempts
 set status='graded',submitted_at=now(),graded_at=now(),score_percent=v_pct,
     passed=v_pass,estimated_level=nullif(v_high,0),provisional=false,pending_manual=0,
     placement_passed_levels=case when v_pass then array_append(placement_passed_levels,6)
                                  else placement_passed_levels end,
     placement_stage_result=jsonb_build_object(
       'stage_complete',true,'passed',v_pass,'stage',a.placement_stage,
       'score',v_pct,'highest_passed',v_high,'finished',true
     )
 where id=p_attempt;

 if v_high>0 then
   insert into public.student_level_state(user_id,current_level_id,level_started_at)
   values(a.user_id,v_level_id,now())
   on conflict(user_id) do update
   set current_level_id=excluded.current_level_id,level_started_at=excluded.level_started_at;

   insert into public.learning_profiles(user_id,estimated_level,skill_scores,weaknesses,placement_attempt_id)
   values(a.user_id,v_high,'{}'::jsonb,'[]'::jsonb,p_attempt)
   on conflict(user_id) do update
   set estimated_level=excluded.estimated_level,
       placement_attempt_id=excluded.placement_attempt_id,
       updated_at=now();
 end if;

 return (select placement_stage_result from public.exam_attempts where id=p_attempt);
end;
$function$;

create or replace function public.start_exam_attempt(p_type public.exam_type, p_level uuid default null)
returns uuid
language plpgsql
security definer
set search_path to ''
as $function$
declare
 v_uid uuid := auth.uid();
 bp public.exam_blueprints;
 v_id uuid;
 v_sec jsonb;
 v_q uuid;
 v_cnt int;
 v_pos int := 0;
 v_cur uuid;
 v_curlvl int;
 v_lvl int;
 v_level uuid := p_level;
begin
 if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;

 update public.exam_attempts
 set status='expired'
 where user_id=v_uid and status='in_progress'
   and expires_at is not null and expires_at<now();

 if exists (
   select 1 from public.exam_attempts
   where user_id=v_uid and exam_type=p_type
     and status in ('in_progress','grading')
 ) then raise exception 'ATTEMPT_ACTIVE'; end if;

 if p_type='placement' then v_level:=null; end if;
 if p_type in ('mock','progress','final') and v_level is null then
   raise exception 'LEVEL_REQUIRED';
 end if;

 select s.current_level_id,hl.level into v_cur,v_curlvl
 from public.student_level_state s
 join public.hsk_levels hl on hl.id=s.current_level_id
 where s.user_id=v_uid;

 if p_type in ('mock','progress','final') then
   select level into v_lvl from public.hsk_levels where id=v_level;
   if v_lvl is null or v_lvl>v_curlvl then raise exception 'NOT_CURRENT_LEVEL'; end if;
 end if;

 if p_type='final' then
   if v_cur is distinct from v_level then raise exception 'NOT_CURRENT_LEVEL'; end if;
   if exists (
     select 1 from public.level_completions
     where user_id=v_uid and level_id=v_level
   ) then raise exception 'LEVEL_ALREADY_COMPLETED'; end if;

   -- Lesson/video completion is deliberately not an eligibility condition.
   -- Keep the configured one-attempt-per-day limit.
   if exists (
     select 1 from public.exam_attempts
     where user_id=v_uid and exam_type='final'
       and level_id=v_level and attempt_date=app.app_day()
       and (
         status<>'expired'
         or coalesce((
           select (value #>> '{}')::boolean
           from public.app_settings where key='exam.abandoned_counts'
         ),true)
       )
   ) then raise exception 'DAILY_LIMIT'; end if;
 end if;

 select * into bp
 from public.exam_blueprints
 where exam_type=p_type and status='published'
   and level_id is not distinct from v_level
 order by created_at desc limit 1;
 if not found then raise exception 'NO_BLUEPRINT'; end if;

 insert into public.exam_attempts(user_id,exam_type,level_id,blueprint_id,expires_at,attempt_date)
 values(
   v_uid,p_type,v_level,bp.id,
   case when bp.duration_minutes is null then null
        else now()+make_interval(mins=>bp.duration_minutes) end,
   app.app_day()
 )
 returning id into v_id;

 if p_type<>'placement' then
   for v_sec in select jsonb_array_elements(bp.sections) loop
     v_cnt:=0;
     for v_q in
       select q.id
       from public.questions q
       where q.status='published'
         and q.skill=(v_sec->>'skill')::public.skill
         and q.pool=coalesce(v_sec->>'pool',p_type::text)
         and (q.level_id is null or q.level_id=v_level)
       order by random()
       limit (v_sec->>'count')::int
     loop
       v_pos:=v_pos+1;
       v_cnt:=v_cnt+1;
       insert into public.exam_attempt_questions(attempt_id,question_id,position,section)
       values(v_id,v_q,v_pos,(v_sec->>'skill')::public.skill);
     end loop;
     if v_cnt<(v_sec->>'count')::int then raise exception 'EXAM_NOT_READY'; end if;
   end loop;
 end if;

 return v_id;
end;
$function$;
