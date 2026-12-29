-- Placement bank extension: copy vetted objective questions into placement pool,
-- add original writing prompts, and expand level-final blueprints with vocabulary/grammar.
do $placement$
declare
  r record;
  new_id uuid;
  lid uuid;
  exid uuid;
  i int := 0;
  writing_prompts text[] := array[
    '自己介绍一下，并说明你学习汉语的原因。',
    '介绍你的家人和你们平时做的事情。',
    '描述一次你去过的地方，并说说你的感受。',
    '说明你对在线学习的看法，并给出两个理由。'
  ];
begin
  -- Copy reviewed HSK reading questions into the placement pool with their answer keys.
  for r in
    select q.* from public.questions q
    where q.pool='final' and q.skill='reading' and q.status='published'
    order by q.level_id,q.sort_order
  loop
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(r.exercise_id,r.skill,r.type,r.level_id,r.difficulty,'placement',r.prompt,r.options,r.max_score,r.sort_order,'published','admin_authored')
    returning id into new_id;
    insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
    select new_id,correct,rubric,explanation_i18n from public.question_keys where question_id=r.id;
  end loop;

  -- Ten level-appropriate writing prompts for placement; all require human scoring.
  for i in 1..10 loop
    select id into lid from public.hsk_levels where level=least(6,ceil(i/2.0)::int);
    select e.id into exid from public.exercises e where e.level_id=lid and e.skill='writing' order by e.created_at desc limit 1;
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(exid,'writing','free_writing',lid,least(5,ceil(i/2.0)::int),'placement',
      jsonb_build_object('text_i18n',jsonb_build_object(
        'tg',case when i<=2 then 'Худро бо 3–5 ҷумла ба забони чинӣ муаррифӣ кунед.' when i<=4 then 'Дар бораи оила ё рӯзи худ 4–6 ҷумла нависед.' when i<=6 then 'Таҷрибаи худ ё нақшаи ояндаро бо 5–7 ҷумла шарҳ диҳед.' when i<=8 then 'Назари худро ба як мавзӯи рӯзмарра бо далелҳо баён кунед.' else 'Як масъалаи иҷтимоиро таҳлил карда, хулосаи асоснок нависед.' end,
        'ru',case when i<=2 then 'Представьте себя по-китайски в 3–5 предложениях.' when i<=4 then 'Напишите 4–6 предложений о семье или своём дне.' when i<=6 then 'Опишите свой опыт или планы на будущее в 5–7 предложениях.' when i<=8 then 'Выразите мнение о повседневной теме и приведите аргументы.' else 'Проанализируйте общественную проблему и сформулируйте обоснованный вывод.' end,
        'zh',writing_prompts[least(4,ceil(i/3.0)::int)]),
        'rubric_i18n',jsonb_build_object('tg','Мазмун, грамматика, луғат ва пайдарҳамӣ санҷида мешаванд.','ru','Оцениваются содержание, грамматика, лексика и связность.','zh','从内容、语法、词汇和连贯性评分。')),
      null,5,i,'published','admin_authored') returning id into new_id;
    insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
    values(new_id,null,'Human review: task completion 40%; grammar and word order 30%; vocabulary 20%; coherence 10%.',
      jsonb_build_object('tg','Ин супоришро омӯзгор ё админ месанҷад.','ru','Это задание проверяет преподаватель или администратор.','zh','本题由教师或管理员人工评分。'));
  end loop;

  -- Copy a balanced set of existing practice vocabulary/grammar items to placement.
  for r in
    select q.* from public.questions q
    where q.pool='practice' and q.skill='vocab_grammar' and q.status='published'
    order by q.level_id,q.sort_order
    limit 12
  loop
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(r.exercise_id,r.skill,r.type,r.level_id,r.difficulty,'placement',r.prompt,r.options,r.max_score,r.sort_order,'published','admin_authored')
    returning id into new_id;
    insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
    select new_id,correct,rubric,explanation_i18n from public.question_keys where question_id=r.id;
  end loop;

  -- Add objective questions to final pools for every level, using existing reviewed practice content.
  for r in
    select q.* from public.questions q
    where q.pool='practice' and q.skill='vocab_grammar' and q.status='published'
      and q.level_id in (select id from public.hsk_levels)
    order by q.level_id,q.sort_order
  loop
    if not exists (select 1 from public.questions x where x.pool='final' and x.level_id=r.level_id and x.skill='vocab_grammar') then
      insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
      values(r.exercise_id,r.skill,r.type,r.level_id,r.difficulty,'final',r.prompt,r.options,r.max_score,90,'published','admin_authored')
      returning id into new_id;
      insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
      select new_id,correct,rubric,explanation_i18n from public.question_keys where question_id=r.id;
    end if;
  end loop;

  update public.exam_blueprints b
  set sections = jsonb_build_array(
    jsonb_build_object('skill','reading','count',2,'pool','final'),
    jsonb_build_object('skill','writing','count',1,'pool','final'),
    jsonb_build_object('skill','vocab_grammar','count',1,'pool','final')
  ), updated_at=now()
  where b.exam_type='final' and b.level_id is not null and b.status='published';
end
$placement$;
