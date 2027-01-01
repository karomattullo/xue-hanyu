-- HSK 1 dictionary example sentences, batch 13
with data(id,examples) as (values
('2b117828-77c6-4664-b5be-0e15fd8c7c18'::uuid, '[{"hanzi":"我每天十点睡觉。","pinyin":"Wǒ měitiān shí diǎn shuìjiào.","tg":"Ман ҳар рӯз соати даҳ мехобам."}]'::jsonb),
('a08ec33a-3e0c-4d07-b1e1-bdb28781fcc4'::uuid, '[{"hanzi":"我知道他的名字。","pinyin":"Wǒ zhīdào tā de míngzi.","tg":"Ман номи ӯро медонам."}]'::jsonb),
('5c05e00f-fee2-4798-aff0-e6f674fc8f36'::uuid, '[{"hanzi":"今天我穿蓝色衣服。","pinyin":"Jīntiān wǒ chuān lánsè yīfu.","tg":"Имрӯз ман либоси кабуд мепӯшам."}]'::jsonb),
('108f976c-4e3b-4847-b26a-947bb9110ceb'::uuid, '[{"hanzi":"我是第一个学生。","pinyin":"Wǒ shì dì yí ge xuésheng.","tg":"Ман хонандаи якум ҳастам."}]'::jsonb),
('f3f15987-377b-48ba-93ee-660d11841bff'::uuid, '[{"hanzi":"我喜欢吃米饭。","pinyin":"Wǒ xǐhuan chī mǐfàn.","tg":"Ман хӯрдани биринҷро дӯст медорам."}]'::jsonb),
('04024d50-3bdd-4e21-8113-08dca4a7cfba'::uuid, '[{"hanzi":"请给我一杯水。","pinyin":"Qǐng gěi wǒ yì bēi shuǐ.","tg":"Лутфан, ба ман як пиёла об диҳед."}]'::jsonb),
('53d9b4ed-5bf0-4a7b-af3e-997308e2e573'::uuid, '[{"hanzi":"老师在教室里。","pinyin":"Lǎoshī zài jiàoshì lǐ.","tg":"Омӯзгор дар синф аст."}]'::jsonb),
('df88bd61-30af-476c-9646-0c47956ba58a'::uuid, '[{"hanzi":"我能说一点儿汉语。","pinyin":"Wǒ néng shuō yìdiǎnr Hànyǔ.","tg":"Ман каме бо забони чинӣ гап зада метавонам."}]'::jsonb),
('d66df2ff-69f2-4c1e-93c2-20e85775a135'::uuid, '[{"hanzi":"我每天吃一个苹果。","pinyin":"Wǒ měitiān chī yí ge píngguǒ.","tg":"Ман ҳар рӯз як себ мехӯрам."}]'::jsonb),
('e54a84db-dc73-4411-9534-2beb5083fe6f'::uuid, '[{"hanzi":"我喜欢喝茶。","pinyin":"Wǒ xǐhuan hē chá.","tg":"Ман чой нӯшиданро дӯст медорам."}]'::jsonb),
('16bded96-de75-4f91-9965-bdf17cd0af80'::uuid, '[{"hanzi":"妈妈做了很多菜。","pinyin":"Māma zuò le hěn duō cài.","tg":"Модар таомҳои зиёд пухт."}]'::jsonb),
('ccad1056-7119-43b7-b24b-2f6c11a67292'::uuid, '[{"hanzi":"我的衣服是新的。","pinyin":"Wǒ de yīfu shì xīn de.","tg":"Либоси ман нав аст."}]'::jsonb),
('56b0a658-6093-4db5-b010-d639a9391c3d'::uuid, '[{"hanzi":"我要一杯茶。","pinyin":"Wǒ yào yì bēi chá.","tg":"Ман як пиёла чой мехоҳам."}]'::jsonb),
('b5608d25-82e8-4ca1-bd67-ef44773bcc61'::uuid, '[{"hanzi":"明天我想见你。","pinyin":"Míngtiān wǒ xiǎng jiàn nǐ.","tg":"Пагоҳ ман мехоҳам туро бинам."}]'::jsonb),
('c22697a1-3e2b-4c4e-a339-55c5afc003c9'::uuid, '[{"hanzi":"我觉得汉语很有意思。","pinyin":"Wǒ juéde Hànyǔ hěn yǒu yìsi.","tg":"Ба фикри ман, забони чинӣ хеле ҷолиб аст."}]'::jsonb),
('1e99cbab-0454-472d-82e9-2f8b04c9ae68'::uuid, '[{"hanzi":"我认识这个老师。","pinyin":"Wǒ rènshi zhège lǎoshī.","tg":"Ман ин омӯзгорро мешиносам."}]'::jsonb),
('22c79ca5-1a71-4bad-a5a2-ff8cb2923c03'::uuid, '[{"hanzi":"请说汉语。","pinyin":"Qǐng shuō Hànyǔ.","tg":"Лутфан, бо забони чинӣ гап занед."}]'::jsonb),
('5e593441-66c2-4d84-8f88-367e1ed20333'::uuid, '[{"hanzi":"我们在教室里说话。","pinyin":"Wǒmen zài jiàoshì lǐ shuōhuà.","tg":"Мо дар синф суҳбат мекунем."}]'::jsonb),
('6f023f53-b5dd-472b-a8a4-e11daa8cd709'::uuid, '[{"hanzi":"请进来！","pinyin":"Qǐng jìnlái!","tg":"Марҳамат, дароед!"}]'::jsonb),
('7441264b-c30b-497c-b733-203ead772d54'::uuid, '[{"hanzi":"请问，厕所在哪里？","pinyin":"Qǐngwèn, cèsuǒ zài nǎlǐ?","tg":"Мебахшед, ҳоҷатхона дар куҷост?"}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
