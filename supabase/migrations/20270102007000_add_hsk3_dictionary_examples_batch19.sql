-- HSK 3 dictionary example sentences, batch 19
with data(id,examples) as (values
('011af23a-06e3-4510-ba1f-a15ccb3cf2d6'::uuid, '[{"hanzi":"天气热的时候，他常穿短裤。","pinyin":"Tiānqì rè de shíhou, tā cháng chuān duǎnkù.","tg":"Вақте ҳаво гарм аст, ӯ аксар вақт шимчаи кӯтоҳ мепӯшад."}]'::jsonb),
('1593b1e9-05e5-4a33-8f6a-9de502cf7e5b'::uuid, '[{"hanzi":"这张桌子有点儿矮。","pinyin":"Zhè zhāng zhuōzi yǒudiǎnr ǎi.","tg":"Ин миз каме паст аст."}]'::jsonb),
('8886d515-502f-40ca-9b75-1c74fe798200'::uuid, '[{"hanzi":"请给我一瓶矿泉水。","pinyin":"Qǐng gěi wǒ yì píng kuàngquánshuǐ.","tg":"Лутфан, ба ман як шиша оби маъданӣ диҳед."}]'::jsonb),
('cd56e417-c24e-4b37-be20-9cf6b7cafabb'::uuid, '[{"hanzi":"桌子上有两碗米饭。","pinyin":"Zhuōzi shàng yǒu liǎng wǎn mǐfàn.","tg":"Дар рӯйи миз ду коса биринҷ ҳаст."}]'::jsonb),
('8ce3e839-a995-435a-9325-9ec131b126cb'::uuid, '[{"hanzi":"这是我送给你的生日礼物。","pinyin":"Zhè shì wǒ sòng gěi nǐ de shēngrì lǐwù.","tg":"Ин туҳфаи зодрӯзест, ки ба ту медиҳам."}]'::jsonb),
('da3763d0-6cc7-4ff5-96ca-03b591932793'::uuid, '[{"hanzi":"他明天早上离开北京。","pinyin":"Tā míngtiān zǎoshang líkāi Běijīng.","tg":"Ӯ пагоҳ саҳар Пекинро тарк мекунад."}]'::jsonb),
('ae38b897-5170-4cef-b691-7c2ae9e83054'::uuid, '[{"hanzi":"秋天的树叶变成黄色了。","pinyin":"Qiūtiān de shùyè biànchéng huángsè le.","tg":"Дар тирамоҳ баргҳои дарахтон зард мешаванд."}]'::jsonb),
('a2165e5b-c3bf-43d6-a68c-8de529a0e5cf'::uuid, '[{"hanzi":"这种水果在南方很常见。","pinyin":"Zhè zhǒng shuǐguǒ zài nánfāng hěn chángjiàn.","tg":"Ин навъи мева дар ҷануб хеле маъмул аст."}]'::jsonb),
('4407de17-2927-468e-8c2f-2e3fc157055e'::uuid, '[{"hanzi":"夏天我们常常开空调。","pinyin":"Xiàtiān wǒmen chángcháng kāi kōngtiáo.","tg":"Тобистон мо аксар вақт кондитсионерро фаъол мекунем."}]'::jsonb),
('c9d4a04e-198e-48ab-a4e0-999735ee60d8'::uuid, '[{"hanzi":"外面突然下起雨来了。","pinyin":"Wàimiàn tūrán xià qǐ yǔ lái le.","tg":"Дар берун ногаҳон борон боридан гирифт."}]'::jsonb),
('c093d760-5898-4b80-891f-c36f26dac2b6'::uuid, '[{"hanzi":"公共汽车站就在学校旁边。","pinyin":"Gōnggòng qìchē zhàn jiù zài xuéxiào pángbiān.","tg":"Истгоҳи автобус дар паҳлуи мактаб аст."}]'::jsonb),
('26626ca8-3c61-4229-9cb3-d5cce19e8ef7'::uuid, '[{"hanzi":"上课的时候，我认真做笔记。","pinyin":"Shàngkè de shíhou, wǒ rènzhēn zuò bǐjì.","tg":"Ҳангоми дарс ман бодиққат қайдҳо менависам."}]'::jsonb),
('358092dc-c57e-4d9a-bac0-939d6d0cf9c7'::uuid, '[{"hanzi":"我的笔记本放在书包里。","pinyin":"Wǒ de bǐjìběn fàng zài shūbāo lǐ.","tg":"Дафтари ман дар дохили ҷузвдон аст."}]'::jsonb),
('bb0fe9cc-b457-4b15-8de4-aa0678dc75a1'::uuid, '[{"hanzi":"中国人常用筷子吃饭。","pinyin":"Zhōngguó rén cháng yòng kuàizi chīfàn.","tg":"Мардуми Чин одатан бо чӯбчаҳои хӯрокхӯрӣ хӯрок мехӯранд."}]'::jsonb),
('add3f66e-4de7-4b86-8920-c1932cf495b8'::uuid, '[{"hanzi":"这个问题很简单，我会回答。","pinyin":"Zhège wèntí hěn jiǎndān, wǒ huì huídá.","tg":"Ин савол хеле осон аст, ман ҷавоб дода метавонам."}]'::jsonb),
('90ee84fa-03c0-43cb-9c4a-14355f79743e'::uuid, '[{"hanzi":"请把这些书放进箱子里。","pinyin":"Qǐng bǎ zhèxiē shū fàng jìn xiāngzi lǐ.","tg":"Лутфан, ин китобҳоро ба қуттӣ гузоред."}]'::jsonb),
('44493719-2abb-4d4d-a145-1e398b3c9bce'::uuid, '[{"hanzi":"我买了两公斤米。","pinyin":"Wǒ mǎi le liǎng gōngjīn mǐ.","tg":"Ман ду килограмм биринҷ харидам."}]'::jsonb),
('8796fc99-d2ad-41f2-aef4-d2fe068aa297'::uuid, '[{"hanzi":"这杯茶里没有放糖。","pinyin":"Zhè bēi chá lǐ méiyǒu fàng táng.","tg":"Ба ин пиёла чой шакар наандохтаанд."}]'::jsonb),
('b43ff04a-d53d-4da3-87de-882e16890f88'::uuid, '[{"hanzi":"过马路时要看红绿灯。","pinyin":"Guò mǎlù shí yào kàn hóng-lǜdēng.","tg":"Ҳангоми аз роҳ гузаштан ба чароғак нигоҳ кардан лозим аст."}]'::jsonb),
('fe54df61-fd4d-4afc-8670-f2e51c03437c'::uuid, '[{"hanzi":"请在这张纸上写下你的名字。","pinyin":"Qǐng zài zhè zhāng zhǐ shàng xiě xià nǐ de míngzi.","tg":"Лутфан, номатро дар ин варақ навис."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
