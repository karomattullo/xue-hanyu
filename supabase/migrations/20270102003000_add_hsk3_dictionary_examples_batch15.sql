-- HSK 3 dictionary example sentences, batch 15
with data(id,examples) as (values
('9693667f-f397-457c-ab82-cd162cd06c26'::uuid, '[{"hanzi":"这件衣服有点儿旧，但是很好看。","pinyin":"Zhè jiàn yīfu yǒudiǎnr jiù, dànshì hěn hǎokàn.","tg":"Ин либос каме кӯҳна аст, аммо хеле зебост."}]'::jsonb),
('6ec3d9be-37f2-45dd-b4cd-7b87b5a12bea'::uuid, '[{"hanzi":"老师说的话我都明白了。","pinyin":"Lǎoshī shuō de huà wǒ dōu míngbai le.","tg":"Ман ҳамаи гуфтаҳои омӯзгорро фаҳмидам."}]'::jsonb),
('85ff4bbb-edcf-48e7-b310-7c94b688cd6f'::uuid, '[{"hanzi":"春天来了，天气越来越暖和。","pinyin":"Chūntiān lái le, tiānqì yuèláiyuè nuǎnhuo.","tg":"Баҳор омад ва ҳаво рӯз то рӯз гармтар мешавад."}]'::jsonb),
('cd69199c-cb4e-4a5e-b0f9-732c6983a897'::uuid, '[{"hanzi":"学校今晚要举行一个晚会。","pinyin":"Xuéxiào jīnwǎn yào jǔxíng yí ge wǎnhuì.","tg":"Мактаб имшаб як чорабинии шомгоҳӣ баргузор мекунад."}]'::jsonb),
('7bca83e9-908a-4007-8543-2de6e149ea6d'::uuid, '[{"hanzi":"火车晚点了，我们再等一会儿吧。","pinyin":"Huǒchē wǎndiǎn le, wǒmen zài děng yíhuìr ba.","tg":"Қатора дер кард, биёед боз каме интизор шавем."}]'::jsonb),
('2f3f1e6f-84da-4ac6-8f31-98074da907be'::uuid, '[{"hanzi":"今天比昨天更冷。","pinyin":"Jīntiān bǐ zuótiān gèng lěng.","tg":"Имрӯз назар ба дирӯз сардтар аст."}]'::jsonb),
('1057114e-76a9-4726-9719-15da903d02dd'::uuid, '[{"hanzi":"今晚的月亮又大又圆。","pinyin":"Jīnwǎn de yuèliang yòu dà yòu yuán.","tg":"Моҳи имшаба ҳам калон асту ҳам гирд."}]'::jsonb),
('27c1489f-bf76-4f08-af22-ed22e1c2f74b'::uuid, '[{"hanzi":"这本书的内容跟中国历史有关。","pinyin":"Zhè běn shū de nèiróng gēn Zhōngguó lìshǐ yǒuguān.","tg":"Мазмуни ин китоб ба таърихи Чин алоқаманд аст."}]'::jsonb),
('7f57f8f8-4b55-4d86-a001-eaf3d082acce'::uuid, '[{"hanzi":"这座城市因为古老的建筑很有名。","pinyin":"Zhè zuò chéngshì yīnwèi gǔlǎo de jiànzhù hěn yǒumíng.","tg":"Ин шаҳр бо биноҳои қадимиаш машҳур аст."}]'::jsonb),
('c613f329-8f97-4f06-bf7b-273789648a63'::uuid, '[{"hanzi":"每天复习生词对学习很有用。","pinyin":"Měitiān fùxí shēngcí duì xuéxí hěn yǒuyòng.","tg":"Ҳар рӯз такрор кардани калимаҳои нав барои омӯзиш хеле фоиданок аст."}]'::jsonb),
('96b5925a-4503-451e-bd48-36917d1f35ec'::uuid, '[{"hanzi":"这家饭店的服务很好。","pinyin":"Zhè jiā fàndiàn de fúwù hěn hǎo.","tg":"Хизматрасонии ин тарабхона хеле хуб аст."}]'::jsonb),
('082b1b5e-d528-416d-9ce6-53b16f9bd3cc'::uuid, '[{"hanzi":"我希望有机会去中国学习。","pinyin":"Wǒ xīwàng yǒu jīhuì qù Zhōngguó xuéxí.","tg":"Умедворам, ки имкони ба Чин рафта таҳсил карданро пайдо мекунам."}]'::jsonb),
('b8f94510-1c57-4068-b6d3-9de3feffb17b'::uuid, '[{"hanzi":"我的汉语老师来自北京。","pinyin":"Wǒ de Hànyǔ lǎoshī láizì Běijīng.","tg":"Омӯзгори забони чинии ман аз Пекин аст."}]'::jsonb),
('be3795e3-88f3-4dfb-84ee-e1354cc28ccd'::uuid, '[{"hanzi":"听到这个好消息，我高兴极了。","pinyin":"Tīngdào zhège hǎo xiāoxi, wǒ gāoxìng jí le.","tg":"Ин хабари хушро шунида, бисёр хурсанд шудам."}]'::jsonb),
('88300678-4a00-49c2-b7c4-8093e2ffff66'::uuid, '[{"hanzi":"我想查一下这个汉字的意思。","pinyin":"Wǒ xiǎng chá yíxià zhège Hànzì de yìsi.","tg":"Ман мехоҳам маънои ин иероглифро тафтиш кунам."}]'::jsonb),
('59425688-1c67-492d-8543-4524d10719e7'::uuid, '[{"hanzi":"学校门口有一棵大树。","pinyin":"Xuéxiào ménkǒu yǒu yì kē dà shù.","tg":"Дар назди даромадгоҳи мактаб як дарахти калон ҳаст."}]'::jsonb),
('af35c6db-d439-4270-86a0-bff494070716'::uuid, '[{"hanzi":"我们的校园很安静，也很干净。","pinyin":"Wǒmen de xiàoyuán hěn ānjìng, yě hěn gānjìng.","tg":"Ҳудуди мактаби мо ором ва тоза аст."}]'::jsonb),
('af34a9dc-863b-4e22-a0f5-bef84807a0f4'::uuid, '[{"hanzi":"校长今天给学生们讲话。","pinyin":"Xiàozhǎng jīntiān gěi xuéshengmen jiǎnghuà.","tg":"Директори мактаб имрӯз бо хонандагон суҳбат мекунад."}]'::jsonb),
('b063c556-c7db-4c5a-824f-1c25ca63713d'::uuid, '[{"hanzi":"根据天气预报，明天会下雨。","pinyin":"Gēnjù tiānqì yùbào, míngtiān huì xiàyǔ.","tg":"Мувофиқи пешгӯии обу ҳаво, пагоҳ борон меборад."}]'::jsonb),
('009d9e20-65c6-49a0-a774-261fd472ff71'::uuid, '[{"hanzi":"老师检查了我们的作业。","pinyin":"Lǎoshī jiǎnchá le wǒmen de zuòyè.","tg":"Омӯзгор вазифаи хонагии моро санҷид."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
