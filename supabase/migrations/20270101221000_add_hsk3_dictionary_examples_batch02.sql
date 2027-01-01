-- HSK 3 dictionary example sentences, batch 02
with data(id,examples) as (values
('a971807d-d08f-4859-8e9d-175acedac380'::uuid, '[{"hanzi":"我中午在学校吃饭。","pinyin":"Wǒ zhōngwǔ zài xuéxiào chī fàn.","tg":"Ман нисфирӯзӣ дар мактаб хӯрок мехӯрам."}]'::jsonb),
('b2eee56f-04db-4d01-bf86-4c3748e99239'::uuid, '[{"hanzi":"我的座位在教室中间。","pinyin":"Wǒ de zuòwèi zài jiàoshì zhōngjiān.","tg":"Ҷойи нишасти ман дар миёнаи синфхона аст."}]'::jsonb),
('c3c10fdc-cf98-43a1-b3c9-829dc1bf7cc2'::uuid, '[{"hanzi":"妈妈为我准备了早餐。","pinyin":"Māma wèi wǒ zhǔnbèi le zǎocān.","tg":"Модар барои ман наҳорӣ тайёр кард."}]'::jsonb),
('1951babc-c18a-4ec6-b3d1-b7abd3e464ab'::uuid, '[{"hanzi":"为了学好汉语，我每天都练习。","pinyin":"Wèile xué hǎo Hànyǔ, wǒ měitiān dōu liànxí.","tg":"Барои хуб омӯхтани забони чинӣ ман ҳар рӯз машқ мекунам."}]'::jsonb),
('19e6ae63-58e4-46e4-8e6d-4981e89bc868'::uuid, '[{"hanzi":"这家商店主要卖水果。","pinyin":"Zhè jiā shāngdiàn zhǔyào mài shuǐguǒ.","tg":"Ин мағоза асосан мева мефурӯшад."}]'::jsonb),
('904b744a-0e50-439e-b801-afdf7706de14'::uuid, '[{"hanzi":"我们已经很久没见面了。","pinyin":"Wǒmen yǐjīng hěn jiǔ méi jiànmiàn le.","tg":"Мо кайҳо боз ҳамдигарро надидаем."}]'::jsonb),
('17cc2d1a-2840-4a52-8782-e0aa230d446f'::uuid, '[{"hanzi":"我已经习惯了这里的生活。","pinyin":"Wǒ yǐjīng xíguàn le zhèlǐ de shēnghuó.","tg":"Ман аллакай ба зиндагии ин ҷо одат кардаам."}]'::jsonb),
('27d5e63a-a39f-4539-b84a-a5eece442632'::uuid, '[{"hanzi":"我想多了解中国文化。","pinyin":"Wǒ xiǎng duō liǎojiě Zhōngguó wénhuà.","tg":"Ман мехоҳам дар бораи фарҳанги Чин бештар маълумот гирам."}]'::jsonb),
('7ca70876-0b9f-478c-a8de-7a8222bb21bd'::uuid, '[{"hanzi":"参加考试的人必须年满十八岁以上。","pinyin":"Cānjiā kǎoshì de rén bìxū niánmǎn shíbā suì yǐshàng.","tg":"Иштирокчиёни имтиҳон бояд ҳадди ақал ҳаждаҳсола бошанд."}]'::jsonb),
('b24af2eb-4269-4fc4-a1f4-334bc12a4722'::uuid, '[{"hanzi":"请阅读以下内容。","pinyin":"Qǐng yuèdú yǐxià nèiróng.","tg":"Лутфан, матни зеринро хонед."}]'::jsonb),
('1e8817b4-5e9b-49ac-84d1-ac4bb61bbabf'::uuid, '[{"hanzi":"我以为今天是星期五。","pinyin":"Wǒ yǐwéi jīntiān shì Xīngqīwǔ.","tg":"Ман гумон кардам, ки имрӯз ҷумъа аст."}]'::jsonb),
('1f73302f-3efb-4956-9d7a-41451bc819ff'::uuid, '[{"hanzi":"我以前住在北京。","pinyin":"Wǒ yǐqián zhù zài Běijīng.","tg":"Ман пештар дар Пекин зиндагӣ мекардам."}]'::jsonb),
('e1d72cbc-4259-4a54-8be0-56999187a355'::uuid, '[{"hanzi":"下课以后我们去图书馆。","pinyin":"Xiàkè yǐhòu wǒmen qù túshūguǎn.","tg":"Баъд аз дарс мо ба китобхона меравем."}]'::jsonb),
('d4c2bc0f-0e5a-4772-9c58-669c7ad9a314'::uuid, '[{"hanzi":"除了汉语以外，他还学习英语。","pinyin":"Chúle Hànyǔ yǐwài, tā hái xuéxí Yīngyǔ.","tg":"Ғайр аз забони чинӣ, ӯ забони англисиро ҳам меомӯзад."}]'::jsonb),
('f24c328b-c3ad-4208-afc1-a49141cb44be'::uuid, '[{"hanzi":"我下个月要休假一周。","pinyin":"Wǒ xià ge yuè yào xiūjià yì zhōu.","tg":"Моҳи оянда ман як ҳафта рухсатӣ мегирам."}]'::jsonb),
('2e1bbd49-07f0-4cc4-b959-9080ab5cb28d'::uuid, '[{"hanzi":"我会用中文写邮件。","pinyin":"Wǒ huì yòng Zhōngwén xiě yóujiàn.","tg":"Ман бо забони чинӣ паёми электронӣ навишта метавонам."}]'::jsonb),
('6b87ffe1-cd08-491d-a848-a8b05674aad5'::uuid, '[{"hanzi":"下午三点我们有一个会议。","pinyin":"Xiàwǔ sān diǎn wǒmen yǒu yí ge huìyì.","tg":"Соати сеи нисфирӯзӣ мо маҷлис дорем."}]'::jsonb),
('facb68ba-df43-4cfc-9bcd-7ba58b025663'::uuid, '[{"hanzi":"外面下雨了，别忘了带伞。","pinyin":"Wàimian xià yǔ le, bié wàng le dài sǎn.","tg":"Дар берун борон меборад, гирифтани чатрро фаромӯш накун."}]'::jsonb),
('662f3746-03c1-4297-aa81-3eeb636b4bd1'::uuid, '[{"hanzi":"他生病了，需要住院几天。","pinyin":"Tā shēngbìng le, xūyào zhùyuàn jǐ tiān.","tg":"Ӯ бемор шудааст ва бояд чанд рӯз дар беморхона бистарӣ шавад."}]'::jsonb),
('64e2e31f-c281-4e9b-ab89-395c34e3dbd9'::uuid, '[{"hanzi":"我们学校每周有两节体育课。","pinyin":"Wǒmen xuéxiào měi zhōu yǒu liǎng jié tǐyù kè.","tg":"Дар мактаби мо ҳар ҳафта ду соати дарси тарбияи ҷисмонӣ ҳаст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
