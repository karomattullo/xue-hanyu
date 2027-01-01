-- HSK 3 dictionary example sentences, batch 13
with data(id,examples) as (values
('aca9bac3-d511-4830-b4f6-f7bdcb537ac1'::uuid, '[{"hanzi":"我感冒了，今天要在家休息。","pinyin":"Wǒ gǎnmào le, jīntiān yào zài jiā xiūxi.","tg":"Ман зуком шудам, имрӯз бояд дар хона истироҳат кунам."}]'::jsonb),
('2101398c-236e-4009-b14f-7e2aa6cf2d8a'::uuid, '[{"hanzi":"听了老师的话，我感到很开心。","pinyin":"Tīng le lǎoshī de huà, wǒ gǎndào hěn kāixīn.","tg":"Пас аз шунидани суханони омӯзгор худро хеле хушҳол ҳис кардам."}]'::jsonb),
('a3e5bf57-3689-458d-84bf-9b2efafd6caf'::uuid, '[{"hanzi":"我愿意和你一起学习汉语。","pinyin":"Wǒ yuànyì hé nǐ yìqǐ xuéxí Hànyǔ.","tg":"Ман мехоҳам бо ту якҷоя забони чиниро омӯзам."}]'::jsonb),
('e5dc17fb-0ec7-4312-b471-adeb0fb603f7'::uuid, '[{"hanzi":"我们要懂得尊重别人。","pinyin":"Wǒmen yào dǒngde zūnzhòng biérén.","tg":"Мо бояд эҳтиром кардани дигаронро донем."}]'::jsonb),
('0ce3059d-ab0a-400c-8536-183d55eb575e'::uuid, '[{"hanzi":"她这次考试的成绩很好。","pinyin":"Tā zhè cì kǎoshì de chéngjì hěn hǎo.","tg":"Натиҷаи имтиҳони ин дафъаи ӯ хеле хуб аст."}]'::jsonb),
('19250e42-9c8c-44c4-9869-cd2deb581d46'::uuid, '[{"hanzi":"你可以坐公共汽车或地铁去学校。","pinyin":"Nǐ kěyǐ zuò gōnggòng qìchē huò dìtiě qù xuéxiào.","tg":"Ту метавонӣ бо автобус ё метро ба мактаб равӣ."}]'::jsonb),
('b8ec0600-5a51-4589-9a42-bd38b4db5a12'::uuid, '[{"hanzi":"周末我们去公园或者去图书馆。","pinyin":"Zhōumò wǒmen qù gōngyuán huòzhě qù túshūguǎn.","tg":"Рӯзҳои истироҳат мо ба боғ ё китобхона меравем."}]'::jsonb),
('d71de669-4be9-4e7f-9439-b598fa8859bd'::uuid, '[{"hanzi":"我家附近有一座新房子。","pinyin":"Wǒ jiā fùjìn yǒu yí zuò xīn fángzi.","tg":"Дар наздикии хонаи мо як хонаи нав ҳаст."}]'::jsonb),
('a189a3c1-258a-4df8-a9c6-67b0a0a080c7'::uuid, '[{"hanzi":"他昨天晚上十二点才回家。","pinyin":"Tā zuótiān wǎnshang shí''èr diǎn cái huí jiā.","tg":"Ӯ танҳо соати дувоздаҳи шаби гузашта ба хона баргашт."}]'::jsonb),
('f8a788c2-ba15-4750-a3cd-b048c6b9060f'::uuid, '[{"hanzi":"每天早上我都打扫房间。","pinyin":"Měitiān zǎoshang wǒ dōu dǎsǎo fángjiān.","tg":"Ман ҳар саҳар хонаро рӯбучин мекунам."}]'::jsonb),
('4c4b31b6-bcf2-49b1-be4f-d4c96ded827b'::uuid, '[{"hanzi":"暑假我打算去中国旅行。","pinyin":"Shǔjià wǒ dǎsuàn qù Zhōngguó lǚxíng.","tg":"Ман ният дорам, ки таътили тобистона ба Чин сафар кунам."}]'::jsonb),
('e6ede1fe-8ac1-41e3-825d-adac06b69caf'::uuid, '[{"hanzi":"请把地扫干净。","pinyin":"Qǐng bǎ dì sǎo gānjìng.","tg":"Лутфан фаршро тоза рӯбед."}]'::jsonb),
('75b9a40b-32d1-4e5c-adb9-52f320b433c2'::uuid, '[{"hanzi":"请把书放在桌子上。","pinyin":"Qǐng bǎ shū fàng zài zhuōzi shàng.","tg":"Лутфан китобро рӯйи миз гузоред."}]'::jsonb),
('425d7eea-cb0c-4068-a547-b879fca9a94d'::uuid, '[{"hanzi":"出国旅行时要带好护照。","pinyin":"Chūguó lǚxíng shí yào dài hǎo hùzhào.","tg":"Ҳангоми сафар ба хориҷ шиносномаро бо худ гирифтан лозим аст."}]'::jsonb),
('aa9bf0ab-b34d-40cd-9230-5af4c5dc4870'::uuid, '[{"hanzi":"爷爷每天早上都看报纸。","pinyin":"Yéye měitiān zǎoshang dōu kàn bàozhǐ.","tg":"Бобоям ҳар саҳар рӯзнома мехонад."}]'::jsonb),
('8152433c-4daa-4b48-b058-e63cfd9fbe6d'::uuid, '[{"hanzi":"别担心，我会准时到学校。","pinyin":"Bié dānxīn, wǒ huì zhǔnshí dào xuéxiào.","tg":"Хавотир нашав, ман сари вақт ба мактаб мерасам."}]'::jsonb),
('bf79a5fd-a51f-43ef-a5f7-f004da74bdc7'::uuid, '[{"hanzi":"我们在公园里拍照。","pinyin":"Wǒmen zài gōngyuán lǐ pāizhào.","tg":"Мо дар боғ акс мегирем."}]'::jsonb),
('067aafda-2383-4790-8cf5-e0263e410f03'::uuid, '[{"hanzi":"这家饭店的菜挺好吃的。","pinyin":"Zhè jiā fàndiàn de cài tǐng hǎochī de.","tg":"Таомҳои ин тарабхона хеле болаззатанд."}]'::jsonb),
('ca23dd01-bc59-4f51-bdef-b0ee454ced0c'::uuid, '[{"hanzi":"天气冷了，我要换一件外套。","pinyin":"Tiānqì lěng le, wǒ yào huàn yí jiàn wàitào.","tg":"Ҳаво хунук шуд, ман бояд курткаамро иваз кунам."}]'::jsonb),
('755d4cff-5a47-47b9-84f4-9591614b6eef'::uuid, '[{"hanzi":"我下午去车站接朋友。","pinyin":"Wǒ xiàwǔ qù chēzhàn jiē péngyou.","tg":"Ман баъд аз нисфирӯзӣ ба истгоҳ меравам, то дӯстамро пешвоз гирам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
