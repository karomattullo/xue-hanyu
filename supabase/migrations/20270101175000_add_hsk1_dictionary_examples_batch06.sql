-- HSK 1 dictionary example sentences, batch 06
with data(id,examples) as (values
('f2066491-e253-4163-8135-9b502965cba0'::uuid, '[{"hanzi":"你家在哪儿？","pinyin":"Nǐ jiā zài nǎr?","tg":"Хонаи ту дар куҷост?"}]'::jsonb),
('b904154a-0827-4bde-a947-9208613e3879'::uuid, '[{"hanzi":"你在哪里学习汉语？","pinyin":"Nǐ zài nǎlǐ xuéxí Hànyǔ?","tg":"Ту дар куҷо забони чиниро меомӯзӣ?"}]'::jsonb),
('2a6e6d0d-b239-4857-b478-69051d07b95f'::uuid, '[{"hanzi":"她喜欢唱歌。","pinyin":"Tā xǐhuan chàng gē.","tg":"Ӯ суруд хонданро дӯст медорад."}]'::jsonb),
('be312471-2437-4229-a685-30e98ee0c112'::uuid, '[{"hanzi":"我去商店买水。","pinyin":"Wǒ qù shāngdiàn mǎi shuǐ.","tg":"Ман ба мағоза барои харидани об меравам."}]'::jsonb),
('1a5695a5-b940-493e-87e3-af4c0cf5fd54'::uuid, '[{"hanzi":"喂，你好！","pinyin":"Wèi, nǐ hǎo!","tg":"Алло, салом!"}]'::jsonb),
('df4b8464-c5eb-41af-849e-6b185fcc1b3b'::uuid, '[{"hanzi":"我喜欢看书。","pinyin":"Wǒ xǐhuan kàn shū.","tg":"Ман китоб хонданро дӯст медорам."}]'::jsonb),
('5147944a-2694-439a-922c-8f96823d6a93'::uuid, '[{"hanzi":"请喝水。","pinyin":"Qǐng hē shuǐ.","tg":"Лутфан, об нӯшед."}]'::jsonb),
('938bf508-8625-400a-8b7c-8d7029387ad5'::uuid, '[{"hanzi":"我有四个苹果。","pinyin":"Wǒ yǒu sì ge píngguǒ.","tg":"Ман чор себ дорам."}]'::jsonb),
('91a37057-df97-4e85-9def-62ee71924e92'::uuid, '[{"hanzi":"我晚上回家。","pinyin":"Wǒ wǎnshang huí jiā.","tg":"Ман бегоҳ ба хона бармегардам."}]'::jsonb),
('a25fc2ee-042b-4988-a040-92d2b5189396'::uuid, '[{"hanzi":"中国是一个大国。","pinyin":"Zhōngguó shì yí ge dà guó.","tg":"Чин кишвари бузург аст."}]'::jsonb),
('c3d5044e-12c7-412e-a0dd-90cc9301938c'::uuid, '[{"hanzi":"我在家学习。","pinyin":"Wǒ zài jiā xuéxí.","tg":"Ман дар хона таҳсил мекунам."}]'::jsonb),
('f3da5872-6da4-40c0-8ff3-47fa6639f51c'::uuid, '[{"hanzi":"请坐这里。","pinyin":"Qǐng zuò zhèlǐ.","tg":"Лутфан, дар ин ҷо шинед."}]'::jsonb),
('5a72d9bd-8274-422a-b018-c567e7607566'::uuid, '[{"hanzi":"这个苹果三块钱。","pinyin":"Zhège píngguǒ sān kuài qián.","tg":"Ин себ се юан аст."}]'::jsonb),
('e703e6cc-b952-4d96-83b9-af14bd1ba82d'::uuid, '[{"hanzi":"外面很冷。","pinyin":"Wàimiàn hěn lěng.","tg":"Берун ҳаво хеле хунук аст."}]'::jsonb),
('0559855a-acc3-4249-8cb2-9e403a14754b'::uuid, '[{"hanzi":"我在外边等你。","pinyin":"Wǒ zài wàibian děng nǐ.","tg":"Ман дар берун туро интизор мешавам."}]'::jsonb),
('31c573b9-8b1d-4f1b-8e18-013560509df0'::uuid, '[{"hanzi":"今天来的人很多。","pinyin":"Jīntiān lái de rén hěn duō.","tg":"Имрӯз одамони омада хеле зиёданд."}]'::jsonb),
('593e9ce8-d77c-48a7-a5c7-01e18e510334'::uuid, '[{"hanzi":"这个多少钱？","pinyin":"Zhège duōshao qián?","tg":"Ин чанд пул аст?"}]'::jsonb),
('20f8691e-e432-4605-bacf-2dcffd67884e'::uuid, '[{"hanzi":"我的学校很大。","pinyin":"Wǒ de xuéxiào hěn dà.","tg":"Мактаби ман хеле калон аст."}]'::jsonb),
('c89b3812-3407-4706-ad5f-919c4225215a'::uuid, '[{"hanzi":"我姐姐在大学学习。","pinyin":"Wǒ jiějie zài dàxué xuéxí.","tg":"Хоҳари калонии ман дар донишгоҳ таҳсил мекунад."}]'::jsonb),
('ab68473a-8b8f-4ebf-9b5e-e91e5dbd4655'::uuid, '[{"hanzi":"他是大学生。","pinyin":"Tā shì dàxuéshēng.","tg":"Ӯ донишҷӯи донишгоҳ аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
