-- HSK 2 dictionary example sentences, batch 02
with data(id,examples) as (values
('57ed4f5b-3a7b-4882-88c5-613d637153a3'::uuid, '[{"hanzi":"我想去，但是今天没有时间。","pinyin":"Wǒ xiǎng qù, dànshì jīntiān méiyǒu shíjiān.","tg":"Ман рафтан мехоҳам, аммо имрӯз вақт надорам."}]'::jsonb),
('a74e6377-fe5b-4bfe-bb76-e179c401c58c'::uuid, '[{"hanzi":"我喜欢这个地方，但是有点儿远。","pinyin":"Wǒ xǐhuan zhège dìfang, dànshì yǒudiǎnr yuǎn.","tg":"Ин ҷой ба ман маъқул аст, аммо каме дур аст."}]'::jsonb),
('d12c435b-d0a1-46ef-9a2e-72e4a53985f3'::uuid, '[{"hanzi":"这位老师教我们汉语。","pinyin":"Zhè wèi lǎoshī jiāo wǒmen Hànyǔ.","tg":"Ин омӯзгор ба мо забони чиниро меомӯзонад."}]'::jsonb),
('4b870619-d746-400b-81b2-bd3d2a14f3dd'::uuid, '[{"hanzi":"我每天坐公交车去上学。","pinyin":"Wǒ měitiān zuò gōngjiāochē qù shàngxué.","tg":"Ман ҳар рӯз бо автобус ба мактаб меравам."}]'::jsonb),
('46a5d000-beed-4479-a7ad-d91ffbf82a25'::uuid, '[{"hanzi":"我最喜欢喝茶。","pinyin":"Wǒ zuì xǐhuan hē chá.","tg":"Ман аз ҳама бештар чой нӯшиданро дӯст медорам."}]'::jsonb),
('35dbcc4f-c52f-4c57-90e5-4a5bc80d2d7e'::uuid, '[{"hanzi":"我准备好了，我们走吧。","pinyin":"Wǒ zhǔnbèi hǎo le, wǒmen zǒu ba.","tg":"Ман тайёрам, биёед равем."}]'::jsonb),
('c0b80e75-9776-415c-9498-d60e26eaaf4e'::uuid, '[{"hanzi":"请把书拿出来。","pinyin":"Qǐng bǎ shū ná chūlái.","tg":"Лутфан, китобро берун бароред."}]'::jsonb),
('a6ab4203-1aae-4ac2-8739-f095668f3ab5'::uuid, '[{"hanzi":"天气很好，我们出去玩吧。","pinyin":"Tiānqì hěn hǎo, wǒmen chūqù wán ba.","tg":"Ҳаво хуб аст, биёед берун баромада бозӣ кунем."}]'::jsonb),
('376f6419-fa06-446e-b5c5-99d769e689af'::uuid, '[{"hanzi":"他明年想出国学习。","pinyin":"Tā míngnián xiǎng chūguó xuéxí.","tg":"Ӯ соли оянда мехоҳад барои таҳсил ба хориҷа равад."}]'::jsonb),
('e67b3d3d-9cf8-41af-b04f-947d5356b43e'::uuid, '[{"hanzi":"请你出来一下。","pinyin":"Qǐng nǐ chūlái yíxià.","tg":"Лутфан, як лаҳза берун биё."}]'::jsonb),
('99cb85c7-d771-4dea-81f2-8a3dfa6ca3b5'::uuid, '[{"hanzi":"我每天早上七点出门。","pinyin":"Wǒ měitiān zǎoshang qī diǎn chūmén.","tg":"Ман ҳар рӯз саҳар соати ҳафт аз хона мебароям."}]'::jsonb),
('2a15c497-ff9d-42a0-aa3c-9150a3bbef8b'::uuid, '[{"hanzi":"别说话，老师来了。","pinyin":"Bié shuōhuà, lǎoshī lái le.","tg":"Гап назан, омӯзгор омад."}]'::jsonb),
('2cbd0598-cd19-4aa1-83fc-35dda63877b0'::uuid, '[{"hanzi":"前面有一个商店。","pinyin":"Qiánmiàn yǒu yí ge shāngdiàn.","tg":"Дар пеш як мағоза ҳаст."}]'::jsonb),
('af7ae954-2355-40ea-bf3b-9fc32e220382'::uuid, '[{"hanzi":"请不要动。","pinyin":"Qǐng búyào dòng.","tg":"Лутфан, ҳаракат накунед."}]'::jsonb),
('b7bb78f8-e574-4b46-803b-6c047c655c48'::uuid, '[{"hanzi":"请帮我拿这个包。","pinyin":"Qǐng bāng wǒ ná zhège bāo.","tg":"Лутфан, ба ман дар гирифтани ин халта ёрӣ диҳед."}]'::jsonb),
('5e8caee9-494b-41b1-8b71-ea86ea46f193'::uuid, '[{"hanzi":"明天可能下雨。","pinyin":"Míngtiān kěnéng xiàyǔ.","tg":"Пагоҳ эҳтимол борон меборад."}]'::jsonb),
('81e4bd1c-fe9e-49a4-a954-39425d1c40d8'::uuid, '[{"hanzi":"学校在我的右边。","pinyin":"Xuéxiào zài wǒ de yòubian.","tg":"Мактаб дар тарафи рости ман аст."}]'::jsonb),
('e68d8ed4-6709-41a3-a76f-ae7ad0aeb5dc'::uuid, '[{"hanzi":"邮局在右边。","pinyin":"Yóujú zài yòubian.","tg":"Почта дар тарафи рост аст."}]'::jsonb),
('b8cb23fe-663b-4788-900b-6ae5d7c03915'::uuid, '[{"hanzi":"我们班有二十名学生。","pinyin":"Wǒmen bān yǒu èrshí míng xuésheng.","tg":"Дар синфи мо бист хонанда ҳаст."}]'::jsonb),
('9430949d-fdb4-452a-8753-0c51b9447f2d'::uuid, '[{"hanzi":"我的后面坐着一位老师。","pinyin":"Wǒ de hòumiàn zuòzhe yí wèi lǎoshī.","tg":"Дар паси ман як омӯзгор нишастааст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
