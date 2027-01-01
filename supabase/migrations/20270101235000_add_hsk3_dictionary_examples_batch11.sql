-- HSK 3 dictionary example sentences, batch 11
with data(id,examples) as (values
('acc288d6-d3bf-42fe-bc32-ad5ef62849f6'::uuid, '[{"hanzi":"这座山很高，山顶上有雪。","pinyin":"Zhè zuò shān hěn gāo, shāndǐng shàng yǒu xuě.","tg":"Ин кӯҳ хеле баланд аст ва дар қуллааш барф ҳаст."}]'::jsonb),
('eb05902d-c5cf-4779-8c60-642474d44099'::uuid, '[{"hanzi":"我们公司星期一到星期五工作。","pinyin":"Wǒmen gōngsī xīngqīyī dào xīngqīwǔ gōngzuò.","tg":"Ширкати мо аз рӯзи душанбе то ҷумъа кор мекунад."}]'::jsonb),
('3d13714b-e789-458a-8b0b-27515afff864'::uuid, '[{"hanzi":"这两个答案差得不多。","pinyin":"Zhè liǎng ge dá''àn chà de bù duō.","tg":"Фарқи ин ду ҷавоб зиёд нест."}]'::jsonb),
('df069c6d-9c4e-4003-9567-534998304246'::uuid, '[{"hanzi":"我们俩的年龄差不多。","pinyin":"Wǒmen liǎ de niánlíng chàbuduō.","tg":"Синну соли мо тақрибан якхела аст."}]'::jsonb),
('a7a8266d-b54d-4891-b214-3b6112ba52c6'::uuid, '[{"hanzi":"这个市有很多公园。","pinyin":"Zhège shì yǒu hěn duō gōngyuán.","tg":"Дар ин шаҳр боғҳои зиёд ҳастанд."}]'::jsonb),
('4c9fc0f8-2859-42e2-b885-cb59e653a9f2'::uuid, '[{"hanzi":"出门的时候别忘了带雨伞。","pinyin":"Chūmén de shíhou bié wàng le dài yǔsǎn.","tg":"Ҳангоми баромадан гирифтани чатрро фаромӯш накун."}]'::jsonb),
('02b1ff6a-25a8-4c59-9f85-2c2de93ed1ba'::uuid, '[{"hanzi":"谢谢你帮助我学习汉语。","pinyin":"Xièxie nǐ bāngzhù wǒ xuéxí Hànyǔ.","tg":"Ташаккур, ки ба ман дар омӯзиши забони чинӣ кӯмак мекунӣ."}]'::jsonb),
('6bbf0220-f7ae-4344-8547-57488ecf2bb5'::uuid, '[{"hanzi":"他常来这家图书馆看书。","pinyin":"Tā cháng lái zhè jiā túshūguǎn kàn shū.","tg":"Ӯ зуд-зуд ба ин китобхона барои хондани китоб меояд."}]'::jsonb),
('20e59579-e3dd-4e1b-9987-db181c043ad9'::uuid, '[{"hanzi":"我常常和朋友一起打篮球。","pinyin":"Wǒ chángcháng hé péngyou yìqǐ dǎ lánqiú.","tg":"Ман аксар вақт бо дӯстонам баскетбол бозӣ мекунам."}]'::jsonb),
('08046818-6d35-4d35-9997-e58dd1f0b11c'::uuid, '[{"hanzi":"这是一本学生常用的汉语词典。","pinyin":"Zhè shì yì běn xuésheng chángyòng de Hànyǔ cídiǎn.","tg":"Ин луғати чинӣ аст, ки хонандагон бисёр истифода мебаранд."}]'::jsonb),
('605a6b6c-2729-4b09-8270-ea6c82aeac6d'::uuid, '[{"hanzi":"这种水果在夏天很常见。","pinyin":"Zhè zhǒng shuǐguǒ zài xiàtiān hěn chángjiàn.","tg":"Ин навъи мева дар тобистон хеле маъмул аст."}]'::jsonb),
('df76ca34-f4fe-4d37-ac5f-81b051b6a1fd'::uuid, '[{"hanzi":"爸爸每天在办公室工作。","pinyin":"Bàba měitiān zài bàngōngshì gōngzuò.","tg":"Падар ҳар рӯз дар идора кор мекунад."}]'::jsonb),
('d5763730-2a9c-4d1d-b73a-cccfbb0d4d06'::uuid, '[{"hanzi":"请把桌子擦干净。","pinyin":"Qǐng bǎ zhuōzi cā gānjìng.","tg":"Лутфан, мизро тоза кунед."}]'::jsonb),
('c7990472-9b9e-4d47-b506-01fd1163303c'::uuid, '[{"hanzi":"我平时喜欢听中文歌曲。","pinyin":"Wǒ píngshí xǐhuan tīng Zhōngwén gēqǔ.","tg":"Ман одатан сурудҳои чиниро гӯш карданро дӯст медорам."}]'::jsonb),
('71af734c-7d28-4423-ad76-5169fb2d90a8'::uuid, '[{"hanzi":"我妹妹今年上三年级。","pinyin":"Wǒ mèimei jīnnián shàng sān niánjí.","tg":"Хоҳари хурдиам имсол дар синфи сеюм мехонад."}]'::jsonb),
('0ab1beb6-3ea9-49df-837f-8c2f70b71979'::uuid, '[{"hanzi":"年轻人应该多学习新知识。","pinyin":"Niánqīng rén yīnggāi duō xuéxí xīn zhīshi.","tg":"Ҷавонон бояд донишҳои навро бештар омӯзанд."}]'::jsonb),
('68374fbc-38bf-4122-a9ab-f63ac0523d71'::uuid, '[{"hanzi":"你应该早点儿休息。","pinyin":"Nǐ yīnggāi zǎodiǎnr xiūxi.","tg":"Ту бояд каме барвақттар истироҳат кунӣ."}]'::jsonb),
('61e3b07c-75ba-4c19-b573-772e7565d9c5'::uuid, '[{"hanzi":"经理正在办公室开会。","pinyin":"Jīnglǐ zhèngzài bàngōngshì kāihuì.","tg":"Мудир ҳоло дар идора маҷлис дорад."}]'::jsonb),
('6cb8995a-0071-44d0-bc66-074bac186ee0'::uuid, '[{"hanzi":"收到你的消息，我很开心。","pinyin":"Shōudào nǐ de xiāoxi, wǒ hěn kāixīn.","tg":"Паёми туро гирифта, хеле хурсанд шудам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
