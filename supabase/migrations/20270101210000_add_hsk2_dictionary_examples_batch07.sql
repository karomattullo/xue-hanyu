-- HSK 2 dictionary example sentences, batch 07
with data(id,examples) as (values
('8beca09f-3811-4d50-8f9e-f74d7a223eab'::uuid, '[{"hanzi":"我喜欢白色的衣服。","pinyin":"Wǒ xǐhuan báisè de yīfu.","tg":"Ман либоси сафедро дӯст медорам."}]'::jsonb),
('5aaae163-8698-4bc4-9dac-12b37ba791a3'::uuid, '[{"hanzi":"她的眼睛很漂亮。","pinyin":"Tā de yǎnjing hěn piàoliang.","tg":"Чашмони ӯ хеле зебоанд."}]'::jsonb),
('251d70ff-4851-4e77-b50d-f49f197ebb88'::uuid, '[{"hanzi":"他坐着看书。","pinyin":"Tā zuòzhe kàn shū.","tg":"Ӯ нишаста китоб мехонад."}]'::jsonb),
('9a304298-0bdc-45e1-b241-ca66784ec487'::uuid, '[{"hanzi":"我买了两张电影票。","pinyin":"Wǒ mǎi le liǎng zhāng diànyǐng piào.","tg":"Ман ду чиптаи кино харидам."}]'::jsonb),
('ddf94f79-37e2-4e99-9866-2e2fb96a1c8b'::uuid, '[{"hanzi":"我家离学校很近。","pinyin":"Wǒ jiā lí xuéxiào hěn jìn.","tg":"Хонаи ман аз мактаб хеле наздик аст."}]'::jsonb),
('c41c1357-aacb-4f13-915e-863632bdbea5'::uuid, '[{"hanzi":"请在车站等我。","pinyin":"Qǐng zài chēzhàn děng wǒ.","tg":"Лутфан, дар истгоҳ маро интизор шав."}]'::jsonb),
('386bce03-a4b2-418d-bcfa-7ce4a91e6630'::uuid, '[{"hanzi":"孩子们开心地笑了。","pinyin":"Háizimen kāixīn de xiào le.","tg":"Кӯдакон бо хурсандӣ хандиданд."}]'::jsonb),
('fede8a1c-2520-4ec2-b93f-5af07a7e9d98'::uuid, '[{"hanzi":"请给我一支笔。","pinyin":"Qǐng gěi wǒ yì zhī bǐ.","tg":"Лутфан, ба ман як ручка диҳед."}]'::jsonb),
('e2b253a2-b4aa-4c09-8cd9-6eda27fbdbeb'::uuid, '[{"hanzi":"我在学校门口等你。","pinyin":"Wǒ zài xuéxiào ménkǒu děng nǐ.","tg":"Ман туро назди дарвозаи мактаб интизор мешавам."}]'::jsonb),
('774697b6-9b30-47fd-b584-7de2a753bcd8'::uuid, '[{"hanzi":"我们下午打篮球。","pinyin":"Wǒmen xiàwǔ dǎ lánqiú.","tg":"Мо баъд аз нисфирӯзӣ баскетбол бозӣ мекунем."}]'::jsonb),
('8945d458-ce7e-40f9-a557-61221d71725f'::uuid, '[{"hanzi":"今天工作很累。","pinyin":"Jīntiān gōngzuò hěn lèi.","tg":"Имрӯз кор хеле хаста кард."}]'::jsonb),
('cb01f58b-462b-4e17-8715-441430da9888'::uuid, '[{"hanzi":"她喜欢红色的花。","pinyin":"Tā xǐhuan hóngsè de huā.","tg":"Ӯ гулҳои сурхро дӯст медорад."}]'::jsonb),
('6930fcec-dce7-48a8-b0a3-f9fe44f52aeb'::uuid, '[{"hanzi":"我早上喜欢喝红茶。","pinyin":"Wǒ zǎoshang xǐhuan hē hóngchá.","tg":"Ман саҳар чойи сиёҳ нӯшиданро дӯст медорам."}]'::jsonb),
('66ab3b56-80c3-4e61-a60d-de17dae16485'::uuid, '[{"hanzi":"我经常去图书馆。","pinyin":"Wǒ jīngcháng qù túshūguǎn.","tg":"Ман зуд-зуд ба китобхона меравам."}]'::jsonb),
('5555ba6a-9d0c-47f6-a841-0af75a797b9a'::uuid, '[{"hanzi":"我有一个绿色的书包。","pinyin":"Wǒ yǒu yí ge lǜsè de shūbāo.","tg":"Ман як сумкаи сабзи мактабӣ дорам."}]'::jsonb),
('ded75b1f-4996-4fc9-bf1e-25d806f14f5d'::uuid, '[{"hanzi":"爸爸喜欢喝绿茶。","pinyin":"Bàba xǐhuan hē lǜchá.","tg":"Падар чойи сабз нӯшиданро дӯст медорад."}]'::jsonb),
('e94110b7-7739-4c98-a776-e8fdde1fe291'::uuid, '[{"hanzi":"我在网上学习汉语。","pinyin":"Wǒ zài wǎngshang xuéxí Hànyǔ.","tg":"Ман дар интернет забони чиниро меомӯзам."}]'::jsonb),
('2cb86279-4e40-4caa-9a1f-14e33c5220f7'::uuid, '[{"hanzi":"我明天要考汉语。","pinyin":"Wǒ míngtiān yào kǎo Hànyǔ.","tg":"Ман пагоҳ аз забони чинӣ имтиҳон месупорам."}]'::jsonb),
('f48df915-736f-4d8f-a73b-b8395e11ee5e'::uuid, '[{"hanzi":"明天我们有汉语考试。","pinyin":"Míngtiān wǒmen yǒu Hànyǔ kǎoshì.","tg":"Пагоҳ мо имтиҳони забони чинӣ дорем."}]'::jsonb),
('5809dc9f-4ff6-41e7-be5a-881abf2c0bef'::uuid, '[{"hanzi":"我不吃牛肉，只吃鸡肉。","pinyin":"Wǒ bù chī niúròu, zhǐ chī jīròu.","tg":"Ман гӯшти гов намехӯрам, танҳо гӯшти мурғ мехӯрам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
