-- HSK 3 dictionary example sentences, batch 10
with data(id,examples) as (values
('9175399b-2f05-41b0-8498-40a17494db4b'::uuid, '[{"hanzi":"我有两个姐妹，她们都喜欢看书。","pinyin":"Wǒ yǒu liǎng ge jiěmèi, tāmen dōu xǐhuan kàn shū.","tg":"Ман ду хоҳар дорам, ҳар ду китоб хонданро дӯст медоранд."}]'::jsonb),
('7b323b49-7e1c-44ef-9210-691db739bcbb'::uuid, '[{"hanzi":"这个孩子已经会写自己的名字了。","pinyin":"Zhège háizi yǐjīng huì xiě zìjǐ de míngzi le.","tg":"Ин кӯдак аллакай навиштани номи худро медонад."}]'::jsonb),
('fce0bc2a-475d-4525-85a8-425d39d78a8a'::uuid, '[{"hanzi":"我用字典查这个汉字的意思。","pinyin":"Wǒ yòng zìdiǎn chá zhège Hànzì de yìsi.","tg":"Ман бо луғат маънои ин иероглифро меҷӯям."}]'::jsonb),
('621fd8a8-f4f9-4338-b0c5-de4498ae716b'::uuid, '[{"hanzi":"一年有四季。","pinyin":"Yì nián yǒu sì jì.","tg":"Як сол чор фасл дорад."}]'::jsonb),
('50438e60-840d-4798-b499-7876e5bd8624'::uuid, '[{"hanzi":"我最喜欢春天这个季节。","pinyin":"Wǒ zuì xǐhuan chūntiān zhège jìjié.","tg":"Ман фасли баҳорро аз ҳама бештар дӯст медорам."}]'::jsonb),
('91035ef4-50de-48c9-ad99-f285fa2134bb'::uuid, '[{"hanzi":"这个学期我们要学习很多新词。","pinyin":"Zhège xuéqī wǒmen yào xuéxí hěn duō xīn cí.","tg":"Дар ин нимсолаи таҳсил мо калимаҳои нави бисёр меомӯзем."}]'::jsonb),
('de6b68c9-5a37-4492-a5ab-cc8586fc7ea6'::uuid, '[{"hanzi":"过马路的时候要注意安全。","pinyin":"Guò mǎlù de shíhou yào zhùyì ānquán.","tg":"Ҳангоми аз роҳ гузаштан ба бехатарӣ диққат додан лозим аст."}]'::jsonb),
('7a6bfaaa-ff09-4fa0-856a-5646339b9598'::uuid, '[{"hanzi":"请安静，老师要开始上课了。","pinyin":"Qǐng ānjìng, lǎoshī yào kāishǐ shàngkè le.","tg":"Лутфан, ором бошед, омӯзгор дарсро оғоз мекунад."}]'::jsonb),
('3ce638f6-5415-46a1-b76d-8354aaf38456'::uuid, '[{"hanzi":"我今天完成了所有作业。","pinyin":"Wǒ jīntiān wánchéng le suǒyǒu zuòyè.","tg":"Ман имрӯз ҳамаи вазифаҳои хонагиро анҷом додам."}]'::jsonb),
('3535163e-8242-423f-9184-713f18fed67b'::uuid, '[{"hanzi":"客人已经到了，请开门。","pinyin":"Kèrén yǐjīng dào le, qǐng kāimén.","tg":"Меҳмон аллакай омад, лутфан дарро кушоед."}]'::jsonb),
('0ea2149d-ed0b-4ba2-b33d-bb43cc966567'::uuid, '[{"hanzi":"这间室里有两张桌子。","pinyin":"Zhè jiān shì lǐ yǒu liǎng zhāng zhuōzi.","tg":"Дар ин ҳуҷра ду миз ҳаст."}]'::jsonb),
('742cce06-715d-4f37-903e-d7605521dd1c'::uuid, '[{"hanzi":"小孩子一个人在家会害怕。","pinyin":"Xiǎo háizi yí ge rén zài jiā huì hàipà.","tg":"Кӯдаки хурдсол ҳангоми танҳо дар хона будан метарсад."}]'::jsonb),
('9be3c028-f6da-43b6-8201-614f62d9424a'::uuid, '[{"hanzi":"这道题不难，很容易。","pinyin":"Zhè dào tí bù nán, hěn róngyì.","tg":"Ин савол душвор нест, хеле осон аст."}]'::jsonb),
('5411cfdc-bf04-44c0-a7d7-fb68280a6144'::uuid, '[{"hanzi":"我们在宾馆住了三天。","pinyin":"Wǒmen zài bīnguǎn zhù le sān tiān.","tg":"Мо дар меҳмонхона се рӯз зиндагӣ кардем."}]'::jsonb),
('5941f0a7-b05d-4c09-b886-d8d327bd20e9'::uuid, '[{"hanzi":"请两个人一组练习对话。","pinyin":"Qǐng liǎng ge rén yì zǔ liànxí duìhuà.","tg":"Лутфан, дунафарӣ шуда муколамаро машқ кунед."}]'::jsonb),
('afa5b9c9-a0a2-471d-a08e-7395afbe1c5c'::uuid, '[{"hanzi":"我给老师写了一封信。","pinyin":"Wǒ gěi lǎoshī xiě le yì fēng xìn.","tg":"Ман ба омӯзгор як нома навиштам."}]'::jsonb),
('65b37011-9085-467c-b511-86e3579818d1'::uuid, '[{"hanzi":"我家住在一个很安静的小区。","pinyin":"Wǒ jiā zhù zài yí ge hěn ānjìng de xiǎoqū.","tg":"Хонаи мо дар маҳаллаи хеле ором ҷойгир аст."}]'::jsonb),
('8aaed443-e85b-4aaa-a2fb-479ee16faeeb'::uuid, '[{"hanzi":"路上有车，过马路要小心。","pinyin":"Lùshang yǒu chē, guò mǎlù yào xiǎoxīn.","tg":"Дар роҳ мошинҳо ҳастанд, ҳангоми гузаштан эҳтиёт кунед."}]'::jsonb),
('6eedbb47-9d5f-4186-bd57-6a2ab3208c27'::uuid, '[{"hanzi":"你先尝尝这个苹果甜不甜。","pinyin":"Nǐ xiān chángchang zhège píngguǒ tián bu tián.","tg":"Аввал бичаш, ки ин себ ширин аст ё не."}]'::jsonb),
('d24225c2-ee2f-4e6e-9be9-5bb4dd9577eb'::uuid, '[{"hanzi":"我们的教室在三层。","pinyin":"Wǒmen de jiàoshì zài sān céng.","tg":"Синфхонаи мо дар ошёнаи сеюм аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
