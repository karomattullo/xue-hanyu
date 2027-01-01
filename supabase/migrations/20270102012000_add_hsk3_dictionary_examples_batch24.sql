-- HSK 3 dictionary example sentences, batch 24
with data(id,examples) as (values
('048d111e-2b61-4c19-9109-b81587fa7e3e'::uuid, '[{"hanzi":"你可以选择自己喜欢的学习方法。","pinyin":"Nǐ kěyǐ xuǎnzé zìjǐ xǐhuan de xuéxí fāngfǎ.","tg":"Ту метавонӣ усули омӯзиши писандидаатро интихоб кунӣ."}]'::jsonb),
('2e20d0ca-2dfb-43bd-a3e6-0018fbc0bf4c'::uuid, '[{"hanzi":"学习汉语时，我常常遇到新问题。","pinyin":"Xuéxí Hànyǔ shí, wǒ chángcháng yùdào xīn wèntí.","tg":"Ҳангоми омӯзиши забони чинӣ ман аксар вақт бо масъалаҳои нав рӯ ба рӯ мешавам."}]'::jsonb),
('cd68db1b-16dd-42bf-95ad-6c80f3c607a7'::uuid, '[{"hanzi":"昨天我在商店遇见了老朋友。","pinyin":"Zuótiān wǒ zài shāngdiàn yùjiàn le lǎo péngyou.","tg":"Дирӯз ман дар мағоза бо дӯсти деринаам вохӯрдам."}]'::jsonb),
('396f5f23-f2b3-4d7e-99ad-3fb9269eb3b4'::uuid, '[{"hanzi":"请把这篇课文再读一遍。","pinyin":"Qǐng bǎ zhè piān kèwén zài dú yí biàn.","tg":"Лутфан, ин матни дарсиро боз як маротиба хонед."}]'::jsonb),
('62aaa8bf-4b83-43ab-8049-ebfb0ecdae23'::uuid, '[{"hanzi":"我给老师发了一封邮件。","pinyin":"Wǒ gěi lǎoshī fā le yì fēng yóujiàn.","tg":"Ман ба омӯзгор як паёми электронӣ фиристодам."}]'::jsonb),
('59e6104c-c9c1-40d0-8d79-29d60a04fee5'::uuid, '[{"hanzi":"请把文件发到我的邮箱。","pinyin":"Qǐng bǎ wénjiàn fā dào wǒ de yóuxiāng.","tg":"Лутфан, файлро ба почтаи электронии ман фиристед."}]'::jsonb),
('f659ad23-5840-4294-936f-ec1e3abf560d'::uuid, '[{"hanzi":"我们的邻居很友好。","pinyin":"Wǒmen de línjū hěn yǒuhǎo.","tg":"Ҳамсояҳои мо хеле дӯстонаанд."}]'::jsonb),
('9100a3c6-8c62-41d5-9fe3-d1130e96aabd'::uuid, '[{"hanzi":"公共场所禁止向未成年人出售酒。","pinyin":"Gōnggòng chǎngsuǒ jìnzhǐ xiàng wèichéngnián rén chūshòu jiǔ.","tg":"Дар ҷойҳои ҷамъиятӣ фурӯхтани нӯшокиҳои спиртӣ ба ноболиғон манъ аст."}]'::jsonb),
('4e1d5a71-751b-4827-a557-901e92ab41da'::uuid, '[{"hanzi":"按时完成作业很重要。","pinyin":"Ànshí wánchéng zuòyè hěn zhòngyào.","tg":"Сари вақт иҷро кардани вазифаи хонагӣ муҳим аст."}]'::jsonb),
('ac4c5c97-7f36-4038-970d-7bb3a5173877'::uuid, '[{"hanzi":"请用铅笔写下答案。","pinyin":"Qǐng yòng qiānbǐ xiě xià dá''àn.","tg":"Лутфан, ҷавобро бо қалами одӣ нависед."}]'::jsonb),
('650355a5-8152-4bb7-8da6-b6c951a75237'::uuid, '[{"hanzi":"这家银行九点开始营业。","pinyin":"Zhè jiā yínháng jiǔ diǎn kāishǐ yíngyè.","tg":"Ин бонк соати нӯҳ ба кор оғоз мекунад."}]'::jsonb),
('da0108e9-e913-4f49-84e3-e7c29f220e25'::uuid, '[{"hanzi":"我用银行卡付了书的钱。","pinyin":"Wǒ yòng yínhángkǎ fù le shū de qián.","tg":"Ман пули китобро бо корти бонкӣ пардохт кардам."}]'::jsonb),
('879c2568-118b-4ae2-9c69-3df89701a04b'::uuid, '[{"hanzi":"每天散步也是一种锻炼。","pinyin":"Měitiān sànbù yě shì yì zhǒng duànliàn.","tg":"Ҳар рӯз сайругашт кардан низ як навъи машқ аст."}]'::jsonb),
('61ceaa6c-a09a-4786-8c4b-a43c8ab31d59'::uuid, '[{"hanzi":"春天到了，树上长出了新叶子。","pinyin":"Chūntiān dào le, shù shàng zhǎng chū le xīn yèzi.","tg":"Баҳор омад ва дар дарахтон баргҳои нав рӯиданд."}]'::jsonb),
('fc170a44-d171-4279-848e-a03f6e0dd1fe'::uuid, '[{"hanzi":"王阿姨每天早上去公园散步。","pinyin":"Wáng āyí měitiān zǎoshang qù gōngyuán sànbù.","tg":"Холаи Ван ҳар саҳар ба боғ барои сайругашт меравад."}]'::jsonb),
('852d3bc1-e2d1-429f-af49-99d397caf25a'::uuid, '[{"hanzi":"学校附近有一个公共汽车站。","pinyin":"Xuéxiào fùjìn yǒu yí ge gōnggòng qìchē zhàn.","tg":"Дар наздикии мактаб як истгоҳи автобус ҳаст."}]'::jsonb),
('7e449199-f076-4d97-9f28-aba12763a4e6'::uuid, '[{"hanzi":"除了汉语，我还学习英语。","pinyin":"Chúle Hànyǔ, wǒ hái xuéxí Yīngyǔ.","tg":"Ғайр аз забони чинӣ, ман забони англисиро низ меомӯзам."}]'::jsonb),
('20c6d0f4-fcec-45ea-b4ba-ee81f2ca139b'::uuid, '[{"hanzi":"这道题有点儿难，但是我会努力。","pinyin":"Zhè dào tí yǒudiǎnr nán, dànshì wǒ huì nǔlì.","tg":"Ин савол каме душвор аст, аммо ман кӯшиш мекунам."}]'::jsonb),
('ac98bc1f-2b31-4d3d-b250-d066d1fcc80a'::uuid, '[{"hanzi":"外面传来的声音很难听。","pinyin":"Wàimiàn chuán lái de shēngyīn hěn nántīng.","tg":"Садое, ки аз берун меояд, хеле нофорам аст."}]'::jsonb),
('5c83cfdb-55be-44c0-9212-362804ca45c4'::uuid, '[{"hanzi":"这张桌子旧了，表面有些难看。","pinyin":"Zhè zhāng zhuōzi jiù le, biǎomiàn yǒuxiē nánkàn.","tg":"Ин миз кӯҳна шудааст ва рӯйи он каме нохушнамо аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
