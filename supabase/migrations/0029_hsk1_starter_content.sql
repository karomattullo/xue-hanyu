-- 0029: HSK 1 starter learning pack (originally authored content).
-- Idempotent: safe to apply more than once. Does not alter production by itself.
do $$
declare
  v_level uuid;
  v_course uuid;
  v_unit uuid;
  v_lesson uuid;
  v_exercise uuid;
  v_entry uuid;
begin
  select id into v_level from public.hsk_levels where level = 1;
  if v_level is null then raise exception 'HSK 1 level is missing'; end if;

  select id into v_course from public.courses
    where level_id = v_level and title_i18n ->> 'zh' = 'HSK 1 · Starter pack';
  if v_course is null then
    insert into public.courses(level_id,title_i18n,description_i18n,status,access_level,sort_order,source)
    values (v_level,
      '{"tg":"HSK 1 — Қадами аввал","ru":"HSK 1 — Первый шаг","en":"HSK 1 — First steps","zh":"HSK 1 · Starter pack"}',
      '{"tg":"Бастаи ибтидоӣ: салом, шиносоӣ ва ҷумлаҳои оддӣ.","ru":"Стартовый блок: приветствия, знакомство и простые предложения.","en":"Starter unit: greetings, introductions and simple sentences.","zh":"问候、自我介绍和简单句。"}',
      'published','free',1,'admin_authored') returning id into v_course;
  end if;

  select id into v_unit from public.units
    where course_id=v_course and title_i18n ->> 'zh'='第一课：你好';
  if v_unit is null then
    insert into public.units(course_id,title_i18n,status,sort_order)
    values(v_course,'{"tg":"Дарси 1: Салом","ru":"Урок 1: Привет","en":"Lesson 1: Hello","zh":"第一课：你好"}','published',1)
    returning id into v_unit;
  end if;

  select id into v_lesson from public.lessons
    where unit_id=v_unit and title_i18n ->> 'zh'='你好！';
  if v_lesson is null then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      '{"tg":"Салом ва шиносоӣ","ru":"Приветствие и знакомство","en":"Greetings and introductions","zh":"你好！"}',
      '{"tg":"Омӯзиши салом додан, пурсидани ном ва гуфтани маълумоти оддӣ.","ru":"Учимся здороваться, спрашивать имя и представляться.","en":"Learn to greet, ask someone’s name and introduce yourself.","zh":"学习问候、询问姓名和简单自我介绍。"}',
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
  end if;

  -- Vocabulary records are linked to both the HSK 1 level and this lesson.
  for v_entry in
    select id from public.dictionary_entries where false
  loop
    null;
  end loop;

  insert into public.dictionary_entries(hanzi,pinyin,pinyin_plain,tones,translations,pos,examples,source)
  select x.hanzi,x.pinyin,x.pinyin_plain,x.tones,x.translations,x.pos,x.examples,'admin_authored'
  from (values
    ('你','nǐ','ni',array[3]::smallint[],'{"tg":"ту","ru":"ты","en":"you","zh":"你"}'::jsonb,'pronoun','[{"hanzi":"你好。","pinyin":"Nǐ hǎo.","tg":"Салом."}]'::jsonb),
    ('好','hǎo','hao',array[3]::smallint[],'{"tg":"хуб; хуб будан","ru":"хороший; хорошо","en":"good; well","zh":"好"}'::jsonb,'adjective','[{"hanzi":"你好。","pinyin":"Nǐ hǎo.","tg":"Салом."}]'::jsonb),
    ('我','wǒ','wo',array[3]::smallint[],'{"tg":"ман","ru":"я","en":"I; me","zh":"我"}'::jsonb,'pronoun','[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман донишҷӯ ҳастам."}]'::jsonb),
    ('是','shì','shi',array[4]::smallint[],'{"tg":"ҳаст; будан","ru":"быть; являться","en":"to be","zh":"是"}'::jsonb,'verb','[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман донишҷӯ ҳастам."}]'::jsonb),
    ('你们','nǐmen','nimen',array[3,neutral]::smallint[],'{"tg":"шумо (ҷамъ)","ru":"вы (множественное число)","en":"you (plural)","zh":"你们"}'::jsonb,'pronoun','[{"hanzi":"你们好！","pinyin":"Nǐmen hǎo!","tg":"Салом ба шумо!"}]'::jsonb),
    ('他','tā','ta',array[1]::smallint[],'{"tg":"ӯ (мард)","ru":"он (муж.)","en":"he; him","zh":"他"}'::jsonb,'pronoun','[{"hanzi":"他是老师。","pinyin":"Tā shì lǎoshī.","tg":"Ӯ омӯзгор аст."}]'::jsonb),
    ('她','tā','ta',array[1]::smallint[],'{"tg":"ӯ (зан)","ru":"она","en":"she; her","zh":"她"}'::jsonb,'pronoun','[{"hanzi":"她是学生。","pinyin":"Tā shì xuésheng.","tg":"Ӯ донишҷӯ аст."}]'::jsonb),
    ('叫','jiào','jiao',array[4]::smallint[],'{"tg":"ном доштан; номида шудан","ru":"зваться; называть","en":"to be called","zh":"叫"}'::jsonb,'verb','[{"hanzi":"我叫安娜。","pinyin":"Wǒ jiào Ānnà.","tg":"Номи ман Анна аст."}]'::jsonb),
    ('什么','shénme','shenme',array[2,neutral]::smallint[],'{"tg":"чӣ; чӣ гуна","ru":"что; какой","en":"what","zh":"什么"}'::jsonb,'pronoun','[{"hanzi":"你叫什么名字？","pinyin":"Nǐ jiào shénme míngzi?","tg":"Номи ту чист?"}]'::jsonb),
    ('名字','míngzi','mingzi',array[2,neutral]::smallint[],'{"tg":"ном","ru":"имя","en":"name","zh":"名字"}'::jsonb,'noun','[{"hanzi":"我的名字是小明。","pinyin":"Wǒ de míngzi shì Xiǎomíng.","tg":"Номи ман Сяомин аст."}]'::jsonb)
  ) as x(hanzi,pinyin,pinyin_plain,tones,translations,pos,examples)
  where not exists(select 1 from public.dictionary_entries d where d.hanzi=x.hanzi and d.pinyin=x.pinyin and d.source='admin_authored');

  insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
  select v_level,v_lesson,x.hanzi,x.pinyin,x.translations,x.examples,'published','admin_authored'
  from (values
    ('你','nǐ','{"tg":"ту","ru":"ты","en":"you","zh":"你"}'::jsonb,'[{"hanzi":"你好。","pinyin":"Nǐ hǎo.","tg":"Салом."}]'::jsonb),
    ('好','hǎo','{"tg":"хуб","ru":"хороший","en":"good","zh":"好"}'::jsonb,'[{"hanzi":"你好。","pinyin":"Nǐ hǎo.","tg":"Салом."}]'::jsonb),
    ('我','wǒ','{"tg":"ман","ru":"я","en":"I; me","zh":"我"}'::jsonb,'[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман донишҷӯ ҳастам."}]'::jsonb),
    ('是','shì','{"tg":"ҳаст","ru":"быть","en":"to be","zh":"是"}'::jsonb,'[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман донишҷӯ ҳастам."}]'::jsonb),
    ('你们','nǐmen','{"tg":"шумо (ҷамъ)","ru":"вы (мн.)","en":"you (plural)","zh":"你们"}'::jsonb,'[{"hanzi":"你们好！","pinyin":"Nǐmen hǎo!","tg":"Салом ба шумо!"}]'::jsonb),
    ('他','tā','{"tg":"ӯ (мард)","ru":"он","en":"he","zh":"他"}'::jsonb,'[{"hanzi":"他是老师。","pinyin":"Tā shì lǎoshī.","tg":"Ӯ омӯзгор аст."}]'::jsonb),
    ('她','tā','{"tg":"ӯ (зан)","ru":"она","en":"she","zh":"她"}'::jsonb,'[{"hanzi":"她是学生。","pinyin":"Tā shì xuésheng.","tg":"Ӯ донишҷӯ аст."}]'::jsonb),
    ('叫','jiào','{"tg":"ном доштан","ru":"зваться","en":"to be called","zh":"叫"}'::jsonb,'[{"hanzi":"我叫安娜。","pinyin":"Wǒ jiào Ānnà.","tg":"Номи ман Анна аст."}]'::jsonb),
    ('什么','shénme','{"tg":"чӣ","ru":"что","en":"what","zh":"什么"}'::jsonb,'[{"hanzi":"你叫什么名字？","pinyin":"Nǐ jiào shénme míngzi?","tg":"Номи ту чист?"}]'::jsonb),
    ('名字','míngzi','{"tg":"ном","ru":"имя","en":"name","zh":"名字"}'::jsonb,'[{"hanzi":"我的名字是小明。","pinyin":"Wǒ de míngzi shì Xiǎomíng.","tg":"Номи ман Сяомин аст."}]'::jsonb)
  ) as x(hanzi,pinyin,translations,examples)
  where not exists(select 1 from public.vocabulary_items v where v.lesson_id=v_lesson and v.hanzi=x.hanzi);

  insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,status,origin,source)
  select v_level,v_lesson,x.title_i18n,x.explanation_i18n,x.structure,x.examples,'published','admin','admin_authored'
  from (values
    ('{"tg":"Сохтори ҷумлаи тасдиқӣ бо 是","ru":"Утвердительное предложение с 是","en":"Affirmative sentences with 是","zh":"用“是”表达判断句"}'::jsonb,
     '{"tg":"是 барои пайваст кардани шахс ё ашё бо маълумот истифода мешавад. Сохтори асосӣ: мубтадо + 是 + исм.","ru":"是 связывает подлежащее с именной частью сказуемого. Базовая схема: подлежащее + 是 + существительное.","en":"是 links a subject to a noun predicate. Basic pattern: subject + 是 + noun.","zh":"“是”连接主语和名词性谓语。基本结构：主语 + 是 + 名词。"}'::jsonb,
     'Subject + 是 + Noun','[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман донишҷӯ ҳастам。"},{"hanzi":"他是老师。","pinyin":"Tā shì lǎoshī.","tg":"Ӯ омӯзгор аст."}]'::jsonb),
    ('{"tg":"Пурсидани ном бо 叫什么","ru":"Как спросить имя: 叫什么","en":"Asking a name with 叫什么","zh":"用“叫什么”询问姓名"}'::jsonb,
     '{"tg":"Барои пурсидани номи касе аз 你叫什么名字？ истифода баред. Ҷавоб: 我叫 + ном.","ru":"Чтобы спросить имя, используйте 你叫什么名字？ Ответ: 我叫 + имя.","en":"Ask 你叫什么名字？ Answer with 我叫 + name.","zh":"询问姓名：你叫什么名字？回答：我叫 + 姓名。"}'::jsonb,
     '你 + 叫 + 什么 + 名字？ / 我 + 叫 + Name','[{"hanzi":"你叫什么名字？","pinyin":"Nǐ jiào shénme míngzi?","tg":"Номи ту чист？"},{"hanzi":"我叫小明。","pinyin":"Wǒ jiào Xiǎomíng.","tg":"Номи ман Сяомин аст。"}]'::jsonb)
  ) as x(title_i18n,explanation_i18n,structure,examples)
  where not exists(select 1 from public.grammar_points g where g.lesson_id=v_lesson and g.title_i18n->>'zh'=x.title_i18n->>'zh');

  select id into v_exercise from public.exercises
    where lesson_id=v_lesson and title_i18n->>'zh'='第一课词汇与语法练习';
  if v_exercise is null then
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level,'vocab_grammar',
      '{"tg":"Машқи луғат ва грамматика","ru":"Практика лексики и грамматики","en":"Vocabulary and grammar practice","zh":"第一课词汇与语法练习"}',
      '{"tg":"Ҷавоби дурустро интихоб кунед.","ru":"Выберите правильный ответ.","en":"Choose the correct answer.","zh":"请选择正确答案。"}',
      'published','admin_authored') returning id into v_exercise;
  end if;

  -- Each question and answer key is inserted together; the answer key is never exposed in the question options.
  with q as (
    select * from (values
      (1,'你'::text,'What does 你 mean?','你 чӣ маъно дорад؟','Что означает 你?','A','A','you','I','he','good'),
      (2,'我'::text,'Choose the pinyin for 我.','Pinyin-и 我-ро интихоб кунед.','Выберите пиньинь для 我.','A','A','wǒ','nǐ','tā','shì'),
      (3,'是'::text,'Complete: 我 ___ 学生。','Ҷойи холиро пур кунед: 我 ___ 学生。','Заполните: 我 ___ 学生。','B','B','是','叫','好','什么'),
      (4,'你叫什么名字？'::text,'What is being asked?','Ин савол чиро мепурсад؟','Что спрашивают в этом вопросе?','C','C','Where do you live?','How old are you?','What is your name?','Are you a teacher?'),
      (5,'他是老师。'::text,'Choose the correct translation.','Тарҷумаи дурустро интихоб кунед.','Выберите правильный перевод.','A','A','He is a teacher.','I am a student.','She is a teacher.','Hello everyone.'),
      (6,'我叫安娜。'::text,'Choose the correct meaning.','Маънои дурустро интихоб кунед.','Выберите правильное значение.','B','B','What is your name?','My name is Anna.','You are Anna.','Anna is a teacher.'),
      (7,'好'::text,'Choose the correct pinyin.','Pinyin-и дурустро интихоб кунед.','Выберите правильный пиньинь.','D','D','hē','hǎi','hào','hǎo'),
      (8,'你们好！'::text,'Choose the correct translation.','Тарҷумаи дурустро интихоб кунед.','Выберите правильный перевод.','C','C','Good morning.','Goodbye.','Hello, everyone!','Thank you.')
    ) as z(n,hanzi,en,tg,ru,correct,correct2,a,b,c,d)
  ), inserted as (
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    select v_exercise,'vocab_grammar','single_choice',v_level,1,'practice',
      jsonb_build_object('hanzi',hanzi,'text_i18n',jsonb_build_object('tg',tg,'ru',ru,'en',en,'zh',en)),
      jsonb_build_array(jsonb_build_object('id','A','text',a),jsonb_build_object('id','B','text',b),jsonb_build_object('id','C','text',c),jsonb_build_object('id','D','text',d)),
      1,n,'published','admin_authored'
    from q
    where not exists(select 1 from public.questions old where old.exercise_id=v_exercise and old.sort_order=q.n)
    returning id,sort_order
  )
  insert into public.question_keys(question_id,correct,explanation_i18n)
  select inserted.id,jsonb_build_object('answer',q.correct),
    jsonb_build_object('tg','Ҷавоби дуруст: '||q.correct||'.','ru','Правильный ответ: '||q.correct||'.','en','Correct answer: '||q.correct||'.','zh','正确答案：'||q.correct||'。')
  from inserted join q on q.n=inserted.sort_order
  on conflict(question_id) do nothing;
end $$;
