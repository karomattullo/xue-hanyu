-- HSK 3 dictionary example sentences, batch 25
with data(id,examples) as (values
('e655eef8-94d6-4ba0-98cc-835ea0cbe9e2'::uuid, '[{"hanzi":"听到这个消息，她觉得很难过。","pinyin":"Tīngdào zhège xiāoxi, tā juéde hěn nánguò.","tg":"Ин хабарро шунида, ӯ хеле ғамгин шуд."}]'::jsonb),
('5aba4418-b705-4ef0-9371-964f01afc8f5'::uuid, '[{"hanzi":"老师帮助我们解决了这道难题。","pinyin":"Lǎoshī bāngzhù wǒmen jiějué le zhè dào nántí.","tg":"Омӯзгор ба мо дар ҳалли ин масъалаи душвор ёрӣ дод."}]'::jsonb),
('7592ea6e-e474-412c-97ce-ce5860850543'::uuid, '[{"hanzi":"下雨了，别忘了带雨衣。","pinyin":"Xiàyǔ le, bié wàng le dài yǔyī.","tg":"Борон борид, боронпӯшро гирифтанро фаромӯш накун."}]'::jsonb),
('466fc443-92a8-47f5-96ed-9d544e5f4d05'::uuid, '[{"hanzi":"学习一门语言需要耐心。","pinyin":"Xuéxí yì mén yǔyán xūyào nàixīn.","tg":"Омӯхтани забон сабрро талаб мекунад."}]'::jsonb),
('721b4a55-e93f-40ae-87b3-350a8a7a3d24'::uuid, '[{"hanzi":"老师面前放着一本书。","pinyin":"Lǎoshī miànqián fàngzhe yì běn shū.","tg":"Дар пеши омӯзгор як китоб гузошта шудааст."}]'::jsonb),
('3b734cf8-2aef-48c7-9b42-e115c08ac759'::uuid, '[{"hanzi":"进屋以前，请把鞋放在门口。","pinyin":"Jìn wū yǐqián, qǐng bǎ xié fàng zài ménkǒu.","tg":"Пеш аз ворид шудан ба хона, лутфан пойафзолро назди дар гузоред."}]'::jsonb),
('652d900a-07ad-4104-b4a7-b31179a2e9e7'::uuid, '[{"hanzi":"我做作业的时候喜欢听轻音乐。","pinyin":"Wǒ zuò zuòyè de shíhou xǐhuan tīng qīng yīnyuè.","tg":"Ҳангоми иҷрои вазифаи хонагӣ ман гӯш кардани мусиқии оромро дӯст медорам."}]'::jsonb),
('6135c4b0-d8c5-415d-8c7c-35442affacee'::uuid, '[{"hanzi":"请翻到课本第三十页。","pinyin":"Qǐng fān dào kèběn dì sānshí yè.","tg":"Лутфан, китоби дарсиро ба саҳифаи сиюм кушоед."}]'::jsonb),
('8d5a6622-08be-422e-bbc1-0ae4a43ae91a'::uuid, '[{"hanzi":"今天风很大，出门要小心。","pinyin":"Jīntiān fēng hěn dà, chūmén yào xiǎoxīn.","tg":"Имрӯз шамол сахт аст, ҳангоми берун рафтан эҳтиёт кунед."}]'::jsonb),
('9b89da5d-2db3-4867-bb42-6ac8282d064a'::uuid, '[{"hanzi":"冰箱里有几种饮料。","pinyin":"Bīngxiāng lǐ yǒu jǐ zhǒng yǐnliào.","tg":"Дар яхдон чанд навъи нӯшокӣ ҳаст."}]'::jsonb),
('5272e3a5-48af-47d2-a58c-c0bd6216fd0f'::uuid, '[{"hanzi":"我已经吃饱了，谢谢。","pinyin":"Wǒ yǐjīng chī bǎo le, xièxie.","tg":"Ман аллакай сер шудам, ташаккур."}]'::jsonb),
('c4403d8c-42ff-4656-9d1a-cdd42cafe8fc'::uuid, '[{"hanzi":"下课以后，我觉得有点儿饿。","pinyin":"Xiàkè yǐhòu, wǒ juéde yǒudiǎnr è.","tg":"Пас аз дарс каме гурусна шудам."}]'::jsonb),
('4bc0d400-73b9-456d-a875-bd013c73ba51'::uuid, '[{"hanzi":"桌子上有一串香蕉。","pinyin":"Zhuōzi shàng yǒu yí chuàn xiāngjiāo.","tg":"Дар рӯйи миз як даста банан ҳаст."}]'::jsonb),
('9fd909d5-3c17-43dd-a31f-94bcb3729e21'::uuid, '[{"hanzi":"这匹马跑得很快。","pinyin":"Zhè pǐ mǎ pǎo de hěn kuài.","tg":"Ин асп хеле тез медавад."}]'::jsonb),
('37ba915b-4aeb-4538-b6ae-76d2af9f3204'::uuid, '[{"hanzi":"电影马上就要开始了。","pinyin":"Diànyǐng mǎshàng jiù yào kāishǐ le.","tg":"Филм ҳозир сар мешавад."}]'::jsonb),
('730a2323-13ee-4d89-a6ef-73f54511ec66'::uuid, '[{"hanzi":"过马路以前要先看左右。","pinyin":"Guò mǎlù yǐqián yào xiān kàn zuǒyòu.","tg":"Пеш аз гузаштан аз роҳ аввал ба чапу рост нигоҳ кардан лозим аст."}]'::jsonb),
('b683d734-98c2-4491-be6c-ca8f060cad31'::uuid, '[{"hanzi":"周末我常常骑自行车去公园。","pinyin":"Zhōumò wǒ chángcháng qí zìxíngchē qù gōngyuán.","tg":"Рӯзҳои истироҳат ман аксар вақт бо велосипед ба боғ меравам."}]'::jsonb),
('4a5c446d-2e37-4dc0-9fe1-cd03a3512c51'::uuid, '[{"hanzi":"从这个城市坐高铁到北京很方便。","pinyin":"Cóng zhège chéngshì zuò gāotiě dào Běijīng hěn fāngbiàn.","tg":"Аз ин шаҳр бо қатораи баландсуръат ба Пекин рафтан хеле қулай аст."}]'::jsonb),
('6ebe7f8f-3fe4-42df-901f-bffa9b9ebec8'::uuid, '[{"hanzi":"奶奶在院子里养了几只鸡。","pinyin":"Nǎinai zài yuànzi lǐ yǎng le jǐ zhī jī.","tg":"Бибӣ дар ҳавлӣ чанд мурғ нигоҳ медорад."}]'::jsonb),
('f37a4e95-8011-4d3c-86c8-85afd20d7dca'::uuid, '[{"hanzi":"秋天的树叶慢慢变成黄色。","pinyin":"Qiūtiān de shùyè mànmàn biànchéng huángsè.","tg":"Баргҳои дарахтон дар тирамоҳ оҳиста зард мешаванд."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
