-- HSK 1 dictionary example sentences, batch 07
with data(id,examples) as (values
('a1b79da8-db3d-40b7-8b4f-7695ef4fafc0'::uuid, '[{"hanzi":"大家好！","pinyin":"Dàjiā hǎo!","tg":"Салом ба ҳама!"}]'::jsonb),
('e8999e2a-fc84-40e5-b612-e7d49541f1cc'::uuid, '[{"hanzi":"今天是星期一。","pinyin":"Jīntiān shì xīngqīyī.","tg":"Имрӯз рӯзи душанбе аст."}]'::jsonb),
('e699bb4d-20b3-460a-906f-c7643f54766d'::uuid, '[{"hanzi":"今天天气很好。","pinyin":"Jīntiān tiānqì hěn hǎo.","tg":"Имрӯз ҳаво хеле хуб аст."}]'::jsonb),
('af047f4b-edb9-4169-8af2-b19f6fd75451'::uuid, '[{"hanzi":"这个苹果太大了。","pinyin":"Zhège píngguǒ tài dà le.","tg":"Ин себ аз ҳад калон аст."}]'::jsonb),
('0dfc65af-a7e2-4e50-8a00-aae6c87688ff'::uuid, '[{"hanzi":"那个女人是老师。","pinyin":"Nàge nǚrén shì lǎoshī.","tg":"Он зан омӯзгор аст."}]'::jsonb),
('a36506ab-fc49-4c5c-89f2-ee12ed90217d'::uuid, '[{"hanzi":"她有一个女儿。","pinyin":"Tā yǒu yí ge nǚ’ér.","tg":"Ӯ як духтар дорад."}]'::jsonb),
('41d9775e-5170-4e73-b86b-40091957bc08'::uuid, '[{"hanzi":"这位女士是医生。","pinyin":"Zhè wèi nǚshì shì yīshēng.","tg":"Ин хонум духтур аст."}]'::jsonb),
('0b9e7ee6-0d89-4946-96ae-7169300d8382'::uuid, '[{"hanzi":"我的女朋友喜欢汉语。","pinyin":"Wǒ de nǚpéngyou xǐhuan Hànyǔ.","tg":"Дӯстдухтари ман забони чиниро дӯст медорад."}]'::jsonb),
('1c28e40b-f9d5-4c32-a18d-6210bd558921'::uuid, '[{"hanzi":"她是我的老师。","pinyin":"Tā shì wǒ de lǎoshī.","tg":"Ӯ омӯзгори ман аст."}]'::jsonb),
('a90fc916-3ff5-4491-a89c-15c32d178070'::uuid, '[{"hanzi":"她们都是学生。","pinyin":"Tāmen dōu shì xuésheng.","tg":"Ҳамаи онҳо хонандаанд."}]'::jsonb),
('6703fbfe-cefb-4819-890f-3ab882f15cc6'::uuid, '[{"hanzi":"你好！你好吗？","pinyin":"Nǐ hǎo! Nǐ hǎo ma?","tg":"Салом! Аҳволат хуб аст?"}]'::jsonb),
('c50e6ead-d1fd-4141-9546-6e404a4c66e4'::uuid, '[{"hanzi":"这个菜很好吃。","pinyin":"Zhège cài hěn hǎochī.","tg":"Ин таом хеле бомаза аст."}]'::jsonb),
('68cc7be5-9a9c-4318-bfa6-72cf356b39e9'::uuid, '[{"hanzi":"这首歌很好听。","pinyin":"Zhè shǒu gē hěn hǎotīng.","tg":"Ин суруд хеле форам садо медиҳад."}]'::jsonb),
('013c34fb-6711-4a03-9fc1-2669094083d4'::uuid, '[{"hanzi":"和朋友一起玩儿很开心。","pinyin":"Hé péngyou yìqǐ wánr hěn kāixīn.","tg":"Бо дӯст бозӣ кардан хеле хуш аст."}]'::jsonb),
('82f343f5-71c4-4c9f-8e2b-ec9b1668a3e8'::uuid, '[{"hanzi":"这本书很好看。","pinyin":"Zhè běn shū hěn hǎokàn.","tg":"Ин китоб хеле ҷолиб аст."}]'::jsonb),
('613bb88b-60c3-4f05-bd94-c716b58f1f48'::uuid, '[{"hanzi":"妈妈在家。","pinyin":"Māma zài jiā.","tg":"Модар дар хона аст."}]'::jsonb),
('af864e90-ce66-4c7d-8770-6dceb9b26add'::uuid, '[{"hanzi":"我妹妹喜欢猫。","pinyin":"Wǒ mèimei xǐhuan māo.","tg":"Хоҳари хурдии ман гурбаро дӯст медорад."}]'::jsonb),
('e6ecf12d-150c-4a85-b091-fd4fe8e462ed'::uuid, '[{"hanzi":"我姐姐今年二十岁。","pinyin":"Wǒ jiějie jīnnián èrshí suì.","tg":"Хоҳари калонии ман имсол бистсола мешавад."}]'::jsonb),
('cff6a786-ae49-4104-b0d1-436c8744074c'::uuid, '[{"hanzi":"这个字怎么读？","pinyin":"Zhège zì zěnme dú?","tg":"Ин иероглиф чӣ тавр хонда мешавад?"}]'::jsonb),
('d758609e-17b4-4976-977e-e89aa76a3d6e'::uuid, '[{"hanzi":"我学汉语。","pinyin":"Wǒ xué Hànyǔ.","tg":"Ман забони чиниро меомӯзам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
