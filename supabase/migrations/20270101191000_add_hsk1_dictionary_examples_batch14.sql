-- HSK 1 dictionary example sentences, batch 14
with data(id,examples) as (values
('27bb1473-870e-433a-871d-9f2f00af6d2b'::uuid, '[{"hanzi":"我每天读书。","pinyin":"Wǒ měitiān dúshū.","tg":"Ман ҳар рӯз китоб мехонам."}]'::jsonb),
('74d9362a-5d26-4907-b099-147ac3d9e261'::uuid, '[{"hanzi":"我喜欢读书。","pinyin":"Wǒ xǐhuan dúshū.","tg":"Ман китоб хонданро дӯст медорам."}]'::jsonb),
('d8542b6b-ec67-4554-be66-cae48b981739'::uuid, '[{"hanzi":"今天我们有三节课。","pinyin":"Jīntiān wǒmen yǒu sān jié kè.","tg":"Имрӯз мо се дарс дорем."}]'::jsonb),
('1e242d1b-4d5c-4608-b502-192749e41732'::uuid, '[{"hanzi":"谁是你的老师？","pinyin":"Shéi shì nǐ de lǎoshī?","tg":"Омӯзгори ту кист?"}]'::jsonb),
('62896647-2fd5-4e92-96b9-9cf7e1204f45'::uuid, '[{"hanzi":"谢谢你！","pinyin":"Xièxie nǐ!","tg":"Ташаккур ба ту!"}]'::jsonb),
('35ef01ec-6b4b-485d-b221-7fe5201f0783'::uuid, '[{"hanzi":"这个苹果很贵。","pinyin":"Zhège píngguǒ hěn guì.","tg":"Ин себ хеле қимат аст."}]'::jsonb),
('f4d4ec59-1b82-497c-92c1-bf40388aff5e'::uuid, '[{"hanzi":"我每天早上七点起床。","pinyin":"Wǒ měitiān zǎoshang qī diǎn qǐchuáng.","tg":"Ман ҳар рӯз саҳар соати ҳафт аз хоб мехезам."}]'::jsonb),
('73204897-520c-4c0e-b2b6-fbc883d29b40'::uuid, '[{"hanzi":"我去超市买东西。","pinyin":"Wǒ qù chāoshì mǎi dōngxi.","tg":"Ман барои харидани чизҳо ба супермаркет меравам."}]'::jsonb),
('a9d91419-53f0-4eb1-8856-4a903a018de9'::uuid, '[{"hanzi":"我坐车去学校。","pinyin":"Wǒ zuò chē qù xuéxiào.","tg":"Ман бо мошин ба мактаб меравам."}]'::jsonb),
('02d30a02-882b-4c84-a232-89a83e060554'::uuid, '[{"hanzi":"学校在商店旁边。","pinyin":"Xuéxiào zài shāngdiàn pángbiān.","tg":"Мактаб дар паҳлуи мағоза аст."}]'::jsonb),
('7be25a8f-570c-46a6-a459-e4221c7b2770'::uuid, '[{"hanzi":"我还在家。","pinyin":"Wǒ hái zài jiā.","tg":"Ман ҳанӯз дар хона ҳастам."}]'::jsonb),
('505e76da-e66a-44a9-9dab-a9d405b356c9'::uuid, '[{"hanzi":"这是我的书。","pinyin":"Zhè shì wǒ de shū.","tg":"Ин китоби ман аст."}]'::jsonb),
('0e32b1ea-1c8e-4911-a3d9-6b49ce2ca182'::uuid, '[{"hanzi":"这个苹果很好吃。","pinyin":"Zhège píngguǒ hěn hǎochī.","tg":"Ин себ хеле бомаза аст."}]'::jsonb),
('8d5fc13d-d627-4c4e-bf69-e3bbad44e8cd'::uuid, '[{"hanzi":"这些都是我的朋友。","pinyin":"Zhèxiē dōu shì wǒ de péngyou.","tg":"Инҳо ҳама дӯстони мананд."}]'::jsonb),
('239f74ed-4d5c-49c4-9bfd-6d6dc3210f5a'::uuid, '[{"hanzi":"我在这儿等你。","pinyin":"Wǒ zài zhèr děng nǐ.","tg":"Ман дар ин ҷо туро интизор мешавам."}]'::jsonb),
('5e818824-6182-431d-8865-59a2fc3b0683'::uuid, '[{"hanzi":"请到这边来。","pinyin":"Qǐng dào zhèbiān lái.","tg":"Лутфан, ба ин тараф биёед."}]'::jsonb),
('bfce77f0-1977-4c13-b2ec-e552c1e9288b'::uuid, '[{"hanzi":"我在这里学习。","pinyin":"Wǒ zài zhèlǐ xuéxí.","tg":"Ман дар ин ҷо таҳсил мекунам."}]'::jsonb),
('4238b88b-6573-4f00-91b0-8fe3ab3962d2'::uuid, '[{"hanzi":"那是我的学校。","pinyin":"Nà shì wǒ de xuéxiào.","tg":"Он мактаби ман аст."}]'::jsonb),
('6e085b21-5030-44a2-bbf6-04935716c254'::uuid, '[{"hanzi":"那个学生是我哥哥。","pinyin":"Nàge xuésheng shì wǒ gēge.","tg":"Он хонанда бародари калонии ман аст."}]'::jsonb),
('ca90664b-e51c-4b5c-a4de-041076a25a50'::uuid, '[{"hanzi":"那些书是我的。","pinyin":"Nàxiē shū shì wǒ de.","tg":"Он китобҳо аз они мананд."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
