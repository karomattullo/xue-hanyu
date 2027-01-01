-- HSK 2 dictionary example sentences, batch 05
with data(id,examples) as (values
('4bde2637-3b48-43be-9dd3-0a750290627f'::uuid, '[{"hanzi":"请说慢一点儿。","pinyin":"Qǐng shuō màn yìdiǎnr.","tg":"Лутфан, каме оҳистатар гап занед."}]'::jsonb),
('bef1796c-5064-485d-8e1b-192e80ea4727'::uuid, '[{"hanzi":"我不懂这个问题。","pinyin":"Wǒ bù dǒng zhège wèntí.","tg":"Ман ин саволро намефаҳмам."}]'::jsonb),
('dd7dadc9-6470-4c69-ac5e-1f3d73b681cd'::uuid, '[{"hanzi":"今天下雨，所以我不去公园。","pinyin":"Jīntiān xiàyǔ, suǒyǐ wǒ bù qù gōngyuán.","tg":"Имрӯз борон меборад, бинобар ин ман ба боғ намеравам."}]'::jsonb),
('416b0476-9e7f-4559-904d-9f239a5e90b8'::uuid, '[{"hanzi":"我的手有点儿冷。","pinyin":"Wǒ de shǒu yǒudiǎnr lěng.","tg":"Дастам каме хунук аст."}]'::jsonb),
('a64db6a6-08a9-40ce-94bf-c2ef4c18879d'::uuid, '[{"hanzi":"我的手表是新的。","pinyin":"Wǒ de shǒubiǎo shì xīn de.","tg":"Соати дастии ман нав аст."}]'::jsonb),
('30c47581-a481-47f4-8895-b7d95ff40aab'::uuid, '[{"hanzi":"我每天给妈妈打电话。","pinyin":"Wǒ měitiān gěi māma dǎ diànhuà.","tg":"Ман ҳар рӯз ба модарам занг мезанам."}]'::jsonb),
('36f7d1c2-feab-4b6b-896e-ad9a79b33065'::uuid, '[{"hanzi":"请打开窗户。","pinyin":"Qǐng dǎkāi chuānghu.","tg":"Лутфан, тирезаро кушоед."}]'::jsonb),
('8f94b650-1f4d-4cb5-99c7-348ac09c7753'::uuid, '[{"hanzi":"我们打车去机场吧。","pinyin":"Wǒmen dǎchē qù jīchǎng ba.","tg":"Биёед, бо таксӣ ба фурудгоҳ равем."}]'::jsonb),
('9f121a37-3d05-4e50-8d37-f1db6059fed1'::uuid, '[{"hanzi":"请拿好你的书。","pinyin":"Qǐng ná hǎo nǐ de shū.","tg":"Лутфан, китобатро хуб нигоҳ дор."}]'::jsonb),
('5b278593-7d79-46ac-a50e-bc7477d048c6'::uuid, '[{"hanzi":"我教弟弟说汉语。","pinyin":"Wǒ jiāo dìdi shuō Hànyǔ.","tg":"Ман ба додари хурдиам забони чиниро меомӯзонам."}]'::jsonb),
('c65c5196-1496-45c7-a8fc-ce0deadb9bf3'::uuid, '[{"hanzi":"学生们在教室里学习。","pinyin":"Xuéshengmen zài jiàoshì lǐ xuéxí.","tg":"Хонандагон дар синфхона таҳсил мекунанд."}]'::jsonb),
('121e1c23-5a62-4503-b7a6-40c8b28e5706'::uuid, '[{"hanzi":"我家在学校旁边。","pinyin":"Wǒ jiā zài xuéxiào pángbiān.","tg":"Хонаи ман дар паҳлуи мактаб аст."}]'::jsonb),
('a31f1f09-331f-4119-a310-d1efff11571d'::uuid, '[{"hanzi":"暑假我想去中国旅游。","pinyin":"Shǔjià wǒ xiǎng qù Zhōngguó lǚyóu.","tg":"Дар таътили тобистона мехоҳам ба Чин саёҳат кунам."}]'::jsonb),
('1f7c0f34-70e3-477d-85b1-6487812eb3fe'::uuid, '[{"hanzi":"你什么时候有时间？","pinyin":"Nǐ shénme shíhou yǒu shíjiān?","tg":"Ту кай вақт дорӣ?"}]'::jsonb),
('4b6916c2-e9a6-419a-acbb-d60efbee5d2a'::uuid, '[{"hanzi":"今天是晴天。","pinyin":"Jīntiān shì qíngtiān.","tg":"Имрӯз ҳаво офтобӣ аст."}]'::jsonb),
('bd9fddb1-c97d-4405-8140-f768adda78f8'::uuid, '[{"hanzi":"这本书很有意思。","pinyin":"Zhè běn shū hěn yǒuyìsi.","tg":"Ин китоб хеле шавқовар аст."}]'::jsonb),
('37230cab-5587-4600-ae1d-a5b3b3e50bf7'::uuid, '[{"hanzi":"我有时坐公交车上班。","pinyin":"Wǒ yǒushí zuò gōngjiāochē shàngbān.","tg":"Ман баъзан бо автобус ба кор меравам."}]'::jsonb),
('fa76b3fd-8bdf-43d5-962a-fd2c73165959'::uuid, '[{"hanzi":"请把你的本子给我。","pinyin":"Qǐng bǎ nǐ de běnzi gěi wǒ.","tg":"Лутфан, дафтаратро ба ман деҳ."}]'::jsonb),
('80589666-74e5-4695-8e8e-9e6f54ffc975'::uuid, '[{"hanzi":"我们明天去机场。","pinyin":"Wǒmen míngtiān qù jīchǎng.","tg":"Мо пагоҳ ба фурудгоҳ меравем."}]'::jsonb),
('ad45a147-549b-4593-a3d5-edb6a5fd1bb9'::uuid, '[{"hanzi":"我已经买了机票。","pinyin":"Wǒ yǐjīng mǎi le jīpiào.","tg":"Ман аллакай чиптаи ҳавопаймо харидам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
