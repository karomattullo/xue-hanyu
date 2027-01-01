-- HSK 3 dictionary example sentences, batch 14
with data(id,examples) as (values
('025562bd-e4e5-4e0c-af1f-35f1328a8873'::uuid, '[{"hanzi":"每天练习可以提高汉语水平。","pinyin":"Měitiān liànxí kěyǐ tígāo Hànyǔ shuǐpíng.","tg":"Ҳар рӯз машқ кардан метавонад сатҳи забони чиниро беҳтар кунад."}]'::jsonb),
('815b8ff7-c800-489c-bb2a-730f7775e60c'::uuid, '[{"hanzi":"请帮我把这张桌子搬到房间里。","pinyin":"Qǐng bāng wǒ bǎ zhè zhāng zhuōzi bān dào fángjiān lǐ.","tg":"Лутфан ба ман кумак кунед, ки ин мизро ба дохили хона барам."}]'::jsonb),
('91d50224-2189-4acb-bcb4-541e785bc035'::uuid, '[{"hanzi":"他们下个月要搬家。","pinyin":"Tāmen xià ge yuè yào bānjiā.","tg":"Онҳо моҳи оянда кӯч мебанданд."}]'::jsonb),
('e0af9dda-4314-42dd-8552-98b89b806e5b'::uuid, '[{"hanzi":"我每天收邮件。","pinyin":"Wǒ měitiān shōu yóujiàn.","tg":"Ман ҳар рӯз мактубҳоро қабул мекунам."}]'::jsonb),
('3bd06e88-852e-4d1c-9fd7-1e1d8d7eb0c0'::uuid, '[{"hanzi":"我昨天收到了朋友的来信。","pinyin":"Wǒ zuótiān shōudào le péngyou de láixìn.","tg":"Ман дирӯз аз дӯстам мактуб гирифтам."}]'::jsonb),
('6a366ffa-f88b-4aff-9617-f86be58744f3'::uuid, '[{"hanzi":"请把手机放在桌子上。","pinyin":"Qǐng bǎ shǒujī fàng zài zhuōzi shàng.","tg":"Лутфан телефонро рӯйи миз гузоред."}]'::jsonb),
('7103d4ca-3a56-4d90-b70e-e9d764373a0e'::uuid, '[{"hanzi":"放假的时候，我喜欢和家人一起旅行。","pinyin":"Fàngjià de shíhou, wǒ xǐhuan hé jiārén yìqǐ lǚxíng.","tg":"Ҳангоми таътил ман бо аҳли оила сафар карданро дӯст медорам."}]'::jsonb),
('af9882ee-af74-45fc-92b3-7d9e9dc5a96e'::uuid, '[{"hanzi":"放学以后，我们一起去图书馆。","pinyin":"Fàngxué yǐhòu, wǒmen yìqǐ qù túshūguǎn.","tg":"Баъди дарс мо якҷоя ба китобхона меравем."}]'::jsonb),
('4dc5c36f-8cbc-44fe-9559-aa8b8ca5a166'::uuid, '[{"hanzi":"请放心，我会认真完成任务。","pinyin":"Qǐng fàngxīn, wǒ huì rènzhēn wánchéng rènwu.","tg":"Хотирҷамъ бошед, ман супоришро бо ҷиддият иҷро мекунам."}]'::jsonb),
('504c8077-fe7c-477b-a1ac-78f25a10707f'::uuid, '[{"hanzi":"老师给我们讲了一个有趣的故事。","pinyin":"Lǎoshī gěi wǒmen jiǎng le yí ge yǒuqù de gùshi.","tg":"Омӯзгор ба мо як ҳикояи ҷолиб нақл кард."}]'::jsonb),
('858f3ee3-d9fd-493c-a366-c40f0c085e04'::uuid, '[{"hanzi":"我每天做数学练习。","pinyin":"Wǒ měitiān zuò shùxué liànxí.","tg":"Ман ҳар рӯз машқҳои математикаро иҷро мекунам."}]'::jsonb),
('7b69f47a-6fc6-4a19-b70d-b1106dde27a1'::uuid, '[{"hanzi":"学习语言也要了解它的文化。","pinyin":"Xuéxí yǔyán yě yào liǎojiě tā de wénhuà.","tg":"Ҳангоми омӯзиши забон фарҳанги онро низ бояд шинохт."}]'::jsonb),
('9a7ac151-bf24-4f28-91c3-e2b6ad514e52'::uuid, '[{"hanzi":"这袋苹果有两斤。","pinyin":"Zhè dài píngguǒ yǒu liǎng jīn.","tg":"Ин халта себ ду цзинь (як килограмм) вазн дорад."}]'::jsonb),
('2b4683fb-8909-4730-9b16-85c472efeb5d'::uuid, '[{"hanzi":"新年快到了，大家都很高兴。","pinyin":"Xīnnián kuài dào le, dàjiā dōu hěn gāoxìng.","tg":"Соли нав наздик аст ва ҳама хурсанданд."}]'::jsonb),
('8f99280f-aa8d-4a64-b67e-cca3f14a9908'::uuid, '[{"hanzi":"爸爸每天早上看新闻。","pinyin":"Bàba měitiān zǎoshang kàn xīnwén.","tg":"Падарам ҳар саҳар хабарҳоро тамошо мекунад."}]'::jsonb),
('5c4f3375-698b-4dbc-84c2-8a7331084cd1'::uuid, '[{"hanzi":"市场里的水果很新鲜。","pinyin":"Shìchǎng lǐ de shuǐguǒ hěn xīnxiān.","tg":"Меваҳои бозор хеле тару тозаанд."}]'::jsonb),
('70527a99-8d0e-4d4e-9caf-e4a004ac1328'::uuid, '[{"hanzi":"网上学习很方便。","pinyin":"Wǎngshàng xuéxí hěn fāngbiàn.","tg":"Омӯзиши онлайн хеле қулай аст."}]'::jsonb),
('bf6b5aa4-5488-461c-8dc2-cf925c9d0385'::uuid, '[{"hanzi":"这家商店卖方便面。","pinyin":"Zhè jiā shāngdiàn mài fāngbiànmiàn.","tg":"Ин мағоза угрои зудтайёр мефурӯшад."}]'::jsonb),
('012e2337-ff76-4377-bf88-893f79f76478'::uuid, '[{"hanzi":"请告诉我去车站的方向。","pinyin":"Qǐng gàosu wǒ qù chēzhàn de fāngxiàng.","tg":"Лутфан самти рафтан ба истгоҳро ба ман гӯед."}]'::jsonb),
('cf827922-cfe7-4b25-90ce-496633d6c0c9'::uuid, '[{"hanzi":"这个方法很简单，也很有效。","pinyin":"Zhège fāngfǎ hěn jiǎndān, yě hěn yǒuxiào.","tg":"Ин усул хеле содда ва ҳамчунин самаранок аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
