-- HSK 2 dictionary example sentences, batch 04
with data(id,examples) as (values
('e80df322-c612-4856-9fd0-06baf1a9ff99'::uuid, '[{"hanzi":"我已经做完作业了。","pinyin":"Wǒ yǐjīng zuò wán zuòyè le.","tg":"Ман аллакай вазифаи хонагиро тамом кардам."}]'::jsonb),
('d9c8a5a8-30df-42d6-9e0d-203f38b0f6b2'::uuid, '[{"hanzi":"这个小孩儿很可爱。","pinyin":"Zhège xiǎoháir hěn kě''ài.","tg":"Ин кӯдак хеле зебо аст."}]'::jsonb),
('c09b9c06-aadf-4438-9ccc-a4e354c28154'::uuid, '[{"hanzi":"我小时候住在农村。","pinyin":"Wǒ xiǎoshíhou zhù zài nóngcūn.","tg":"Ман дар кӯдакӣ дар деҳа зиндагӣ мекардам."}]'::jsonb),
('a60910dd-8973-49fc-a8a3-8404cd41df15'::uuid, '[{"hanzi":"我一下课就回家。","pinyin":"Wǒ yí xiàkè jiù huí jiā.","tg":"Ҳамин ки дарс тамом шуд, ман ба хона меравам."}]'::jsonb),
('8e5d09ef-f65d-41dd-ae17-f4bdc5f06580'::uuid, '[{"hanzi":"学校在商店的左边。","pinyin":"Xuéxiào zài shāngdiàn de zuǒbian.","tg":"Мактаб дар тарафи чапи мағоза аст."}]'::jsonb),
('f2025244-ebbc-4180-879f-16bbac5bb80e'::uuid, '[{"hanzi":"邮局在左边。","pinyin":"Yóujú zài zuǒbian.","tg":"Почта дар тарафи чап аст."}]'::jsonb),
('0f5a3207-2d3a-420e-bf1b-ca2168fe097e'::uuid, '[{"hanzi":"我已经吃过饭了。","pinyin":"Wǒ yǐjīng chī guo fàn le.","tg":"Ман аллакай хӯрок хӯрдаам."}]'::jsonb),
('85041a37-6265-47d4-98bd-34dfac459c84'::uuid, '[{"hanzi":"我希望你明天来。","pinyin":"Wǒ xīwàng nǐ míngtiān lái.","tg":"Умедворам, ки ту пагоҳ меоӣ."}]'::jsonb),
('5de4161b-09e3-4852-b5e0-ce5ae954a990'::uuid, '[{"hanzi":"你能帮我吗？","pinyin":"Nǐ néng bāng wǒ ma?","tg":"Ту метавонӣ ба ман ёрӣ диҳӣ?"}]'::jsonb),
('cd93d9b5-166c-4804-86d7-5b8836527ab2'::uuid, '[{"hanzi":"请帮我拿一下书。","pinyin":"Qǐng bāng wǒ ná yíxià shū.","tg":"Лутфан, ба ман китобро диҳед."}]'::jsonb),
('f3d9d113-accd-4382-a454-b411f6eb82ff'::uuid, '[{"hanzi":"我的床很舒服。","pinyin":"Wǒ de chuáng hěn shūfu.","tg":"Кати ман хеле роҳат аст."}]'::jsonb),
('97511929-7e1f-450d-8f51-04341e67911b'::uuid, '[{"hanzi":"我们八点开始上课。","pinyin":"Wǒmen bā diǎn kāishǐ shàngkè.","tg":"Мо соати ҳашт дарсро оғоз мекунем."}]'::jsonb),
('54b41161-5344-4489-b92d-072927123c6a'::uuid, '[{"hanzi":"下星期一我们开学。","pinyin":"Xià xīngqīyī wǒmen kāixué.","tg":"Душанбеи ҳафтаи оянда соли таҳсил оғоз мешавад."}]'::jsonb),
('a71a156b-ff71-42f1-a181-38e0ae5a2c66'::uuid, '[{"hanzi":"请一直往前走。","pinyin":"Qǐng yìzhí wǎng qián zǒu.","tg":"Лутфан, рост ба пеш ҳаракат кунед."}]'::jsonb),
('bc097d33-1afc-4269-b06d-986d264b4d8a'::uuid, '[{"hanzi":"他跑得很快。","pinyin":"Tā pǎo de hěn kuài.","tg":"Ӯ хеле тез медавад."}]'::jsonb),
('790e95af-3552-4b4a-93f8-19ba92b062fb'::uuid, '[{"hanzi":"我忘了他的名字。","pinyin":"Wǒ wàng le tā de míngzi.","tg":"Ман номи ӯро фаромӯш кардам."}]'::jsonb),
('eb9bb2b5-d376-44c9-913b-efe2619a6ca1'::uuid, '[{"hanzi":"请快一点儿！","pinyin":"Qǐng kuài yìdiǎnr!","tg":"Лутфан, каме тезтар!"}]'::jsonb),
('242a096d-5b5b-4e5f-9ae2-f545b8cfe271'::uuid, '[{"hanzi":"祝你生日快乐！","pinyin":"Zhù nǐ shēngrì kuàilè!","tg":"Зодрӯзат муборак!"}]'::jsonb),
('680bdfe3-671c-445e-9b3c-f70c4be6c4be'::uuid, '[{"hanzi":"火车快要来了。","pinyin":"Huǒchē kuàiyào lái le.","tg":"Қатора ҳозир меояд."}]'::jsonb),
('7992dac9-495e-4bfa-acdc-53973d2673d5'::uuid, '[{"hanzi":"这个词是什么意思？","pinyin":"Zhège cí shì shénme yìsi?","tg":"Маънои ин калима чист?"}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
