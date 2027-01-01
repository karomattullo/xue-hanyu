-- HSK 1 dictionary example sentences, batch 09
with data(id,examples) as (values
('b09dc243-08f0-4d55-8565-4f40a58c55c0'::uuid, '[{"hanzi":"请开门。","pinyin":"Qǐng kāi mén.","tg":"Лутфан, дарро кушоед."}]'::jsonb),
('93260920-f9ea-4495-8a30-54530ecd4d52'::uuid, '[{"hanzi":"我爸爸会开车。","pinyin":"Wǒ bàba huì kāichē.","tg":"Падари ман мошин ронда метавонад."}]'::jsonb),
('4008b20e-885a-4ba1-998b-d458a5d22b7a'::uuid, '[{"hanzi":"我弟弟今年十岁。","pinyin":"Wǒ dìdi jīnnián shí suì.","tg":"Додари хурдии ман имсол даҳсола мешавад."}]'::jsonb),
('150f7404-2255-4fb7-818c-e722cfba9ea4'::uuid, '[{"hanzi":"今天很忙。","pinyin":"Jīntiān hěn máng.","tg":"Имрӯз ман хеле банд ҳастам."}]'::jsonb),
('4832cb82-d1aa-4e0d-9643-7882aaadceab'::uuid, '[{"hanzi":"我妈妈很忙。","pinyin":"Wǒ māma hěn máng.","tg":"Модари ман хеле банд аст."}]'::jsonb),
('cb5dbe4c-ce91-4229-b8ef-4ff09193ec10'::uuid, '[{"hanzi":"这个字怎么写？","pinyin":"Zhège zì zěnme xiě?","tg":"Ин иероглиф чӣ тавр навишта мешавад?"}]'::jsonb),
('cadb8b44-3f48-4398-a6ab-0d4ed5f705ca'::uuid, '[{"hanzi":"你的汉语怎么样？","pinyin":"Nǐ de Hànyǔ zěnmeyàng?","tg":"Забони чинии ту чӣ гуна аст?"}]'::jsonb),
('66077234-6718-48fd-ad1c-bb45da2c1e86'::uuid, '[{"hanzi":"您好，老师！","pinyin":"Nín hǎo, lǎoshī!","tg":"Салом, устод!"}]'::jsonb),
('64e9e305-ebc2-4480-9996-a21c5e6916aa'::uuid, '[{"hanzi":"我想喝茶。","pinyin":"Wǒ xiǎng hē chá.","tg":"Ман мехоҳам чой нӯшам."}]'::jsonb),
('188d4184-f030-4661-8261-3e17767a0fbe'::uuid, '[{"hanzi":"我是中国人。","pinyin":"Wǒ shì Zhōngguó rén.","tg":"Ман чинӣ ҳастам."}]'::jsonb),
('8d9c3471-26f0-4637-a947-2df67903d03b'::uuid, '[{"hanzi":"我们都是学生。","pinyin":"Wǒmen dōu shì xuésheng.","tg":"Мо ҳама хонанда ҳастем."}]'::jsonb),
('b3e3087b-82e5-494e-ab82-732577db045e'::uuid, '[{"hanzi":"我的房间有一张桌子。","pinyin":"Wǒ de fángjiān yǒu yì zhāng zhuōzi.","tg":"Дар ҳуҷраи ман як миз ҳаст."}]'::jsonb),
('68a5b277-8e6f-45a6-9739-f947537a37e2'::uuid, '[{"hanzi":"我的手机在桌子上。","pinyin":"Wǒ de shǒujī zài zhuōzi shàng.","tg":"Телефони ман рӯйи миз аст."}]'::jsonb),
('52622fba-a945-4362-96c6-ee8c5f82cf27'::uuid, '[{"hanzi":"我给妈妈打电话。","pinyin":"Wǒ gěi māma dǎ diànhuà.","tg":"Ман ба модарам занг мезанам."}]'::jsonb),
('cd2106a0-1f07-403e-a679-444819e99579'::uuid, '[{"hanzi":"我在找我的书。","pinyin":"Wǒ zài zhǎo wǒ de shū.","tg":"Ман китоби худро меҷӯям."}]'::jsonb),
('daed9e96-f2eb-4a1c-a0e8-6e83aebac156'::uuid, '[{"hanzi":"这是一本新书。","pinyin":"Zhè shì yì běn xīn shū.","tg":"Ин як китоби нав аст."}]'::jsonb),
('94df78e8-46ed-4ce2-9f52-7d015621f835'::uuid, '[{"hanzi":"今天是几月几日？","pinyin":"Jīntiān shì jǐ yuè jǐ rì?","tg":"Имрӯз чандум моҳ ва чандум рӯз аст?"}]'::jsonb),
('638ae3e2-0bdf-4fb8-adda-48673dc08826'::uuid, '[{"hanzi":"我早来学校。","pinyin":"Wǒ zǎo lái xuéxiào.","tg":"Ман барвақт ба мактаб меоям."}]'::jsonb),
('2eeec88e-a462-4e6d-9605-cb2d96332be9'::uuid, '[{"hanzi":"我早上六点起床。","pinyin":"Wǒ zǎoshang liù diǎn qǐchuáng.","tg":"Ман саҳар соати шаш аз хоб мехезам."}]'::jsonb),
('01641165-b3f4-41a6-8a25-dc21541af9a3'::uuid, '[{"hanzi":"我早饭吃鸡蛋。","pinyin":"Wǒ zǎofàn chī jīdàn.","tg":"Ман барои наҳорӣ тухм мехӯрам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
