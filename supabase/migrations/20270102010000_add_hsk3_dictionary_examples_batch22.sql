-- HSK 3 dictionary example sentences, batch 22
with data(id,examples) as (values
('94e27ab5-c92a-414e-b110-44b984f50f2d'::uuid, '[{"hanzi":"晚上睡觉时，我喜欢盖这条被子。","pinyin":"Wǎnshang shuìjiào shí, wǒ xǐhuan gài zhè tiáo bèizi.","tg":"Шаб ҳангоми хоб ман ин кӯрпаро рӯйи худ мекашам."}]'::jsonb),
('649b5b8f-cace-4f3c-8657-2cc96029c40a'::uuid, '[{"hanzi":"姐姐买了一条蓝色的裙子。","pinyin":"Jiějie mǎi le yì tiáo lánsè de qúnzi.","tg":"Хоҳари калониам як домани кабуд харид."}]'::jsonb),
('de479ffd-9331-422b-b5d9-387942eb90a8'::uuid, '[{"hanzi":"太阳从西边落下。","pinyin":"Tàiyáng cóng xībiān luò xià.","tg":"Офтоб аз тарафи ғарб ғуруб мекунад."}]'::jsonb),
('932e1ef9-4ef2-4d2a-a3c3-e719177c3c7b'::uuid, '[{"hanzi":"这个城市的西北有一座山。","pinyin":"Zhège chéngshì de xīběi yǒu yí zuò shān.","tg":"Дар шимолу ғарби ин шаҳр як кӯҳ ҳаст."}]'::jsonb),
('6dc953ad-83a6-4882-b980-63253dd89fa4'::uuid, '[{"hanzi":"学校的西南边有一个公园。","pinyin":"Xuéxiào de xīnánbiān yǒu yí ge gōngyuán.","tg":"Дар ҷанубу ғарби мактаб як боғ ҳаст."}]'::jsonb),
('6a71967d-ba02-4a73-9d9e-02c8c07b9ed4'::uuid, '[{"hanzi":"他对西方文化很感兴趣。","pinyin":"Tā duì Xīfāng wénhuà hěn gǎn xìngqù.","tg":"Ӯ ба фарҳанги Ғарб шавқи зиёд дорад."}]'::jsonb),
('34c41a0c-03ce-4c49-90ea-8bc39cfb8547'::uuid, '[{"hanzi":"夏天吃西瓜很舒服。","pinyin":"Xiàtiān chī xīguā hěn shūfu.","tg":"Тобистон хӯрдани тарбуз хеле форам аст."}]'::jsonb),
('4d348399-aa76-4cbf-aac3-606d865e9fba'::uuid, '[{"hanzi":"老师要求我们准时到教室。","pinyin":"Lǎoshī yāoqiú wǒmen zhǔnshí dào jiàoshì.","tg":"Омӯзгор аз мо талаб мекунад, ки сари вақт ба синфхона биёем."}]'::jsonb),
('531b326c-b098-45c3-af48-90030ecdf062'::uuid, '[{"hanzi":"我们约好星期六在车站见面。","pinyin":"Wǒmen yuē hǎo xīngqīliù zài chēzhàn jiànmiàn.","tg":"Мо қарор кардем, ки рӯзи шанбе дар истгоҳ вохӯрем."}]'::jsonb),
('6e2b0e6b-79e4-41fc-970d-bdfc6a94e57c'::uuid, '[{"hanzi":"桌子的这个角有点儿尖。","pinyin":"Zhuōzi de zhège jiǎo yǒudiǎnr jiān.","tg":"Ин гӯшаи миз каме тез аст."}]'::jsonb),
('74e135e7-f5b0-4951-8679-53aac5c57155'::uuid, '[{"hanzi":"我们一起想办法解决这个问题。","pinyin":"Wǒmen yìqǐ xiǎng bànfǎ jiějué zhège wèntí.","tg":"Биёед якҷоя роҳи ҳалли ин масъаларо ёбем."}]'::jsonb),
('38128f9c-c688-4514-aace-ad7d85f54cfc'::uuid, '[{"hanzi":"我认为每天阅读很重要。","pinyin":"Wǒ rènwéi měitiān yuèdú hěn zhòngyào.","tg":"Ман чунин мешуморам, ки ҳар рӯз хондан муҳим аст."}]'::jsonb),
('7fdc11e0-a68f-432a-8fd6-2ed31ecbbd6b'::uuid, '[{"hanzi":"这个汉字我认得，但是不会写。","pinyin":"Zhège Hànzì wǒ rènde, dànshì bú huì xiě.","tg":"Ман ин иероглифро мешиносам, аммо навишта наметавонам."}]'::jsonb),
('a97cba36-e9c3-43e4-8b83-c6834295cf3c'::uuid, '[{"hanzi":"她认真地准备每一次考试。","pinyin":"Tā rènzhēn de zhǔnbèi měi yí cì kǎoshì.","tg":"Ӯ ба ҳар як имтиҳон бо ҷиддият омодагӣ мебинад."}]'::jsonb),
('0c4112c9-1fb4-45dc-a0f5-dfd3be70335a'::uuid, '[{"hanzi":"请记住这个电话号码。","pinyin":"Qǐng jìzhù zhège diànhuà hàomǎ.","tg":"Лутфан, ин рақами телефонро дар хотир нигоҳ доред."}]'::jsonb),
('3d6305a5-08df-432c-b050-bff87238a928'::uuid, '[{"hanzi":"老师正在讲一个有趣的故事。","pinyin":"Lǎoshī zhèngzài jiǎng yí ge yǒuqù de gùshi.","tg":"Омӯзгор ҳоло як ҳикояи ҷолиб нақл мекунад."}]'::jsonb),
('e8fed74a-8d5d-46f2-b510-bf489d8070b4'::uuid, '[{"hanzi":"遇到生词时，我会查词典。","pinyin":"Yùdào shēngcí shí, wǒ huì chá cídiǎn.","tg":"Ҳангоми дучор шудан ба калимаи нав ман аз луғат истифода мебарам."}]'::jsonb),
('02b850de-be98-419f-bfd0-fd7479b53dce'::uuid, '[{"hanzi":"这道题很难，我想再试一次。","pinyin":"Zhè dào tí hěn nán, wǒ xiǎng zài shì yí cì.","tg":"Ин савол душвор аст, мехоҳам бори дигар кӯшиш кунам."}]'::jsonb),
('fccfb368-a2a2-4643-94ee-42c92d544112'::uuid, '[{"hanzi":"现在该我们回答问题了。","pinyin":"Xiànzài gāi wǒmen huídá wèntí le.","tg":"Акнун навбати мо расид, ки ба савол ҷавоб диҳем."}]'::jsonb),
('dfe3b3e2-a4c4-4164-8f53-60a802a19754'::uuid, '[{"hanzi":"学习一门新语言需要时间。","pinyin":"Xuéxí yì mén xīn yǔyán xūyào shíjiān.","tg":"Омӯхтани забони нав вақт талаб мекунад."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
