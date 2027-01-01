-- HSK 3 dictionary example sentences, batch 05
with data(id,examples) as (values
('3fc326b0-259a-4c4c-b233-cafc226310c1'::uuid, '[{"hanzi":"不要总是和别人比较。","pinyin":"Búyào zǒngshì hé biérén bǐjiào.","tg":"Ҳамеша худро бо дигарон муқоиса накун."}]'::jsonb),
('591d72c0-698e-4e27-8caf-b116c597464c'::uuid, '[{"hanzi":"你还需要别的东西吗？","pinyin":"Nǐ hái xūyào biéde dōngxi ma?","tg":"Оё ба ту боз чизи дигар лозим аст?"}]'::jsonb),
('33c76618-a38b-4582-b128-9e798075e765'::uuid, '[{"hanzi":"今天外面刮大风。","pinyin":"Jīntiān wàimiàn guā dà fēng.","tg":"Имрӯз дар берун шамоли сахт мевазад."}]'::jsonb),
('fbd632a6-27db-42d9-b487-9efce1c2a1f0'::uuid, '[{"hanzi":"春天公园里到处都是花。","pinyin":"Chūntiān gōngyuán lǐ dàochù dōu shì huā.","tg":"Баҳорон дар боғ ҳама ҷо гул аст."}]'::jsonb),
('1b851b4c-f72a-4e53-82a4-143dba448cc5'::uuid, '[{"hanzi":"我每天早上刷牙。","pinyin":"Wǒ měitiān zǎoshang shuā yá.","tg":"Ман ҳар саҳар дандонҳоямро мешӯям."}]'::jsonb),
('4c60efc5-58ca-4715-a6cd-0c8bb00efc9b'::uuid, '[{"hanzi":"现在是八点一刻。","pinyin":"Xiànzài shì bā diǎn yí kè.","tg":"Ҳоло соат ҳашту понздаҳ дақиқа аст."}]'::jsonb),
('565d3cdc-3eed-4c60-a6db-e1999c7e6132'::uuid, '[{"hanzi":"前天我和朋友去了图书馆。","pinyin":"Qiántiān wǒ hé péngyou qù le túshūguǎn.","tg":"Париpӯз ман бо дӯстам ба китобхона рафтам."}]'::jsonb),
('3560614f-a4b5-4f41-b64b-80a26c54d611'::uuid, '[{"hanzi":"前年我开始学习汉语。","pinyin":"Qiánnián wǒ kāishǐ xuéxí Hànyǔ.","tg":"Ду сол пеш ман омӯзиши забони чиниро оғоз кардам."}]'::jsonb),
('8a4fb7eb-1ef2-4e0e-974a-dd4d385d45ca'::uuid, '[{"hanzi":"我想在网上办这件事。","pinyin":"Wǒ xiǎng zài wǎngshàng bàn zhè jiàn shì.","tg":"Ман мехоҳам ин корро тавассути интернет анҷом диҳам."}]'::jsonb),
('c8acc1a3-5c24-4942-817c-de87a9dcca6a'::uuid, '[{"hanzi":"老师现在在办公室。","pinyin":"Lǎoshī xiànzài zài bàngōngshì.","tg":"Омӯзгор ҳоло дар утоқи корӣ аст."}]'::jsonb),
('79d86844-4f75-4a4e-b7d6-6cf8a8bfd3a0'::uuid, '[{"hanzi":"我们一定能找到解决问题的办法。","pinyin":"Wǒmen yídìng néng zhǎodào jiějué wèntí de bànfǎ.","tg":"Мо ҳатман роҳи ҳалли мушкилро меёбем."}]'::jsonb),
('c63464f8-32ba-4afd-892e-480b6de20958'::uuid, '[{"hanzi":"请在茶里加一点儿糖。","pinyin":"Qǐng zài chá lǐ jiā yìdiǎnr táng.","tg":"Лутфан ба чой каме шакар илова кунед."}]'::jsonb),
('4afbf27c-aafb-40ea-b12e-1d80f6e35856'::uuid, '[{"hanzi":"我最喜欢的动物是熊猫。","pinyin":"Wǒ zuì xǐhuan de dòngwù shì xióngmāo.","tg":"Ҳайвони дӯстдоштаи ман панда аст."}]'::jsonb),
('7b1bb814-53bf-4eb5-8818-67dbf93bded1'::uuid, '[{"hanzi":"周末我们带孩子去动物园。","pinyin":"Zhōumò wǒmen dài háizi qù dòngwùyuán.","tg":"Рӯзи истироҳат мо кӯдаконро ба боғи ҳайвонот мебарем."}]'::jsonb),
('cf1baf0b-3429-4748-9c59-8fd84fcab19d'::uuid, '[{"hanzi":"只要努力学习，就会有进步。","pinyin":"Zhǐyào nǔlì xuéxí, jiù huì yǒu jìnbù.","tg":"Агар бо ҷидду ҷаҳд таҳсил кунӣ, пешрафт хоҳӣ кард."}]'::jsonb),
('79b354fc-9c42-4a3b-82a2-fb72c213c03f'::uuid, '[{"hanzi":"请给我一把勺子。","pinyin":"Qǐng gěi wǒ yì bǎ sháozi.","tg":"Лутфан ба ман як қошуқ диҳед."}]'::jsonb),
('fd01ae55-a98d-4f10-b004-f9340192c21d'::uuid, '[{"hanzi":"学校在车站的北边。","pinyin":"Xuéxiào zài chēzhàn de běibian.","tg":"Мактаб дар шимоли истгоҳ ҷойгир аст."}]'::jsonb),
('d9a4ec3e-2e1f-4c9b-9e9a-41921677eac1'::uuid, '[{"hanzi":"中国北方的冬天比较冷。","pinyin":"Zhōngguó běifāng de dōngtiān bǐjiào lěng.","tg":"Зимистони шимоли Чин нисбатан сард аст."}]'::jsonb),
('0a63128a-3ba5-49ee-a8e0-d3e1d1c4a473'::uuid, '[{"hanzi":"我等了半天，他还没来。","pinyin":"Wǒ děng le bàntiān, tā hái méi lái.","tg":"Ман муддати дароз интизор шудам, аммо ӯ ҳанӯз наомадааст."}]'::jsonb),
('2f872b27-5b30-49f4-bdfd-25cb5dca3adc'::uuid, '[{"hanzi":"我家在学校的南边。","pinyin":"Wǒ jiā zài xuéxiào de nánbian.","tg":"Хонаи ман дар ҷануби мактаб аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
