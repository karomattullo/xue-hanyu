-- Automatic achievements for learning milestones.
-- Keep shop badges separate: these are awarded by app.check_badges, never purchased.
insert into public.badges(code,name_i18n,description_i18n,icon,criteria,shop_enabled,price_xp,price_tjs,badge_style)
values
  ('ach_lessons_5','{"tg":"Қадами аввал","ru":"Первые шаги","zh":"初学者"}'::jsonb,'{"tg":"5 дарси омӯзиширо анҷом додед.","ru":"Вы завершили 5 уроков.","zh":"您已完成 5 节课程。"}'::jsonb,'📘','{"type":"lessons_completed","count":5}'::jsonb,false,0,0,'classic'),
  ('ach_lessons_25','{"tg":"Донишҷӯи фаъол","ru":"Активный ученик","zh":"勤奋学员"}'::jsonb,'{"tg":"25 дарсро анҷом додед.","ru":"Вы завершили 25 уроков.","zh":"您已完成 25 节课程。"}'::jsonb,'📚','{"type":"lessons_completed","count":25}'::jsonb,false,0,0,'verified'),
  ('ach_lessons_100','{"tg":"Устоди омӯзиш","ru":"Мастер обучения","zh":"学习达人"}'::jsonb,'{"tg":"100 дарсро анҷом додед.","ru":"Вы завершили 100 уроков.","zh":"您已完成 100 节课程。"}'::jsonb,'🎓','{"type":"lessons_completed","count":100}'::jsonb,false,0,0,'royal'),
  ('ach_xp_100','{"tg":"Ҷамъкунандаи XP","ru":"Коллекционер XP","zh":"经验收集者"}'::jsonb,'{"tg":"100 XP ба даст овардед.","ru":"Вы заработали 100 XP.","zh":"您已获得 100 XP。"}'::jsonb,'✦','{"type":"xp_total","count":100}'::jsonb,false,0,0,'classic'),
  ('ach_xp_500','{"tg":"Ситораи XP","ru":"Звезда XP","zh":"经验之星"}'::jsonb,'{"tg":"500 XP ба даст овардед.","ru":"Вы заработали 500 XP.","zh":"您已获得 500 XP。"}'::jsonb,'⭐','{"type":"xp_total","count":500}'::jsonb,false,0,0,'gradient'),
  ('ach_xp_1000','{"tg":"Қаҳрамони XP","ru":"Герой XP","zh":"经验英雄"}'::jsonb,'{"tg":"1000 XP ба даст овардед.","ru":"Вы заработали 1000 XP.","zh":"您已获得 1000 XP。"}'::jsonb,'🏆','{"type":"xp_total","count":1000}'::jsonb,false,0,0,'royal'),
  ('ach_streak_3','{"tg":"Се рӯзи пайдарпай","ru":"Три дня подряд","zh":"连续三天"}'::jsonb,'{"tg":"3 рӯз пайдарпай омӯзиш кардед.","ru":"Вы занимались 3 дня подряд.","zh":"您已连续学习 3 天。"}'::jsonb,'🔥','{"type":"streak","count":3}'::jsonb,false,0,0,'classic'),
  ('ach_streak_7','{"tg":"Ҳафтаи устувор","ru":"Учебная неделя","zh":"坚持一周"}'::jsonb,'{"tg":"7 рӯз пайдарпай омӯзиш кардед.","ru":"Вы занимались 7 дней подряд.","zh":"您已连续学习 7 天。"}'::jsonb,'🌟','{"type":"streak","count":7}'::jsonb,false,0,0,'verified'),
  ('ach_streak_30','{"tg":"Устувории бузург","ru":"Железная дисциплина","zh":"持之以恒"}'::jsonb,'{"tg":"30 рӯз пайдарпай омӯзиш кардед.","ru":"Вы занимались 30 дней подряд.","zh":"您已连续学习 30 天。"}'::jsonb,'💎','{"type":"streak","count":30}'::jsonb,false,0,0,'royal'),
  ('ach_levels_1','{"tg":"Аввалин сатҳ","ru":"Первый уровень","zh":"首个级别"}'::jsonb,'{"tg":"Аввалин сатҳи HSK-ро бо имтиҳон анҷом додед.","ru":"Вы завершили первый уровень HSK.","zh":"您已通过考试完成第一个 HSK 级别。"}'::jsonb,'🥇','{"type":"levels_completed","count":1}'::jsonb,false,0,0,'classic'),
  ('ach_levels_3','{"tg":"Се сатҳи HSK","ru":"Три уровня HSK","zh":"三个 HSK 级别"}'::jsonb,'{"tg":"Се сатҳи HSK-ро анҷом додед.","ru":"Вы завершили три уровня HSK.","zh":"您已完成三个 HSK 级别。"}'::jsonb,'🏅','{"type":"levels_completed","count":3}'::jsonb,false,0,0,'verified'),
  ('ach_levels_6','{"tg":"Устоди HSK","ru":"Мастер HSK","zh":"HSK 大师"}'::jsonb,'{"tg":"Ҳамаи шаш сатҳи HSK-ро анҷом додед.","ru":"Вы завершили все шесть уровней HSK.","zh":"您已完成全部六个 HSK 级别。"}'::jsonb,'👑','{"type":"levels_completed","count":6}'::jsonb,false,0,0,'royal')
on conflict (code) do update set
  name_i18n = excluded.name_i18n,
  description_i18n = excluded.description_i18n,
  icon = excluded.icon,
  criteria = excluded.criteria,
  shop_enabled = false,
  price_xp = 0,
  price_tjs = 0,
  badge_style = excluded.badge_style;

-- Backfill achievements already earned by existing TEST users.
do $$
declare u record;
begin
  for u in select user_id from public.user_stats
  loop
    perform app.check_badges(u.user_id);
  end loop;
end $$;
