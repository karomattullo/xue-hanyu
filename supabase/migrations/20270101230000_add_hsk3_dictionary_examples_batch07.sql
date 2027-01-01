-- HSK 3 dictionary example sentences, batch 07
with data(id,examples) as (values
('68ab2bc5-80b6-43b3-8c41-f6fa53b90271'::uuid, '[{"hanzi":"我只有一个哥哥。","pinyin":"Wǒ zhǐ yǒu yí ge gēge.","tg":"Ман танҳо як бародари калонӣ дорам."}]'::jsonb),
('affeca57-8d25-4059-a245-1a275eabd47f'::uuid, '[{"hanzi":"我只是想问一个问题。","pinyin":"Wǒ zhǐshì xiǎng wèn yí ge wèntí.","tg":"Ман танҳо мехоҳам як савол диҳам."}]'::jsonb),
('f87b05b0-19f1-4116-8480-b3cc7d491d99'::uuid, '[{"hanzi":"只有努力，才能取得好成绩。","pinyin":"Zhǐyǒu nǔlì, cái néng qǔdé hǎo chéngjì.","tg":"Танҳо бо кӯшиш метавон натиҷаи хуб ба даст овард."}]'::jsonb),
('94ad1ad5-a16f-4d53-abc9-9f9bc1091473'::uuid, '[{"hanzi":"今天太晚了，我只能明天去。","pinyin":"Jīntiān tài wǎn le, wǒ zhǐnéng míngtiān qù.","tg":"Имрӯз хеле дер шуд, ман маҷбурам пагоҳ равам."}]'::jsonb),
('c424ca8a-d740-43a2-9a07-b3d62d0d88ce'::uuid, '[{"hanzi":"只要你认真学习，就会进步。","pinyin":"Zhǐyào nǐ rènzhēn xuéxí, jiù huì jìnbù.","tg":"Агар ту бо ҷиддият таҳсил кунӣ, пешрафт мекунӣ."}]'::jsonb),
('27ce097d-3318-47ff-996b-426ff250dcb8'::uuid, '[{"hanzi":"这个办法可行。","pinyin":"Zhège bànfǎ kěxíng.","tg":"Ин усул қобили иҷро аст."}]'::jsonb),
('aeb23be0-2559-4639-a9c3-4cdba64e7f5e'::uuid, '[{"hanzi":"我想去，可是今天没有时间。","pinyin":"Wǒ xiǎng qù, kěshì jīntiān méiyǒu shíjiān.","tg":"Ман рафтан мехоҳам, аммо имрӯз вақт надорам."}]'::jsonb),
('6d404084-55a8-4d87-9af2-f756784325b1'::uuid, '[{"hanzi":"那只小猫非常可爱。","pinyin":"Nà zhī xiǎomāo fēicháng kě’ài.","tg":"Он гурбачаи хурд хеле дилписанд аст."}]'::jsonb),
('95837504-9951-4e31-bd50-e89b098ee1c8'::uuid, '[{"hanzi":"请告诉我你的电话号码。","pinyin":"Qǐng gàosu wǒ nǐ de diànhuà hàomǎ.","tg":"Лутфан рақами телефони худро ба ман гӯед."}]'::jsonb),
('05affd9f-79c4-49bf-9d14-8af74a27c1dc'::uuid, '[{"hanzi":"司机正在等我们。","pinyin":"Sījī zhèngzài děng wǒmen.","tg":"Ронанда моро интизор аст."}]'::jsonb),
('cf44531a-ef32-4994-91b0-f65053f58ad9'::uuid, '[{"hanzi":"这件衣服很合适。","pinyin":"Zhè jiàn yīfu hěn héshì.","tg":"Ин либос хеле мувофиқ аст."}]'::jsonb),
('12de9a5f-28be-44f0-82bc-11f8a138e7de'::uuid, '[{"hanzi":"我的同事都很友好。","pinyin":"Wǒ de tóngshì dōu hěn yǒuhǎo.","tg":"Ҳамаи ҳамкорони ман хеле меҳрубонанд."}]'::jsonb),
('ddf8c88e-af42-4dc3-b766-099b4ea09968'::uuid, '[{"hanzi":"我同意你的看法。","pinyin":"Wǒ tóngyì nǐ de kànfǎ.","tg":"Ман бо назари ту розӣ ҳастам."}]'::jsonb),
('300f9da9-e4b8-4004-b9bc-ca6e9bd493eb'::uuid, '[{"hanzi":"这位名人喜欢帮助别人。","pinyin":"Zhè wèi míngrén xǐhuan bāngzhù biérén.","tg":"Ин шахси машҳур ба дигарон ёрӣ расонданро дӯст медорад."}]'::jsonb),
('52b02f83-2749-4a99-8808-d1bc79bed74d'::uuid, '[{"hanzi":"老师把学生的名单写在黑板上。","pinyin":"Lǎoshī bǎ xuésheng de míngdān xiě zài hēibǎn shàng.","tg":"Омӯзгор рӯйхати хонандагонро дар тахтаи синф навишт."}]'::jsonb),
('cd3748ff-dc8e-4d32-bfb8-22d2f1195802'::uuid, '[{"hanzi":"后天我们有汉语课。","pinyin":"Hòutiān wǒmen yǒu Hànyǔ kè.","tg":"Пасфардо мо дарси забони чинӣ дорем."}]'::jsonb),
('63cc0262-ba81-42db-a167-9430d3fa1b5d'::uuid, '[{"hanzi":"后年我打算去中国留学。","pinyin":"Hòunián wǒ dǎsuàn qù Zhōngguó liúxué.","tg":"Соли баъд аз соли оянда ман ният дорам барои таҳсил ба Чин равам."}]'::jsonb),
('5c2cd640-bd42-40cb-b9e9-37c204204147'::uuid, '[{"hanzi":"后来他成了一名老师。","pinyin":"Hòulái tā chéng le yì míng lǎoshī.","tg":"Баъдтар ӯ омӯзгор шуд."}]'::jsonb),
('066a3a8f-c2e5-4aa7-ae1a-c61c16f0ad7f'::uuid, '[{"hanzi":"他向老师问了一个问题。","pinyin":"Tā xiàng lǎoshī wèn le yí ge wèntí.","tg":"Ӯ ба омӯзгор як савол дод."}]'::jsonb),
('52896d89-80f4-45eb-b686-e5a0a0678b52'::uuid, '[{"hanzi":"我听说这家饭馆很好吃。","pinyin":"Wǒ tīngshuō zhè jiā fànguǎn hěn hǎochī.","tg":"Ман шунидам, ки таомҳои ин тарабхона хеле болаззатанд."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
