-- HSK 3 dictionary example sentences, batch 23
with data(id,examples) as (values
('6047736e-20a7-476a-b2b9-09dc883d9750'::uuid, '[{"hanzi":"我今天不舒服，想向老师请假。","pinyin":"Wǒ jīntiān bù shūfu, xiǎng xiàng lǎoshī qǐngjià.","tg":"Имрӯз худро хуб ҳис намекунам ва мехоҳам аз омӯзгор рухсатӣ пурсам."}]'::jsonb),
('3100d2e1-a5a6-4127-b554-e8f76ac1cec2'::uuid, '[{"hanzi":"今天我请客，大家一起吃饭吧。","pinyin":"Jīntiān wǒ qǐngkè, dàjiā yìqǐ chīfàn ba.","tg":"Имрӯз ман зиёфат медиҳам, биёед ҳама якҷоя хӯрок хӯрем."}]'::jsonb),
('ddc26147-6ac9-4c0c-a7f1-15e5c1481385'::uuid, '[{"hanzi":"请先读一遍今天的课文。","pinyin":"Qǐng xiān dú yí biàn jīntiān de kèwén.","tg":"Лутфан, аввал матни дарсии имрӯзаро як бор хонед."}]'::jsonb),
('d59cd894-06b1-43d1-9115-77efc847d802'::uuid, '[{"hanzi":"上课以前，请准备好课本。","pinyin":"Shàngkè yǐqián, qǐng zhǔnbèi hǎo kèběn.","tg":"Пеш аз дарс, лутфан китоби дарсиро омода кунед."}]'::jsonb),
('09646712-345e-452a-b318-4c0414e1d508'::uuid, '[{"hanzi":"我每天早上六点起床。","pinyin":"Wǒ měitiān zǎoshang liù diǎn qǐchuáng.","tg":"Ман ҳар рӯз соати шаши саҳар мехезам."}]'::jsonb),
('35136ce8-2173-459c-b197-1c8734a92149'::uuid, '[{"hanzi":"飞机还有半个小时就要起飞了。","pinyin":"Fēijī hái yǒu bàn ge xiǎoshí jiù yào qǐfēi le.","tg":"Ҳамагӣ ним соати дигар мондааст, ки ҳавопаймо парвоз кунад."}]'::jsonb),
('f27ddb65-7003-4bb0-bc37-57c92c6e16cf'::uuid, '[{"hanzi":"天气越来越暖和了。","pinyin":"Tiānqì yuèláiyuè nuǎnhuo le.","tg":"Ҳаво рӯз то рӯз гармтар мешавад."}]'::jsonb),
('ad705769-3822-42d1-a577-91526f43f17b'::uuid, '[{"hanzi":"请在前面的路口向左转。","pinyin":"Qǐng zài qiánmiàn de lùkǒu xiàng zuǒ zhuǎn.","tg":"Лутфан, дар чорроҳаи пеш ба чап гардед."}]'::jsonb),
('c391b4e3-7d1d-4a13-83bb-b6e1fcd082a7'::uuid, '[{"hanzi":"路边有一家新开的咖啡店。","pinyin":"Lùbiān yǒu yì jiā xīn kāi de kāfēidiàn.","tg":"Дар канори роҳ як қаҳвахонаи нав кушода шудааст."}]'::jsonb),
('f1628f3f-a4bc-40d9-afff-cb372f09fa5e'::uuid, '[{"hanzi":"孩子们在操场上跳绳。","pinyin":"Háizimen zài cāochǎng shàng tiào shéng.","tg":"Кӯдакон дар майдон ресмонҷаҳӣ мекунанд."}]'::jsonb),
('6f77d5e3-0ceb-4315-9489-becff04282d3'::uuid, '[{"hanzi":"遇到困难时，朋友一直在我身边。","pinyin":"Yùdào kùnnan shí, péngyou yìzhí zài wǒ shēnbiān.","tg":"Ҳангоми дучор шудан ба мушкилӣ дӯстам ҳамеша дар паҳлуям аст."}]'::jsonb),
('bb12f000-11b9-4a45-a4ad-fcc8f0a848e8'::uuid, '[{"hanzi":"报名时，请在表格里填写身高。","pinyin":"Bàomíng shí, qǐng zài biǎogé lǐ tiánxiě shēngāo.","tg":"Ҳангоми сабтином, лутфан қадро дар варақа нависед."}]'::jsonb),
('221842f7-a974-4855-92d6-819f8228191d'::uuid, '[{"hanzi":"门口停着两辆自行车。","pinyin":"Ménkǒu tíngzhe liǎng liàng zìxíngchē.","tg":"Дар назди даромадгоҳ ду велосипед истодааст."}]'::jsonb),
('a8562122-384b-4298-b2d2-3de1176dd522'::uuid, '[{"hanzi":"请把这本书递给我。","pinyin":"Qǐng bǎ zhè běn shū dì gěi wǒ.","tg":"Лутфан, ин китобро ба ман диҳед."}]'::jsonb),
('b349f92c-b9da-4677-9e4e-7aa018d43f06'::uuid, '[{"hanzi":"春节的时候，我们全家一起过节。","pinyin":"Chūnjié de shíhou, wǒmen quánjiā yìqǐ guòjié.","tg":"Ҳангоми Иди баҳорӣ тамоми оила якҷоя идро ҷашн мегирем."}]'::jsonb),
('0f225818-1fbb-480d-a9fe-934f06b24056'::uuid, '[{"hanzi":"学校下个月要举行运动会。","pinyin":"Xuéxiào xià ge yuè yào jǔxíng yùndònghuì.","tg":"Мактаб моҳи оянда мусобиқаи варзишӣ баргузор мекунад."}]'::jsonb),
('c0376a93-fe93-44e3-bc67-9e9837b5e6de'::uuid, '[{"hanzi":"这位运动员每天认真训练。","pinyin":"Zhè wèi yùndòngyuán měitiān rènzhēn xùnliàn.","tg":"Ин варзишгар ҳар рӯз бо ҷиддият тамрин мекунад."}]'::jsonb),
('e9229859-7762-4339-8889-618abe38f486'::uuid, '[{"hanzi":"我明天要把这本书还给图书馆。","pinyin":"Wǒ míngtiān yào bǎ zhè běn shū huán gěi túshūguǎn.","tg":"Ман пагоҳ бояд ин китобро ба китобхона баргардонам."}]'::jsonb),
('381103a8-d0e2-4851-9db0-2e9c1a4e8d39'::uuid, '[{"hanzi":"今天早上下雨，所以他上课迟到了。","pinyin":"Jīntiān zǎoshang xiàyǔ, suǒyǐ tā shàngkè chídào le.","tg":"Имрӯз саҳар борон борид, бинобар ин ӯ ба дарс дер омад."}]'::jsonb),
('b6264cb1-7166-4e81-9e9e-9ed2b9e5008c'::uuid, '[{"hanzi":"请从这些书中选一本。","pinyin":"Qǐng cóng zhèxiē shū zhōng xuǎn yì běn.","tg":"Лутфан, аз байни ин китобҳо яктоашро интихоб кунед."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
