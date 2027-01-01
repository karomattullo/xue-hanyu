-- HSK 3 dictionary example sentences, batch 01
with data(id,examples) as (values
('e9d01441-3d60-449a-a26f-b999acc8264b'::uuid, '[{"hanzi":"我们班一共有二十个学生。","pinyin":"Wǒmen bān yígòng yǒu èrshí ge xuésheng.","tg":"Дар синфи мо ҳамагӣ бист хонанда ҳаст."}]'::jsonb),
('c7586b3e-3109-4553-a8e3-e94aa174b264'::uuid, '[{"hanzi":"周末我们一块儿去公园吧。","pinyin":"Zhōumò wǒmen yíkuàir qù gōngyuán ba.","tg":"Рӯзи истироҳат биё якҷоя ба боғ равем."}]'::jsonb),
('eb2e7765-65da-4099-9b00-8357be81bc40'::uuid, '[{"hanzi":"你一定要按时完成作业。","pinyin":"Nǐ yídìng yào ànshí wánchéng zuòyè.","tg":"Ту ҳатман бояд вазифаи хонагиро сари вақт иҷро кунӣ."}]'::jsonb),
('9b4ccc6c-6bea-48e6-b6be-4fdcf57a7c3d'::uuid, '[{"hanzi":"这两件衣服的颜色一样。","pinyin":"Zhè liǎng jiàn yīfu de yánsè yíyàng.","tg":"Ранги ин ду либос якхела аст."}]'::jsonb),
('bbca7a9f-5b6d-432e-8968-8bda221ecd66'::uuid, '[{"hanzi":"他一直在这里等你。","pinyin":"Tā yìzhí zài zhèlǐ děng nǐ.","tg":"Ӯ ҳамеша дар ин ҷо туро интизор аст."}]'::jsonb),
('941aa5a8-aff7-4dd4-95d3-1db6623694d6'::uuid, '[{"hanzi":"我一般早上七点起床。","pinyin":"Wǒ yìbān zǎoshang qī diǎn qǐchuáng.","tg":"Ман одатан соати ҳафти саҳар мехезам."}]'::jsonb),
('c2f25566-72f9-40f5-af9f-aa74ec12b4a9'::uuid, '[{"hanzi":"她一边听音乐，一边做饭。","pinyin":"Tā yìbiān tīng yīnyuè, yìbiān zuò fàn.","tg":"Ӯ ҳамзамон мусиқӣ гӯш мекунад ва хӯрок мепазад."}]'::jsonb),
('eb38fcb3-7252-44b9-afff-6954b3ed7b4a'::uuid, '[{"hanzi":"这件上衣是我昨天买的。","pinyin":"Zhè jiàn shàngyī shì wǒ zuótiān mǎi de.","tg":"Ин куртаи болоиро ман дирӯз харидам."}]'::jsonb),
('70c13ecb-c2c8-4531-a52d-2210710c5950'::uuid, '[{"hanzi":"他来中国不久，就交了很多朋友。","pinyin":"Tā lái Zhōngguó bùjiǔ, jiù jiāo le hěn duō péngyou.","tg":"Ӯ дере нагузашта пас аз омаданаш ба Чин дӯстони зиёде пайдо кард."}]'::jsonb),
('c9132f2a-cad9-4ded-9e59-8af079465cfe'::uuid, '[{"hanzi":"她不但会说汉语，还会说英语。","pinyin":"Tā búdàn huì shuō Hànyǔ, hái huì shuō Yīngyǔ.","tg":"Ӯ на танҳо бо забони чинӣ, балки бо забони англисӣ ҳам гап зада метавонад."}]'::jsonb),
('119be368-da9b-4816-932f-16b0bb320c41'::uuid, '[{"hanzi":"我们的想法不太相同。","pinyin":"Wǒmen de xiǎngfǎ bú tài xiāngtóng.","tg":"Фикрҳои мо чандон якхела нестанд."}]'::jsonb),
('8902d321-191d-49d7-a448-b77e90b2ff5c'::uuid, '[{"hanzi":"不用担心，我会帮助你。","pinyin":"Búyòng dānxīn, wǒ huì bāngzhù nǐ.","tg":"Хавотир шудан лозим нест, ман ба ту ёрӣ медиҳам."}]'::jsonb),
('c5c71ae4-c56a-4634-a5aa-b53e8c864585'::uuid, '[{"hanzi":"现在出去不行，外面正在下雨。","pinyin":"Xiànzài chūqù bùxíng, wàimian zhèngzài xià yǔ.","tg":"Ҳоло берун рафтан намешавад, дар берун борон меборад."}]'::jsonb),
('07b5206f-6184-4e0e-b345-59793fd7d215'::uuid, '[{"hanzi":"我好久不见他了。","pinyin":"Wǒ hǎo jiǔ bújiàn tā le.","tg":"Ман кайҳо боз ӯро надидаам."}]'::jsonb),
('7b43b486-624f-47c8-8261-b755d0d7f56d'::uuid, '[{"hanzi":"我想去世界各地旅行。","pinyin":"Wǒ xiǎng qù shìjiè gèdì lǚxíng.","tg":"Ман мехоҳам ба гӯшаҳои гуногуни ҷаҳон сафар кунам."}]'::jsonb),
('cb8345bf-ebff-4463-bf3d-2faf19aa0c1a'::uuid, '[{"hanzi":"学校在我们家东边。","pinyin":"Xuéxiào zài wǒmen jiā dōngbian.","tg":"Мактаб дар тарафи шарқии хонаи мо ҷойгир аст."}]'::jsonb),
('a31d60f4-9803-4d90-96c0-21b0801a1614'::uuid, '[{"hanzi":"我爷爷住在中国东北。","pinyin":"Wǒ yéye zhù zài Zhōngguó dōngběi.","tg":"Бобои ман дар шимолу шарқи Чин зиндагӣ мекунад."}]'::jsonb),
('4eb1f3ca-dcd8-4727-b762-1b44d4256e44'::uuid, '[{"hanzi":"这个城市在北京的东南方向。","pinyin":"Zhège chéngshì zài Běijīng de dōngnán fāngxiàng.","tg":"Ин шаҳр дар самти ҷанубу шарқии Пекин ҷойгир аст."}]'::jsonb),
('b84cce39-4314-4f7a-aa2a-cb4484145fde'::uuid, '[{"hanzi":"太阳从东方升起。","pinyin":"Tàiyáng cóng dōngfāng shēngqǐ.","tg":"Офтоб аз шарқ тулӯъ мекунад."}]'::jsonb),
('0d1b3327-ffbb-428b-8287-6fb67920c241'::uuid, '[{"hanzi":"他不小心把钥匙丢了。","pinyin":"Tā bù xiǎoxīn bǎ yàoshi diū le.","tg":"Ӯ калидро тасодуфан гум кард."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
