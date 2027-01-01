-- Correct field order in HSK 3 dictionary examples, batch 12
with data(id,examples) as (values
('de6b68c9-5a37-4492-a5cf-cc8586fc7ea6'::uuid, '[{"hanzi":"在学校里要注意安全。","pinyin":"Zài xuéxiào lǐ yào zhùyì ānquán.","tg":"Дар мактаб бояд ба бехатарӣ диққат дод."}]'::jsonb),
('878790a4-fd61-4ec4-8dce-bec004575313'::uuid, '[{"hanzi":"请先开机，再打开这个软件。","pinyin":"Qǐng xiān kāijī, zài dǎkāi zhège ruǎnjiàn.","tg":"Лутфан аввал дастгоҳро фаъол кунед, баъд ин барномаро кушоед."}]'::jsonb),
('573891b1-c8fb-4141-89ad-f63fe6d16d6c'::uuid, '[{"hanzi":"春天到了，公园里的花都开花了。","pinyin":"Chūntiān dào le, gōngyuán lǐ de huā dōu kāihuā le.","tg":"Баҳор омад ва гулҳои боғ ҳама шукуфтанд."}]'::jsonb),
('045da903-cf65-40bf-a36d-10a796f3b55a'::uuid, '[{"hanzi":"请给我一张纸。","pinyin":"Qǐng gěi wǒ yì zhāng zhǐ.","tg":"Лутфан ба ман як варақ коғаз диҳед."}]'::jsonb),
('f893574b-b526-4225-b2ff-7f3e57e3b00e'::uuid, '[{"hanzi":"你愿意帮助我吗？当然愿意。","pinyin":"Nǐ yuànyì bāngzhù wǒ ma? Dāngrán yuànyì.","tg":"Оё мехоҳӣ ба ман ёрӣ диҳӣ? Албатта, мехоҳам."}]'::jsonb),
('bfb37d80-2ac2-4f9b-9e09-39b1e7e99c9c'::uuid, '[{"hanzi":"天气会影响我们的计划。","pinyin":"Tiānqì huì yǐngxiǎng wǒmen de jìhuà.","tg":"Обу ҳаво метавонад ба нақшаи мо таъсир расонад."}]'::jsonb),
('6b78f5c7-ab45-4af5-825e-48dc39e3e8d8'::uuid, '[{"hanzi":"他得了一张奖状。","pinyin":"Tā dé le yì zhāng jiǎngzhuàng.","tg":"Ӯ як ифтихорнома гирифт."}]'::jsonb),
('e92af3d3-5e64-478b-a0e0-34b6b272e186'::uuid, '[{"hanzi":"明天要考试，我得早点睡。","pinyin":"Míngtiān yào kǎoshì, wǒ děi zǎodiǎn shuì.","tg":"Пагоҳ имтиҳон дорам, бояд барвақт хоб равам."}]'::jsonb),
('18d210fd-6b0a-4c58-9e2a-8542abee0996'::uuid, '[{"hanzi":"她在比赛中得了九十分。","pinyin":"Tā zài bǐsài zhōng dé le jiǔshí fēn.","tg":"Ӯ дар мусобиқа 90 хол гирифт."}]'::jsonb),
('2c9d5751-1451-4ec0-bf86-68b9159955f9'::uuid, '[{"hanzi":"我得到了老师的帮助。","pinyin":"Wǒ dédào le lǎoshī de bāngzhù.","tg":"Ман аз омӯзгор ёрӣ гирифтам."}]'::jsonb),
('de9382cc-9d2b-4bfd-baca-e81a36ea0fbd'::uuid, '[{"hanzi":"听到这个消息，我心里很高兴。","pinyin":"Tīngdào zhège xiāoxi, wǒ xīnlǐ hěn gāoxìng.","tg":"Ин хабарро шунида, дар дилам хеле хурсанд шудам."}]'::jsonb),
('acc0bbd7-9246-4d6c-af67-08955bf69527'::uuid, '[{"hanzi":"我们必须按时完成作业。","pinyin":"Wǒmen bìxū ànshí wánchéng zuòyè.","tg":"Мо бояд вазифаи хонагиро сари вақт анҷом диҳем."}]'::jsonb),
('8b7df6ed-b519-4093-9684-4b140433cc20'::uuid, '[{"hanzi":"我忘记带汉语课本了。","pinyin":"Wǒ wàngjì dài Hànyǔ kèběn le.","tg":"Ман овардани китоби дарсии забони чиниро фаромӯш кардам."}]'::jsonb),
('94b2cd85-4124-46e3-892a-f4b49b5c325e'::uuid, '[{"hanzi":"我找不到教室了，怎么办？","pinyin":"Wǒ zhǎo bú dào jiàoshì le, zěnmebàn?","tg":"Ман синфхонаро ёфта наметавонам, чӣ кор кунам?"}]'::jsonb),
('bd8829b6-3683-42c2-8486-407f7a0c1d17'::uuid, '[{"hanzi":"你觉得这本书怎样？","pinyin":"Nǐ juéde zhè běn shū zěnyàng?","tg":"Ба фикри ту, ин китоб чӣ гуна аст?"}]'::jsonb),
('7f184724-39c1-4116-bde4-5875e4301105'::uuid, '[{"hanzi":"妹妹怕一个人走夜路。","pinyin":"Mèimei pà yí ge rén zǒu yèlù.","tg":"Хоҳари хурдиам аз танҳо шабона роҳ рафтан метарсад."}]'::jsonb),
('9c646d5c-cc41-443a-94eb-90b4bdc69397'::uuid, '[{"hanzi":"别着急，我们还有时间。","pinyin":"Bié zháojí, wǒmen hái yǒu shíjiān.","tg":"Шитоб накун, мо ҳанӯз вақт дорем."}]'::jsonb),
('d2ce134d-f94f-4fbf-909f-abd72b26de12'::uuid, '[{"hanzi":"他总能找到解决问题的办法。","pinyin":"Tā zǒng néng zhǎodào jiějué wèntí de bànfǎ.","tg":"Ӯ ҳамеша роҳи ҳалли мушкилро ёфта метавонад."}]'::jsonb),
('2c98539f-ee0a-4fd0-bb15-cc23317037a7'::uuid, '[{"hanzi":"她总是认真听老师讲课。","pinyin":"Tā zǒngshì rènzhēn tīng lǎoshī jiǎngkè.","tg":"Ӯ ҳамеша ба дарси омӯзгор бодиққат гӯш мекунад."}]'::jsonb),
('a6b5a453-fcfd-4fd3-9c9e-b85b9e62f070'::uuid, '[{"hanzi":"我对中国历史很感兴趣。","pinyin":"Wǒ duì Zhōngguó lìshǐ hěn gǎnxìngqù.","tg":"Ман ба таърихи Чин шавқи зиёд дорам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3;
