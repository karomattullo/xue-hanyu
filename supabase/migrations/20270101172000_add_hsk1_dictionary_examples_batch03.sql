-- Add manually reviewed example sentences for the third batch of HSK 1 entries.
with data(id, examples) as (
 values
 ('c13c883c-1b41-485b-8da8-2447c9a3a65f'::uuid, '[{"hanzi":"今天我很忙。","pinyin":"Jīntiān wǒ hěn máng.","tg":"Имрӯз ман хеле банд ҳастам."}]'::jsonb),
 ('a2e45c87-10a3-40e4-a24d-1de306812465'::uuid, '[{"hanzi":"今年我学汉语。","pinyin":"Jīnnián wǒ xué Hànyǔ.","tg":"Имсол ман забони чиниро меомӯзам."}]'::jsonb),
 ('c7fbfbb6-edb0-4c6e-931d-102233e970f8'::uuid, '[{"hanzi":"他是我的朋友。","pinyin":"Tā shì wǒ de péngyou.","tg":"Ӯ дӯсти ман аст."}]'::jsonb),
 ('d863415f-edc9-453a-91af-c9d559d3b750'::uuid, '[{"hanzi":"他们都是学生。","pinyin":"Tāmen dōu shì xuésheng.","tg":"Ҳамаи онҳо донишҷӯ ҳастанд."}]'::jsonb),
 ('f9658e59-6038-4907-973f-fcbf7715d87f'::uuid, '[{"hanzi":"你们好！","pinyin":"Nǐmen hǎo!","tg":"Салом ба ҳамаатон!"}]'::jsonb),
 ('f98b859a-58d3-4ea2-aee1-ef29b4f179e5'::uuid, '[{"hanzi":"我买了一件衣服。","pinyin":"Wǒ mǎi le yí jiàn yīfu.","tg":"Ман як либос харидам."}]'::jsonb),
 ('91dccbe2-c30a-4839-a6ee-7bbcf044b2e2'::uuid, '[{"hanzi":"我们休息一下吧。","pinyin":"Wǒmen xiūxi yíxià ba.","tg":"Биёед каме истироҳат кунем."}]'::jsonb),
 ('e2f2d201-4b73-4baa-88cf-e4a9d51ed3d2'::uuid, '[{"hanzi":"我会说汉语。","pinyin":"Wǒ huì shuō Hànyǔ.","tg":"Ман бо забони чинӣ гап зада метавонам."}]'::jsonb),
 ('4878c5cf-8bab-4cef-8e4e-f45170f999aa'::uuid, '[{"hanzi":"我住在北京。","pinyin":"Wǒ zhù zài Běijīng.","tg":"Ман дар Пекин зиндагӣ мекунам."}]'::jsonb),
 ('d9840275-31b1-4b55-a756-0274b8033912'::uuid, '[{"hanzi":"你是老师吗？","pinyin":"Nǐ shì lǎoshī ma?","tg":"Оё ту омӯзгор ҳастӣ?"}]'::jsonb),
 ('e59468e0-ba68-4fa0-a215-f7d600a268a8'::uuid, '[{"hanzi":"你们去哪儿？","pinyin":"Nǐmen qù nǎr?","tg":"Шумо ба куҷо меравед?"}]'::jsonb),
 ('9d7f2023-95ce-4f72-852d-55fa9cd3a0ae'::uuid, '[{"hanzi":"你好！","pinyin":"Nǐ hǎo!","tg":"Салом!"}]'::jsonb),
 ('c4657d70-65e6-4915-8dbe-d9f30c838fc9'::uuid, '[{"hanzi":"这个苹果很便宜。","pinyin":"Zhège píngguǒ hěn piányi.","tg":"Ин себ хеле арзон аст."}]'::jsonb),
 ('999c181f-3cbf-4259-80be-88cb8620860d'::uuid, '[{"hanzi":"我做作业。","pinyin":"Wǒ zuò zuòyè.","tg":"Ман вазифаи хонагӣ иҷро мекунам."}]'::jsonb),
 ('02d3fa2c-55ba-4ee5-a62c-23a6cd397816'::uuid, '[{"hanzi":"妈妈在做饭。","pinyin":"Māma zài zuòfàn.","tg":"Модар хӯрок мепазад."}]'::jsonb),
 ('a1191323-635a-4c5f-b1bd-720d3ec32f90'::uuid, '[{"hanzi":"他有一个儿子。","pinyin":"Tā yǒu yí ge érzi.","tg":"Ӯ як писар дорад."}]'::jsonb),
 ('6a43e652-ed2c-4977-aece-468ce0b7c7f4'::uuid, '[{"hanzi":"这个苹果三元。","pinyin":"Zhège píngguǒ sān yuán.","tg":"Ин себ се юан аст."}]'::jsonb),
 ('831e370b-390a-4309-a4b8-42e4760c5835'::uuid, '[{"hanzi":"先生，请坐。","pinyin":"Xiānsheng, qǐng zuò.","tg":"Ҷаноб, марҳамат, шинед."}]'::jsonb),
 ('a5a1e1ab-7eec-4b8e-8364-f3b5657bdf49'::uuid, '[{"hanzi":"我有八本书。","pinyin":"Wǒ yǒu bā běn shū.","tg":"Ман ҳашт китоб дорам."}]'::jsonb),
 ('6392f557-bac3-4a2a-90f3-817ecf152b34'::uuid, '[{"hanzi":"我在公司工作。","pinyin":"Wǒ zài gōngsī gōngzuò.","tg":"Ман дар ширкат кор мекунам."}]'::jsonb)
)
update public.dictionary_entries d
set examples = data.examples
from data
where d.id = data.id
  and d.hsk_level = 1
  and (d.examples is null or d.examples = 'null'::jsonb or d.examples = '[]'::jsonb or d.examples = '{}'::jsonb);
