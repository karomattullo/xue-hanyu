-- HSK 2 dictionary example sentences, batch 03
with data(id,examples) as (values
('0961a2da-fb2b-4195-b854-5ae6426b73c7'::uuid, '[{"hanzi":"请告诉我你的名字。","pinyin":"Qǐng gàosu wǒ nǐ de míngzi.","tg":"Лутфан, номатро ба ман бигӯ."}]'::jsonb),
('806fcba4-a75e-44b7-849e-5f1d9492fd98'::uuid, '[{"hanzi":"我一个星期去两次游泳。","pinyin":"Wǒ yí ge xīngqī qù liǎng cì yóuyǒng.","tg":"Ман дар як ҳафта ду бор шиноварӣ мекунам."}]'::jsonb),
('1f842c14-9461-4c31-9369-15b2bc263e49'::uuid, '[{"hanzi":"我早上喜欢喝咖啡。","pinyin":"Wǒ zǎoshang xǐhuan hē kāfēi.","tg":"Ман саҳар нӯшидани қаҳваро дӯст медорам."}]'::jsonb),
('9534abd6-1380-405c-976d-6ebbad453e42'::uuid, '[{"hanzi":"周末我们去商场买东西。","pinyin":"Zhōumò wǒmen qù shāngchǎng mǎi dōngxi.","tg":"Рӯзҳои истироҳат мо ба маркази савдо барои харид меравем."}]'::jsonb),
('4f859a30-5f0a-457b-8d2c-8d84e2e7f26a'::uuid, '[{"hanzi":"啊，原来你在这里！","pinyin":"A, yuánlái nǐ zài zhèlǐ!","tg":"Оҳ, маълум мешавад, ки ту дар ин ҷо ҳастӣ!"}]'::jsonb),
('163606f0-953d-47f6-9f3b-33108f336bd0'::uuid, '[{"hanzi":"我吃完饭就回去。","pinyin":"Wǒ chī wán fàn jiù huíqù.","tg":"Баъди хӯрок хӯрдан ман бармегардам."}]'::jsonb),
('78133418-e869-430f-9826-46d28ab72e60'::uuid, '[{"hanzi":"爸爸晚上八点回来。","pinyin":"Bàba wǎnshang bā diǎn huílái.","tg":"Падар бегоҳ соати ҳашт бармегардад."}]'::jsonb),
('e3b85312-8f16-465c-adc9-9499f400db84'::uuid, '[{"hanzi":"因为今天下雨，所以我不出去。","pinyin":"Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ bù chūqù.","tg":"Азбаски имрӯз борон меборад, ман берун намебароям."}]'::jsonb),
('3143ad9f-5ca9-4e9b-82e4-db14daeda464'::uuid, '[{"hanzi":"他认真地学习汉语。","pinyin":"Tā rènzhēn de xuéxí Hànyǔ.","tg":"Ӯ забони чиниро бо ҷиддият меомӯзад."}]'::jsonb),
('5e5c08b9-f79b-46f6-a290-39d7bd59328c'::uuid, '[{"hanzi":"我每天坐地铁上班。","pinyin":"Wǒ měitiān zuò dìtiě shàngbān.","tg":"Ман ҳар рӯз бо метро ба кор меравам."}]'::jsonb),
('bc2826af-4054-4bdc-83f5-8f1b01d97e1e'::uuid, '[{"hanzi":"这个苹果坏了，不能吃。","pinyin":"Zhège píngguǒ huài le, bù néng chī.","tg":"Ин себ вайрон шудааст, онро хӯрдан мумкин нест."}]'::jsonb),
('25436cd5-c055-49bf-8b4a-0e78f7fe66b0'::uuid, '[{"hanzi":"我想去外国学习。","pinyin":"Wǒ xiǎng qù wàiguó xuéxí.","tg":"Ман мехоҳам барои таҳсил ба кишвари хориҷӣ равам."}]'::jsonb),
('7aec716c-4f3e-4efc-9e5e-035f33512851'::uuid, '[{"hanzi":"外面很冷，请穿上衣服。","pinyin":"Wàimiàn hěn lěng, qǐng chuān shàng yīfu.","tg":"Берун хунук аст, лутфан либос пӯшед."}]'::jsonb),
('fb02282f-8aee-4738-9bd9-8fde6fcf5259'::uuid, '[{"hanzi":"我的头有点儿疼。","pinyin":"Wǒ de tóu yǒudiǎnr téng.","tg":"Сарам каме дард мекунад."}]'::jsonb),
('abc8533f-72ab-4601-98d3-195f506a923b'::uuid, '[{"hanzi":"那个女孩儿是我的妹妹。","pinyin":"Nàge nǚháir shì wǒ de mèimei.","tg":"Он духтар хоҳари хурдии ман аст."}]'::jsonb),
('72da68ef-0a89-40e5-8b38-210c19bb7083'::uuid, '[{"hanzi":"我奶奶住在北京。","pinyin":"Wǒ nǎinai zhù zài Běijīng.","tg":"Бибии ман дар Пекин зиндагӣ мекунад."}]'::jsonb),
('b106f67a-a5c9-4a69-ba44-1ae851845edf'::uuid, '[{"hanzi":"冬天我喜欢喝奶茶。","pinyin":"Dōngtiān wǒ xǐhuan hē nǎichá.","tg":"Зимистон ман чойи ширдор нӯшиданро дӯст медорам."}]'::jsonb),
('9f0c1f81-184d-4ca4-9170-4cf090440833'::uuid, '[{"hanzi":"他的妻子是老师。","pinyin":"Tā de qīzi shì lǎoshī.","tg":"Зани ӯ омӯзгор аст."}]'::jsonb),
('d069f9a3-ae69-4940-939b-5af368f01425'::uuid, '[{"hanzi":"你姓什么？","pinyin":"Nǐ xìng shénme?","tg":"Насабат чист?"}]'::jsonb),
('5d38cf85-e4cd-46da-b7b8-a69b2ad8607b'::uuid, '[{"hanzi":"请写上你的姓名。","pinyin":"Qǐng xiě shàng nǐ de xìngmíng.","tg":"Лутфан, ному насабатонро нависед."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
