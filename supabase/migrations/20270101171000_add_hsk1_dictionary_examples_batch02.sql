update public.dictionary_entries d
set examples = v.examples
from (values
('d220b442-3279-4dca-951f-25ac6ea2c871'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这是什么东西？','pinyin','Zhè shì shénme dōngxi?','tg','Ин чӣ чиз аст？'))),
('26785784-d549-4d61-b054-5b495bee37b8'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我有两个弟弟。','pinyin','Wǒ yǒu liǎng ge dìdi.','tg','Ман ду бародари хурдӣ дорам。'))),
('e50431e1-f8ad-4a02-965c-2678993b2809'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我有一个朋友。','pinyin','Wǒ yǒu yí ge péngyou.','tg','Ман як дӯст дорам。'))),
('d7b10989-7e1e-4ad0-8d7b-2dbd0a6c44e1'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我们中午吃米饭。','pinyin','Wǒmen zhōngwǔ chī mǐfàn.','tg','Мо нисфирӯзӣ биринҷ мехӯрем。'))),
('211c232f-41c5-4311-9d23-29e6fc0100ec'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我想去中国学习汉语。','pinyin','Wǒ xiǎng qù Zhōngguó xuéxí Hànyǔ.','tg','Ман мехоҳам ба Чин рафта, забони чиниро омӯзам。'))),
('d836ac06-9ede-4e80-8dba-ae04ebfcfcd3'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我在中学学习汉语。','pinyin','Wǒ zài zhōngxué xuéxí Hànyǔ.','tg','Ман дар мактаби миёна забони чиниро меомӯзам。'))),
('8c16f4b8-3a11-4597-aaca-bad218a93d9e'::uuid, jsonb_build_array(jsonb_build_object('hanzi','她是中学生。','pinyin','Tā shì zhōngxuéshēng.','tg','Ӯ хонандаи мактаби миёна аст。'))),
('f7978406-6bb3-43bd-9f34-aeaa6fee91d4'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我会说中文。','pinyin','Wǒ huì shuō Zhōngwén.','tg','Ман бо забони чинӣ гап зада метавонам。'))),
('dd366ba9-bc37-48d8-a462-bd4e589ffb6f'::uuid, jsonb_build_array(jsonb_build_object('hanzi','今天是九号。','pinyin','Jīntiān shì jiǔ hào.','tg','Имрӯз рӯзи нӯҳум аст。'))),
('c165dc27-bd0e-40b1-8f1e-a270bddbca06'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我喜欢喝茶，她也喜欢喝茶。','pinyin','Wǒ xǐhuan hē chá, tā yě xǐhuan hē chá.','tg','Ман чой нӯшиданро дӯст медорам, ӯ ҳам дӯст медорад。'))),
('7e06bceb-72d8-42ac-9124-8df4746d13df'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这是我的书。','pinyin','Zhè shì wǒ de shū.','tg','Ин китоби ман аст。'))),
('c75f2792-3aa0-4e47-be0d-e452889e9c53'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我去书店买书。','pinyin','Wǒ qù shūdiàn mǎi shū.','tg','Ман барои харидани китоб ба китобфурӯшӣ меравам。'))),
('62fca79b-fb75-45e5-930a-dd9c86a5fee4'::uuid, jsonb_build_array(jsonb_build_object('hanzi','妈妈想买水果。','pinyin','Māma xiǎng mǎi shuǐguǒ.','tg','Модар мехоҳад мева харад。'))),
('de140d0b-efea-49e9-a5b5-3f41f9965d83'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我买了一本书。','pinyin','Wǒ mǎi le yì běn shū.','tg','Ман як китоб харидам。'))),
('d21e53b9-940f-477d-907a-7351e93156e7'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这件事很重要。','pinyin','Zhè jiàn shì hěn zhòngyào.','tg','Ин масъала хеле муҳим аст。'))),
('15a15760-092d-4991-a6db-4c785a4fbe43'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我有两个苹果。','pinyin','Wǒ yǒu liǎng ge píngguǒ.','tg','Ман ду себ дорам。'))),
('d7965da0-681c-4636-8289-35a3dacadcfd'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我每天学习五个汉字。','pinyin','Wǒ měitiān xuéxí wǔ ge Hànzì.','tg','Ман ҳар рӯз панҷ иероглиф меомӯзам。'))),
('fc90bb76-066c-4a0a-9202-b4f013ba4054'::uuid, jsonb_build_array(jsonb_build_object('hanzi','桌子上有一些书。','pinyin','Zhuōzi shàng yǒu yìxiē shū.','tg','Дар болои миз чанд китоб ҳаст。'))),
('af17e4d0-b9d2-49d0-b36b-007e65f71e85'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这里有很多人。','pinyin','Zhèlǐ yǒu hěn duō rén.','tg','Дар ин ҷо одамони зиёд ҳастанд。'))),
('0e6407f5-d072-4b84-b247-b8e654ec3816'::uuid, jsonb_build_array(jsonb_build_object('hanzi','你想吃什么？','pinyin','Nǐ xiǎng chī shénme?','tg','Ту чӣ хӯрдан мехоҳӣ？')))
) as v(id, examples)
where d.id = v.id;
