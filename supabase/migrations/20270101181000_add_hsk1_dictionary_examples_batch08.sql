-- HSK 1 dictionary example sentences, batch 08
with data(id,examples) as (values
('df902ef1-378e-46f0-8f56-0e8df4c04aa0'::uuid, '[{"hanzi":"我每天学习汉语。","pinyin":"Wǒ měitiān xuéxí Hànyǔ.","tg":"Ман ҳар рӯз забони чиниро меомӯзам."}]'::jsonb),
('0526e7d3-070e-4182-8170-0e304526d2c9'::uuid, '[{"hanzi":"我在学校学习。","pinyin":"Wǒ zài xuéxiào xuéxí.","tg":"Ман дар мактаб таҳсил мекунам."}]'::jsonb),
('3212d6a9-bc08-4d61-ae4d-ac3c1b47d58e'::uuid, '[{"hanzi":"我是学生。","pinyin":"Wǒ shì xuésheng.","tg":"Ман хонанда ҳастам."}]'::jsonb),
('6cd7c4ab-fa51-482c-a168-e79ad50aeb74'::uuid, '[{"hanzi":"这个孩子很可爱。","pinyin":"Zhège háizi hěn kě''ài.","tg":"Ин кӯдак хеле зебо аст."}]'::jsonb),
('6dd8c40a-bf49-42d1-9201-65e1c2b70690'::uuid, '[{"hanzi":"它是一只小猫。","pinyin":"Tā shì yì zhī xiǎo māo.","tg":"Ин як гурбачаи хурд аст."}]'::jsonb),
('ced3a46e-586b-490c-a4b0-20b4368ee9b9'::uuid, '[{"hanzi":"它们都是我的书。","pinyin":"Tāmen dōu shì wǒ de shū.","tg":"Ҳамаи онҳо китобҳои мананд."}]'::jsonb),
('23d36756-1503-42e6-a6c5-728a4d638aa8'::uuid, '[{"hanzi":"我家有四个人。","pinyin":"Wǒ jiā yǒu sì ge rén.","tg":"Дар оилаи мо чор нафар ҳастанд."}]'::jsonb),
('965b06b8-a32b-48a7-97a4-7e2b9c23d2b5'::uuid, '[{"hanzi":"我的家人都很好。","pinyin":"Wǒ de jiārén dōu hěn hǎo.","tg":"Ҳамаи аъзои оилаи ман хубанд."}]'::jsonb),
('c697241e-16c4-477a-ae0b-494cf3bfebc8'::uuid, '[{"hanzi":"这个答案是对的。","pinyin":"Zhège dá''àn shì duì de.","tg":"Ин ҷавоб дуруст аст."}]'::jsonb),
('8c9fd5ee-9568-4d88-88f0-79934eab1625'::uuid, '[{"hanzi":"对不起，我来晚了。","pinyin":"Duìbuqǐ, wǒ lái wǎn le.","tg":"Бубахшед, ман дер омадам."}]'::jsonb),
('0d15b357-3e5c-4960-a6da-cd84cc0e80f2'::uuid, '[{"hanzi":"我的房间很小。","pinyin":"Wǒ de fángjiān hěn xiǎo.","tg":"Ҳуҷраи ман хурд аст."}]'::jsonb),
('9829cfb1-568e-4304-a010-38c65e44fff3'::uuid, '[{"hanzi":"我弟弟在小学上学。","pinyin":"Wǒ dìdi zài xiǎoxué shàngxué.","tg":"Додари хурдии ман дар мактаби ибтидоӣ мехонад."}]'::jsonb),
('1aa46a7a-092f-450c-bf96-8db380f28d03'::uuid, '[{"hanzi":"她是小学生。","pinyin":"Tā shì xiǎoxuéshēng.","tg":"Ӯ хонандаи мактаби ибтидоӣ аст."}]'::jsonb),
('69ae108f-f4d5-4b90-b098-d09ad27c2e4a'::uuid, '[{"hanzi":"我每天学习两个小时。","pinyin":"Wǒ měitiān xuéxí liǎng ge xiǎoshí.","tg":"Ман ҳар рӯз ду соат таҳсил мекунам."}]'::jsonb),
('84293303-0e99-47c0-9f9f-aa48c8b6b7a5'::uuid, '[{"hanzi":"小朋友喜欢玩儿。","pinyin":"Xiǎopéngyou xǐhuan wánr.","tg":"Кӯдакон бозӣ карданро дӯст медоранд."}]'::jsonb),
('7faa0c05-682c-49ee-b3a0-10312ebeeeb4'::uuid, '[{"hanzi":"今天商店里人很少。","pinyin":"Jīntiān shāngdiàn lǐ rén hěn shǎo.","tg":"Имрӯз дар мағоза одамон каманд."}]'::jsonb),
('182a0cf6-1702-42d8-af30-74848692a4d2'::uuid, '[{"hanzi":"我今年十八岁。","pinyin":"Wǒ jīnnián shíbā suì.","tg":"Ман имсол ҳаждаҳсола мешавам."}]'::jsonb),
('1d1f9e2d-1618-454f-9915-adfad1485b0e'::uuid, '[{"hanzi":"我爸爸在医院工作。","pinyin":"Wǒ bàba zài yīyuàn gōngzuò.","tg":"Падари ман дар беморхона кор мекунад."}]'::jsonb),
('663bf5f5-a689-4516-9664-a37bdfab617b'::uuid, '[{"hanzi":"我今年二十岁。","pinyin":"Wǒ jīnnián èrshí suì.","tg":"Ман имсол бистсола мешавам."}]'::jsonb),
('1e8fd4f6-92e4-467a-a687-3748ecdfeda3'::uuid, '[{"hanzi":"这家店很大。","pinyin":"Zhè jiā diàn hěn dà.","tg":"Ин мағоза калон аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
