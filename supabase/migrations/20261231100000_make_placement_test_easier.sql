-- Make the HSK placement test more approachable without removing level coverage.
-- Reading items now ask direct questions about the passage, with clear Tajik/Russian options.
do $$
declare
  r record;
  n int;
  opts jsonb;
  correct_id text;
  q_tg text;
  q_ru text;
  q_zh text;
begin
  for r in
    select q.id, hl.level as lvl,
           row_number() over (partition by hl.level order by q.sort_order, q.created_at, q.id) as item_no
      from public.questions q
      join public.hsk_levels hl on hl.id = q.level_id
     where q.pool = 'placement' and q.skill = 'reading' and q.status = 'published'
  loop
    n := ((r.item_no - 1)::int % 2) + 1;
    correct_id := case when n = 1 then 'a' else 'b' end;

    if r.lvl = 1 and n = 1 then
      q_tg := 'Ван Мин ҳар саҳар соати чанд мехезад?';
      q_ru := 'Во сколько Ван Мин встаёт утром?';
      q_zh := '王明每天早上几点起床？';
      opts := '[{"id":"a","text":"Соати ҳафт","text_i18n":{"tg":"Соати ҳафт","ru":"В семь часов","zh":"七点"}},{"id":"b","text":"Соати ҳашт","text_i18n":{"tg":"Соати ҳашт","ru":"В восемь часов","zh":"八点"}},{"id":"c","text":"Соати нӯҳ","text_i18n":{"tg":"Соати нӯҳ","ru":"В девять часов","zh":"九点"}}]'::jsonb;
    elsif r.lvl = 1 then
      q_tg := 'Имрӯз Ван Мин чӣ гирифт?';
      q_ru := 'Что сегодня взял Ван Мин?';
      q_zh := '王明今天带了什么？';
      opts := '[{"id":"a","text":"Китоб","text_i18n":{"tg":"Китоб","ru":"Книгу","zh":"书"}},{"id":"b","text":"Чатр","text_i18n":{"tg":"Чатр","ru":"Зонт","zh":"雨伞"}},{"id":"c","text":"Телефон","text_i18n":{"tg":"Телефон","ru":"Телефон","zh":"手机"}}]'::jsonb;
    elsif r.lvl = 2 and n = 1 then
      q_tg := 'Ли Хуа аз китобхона чӣ гирифт?';
      q_ru := 'Что Ли Хуа взяла в библиотеке?';
      q_zh := '李华从图书馆借了什么？';
      opts := '[{"id":"a","text":"Ду китоб","text_i18n":{"tg":"Ду китоб","ru":"Две книги","zh":"两本书"}},{"id":"b","text":"Се дафтар","text_i18n":{"tg":"Се дафтар","ru":"Три тетради","zh":"三个本子"}},{"id":"c","text":"Як маҷалла","text_i18n":{"tg":"Як маҷалла","ru":"Один журнал","zh":"一本杂志"}}]'::jsonb;
    elsif r.lvl = 2 then
      q_tg := 'Ли Хуа дар куҷо забони чиниро такрор кард?';
      q_ru := 'Где Ли Хуа повторяла китайский язык?';
      q_zh := '李华在哪里复习汉语？';
      opts := '[{"id":"a","text":"Дар мактаб","text_i18n":{"tg":"Дар мактаб","ru":"В школе","zh":"在学校"}},{"id":"b","text":"Дар қаҳвахона","text_i18n":{"tg":"Дар қаҳвахона","ru":"В кафе","zh":"在咖啡馆"}},{"id":"c","text":"Дар хона","text_i18n":{"tg":"Дар хона","ru":"Дома","zh":"在家"}}]'::jsonb;
    elsif r.lvl = 3 and n = 1 then
      q_tg := 'Ҷаноби Чжан аввал чиро омӯхт?';
      q_ru := 'Что господин Чжан изучил сначала?';
      q_zh := '张先生先了解了什么？';
      opts := '[{"id":"a","text":"Нақлиёти ҷамъиятиро","text_i18n":{"tg":"Нақлиёти ҷамъиятиро","ru":"Общественный транспорт","zh":"公共交通"}},{"id":"b","text":"Пухтупазиро","text_i18n":{"tg":"Пухтупазиро","ru":"Приготовление еды","zh":"做饭"}},{"id":"c","text":"Харидро","text_i18n":{"tg":"Харидро","ru":"Покупки","zh":"购物"}}]'::jsonb;
    elsif r.lvl = 3 then
      q_tg := 'Ба фикри Чжан, нақшаи пешакӣ чӣ фоида дорад?';
      q_ru := 'Какую пользу, по мнению Чжана, даёт планирование?';
      q_zh := '张先生认为提前计划有什么好处？';
      opts := '[{"id":"a","text":"Пулро зиёд мекунад","text_i18n":{"tg":"Пулро зиёд мекунад","ru":"Увеличивает доход","zh":"增加收入"}},{"id":"b","text":"Вақтро сарфа мекунад","text_i18n":{"tg":"Вақтро сарфа мекунад","ru":"Экономит время","zh":"节省时间"}},{"id":"c","text":"Дӯстонро зиёд мекунад","text_i18n":{"tg":"Дӯстонро зиёд мекунад","ru":"Помогает найти друзей","zh":"认识更多朋友"}}]'::jsonb;
    elsif r.lvl = 4 and n = 1 then
      q_tg := 'Бартарии курсҳои онлайн чист?';
      q_ru := 'В чём преимущество онлайн-курсов?';
      q_zh := '在线课程有什么优点？';
      opts := '[{"id":"a","text":"Ҷадвали чандир","text_i18n":{"tg":"Ҷадвали чандир","ru":"Гибкое расписание","zh":"时间安排灵活"}},{"id":"b","text":"Ҳамеша гарон будан","text_i18n":{"tg":"Ҳамеша гарон будан","ru":"Они всегда дорогие","zh":"总是很贵"}},{"id":"c","text":"Набудани дарс","text_i18n":{"tg":"Набудани дарс","ru":"Отсутствие занятий","zh":"没有课程"}}]'::jsonb;
    elsif r.lvl = 4 then
      q_tg := 'Барои парешон нашудан чӣ кор кардан лозим аст?';
      q_ru := 'Что нужно делать, чтобы не отвлекаться?';
      q_zh := '为了避免分心，学习者应该怎么做？';
      opts := '[{"id":"a","text":"Омӯзишро қатъ кардан","text_i18n":{"tg":"Омӯзишро қатъ кардан","ru":"Прекратить учёбу","zh":"停止学习"}},{"id":"b","text":"Нақша тартиб додан","text_i18n":{"tg":"Нақша тартиб додан","ru":"Составить план","zh":"制定计划"}},{"id":"c","text":"Телефони нав харидан","text_i18n":{"tg":"Телефони нав харидан","ru":"Купить новый телефон","zh":"买新手机"}}]'::jsonb;
    elsif r.lvl = 5 and n = 1 then
      q_tg := 'Зиёд кардани шумораи кадом нақлиёт метавонад роҳбандиро кам кунад?';
      q_ru := 'Увеличение количества какого транспорта может уменьшить пробки?';
      q_zh := '增加哪种交通工具的班次可以减少拥堵？';
      opts := '[{"id":"a","text":"Нақлиёти ҷамъиятӣ","text_i18n":{"tg":"Нақлиёти ҷамъиятӣ","ru":"Общественный транспорт","zh":"公共交通"}},{"id":"b","text":"Мошинҳои шахсӣ","text_i18n":{"tg":"Мошинҳои шахсӣ","ru":"Личные автомобили","zh":"私家车"}},{"id":"c","text":"Таксиҳои гарон","text_i18n":{"tg":"Таксиҳои гарон","ru":"Дорогие такси","zh":"高价出租车"}}]'::jsonb;
    elsif r.lvl = 5 then
      q_tg := 'Ин тадбир бояд бо чӣ якҷоя амалӣ шавад?';
      q_ru := 'С чем нужно сочетать эту меру?';
      q_zh := '这项措施还需要结合什么？';
      opts := '[{"id":"a","text":"Варзиш","text_i18n":{"tg":"Варзиш","ru":"Спорт","zh":"体育"}},{"id":"b","text":"Банақшагирии шаҳр","text_i18n":{"tg":"Банақшагирии шаҳр","ru":"Городское планирование","zh":"城市规划"}},{"id":"c","text":"Сайёҳӣ","text_i18n":{"tg":"Сайёҳӣ","ru":"Туризм","zh":"旅游"}}]'::jsonb;
    elsif r.lvl = 6 and n = 1 then
      q_tg := 'Ҳангоми баҳодиҳии сиёсати давлатӣ танҳо ба чӣ нигоҳ кардан кофӣ нест?';
      q_ru := 'На что недостаточно смотреть только при оценке государственной политики?';
      q_zh := '评价公共政策时，不能只关注什么？';
      opts := '[{"id":"a","text":"Натиҷаҳои кӯтоҳмуддат","text_i18n":{"tg":"Натиҷаҳои кӯтоҳмуддат","ru":"Краткосрочные результаты","zh":"短期结果"}},{"id":"b","text":"Ранги гузориш","text_i18n":{"tg":"Ранги гузориш","ru":"Цвет отчёта","zh":"报告的颜色"}},{"id":"c","text":"Шумораи саҳифаҳо","text_i18n":{"tg":"Шумораи саҳифаҳо","ru":"Количество страниц","zh":"页数"}}]'::jsonb;
    else
      q_tg := 'Муҳаққиқон боз кадом омилҳоро бояд таҳлил кунанд?';
      q_ru := 'Какие факторы исследователи должны анализировать дополнительно?';
      q_zh := '研究者还应该分析哪些因素？';
      opts := '[{"id":"a","text":"Танҳо таблиғот","text_i18n":{"tg":"Танҳо таблиғот","ru":"Только рекламу","zh":"只有宣传"}},{"id":"b","text":"Таъсири дарозмуддат, хароҷот ва таъсир ба гурӯҳҳо","text_i18n":{"tg":"Таъсири дарозмуддат, хароҷот ва таъсир ба гурӯҳҳо","ru":"Долгосрочные последствия, затраты и влияние на группы людей","zh":"长期影响、成本以及对不同群体的影响"}},{"id":"c","text":"Танҳо натиҷаҳои имрӯзаро","text_i18n":{"tg":"Танҳо натиҷаҳои имрӯзаро","ru":"Только сегодняшние результаты","zh":"只有今天的结果"}}]'::jsonb;
    end if;

    update public.questions
       set prompt = jsonb_set(prompt, '{text_i18n}', jsonb_build_object('tg',q_tg,'ru',q_ru,'zh',q_zh), true),
           options = opts,
           difficulty = least(difficulty, 3),
           updated_at = now()
     where id = r.id;

    update public.question_keys
       set correct = jsonb_build_object('answer', correct_id),
           explanation_i18n = jsonb_build_object(
             'tg','Ҷавоби дуруст аз маълумоти мустақими матн гирифта мешавад.',
             'ru','Правильный ответ прямо следует из информации в тексте.',
             'zh','正确答案可以直接从短文内容中找到。'
           )
     where question_id = r.id;
  end loop;

  -- Shorten open-ended writing tasks so a learner can respond within the 30-second limit.
  update public.questions q
     set prompt = jsonb_set(
       q.prompt, '{text_i18n}',
       case hl.level
         when 1 then '{"tg":"Бо забони чинӣ 1 ҷумла нависед: худро муаррифӣ кунед.","ru":"Напишите 1 предложение по-китайски: представьтесь.","zh":"请用中文写一句话介绍自己。"}'::jsonb
         when 2 then '{"tg":"Дар бораи оила ё рӯзи худ 2 ҷумла нависед.","ru":"Напишите 2 предложения о семье или своём дне.","zh":"请用两句话介绍家人或一天的生活。"}'::jsonb
         when 3 then '{"tg":"Дар бораи нақша ё таҷрибаи худ 2–3 ҷумла нависед.","ru":"Напишите 2–3 предложения о своём плане или опыте.","zh":"请用两到三句话介绍自己的计划或经历。"}'::jsonb
         when 4 then '{"tg":"Дар бораи мавзӯи рӯзмарра 3 ҷумла нависед.","ru":"Напишите 3 предложения на повседневную тему.","zh":"请用三句话写一个日常话题。"}'::jsonb
         when 5 then '{"tg":"Фикри худро дар 3–4 ҷумла нависед ва як сабаб биёред.","ru":"Выразите своё мнение в 3–4 предложениях и приведите одну причину.","zh":"请用三到四句话表达观点，并说明一个理由。"}'::jsonb
         else '{"tg":"Фикри худро дар 4 ҷумла бо сабаб ва мисол шарҳ диҳед.","ru":"Объясните своё мнение в четырёх предложениях с причиной и примером.","zh":"请用四句话说明观点，并给出理由和例子。"}'::jsonb
       end,
       true
     )
    from public.hsk_levels hl
   where q.level_id = hl.id and q.pool = 'placement' and q.skill = 'writing' and q.status = 'published';

  -- Keep the adaptive test focused on the target HSK level and choose the easier
  -- available item first when several questions are equally close to that level.
  update public.questions
     set difficulty = least(difficulty, 3), updated_at = now()
   where pool = 'placement' and status = 'published';

