-- HSK 2 dictionary example sentences, batch 06
with data(id,examples) as (values
('a3c2e127-b7b5-4b02-bd4c-46e8e20dc221'::uuid, '[{"hanzi":"请给我一条鱼。","pinyin":"Qǐng gěi wǒ yì tiáo yú.","tg":"Лутфан, ба ман як моҳӣ диҳед."}]'::jsonb),
('3ce7c2f7-ddbb-4a00-b2af-7170869d13e6'::uuid, '[{"hanzi":"我家住在五楼。","pinyin":"Wǒ jiā zhù zài wǔ lóu.","tg":"Оилаи ман дар ошёнаи панҷум зиндагӣ мекунад."}]'::jsonb),
('b32e856e-cdb3-42e8-b08a-d2f779546db6'::uuid, '[{"hanzi":"我去过北京三次。","pinyin":"Wǒ qù guo Běijīng sān cì.","tg":"Ман се маротиба ба Пекин рафтаам."}]'::jsonb),
('b9758c48-f71a-4a83-9299-3335adf8ce6d'::uuid, '[{"hanzi":"现在正下雨。","pinyin":"Xiànzài zhèng xiàyǔ.","tg":"Ҳоло борон борида истодааст."}]'::jsonb),
('c94c0acc-7d68-4ec0-8945-98d95d78fa86'::uuid, '[{"hanzi":"我每天早上喝牛奶。","pinyin":"Wǒ měitiān zǎoshang hē niúnǎi.","tg":"Ман ҳар саҳар шир менӯшам."}]'::jsonb),
('284e2c3c-b276-4865-955c-6821f8f0b54b'::uuid, '[{"hanzi":"我比哥哥高一点儿。","pinyin":"Wǒ bǐ gēge gāo yìdiǎnr.","tg":"Ман аз бародари калониам каме қадбаландтарам."}]'::jsonb),
('acbbe58d-0d5f-4809-a183-5480b99184f8'::uuid, '[{"hanzi":"这个电影没意思。","pinyin":"Zhège diànyǐng méi yìsi.","tg":"Ин филм дилгиркунанда аст."}]'::jsonb),
('66dc879c-aae6-42e0-82db-2451130e023e'::uuid, '[{"hanzi":"我每天晚上洗澡。","pinyin":"Wǒ měitiān wǎnshang xǐzǎo.","tg":"Ман ҳар бегоҳ оббозӣ мекунам."}]'::jsonb),
('008b1f95-c66c-48a6-bc84-add77d4dc006'::uuid, '[{"hanzi":"请问，洗手间在哪里？","pinyin":"Qǐngwèn, xǐshǒujiān zài nǎlǐ?","tg":"Мебахшед, ҳоҷатхона дар куҷост?"}]'::jsonb),
('2050dbe5-982d-480e-b1e6-26daa0049349'::uuid, '[{"hanzi":"孩子们在河里游。","pinyin":"Háizimen zài hé lǐ yóu.","tg":"Кӯдакон дар дарё шино мекунанд."}]'::jsonb),
('bec1d0e9-d9a5-4acd-abab-46d780c3c594'::uuid, '[{"hanzi":"我喜欢游泳。","pinyin":"Wǒ xǐhuan yóuyǒng.","tg":"Ман шиновариро дӯст медорам."}]'::jsonb),
('bb74b78b-ae79-4526-bd7b-9d7e3f543873'::uuid, '[{"hanzi":"现在是七点。","pinyin":"Xiànzài shì qī diǎn.","tg":"Ҳоло соат ҳафт аст."}]'::jsonb),
('930451a7-a73a-400b-9057-d804b8fa93c3'::uuid, '[{"hanzi":"我的爱好是看书。","pinyin":"Wǒ de àihào shì kàn shū.","tg":"Шавқи ман китобхонӣ аст."}]'::jsonb),
('b03a00a2-3aef-427f-9219-da0f2d584893'::uuid, '[{"hanzi":"我爷爷今年七十岁。","pinyin":"Wǒ yéye jīnnián qīshí suì.","tg":"Бобои ман имсол ҳафтодсола мешавад."}]'::jsonb),
('76ea9c69-43e7-4918-a8bb-e186e489f00b'::uuid, '[{"hanzi":"我们班有二十个学生。","pinyin":"Wǒmen bān yǒu èrshí ge xuésheng.","tg":"Дар синфи мо бист хонанда ҳаст."}]'::jsonb),
('f03159cd-16a1-40f7-943c-e29a79094676'::uuid, '[{"hanzi":"弟弟喜欢踢球。","pinyin":"Dìdi xǐhuan tī qiú.","tg":"Додари хурдиам футбол бозӣ карданро дӯст медорад."}]'::jsonb),
('161ac904-b3be-4b8c-8d55-57bd6e42c74d'::uuid, '[{"hanzi":"今天是我的生日。","pinyin":"Jīntiān shì wǒ de shēngrì.","tg":"Имрӯз рӯзи таваллуди ман аст."}]'::jsonb),
('def3fddf-60c1-4ef5-a75e-fc41f1561cc2'::uuid, '[{"hanzi":"那个男孩儿是我同学。","pinyin":"Nàge nánháir shì wǒ tóngxué.","tg":"Он писарбача ҳамсинфи ман аст."}]'::jsonb),
('186dd04e-46d3-4ec7-b759-8984feee653d'::uuid, '[{"hanzi":"妹妹喜欢画画儿。","pinyin":"Mèimei xǐhuan huà huàr.","tg":"Хоҳари хурдиам расм кашиданро дӯст медорад."}]'::jsonb),
('faea8ad2-e0e0-44e0-97dd-8da066af2e1c'::uuid, '[{"hanzi":"我的头很疼。","pinyin":"Wǒ de tóu hěn téng.","tg":"Сарам сахт дард мекунад."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
