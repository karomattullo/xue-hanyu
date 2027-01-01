-- HSK 2 dictionary example sentences, batch 10
with data(id,examples) as (values
('05fa5e5e-d5f7-4228-a0e5-59870bb29474'::uuid, '[{"hanzi":"不要那样说话。","pinyin":"Búyào nàyàng shuōhuà.","tg":"Ин тавр гап назан."}]'::jsonb),
('7ba1c4fb-97dc-4589-b334-248aca7de4db'::uuid, '[{"hanzi":"我们晚上住在这个酒店。","pinyin":"Wǒmen wǎnshang zhù zài zhège jiǔdiàn.","tg":"Мо бегоҳ дар ин меҳмонхона мемонем."}]'::jsonb),
('ba637b9f-f883-4db7-9663-5fc20fc1020a'::uuid, '[{"hanzi":"我的手机在包里面。","pinyin":"Wǒ de shǒujī zài bāo lǐmiàn.","tg":"Телефони ман дар дохили сумка аст."}]'::jsonb),
('3c868e05-91b4-4042-86b6-1974473e4840'::uuid, '[{"hanzi":"这个答案是错的。","pinyin":"Zhège dá''àn shì cuò de.","tg":"Ин ҷавоб нодуруст аст."}]'::jsonb),
('13f54465-8637-468f-aa4b-b7b67c40d5ec'::uuid, '[{"hanzi":"这条路很长。","pinyin":"Zhè tiáo lù hěn cháng.","tg":"Ин роҳ хеле дароз аст."}]'::jsonb),
('511bd7ff-3c6b-4bde-83ab-147dd56cc3c3'::uuid, '[{"hanzi":"请关上门。","pinyin":"Qǐng guān shàng mén.","tg":"Лутфан, дарро пӯшед."}]'::jsonb),
('34753e08-482b-4f6a-9150-e67a29f762c1'::uuid, '[{"hanzi":"我在学校门口等你。","pinyin":"Wǒ zài xuéxiào ménkǒu děng nǐ.","tg":"Ман туро назди даромадгоҳи мактаб интизор мешавам."}]'::jsonb),
('4b99eaf1-2434-4e62-a3c4-e99cc255020a'::uuid, '[{"hanzi":"动物园门票多少钱？","pinyin":"Dòngwùyuán ménpiào duōshao qián?","tg":"Чиптаи боғи ҳайвонот чанд пул аст?"}]'::jsonb),
('3870cd9b-5dd0-495d-94d2-bbd2edc14eb1'::uuid, '[{"hanzi":"房间里面有一张桌子。","pinyin":"Fángjiān lǐmiàn yǒu yì zhāng zhuōzi.","tg":"Дар дохили ҳуҷра як миз ҳаст."}]'::jsonb),
('5dc7eccb-2e16-4def-bcee-eea952012aac'::uuid, '[{"hanzi":"今天是阴天。","pinyin":"Jīntiān shì yīntiān.","tg":"Имрӯз ҳаво абрист."}]'::jsonb),
('f3bac42d-15dc-4e0d-a2ef-489a0a477886'::uuid, '[{"hanzi":"我的脸有点儿红。","pinyin":"Wǒ de liǎn yǒudiǎnr hóng.","tg":"Рӯйи ман каме сурх шудааст."}]'::jsonb),
('c63e78b9-0e51-499f-8638-01ba5bec56ee'::uuid, '[{"hanzi":"这道题很简单。","pinyin":"Zhè dào tí hěn jiǎndān.","tg":"Ин савол хеле осон аст."}]'::jsonb),
('7bf7f2f2-6cf4-499a-ba4d-0f61b30cb9c3'::uuid, '[{"hanzi":"你喜欢什么颜色？","pinyin":"Nǐ xǐhuan shénme yánsè?","tg":"Ту кадом рангро дӯст медорӣ?"}]'::jsonb),
('e3a19f7e-d978-4690-8515-daf8faf0de23'::uuid, '[{"hanzi":"小鸟在天上飞。","pinyin":"Xiǎo niǎo zài tiān shàng fēi.","tg":"Парандаи хурд дар осмон парвоз мекунад."}]'::jsonb),
('2c074d7a-01c1-4cd1-a21a-c50c016c8e82'::uuid, '[{"hanzi":"我们中午在饭馆吃饭。","pinyin":"Wǒmen zhōngwǔ zài fànguǎn chīfàn.","tg":"Мо нисфирӯзӣ дар тарабхона хӯрок мехӯрем."}]'::jsonb),
('ef78a93d-d864-4f21-a8ad-f2c356f941bb'::uuid, '[{"hanzi":"这座山很高。","pinyin":"Zhè zuò shān hěn gāo.","tg":"Ин кӯҳ хеле баланд аст."}]'::jsonb),
('63a21285-c3c2-4442-ac72-151e28532e41'::uuid, '[{"hanzi":"我哥哥在高中学习。","pinyin":"Wǒ gēge zài gāozhōng xuéxí.","tg":"Бародари калонии ман дар мактаби миёнаи болоӣ таҳсил мекунад."}]'::jsonb),
('399818ad-147d-40f1-9d20-6f70d6764822'::uuid, '[{"hanzi":"我喜欢吃鱼。","pinyin":"Wǒ xǐhuan chī yú.","tg":"Ман хӯрдани моҳиро дӯст медорам."}]'::jsonb),
('35bb7899-53b3-494a-a267-2acecd7440c1'::uuid, '[{"hanzi":"树上有一只鸟。","pinyin":"Shù shàng yǒu yì zhī niǎo.","tg":"Дар болои дарахт як паранда ҳаст."}]'::jsonb),
('f8a75f35-d089-41f2-b172-c712a50b98ce'::uuid, '[{"hanzi":"我有一件黑色的衣服。","pinyin":"Wǒ yǒu yí jiàn hēisè de yīfu.","tg":"Ман як либоси сиёҳ дорам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
