-- HSK 1 dictionary example sentences, batch 05
with data(id,examples) as (values
('9d08ad74-a71a-4e48-aeeb-ac088087cd22'::uuid, '[{"hanzi":"去年我去了北京。","pinyin":"Qùnián wǒ qù le Běijīng.","tg":"Соли гузашта ман ба Пекин рафтам."}]'::jsonb),
('37c0609b-6baf-454f-b5c6-056227588812'::uuid, '[{"hanzi":"我有一张口。","pinyin":"Wǒ yǒu yì zhāng kǒu.","tg":"Ман як даҳон дорам."}]'::jsonb),
('7cf9c5eb-32bc-47f4-9628-b08b95492cd8'::uuid, '[{"hanzi":"我家有一只猫。","pinyin":"Wǒ jiā yǒu yì zhī māo.","tg":"Дар хонаи мо як гурба ҳаст."}]'::jsonb),
('92539b69-1ee8-4b5e-a77b-c17c031cf324'::uuid, '[{"hanzi":"我叫王明。","pinyin":"Wǒ jiào Wáng Míng.","tg":"Номи ман Ван Мин аст."}]'::jsonb),
('caab8738-72c9-4c68-8d6c-4a4a69cc6d85'::uuid, '[{"hanzi":"这里可以坐吗？","pinyin":"Zhèlǐ kěyǐ zuò ma?","tg":"Оё дар ин ҷо нишастан мумкин аст?"}]'::jsonb),
('0ab67058-b3b8-451b-ae81-da8deddcbba6'::uuid, '[{"hanzi":"今天是几号？","pinyin":"Jīntiān shì jǐ hào?","tg":"Имрӯз чандум сана аст?"}]'::jsonb),
('48320865-9314-46b1-bd27-1e280ef70b28'::uuid, '[{"hanzi":"我喜欢吃苹果。","pinyin":"Wǒ xǐhuan chī píngguǒ.","tg":"Ман себ хӯрданро дӯст медорам."}]'::jsonb),
('6416907a-8885-4a80-a984-a2b59397a3b7'::uuid, '[{"hanzi":"他是我的同学。","pinyin":"Tā shì wǒ de tóngxué.","tg":"Ӯ ҳамсинфи ман аст."}]'::jsonb),
('6e5dda04-f4cf-4c65-be9b-64fcbcac9169'::uuid, '[{"hanzi":"你的名字是什么？","pinyin":"Nǐ de míngzi shì shénme?","tg":"Номи ту чист?"}]'::jsonb),
('a9960af5-6d75-4d34-88da-3a483885a922'::uuid, '[{"hanzi":"下课后我回家。","pinyin":"Xiàkè hòu wǒ huí jiā.","tg":"Баъди дарс ман ба хона бармегардам."}]'::jsonb),
('7cd25cb3-b764-491a-b69a-bc047ab43f68'::uuid, '[{"hanzi":"你是学生吗？","pinyin":"Nǐ shì xuésheng ma?","tg":"Оё ту хонанда ҳастӣ?"}]'::jsonb),
('cd5f282b-0a88-4f10-8cbd-0b4f57db2ff3'::uuid, '[{"hanzi":"我们走吧！","pinyin":"Wǒmen zǒu ba!","tg":"Биёед, равем!"}]'::jsonb),
('b5a84aae-7a4d-4174-9726-4eb5323d706e'::uuid, '[{"hanzi":"我听老师说汉语。","pinyin":"Wǒ tīng lǎoshī shuō Hànyǔ.","tg":"Ман мешунавам, ки омӯзгор бо забони чинӣ гап мезанад."}]'::jsonb),
('5d8c1e0b-a256-4eae-9898-81aadd81e06f'::uuid, '[{"hanzi":"我听见有人叫我。","pinyin":"Wǒ tīngjiàn yǒu rén jiào wǒ.","tg":"Ман шунидам, ки касе маро ҷеғ зад."}]'::jsonb),
('3e98bb0d-5b87-4474-8f4f-7bf341bfa5d9'::uuid, '[{"hanzi":"你呢？","pinyin":"Nǐ ne?","tg":"Ту чӣ?"}]'::jsonb),
('b55fad80-0c57-4a81-a959-5215cbfb580d'::uuid, '[{"hanzi":"我和妈妈去商店。","pinyin":"Wǒ hé māma qù shāngdiàn.","tg":"Ман бо модарам ба мағоза меравам."}]'::jsonb),
('0299ccb7-b894-4801-a37a-66bc7d10ff0c'::uuid, '[{"hanzi":"我哥哥是老师。","pinyin":"Wǒ gēge shì lǎoshī.","tg":"Бародари калонии ман омӯзгор аст."}]'::jsonb),
('7baa5c21-4ff3-4958-983c-ea618d5bcf02'::uuid, '[{"hanzi":"你是哪国人？","pinyin":"Nǐ shì nǎ guó rén?","tg":"Ту аз кадом кишвар ҳастӣ?"}]'::jsonb),
('769a88c6-d584-4186-95cf-76cfd60bb707'::uuid, '[{"hanzi":"你要哪个？","pinyin":"Nǐ yào nǎge?","tg":"Кадомашро мехоҳӣ?"}]'::jsonb),
('d28f5a3d-8d85-4391-9e43-35395642695b'::uuid, '[{"hanzi":"你喜欢哪些水果？","pinyin":"Nǐ xǐhuan nǎxiē shuǐguǒ?","tg":"Кадом меваҳоро дӯст медорӣ?"}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
