-- HSK 1 dictionary example sentences, batch 15
with data(id,examples) as (values
('fc74db72-d98a-4bee-8596-2fdbe2df59b8'::uuid, '[{"hanzi":"他在那儿工作。","pinyin":"Tā zài nàr gōngzuò.","tg":"Ӯ дар он ҷо кор мекунад."}]'::jsonb),
('f97ef70e-b06f-4707-a40a-495fb293ce4c'::uuid, '[{"hanzi":"你去那边看看。","pinyin":"Nǐ qù nàbiān kànkan.","tg":"Ту ба он тараф рафта нигоҳ кун."}]'::jsonb),
('0b64204c-7a47-4518-8b7a-18ce4c29bbd9'::uuid, '[{"hanzi":"我在那里学习汉语。","pinyin":"Wǒ zài nàlǐ xuéxí Hànyǔ.","tg":"Ман дар он ҷо забони чиниро меомӯзам."}]'::jsonb),
('ff8fdb3e-56c3-4d75-bbce-6c12265d5c9f'::uuid, '[{"hanzi":"我们都喜欢苹果。","pinyin":"Wǒmen dōu xǐhuan píngguǒ.","tg":"Мо ҳама себро дӯст медорем."}]'::jsonb),
('f5ea080c-eb3f-459f-ba2b-7eb04d2466f9'::uuid, '[{"hanzi":"书包里有一本书。","pinyin":"Shūbāo lǐ yǒu yì běn shū.","tg":"Дар дохили ҷузвдон як китоб ҳаст."}]'::jsonb),
('58f60199-f9d3-4c74-8965-c9323056e7b6'::uuid, '[{"hanzi":"我没有钱。","pinyin":"Wǒ méiyǒu qián.","tg":"Ман пул надорам."}]'::jsonb),
('7b2c1bc2-d08c-4563-b0cc-8fd4057954e3'::uuid, '[{"hanzi":"我想问你一个问题。","pinyin":"Wǒ xiǎng wèn nǐ yí ge wèntí.","tg":"Ман мехоҳам аз ту як савол пурсам."}]'::jsonb),
('19caa905-9967-442a-9118-2a6307ceb0da'::uuid, '[{"hanzi":"这个问题很简单。","pinyin":"Zhège wèntí hěn jiǎndān.","tg":"Ин савол хеле осон аст."}]'::jsonb),
('bbf5b512-4aeb-4c6c-82aa-45d1575b2fdc'::uuid, '[{"hanzi":"今天下雨了。","pinyin":"Jīntiān xiàyǔ le.","tg":"Имрӯз борон борид."}]'::jsonb),
('f8088a65-5ae5-4455-9b38-8f0229e6b187'::uuid, '[{"hanzi":"冬天这里下雪。","pinyin":"Dōngtiān zhèlǐ xiàxuě.","tg":"Зимистон дар ин ҷо барф меборад."}]'::jsonb),
('0c953893-eda3-47fb-92d7-425b9ebdba79'::uuid, '[{"hanzi":"现在是零点。","pinyin":"Xiànzài shì líng diǎn.","tg":"Ҳоло соати дувоздаҳ шаб аст."}]'::jsonb),
('6e5b9a57-799d-4b02-8a88-4fe3a181e94a'::uuid, '[{"hanzi":"今天非常热。","pinyin":"Jīntiān fēicháng rè.","tg":"Имрӯз ҳаво хеле гарм аст."}]'::jsonb),
('6d9e5590-a6ee-40c5-8e8c-ee8199c1b7cb'::uuid, '[{"hanzi":"我早上吃面包。","pinyin":"Wǒ zǎoshang chī miànbāo.","tg":"Ман саҳар нон мехӯрам."}]'::jsonb),
('daef57ba-1305-485f-b445-73c781a984bc'::uuid, '[{"hanzi":"我喜欢吃面条儿。","pinyin":"Wǒ xǐhuan chī miàntiáor.","tg":"Ман хӯрдани угроро дӯст медорам."}]'::jsonb),
('e4af0be2-557d-40f5-80d7-6a592f83aedd'::uuid, '[{"hanzi":"我坐飞机去中国。","pinyin":"Wǒ zuò fēijī qù Zhōngguó.","tg":"Ман бо ҳавопаймо ба Чин меравам."}]'::jsonb),
('502aa68d-2d6a-47c3-9a89-b04e72f83d13'::uuid, '[{"hanzi":"我们一起吃饭吧。","pinyin":"Wǒmen yìqǐ chīfàn ba.","tg":"Биёед, якҷоя хӯрок хӯрем."}]'::jsonb),
('a49497f1-017e-4360-a00b-180ce90e3f4d'::uuid, '[{"hanzi":"这家饭店很好。","pinyin":"Zhè jiā fàndiàn hěn hǎo.","tg":"Ин тарабхона хеле хуб аст."}]'::jsonb),
('b9572668-a238-4f7a-8b04-b51abaa67f59'::uuid, '[{"hanzi":"我喜欢吃饺子。","pinyin":"Wǒ xǐhuan chī jiǎozi.","tg":"Ман хӯрдани цзяоцзиро дӯст медорам."}]'::jsonb),
('c98e09f1-14a3-4339-ac1c-e02d7f1c9fe1'::uuid, '[{"hanzi":"今天我很高兴。","pinyin":"Jīntiān wǒ hěn gāoxìng.","tg":"Имрӯз ман хеле хурсанд ҳастам."}]'::jsonb),
('afef7774-b7c9-49db-89fe-29995247fd6f'::uuid, '[{"hanzi":"我早上吃一个鸡蛋。","pinyin":"Wǒ zǎoshang chī yí ge jīdàn.","tg":"Ман саҳар як тухми мурғ мехӯрам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
