-- 0015: reviewed foundational curriculum seed for HSK 1–6.
-- Original HanYu Academy authored material. No video records or video assets are created.
do $curriculum$
declare
  item jsonb;
  v_level smallint;
  v_course uuid;
  v_unit uuid;
  v_lesson uuid;
  v_exercise uuid;
  v_question uuid;
  v_level_id uuid;
  v_title text;
  v_hanzi text;
  v_pinyin text;
  v_tg text;
  v_ru text;
  v_zh text;
  v_sentence text;
  v_sentence_pinyin text;
  v_sentence_tg text;
  v_sentence_ru text;
  v_grammar text;
  v_structure text;
  v_grammar_explanation text;
  v_opts jsonb;
  v_correct text;
  n int := 0;
begin
  for v_level in 1..6 loop
    select id into v_level_id from public.hsk_levels where level = v_level;
    select id into v_course from public.courses where level_id = v_level_id order by sort_order limit 1;
    if v_course is null then
      insert into public.courses(level_id,title_i18n,description_i18n,status,access_level,sort_order,source)
      values (v_level_id,
        jsonb_build_object('tg','Курси асосии HSK '||v_level,'ru','Основной курс HSK '||v_level,'zh','HSK '||v_level||'基础课程'),
        jsonb_build_object('tg','Курси сохторёфтаи луғат, грамматика, хондан ва машқҳои сатҳи HSK '||v_level,'ru','Структурированный курс лексики, грамматики, чтения и упражнений уровня HSK '||v_level,'zh','HSK '||v_level||'词汇、语法、阅读与练习课程'),
        'published','free',1,'admin_authored') returning id into v_course;
    end if;
    insert into public.units(course_id,title_i18n,status,sort_order)
    values(v_course,
      jsonb_build_object('tg','Мавзӯъҳои асосии сатҳ','ru','Основные темы уровня','zh','本级核心主题'),
      'published',1) returning id into v_unit;
    if v_level = 1 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Салом ва шиносоӣ','ru','Приветствие и знакомство','zh','问候与自我介绍'),
      jsonb_build_object('tg','Салом додан, ном ва шиносоӣ','ru','Приветствия, имя и знакомство','zh','问候与自我介绍'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Greeting and introductions','ru','Грамматика: Greeting and introductions','zh','问候与自我介绍'),
      jsonb_build_object('tg','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','ru','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','zh','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.'),
      'S + V + O / 的',
      jsonb_build_array(jsonb_build_object('hanzi','Wǒ shì lǎoshī.','pinyin','Ман омӯзгор ҳастам.','translations',jsonb_build_object('tg','Я учитель.','ru','你叫什么名字？'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Салом ва шиносоӣ','ru','Практика: Приветствие и знакомство','zh','练习：问候与自我介绍'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'你好','我叫安娜。',jsonb_build_object('tg','Wǒ jiào Ānnà.','ru','Номи ман Анна аст.'),jsonb_build_array(jsonb_build_object('hanzi','Wǒ shì lǎoshī.','pinyin','Ман омӯзгор ҳастам.','translations',jsonb_build_object('tg','Я учитель.','ru','你叫什么名字？'))),'published','admin_authored'),
      (v_level_id,v_lesson,'Меня зовут Анна.','我叫…',jsonb_build_object('tg','我是…','ru','我是学生。'),jsonb_build_array(jsonb_build_object('hanzi','Wǒ shì lǎoshī.','pinyin','Ман омӯзгор ҳастам.','translations',jsonb_build_object('tg','Я учитель.','ru','你叫什么名字？'))),'published','admin_authored'),
      (v_level_id,v_lesson,'Wǒ shì xuésheng.','Ман донишҷӯ ҳастам.',jsonb_build_object('tg','Я студент.','ru','我是老师。'),jsonb_build_array(jsonb_build_object('hanzi','Wǒ shì lǎoshī.','pinyin','Ман омӯзгор ҳастам.','translations',jsonb_build_object('tg','Я учитель.','ru','你叫什么名字？'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','你好','pinyin','我叫安娜。'),jsonb_build_object('id','b','text','Меня зовут Анна.','pinyin','我叫…'),jsonb_build_object('id','c','text','Wǒ shì xuésheng.','pinyin','Ман донишҷӯ ҳастам.'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Салом» дорад?','ru','Какое слово означает «Привет»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','你好 — Салом.','ru','你好 — Привет.','zh','正确答案是 你好。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('hanzi','Wǒ shì lǎoshī.','pinyin','Ман омӯзгор ҳастам.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Я учитель.'),jsonb_build_object('id','b','text','Привет'),jsonb_build_object('id','c','text','Салом')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Я учитель.','ru','Правильный перевод: 你叫什么名字？.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 1 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Рақамҳо ва синну сол','ru','Числа и возраст','zh','数字与年龄'),
      jsonb_build_object('tg','Рақамҳои 0–100 ва пурсидани синну сол','ru','Числа 0–100 и вопрос о возрасте','zh','数字与年龄'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Numbers and age','ru','Грамматика: Numbers and age','zh','数字与年龄'),
      jsonb_build_object('tg','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','ru','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','zh','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.'),
      'S + V + O / 的',
      jsonb_build_array(jsonb_build_object('hanzi','你多大？','pinyin','Nǐ duō dà?','translations',jsonb_build_object('tg','Ту чандсолаӣ?','ru','Сколько тебе лет?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Рақамҳо ва синну сол','ru','Практика: Числа и возраст','zh','练习：数字与年龄'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'一','yī',jsonb_build_object('tg','як','ru','один'),jsonb_build_array(jsonb_build_object('hanzi','你多大？','pinyin','Nǐ duō dà?','translations',jsonb_build_object('tg','Ту чандсолаӣ?','ru','Сколько тебе лет?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'二','èr',jsonb_build_object('tg','ду','ru','два'),jsonb_build_array(jsonb_build_object('hanzi','你多大？','pinyin','Nǐ duō dà?','translations',jsonb_build_object('tg','Ту чандсолаӣ?','ru','Сколько тебе лет?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'三','sān',jsonb_build_object('tg','се','ru','три'),jsonb_build_array(jsonb_build_object('hanzi','你多大？','pinyin','Nǐ duō dà?','translations',jsonb_build_object('tg','Ту чандсолаӣ?','ru','Сколько тебе лет?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','一','pinyin','yī'),jsonb_build_object('id','b','text','二','pinyin','èr'),jsonb_build_object('id','c','text','三','pinyin','sān'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман ҳаждаҳсола ҳастам.» дорад?','ru','Какое слово означает «Мне восемнадцать лет.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','一 — Ман ҳаждаҳсола ҳастам..','ru','一 — Мне восемнадцать лет..','zh','正确答案是 一。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('hanzi','你多大？','pinyin','Nǐ duō dà?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ту чандсолаӣ?'),jsonb_build_object('id','b','text','Мне восемнадцать лет.'),jsonb_build_object('id','c','text','Ман ҳаждаҳсола ҳастам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ту чандсолаӣ?','ru','Правильный перевод: Сколько тебе лет?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 1 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Аъзои оила','ru','Члены семьи','zh','家庭成员'),
      jsonb_build_object('tg','Номҳои аъзои оила ва сохтори 的','ru','Названия членов семьи и частица 的','zh','家庭成员'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Family members','ru','Грамматика: Family members','zh','家庭成员'),
      jsonb_build_object('tg','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','ru','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','zh','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.'),
      'S + V + O / 的',
      jsonb_build_array(jsonb_build_object('hanzi','这是我的家。','pinyin','Zhè shì wǒ de jiā.','translations',jsonb_build_object('tg','Ин хонаи ман аст.','ru','Это мой дом.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Аъзои оила','ru','Практика: Члены семьи','zh','练习：家庭成员'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'家','jiā',jsonb_build_object('tg','хона; оила','ru','дом; семья'),jsonb_build_array(jsonb_build_object('hanzi','这是我的家。','pinyin','Zhè shì wǒ de jiā.','translations',jsonb_build_object('tg','Ин хонаи ман аст.','ru','Это мой дом.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'爸爸','bàba',jsonb_build_object('tg','падар','ru','папа'),jsonb_build_array(jsonb_build_object('hanzi','这是我的家。','pinyin','Zhè shì wǒ de jiā.','translations',jsonb_build_object('tg','Ин хонаи ман аст.','ru','Это мой дом.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'妈妈','māma',jsonb_build_object('tg','модар','ru','мама'),jsonb_build_array(jsonb_build_object('hanzi','这是我的家。','pinyin','Zhè shì wǒ de jiā.','translations',jsonb_build_object('tg','Ин хонаи ман аст.','ru','Это мой дом.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','家','pinyin','jiā'),jsonb_build_object('id','b','text','爸爸','pinyin','bàba'),jsonb_build_object('id','c','text','妈妈','pinyin','māma'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ин модари ман аст.» дорад?','ru','Какое слово означает «Это моя мама.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','家 — Ин модари ман аст..','ru','家 — Это моя мама..','zh','正确答案是 家。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('hanzi','这是我的家。','pinyin','Zhè shì wǒ de jiā.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ин хонаи ман аст.'),jsonb_build_object('id','b','text','Это моя мама.'),jsonb_build_object('id','c','text','Ин модари ман аст.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ин хонаи ман аст.','ru','Правильный перевод: Это мой дом..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 1 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Реҷаи ҳаррӯза','ru','Распорядок дня','zh','日常生活'),
      jsonb_build_object('tg','Феълҳои асосӣ ва тартиби содаи ҷумла','ru','Основные глаголы и простой порядок слов','zh','日常生活'),
      20,'published','free',4,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Daily routine','ru','Грамматика: Daily routine','zh','日常生活'),
      jsonb_build_object('tg','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','ru','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.','zh','Дар ҷумлаи сода аввал мубтадо, баъд феъл ва пуркунанда меояд. 的 барои нишон додани тааллуқ истифода мешавад.'),
      'S + V + O / 的',
      jsonb_build_array(jsonb_build_object('hanzi','我早上学习。','pinyin','Wǒ zǎoshang xuéxí.','translations',jsonb_build_object('tg','Ман саҳар мехонам.','ru','Я учусь утром.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Реҷаи ҳаррӯза','ru','Практика: Распорядок дня','zh','练习：日常生活'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'学习','xuéxí',jsonb_build_object('tg','омӯхтан','ru','учиться'),jsonb_build_array(jsonb_build_object('hanzi','我早上学习。','pinyin','Wǒ zǎoshang xuéxí.','translations',jsonb_build_object('tg','Ман саҳар мехонам.','ru','Я учусь утром.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'工作','gōngzuò',jsonb_build_object('tg','кор кардан','ru','работать'),jsonb_build_array(jsonb_build_object('hanzi','我早上学习。','pinyin','Wǒ zǎoshang xuéxí.','translations',jsonb_build_object('tg','Ман саҳар мехонам.','ru','Я учусь утром.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'每天','měitiān',jsonb_build_object('tg','ҳар рӯз','ru','каждый день'),jsonb_build_array(jsonb_build_object('hanzi','我早上学习。','pinyin','Wǒ zǎoshang xuéxí.','translations',jsonb_build_object('tg','Ман саҳар мехонам.','ru','Я учусь утром.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','学习','pinyin','xuéxí'),jsonb_build_object('id','b','text','工作','pinyin','gōngzuò'),jsonb_build_object('id','c','text','每天','pinyin','měitiān'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман ҳар рӯз забони чиниро меомӯзам.» дорад?','ru','Какое слово означает «Я каждый день учу китайский.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','学习 — Ман ҳар рӯз забони чиниро меомӯзам..','ru','学习 — Я каждый день учу китайский..','zh','正确答案是 学习。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,1,'practice',
      jsonb_build_object('hanzi','我早上学习。','pinyin','Wǒ zǎoshang xuéxí.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ман саҳар мехонам.'),jsonb_build_object('id','b','text','Я каждый день учу китайский.'),jsonb_build_object('id','c','text','Ман ҳар рӯз забони чиниро меомӯзам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ман саҳар мехонам.','ru','Правильный перевод: Я учусь утром..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 2 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Вақт ва сана','ru','Время и даты','zh','时间与日期'),
      jsonb_build_object('tg','Пурсидани вақт, рӯз ва сана','ru','Как спросить время, день и дату','zh','时间与日期'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Time and dates','ru','Грамматика: Time and dates','zh','时间与日期'),
      jsonb_build_object('tg','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','ru','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','zh','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.'),
      '时间 + 主语 + 动词 / 要 + 数量词',
      jsonb_build_array(jsonb_build_object('hanzi','今天星期几？','pinyin','Jīntiān xīngqī jǐ?','translations',jsonb_build_object('tg','Имрӯз кадом рӯзи ҳафта аст?','ru','Какой сегодня день недели?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Вақт ва сана','ru','Практика: Время и даты','zh','练习：时间与日期'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'今天','jīntiān',jsonb_build_object('tg','имрӯз','ru','сегодня'),jsonb_build_array(jsonb_build_object('hanzi','今天星期几？','pinyin','Jīntiān xīngqī jǐ?','translations',jsonb_build_object('tg','Имрӯз кадом рӯзи ҳафта аст?','ru','Какой сегодня день недели?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'明天','míngtiān',jsonb_build_object('tg','пагоҳ','ru','завтра'),jsonb_build_array(jsonb_build_object('hanzi','今天星期几？','pinyin','Jīntiān xīngqī jǐ?','translations',jsonb_build_object('tg','Имрӯз кадом рӯзи ҳафта аст?','ru','Какой сегодня день недели?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'点','diǎn',jsonb_build_object('tg','соат','ru','час'),jsonb_build_array(jsonb_build_object('hanzi','今天星期几？','pinyin','Jīntiān xīngqī jǐ?','translations',jsonb_build_object('tg','Имрӯз кадом рӯзи ҳафта аст?','ru','Какой сегодня день недели?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','今天','pinyin','jīntiān'),jsonb_build_object('id','b','text','明天','pinyin','míngtiān'),jsonb_build_object('id','c','text','点','pinyin','diǎn'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ҳоло соат чанд?» дорад?','ru','Какое слово означает «Который сейчас час?»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','今天 — Ҳоло соат чанд?.','ru','今天 — Который сейчас час?.','zh','正确答案是 今天。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('hanzi','今天星期几？','pinyin','Jīntiān xīngqī jǐ?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Имрӯз кадом рӯзи ҳафта аст?'),jsonb_build_object('id','b','text','Который сейчас час?'),jsonb_build_object('id','c','text','Ҳоло соат чанд?')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Имрӯз кадом рӯзи ҳафта аст?','ru','Правильный перевод: Какой сегодня день недели?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 2 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Ғизо ва фармоиш','ru','Еда и заказ','zh','饮食与点餐'),
      jsonb_build_object('tg','Хоҳиш бо 要 ва ченаквожа 个','ru','Просьба с 要 и счётное слово 个','zh','饮食与点餐'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Food and ordering','ru','Грамматика: Food and ordering','zh','饮食与点餐'),
      jsonb_build_object('tg','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','ru','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','zh','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.'),
      '时间 + 主语 + 动词 / 要 + 数量词',
      jsonb_build_array(jsonb_build_object('hanzi','你要什么？','pinyin','Nǐ yào shénme?','translations',jsonb_build_object('tg','Ту чӣ мехоҳӣ?','ru','Что ты хочешь?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Ғизо ва фармоиш','ru','Практика: Еда и заказ','zh','练习：饮食与点餐'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'米饭','mǐfàn',jsonb_build_object('tg','биринҷи пухта','ru','варёный рис'),jsonb_build_array(jsonb_build_object('hanzi','你要什么？','pinyin','Nǐ yào shénme?','translations',jsonb_build_object('tg','Ту чӣ мехоҳӣ?','ru','Что ты хочешь?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'茶','chá',jsonb_build_object('tg','чой','ru','чай'),jsonb_build_array(jsonb_build_object('hanzi','你要什么？','pinyin','Nǐ yào shénme?','translations',jsonb_build_object('tg','Ту чӣ мехоҳӣ?','ru','Что ты хочешь?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'水','shuǐ',jsonb_build_object('tg','об','ru','вода'),jsonb_build_array(jsonb_build_object('hanzi','你要什么？','pinyin','Nǐ yào shénme?','translations',jsonb_build_object('tg','Ту чӣ мехоҳӣ?','ru','Что ты хочешь?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','米饭','pinyin','mǐfàn'),jsonb_build_object('id','b','text','茶','pinyin','chá'),jsonb_build_object('id','c','text','水','pinyin','shuǐ'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман як пиёла чой мехоҳам.» дорад?','ru','Какое слово означает «Я хочу чашку чая.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','米饭 — Ман як пиёла чой мехоҳам..','ru','米饭 — Я хочу чашку чая..','zh','正确答案是 米饭。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('hanzi','你要什么？','pinyin','Nǐ yào shénme?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ту чӣ мехоҳӣ?'),jsonb_build_object('id','b','text','Я хочу чашку чая.'),jsonb_build_object('id','c','text','Ман як пиёла чой мехоҳам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ту чӣ мехоҳӣ?','ru','Правильный перевод: Что ты хочешь?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 2 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Харид ва нарх','ru','Покупки и цены','zh','购物与价格'),
      jsonb_build_object('tg','Пурсидани нарх бо 多少钱 ва ченаквожа','ru','Вопрос о цене и счётные слова','zh','购物与价格'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Shopping and prices','ru','Грамматика: Shopping and prices','zh','购物与价格'),
      jsonb_build_object('tg','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','ru','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','zh','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.'),
      '时间 + 主语 + 动词 / 要 + 数量词',
      jsonb_build_array(jsonb_build_object('hanzi','这个很便宜。','pinyin','Zhège hěn piányi.','translations',jsonb_build_object('tg','Ин хеле арзон аст.','ru','Это очень дёшево.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Харид ва нарх','ru','Практика: Покупки и цены','zh','练习：购物与价格'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'钱','qián',jsonb_build_object('tg','пул','ru','деньги'),jsonb_build_array(jsonb_build_object('hanzi','这个很便宜。','pinyin','Zhège hěn piányi.','translations',jsonb_build_object('tg','Ин хеле арзон аст.','ru','Это очень дёшево.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'贵','guì',jsonb_build_object('tg','қимат','ru','дорогой'),jsonb_build_array(jsonb_build_object('hanzi','这个很便宜。','pinyin','Zhège hěn piányi.','translations',jsonb_build_object('tg','Ин хеле арзон аст.','ru','Это очень дёшево.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'便宜','piányi',jsonb_build_object('tg','арзон','ru','дешёвый'),jsonb_build_array(jsonb_build_object('hanzi','这个很便宜。','pinyin','Zhège hěn piányi.','translations',jsonb_build_object('tg','Ин хеле арзон аст.','ru','Это очень дёшево.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','钱','pinyin','qián'),jsonb_build_object('id','b','text','贵','pinyin','guì'),jsonb_build_object('id','c','text','便宜','pinyin','piányi'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ин чанд пул аст?» дорад?','ru','Какое слово означает «Сколько это стоит?»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','钱 — Ин чанд пул аст?.','ru','钱 — Сколько это стоит?.','zh','正确答案是 钱。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('hanzi','这个很便宜。','pinyin','Zhège hěn piányi.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ин хеле арзон аст.'),jsonb_build_object('id','b','text','Сколько это стоит?'),jsonb_build_object('id','c','text','Ин чанд пул аст?')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ин хеле арзон аст.','ru','Правильный перевод: Это очень дёшево..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 2 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Самт ва нақлиёт','ru','Направления и транспорт','zh','方向与交通'),
      jsonb_build_object('tg','Самтҳо, 在 ва воситаҳои нақлиёт','ru','Направления, 在 и транспорт','zh','方向与交通'),
      20,'published','free',4,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Directions and transport','ru','Грамматика: Directions and transport','zh','方向与交通'),
      jsonb_build_object('tg','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','ru','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.','zh','Ифодаҳои вақт одатан пеш аз феъл меоянд. 要 хоҳишро ифода мекунад ва пеш аз миқдор ва исм меояд.'),
      '时间 + 主语 + 动词 / 要 + 数量词',
      jsonb_build_array(jsonb_build_object('hanzi','学校在前面。','pinyin','Xuéxiào zài qiánmiàn.','translations',jsonb_build_object('tg','Мактаб дар пеш аст.','ru','Школа впереди.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Самт ва нақлиёт','ru','Практика: Направления и транспорт','zh','练习：方向与交通'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'左边','zuǒbian',jsonb_build_object('tg','тарафи чап','ru','слева'),jsonb_build_array(jsonb_build_object('hanzi','学校在前面。','pinyin','Xuéxiào zài qiánmiàn.','translations',jsonb_build_object('tg','Мактаб дар пеш аст.','ru','Школа впереди.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'右边','yòubian',jsonb_build_object('tg','тарафи рост','ru','справа'),jsonb_build_array(jsonb_build_object('hanzi','学校在前面。','pinyin','Xuéxiào zài qiánmiàn.','translations',jsonb_build_object('tg','Мактаб дар пеш аст.','ru','Школа впереди.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'车站','chēzhàn',jsonb_build_object('tg','истгоҳ','ru','станция'),jsonb_build_array(jsonb_build_object('hanzi','学校在前面。','pinyin','Xuéxiào zài qiánmiàn.','translations',jsonb_build_object('tg','Мактаб дар пеш аст.','ru','Школа впереди.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','左边','pinyin','zuǒbian'),jsonb_build_object('id','b','text','右边','pinyin','yòubian'),jsonb_build_object('id','c','text','车站','pinyin','chēzhàn'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Истгоҳи метро куҷост?» дорад?','ru','Какое слово означает «Где станция метро?»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','左边 — Истгоҳи метро куҷост?.','ru','左边 — Где станция метро?.','zh','正确答案是 左边。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,2,'practice',
      jsonb_build_object('hanzi','学校在前面。','pinyin','Xuéxiào zài qiánmiàn.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Мактаб дар пеш аст.'),jsonb_build_object('id','b','text','Где станция метро?'),jsonb_build_object('id','c','text','Истгоҳи метро куҷост?')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Мактаб дар пеш аст.','ru','Правильный перевод: Школа впереди..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 3 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Таҷриба ва давомнокӣ','ru','Опыт и длительность','zh','经历与时长'),
      jsonb_build_object('tg','Таҷриба бо 过 ва давомнокии амал','ru','Опыт с 过 и длительность действия','zh','经历与时长'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Experience and duration','ru','Грамматика: Experience and duration','zh','经历与时长'),
      jsonb_build_object('tg','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','ru','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','zh','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.'),
      '过 / 比 / 打算',
      jsonb_build_array(jsonb_build_object('hanzi','你学汉语多久了？','pinyin','Nǐ xué Hànyǔ duōjiǔ le?','translations',jsonb_build_object('tg','Чанд вақт боз чинӣ меомӯзӣ?','ru','Как давно ты учишь китайский?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Таҷриба ва давомнокӣ','ru','Практика: Опыт и длительность','zh','练习：经历与时长'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'已经','yǐjīng',jsonb_build_object('tg','аллакай','ru','уже'),jsonb_build_array(jsonb_build_object('hanzi','你学汉语多久了？','pinyin','Nǐ xué Hànyǔ duōjiǔ le?','translations',jsonb_build_object('tg','Чанд вақт боз чинӣ меомӯзӣ?','ru','Как давно ты учишь китайский?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'以前','yǐqián',jsonb_build_object('tg','пештар','ru','раньше'),jsonb_build_array(jsonb_build_object('hanzi','你学汉语多久了？','pinyin','Nǐ xué Hànyǔ duōjiǔ le?','translations',jsonb_build_object('tg','Чанд вақт боз чинӣ меомӯзӣ?','ru','Как давно ты учишь китайский?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'经验','jīngyàn',jsonb_build_object('tg','таҷриба','ru','опыт'),jsonb_build_array(jsonb_build_object('hanzi','你学汉语多久了？','pinyin','Nǐ xué Hànyǔ duōjiǔ le?','translations',jsonb_build_object('tg','Чанд вақт боз чинӣ меомӯзӣ?','ru','Как давно ты учишь китайский?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','已经','pinyin','yǐjīng'),jsonb_build_object('id','b','text','以前','pinyin','yǐqián'),jsonb_build_object('id','c','text','经验','pinyin','jīngyàn'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман дар Чин будам.» дорад?','ru','Какое слово означает «Я бывал в Китае.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','已经 — Ман дар Чин будам..','ru','已经 — Я бывал в Китае..','zh','正确答案是 已经。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('hanzi','你学汉语多久了？','pinyin','Nǐ xué Hànyǔ duōjiǔ le?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Чанд вақт боз чинӣ меомӯзӣ?'),jsonb_build_object('id','b','text','Я бывал в Китае.'),jsonb_build_object('id','c','text','Ман дар Чин будам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Чанд вақт боз чинӣ меомӯзӣ?','ru','Правильный перевод: Как давно ты учишь китайский?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 3 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Муқоиса','ru','Сравнения','zh','比较'),
      jsonb_build_object('tg','Муқоиса бо 比 ва дараҷаи сифат','ru','Сравнение с 比 и степень признака','zh','比较'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Comparisons','ru','Грамматика: Comparisons','zh','比较'),
      jsonb_build_object('tg','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','ru','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','zh','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.'),
      '过 / 比 / 打算',
      jsonb_build_array(jsonb_build_object('hanzi','汉语比英语难吗？','pinyin','Hànyǔ bǐ Yīngyǔ nán ma?','translations',jsonb_build_object('tg','Оё чинӣ аз англисӣ душвортар аст?','ru','Китайский сложнее английского?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Муқоиса','ru','Практика: Сравнения','zh','练习：比较'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'比较','bǐjiào',jsonb_build_object('tg','нисбатан','ru','сравнительно'),jsonb_build_array(jsonb_build_object('hanzi','汉语比英语难吗？','pinyin','Hànyǔ bǐ Yīngyǔ nán ma?','translations',jsonb_build_object('tg','Оё чинӣ аз англисӣ душвортар аст?','ru','Китайский сложнее английского?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'重要','zhòngyào',jsonb_build_object('tg','муҳим','ru','важный'),jsonb_build_array(jsonb_build_object('hanzi','汉语比英语难吗？','pinyin','Hànyǔ bǐ Yīngyǔ nán ma?','translations',jsonb_build_object('tg','Оё чинӣ аз англисӣ душвортар аст?','ru','Китайский сложнее английского?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'容易','róngyì',jsonb_build_object('tg','осон','ru','лёгкий'),jsonb_build_array(jsonb_build_object('hanzi','汉语比英语难吗？','pinyin','Hànyǔ bǐ Yīngyǔ nán ma?','translations',jsonb_build_object('tg','Оё чинӣ аз англисӣ душвортар аст?','ru','Китайский сложнее английского?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','比较','pinyin','bǐjiào'),jsonb_build_object('id','b','text','重要','pinyin','zhòngyào'),jsonb_build_object('id','c','text','容易','pinyin','róngyì'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Имрӯз аз дирӯз хунуктар аст.» дорад?','ru','Какое слово означает «Сегодня холоднее, чем вчера.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','比较 — Имрӯз аз дирӯз хунуктар аст..','ru','比较 — Сегодня холоднее, чем вчера..','zh','正确答案是 比较。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('hanzi','汉语比英语难吗？','pinyin','Hànyǔ bǐ Yīngyǔ nán ma?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Оё чинӣ аз англисӣ душвортар аст?'),jsonb_build_object('id','b','text','Сегодня холоднее, чем вчера.'),jsonb_build_object('id','c','text','Имрӯз аз дирӯз хунуктар аст.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Оё чинӣ аз англисӣ душвортар аст?','ru','Правильный перевод: Китайский сложнее английского?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 3 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Нақша ва мувофиқа','ru','Планы и договорённости','zh','计划与安排'),
      jsonb_build_object('tg','Нақшаҳои оянда бо 打算 ва вақт','ru','Планы на будущее с 打算 и временем','zh','计划与安排'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Plans and arrangements','ru','Грамматика: Plans and arrangements','zh','计划与安排'),
      jsonb_build_object('tg','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','ru','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','zh','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.'),
      '过 / 比 / 打算',
      jsonb_build_array(jsonb_build_object('hanzi','你周末有什么计划？','pinyin','Nǐ zhōumò yǒu shénme jìhuà?','translations',jsonb_build_object('tg','Барои истироҳат чӣ нақша дорӣ?','ru','Какие у тебя планы на выходные?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Нақша ва мувофиқа','ru','Практика: Планы и договорённости','zh','练习：计划与安排'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'打算','dǎsuàn',jsonb_build_object('tg','ният доштан','ru','планировать'),jsonb_build_array(jsonb_build_object('hanzi','你周末有什么计划？','pinyin','Nǐ zhōumò yǒu shénme jìhuà?','translations',jsonb_build_object('tg','Барои истироҳат чӣ нақша дорӣ?','ru','Какие у тебя планы на выходные?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'安排','ānpái',jsonb_build_object('tg','ташкил кардан','ru','организовать'),jsonb_build_array(jsonb_build_object('hanzi','你周末有什么计划？','pinyin','Nǐ zhōumò yǒu shénme jìhuà?','translations',jsonb_build_object('tg','Барои истироҳат чӣ нақша дорӣ?','ru','Какие у тебя планы на выходные?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'可能','kěnéng',jsonb_build_object('tg','эҳтимол','ru','возможно'),jsonb_build_array(jsonb_build_object('hanzi','你周末有什么计划？','pinyin','Nǐ zhōumò yǒu shénme jìhuà?','translations',jsonb_build_object('tg','Барои истироҳат чӣ нақша дорӣ?','ru','Какие у тебя планы на выходные?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','打算','pinyin','dǎsuàn'),jsonb_build_object('id','b','text','安排','pinyin','ānpái'),jsonb_build_object('id','c','text','可能','pinyin','kěnéng'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман ният дорам соли оянда ба Пекин равам.» дорад?','ru','Какое слово означает «Я собираюсь поехать в Пекин в следующем году.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','打算 — Ман ният дорам соли оянда ба Пекин равам..','ru','打算 — Я собираюсь поехать в Пекин в следующем году..','zh','正确答案是 打算。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('hanzi','你周末有什么计划？','pinyin','Nǐ zhōumò yǒu shénme jìhuà?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Барои истироҳат чӣ нақша дорӣ?'),jsonb_build_object('id','b','text','Я собираюсь поехать в Пекин в следующем году.'),jsonb_build_object('id','c','text','Ман ният дорам соли оянда ба Пекин равам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Барои истироҳат чӣ нақша дорӣ?','ru','Правильный перевод: Какие у тебя планы на выходные?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 3 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Саломатӣ ва маслиҳат','ru','Здоровье и советы','zh','健康与建议'),
      jsonb_build_object('tg','Маслиҳат бо 应该 ва сабаб бо 因为','ru','Советы с 应该 и причина с 因为','zh','健康与建议'),
      20,'published','free',4,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Health and advice','ru','Грамматика: Health and advice','zh','健康与建议'),
      jsonb_build_object('tg','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','ru','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.','zh','过 таҷрибаи пешинаро нишон медиҳад; 比 барои муқоиса; 打算 барои нақшаи оянда истифода мешавад.'),
      '过 / 比 / 打算',
      jsonb_build_array(jsonb_build_object('hanzi','因为下雨，所以我在家。','pinyin','Yīnwèi xiàyǔ, suǒyǐ wǒ zài jiā.','translations',jsonb_build_object('tg','Азбаски борон меборад, ман дар хонаам.','ru','Поскольку идёт дождь, я дома.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Саломатӣ ва маслиҳат','ru','Практика: Здоровье и советы','zh','练习：健康与建议'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'健康','jiànkāng',jsonb_build_object('tg','саломатӣ','ru','здоровье'),jsonb_build_array(jsonb_build_object('hanzi','因为下雨，所以我在家。','pinyin','Yīnwèi xiàyǔ, suǒyǐ wǒ zài jiā.','translations',jsonb_build_object('tg','Азбаски борон меборад, ман дар хонаам.','ru','Поскольку идёт дождь, я дома.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'休息','xiūxi',jsonb_build_object('tg','истироҳат кардан','ru','отдыхать'),jsonb_build_array(jsonb_build_object('hanzi','因为下雨，所以我在家。','pinyin','Yīnwèi xiàyǔ, suǒyǐ wǒ zài jiā.','translations',jsonb_build_object('tg','Азбаски борон меборад, ман дар хонаам.','ru','Поскольку идёт дождь, я дома.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'习惯','xíguàn',jsonb_build_object('tg','одат','ru','привычка'),jsonb_build_array(jsonb_build_object('hanzi','因为下雨，所以我在家。','pinyin','Yīnwèi xiàyǔ, suǒyǐ wǒ zài jiā.','translations',jsonb_build_object('tg','Азбаски борон меборад, ман дар хонаам.','ru','Поскольку идёт дождь, я дома.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','健康','pinyin','jiànkāng'),jsonb_build_object('id','b','text','休息','pinyin','xiūxi'),jsonb_build_object('id','c','text','习惯','pinyin','xíguàn'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ту бояд бештар истироҳат кунӣ.» дорад?','ru','Какое слово означает «Тебе следует больше отдыхать.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','健康 — Ту бояд бештар истироҳат кунӣ..','ru','健康 — Тебе следует больше отдыхать..','zh','正确答案是 健康。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,3,'practice',
      jsonb_build_object('hanzi','因为下雨，所以我在家。','pinyin','Yīnwèi xiàyǔ, suǒyǐ wǒ zài jiā.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Азбаски борон меборад, ман дар хонаам.'),jsonb_build_object('id','b','text','Тебе следует больше отдыхать.'),jsonb_build_object('id','c','text','Ту бояд бештар истироҳат кунӣ.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Азбаски борон меборад, ман дар хонаам.','ru','Правильный перевод: Поскольку идёт дождь, я дома..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 4 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Ҷумлаҳои мураккаб','ru','Сложные предложения','zh','复合句'),
      jsonb_build_object('tg','Пайваст кардани ҷумлаҳо бо 虽然…但是…','ru','Связка 虽然…但是…','zh','复合句'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Complex sentences','ru','Грамматика: Complex sentences','zh','复合句'),
      jsonb_build_object('tg','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','ru','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','zh','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.'),
      '虽然…但是… / 把 / 被',
      jsonb_build_array(jsonb_build_object('hanzi','虽然下雨，但是他来了。','pinyin','Suīrán xiàyǔ, dànshì tā lái le.','translations',jsonb_build_object('tg','Ҳарчанд борон меборид, ӯ омад.','ru','Хотя шёл дождь, он пришёл.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Ҷумлаҳои мураккаб','ru','Практика: Сложные предложения','zh','练习：复合句'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'虽然','suīrán',jsonb_build_object('tg','ҳарчанд','ru','хотя'),jsonb_build_array(jsonb_build_object('hanzi','虽然下雨，但是他来了。','pinyin','Suīrán xiàyǔ, dànshì tā lái le.','translations',jsonb_build_object('tg','Ҳарчанд борон меборид, ӯ омад.','ru','Хотя шёл дождь, он пришёл.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'但是','dànshì',jsonb_build_object('tg','аммо','ru','но'),jsonb_build_array(jsonb_build_object('hanzi','虽然下雨，但是他来了。','pinyin','Suīrán xiàyǔ, dànshì tā lái le.','translations',jsonb_build_object('tg','Ҳарчанд борон меборид, ӯ омад.','ru','Хотя шёл дождь, он пришёл.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'因此','yīncǐ',jsonb_build_object('tg','бинобар ин','ru','поэтому'),jsonb_build_array(jsonb_build_object('hanzi','虽然下雨，但是他来了。','pinyin','Suīrán xiàyǔ, dànshì tā lái le.','translations',jsonb_build_object('tg','Ҳарчанд борон меборид, ӯ омад.','ru','Хотя шёл дождь, он пришёл.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','虽然','pinyin','suīrán'),jsonb_build_object('id','b','text','但是','pinyin','dànshì'),jsonb_build_object('id','c','text','因此','pinyin','yīncǐ'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ҳарчанд банд бошам ҳам, ҳар рӯз мехонам.» дорад?','ru','Какое слово означает «Хотя я занят, я учусь каждый день.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','虽然 — Ҳарчанд банд бошам ҳам, ҳар рӯз мехонам..','ru','虽然 — Хотя я занят, я учусь каждый день..','zh','正确答案是 虽然。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('hanzi','虽然下雨，但是他来了。','pinyin','Suīrán xiàyǔ, dànshì tā lái le.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ҳарчанд борон меборид, ӯ омад.'),jsonb_build_object('id','b','text','Хотя я занят, я учусь каждый день.'),jsonb_build_object('id','c','text','Ҳарчанд банд бошам ҳам, ҳар рӯз мехонам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ҳарчанд борон меборид, ӯ омад.','ru','Правильный перевод: Хотя шёл дождь, он пришёл..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 4 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Сохторҳои 把 ва 被','ru','Конструкции 把 и 被','zh','把字句与被字句'),
      jsonb_build_object('tg','Истифодаи 把 барои натиҷаи амал ва 被 барои таъсир','ru','Использование 把 для результата действия и 被 для пассива','zh','把字句与被字句'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Passive and 把 constructions','ru','Грамматика: Passive and 把 constructions','zh','把字句与被字句'),
      jsonb_build_object('tg','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','ru','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','zh','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.'),
      '虽然…但是… / 把 / 被',
      jsonb_build_array(jsonb_build_object('hanzi','门被风吹开了。','pinyin','Mén bèi fēng chuī kāi le.','translations',jsonb_build_object('tg','Дар аз шамол кушода шуд.','ru','Дверь открылась от ветра.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Сохторҳои 把 ва 被','ru','Практика: Конструкции 把 и 被','zh','练习：把字句与被字句'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'完成','wánchéng',jsonb_build_object('tg','ба анҷом расондан','ru','завершить'),jsonb_build_array(jsonb_build_object('hanzi','门被风吹开了。','pinyin','Mén bèi fēng chuī kāi le.','translations',jsonb_build_object('tg','Дар аз шамол кушода шуд.','ru','Дверь открылась от ветра.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'决定','juédìng',jsonb_build_object('tg','қарор','ru','решение'),jsonb_build_array(jsonb_build_object('hanzi','门被风吹开了。','pinyin','Mén bèi fēng chuī kāi le.','translations',jsonb_build_object('tg','Дар аз шамол кушода шуд.','ru','Дверь открылась от ветра.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'结果','jiéguǒ',jsonb_build_object('tg','натиҷа','ru','результат'),jsonb_build_array(jsonb_build_object('hanzi','门被风吹开了。','pinyin','Mén bèi fēng chuī kāi le.','translations',jsonb_build_object('tg','Дар аз шамол кушода шуд.','ru','Дверь открылась от ветра.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','完成','pinyin','wánchéng'),jsonb_build_object('id','b','text','决定','pinyin','juédìng'),jsonb_build_object('id','c','text','结果','pinyin','jiéguǒ'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ман вазифаро ба анҷом расондам.» дорад?','ru','Какое слово означает «Я закончил домашнее задание.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','完成 — Ман вазифаро ба анҷом расондам..','ru','完成 — Я закончил домашнее задание..','zh','正确答案是 完成。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('hanzi','门被风吹开了。','pinyin','Mén bèi fēng chuī kāi le.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Дар аз шамол кушода шуд.'),jsonb_build_object('id','b','text','Я закончил домашнее задание.'),jsonb_build_object('id','c','text','Ман вазифаро ба анҷом расондам.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Дар аз шамол кушода шуд.','ru','Правильный перевод: Дверь открылась от ветра..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 4 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Андеша ва мафҳумҳои абстрактӣ','ru','Мнения и абстрактные понятия','zh','抽象概念与观点'),
      jsonb_build_object('tg','Баён кардани ақида ва далел','ru','Выражение мнения и аргумента','zh','抽象概念与观点'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Abstract ideas and opinions','ru','Грамматика: Abstract ideas and opinions','zh','抽象概念与观点'),
      jsonb_build_object('tg','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','ru','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','zh','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.'),
      '虽然…但是… / 把 / 被',
      jsonb_build_array(jsonb_build_object('hanzi','你为什么这样认为？','pinyin','Nǐ wèishénme zhèyàng rènwéi?','translations',jsonb_build_object('tg','Чаро чунин фикр мекунӣ?','ru','Почему ты так считаешь?'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Андеша ва мафҳумҳои абстрактӣ','ru','Практика: Мнения и абстрактные понятия','zh','练习：抽象概念与观点'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'认为','rènwéi',jsonb_build_object('tg','ақида доштан','ru','считать'),jsonb_build_array(jsonb_build_object('hanzi','你为什么这样认为？','pinyin','Nǐ wèishénme zhèyàng rènwéi?','translations',jsonb_build_object('tg','Чаро чунин фикр мекунӣ?','ru','Почему ты так считаешь?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'办法','bànfǎ',jsonb_build_object('tg','роҳ; усул','ru','способ'),jsonb_build_array(jsonb_build_object('hanzi','你为什么这样认为？','pinyin','Nǐ wèishénme zhèyàng rènwéi?','translations',jsonb_build_object('tg','Чаро чунин фикр мекунӣ?','ru','Почему ты так считаешь?'))),'published','admin_authored'),
      (v_level_id,v_lesson,'效果','xiàoguǒ',jsonb_build_object('tg','таъсир','ru','эффект'),jsonb_build_array(jsonb_build_object('hanzi','你为什么这样认为？','pinyin','Nǐ wèishénme zhèyàng rènwéi?','translations',jsonb_build_object('tg','Чаро чунин фикр мекунӣ?','ru','Почему ты так считаешь?'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','认为','pinyin','rènwéi'),jsonb_build_object('id','b','text','办法','pinyin','bànfǎ'),jsonb_build_object('id','c','text','效果','pinyin','xiàoguǒ'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ба фикри ман, ин роҳ самаранок аст.» дорад?','ru','Какое слово означает «Я считаю, что этот способ эффективен.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','认为 — Ба фикри ман, ин роҳ самаранок аст..','ru','认为 — Я считаю, что этот способ эффективен..','zh','正确答案是 认为。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('hanzi','你为什么这样认为？','pinyin','Nǐ wèishénme zhèyàng rènwéi?','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Чаро чунин фикр мекунӣ?'),jsonb_build_object('id','b','text','Я считаю, что этот способ эффективен.'),jsonb_build_object('id','c','text','Ба фикри ман, ин роҳ самаранок аст.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Чаро чунин фикр мекунӣ?','ru','Правильный перевод: Почему ты так считаешь?.','zh','请结合语境理解句子。'));
    end if;
    if v_level = 4 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Кор ва ҷомеа','ru','Работа и общество','zh','工作与社会'),
      jsonb_build_object('tg','Мавзӯи кор, масъулият ва муносибатҳо','ru','Работа, ответственность и отношения','zh','工作与社会'),
      20,'published','free',4,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Work and society','ru','Грамматика: Work and society','zh','工作与社会'),
      jsonb_build_object('tg','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','ru','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.','zh','虽然…但是… муқобилгузорӣ мекунад. 把 объектро пеш аз феъл меорад, 被 сохтори пассивро месозад.'),
      '虽然…但是… / 把 / 被',
      jsonb_build_array(jsonb_build_object('hanzi','团队合作很重要。','pinyin','Tuánduì hézuò hěn zhòngyào.','translations',jsonb_build_object('tg','Ҳамкории гурӯҳӣ муҳим аст.','ru','Командная работа важна.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Кор ва ҷомеа','ru','Практика: Работа и общество','zh','练习：工作与社会'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'责任','zérèn',jsonb_build_object('tg','масъулият','ru','ответственность'),jsonb_build_array(jsonb_build_object('hanzi','团队合作很重要。','pinyin','Tuánduì hézuò hěn zhòngyào.','translations',jsonb_build_object('tg','Ҳамкории гурӯҳӣ муҳим аст.','ru','Командная работа важна.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'合作','hézuò',jsonb_build_object('tg','ҳамкорӣ','ru','сотрудничество'),jsonb_build_array(jsonb_build_object('hanzi','团队合作很重要。','pinyin','Tuánduì hézuò hěn zhòngyào.','translations',jsonb_build_object('tg','Ҳамкории гурӯҳӣ муҳим аст.','ru','Командная работа важна.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'社会','shèhuì',jsonb_build_object('tg','ҷомеа','ru','общество'),jsonb_build_array(jsonb_build_object('hanzi','团队合作很重要。','pinyin','Tuánduì hézuò hěn zhòngyào.','translations',jsonb_build_object('tg','Ҳамкории гурӯҳӣ муҳим аст.','ru','Командная работа важна.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','责任','pinyin','zérèn'),jsonb_build_object('id','b','text','合作','pinyin','hézuò'),jsonb_build_object('id','c','text','社会','pinyin','shèhuì'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ӯ ба кор ҷиддӣ муносибат мекунад.» дорад?','ru','Какое слово означает «Он очень серьёзно относится к работе.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','责任 — Ӯ ба кор ҷиддӣ муносибат мекунад..','ru','责任 — Он очень серьёзно относится к работе..','zh','正确答案是 责任。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,4,'practice',
      jsonb_build_object('hanzi','团队合作很重要。','pinyin','Tuánduì hézuò hěn zhòngyào.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ҳамкории гурӯҳӣ муҳим аст.'),jsonb_build_object('id','b','text','Он очень серьёзно относится к работе.'),jsonb_build_object('id','c','text','Ӯ ба кор ҷиддӣ муносибат мекунад.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ҳамкории гурӯҳӣ муҳим аст.','ru','Правильный перевод: Командная работа важна..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 5 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Муоширати расмӣ','ru','Официальное общение','zh','正式交流'),
      jsonb_build_object('tg','Ибораҳои расмӣ барои дархост ва ҷавоб','ru','Официальные формулировки просьб и ответов','zh','正式交流'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Formal communication','ru','Грамматика: Formal communication','zh','正式交流'),
      jsonb_build_object('tg','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','ru','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','zh','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.'),
      '正式表达 / 论证结构',
      jsonb_build_array(jsonb_build_object('hanzi','请您尽快回复。','pinyin','Qǐng nín jǐnkuài huífù.','translations',jsonb_build_object('tg','Лутфан ҳарчи зудтар ҷавоб диҳед.','ru','Пожалуйста, ответьте как можно скорее.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Муоширати расмӣ','ru','Практика: Официальное общение','zh','练习：正式交流'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'确认','quèrèn',jsonb_build_object('tg','тасдиқ кардан','ru','подтверждать'),jsonb_build_array(jsonb_build_object('hanzi','请您尽快回复。','pinyin','Qǐng nín jǐnkuài huífù.','translations',jsonb_build_object('tg','Лутфан ҳарчи зудтар ҷавоб диҳед.','ru','Пожалуйста, ответьте как можно скорее.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'申请','shēnqǐng',jsonb_build_object('tg','ариза додан','ru','подавать заявление'),jsonb_build_array(jsonb_build_object('hanzi','请您尽快回复。','pinyin','Qǐng nín jǐnkuài huífù.','translations',jsonb_build_object('tg','Лутфан ҳарчи зудтар ҷавоб диҳед.','ru','Пожалуйста, ответьте как можно скорее.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'通知','tōngzhī',jsonb_build_object('tg','огоҳ кардан','ru','уведомлять'),jsonb_build_array(jsonb_build_object('hanzi','请您尽快回复。','pinyin','Qǐng nín jǐnkuài huífù.','translations',jsonb_build_object('tg','Лутфан ҳарчи зудтар ҷавоб диҳед.','ru','Пожалуйста, ответьте как можно скорее.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','确认','pinyin','quèrèn'),jsonb_build_object('id','b','text','申请','pinyin','shēnqǐng'),jsonb_build_object('id','c','text','通知','pinyin','tōngzhī'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Лутфан маълумотро тасдиқ кунед.» дорад?','ru','Какое слово означает «Пожалуйста, подтвердите информацию.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','确认 — Лутфан маълумотро тасдиқ кунед..','ru','确认 — Пожалуйста, подтвердите информацию..','zh','正确答案是 确认。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','请您尽快回复。','pinyin','Qǐng nín jǐnkuài huífù.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Лутфан ҳарчи зудтар ҷавоб диҳед.'),jsonb_build_object('id','b','text','Пожалуйста, подтвердите информацию.'),jsonb_build_object('id','c','text','Лутфан маълумотро тасдиқ кунед.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Лутфан ҳарчи зудтар ҷавоб диҳед.','ru','Правильный перевод: Пожалуйста, ответьте как можно скорее..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 5 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Маориф ва таҳқиқот','ru','Образование и исследования','zh','教育与研究'),
      jsonb_build_object('tg','Истилоҳҳои таҳсил ва таҳқиқот','ru','Лексика образования и исследований','zh','教育与研究'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Education and research','ru','Грамматика: Education and research','zh','教育与研究'),
      jsonb_build_object('tg','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','ru','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','zh','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.'),
      '正式表达 / 论证结构',
      jsonb_build_array(jsonb_build_object('hanzi','我们需要收集资料。','pinyin','Wǒmen xūyào shōují zīliào.','translations',jsonb_build_object('tg','Мо бояд маълумот ҷамъ кунем.','ru','Нам нужно собрать материалы.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Маориф ва таҳқиқот','ru','Практика: Образование и исследования','zh','练习：教育与研究'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'研究','yánjiū',jsonb_build_object('tg','таҳқиқ кардан','ru','исследовать'),jsonb_build_array(jsonb_build_object('hanzi','我们需要收集资料。','pinyin','Wǒmen xūyào shōují zīliào.','translations',jsonb_build_object('tg','Мо бояд маълумот ҷамъ кунем.','ru','Нам нужно собрать материалы.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'分析','fēnxī',jsonb_build_object('tg','таҳлил кардан','ru','анализировать'),jsonb_build_array(jsonb_build_object('hanzi','我们需要收集资料。','pinyin','Wǒmen xūyào shōují zīliào.','translations',jsonb_build_object('tg','Мо бояд маълумот ҷамъ кунем.','ru','Нам нужно собрать материалы.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'资料','zīliào',jsonb_build_object('tg','маълумот; мавод','ru','материалы; данные'),jsonb_build_array(jsonb_build_object('hanzi','我们需要收集资料。','pinyin','Wǒmen xūyào shōují zīliào.','translations',jsonb_build_object('tg','Мо бояд маълумот ҷамъ кунем.','ru','Нам нужно собрать материалы.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','研究','pinyin','yánjiū'),jsonb_build_object('id','b','text','分析','pinyin','fēnxī'),jsonb_build_object('id','c','text','资料','pinyin','zīliào'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Натиҷаҳои таҳқиқот таҳлили иловагӣ мехоҳанд.» дорад?','ru','Какое слово означает «Результаты исследования требуют дальнейшего анализа.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','研究 — Натиҷаҳои таҳқиқот таҳлили иловагӣ мехоҳанд..','ru','研究 — Результаты исследования требуют дальнейшего анализа..','zh','正确答案是 研究。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','我们需要收集资料。','pinyin','Wǒmen xūyào shōují zīliào.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Мо бояд маълумот ҷамъ кунем.'),jsonb_build_object('id','b','text','Результаты исследования требуют дальнейшего анализа.'),jsonb_build_object('id','c','text','Натиҷаҳои таҳқиқот таҳлили иловагӣ мехоҳанд.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Мо бояд маълумот ҷамъ кунем.','ru','Правильный перевод: Нам нужно собрать материалы..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 5 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Фарҳанг ва расонаҳо','ru','Культура и медиа','zh','文化与媒体'),
      jsonb_build_object('tg','Таҳлили расона ва фарқияти фарҳангӣ','ru','Анализ медиа и культурных различий','zh','文化与媒体'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Culture and media','ru','Грамматика: Culture and media','zh','文化与媒体'),
      jsonb_build_object('tg','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','ru','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','zh','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.'),
      '正式表达 / 论证结构',
      jsonb_build_array(jsonb_build_object('hanzi','我们应该尊重文化差异。','pinyin','Wǒmen yīnggāi zūnzhòng wénhuà chāyì.','translations',jsonb_build_object('tg','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.','ru','Мы должны уважать культурные различия.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Фарҳанг ва расонаҳо','ru','Практика: Культура и медиа','zh','练习：文化与媒体'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'文化','wénhuà',jsonb_build_object('tg','фарҳанг','ru','культура'),jsonb_build_array(jsonb_build_object('hanzi','我们应该尊重文化差异。','pinyin','Wǒmen yīnggāi zūnzhòng wénhuà chāyì.','translations',jsonb_build_object('tg','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.','ru','Мы должны уважать культурные различия.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'媒体','méitǐ',jsonb_build_object('tg','расона','ru','медиа'),jsonb_build_array(jsonb_build_object('hanzi','我们应该尊重文化差异。','pinyin','Wǒmen yīnggāi zūnzhòng wénhuà chāyì.','translations',jsonb_build_object('tg','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.','ru','Мы должны уважать культурные различия.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'表达','biǎodá',jsonb_build_object('tg','баён кардан','ru','выражать'),jsonb_build_array(jsonb_build_object('hanzi','我们应该尊重文化差异。','pinyin','Wǒmen yīnggāi zūnzhòng wénhuà chāyì.','translations',jsonb_build_object('tg','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.','ru','Мы должны уважать культурные различия.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','文化','pinyin','wénhuà'),jsonb_build_object('id','b','text','媒体','pinyin','méitǐ'),jsonb_build_object('id','c','text','表达','pinyin','biǎodá'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Фарҳангҳои гуногун роҳҳои баёни гуногун доранд.» дорад?','ru','Какое слово означает «В разных культурах разные способы выражения.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','文化 — Фарҳангҳои гуногун роҳҳои баёни гуногун доранд..','ru','文化 — В разных культурах разные способы выражения..','zh','正确答案是 文化。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','我们应该尊重文化差异。','pinyin','Wǒmen yīnggāi zūnzhòng wénhuà chāyì.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.'),jsonb_build_object('id','b','text','В разных культурах разные способы выражения.'),jsonb_build_object('id','c','text','Фарҳангҳои гуногун роҳҳои баёни гуногун доранд.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Мо бояд фарқиятҳои фарҳангиро эҳтиром кунем.','ru','Правильный перевод: Мы должны уважать культурные различия..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 5 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Далел ва бурҳон','ru','Аргументация и доказательства','zh','论证与证据'),
      jsonb_build_object('tg','Сохтани далел бо сабаб ва натиҷа','ru','Построение аргумента с причиной и выводом','zh','论证与证据'),
      20,'published','free',4,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Argumentation and evidence','ru','Грамматика: Argumentation and evidence','zh','论证与证据'),
      jsonb_build_object('tg','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','ru','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.','zh','Дар гуфтугӯи расмӣ ибораҳои дақиқ ва пайдарпай истифода мешаванд. Далелро аз хулоса ҷудо кунед.'),
      '正式表达 / 论证结构',
      jsonb_build_array(jsonb_build_object('hanzi','我们需要更多证据。','pinyin','Wǒmen xūyào gèng duō zhèngjù.','translations',jsonb_build_object('tg','Ба мо далелҳои бештар лозиманд.','ru','Нам нужно больше доказательств.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Далел ва бурҳон','ru','Практика: Аргументация и доказательства','zh','练习：论证与证据'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'结论','jiélùn',jsonb_build_object('tg','хулоса','ru','вывод'),jsonb_build_array(jsonb_build_object('hanzi','我们需要更多证据。','pinyin','Wǒmen xūyào gèng duō zhèngjù.','translations',jsonb_build_object('tg','Ба мо далелҳои бештар лозиманд.','ru','Нам нужно больше доказательств.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'证据','zhèngjù',jsonb_build_object('tg','далел','ru','доказательство'),jsonb_build_array(jsonb_build_object('hanzi','我们需要更多证据。','pinyin','Wǒmen xūyào gèng duō zhèngjù.','translations',jsonb_build_object('tg','Ба мо далелҳои бештар лозиманд.','ru','Нам нужно больше доказательств.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'支持','zhīchí',jsonb_build_object('tg','дастгирӣ кардан','ru','поддерживать'),jsonb_build_array(jsonb_build_object('hanzi','我们需要更多证据。','pinyin','Wǒmen xūyào gèng duō zhèngjù.','translations',jsonb_build_object('tg','Ба мо далелҳои бештар лозиманд.','ru','Нам нужно больше доказательств.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','结论','pinyin','jiélùn'),jsonb_build_object('id','b','text','证据','pinyin','zhèngjù'),jsonb_build_object('id','c','text','支持','pinyin','zhīchí'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Ин хулоса бо далелҳои кофӣ дастгирӣ мешавад.» дорад?','ru','Какое слово означает «Этот вывод подтверждается достаточными доказательствами.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','结论 — Ин хулоса бо далелҳои кофӣ дастгирӣ мешавад..','ru','结论 — Этот вывод подтверждается достаточными доказательствами..','zh','正确答案是 结论。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','我们需要更多证据。','pinyin','Wǒmen xūyào gèng duō zhèngjù.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ба мо далелҳои бештар лозиманд.'),jsonb_build_object('id','b','text','Этот вывод подтверждается достаточными доказательствами.'),jsonb_build_object('id','c','text','Ин хулоса бо далелҳои кофӣ дастгирӣ мешавад.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ба мо далелҳои бештар лозиманд.','ru','Правильный перевод: Нам нужно больше доказательств..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 6 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Муҳокимаи илмии пешрафта','ru','Продвинутая академическая дискуссия','zh','高级学术讨论'),
      jsonb_build_object('tg','Баёни мавқеи мураккаб ва маҳдудиятҳои назар','ru','Выражение сложной позиции и ограничений','zh','高级学术讨论'),
      20,'published','free',1,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Advanced academic discussion','ru','Грамматика: Advanced academic discussion','zh','高级学术讨论'),
      jsonb_build_object('tg','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','ru','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','zh','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.'),
      '从…角度来看 / 综合…得出…',
      jsonb_build_array(jsonb_build_object('hanzi','这个观点仍然值得讨论。','pinyin','Zhège guāndiǎn réngrán zhídé tǎolùn.','translations',jsonb_build_object('tg','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.','ru','Эту точку зрения всё ещё стоит обсудить.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Муҳокимаи илмии пешрафта','ru','Практика: Продвинутая академическая дискуссия','zh','练习：高级学术讨论'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'理论','lǐlùn',jsonb_build_object('tg','назария','ru','теория'),jsonb_build_array(jsonb_build_object('hanzi','这个观点仍然值得讨论。','pinyin','Zhège guāndiǎn réngrán zhídé tǎolùn.','translations',jsonb_build_object('tg','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.','ru','Эту точку зрения всё ещё стоит обсудить.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'解释','jiěshì',jsonb_build_object('tg','шарҳ додан','ru','объяснять'),jsonb_build_array(jsonb_build_object('hanzi','这个观点仍然值得讨论。','pinyin','Zhège guāndiǎn réngrán zhídé tǎolùn.','translations',jsonb_build_object('tg','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.','ru','Эту точку зрения всё ещё стоит обсудить.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'合理','hélǐ',jsonb_build_object('tg','мантиқӣ','ru','обоснованный'),jsonb_build_array(jsonb_build_object('hanzi','这个观点仍然值得讨论。','pinyin','Zhège guāndiǎn réngrán zhídé tǎolùn.','translations',jsonb_build_object('tg','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.','ru','Эту точку зрения всё ещё стоит обсудить.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','理论','pinyin','lǐlùn'),jsonb_build_object('id','b','text','解释','pinyin','jiěshì'),jsonb_build_object('id','c','text','合理','pinyin','hélǐ'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Аз нуқтаи назари назариявӣ ин шарҳ мантиқӣ аст.» дорад?','ru','Какое слово означает «С теоретической точки зрения это объяснение обоснованно.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','理论 — Аз нуқтаи назари назариявӣ ин шарҳ мантиқӣ аст..','ru','理论 — С теоретической точки зрения это объяснение обоснованно..','zh','正确答案是 理论。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','这个观点仍然值得讨论。','pinyin','Zhège guāndiǎn réngrán zhídé tǎolùn.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.'),jsonb_build_object('id','b','text','С теоретической точки зрения это объяснение обоснованно.'),jsonb_build_object('id','c','text','Аз нуқтаи назари назариявӣ ин шарҳ мантиқӣ аст.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ин нуқтаи назар ҳанӯз арзандаи муҳокима аст.','ru','Правильный перевод: Эту точку зрения всё ещё стоит обсудить..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 6 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Сиёсат ва масъалаҳои ҷамъиятӣ','ru','Политика и общественные вопросы','zh','政策与公共议题'),
      jsonb_build_object('tg','Баррасии сиёсат ва паёмадҳои ҷамъиятӣ','ru','Рассмотрение политики и общественных последствий','zh','政策与公共议题'),
      20,'published','free',2,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Policy and public issues','ru','Грамматика: Policy and public issues','zh','政策与公共议题'),
      jsonb_build_object('tg','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','ru','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','zh','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.'),
      '从…角度来看 / 综合…得出…',
      jsonb_build_array(jsonb_build_object('hanzi','我们需要评估长期影响。','pinyin','Wǒmen xūyào pínggū chángqī yǐngxiǎng.','translations',jsonb_build_object('tg','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.','ru','Нам нужно оценить долгосрочное влияние.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Сиёсат ва масъалаҳои ҷамъиятӣ','ru','Практика: Политика и общественные вопросы','zh','练习：政策与公共议题'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'政策','zhèngcè',jsonb_build_object('tg','сиёсат; тадбир','ru','политика; мера'),jsonb_build_array(jsonb_build_object('hanzi','我们需要评估长期影响。','pinyin','Wǒmen xūyào pínggū chángqī yǐngxiǎng.','translations',jsonb_build_object('tg','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.','ru','Нам нужно оценить долгосрочное влияние.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'实施','shíshī',jsonb_build_object('tg','татбиқ кардан','ru','осуществлять'),jsonb_build_array(jsonb_build_object('hanzi','我们需要评估长期影响。','pinyin','Wǒmen xūyào pínggū chángqī yǐngxiǎng.','translations',jsonb_build_object('tg','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.','ru','Нам нужно оценить долгосрочное влияние.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'影响','yǐngxiǎng',jsonb_build_object('tg','таъсир','ru','влияние'),jsonb_build_array(jsonb_build_object('hanzi','我们需要评估长期影响。','pinyin','Wǒmen xūyào pínggū chángqī yǐngxiǎng.','translations',jsonb_build_object('tg','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.','ru','Нам нужно оценить долгосрочное влияние.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','政策','pinyin','zhèngcè'),jsonb_build_object('id','b','text','实施','pinyin','shíshī'),jsonb_build_object('id','c','text','影响','pinyin','yǐngxiǎng'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Пас аз татбиқи сиёсат таъсири равшан ба вуҷуд омад.» дорад?','ru','Какое слово означает «После реализации политики возникло заметное влияние.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','政策 — Пас аз татбиқи сиёсат таъсири равшан ба вуҷуд омад..','ru','政策 — После реализации политики возникло заметное влияние..','zh','正确答案是 政策。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','我们需要评估长期影响。','pinyin','Wǒmen xūyào pínggū chángqī yǐngxiǎng.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.'),jsonb_build_object('id','b','text','После реализации политики возникло заметное влияние.'),jsonb_build_object('id','c','text','Пас аз татбиқи сиёсат таъсири равшан ба вуҷуд омад.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Мо бояд таъсири дарозмуддатро арзёбӣ кунем.','ru','Правильный перевод: Нам нужно оценить долгосрочное влияние..','zh','请结合语境理解句子。'));
    end if;
    if v_level = 6 then
    insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
    values(v_unit,
      jsonb_build_object('tg','Таркиб ва тафаккури интиқодӣ','ru','Синтез и критическое мышление','zh','综合与批判性思维'),
      jsonb_build_object('tg','Муқоисаи сарчашмаҳо ва хулосаи мустақил','ru','Сопоставление источников и самостоятельный вывод','zh','综合与批判性思维'),
      20,'published','free',3,'admin_authored',now()) returning id into v_lesson;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,common_mistakes_i18n,status,origin,source)
    values(v_level_id,v_lesson,
      jsonb_build_object('tg','Грамматика: Synthesis and critical thinking','ru','Грамматика: Synthesis and critical thinking','zh','综合与批判性思维'),
      jsonb_build_object('tg','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','ru','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.','zh','Дар матни академӣ мавқеъ, далел, маҳдудият ва хулосаро ҷудо карда, сарчашмаҳоро муқоиса кунед.'),
      '从…角度来看 / 综合…得出…',
      jsonb_build_array(jsonb_build_object('hanzi','不同来源的信息需要核实。','pinyin','Bùtóng láiyuán de xìnxī xūyào héshí.','translations',jsonb_build_object('tg','Маълумоти сарчашмаҳои гуногунро бояд санҷид.','ru','Информацию из разных источников нужно проверять.'))),
      jsonb_build_object('tg','Аз ҷойивазкунии зарраҳо ва тартиби калимаҳо эҳтиёт шавед.','ru','Следите за порядком слов и положением служебных частиц.','zh','注意语序和结构助词的位置。'),
      'published','admin','admin_authored');
    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,v_level_id,'vocab_grammar',
      jsonb_build_object('tg','Машқи Таркиб ва тафаккури интиқодӣ','ru','Практика: Синтез и критическое мышление','zh','练习：综合与批判性思维'),
      jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','zh','请选择正确答案。'),
      'published','admin_authored') returning id into v_exercise;
    insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
    values
      (v_level_id,v_lesson,'综合','zōnghé',jsonb_build_object('tg','ҷамъбаст кардан','ru','обобщать'),jsonb_build_array(jsonb_build_object('hanzi','不同来源的信息需要核实。','pinyin','Bùtóng láiyuán de xìnxī xūyào héshí.','translations',jsonb_build_object('tg','Маълумоти сарчашмаҳои гуногунро бояд санҷид.','ru','Информацию из разных источников нужно проверять.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'批判性','pīpànxìng',jsonb_build_object('tg','интиқодӣ','ru','критический'),jsonb_build_array(jsonb_build_object('hanzi','不同来源的信息需要核实。','pinyin','Bùtóng láiyuán de xìnxī xūyào héshí.','translations',jsonb_build_object('tg','Маълумоти сарчашмаҳои гуногунро бояд санҷид.','ru','Информацию из разных источников нужно проверять.'))),'published','admin_authored'),
      (v_level_id,v_lesson,'来源','láiyuán',jsonb_build_object('tg','сарчашма','ru','источник'),jsonb_build_array(jsonb_build_object('hanzi','不同来源的信息需要核实。','pinyin','Bùtóng láiyuán de xìnxī xūyào héshí.','translations',jsonb_build_object('tg','Маълумоти сарчашмаҳои гуногунро бояд санҷид.','ru','Информацию из разных источников нужно проверять.'))),'published','admin_authored');
    v_opts := jsonb_build_array(jsonb_build_object('id','a','text','综合','pinyin','zōnghé'),jsonb_build_object('id','b','text','批判性','pinyin','pīpànxìng'),jsonb_build_object('id','c','text','来源','pinyin','láiyuán'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Кадом калима маънои «Пас аз ҷамъбасти маълумоти гуногун метавонем хулоса барорем.» дорад?','ru','Какое слово означает «Обобщив информацию из разных источников, мы можем сделать вывод.»?','zh','请选择正确的词语。')),
      v_opts,1,1,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','综合 — Пас аз ҷамъбасти маълумоти гуногун метавонем хулоса барорем..','ru','综合 — Обобщив информацию из разных источников, мы можем сделать вывод..','zh','正确答案是 综合。'));
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(v_exercise,'vocab_grammar','single_choice',v_level_id,5,'practice',
      jsonb_build_object('hanzi','不同来源的信息需要核实。','pinyin','Bùtóng láiyuán de xìnxī xūyào héshí.','text_i18n',jsonb_build_object('tg','Маънои ҷумлаи болоро интихоб кунед.','ru','Выберите перевод предложения.','zh','请选择句子的正确意思。')),
      jsonb_build_array(jsonb_build_object('id','a','text','Маълумоти сарчашмаҳои гуногунро бояд санҷид.'),jsonb_build_object('id','b','text','Обобщив информацию из разных источников, мы можем сделать вывод.'),jsonb_build_object('id','c','text','Пас аз ҷамъбасти маълумоти гуногун метавонем хулоса барорем.')),
      1,2,'published','admin_authored') returning id into v_question;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(v_question,jsonb_build_object('answer','a'),jsonb_build_object('tg','Маълумоти сарчашмаҳои гуногунро бояд санҷид.','ru','Правильный перевод: Информацию из разных источников нужно проверять..','zh','请结合语境理解句子。'));
    end if;
  end loop;
end
$curriculum$;
