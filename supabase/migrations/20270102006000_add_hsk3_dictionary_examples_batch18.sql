-- HSK 3 dictionary example sentences, batch 18
with data(id,examples) as (values
('812673bb-383a-4ced-ac2d-8ed02bbc74f2'::uuid, '[{"hanzi":"我喜欢这里安静的生活。","pinyin":"Wǒ xǐhuan zhèlǐ ānjìng de shēnghuó.","tg":"Ман зиндагии ороми ин ҷоро дӯст медорам."}]'::jsonb),
('6b8f84a3-ecfa-45bc-9505-6053273ef09f'::uuid, '[{"hanzi":"我每天用手机学习汉语。","pinyin":"Wǒ měitiān yòng shǒujī xuéxí Hànyǔ.","tg":"Ман ҳар рӯз бо телефон забони чиниро меомӯзам."}]'::jsonb),
('1c1176f5-84c9-44b3-8352-6e7ad6bcb223'::uuid, '[{"hanzi":"这个房间没有电。","pinyin":"Zhège fángjiān méiyǒu diàn.","tg":"Дар ин ҳуҷра барқ нест."}]'::jsonb),
('b0f4cc2d-3802-48c9-b1cb-d330b6aaf25d'::uuid, '[{"hanzi":"我在平板电脑上看电子书。","pinyin":"Wǒ zài píngbǎn diànnǎo shàng kàn diànzǐshū.","tg":"Ман дар планшет китоби электрониро мехонам."}]'::jsonb),
('0c7ddcfd-5e9c-4e88-b593-e557cdf8a769'::uuid, '[{"hanzi":"我们坐电梯到十楼。","pinyin":"Wǒmen zuò diàntī dào shí lóu.","tg":"Мо бо лифт ба ошёнаи даҳум мебароем."}]'::jsonb),
('11898cb7-df71-4de4-8594-b93059f0f5fe'::uuid, '[{"hanzi":"那个男人是我们的新老师。","pinyin":"Nàge nánrén shì wǒmen de xīn lǎoshī.","tg":"Он мард омӯзгори нави мост."}]'::jsonb),
('1eea2522-448d-4ac0-92bf-2279f8a34aac'::uuid, '[{"hanzi":"我们班有十二个男生。","pinyin":"Wǒmen bān yǒu shí''èr ge nánshēng.","tg":"Дар синфи мо дувоздаҳ писар ҳаст."}]'::jsonb),
('b36b37dc-a6d5-49a4-a909-f83aa12259ec'::uuid, '[{"hanzi":"这位画家喜欢画山和河。","pinyin":"Zhè wèi huàjiā xǐhuan huà shān hé hé.","tg":"Ин рассом расм кашидани кӯҳу дарёро дӯст медорад."}]'::jsonb),
('5ee0aed7-fa4e-4ccd-8b85-ae0defa1321e'::uuid, '[{"hanzi":"她计划明年去中国留学。","pinyin":"Tā jìhuà míngnián qù Zhōngguó liúxué.","tg":"Ӯ нақша дорад, ки соли оянда дар Чин таҳсил кунад."}]'::jsonb),
('f0ce8493-1406-4ff5-b6c5-0fcc7ebdf63c'::uuid, '[{"hanzi":"这所大学有很多外国留学生。","pinyin":"Zhè suǒ dàxué yǒu hěn duō wàiguó liúxuéshēng.","tg":"Дар ин донишгоҳ донишҷӯёни хориҷӣ бисёранд."}]'::jsonb),
('5b225e3d-b96d-462d-b31b-c00b8dcd752b'::uuid, '[{"hanzi":"护士正在照顾病人。","pinyin":"Hùshi zhèngzài zhàogù bìngrén.","tg":"Ҳамшира ҳоло аз бемор нигоҳубин мекунад."}]'::jsonb),
('2f43f2f4-7f57-4055-bec5-121c595b50ce'::uuid, '[{"hanzi":"这只小猫生病以后变瘦了。","pinyin":"Zhè zhī xiǎomāo shēngbìng yǐhòu biàn shòu le.","tg":"Ин гурбачаи хурд баъди бемор шудан лоғар шуд."}]'::jsonb),
('c5de00dc-9953-4747-ad90-23fe29e037d4'::uuid, '[{"hanzi":"你有时间的话，我们一起去图书馆。","pinyin":"Nǐ yǒu shíjiān dehuà, wǒmen yìqǐ qù túshūguǎn.","tg":"Агар вақт дошта бошӣ, якҷоя ба китобхона меравем."}]'::jsonb),
('73a2b989-95d2-4d97-bd60-49f34a2e1a14'::uuid, '[{"hanzi":"请把水果放在盘子里。","pinyin":"Qǐng bǎ shuǐguǒ fàng zài pánzi lǐ.","tg":"Лутфан, меваҳоро дар табақ гузоред."}]'::jsonb),
('3d7ce2dd-d187-443f-8016-67384a6a5c38'::uuid, '[{"hanzi":"我一直学习直到晚上九点。","pinyin":"Wǒ yìzhí xuéxí zhídào wǎnshang jiǔ diǎn.","tg":"Ман то соати нӯҳи бегоҳ пайваста дарс мехонам."}]'::jsonb),
('cda8fbda-ace5-4848-ae36-90373c5f06c2'::uuid, '[{"hanzi":"我相信你一定能做好。","pinyin":"Wǒ xiāngxìn nǐ yídìng néng zuò hǎo.","tg":"Ман бовар дорам, ки ту ҳатман аз уҳдааш мебароӣ."}]'::jsonb),
('807e2b1e-4532-4e14-b41d-c18dc2e4ba3d'::uuid, '[{"hanzi":"他用相机拍了很多照片。","pinyin":"Tā yòng xiàngjī pāi le hěn duō zhàopiàn.","tg":"Ӯ бо камера аксҳои зиёде гирифт."}]'::jsonb),
('72aca4b2-8d7b-4fe9-8e1c-3311ee36f8ec'::uuid, '[{"hanzi":"看来今天不会下雨了。","pinyin":"Kànlái jīntiān bú huì xiàyǔ le.","tg":"Ба назар чунин мерасад, ки имрӯз дигар борон намеборад."}]'::jsonb),
('da4fa47a-2f70-4508-ad22-695a7c88fe29'::uuid, '[{"hanzi":"别着急，时间还来得及。","pinyin":"Bié zháojí, shíjiān hái láidejí.","tg":"Ташвиш накаш, ҳанӯз вақт ҳаст."}]'::jsonb),
('99581a4e-b3a9-41c1-a7ef-fd7ca388f8fc'::uuid, '[{"hanzi":"这条路很短，走五分钟就到了。","pinyin":"Zhè tiáo lù hěn duǎn, zǒu wǔ fēnzhōng jiù dào le.","tg":"Ин роҳ кӯтоҳ аст, бо панҷ дақиқа роҳ рафтан мерасем."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
