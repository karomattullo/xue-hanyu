-- Restore the missing tenth HSK 1 writing question in the sequential placement bank.
-- Idempotent: the fixed question ID makes repeated TEST deployments safe.
insert into public.questions
  (id, exercise_id, skill, type, level_id, difficulty, pool, prompt, options,
   max_score, sort_order, status, source, is_demo, lesson_id, topic)
values
  (
    'c6e9dca2-3e4b-4c5a-91b6-9d4e5c2f8a10',
    'f2a65722-d151-454c-9bbf-1619ec79b5d4',
    'writing',
    'free_writing',
    '9479e8b7-2a4e-4641-9117-e35dbdd8e444',
    1,
    'placement',
    '{
      "text_i18n": {
        "ru": "Напишите по-китайски два предложения о школе. Используйте 去 и 学习.",
        "tg": "Дар бораи мактаб бо забони чинӣ ду ҷумла нависед. Калимаҳои 去 ва 学习-ро истифода баред.",
        "zh": "用中文写两句话介绍学校。请使用去和学习。"
      },
      "rubric_i18n": {
        "ru": "Два простых предложения; правильно использованы 去 и 学习; смысл понятен.",
        "tg": "Ду ҷумлаи сода; истифодаи дурусти 去 ва 学习; маъно фаҳмо бошад.",
        "zh": "两个简单句；正确使用去和学习；意思清楚。"
      },
      "sample_answer_i18n": {
        "ru": "Я хожу в школу. Я учусь в школе.",
        "tg": "我去学校。我在学校学习。",
        "zh": "我去学校。我在学校学习。"
      }
    }'::jsonb,
    null,
    5,
    19,
    'published',
    'admin_authored',
    false,
    null,
    'school'
  )
on conflict (id) do update set
  prompt = excluded.prompt,
  pool = 'placement',
  difficulty = 1,
  sort_order = 19,
  status = 'published';
