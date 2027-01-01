-- HSK 1 dictionary example sentences, batch 11
with data(id,examples) as (values
('b95a2c89-e595-4d11-bcc5-1ab20da5d808'::uuid, '[{"hanzi":"请给我一个杯子。","pinyin":"Qǐng gěi wǒ yí ge bēizi.","tg":"Лутфан, ба ман як стакан диҳед."}]'::jsonb),
('6a1f1c89-ec45-47bc-aed1-c03b57197060'::uuid, '[{"hanzi":"桌子上有一本书。","pinyin":"Zhuōzi shàng yǒu yì běn shū.","tg":"Рӯйи миз як китоб ҳаст."}]'::jsonb),
('38b6093d-2ca3-4186-a5cd-fe92c6e8a62e'::uuid, '[{"hanzi":"请坐在椅子上。","pinyin":"Qǐng zuò zài yǐzi shàng.","tg":"Лутфан, рӯйи курсӣ шинед."}]'::jsonb),
('11678189-d479-465b-91c9-54198ba2ee33'::uuid, '[{"hanzi":"我喜欢这首歌。","pinyin":"Wǒ xǐhuan zhè shǒu gē.","tg":"Ман ин сурудро дӯст медорам."}]'::jsonb),
('db1d7236-f16e-4f20-9b49-e71462a8cd91'::uuid, '[{"hanzi":"妈妈正在做饭。","pinyin":"Māma zhèngzài zuòfàn.","tg":"Модар ҳоло хӯрок мепазад."}]'::jsonb),
('9e62960e-c402-435a-8b9d-8a9c3e0b2a04'::uuid, '[{"hanzi":"我每天喝水。","pinyin":"Wǒ měitiān hē shuǐ.","tg":"Ман ҳар рӯз об менӯшам."}]'::jsonb),
('c860a4f8-2ab3-45f4-8863-61b350a32da8'::uuid, '[{"hanzi":"我喜欢吃水果。","pinyin":"Wǒ xǐhuan chī shuǐguǒ.","tg":"Ман хӯрдани меваро дӯст медорам."}]'::jsonb),
('21d25252-4d7a-406e-b25a-e848b2399556'::uuid, '[{"hanzi":"我会写汉字。","pinyin":"Wǒ huì xiě Hànzì.","tg":"Ман иероглифҳои чиниро навишта метавонам."}]'::jsonb),
('00c1a2d2-a5f6-4b7a-9d6a-48c446869ebc'::uuid, '[{"hanzi":"我学习汉语。","pinyin":"Wǒ xuéxí Hànyǔ.","tg":"Ман забони чиниро меомӯзам."}]'::jsonb),
('061257a2-8dab-46dd-999a-ecd8a37d2f4d'::uuid, '[{"hanzi":"没事，我很好。","pinyin":"Méishì, wǒ hěn hǎo.","tg":"Ҳеҷ гап не, ман хубам."}]'::jsonb),
('4997d2da-911f-4e8e-9d1d-ea12a31dcd8d'::uuid, '[{"hanzi":"没关系，请进来。","pinyin":"Méiguānxi, qǐng jìnlái.","tg":"Ҳеҷ гап не, марҳамат дароед."}]'::jsonb),
('f1c2d9b2-af43-4d18-b33a-e98c201d0009'::uuid, '[{"hanzi":"我没有钱。","pinyin":"Wǒ méiyǒu qián.","tg":"Ман пул надорам."}]'::jsonb),
('6342ca07-2a16-4bd3-8ccf-410570e3f219'::uuid, '[{"hanzi":"这朵花很漂亮。","pinyin":"Zhè duǒ huā hěn piàoliang.","tg":"Ин гул хеле зебо аст."}]'::jsonb),
('16b59c9e-8fdd-4825-8556-9c38973c0d4d'::uuid, '[{"hanzi":"我坐火车去北京。","pinyin":"Wǒ zuò huǒchē qù Běijīng.","tg":"Ман бо қатора ба Пекин меравам."}]'::jsonb),
('ca2048c3-f0f3-40e5-9681-cd0e3078e841'::uuid, '[{"hanzi":"现在几点？","pinyin":"Xiànzài jǐ diǎn?","tg":"Ҳоло соат чанд аст?"}]'::jsonb),
('e6e6c80f-7aa3-4896-9211-eddca682d2da'::uuid, '[{"hanzi":"今天太热了。","pinyin":"Jīntiān tài rè le.","tg":"Имрӯз ҳаво аз ҳад гарм аст."}]'::jsonb),
('6c12cb90-d90a-4e64-8679-f5ae7573c903'::uuid, '[{"hanzi":"我爱我的家人。","pinyin":"Wǒ ài wǒ de jiārén.","tg":"Ман оилаи худро дӯст медорам."}]'::jsonb),
('9f1c4378-73d3-42c7-a48c-fd71959e7e9b'::uuid, '[{"hanzi":"我爸爸喜欢喝茶。","pinyin":"Wǒ bàba xǐhuan hē chá.","tg":"Падари ман чой нӯшиданро дӯст медорад."}]'::jsonb),
('6f7dc680-d3f0-42aa-bbb9-3a8d7624af68'::uuid, '[{"hanzi":"我每天喝牛奶。","pinyin":"Wǒ měitiān hē niúnǎi.","tg":"Ман ҳар рӯз шир менӯшам."}]'::jsonb),
('f9f3060f-641a-420f-ac14-cef1c173b4a2'::uuid, '[{"hanzi":"我家有一只狗。","pinyin":"Wǒ jiā yǒu yì zhī gǒu.","tg":"Дар хонаи мо як саг ҳаст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
