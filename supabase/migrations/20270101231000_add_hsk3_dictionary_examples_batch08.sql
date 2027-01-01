-- HSK 3 dictionary example sentences, batch 08
with data(id,examples) as (values
('74efd37c-405c-463b-9cc9-ef20cbb472ef'::uuid, '[{"hanzi":"我们班有二十名学员。","pinyin":"Wǒmen bān yǒu èrshí míng xuéyuán.","tg":"Дар гурӯҳи мо бист нафар омӯзанда ҳаст."}]'::jsonb),
('5d7b2e2c-2201-4e78-ab6f-05c6645e6728'::uuid, '[{"hanzi":"周末我常常和家人一起散步。","pinyin":"Zhōumò wǒ chángcháng hé jiārén yìqǐ sànbù.","tg":"Рӯзҳои истироҳат ман аксар вақт бо аҳли оила сайр мекунам."}]'::jsonb),
('21247299-7dba-477a-9103-f4bdff0bf9ff'::uuid, '[{"hanzi":"咱们一起去吃饭吧。","pinyin":"Zánmen yìqǐ qù chīfàn ba.","tg":"Биёед, якҷоя хӯрок хӯрем."}]'::jsonb),
('b087deff-bca6-45d8-b9f8-fb9c1be55b78'::uuid, '[{"hanzi":"小孩子找不到妈妈，就哭了。","pinyin":"Xiǎo háizi zhǎo bú dào māma, jiù kū le.","tg":"Кӯдак модарашро наёфт ва гиря кард."}]'::jsonb),
('5018ff13-fdd1-4d33-a675-8b52d61fb61e'::uuid, '[{"hanzi":"这家商店不向未成年人出售啤酒。","pinyin":"Zhè jiā shāngdiàn bù xiàng wèichéngnián rén chūshòu píjiǔ.","tg":"Ин мағоза ба ноболиғон пиво намефурӯшад."}]'::jsonb),
('11109774-2101-49d2-b368-4e09d81a0737'::uuid, '[{"hanzi":"孩子们都喜爱这个故事。","pinyin":"Háizimen dōu xǐ’ài zhège gùshi.","tg":"Ҳамаи кӯдакон ин ҳикояро дӯст медоранд."}]'::jsonb),
('e00771f0-8e0f-4bbe-b01c-892b8aed263b'::uuid, '[{"hanzi":"吃饭以前要洗手，吃完以后要擦嘴。","pinyin":"Chīfàn yǐqián yào xǐ shǒu, chī wán yǐhòu yào cā zuǐ.","tg":"Пеш аз хӯрок дастҳоро шустан ва баъди хӯрок даҳонро пок кардан лозим аст."}]'::jsonb),
('98a37e4a-1d9f-4432-9323-e2de9be394a4'::uuid, '[{"hanzi":"这个地方四季都很美。","pinyin":"Zhège dìfang sìjì dōu hěn měi.","tg":"Ин макон дар ҳар чор фасли сол зебост."}]'::jsonb),
('5e3f91d1-543d-4844-bea9-0c66c3bfe05c'::uuid, '[{"hanzi":"请回答老师的问题。","pinyin":"Qǐng huídá lǎoshī de wèntí.","tg":"Лутфан ба саволи омӯзгор ҷавоб диҳед."}]'::jsonb),
('455050a2-e8a9-4f1b-8f5c-d451ed0f4c2f'::uuid, '[{"hanzi":"孩子们在花园里玩。","pinyin":"Háizimen zài huāyuán lǐ wán.","tg":"Кӯдакон дар боғ бозӣ мекунанд."}]'::jsonb),
('787cda60-357f-48fb-9ad0-3269db74589e'::uuid, '[{"hanzi":"中国是一个历史悠久的国家。","pinyin":"Zhōngguó shì yí ge lìshǐ yōujiǔ de guójiā.","tg":"Чин кишварест, ки таърихи тӯлонӣ дорад."}]'::jsonb),
('bd65f32a-03ae-488c-b904-3ca76287bbff'::uuid, '[{"hanzi":"我每个星期去两次图书馆。","pinyin":"Wǒ měi ge xīngqī qù liǎng cì túshūguǎn.","tg":"Ман ҳар ҳафта ду маротиба ба китобхона меравам."}]'::jsonb),
('5b56e739-8a23-43b2-9e74-69969dc6419e'::uuid, '[{"hanzi":"孩子们坐在地上看书。","pinyin":"Háizimen zuò zài dìshang kàn shū.","tg":"Кӯдакон дар рӯйи замин нишаста китоб мехонанд."}]'::jsonb),
('91c4b7c0-3a63-4dc3-b90a-a800874a0791'::uuid, '[{"hanzi":"请在地图上找出这个城市。","pinyin":"Qǐng zài dìtú shàng zhǎochū zhège chéngshì.","tg":"Лутфан ин шаҳрро дар харита пайдо кунед."}]'::jsonb),
('e1ad80c0-0950-4a2c-82dc-8a7ef2691a15'::uuid, '[{"hanzi":"这是一个安静的地方。","pinyin":"Zhè shì yí ge ānjìng de dìfang.","tg":"Ин макони ором аст."}]'::jsonb),
('1d781a6a-0bba-476d-9fbc-e9afdb8b9d5f'::uuid, '[{"hanzi":"我们还没有决定见面的地点。","pinyin":"Wǒmen hái méiyǒu juédìng jiànmiàn de dìdiǎn.","tg":"Мо ҳанӯз макони вохӯриро муайян накардаем."}]'::jsonb),
('ee3f6272-6bbe-4886-8331-8bfba4085300'::uuid, '[{"hanzi":"只要坚持练习，你的汉语就会越来越好。","pinyin":"Zhǐyào jiānchí liànxí, nǐ de Hànyǔ jiù huì yuèláiyuè hǎo.","tg":"Агар машқро идома диҳӣ, забони чиниат рӯз то рӯз беҳтар мешавад."}]'::jsonb),
('03f4e059-4a01-47ac-a6af-41f38d533779'::uuid, '[{"hanzi":"这座城市有很多公园。","pinyin":"Zhè zuò chéngshì yǒu hěn duō gōngyuán.","tg":"Дар ин шаҳр боғҳои зиёд ҳастанд."}]'::jsonb),
('16a798d3-942f-4511-9b0f-c71ffbdfd133'::uuid, '[{"hanzi":"门外传来一声猫叫。","pinyin":"Mén wài chuánlái yì shēng māo jiào.","tg":"Аз беруни дар садои як гурба шунида шуд."}]'::jsonb),
('6e5542bd-3a0d-4ca6-bbb0-0fbfb7725894'::uuid, '[{"hanzi":"请把电视的声音调小一点儿。","pinyin":"Qǐng bǎ diànshì de shēngyīn tiáo xiǎo yìdiǎnr.","tg":"Лутфан садои телевизорро каме паст кунед."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
