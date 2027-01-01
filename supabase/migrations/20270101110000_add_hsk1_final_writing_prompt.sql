insert into public.questions
  (exercise_id, skill, type, level_id, difficulty, pool, prompt, options, max_score, sort_order, status, source, is_demo, lesson_id, topic)
select
  q.exercise_id,
  q.skill,
  q.type,
  q.level_id,
  q.difficulty,
  q.pool,
  jsonb_build_object(
    'text_i18n', jsonb_build_object(
      'tg', 'Дар бораи оилаи худ бо 1–3 ҷумлаи сода ба забони чинӣ нависед.',
      'ru', 'Напишите 1–3 простых предложения по-китайски о своей семье.',
      'zh', '请用中文写1至3个简单句，介绍你的家人。'
    ),
    'requirements_i18n', jsonb_build_object(
      'tg', 'Калимаҳои сатҳи HSK 1 ва сохторҳои сода, масалан 我家有…… ва 他/她是……-ро истифода баред.',
      'ru', 'Используйте лексику HSK 1 и простые конструкции, например 我家有…… и 他/她是……。',
      'zh', '使用HSK 1词汇和简单句式，例如“我家有……”和“他/她是……”。'
    )
  ),
  null,
  q.max_score,
  q.sort_order + 1,
  'published',
  q.source,
  q.is_demo,
  q.lesson_id,
  'family'
from public.questions q
where q.pool = 'final'
  and q.skill = 'writing'
  and q.status = 'draft'
  and q.prompt #>> '{text_i18n,tg}' = 'Дар бораи реҷаи ҳаррӯза ё мавзӯи сатҳи худ 3–8 ҷумла ба забони чинӣ нависед.'
  and not exists (
    select 1 from public.questions existing
    where existing.pool = 'final'
      and existing.skill = 'writing'
      and existing.level_id = q.level_id
      and existing.prompt #>> '{text_i18n,tg}' = 'Дар бораи оилаи худ бо 1–3 ҷумлаи сода ба забони чинӣ нависед.'
  );