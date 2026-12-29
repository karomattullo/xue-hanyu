-- Expand final exam pools per HSK level and make placement sections match available audio-free items.
do $more$
declare
  lvl int;
  lid uuid;
  ex_read uuid;
  ex_write uuid;
  ex_vocab uuid;
  qid uuid;
  source_q record;
begin
  for lvl in 1..6 loop
    select id into lid from public.hsk_levels where level=lvl;
    select id into ex_read from public.exercises where level_id=lid and skill='reading' order by created_at desc limit 1;
    select id into ex_write from public.exercises where level_id=lid and skill='writing' order by created_at desc limit 1;
    select id into ex_vocab from public.exercises where level_id=lid and skill='vocab_grammar' order by created_at desc limit 1;

    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_read,'reading','single_choice',lid,least(5,lvl),'final',
      jsonb_build_object('text_i18n',jsonb_build_object(
        'tg',case lvl when 1 then 'Ван Мин соати чанд мехезад?' when 2 then 'Ли Хуа рӯзҳои истироҳат ба куҷо меравад?' when 3 then 'Ҷаноби Чжан аввал чиро меомӯзад?' when 4 then 'Барои чӣ омӯзандагони онлайн бояд нақша тартиб диҳанд?' when 5 then 'Кадом чора метавонад баъзе роҳбандиро кам кунад?' else 'Ҳангоми арзёбии сиёсати ҷамъиятӣ кадом омилҳоро бояд таҳлил кард?' end,
        'ru',case lvl when 1 then 'Во сколько встаёт Ван Мин?' when 2 then 'Куда Ли Хуа ходит по выходным?' when 3 then 'Что господин Чжан изучает сначала?' when 4 then 'Зачем онлайн-учащимся нужен план?' when 5 then 'Какая мера может уменьшить часть пробок?' else 'Какие факторы следует анализировать при оценке общественной политики?' end,
        'zh',case lvl when 1 then '王明几点起床？' when 2 then '李华周末去哪里？' when 3 then '张先生先了解什么？' when 4 then '在线学习者为什么需要制定计划？' when 5 then '什么措施能够减少部分道路拥堵？' else '评价公共政策时应分析哪些因素？' end)),
      case lvl
        when 1 then jsonb_build_array(jsonb_build_object('id','a','text','七点'),jsonb_build_object('id','b','text','八点'),jsonb_build_object('id','c','text','九点'))
        when 2 then jsonb_build_array(jsonb_build_object('id','a','text','图书馆'),jsonb_build_object('id','b','text','医院'),jsonb_build_object('id','c','text','机场'))
        when 3 then jsonb_build_array(jsonb_build_object('id','a','text','公共交通'),jsonb_build_object('id','b','text','天气'),jsonb_build_object('id','c','text','饮食'))
        when 4 then jsonb_build_array(jsonb_build_object('id','a','text','避免分心'),jsonb_build_object('id','b','text','增加作业'),jsonb_build_object('id','c','text','减少课程'))
        when 5 then jsonb_build_array(jsonb_build_object('id','a','text','增加公共交通班次'),jsonb_build_object('id','b','text','取消所有道路'),jsonb_build_object('id','c','text','减少研究数据'))
        else jsonb_build_array(jsonb_build_object('id','a','text','长期影响、执行成本和群体差异'),jsonb_build_object('id','b','text','只有短期结果'),jsonb_build_object('id','c','text','个人喜好'))
      end,1,3,'published','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(qid,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ҷавоби A бевосита аз матни хондан бармеояд.','ru','Ответ A прямо следует из текста.','zh','A项信息可以直接从短文中找到。'));

    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_write,'writing','free_writing',lid,least(5,lvl+1),'final',
      jsonb_build_object('text_i18n',jsonb_build_object(
        'tg',case lvl when 1 then 'Дар бораи як рӯзи худ 4 ҷумла ба чинӣ нависед.' when 2 then 'Дар бораи харид ё ғизои дӯстдоштаатон 5 ҷумла нависед.' when 3 then 'Як таҷрибаи гузаштаатонро бо истифода аз 过 тавсиф кунед.' when 4 then 'Назари худро бо сохтори 虽然…但是… баён кунед.' when 5 then 'Як дархости расмӣ нависед ва сабаби онро шарҳ диҳед.' else 'Як мавқеи академиро баён карда, ду далел ва як маҳдудият пешниҳод кунед.' end,
        'ru',case lvl when 1 then 'Напишите по-китайски четыре предложения об одном своём дне.' when 2 then 'Напишите пять предложений о покупках или любимой еде.' when 3 then 'Опишите прошлый опыт, используя 过.' when 4 then 'Выразите мнение с конструкцией 虽然…但是…' when 5 then 'Составьте официальную просьбу и объясните её причину.' else 'Сформулируйте академическую позицию, приведите два аргумента и одно ограничение.' end,
        'zh',case lvl when 1 then '请用中文写四句话介绍你的一天。' when 2 then '请用五句话介绍购物或你喜欢的食物。' when 3 then '请使用“过”描述一次过去的经历。' when 4 then '请使用“虽然……但是……”表达你的观点。' when 5 then '请写一封正式请求，并说明原因。' else '请提出一个学术观点，给出两个论据和一个局限。' end)),
      null,5,2,'published','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
    values(qid,null,'Human review: task completion 40%; grammar and word order 30%; vocabulary 20%; coherence 10%.',
      jsonb_build_object('tg','Ҷавоб аз ҷониби омӯзгор ё админ санҷида мешавад.','ru','Ответ проверяется преподавателем или администратором.','zh','本题由教师或管理员人工评分。'));

    select q.* into source_q
    from public.questions q
    where q.level_id=lid and q.pool='practice' and q.skill='vocab_grammar' and q.status='published'
      and not exists(select 1 from public.questions f where f.level_id=lid and f.pool='final' and f.skill='vocab_grammar' and f.prompt=q.prompt)
    order by q.sort_order limit 1;
    if source_q.id is not null then
      insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
      values(source_q.exercise_id,source_q.skill,source_q.type,source_q.level_id,source_q.difficulty,'final',
        source_q.prompt,source_q.options,source_q.max_score,91,'published','admin_authored') returning id into qid;
      insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
      select qid,correct,rubric,explanation_i18n from public.question_keys where question_id=source_q.id;
    end if;
  end loop;

  update public.exam_blueprints
  set sections=jsonb_build_array(
    jsonb_build_object('skill','reading','count',3,'pool','final'),
    jsonb_build_object('skill','writing','count',2,'pool','final'),
    jsonb_build_object('skill','vocab_grammar','count',2,'pool','final')
  ), updated_at=now()
  where exam_type='final' and level_id is not null and status='published';

  update public.exam_blueprints
  set sections=jsonb_build_array(
    jsonb_build_object('skill','reading','count',12,'pool','placement'),
    jsonb_build_object('skill','writing','count',10,'pool','placement'),
    jsonb_build_object('skill','vocab_grammar','count',12,'pool','placement')
  ), updated_at=now()
  where exam_type='placement' and status='published';
end
$more$;
