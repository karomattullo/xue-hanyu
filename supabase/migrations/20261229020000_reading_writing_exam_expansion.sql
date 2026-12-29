-- Original HSK reading, writing and exam-bank expansion. Listening scripts stay draft until Chinese audio is attached.
do $seed$
declare
  lvl int;
  lid uuid;
  ex_read uuid;
  ex_write uuid;
  ex_listen uuid;
  qid uuid;
  passage text;
  py text;
  tg text;
  ru text;
  title_tg text;
  title_ru text;
  title_zh text;
  opts jsonb;
  i int;
  v_course uuid;
  v_unit uuid;
  v_lesson uuid;
  reading_texts jsonb := jsonb_build_array(
    jsonb_build_object('zh','王明每天早上七点起床。他先吃早饭，然后坐公共汽车去学校。今天下雨了，所以他带了一把伞。','py','Wáng Míng měitiān zǎoshang qī diǎn qǐchuáng. Tā xiān chī zǎofàn, ránhòu zuò gōnggòng qìchē qù xuéxiào. Jīntiān xiàyǔ le, suǒyǐ tā dài le yì bǎ sǎn.','tg','Ван Мин ҳар саҳар соати ҳафт мехезад. Аввал наҳорӣ мекунад, баъд бо автобус ба мактаб меравад. Имрӯз борон меборад, бинобар ин ӯ чатр гирифт.','ru','Ван Мин каждый день встаёт в семь утра. Сначала он завтракает, затем едет в школу на автобусе. Сегодня идёт дождь, поэтому он взял зонт.'),
    jsonb_build_object('zh','李华周末喜欢和朋友去图书馆。她借了两本书，还在咖啡馆复习汉语。她觉得每天学习一点儿很有用。','py','Lǐ Huá zhōumò xǐhuan hé péngyou qù túshūguǎn. Tā jiè le liǎng běn shū, hái zài kāfēiguǎn fùxí Hànyǔ. Tā juéde měitiān xuéxí yìdiǎnr hěn yǒuyòng.','tg','Ли Хуа рӯзҳои истироҳат бо дӯстонаш ба китобхона меравад. Ӯ ду китоб гирифт ва дар қаҳвахона забони чиниро такрор кард. Ба фикри ӯ, ҳар рӯз каме хондан фоида дорад.','ru','Ли Хуа по выходным любит ходить с друзьями в библиотеку. Она взяла две книги и повторяла китайский в кафе. Она считает, что немного заниматься каждый день полезно.'),
    jsonb_build_object('zh','张先生刚搬到一个新城市。他先了解公共交通，再寻找离公司近的房子。他认为提前计划可以节省时间。','py','Zhāng xiānsheng gāng bān dào yí ge xīn chéngshì. Tā xiān liǎojiě gōnggòng jiāotōng, zài xúnzhǎo lí gōngsī jìn de fángzi. Tā rènwéi tíqián jìhuà kěyǐ jiéshěng shíjiān.','tg','Ҷаноби Чжан ба шаҳри нав кӯчидааст. Аввал нақлиёти ҷамъиятиро меомӯзад, баъд хонаеро меҷӯяд, ки ба коргоҳ наздик бошад. Ӯ бовар дорад, ки нақшаи пешакӣ вақтро сарфа мекунад.','ru','Господин Чжан недавно переехал в новый город. Сначала он изучает общественный транспорт, затем ищет жильё рядом с работой. Он считает, что предварительное планирование экономит время.'),
    jsonb_build_object('zh','随着网络的发展，越来越多的人选择在线学习。在线课程安排灵活，但学习者也需要制定计划，避免分心。','py','Suízhe wǎngluò de fāzhǎn, yuèláiyuè duō de rén xuǎnzé zàixiàn xuéxí. Zàixiàn kèchéng ānpái línghuó, dàn xuéxízhě yě xūyào zhìdìng jìhuà, bìmiǎn fēnxīn.','tg','Бо рушди интернет шумораи бештари одамон таҳсили онлайнро интихоб мекунанд. Ҷадвали курсҳои онлайн чандир аст, аммо омӯзандагон бояд нақша тартиб диҳанд, то парешон нашаванд.','ru','С развитием интернета всё больше людей выбирают онлайн-обучение. Онлайн-курсы гибкие, но учащимся также нужно составлять план, чтобы не отвлекаться.'),
    jsonb_build_object('zh','研究人员比较了不同地区的交通数据。他们发现，增加公共交通班次能够减少部分道路拥堵，但还需要结合城市规划。','py','Yánjiū rényuán bǐjiào le bùtóng dìqū de jiāotōng shùjù. Tāmen fāxiàn, zēngjiā gōnggòng jiāotōng bāncì nénggòu jiǎnshǎo bùfen dàolù yōngdǔ, dàn hái xūyào jiéhé chéngshì guīhuà.','tg','Муҳаққиқон маълумоти нақлиётии минтақаҳои гуногунро муқоиса карданд. Онҳо муайян намуданд, ки зиёд кардани шумораи хатсайрҳои нақлиёти ҷамъиятӣ метавонад баъзе роҳбандиро кам кунад, вале ин бояд бо банақшагирии шаҳр ҳамоҳанг бошад.','ru','Исследователи сравнили транспортные данные разных районов. Они обнаружили, что увеличение частоты общественного транспорта может уменьшить часть пробок, однако это необходимо сочетать с городским планированием.'),
    jsonb_build_object('zh','评价一项公共政策时，不能只关注短期结果。研究者还应分析长期影响、执行成本以及不同群体受到的影响，并说明证据的局限。','py','Píngjià yí xiàng gōnggòng zhèngcè shí, bùnéng zhǐ guānzhù duǎnqī jiéguǒ. Yánjiūzhě hái yīng fēnxī chángqī yǐngxiǎng, zhíxíng chéngběn yǐjí bùtóng qúntǐ shòudào de yǐngxiǎng, bìng shuōmíng zhèngjù de júxiàn.','tg','Ҳангоми арзёбии сиёсати ҷамъиятӣ танҳо ба натиҷаи кӯтоҳмуддат таваҷҷуҳ кардан кофӣ нест. Муҳаққиқон бояд таъсири дарозмуддат, хароҷоти иҷро ва таъсир ба гурӯҳҳои гуногунро таҳлил карда, маҳдудияти далелҳоро низ шарҳ диҳанд.','ru','Оценивая общественную политику, нельзя учитывать только краткосрочные результаты. Исследователям следует анализировать долгосрочные последствия, стоимость реализации и влияние на разные группы, а также объяснять ограничения доказательств.')
  );
  listen_scripts jsonb := jsonb_build_array(
    jsonb_build_object('zh','A：你好，你今天几点去学校？ B：我七点半出发。 A：你坐公共汽车吗？ B：是的，今天不下雨。','py','A: Nǐ hǎo, nǐ jīntiān jǐ diǎn qù xuéxiào? B: Wǒ qī diǎn bàn chūfā. A: Nǐ zuò gōnggòng qìchē ma? B: Shì de, jīntiān bú xiàyǔ.'),
    jsonb_build_object('zh','A：你周末有什么安排？ B：星期六我去图书馆，星期天在家复习。 A：听起来不错。','py','A: Nǐ zhōumò yǒu shénme ānpái? B: Xīngqīliù wǒ qù túshūguǎn, xīngqītiān zài jiā fùxí. A: Tīng qǐlái búcuò.'),
    jsonb_build_object('zh','A：会议改到下午三点了。 B：我知道了，需要准备什么材料？ A：请把上次的报告和最新数据带来。','py','A: Huìyì gǎi dào xiàwǔ sān diǎn le. B: Wǒ zhīdào le, xūyào zhǔnbèi shénme cáiliào? A: Qǐng bǎ shàng cì de bàogào hé zuìxīn shùjù dài lái.'),
    jsonb_build_object('zh','讲座将讨论远程工作的优点和限制。主讲人指出，灵活的时间安排可以提高满意度，但团队需要建立清楚的沟通规则。','py','Jiǎngzuò jiāng tǎolùn yuǎnchéng gōngzuò de yōudiǎn hé xiànzhì. Zhǔjiǎngrén zhǐchū, línghuó de shíjiān ānpái kěyǐ tígāo mǎnyìdù, dàn tuánduì xūyào jiànlì qīngchu de gōutōng guīzé.'),
    jsonb_build_object('zh','报告显示，城市绿地不仅能够改善空气质量，还能为居民提供休息和运动的空间。不过，绿地建设需要长期维护和合理的土地安排。','py','Bàogào xiǎnshì, chéngshì lǜdì bùjǐn nénggòu gǎishàn kōngqì zhìliàng, hái néng wèi jūmín tígōng xiūxi hé yùndòng de kōngjiān. Búguò, lǜdì jiànshè xūyào chángqī wéihù hé hélǐ de tǔdì ānpái.'),
    jsonb_build_object('zh','在解释研究结果时，作者强调相关性并不必然意味着因果关系。只有结合研究设计、样本范围和其他证据，才能谨慎地判断结论是否可靠。','py','Zài jiěshì yánjiū jiéguǒ shí, zuòzhě qiángdiào xiāngguānxìng bìng bù bìrán yìwèizhe yīnguǒ guānxì. Zhǐyǒu jiéhé yánjiū shèjì, yàngběn fànwéi hé qítā zhèngjù, cái néng jǐnshèn de pànduàn jiélùn shìfǒu kěkào.')
  );
