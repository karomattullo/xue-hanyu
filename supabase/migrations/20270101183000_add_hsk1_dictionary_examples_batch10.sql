-- HSK 1 dictionary example sentences, batch 10
with data(id,examples) as (values
('95c265dd-57af-4e88-8d81-82b4b7404e3e'::uuid, '[{"hanzi":"你什么时候回家？","pinyin":"Nǐ shénme shíhou huí jiā?","tg":"Ту кай ба хона бармегардӣ?"}]'::jsonb),
('2789a977-4ba4-4094-a2c5-739800e3716c'::uuid, '[{"hanzi":"我没有时间。","pinyin":"Wǒ méiyǒu shíjiān.","tg":"Ман вақт надорам."}]'::jsonb),
('ebde45d7-a752-49f6-8d15-7c25c052a2a2'::uuid, '[{"hanzi":"明天我去学校。","pinyin":"Míngtiān wǒ qù xuéxiào.","tg":"Пагоҳ ман ба мактаб меравам."}]'::jsonb),
('188e676d-0015-4ecc-a645-e190f235681b'::uuid, '[{"hanzi":"明年我学习汉语。","pinyin":"Míngnián wǒ xuéxí Hànyǔ.","tg":"Соли оянда ман забони чиниро меомӯзам."}]'::jsonb),
('aced753f-57d2-4bc2-b904-186284baecfc'::uuid, '[{"hanzi":"一个星期有七天。","pinyin":"Yí ge xīngqī yǒu qī tiān.","tg":"Як ҳафта ҳафт рӯз дорад."}]'::jsonb),
('b417418a-cd82-4d76-9fb1-26805a052051'::uuid, '[{"hanzi":"星期天我在家。","pinyin":"Xīngqītiān wǒ zài jiā.","tg":"Рӯзи якшанбе ман дар хона ҳастам."}]'::jsonb),
('d29f2c8b-0017-4cb8-ba11-bef5a33850d9'::uuid, '[{"hanzi":"星期日我们休息。","pinyin":"Xīngqīrì wǒmen xiūxi.","tg":"Рӯзи якшанбе мо истироҳат мекунем."}]'::jsonb),
('caaff98b-ecea-4a0a-b1f6-05712efbb809'::uuid, '[{"hanzi":"昨天我看了电影。","pinyin":"Zuótiān wǒ kàn le diànyǐng.","tg":"Дирӯз ман филм тамошо кардам."}]'::jsonb),
('edf4806b-a8b3-40c7-a0ea-55a9dc44045d'::uuid, '[{"hanzi":"他是我的老师。","pinyin":"Tā shì wǒ de lǎoshī.","tg":"Ӯ омӯзгори ман аст."}]'::jsonb),
('138f7f9e-4e58-4c73-ac16-c8b8543ae511'::uuid, '[{"hanzi":"今天晚上我不忙。","pinyin":"Jīntiān wǎnshang wǒ bù máng.","tg":"Имшаб ман банд нестам."}]'::jsonb),
('3da00601-7a1f-43e9-b54d-35e5800a5cea'::uuid, '[{"hanzi":"我晚上看电视。","pinyin":"Wǒ wǎnshang kàn diànshì.","tg":"Ман бегоҳ телевизор тамошо мекунам."}]'::jsonb),
('352c96a7-49ed-4fa6-8a88-701869aee041'::uuid, '[{"hanzi":"我们一起吃晚饭。","pinyin":"Wǒmen yìqǐ chī wǎnfàn.","tg":"Мо якҷоя хӯроки шом мехӯрем."}]'::jsonb),
('5e29914d-25cf-4f36-a29d-f8d50469ec4e'::uuid, '[{"hanzi":"我妹妹三个月大。","pinyin":"Wǒ mèimei sān ge yuè dà.","tg":"Хоҳари хурдии ман семоҳа аст."}]'::jsonb),
('0af1e316-8f69-4cd0-9bac-ebc9b1952147'::uuid, '[{"hanzi":"我有一本书。","pinyin":"Wǒ yǒu yì běn shū.","tg":"Ман як китоб дорам."}]'::jsonb),
('5d8d8c06-6def-47f7-8f1b-ccfb52336543'::uuid, '[{"hanzi":"我有些水果。","pinyin":"Wǒ yǒuxiē shuǐguǒ.","tg":"Ман каме мева дорам."}]'::jsonb),
('9791ce24-0207-4909-9e7f-38d7dec2d451'::uuid, '[{"hanzi":"我有点儿累。","pinyin":"Wǒ yǒudiǎnr lèi.","tg":"Ман каме хаста ҳастам."}]'::jsonb),
('a338a4e1-ab7f-4bdc-9fba-74a664b6652a'::uuid, '[{"hanzi":"有的人喜欢喝茶。","pinyin":"Yǒu de rén xǐhuan hē chá.","tg":"Баъзе одамон чой нӯшиданро дӯст медоранд."}]'::jsonb),
('8b2bfc25-8a2d-4d85-8b65-8bf30af61dd1'::uuid, '[{"hanzi":"他是我的朋友。","pinyin":"Tā shì wǒ de péngyou.","tg":"Ӯ дӯсти ман аст."}]'::jsonb),
('5930711c-e144-4736-b6a6-67ae6082bb2d'::uuid, '[{"hanzi":"这本书很好。","pinyin":"Zhè běn shū hěn hǎo.","tg":"Ин китоб хеле хуб аст."}]'::jsonb),
('0add4d42-426d-4809-a548-64825a3e50eb'::uuid, '[{"hanzi":"老师来了。","pinyin":"Lǎoshī lái le.","tg":"Омӯзгор омад."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