end $$;

create or replace function public.next_placement_question(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  a public.exam_attempts;
  bp public.exam_blueprints;
  v_sec jsonb;
  v_skill public.skill;
  v_need int;
  v_have int;
  v_target int;
  v_lvl int;
  v_ok boolean;
  v_found boolean;
  v_q uuid;
  v_pending uuid;
begin
  select * into a
    from public.exam_attempts
   where id = p_attempt and user_id = v_uid
     and exam_type = 'placement' and status = 'in_progress';
  if not found then raise exception 'ATTEMPT_NOT_ACTIVE'; end if;

  select * into bp from public.exam_blueprints where id = a.blueprint_id;

  select aq.question_id into v_pending
    from public.exam_attempt_questions aq
    left join public.exam_answers x
      on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
   where aq.attempt_id = p_attempt and x.question_id is null
   order by aq.position limit 1;
  if v_pending is not null then return app.question_json(v_pending); end if;

  for v_sec in select jsonb_array_elements(bp.sections) loop
    v_skill := (v_sec ->> 'skill')::public.skill;
    v_need := (v_sec ->> 'count')::int;
    select count(*) into v_have
      from public.exam_attempt_questions
     where attempt_id = p_attempt and section = v_skill;
    continue when v_have >= v_need;

    select hl.level, x.is_correct into v_lvl, v_ok
      from public.exam_attempt_questions aq
      join public.questions q on q.id = aq.question_id
      join public.hsk_levels hl on hl.id = q.level_id
      join public.exam_answers x
        on x.attempt_id = aq.attempt_id and x.question_id = aq.question_id
     where aq.attempt_id = p_attempt and aq.section = v_skill
     order by aq.position desc limit 1;
    v_found := found;

    v_target := case
      when not v_found then 1
      when v_ok is true then least(6, v_lvl + 1)
      when v_ok is false then greatest(1, v_lvl - 1)
      else v_lvl
    end;

    select q.id into v_q
      from public.questions q
      join public.hsk_levels hl on hl.id = q.level_id
     where q.status = 'published'
       and q.pool = 'placement'
       and q.skill = v_skill
       and q.id not in (
         select question_id from public.exam_attempt_questions
          where attempt_id = p_attempt
       )
     order by abs(hl.level - v_target), q.difficulty asc, random()
     limit 1;
    continue when v_q is null;

    insert into public.exam_attempt_questions(attempt_id, question_id, position, section)
    values (
      p_attempt, v_q,
      (select count(*) + 1 from public.exam_attempt_questions where attempt_id = p_attempt),
      v_skill
    );
    return app.question_json(v_q);
  end loop;
  return null;
end
$function$;
