-- HSK 1 dictionary example sentences, batch 04
with data(id, examples) as (values
('632df9c0-6335-4dc8-8a53-22e472fa2c60'::uuid, '[{"hanzi":"六个学生在教室里。","pinyin":"Liù ge xuésheng zài jiàoshì lǐ.","tg":"Дар синф шаш хонанда ҳаст."}]'::jsonb),
('ba846c2d-e0ab-440b-aadf-ebd46f33f057'::uuid, '[{"hanzi":"请再说一次。","pinyin":"Qǐng zài shuō yí cì.","tg":"Лутфан, боз як бор гӯед."}]'::jsonb),
('6e4114f9-b47e-438a-bedd-3bff334d1440'::uuid, '[{"hanzi":"老师，再见！","pinyin":"Lǎoshī, zàijiàn!","tg":"Устод, хайр!"}]'::jsonb),
('8ee5a835-785f-48a9-ad75-387327b7b7da'::uuid, '[{"hanzi":"我写汉字。","pinyin":"Wǒ xiě Hànzì.","tg":"Ман иероглифҳои чиниро менависам."}]'::jsonb),
('f96651ad-5995-4be1-b0ee-bd51d45e074a'::uuid, '[{"hanzi":"今天很冷。","pinyin":"Jīntiān hěn lěng.","tg":"Имрӯз ҳаво хеле хунук аст."}]'::jsonb),
('42069e02-424f-44f8-b9ca-ebc29440749a'::uuid, '[{"hanzi":"你家有几个人？","pinyin":"Nǐ jiā yǒu jǐ ge rén?","tg":"Дар оилаи ту чанд нафар ҳастанд?"}]'::jsonb),
('f99f0f6c-adf6-45c9-8499-36c00dd3c186'::uuid, '[{"hanzi":"我坐出租车去学校。","pinyin":"Wǒ zuò chūzūchē qù xuéxiào.","tg":"Ман бо таксӣ ба мактаб меравам."}]'::jsonb),
('f3a9b69e-b3ba-444b-98d9-6b7c0072ef2e'::uuid, '[{"hanzi":"现在八点十分。","pinyin":"Xiànzài bā diǎn shí fēn.","tg":"Ҳоло соати ҳашту даҳ дақиқа аст."}]'::jsonb),
('babe5883-51d1-432b-a655-31900acf879a'::uuid, '[{"hanzi":"我等你五分钟。","pinyin":"Wǒ děng nǐ wǔ fēnzhōng.","tg":"Ман туро панҷ дақиқа интизор мешавам."}]'::jsonb),
('8b14bf78-2f9b-45f7-973d-fc427d0892d4'::uuid, '[{"hanzi":"我下午三点到家。","pinyin":"Wǒ xiàwǔ sān diǎn dào jiā.","tg":"Ман соати сеи рӯз ба хона мерасам."}]'::jsonb),
('90e99714-7929-45b5-b6b2-9f6cd735a2b1'::uuid, '[{"hanzi":"学校前面有一个商店。","pinyin":"Xuéxiào qiánmiàn yǒu yí ge shāngdiàn.","tg":"Дар пеши мактаб як мағоза ҳаст."}]'::jsonb),
('d131f9fd-3cff-4a5a-a419-5c3eadc5b41d'::uuid, '[{"hanzi":"我早上吃两个包子。","pinyin":"Wǒ zǎoshang chī liǎng ge bāozi.","tg":"Ман саҳар ду манту мехӯрам."}]'::jsonb),
('bcd88e28-8329-4b95-b0a6-efa86e3c517f'::uuid, '[{"hanzi":"我爸爸是医生。","pinyin":"Wǒ bàba shì yīshēng.","tg":"Падари ман духтур аст."}]'::jsonb),
('cabc6c58-6661-431a-bfe3-3b950889a600'::uuid, '[{"hanzi":"医院在学校旁边。","pinyin":"Yīyuàn zài xuéxiào pángbiān.","tg":"Беморхона дар паҳлуи мактаб аст."}]'::jsonb),
('9cc5409e-8c20-4576-ab8f-b7432639e65d'::uuid, '[{"hanzi":"我有十本书。","pinyin":"Wǒ yǒu shí běn shū.","tg":"Ман даҳ китоб дорам."}]'::jsonb),
('79f63725-9726-417d-a620-abb714f9e1f6'::uuid, '[{"hanzi":"这个手机一千元。","pinyin":"Zhège shǒujī yì qiān yuán.","tg":"Ин телефони мобилӣ ҳазор юан аст."}]'::jsonb),
('2104bd90-79ea-43af-8e2e-1842a35e0dc7'::uuid, '[{"hanzi":"我们一起吃午饭。","pinyin":"Wǒmen yìqǐ chī wǔfàn.","tg":"Мо якҷоя хӯроки нисфирӯзӣ мехӯрем."}]'::jsonb),
('8056850c-7f3a-4480-b679-e8c9a73ece43'::uuid, '[{"hanzi":"现在七点半。","pinyin":"Xiànzài qī diǎn bàn.","tg":"Ҳоло соати ҳафту ним аст."}]'::jsonb),
('3588fb96-e5c5-4d3c-9fa9-4238c580c009'::uuid, '[{"hanzi":"这家商店卖水果。","pinyin":"Zhè jiā shāngdiàn mài shuǐguǒ.","tg":"Ин мағоза мева мефурӯшад."}]'::jsonb),
('c5f0e29b-2bdd-43c9-aff6-2bd8d6f1c729'::uuid, '[{"hanzi":"我明天去学校。","pinyin":"Wǒ míngtiān qù xuéxiào.","tg":"Ман пагоҳ ба мактаб меравам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
