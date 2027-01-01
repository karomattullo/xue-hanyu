-- HSK 3 dictionary example sentences, batch 09
with data(id,examples) as (values
('b864aadc-60ab-4dba-8ed5-872be5f323e0'::uuid, '[{"hanzi":"我每天晚上复习今天学的生词。","pinyin":"Wǒ měitiān wǎnshang fùxí jīntiān xué de shēngcí.","tg":"Ман ҳар бегоҳ калимаҳои нави имрӯз омӯхтаамро такрор мекунам。"}]'::jsonb),
('5bfb43e9-d3f2-452a-9933-fa033835a8c0'::uuid, '[{"hanzi":"夏天的时候，天气很热。","pinyin":"Xiàtiān de shíhou, tiānqì hěn rè.","tg":"Дар тобистон ҳаво хеле гарм мешавад."}]'::jsonb),
('a4520f60-e90e-42d3-bd87-52c3dbf0fd1b'::uuid, '[{"hanzi":"今天太忙了，我想点一份外卖。","pinyin":"Jīntiān tài máng le, wǒ xiǎng diǎn yí fèn wàimài.","tg":"Имрӯз хеле банд ҳастам, мехоҳам хӯрок фармоиш диҳам."}]'::jsonb),
('8130c064-ec81-45cf-961f-68b8a86a7bac'::uuid, '[{"hanzi":"他从外地来北京学习。","pinyin":"Tā cóng wàidì lái Běijīng xuéxí.","tg":"Ӯ аз минтақаи дигар барои таҳсил ба Пекин омад."}]'::jsonb),
('9e3e6566-a22c-4912-ab65-cd39613b5fdd'::uuid, '[{"hanzi":"我正在学校学习外语。","pinyin":"Wǒ zhèngzài xuéxiào xuéxí wàiyǔ.","tg":"Ман дар мактаб забони хориҷӣ меомӯзам."}]'::jsonb),
('adc4332e-8448-44c0-8cef-cda090617514'::uuid, '[{"hanzi":"大人应该给孩子做个好榜样。","pinyin":"Dàrén yīnggāi gěi háizi zuò ge hǎo bǎngyàng.","tg":"Калонсолон бояд барои кӯдакон намунаи хуб бошанд."}]'::jsonb),
('bc36420f-21c4-45a3-a4ab-22e70a8421fc'::uuid, '[{"hanzi":"这个房间的大小正合适。","pinyin":"Zhège fángjiān de dàxiǎo zhèng héshì.","tg":"Андозаи ин ҳуҷра айнан мувофиқ аст."}]'::jsonb),
('41a5e5ab-16f1-4cd4-852a-f2819d15629a'::uuid, '[{"hanzi":"从这里到车站大概要走十分钟。","pinyin":"Cóng zhèlǐ dào chēzhàn dàgài yào zǒu shí fēnzhōng.","tg":"Аз ин ҷо то истгоҳ тақрибан даҳ дақиқа роҳ аст."}]'::jsonb),
('fb012507-9978-413d-a1e6-bacfde7a6f61'::uuid, '[{"hanzi":"大熊猫是中国很有名的动物。","pinyin":"Dàxióngmāo shì Zhōngguó hěn yǒumíng de dòngwù.","tg":"Пандаи бузург ҳайвони машҳури Чин аст."}]'::jsonb),
('562bbad0-12fe-4cd3-b203-2eb6ef8d5e2d'::uuid, '[{"hanzi":"外面很冷，出门要穿大衣。","pinyin":"Wàimiàn hěn lěng, chūmén yào chuān dàyī.","tg":"Берун хеле хунук аст, ҳангоми баромадан палто пӯшидан лозим."}]'::jsonb),
('77ef0316-200d-4fa9-ba3c-0d108f0835fa'::uuid, '[{"hanzi":"早上起来，太阳已经出来了。","pinyin":"Zǎoshang qǐlái, tàiyáng yǐjīng chūlái le.","tg":"Саҳар аз хоб хестам, офтоб аллакай баромада буд."}]'::jsonb),
('1d65661c-32a3-40c6-9ad9-9bf6c24b1d00'::uuid, '[{"hanzi":"这对夫妻每天一起散步。","pinyin":"Zhè duì fūqī měitiān yìqǐ sànbù.","tg":"Ин зану шавҳар ҳар рӯз якҷоя сайругашт мекунанд."}]'::jsonb),
('07e23142-9c64-4997-9549-a1bdc4de737c'::uuid, '[{"hanzi":"她的头发很长。","pinyin":"Tā de tóufa hěn cháng.","tg":"Мӯи сари ӯ хеле дароз аст."}]'::jsonb),
('a97150ca-ec0a-4188-bdea-c9b7812ccfaa'::uuid, '[{"hanzi":"今天他没来上课，真奇怪。","pinyin":"Jīntiān tā méi lái shàngkè, zhēn qíguài.","tg":"Имрӯз ӯ ба дарс наомад, воқеан аҷиб аст."}]'::jsonb),
('a593c538-8318-4b07-ace6-4d0a61c81938'::uuid, '[{"hanzi":"那位女人是我们学校的老师。","pinyin":"Nà wèi nǚrén shì wǒmen xuéxiào de lǎoshī.","tg":"Он зан омӯзгори мактаби мост."}]'::jsonb),
('6c4cfdb9-d702-4285-ae99-59409f19cb9c'::uuid, '[{"hanzi":"我们班有十五个女生。","pinyin":"Wǒmen bān yǒu shíwǔ ge nǚshēng.","tg":"Дар синфи мо понздаҳ хонандадухтар ҳаст."}]'::jsonb),
('f3709a7b-2a86-4a04-a03d-e4d45fa41cec'::uuid, '[{"hanzi":"好久不见，你最近怎么样？","pinyin":"Hǎojiǔ bú jiàn, nǐ zuìjìn zěnmeyàng?","tg":"Муддати зиёд шуд, ки ҳамдигарро надидаем. Вақтҳои охир чӣ хелӣ?"}]'::jsonb),
('06c376a1-cb63-4fda-888b-5235476b0902'::uuid, '[{"hanzi":"外面好像要下雨了。","pinyin":"Wàimiàn hǎoxiàng yào xiàyǔ le.","tg":"Ба назар мерасад, ки ҳоло берун борон меборад."}]'::jsonb),
('5463e106-09d0-4e11-90b6-00758b456091'::uuid, '[{"hanzi":"今天公园里有好多人。","pinyin":"Jīntiān gōngyuán lǐ yǒu hǎo duō rén.","tg":"Имрӯз дар боғ одамони бисёр ҳастанд."}]'::jsonb),
('64cd9830-e40a-4cd6-a7dd-66d9e665f119'::uuid, '[{"hanzi":"如果明天下雨，我们就在家学习。","pinyin":"Rúguǒ míngtiān xiàyǔ, wǒmen jiù zài jiā xuéxí.","tg":"Агар пагоҳ борон борад, мо дар хона дарс мехонем."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
