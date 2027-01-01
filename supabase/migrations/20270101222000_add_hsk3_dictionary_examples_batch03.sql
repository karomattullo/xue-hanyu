-- HSK 3 dictionary example sentences, batch 03
with data(id,examples) as (values
('5ad7fcd2-17e1-4a6c-8c95-be0a8d0422c8'::uuid, '[{"hanzi":"我们学校有一个很大的体育馆。","pinyin":"Wǒmen xuéxiào yǒu yí ge hěn dà de tǐyùguǎn.","tg":"Дар мактаби мо як толори варзишии хеле калон ҳаст."}]'::jsonb),
('44be9f6e-af42-4846-92fb-67a9793643ee'::uuid, '[{"hanzi":"我做完作业以后去看电视。","pinyin":"Wǒ zuòwán zuòyè yǐhòu qù kàn diànshì.","tg":"Баъди вазифаи хонагиро тамом кардан телевизор тамошо мекунам."}]'::jsonb),
('453c42a0-c241-4526-97a8-34fa9b8f6810'::uuid, '[{"hanzi":"我昨天给朋友写了一封信。","pinyin":"Wǒ zuótiān gěi péngyou xiě le yì fēng xìn.","tg":"Ман дирӯз ба дӯстам як нома навиштам."}]'::jsonb),
('550640ba-5120-4f05-ad86-73fabd2c4584'::uuid, '[{"hanzi":"他用信用卡买了一台电脑。","pinyin":"Tā yòng xìnyòngkǎ mǎi le yì tái diànnǎo.","tg":"Ӯ бо корти бонкӣ як компютер харид."}]'::jsonb),
('c7fd8e90-7c4b-4c28-9d2a-d738b2bcb7e6'::uuid, '[{"hanzi":"我可以借你的词典用一下吗？","pinyin":"Wǒ kěyǐ jiè nǐ de cídiǎn yòng yíxià ma?","tg":"Метавонам луғати туро каме ба қарз гирам?"}]'::jsonb),
('d0b2d361-7f25-46bf-b4fc-1b3eb71d91c9'::uuid, '[{"hanzi":"假期我们打算去北京旅游。","pinyin":"Jiàqī wǒmen dǎsuàn qù Běijīng lǚyóu.","tg":"Дар таътил мо ният дорем ба Пекин саёҳат кунем."}]'::jsonb),
('e5e4f0ac-7ec4-43c3-9122-85c0160bcc32'::uuid, '[{"hanzi":"星期天我去老师家做客。","pinyin":"Xīngqītiān wǒ qù lǎoshī jiā zuòkè.","tg":"Рӯзи якшанбе ман ба хонаи омӯзгор меҳмонӣ меравам."}]'::jsonb),
('af9a698e-cc10-4cc3-8db0-d5658bd2c73d'::uuid, '[{"hanzi":"每天运动对身体健康有好处。","pinyin":"Měitiān yùndòng duì shēntǐ jiànkāng yǒu hǎochu.","tg":"Ҳар рӯз варзиш кардан барои саломатии бадан фоида дорад."}]'::jsonb),
('a1758090-40a9-44b7-ae51-7b58ab3c0f2e'::uuid, '[{"hanzi":"妹妹长得很像妈妈。","pinyin":"Mèimei zhǎng de hěn xiàng māma.","tg":"Хоҳари хурдиам ба модар хеле монанд аст."}]'::jsonb),
('9e42604d-34d6-4a76-9efb-23009c11ae35'::uuid, '[{"hanzi":"我们先吃饭，然后去学校。","pinyin":"Wǒmen xiān chīfàn, ránhòu qù xuéxiào.","tg":"Мо аввал хӯрок мехӯрем, баъд ба мактаб меравем."}]'::jsonb),
('2348afad-342d-4302-bf20-41b4944ed7b3'::uuid, '[{"hanzi":"孩子们正在公园里玩儿。","pinyin":"Háizimen zhèngzài gōngyuán lǐ wánr.","tg":"Кӯдакон дар боғ бозӣ карда истодаанд."}]'::jsonb),
('bf9e7a6d-da23-46ac-a405-3ed6bffe81b7'::uuid, '[{"hanzi":"这个西瓜有五公斤重。","pinyin":"Zhège xīguā yǒu wǔ gōngjīn zhòng.","tg":"Вазни ин тарбуз панҷ килограмм аст."}]'::jsonb),
('eec93eed-22f3-45da-885a-e62fceb41b5c'::uuid, '[{"hanzi":"出门以前请关好门。","pinyin":"Chūmén yǐqián qǐng guān hǎo mén.","tg":"Пеш аз баромадан, лутфан дарро маҳкам кунед."}]'::jsonb),
('e670c202-c00c-45f5-b33a-03f5cac26df0'::uuid, '[{"hanzi":"老师给我们讲了一个关于中国文化的故事。","pinyin":"Lǎoshī gěi wǒmen jiǎng le yí ge guānyú Zhōngguó wénhuà de gùshi.","tg":"Омӯзгор ба мо дар бораи фарҳанги Чин як ҳикоя нақл кард."}]'::jsonb),
('c8868f64-5605-46e7-ad16-376045088017'::uuid, '[{"hanzi":"父母很关心孩子的学习。","pinyin":"Fùmǔ hěn guānxīn háizi de xuéxí.","tg":"Падару модар ба таҳсили фарзандон хеле ғамхорӣ мекунанд."}]'::jsonb),
('bfecc939-653b-4dd7-9397-72ec25a2aee3'::uuid, '[{"hanzi":"睡觉以前我会把手机关机。","pinyin":"Shuìjiào yǐqián wǒ huì bǎ shǒujī guānjī.","tg":"Пеш аз хоб ман телефони мобилиамро хомӯш мекунам."}]'::jsonb),
('d442f58c-e0f3-4025-8ffb-f3e8c0a9df1a'::uuid, '[{"hanzi":"很多学生都关注这个学习网站。","pinyin":"Hěn duō xuésheng dōu guānzhù zhège xuéxí wǎngzhàn.","tg":"Бисёр донишҷӯён ин сомонаи омӯзиширо пайгирӣ мекунанд."}]'::jsonb),
('0da39118-560e-439d-9391-faf83eeb3678'::uuid, '[{"hanzi":"我和同学的关系很好。","pinyin":"Wǒ hé tóngxué de guānxì hěn hǎo.","tg":"Муносибати ман бо ҳамсинфонам хеле хуб аст."}]'::jsonb),
('1eb87a57-8b50-44e7-8270-1a58c9214bc2'::uuid, '[{"hanzi":"我对学习汉语很有兴趣。","pinyin":"Wǒ duì xuéxí Hànyǔ hěn yǒu xìngqù.","tg":"Ман ба омӯзиши забони чинӣ шавқи зиёд дорам."}]'::jsonb),
('a1697313-306a-4ca1-811d-294809766735'::uuid, '[{"hanzi":"除了汉语，我还学习其他语言。","pinyin":"Chúle Hànyǔ, wǒ hái xuéxí qítā yǔyán.","tg":"Ғайр аз забони чинӣ, ман забонҳои дигарро низ меомӯзам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
