-- HSK 1 dictionary example sentences, batch 12
with data(id,examples) as (values
('ecefb86a-deb6-45fb-918d-fb3068af5215'::uuid, '[{"hanzi":"我家有一只猫。","pinyin":"Wǒ jiā yǒu yì zhī māo.","tg":"Дар хонаи мо як гурба ҳаст."}]'::jsonb),
('ea073916-bcf2-43f6-ac91-876e4a801077'::uuid, '[{"hanzi":"孩子们在公园玩。","pinyin":"Háizimen zài gōngyuán wán.","tg":"Кӯдакон дар боғ бозӣ мекунанд."}]'::jsonb),
('2fe6c90a-0cf3-439e-b847-f213b7db31b7'::uuid, '[{"hanzi":"我现在很忙。","pinyin":"Wǒ xiànzài hěn máng.","tg":"Ҳоло ман хеле банд ҳастам."}]'::jsonb),
('aa8ed964-d743-4fba-a732-5af797d08c1b'::uuid, '[{"hanzi":"我今天生病了。","pinyin":"Wǒ jīntiān shēngbìng le.","tg":"Ман имрӯз бемор шудам."}]'::jsonb),
('8dbb3526-6000-44a1-8484-d11133752b12'::uuid, '[{"hanzi":"我们晚上看电影。","pinyin":"Wǒmen wǎnshang kàn diànyǐng.","tg":"Мо бегоҳ филм тамошо мекунем."}]'::jsonb),
('14de78ed-93ea-4f20-8f75-7a8bfd40b83c'::uuid, '[{"hanzi":"我和朋友去电影院。","pinyin":"Wǒ hé péngyou qù diànyǐngyuàn.","tg":"Ман бо дӯстам ба кинотеатр меравам."}]'::jsonb),
('5dbf690f-93c5-4145-acd3-9ef7c3e6b540'::uuid, '[{"hanzi":"爸爸喜欢看电视。","pinyin":"Bàba xǐhuan kàn diànshì.","tg":"Падар телевизор тамошо карданро дӯст медорад."}]'::jsonb),
('3b1b20ca-b292-4001-b2ae-f43d165bdb3e'::uuid, '[{"hanzi":"我用电脑学习汉语。","pinyin":"Wǒ yòng diànnǎo xuéxí Hànyǔ.","tg":"Ман бо компютер забони чиниро меомӯзам."}]'::jsonb),
('5bfdf373-7d4c-48ea-a372-1f7e13046d9e'::uuid, '[{"hanzi":"我给你打电话。","pinyin":"Wǒ gěi nǐ dǎ diànhuà.","tg":"Ман ба ту занг мезанам."}]'::jsonb),
('0b026d09-28f3-4b18-8ea2-60b0de17063f'::uuid, '[{"hanzi":"那个男学生是我的朋友。","pinyin":"Nàge nán xuésheng shì wǒ de péngyou.","tg":"Он хонандаи писар дӯсти ман аст."}]'::jsonb),
('6219ddae-7f31-45bc-b8ee-aa9a8c3b1907'::uuid, '[{"hanzi":"我的男朋友会说汉语。","pinyin":"Wǒ de nánpéngyou huì shuō Hànyǔ.","tg":"Дӯстписари ман бо забони чинӣ гап зада метавонад."}]'::jsonb),
('060fba45-f8e1-4a05-a9e9-dbe6562a4f36'::uuid, '[{"hanzi":"他生病了，今天不来。","pinyin":"Tā shēngbìng le, jīntiān bù lái.","tg":"Ӯ бемор аст ва имрӯз намеояд."}]'::jsonb),
('7a14825d-95de-4a39-8c53-e617478e496a'::uuid, '[{"hanzi":"我白天工作。","pinyin":"Wǒ báitiān gōngzuò.","tg":"Ман рӯзона кор мекунам."}]'::jsonb),
('e9de3e6d-faab-40b5-a2f1-dc7933206141'::uuid, '[{"hanzi":"我有一百元。","pinyin":"Wǒ yǒu yì bǎi yuán.","tg":"Ман сад юан дорам."}]'::jsonb),
('730607b8-17ec-4ff2-99b7-a8dc3e12b63c'::uuid, '[{"hanzi":"这是我的书。","pinyin":"Zhè shì wǒ de shū.","tg":"Ин китоби ман аст."}]'::jsonb),
('ac279b74-41d3-4572-b175-10ea997cda0b'::uuid, '[{"hanzi":"我每天看汉语书。","pinyin":"Wǒ měitiān kàn Hànyǔ shū.","tg":"Ман ҳар рӯз китоби забони чиниро мехонам."}]'::jsonb),
('114c8cc0-ccb3-43e2-a4b8-3dee3e4c2f09'::uuid, '[{"hanzi":"我去医院看病。","pinyin":"Wǒ qù yīyuàn kànbìng.","tg":"Ман барои муоина ба беморхона меравам."}]'::jsonb),
('c31b94f9-983d-4979-92a9-778691ded567'::uuid, '[{"hanzi":"我看见老师了。","pinyin":"Wǒ kànjiàn lǎoshī le.","tg":"Ман омӯзгорро дидам."}]'::jsonb),
('bf952bac-f992-4338-8022-5e168419fdf2'::uuid, '[{"hanzi":"这个苹果真好吃。","pinyin":"Zhège píngguǒ zhēn hǎochī.","tg":"Ин себ воқеан бомаза аст."}]'::jsonb),
('d8a14acc-5829-40f8-bd57-f7d2904fb630'::uuid, '[{"hanzi":"我晚上十点睡。","pinyin":"Wǒ wǎnshang shí diǎn shuì.","tg":"Ман бегоҳ соати даҳ мехобам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=1 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
