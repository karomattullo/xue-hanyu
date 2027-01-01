-- HSK 3 dictionary example sentences, batch 17
with data(id,examples) as (values
('0fc543d0-7e18-405a-a401-c6536f73d8c4'::uuid, '[{"hanzi":"我对这次考试的成绩很满意。","pinyin":"Wǒ duì zhè cì kǎoshì de chéngjì hěn mǎnyì.","tg":"Ман аз натиҷаи ин имтиҳон хеле қаноатмандам."}]'::jsonb),
('b6d71f78-a288-4f04-b710-addd4454de75'::uuid, '[{"hanzi":"请把房间里的灯打开。","pinyin":"Qǐng bǎ fángjiān lǐ de dēng dǎkāi.","tg":"Лутфан, чароғи ҳуҷраро фурӯзон кунед."}]'::jsonb),
('bbfafe55-c8d6-4afc-b97d-7d8ee835723d'::uuid, '[{"hanzi":"这里的人非常热情。","pinyin":"Zhèlǐ de rén fēicháng rèqíng.","tg":"Одамони ин ҷо хеле меҳрубонанд."}]'::jsonb),
('dde710bd-da23-4ec0-8c70-11a1fb4010f7'::uuid, '[{"hanzi":"我先做作业，然后去运动。","pinyin":"Wǒ xiān zuò zuòyè, ránhòu qù yùndòng.","tg":"Ман аввал вазифаи хонагиро иҷро мекунам, баъд ба машқ меравам."}]'::jsonb),
('3318c634-1abe-46e6-8358-40b6a8476819'::uuid, '[{"hanzi":"请按照老师的要求完成作业。","pinyin":"Qǐng ànzhào lǎoshī de yāoqiú wánchéng zuòyè.","tg":"Лутфан, вазифаи хонагиро мувофиқи талаботи омӯзгор иҷро кунед."}]'::jsonb),
('36049467-c736-4cdd-8cf4-39b8da3c88b0'::uuid, '[{"hanzi":"这张照片是去年在北京拍的。","pinyin":"Zhè zhāng zhàopiàn shì qùnián zài Běijīng pāi de.","tg":"Ин акс соли гузашта дар Пекин гирифта шудааст."}]'::jsonb),
('5e5388fd-e00b-4fc1-815b-86cdef6d220f'::uuid, '[{"hanzi":"我们在公园门口照相吧。","pinyin":"Wǒmen zài gōngyuán ménkǒu zhàoxiàng ba.","tg":"Биёед дар назди даромадгоҳи боғ акс гирем."}]'::jsonb),
('650d93a5-bf23-447a-b683-54666dcddd23'::uuid, '[{"hanzi":"姐姐每天照顾生病的弟弟。","pinyin":"Jiějie měitiān zhàogù shēngbìng de dìdi.","tg":"Хоҳари калон ҳар рӯз аз бародари бемораш нигоҳубин мекунад."}]'::jsonb),
('db560c3d-46c3-4f06-bfd2-5bfa94cf4aac'::uuid, '[{"hanzi":"周末我们打算爬山。","pinyin":"Zhōumò wǒmen dǎsuàn páshān.","tg":"Рӯзи истироҳат мо ният дорем ба кӯҳ бароем."}]'::jsonb),
('3b89428d-d90c-4e1e-bd78-fe02b749cecc'::uuid, '[{"hanzi":"他的爱人是一位汉语老师。","pinyin":"Tā de àiren shì yí wèi Hànyǔ lǎoshī.","tg":"Ҳамсари ӯ омӯзгори забони чинӣ аст."}]'::jsonb),
('a6f87dea-eea6-43aa-896e-2ae58057a7c3'::uuid, '[{"hanzi":"每天早晚都要刷牙。","pinyin":"Měitiān zǎowǎn dōu yào shuā yá.","tg":"Ҳар рӯз субҳу шом бояд дандонҳоро шуст."}]'::jsonb),
('da20b262-1c74-4b37-8bbb-d096a2ff578d'::uuid, '[{"hanzi":"我的牙刷放在洗手间里。","pinyin":"Wǒ de yáshuā fàng zài xǐshǒujiān lǐ.","tg":"Чӯткаи дандоншӯии ман дар ҳаммом аст."}]'::jsonb),
('d3e135ca-9e50-4f6c-a24e-26228087ce7c'::uuid, '[{"hanzi":"农场里有几头牛。","pinyin":"Nóngchǎng lǐ yǒu jǐ tóu niú.","tg":"Дар ферма чанд сар гов ҳаст."}]'::jsonb),
('8b14a032-1a6e-43c1-b51d-26484936758e'::uuid, '[{"hanzi":"今天的天气特别好。","pinyin":"Jīntiān de tiānqì tèbié hǎo.","tg":"Ҳавои имрӯз махсусан хуб аст."}]'::jsonb),
('fdeea711-ba33-48dc-ae9f-00b02293aa38'::uuid, '[{"hanzi":"我们应该保护周围的环境。","pinyin":"Wǒmen yīnggāi bǎohù zhōuwéi de huánjìng.","tg":"Мо бояд муҳити атрофро ҳифз кунем."}]'::jsonb),
('b34fe54f-72f4-4833-8ab7-fb25480edb41'::uuid, '[{"hanzi":"我们班级有二十五名学生。","pinyin":"Wǒmen bānjí yǒu èrshíwǔ míng xuésheng.","tg":"Дар синфи мо бисту панҷ хонанда ҳаст."}]'::jsonb),
('fd48f621-af93-48cd-a1d4-20070bb0338b'::uuid, '[{"hanzi":"放学后，学生们在球场打篮球。","pinyin":"Fàngxué hòu, xuéshengmen zài qiúchǎng dǎ lánqiú.","tg":"Пас аз дарс хонандагон дар майдони варзишӣ баскетбол бозӣ мекунанд."}]'::jsonb),
('10d9ba1a-834a-4a6e-89d3-f4e34b678559'::uuid, '[{"hanzi":"桌子上有一个空瓶子。","pinyin":"Zhuōzi shàng yǒu yí ge kōng píngzi.","tg":"Дар рӯйи миз як шишаи холӣ ҳаст."}]'::jsonb),
('8814079b-0257-4590-afdf-950465aa79bb'::uuid, '[{"hanzi":"这个苹果又大又甜。","pinyin":"Zhège píngguǒ yòu dà yòu tián.","tg":"Ин себ ҳам калон асту ҳам ширин."}]'::jsonb),
('4fdde78c-c043-4420-8f16-b1841650942e'::uuid, '[{"hanzi":"他听了这个消息以后有点儿生气。","pinyin":"Tā tīng le zhège xiāoxi yǐhòu yǒudiǎnr shēngqì.","tg":"Ӯ баъди шунидани ин хабар каме хашмгин шуд."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
