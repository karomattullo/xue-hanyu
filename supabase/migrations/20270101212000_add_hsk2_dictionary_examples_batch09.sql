-- HSK 2 dictionary example sentences, batch 09
with data(id,examples) as (values
('9481ed50-32cc-4f35-88c4-d73fb97114f3'::uuid, '[{"hanzi":"我妹妹喜欢跳舞。","pinyin":"Wǒ mèimei xǐhuan tiàowǔ.","tg":"Хоҳари хурдии ман рақс карданро дӯст медорад."}]'::jsonb),
('95e95ae4-6a27-4bd8-a050-92590c1a90d5'::uuid, '[{"hanzi":"弟弟喜欢踢足球。","pinyin":"Dìdi xǐhuan tī zúqiú.","tg":"Додари хурдии ман футбол бозӣ карданро дӯст медорад."}]'::jsonb),
('2a59cb37-2123-47f5-8a5e-730dfd642a5d'::uuid, '[{"hanzi":"每天运动对身体很好。","pinyin":"Měitiān yùndòng duì shēntǐ hěn hǎo.","tg":"Ҳар рӯз варзиш кардан барои саломатӣ хеле хуб аст."}]'::jsonb),
('08836abf-422d-447d-8f61-817f593db1de'::uuid, '[{"hanzi":"我在车站等朋友。","pinyin":"Wǒ zài chēzhàn děng péngyou.","tg":"Ман дар истгоҳ дӯстамро интизор мешавам."}]'::jsonb),
('d84d4f7f-528f-44f8-aa24-e9d5dd97969d'::uuid, '[{"hanzi":"我去过中国。","pinyin":"Wǒ qù guo Zhōngguó.","tg":"Ман ба Чин рафтаам."}]'::jsonb),
('e784b75b-5d00-4dcb-8d30-6c00d884ab86'::uuid, '[{"hanzi":"过马路的时候要小心。","pinyin":"Guò mǎlù de shíhou yào xiǎoxīn.","tg":"Ҳангоми аз роҳ гузаштан эҳтиёт бояд кард."}]'::jsonb),
('c673bdf9-7000-4eec-986d-22a46987dbcf'::uuid, '[{"hanzi":"请你过去看看。","pinyin":"Qǐng nǐ guòqù kànkan.","tg":"Лутфан, ба он тараф рафта нигоҳ кун."}]'::jsonb),
('81f01360-75d5-4261-925a-21130eeba434'::uuid, '[{"hanzi":"我们春节回家过年。","pinyin":"Wǒmen Chūnjié huí jiā guònián.","tg":"Мо дар ҷашни Соли нави чинӣ ба хона бармегардем."}]'::jsonb),
('57bd290f-b3d6-4bf8-b196-1956612e00b7'::uuid, '[{"hanzi":"请你过来一下。","pinyin":"Qǐng nǐ guòlái yíxià.","tg":"Лутфан, як лаҳза ба ин тараф биё."}]'::jsonb),
('edbccc17-14d0-4da9-ba71-6b830f73cb57'::uuid, '[{"hanzi":"我每天早上运动。","pinyin":"Wǒ měitiān zǎoshang yùndòng.","tg":"Ман ҳар саҳар варзиш мекунам."}]'::jsonb),
('cd20bf4c-6e35-42e1-b8c4-b85ea09e7c20'::uuid, '[{"hanzi":"我家离学校很近。","pinyin":"Wǒ jiā lí xuéxiào hěn jìn.","tg":"Хонаи ман аз мактаб хеле наздик аст."}]'::jsonb),
('0d63897d-79bc-4e3b-91c9-7ff4090baed9'::uuid, '[{"hanzi":"你喝茶还是喝咖啡？","pinyin":"Nǐ hē chá háishi hē kāfēi?","tg":"Ту чой менӯшӣ ё қаҳва?"}]'::jsonb),
('74771e8a-eb34-4341-a542-3193deec4e2b'::uuid, '[{"hanzi":"你怎么这么高兴？","pinyin":"Nǐ zěnme zhème gāoxìng?","tg":"Чаро ту ин қадар хурсанд ҳастӣ?"}]'::jsonb),
('fb272506-e609-47a6-a9f6-4c099498b38e'::uuid, '[{"hanzi":"请这样写。","pinyin":"Qǐng zhèyàng xiě.","tg":"Лутфан, ҳамин тавр навис."}]'::jsonb),
('73bbc9bc-7c5c-43cc-a4c4-c0c846922799'::uuid, '[{"hanzi":"请进！","pinyin":"Qǐng jìn!","tg":"Марҳамат, дароед!"}]'::jsonb),
('1418dd9e-0910-4ed3-abab-59baf6be43d8'::uuid, '[{"hanzi":"他走进教室去了。","pinyin":"Tā zǒu jìn jiàoshì qù le.","tg":"Ӯ ба дохили синфхона даромад."}]'::jsonb),
('83f4eadc-df8f-4720-89d6-e7eafe8874fe'::uuid, '[{"hanzi":"老师，请进来！","pinyin":"Lǎoshī, qǐng jìnlái!","tg":"Устод, марҳамат дароед!"}]'::jsonb),
('0df629c4-eb2f-4a1d-a453-0888ead082fc'::uuid, '[{"hanzi":"我家离这里很远。","pinyin":"Wǒ jiā lí zhèlǐ hěn yuǎn.","tg":"Хонаи ман аз ин ҷо хеле дур аст."}]'::jsonb),
('b0440fd2-13bc-4321-89bc-b98a857f477b'::uuid, '[{"hanzi":"爸爸开车送我去学校。","pinyin":"Bàba kāichē sòng wǒ qù xuéxiào.","tg":"Падар маро бо мошин ба мактаб мебарад."}]'::jsonb),
('69167de1-9545-4218-bb67-562062a5d7ae'::uuid, '[{"hanzi":"天气这么冷，我们还是在家吧。","pinyin":"Tiānqì zhème lěng, wǒmen háishi zài jiā ba.","tg":"Ҳаво ин қадар хунук аст, беҳтараш дар хона монем."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