begin
  for lvl in 1..6 loop
    select id into lid from public.hsk_levels where level=lvl;
    select c.id into v_course from public.courses c where c.level_id=lid order by c.sort_order limit 1;
    select u.id into v_unit from public.units u where u.course_id=v_course order by u.sort_order desc limit 1;
    select l.id into v_lesson from public.lessons l join public.units u on u.id=l.unit_id where u.id=v_unit order by l.sort_order limit 1;

    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,lid,'reading',
      jsonb_build_object('tg','Хондан ва фаҳмиш — HSK '||lvl,'ru','Чтение и понимание — HSK '||lvl,'zh','HSK '||lvl||'阅读理解'),
      jsonb_build_object('tg','Матнро хонед ва ба саволҳо ҷавоб диҳед.','ru','Прочитайте текст и ответьте на вопросы.','zh','阅读短文并回答问题。'),
      'published','admin_authored') returning id into ex_read;

    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,lid,'writing',
      jsonb_build_object('tg','Навиштан — HSK '||lvl,'ru','Письмо — HSK '||lvl,'zh','HSK '||lvl||'写作'),
      jsonb_build_object('tg','Ба забони чинӣ нависед. Ҷавоб аз ҷониби омӯзгор ё админ санҷида мешавад.','ru','Напишите по-китайски. Ответ проверяется преподавателем или администратором.','zh','请用中文写作，答案由教师或管理员审核。'),
      'published','admin_authored') returning id into ex_write;

    insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
    values(v_lesson,lid,'listening',
      jsonb_build_object('tg','Шунавидан — скрипти аудио HSK '||lvl,'ru','Аудирование — аудиоскрипт HSK '||lvl,'zh','HSK '||lvl||'听力音频脚本'),
      jsonb_build_object('tg','Скрипти аслӣ барои сабти аудио. То замима шудани аудио ин машқ нашр намешавад.','ru','Оригинальный сценарий для записи аудио. Упражнение не публикуется до добавления аудио.','zh','原创听力脚本。添加音频前不发布此练习。'),
      'draft','admin_authored') returning id into ex_listen;

    passage := reading_texts->(lvl-1)->>'zh';
    py := reading_texts->(lvl-1)->>'py';
    tg := reading_texts->(lvl-1)->>'tg';
    ru := reading_texts->(lvl-1)->>'ru';
    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_read,'reading','single_choice',lid,least(5,lvl),'final',
      jsonb_build_object('passage_hanzi',passage,'passage_pinyin',py,'passage_i18n',jsonb_build_object('tg',tg,'ru',ru),'text_i18n',jsonb_build_object('tg','Мақсади асосии матн чист?','ru','Какова главная мысль текста?','zh','短文的主要内容是什么？')),
      jsonb_build_array(jsonb_build_object('id','a','text_i18n',jsonb_build_object('tg','Тавсифи амалҳо ё андешаи асосии матн','ru','Описание действий или основной мысли текста','zh','描述文中的主要活动或观点')),jsonb_build_object('id','b','text_i18n',jsonb_build_object('tg','Тарҷумаи калимаҳои ҷудогона','ru','Перевод отдельных слов','zh','单个词语的翻译')),jsonb_build_object('id','c','text_i18n',jsonb_build_object('tg','Рӯйхати рақамҳо','ru','Список чисел','zh','数字列表'))),
      1,1,'published','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,explanation_i18n) values(qid,jsonb_build_object('answer','a'),jsonb_build_object('tg','Ҷавоби A мазмуни умумии матнро инъикос мекунад.','ru','Ответ A отражает общий смысл текста.','zh','A项概括了短文的主要内容。'));

    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_read,'reading','single_choice',lid,least(5,lvl+1),'final',
      jsonb_build_object('passage_hanzi',passage,'passage_pinyin',py,'text_i18n',jsonb_build_object('tg','Кадом хулоса аз матн бармеояд?','ru','Какой вывод следует из текста?','zh','根据短文可以得出什么结论？')),
      jsonb_build_array(jsonb_build_object('id','a','text_i18n',jsonb_build_object('tg','Ҳамаи ҷузъиёти матн бояд нодида гирифта шаванд.','ru','Все детали текста следует игнорировать.','zh','应该忽略所有细节。')),jsonb_build_object('id','b','text_i18n',jsonb_build_object('tg','Маълумоти матнро барои фаҳмидани вазъият истифода бурдан мумкин аст.','ru','Информацию текста можно использовать для понимания ситуации.','zh','可以利用文中信息理解情况。')),jsonb_build_object('id','c','text_i18n',jsonb_build_object('tg','Матн танҳо аз калимаҳои алоҳида иборат аст.','ru','Текст состоит только из отдельных слов.','zh','短文只由单个词语组成。'))),
      1,2,'published','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,explanation_i18n) values(qid,jsonb_build_object('answer','b'),jsonb_build_object('tg','Хулоса бояд аз маълумоти худи матн барояд.','ru','Вывод должен опираться на информацию текста.','zh','结论应以短文信息为依据。'));

    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_write,'writing','free_writing',lid,least(5,lvl),'final',
      jsonb_build_object('text_i18n',jsonb_build_object('tg','Дар бораи реҷаи ҳаррӯза ё мавзӯи сатҳи худ 3–8 ҷумла ба забони чинӣ нависед.','ru','Напишите 3–8 предложений по-китайски о распорядке дня или теме своего уровня.','zh','请用中文围绕日常生活或本级主题写3至8句话。'),'requirements_i18n',jsonb_build_object('tg','Тартиби ҷумла, грамматика ва мувофиқати луғатро риоя кунед.','ru','Соблюдайте порядок слов, грамматику и уместность лексики.','zh','注意语序、语法和词汇使用。')),
      null,5,1,'published','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,rubric,explanation_i18n)
    values(qid,null,'Rubric: task completion 40%, grammar and word order 30%, vocabulary 20%, coherence 10%. Human review required.',
      jsonb_build_object('tg','Ҷавобро аз рӯйи иҷрои супориш, грамматика, луғат ва пайдарҳамӣ санҷед.','ru','Оценивайте выполнение задания, грамматику, лексику и связность.','zh','从任务完成度、语法、词汇和连贯性评分。'));

    insert into public.questions(exercise_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
    values(ex_listen,'listening','single_choice',lid,least(5,lvl),'final',
      jsonb_build_object('admin_script_hanzi',listen_scripts->(lvl-1)->>'zh','admin_script_pinyin',listen_scripts->(lvl-1)->>'py','audio_path',null,'text_i18n',jsonb_build_object('tg','Пас аз шунидани аудио ба савол ҷавоб диҳед. Ин мавод то замима шудани аудио нашр намешавад.','ru','После прослушивания аудио ответьте на вопрос. Материал не публикуется до добавления аудио.','zh','听完音频后回答问题。添加音频前不发布。')),
      jsonb_build_array(jsonb_build_object('id','a','text_i18n',jsonb_build_object('tg','Ҷавоби A','ru','Ответ A','zh','选项A')),jsonb_build_object('id','b','text_i18n',jsonb_build_object('tg','Ҷавоби B','ru','Ответ B','zh','选项B'))),
      1,1,'draft','admin_authored') returning id into qid;
    insert into public.question_keys(question_id,correct,explanation_i18n)
    values(qid,jsonb_build_object('answer','a'),jsonb_build_object('tg','Калиди пешакӣ; баъд аз сабти аудио бозбинӣ шавад.','ru','Предварительный ключ; проверить после записи аудио.','zh','暂定答案，录制音频后复核。'));

    -- Level exam blueprint: no listening section until real audio is attached.
    insert into public.exam_blueprints(exam_type,level_id,title,sections,duration_minutes,pass_percent,min_section_percent,status)
    values('final',lid,'HanYu HSK '||lvl||' Final Assessment',
      jsonb_build_array(
        jsonb_build_object('skill','reading','count',2,'pool','final'),
        jsonb_build_object('skill','writing','count',1,'pool','final')
      ),45,70,40,'published')
    on conflict do nothing;
  end loop;
end
$seed$;
