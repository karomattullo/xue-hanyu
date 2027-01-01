-- HSK 3 dictionary example sentences, batch 21
with data(id,examples) as (values
('12a22149-da7a-485f-b815-8ad599f0f9f0'::uuid, '[{"hanzi":"下雨以后，鞋子很脏。","pinyin":"Xiàyǔ yǐhòu, xiézi hěn zāng.","tg":"Пас аз борон пойафзол хеле ифлос мешавад."}]'::jsonb),
('e75a5548-6ff0-4b68-8e8b-c942e7696109'::uuid, '[{"hanzi":"走了一天以后，我的脚有点儿累。","pinyin":"Zǒu le yì tiān yǐhòu, wǒ de jiǎo yǒudiǎnr lèi.","tg":"Пас аз як рӯз роҳ гаштан пойҳоям каме хаста шуданд."}]'::jsonb),
('60babf71-a68a-485a-909c-ff69da1ed324'::uuid, '[{"hanzi":"早上起床以后，我先洗脸。","pinyin":"Zǎoshang qǐchuáng yǐhòu, wǒ xiān xǐ liǎn.","tg":"Саҳар баъди бедор шудан аввал рӯямро мешӯям."}]'::jsonb),
('54c80e07-a0a8-4eaa-be76-f2ea00bff1e6'::uuid, '[{"hanzi":"走路的时候，请注意保护腿。","pinyin":"Zǒulù de shíhou, qǐng zhùyì bǎohù tuǐ.","tg":"Ҳангоми роҳ рафтан, лутфан ба нигоҳубини пойҳо аҳамият диҳед."}]'::jsonb),
('547703f0-3d87-4ab9-a018-6fd2cabef160'::uuid, '[{"hanzi":"我每天骑自行车去学校。","pinyin":"Wǒ měitiān qí zìxíngchē qù xuéxiào.","tg":"Ман ҳар рӯз бо велосипед ба мактаб меравам."}]'::jsonb),
('b5ceb0da-07df-48b9-8b89-1d96db29b317'::uuid, '[{"hanzi":"他们坐船去河对岸。","pinyin":"Tāmen zuò chuán qù hé duì''àn.","tg":"Онҳо бо қаиқ ба соҳили дигари дарё мераванд."}]'::jsonb),
('be53ac82-eb32-4620-ad0d-f2399179d178'::uuid, '[{"hanzi":"今天我们有四节汉语课。","pinyin":"Jīntiān wǒmen yǒu sì jié Hànyǔ kè.","tg":"Имрӯз мо чор соат дарси забони чинӣ дорем."}]'::jsonb),
('e2301436-4aa3-4d43-99f9-d275e507ce42'::uuid, '[{"hanzi":"春节是中国最重要的节日之一。","pinyin":"Chūnjié shì Zhōngguó zuì zhòngyào de jiérì zhī yī.","tg":"Иди баҳорӣ яке аз идҳои муҳимтарини Чин аст."}]'::jsonb),
('4668d9b0-88fb-4fea-b87a-915f458b13fc'::uuid, '[{"hanzi":"这个电视节目很有意思。","pinyin":"Zhège diànshì jiémù hěn yǒu yìsi.","tg":"Ин барномаи телевизионӣ хеле ҷолиб аст."}]'::jsonb),
('b571a17c-e0c3-4db1-87d7-3a2379a245c4'::uuid, '[{"hanzi":"我家旁边有一个漂亮的花园。","pinyin":"Wǒ jiā pángbiān yǒu yí ge piàoliang de huāyuán.","tg":"Дар паҳлуи хонаи мо як боғи зебо ҳаст."}]'::jsonb),
('2d8e801e-07a8-4d5d-8392-2480e226a12e'::uuid, '[{"hanzi":"春天来了，草变绿了。","pinyin":"Chūntiān lái le, cǎo biàn lǜ le.","tg":"Баҳор омад ва алаф сабз шуд."}]'::jsonb),
('910c5eb5-8ef8-43d9-b1bc-67213d09d1d7'::uuid, '[{"hanzi":"孩子们在草地上玩耍。","pinyin":"Háizimen zài cǎodì shàng wánshuǎ.","tg":"Кӯдакон дар майсазор бозӣ мекунанд."}]'::jsonb),
('8a611ae3-8e49-482d-8740-28037471ba48'::uuid, '[{"hanzi":"服务员，请给我们看一下菜单。","pinyin":"Fúwùyuán, qǐng gěi wǒmen kàn yíxià càidān.","tg":"Пешхизмат, лутфан менюро ба мо нишон диҳед."}]'::jsonb),
('b1976bdb-1d80-4e41-b518-02427f6e5aa8'::uuid, '[{"hanzi":"今天的天空特别蓝。","pinyin":"Jīntiān de tiānkōng tèbié lán.","tg":"Осмони имрӯз махсусан кабуд аст."}]'::jsonb),
('5dda9aea-8ed0-42af-929b-8f76a5ea3c92'::uuid, '[{"hanzi":"妹妹的生日蛋糕是巧克力味的。","pinyin":"Mèimei de shēngrì dàngāo shì qiǎokèlì wèi de.","tg":"Торти зодрӯзи хоҳари хурдиам маззаи шоколад дорад."}]'::jsonb),
('c8e7114e-072c-4116-b9c4-5c0b6b448596'::uuid, '[{"hanzi":"这个办法很好，明天这样做行吗？","pinyin":"Zhège bànfǎ hěn hǎo, míngtiān zhèyàng zuò xíng ma?","tg":"Ин роҳ хеле хуб аст, пагоҳ ҳамин тавр кунем, мешавад?"}]'::jsonb),
('a1979820-527f-4427-ad5b-11f3126f8349'::uuid, '[{"hanzi":"出发以前，我已经准备好了行李。","pinyin":"Chūfā yǐqián, wǒ yǐjīng zhǔnbèi hǎo le xíngli.","tg":"Пеш аз сафар ман аллакай бағоҷамро омода кардам."}]'::jsonb),
('ef31b153-4e6f-4394-a16f-6d75d6f8ab17'::uuid, '[{"hanzi":"这条街上有很多商店。","pinyin":"Zhè tiáo jiē shàng yǒu hěn duō shāngdiàn.","tg":"Дар ин кӯча мағозаҳои зиёд ҳастанд."}]'::jsonb),
('2b0b427f-986b-4380-9a77-2cf031ed5d91'::uuid, '[{"hanzi":"学生们准备在晚会上表演中文歌曲。","pinyin":"Xuéshengmen zhǔnbèi zài wǎnhuì shàng biǎoyǎn Zhōngwén gēqǔ.","tg":"Хонандагон омодаанд, ки дар чорабинии шомгоҳӣ сурудҳои чиниро иҷро кунанд."}]'::jsonb),
('10a58a61-b43d-4141-8174-f1cc80bd0967'::uuid, '[{"hanzi":"他今天穿了一件白衬衫。","pinyin":"Tā jīntiān chuān le yí jiàn bái chènshān.","tg":"Ӯ имрӯз як куртаи сафед пӯшидааст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
