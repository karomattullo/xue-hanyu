-- Initial decorative badge shop catalogue for the TEST project.
insert into public.badges(code,name_i18n,description_i18n,icon,criteria,shop_enabled,price_xp,price_tjs,badge_style)
values
 ('shop_verified_blue','{"tg":"Нишонаи кабуд","ru":"Синяя отметка","zh":"蓝色徽章"}'::jsonb,'{"tg":"Ороиши кабуди профил, услуби тасдиқшуда.","ru":"Декоративный синий значок в стиле отметки.","zh":"蓝色认证风格装饰徽章。"}'::jsonb,'✓','{"type":"shop_purchase","count":1}'::jsonb,true,500,25,'verified'),
 ('shop_royal_crown','{"tg":"Тоҷи шоҳона","ru":"Королевская корона","zh":"皇家皇冠"}'::jsonb,'{"tg":"Нишонаи тиллоии услуби шоҳона.","ru":"Золотой значок в королевском стиле.","zh":"皇家风格的金色徽章。"}'::jsonb,'👑','{"type":"shop_purchase","count":1}'::jsonb,true,700,35,'royal'),
 ('shop_ocean_wave','{"tg":"Мавҷи уқёнус","ru":"Океанская волна","zh":"海洋波浪"}'::jsonb,'{"tg":"Тарҳи ороми кабуд барои профил.","ru":"Спокойный синий дизайн профиля.","zh":"宁静的蓝色个人资料设计。"}'::jsonb,'🌊','{"type":"shop_purchase","count":1}'::jsonb,true,350,18,'classic'),
 ('shop_gradient_star','{"tg":"Ситораи равшан","ru":"Яркая звезда","zh":"渐变星星"}'::jsonb,'{"tg":"Тарҳи рангоранги махсус.","ru":"Яркий градиентный дизайн.","zh":"明亮的渐变设计。"}'::jsonb,'✦','{"type":"shop_purchase","count":1}'::jsonb,true,450,22,'gradient'),
 ('shop_minimal_diamond','{"tg":"Алмоси минималӣ","ru":"Минималистичный алмаз","zh":"极简钻石"}'::jsonb,'{"tg":"Нишонаи одӣ ва минималӣ.","ru":"Простой минималистичный значок.","zh":"简洁的极简徽章。"}'::jsonb,'◇','{"type":"shop_purchase","count":1}'::jsonb,true,250,12,'minimal')
on conflict (code) do nothing;
