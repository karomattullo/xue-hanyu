-- HSK 3 dictionary example sentences, batch 20
with data(id,examples) as (values
('559b6e28-147b-4bc4-b289-61d91c0f1141'::uuid, '[{"hanzi":"我每天练习写汉字。","pinyin":"Wǒ měitiān liànxí xiě Hànzì.","tg":"Ман ҳар рӯз навиштани иероглифҳоро машқ мекунам."}]'::jsonb),
('8cd838f0-bcbe-417a-b1f2-dd3d6bbd67b4'::uuid, '[{"hanzi":"老师让我们做听力练习。","pinyin":"Lǎoshī ràng wǒmen zuò tīnglì liànxí.","tg":"Омӯзгор ба мо машқи шунавоӣ дод."}]'::jsonb),
('6dd79a7b-ed78-4952-962f-979d1dc79788'::uuid, '[{"hanzi":"我终于完成了今天的作业。","pinyin":"Wǒ zhōngyú wánchéng le jīntiān de zuòyè.","tg":"Ман ниҳоят вазифаи имрӯзаамро анҷом додам."}]'::jsonb),
('d85fbad6-b999-4b1b-bbc7-0fb35e6da102'::uuid, '[{"hanzi":"经理正在办公室开会。","pinyin":"Jīnglǐ zhèngzài bàngōngshì kāihuì.","tg":"Мудир ҳоло дар идора маҷлис дорад."}]'::jsonb),
('2ca3acfc-3f3c-4c00-8528-8ad5af208bdb'::uuid, '[{"hanzi":"我每天上学都经过这家商店。","pinyin":"Wǒ měitiān shàngxué dōu jīngguò zhè jiā shāngdiàn.","tg":"Ман ҳар рӯз ҳангоми ба мактаб рафтан аз назди ин мағоза мегузарам."}]'::jsonb),
('7c55ee80-7e49-4726-a100-3e4d50314810'::uuid, '[{"hanzi":"他们打算明年结婚。","pinyin":"Tāmen dǎsuàn míngnián jiéhūn.","tg":"Онҳо ният доранд, ки соли оянда издивоҷ кунанд."}]'::jsonb),
('e289c263-86c4-4481-81cc-2c5bc3caf1a3'::uuid, '[{"hanzi":"会议下午三点结束。","pinyin":"Huìyì xiàwǔ sān diǎn jiéshù.","tg":"Маҷлис соати сеи баъд аз нисфирӯзӣ анҷом меёбад."}]'::jsonb),
('9f11380c-971e-4d20-ad56-e0fffae3fc8a'::uuid, '[{"hanzi":"我哥哥周末常常打网球。","pinyin":"Wǒ gēge zhōumò chángcháng dǎ wǎngqiú.","tg":"Бародари калониам рӯзҳои истироҳат аксар вақт теннис бозӣ мекунад."}]'::jsonb),
('91a10881-90d2-4a53-a55c-0f953439e6a1'::uuid, '[{"hanzi":"这个网站有很多汉语学习资料。","pinyin":"Zhège wǎngzhàn yǒu hěn duō Hànyǔ xuéxí zīliào.","tg":"Дар ин сомона маводи зиёди омӯзиши забони чинӣ ҳаст."}]'::jsonb),
('453c12e6-f2c5-4059-be81-cb612650a3b9'::uuid, '[{"hanzi":"山上有一群羊。","pinyin":"Shān shàng yǒu yì qún yáng.","tg":"Дар кӯҳ як рама гӯсфанд ҳаст."}]'::jsonb),
('8ab06bd1-abdb-45e0-bd08-65e7f2858339'::uuid, '[{"hanzi":"放学后我们一起打羽毛球。","pinyin":"Fàngxué hòu wǒmen yìqǐ dǎ yǔmáoqiú.","tg":"Пас аз дарс мо якҷоя бадминтон бозӣ мекунем."}]'::jsonb),
('4272d248-8258-4a73-a512-0c9063d632af'::uuid, '[{"hanzi":"这座老房子有一百多年了。","pinyin":"Zhè zuò lǎo fángzi yǒu yìbǎi duō nián le.","tg":"Ин хонаи кӯҳна зиёда аз садсола аст."}]'::jsonb),
('0da57ccf-9b74-4358-b080-109d62864fab'::uuid, '[{"hanzi":"公园里有很多老人在散步。","pinyin":"Gōngyuán lǐ yǒu hěn duō lǎorén zài sànbù.","tg":"Дар боғ пиронсолони зиёде сайругашт мекунанд."}]'::jsonb),
('db6deb27-3466-4e1f-a31f-8ef06c9141d5'::uuid, '[{"hanzi":"这家饭店的菜很好吃，而且不贵。","pinyin":"Zhè jiā fàndiàn de cài hěn hǎochī, érqiě bú guì.","tg":"Таомҳои ин тарабхона хеле болаззатанд ва илова бар ин гарон нестанд."}]'::jsonb),
('42528453-2fb7-449c-9f9c-a6563f03aae7'::uuid, '[{"hanzi":"小兔子的耳朵很长。","pinyin":"Xiǎo tùzi de ěrduo hěn cháng.","tg":"Гӯшҳои харгӯшаки хурд хеле дарозанд."}]'::jsonb),
('d6fd4e96-a699-48f1-bea3-864c387420c4'::uuid, '[{"hanzi":"坐车的时候，我喜欢戴耳机听音乐。","pinyin":"Zuò chē de shíhou, wǒ xǐhuan dài ěrjī tīng yīnyuè.","tg":"Ҳангоми сафар бо нақлиёт ман бо гӯшмонак мусиқӣ гӯш карданро дӯст медорам."}]'::jsonb),
('7785d4e7-ebfb-4af3-80fc-0787e5417b9b'::uuid, '[{"hanzi":"我们常常聊学习和生活。","pinyin":"Wǒmen chángcháng liáo xuéxí hé shēnghuó.","tg":"Мо аксар вақт дар бораи таҳсил ва зиндагӣ суҳбат мекунем."}]'::jsonb),
('63715e46-1daf-4f2b-a9d9-75658ad50ec0'::uuid, '[{"hanzi":"晚饭以后，家人坐在一起聊天儿。","pinyin":"Wǎnfàn yǐhòu, jiārén zuò zài yìqǐ liáotiānr.","tg":"Пас аз шом аҳли оила якҷоя нишаста суҳбат мекунанд."}]'::jsonb),
('59eab744-eca4-4be5-9c5c-c0cfcdfdfe40'::uuid, '[{"hanzi":"这个孩子很聪明，也很努力。","pinyin":"Zhège háizi hěn cōngmíng, yě hěn nǔlì.","tg":"Ин кӯдак доно аст ва бисёр кӯшиш мекунад."}]'::jsonb),
('11e69ed9-3437-4d65-8e45-227c06267cc2'::uuid, '[{"hanzi":"故事里的小猪胖乎乎的，很可爱。","pinyin":"Gùshi lǐ de xiǎo zhū pànghūhū de, hěn kě''ài.","tg":"Хукбачаи қаҳрамони ҳикоя пурраҳаки зебо аст."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
