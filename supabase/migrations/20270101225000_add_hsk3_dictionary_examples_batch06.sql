-- HSK 3 dictionary example sentences, batch 06
with data(id,examples) as (values
('164fb145-8bd6-493e-99a9-5a9fc3283d39'::uuid, '[{"hanzi":"中国南方的夏天比较热。","pinyin":"Zhōngguó nánfāng de xiàtiān bǐjiào rè.","tg":"Тобистони минтақаи ҷанубии Чин нисбатан гарм аст."}]'::jsonb),
('5e612acb-aea7-4edb-9c45-b1e363587a39'::uuid, '[{"hanzi":"我的银行卡忘在家里了。","pinyin":"Wǒ de yínhángkǎ wàng zài jiālǐ le.","tg":"Ман корти бонкиамро дар хона фаромӯш кардам."}]'::jsonb),
('07e19e3b-0632-41d5-bdf8-023a92f112d7'::uuid, '[{"hanzi":"请问，卫生间在哪儿？","pinyin":"Qǐngwèn, wèishēngjiān zài nǎr?","tg":"Мебахшед, ҳоҷатхона дар куҷост?"}]'::jsonb),
('39806a81-c5bb-4d0f-8c7a-6f8839a58e67'::uuid, '[{"hanzi":"我对中国历史很感兴趣。","pinyin":"Wǒ duì Zhōngguó lìshǐ hěn gǎn xìngqù.","tg":"Ман ба таърихи Чин шавқи зиёд дорам."}]'::jsonb),
('a1024b31-9c62-4b30-ac34-21fa355e3d44'::uuid, '[{"hanzi":"明天我要参加汉语考试。","pinyin":"Míngtiān wǒ yào cānjiā Hànyǔ kǎoshì.","tg":"Пагоҳ ман дар имтиҳони забони чинӣ иштирок мекунам."}]'::jsonb),
('a1827c01-7825-45e4-96b9-cf5eccd94b4d'::uuid, '[{"hanzi":"他昨天来了，今天又来了。","pinyin":"Tā zuótiān lái le, jīntiān yòu lái le.","tg":"Ӯ дирӯз омад, имрӯз боз омад."}]'::jsonb),
('3de3b67f-0986-477f-95db-d73262b164d1'::uuid, '[{"hanzi":"我买了一双新鞋。","pinyin":"Wǒ mǎi le yì shuāng xīn xié.","tg":"Ман як ҷуфт пойафзоли нав харидам."}]'::jsonb),
('7927af1b-248b-4292-b013-35aaecaa1784'::uuid, '[{"hanzi":"我晚上给你发消息。","pinyin":"Wǒ wǎnshang gěi nǐ fā xiāoxi.","tg":"Ман бегоҳ ба ту паём мефиристам."}]'::jsonb),
('404f08b3-e6f3-4cde-8fe6-6d7a5626b614'::uuid, '[{"hanzi":"这个城市发展得很快。","pinyin":"Zhège chéngshì fāzhǎn de hěn kuài.","tg":"Ин шаҳр хеле босуръат рушд мекунад."}]'::jsonb),
('1680dd75-f624-4068-a8d9-4590f07c04d4'::uuid, '[{"hanzi":"他发烧了，今天不能上课。","pinyin":"Tā fāshāo le, jīntiān bù néng shàngkè.","tg":"Ӯ таб кардааст, имрӯз ба дарс рафта наметавонад."}]'::jsonb),
('4b78d8e0-678c-4847-9efc-09f87f941503'::uuid, '[{"hanzi":"我发现这道题很有意思。","pinyin":"Wǒ fāxiàn zhè dào tí hěn yǒu yìsi.","tg":"Ман пай бурдам, ки ин масъала хеле ҷолиб аст."}]'::jsonb),
('8f21731a-acfb-4a53-a6a9-f9b4b7acecd9'::uuid, '[{"hanzi":"昨天晚上发生了一件有趣的事。","pinyin":"Zuótiān wǎnshang fāshēng le yí jiàn yǒuqù de shì.","tg":"Дишаб як воқеаи ҷолиб рӯй дод."}]'::jsonb),
('b85e10d1-2ac7-4c4b-9be1-0aae1af696b0'::uuid, '[{"hanzi":"我叔叔在医院工作。","pinyin":"Wǒ shūshu zài yīyuàn gōngzuò.","tg":"Амаки ман дар беморхона кор мекунад."}]'::jsonb),
('825fd0a0-3fdc-4a63-b15b-bbc34f0dc760'::uuid, '[{"hanzi":"他受大家欢迎。","pinyin":"Tā shòu dàjiā huānyíng.","tg":"Ӯ дар байни ҳама маҳбуб аст."}]'::jsonb),
('f5569b9a-a78a-41ba-bcb1-d46b3663b259'::uuid, '[{"hanzi":"她受到了老师的表扬。","pinyin":"Tā shòudào le lǎoshī de biǎoyáng.","tg":"Ӯ аз ҷониби омӯзгор таъриф гирифт."}]'::jsonb),
('ba9b4de9-0be7-43d1-9054-31964ddc6710'::uuid, '[{"hanzi":"天气变冷了，多穿一点儿。","pinyin":"Tiānqì biàn lěng le, duō chuān yìdiǎnr.","tg":"Ҳаво сард шуд, каме либоси гармтар пӯш."}]'::jsonb),
('9762227d-693a-4ba7-8feb-8ce7281e259a'::uuid, '[{"hanzi":"这几年家乡有了很大的变化。","pinyin":"Zhè jǐ nián jiāxiāng yǒu le hěn dà de biànhuà.","tg":"Дар ин чанд соли охир дар зодгоҳи мо тағйироти калон ба амал омад."}]'::jsonb),
('7e5f6e25-1aef-4253-b887-dc9174a1cb9b'::uuid, '[{"hanzi":"春天来了，树叶变成绿色了。","pinyin":"Chūntiān lái le, shùyè biànchéng lǜsè le.","tg":"Баҳор омад ва баргҳои дарахтон сабз шуданд."}]'::jsonb),
('18b6b53f-c30d-4935-b9cc-dbc45e486261'::uuid, '[{"hanzi":"请再说一遍这句话。","pinyin":"Qǐng zài shuō yí biàn zhè jù huà.","tg":"Лутфан ин ҷумларо бори дигар бигӯед."}]'::jsonb),
('1e0707e5-1b9c-4381-b3d6-01e4c73fc5e8'::uuid, '[{"hanzi":"请用这个词写一个句子。","pinyin":"Qǐng yòng zhège cí xiě yí ge jùzi.","tg":"Лутфан бо ин калима як ҷумла нависед."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
