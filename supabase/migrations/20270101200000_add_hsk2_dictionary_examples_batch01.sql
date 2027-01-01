-- HSK 2 dictionary example sentences, batch 01
with data(id,examples) as (values
('0f324fe2-1443-49e7-9a45-e1da41f589d3'::uuid, '[{"hanzi":"请等我一会儿。","pinyin":"Qǐng děng wǒ yíhuìr.","tg":"Лутфан, каме маро интизор шав."}]'::jsonb),
('2f873652-778c-4e50-8137-9627dc9288ca'::uuid, '[{"hanzi":"我们一起去学校吧。","pinyin":"Wǒmen yìqǐ qù xuéxiào ba.","tg":"Биёед, якҷоя ба мактаб равем."}]'::jsonb),
('6d534fbf-3b4e-4754-bd0d-e0a52853ea95'::uuid, '[{"hanzi":"一万个人来了。","pinyin":"Yí wàn ge rén lái le.","tg":"Даҳ ҳазор нафар омаданд."}]'::jsonb),
('e3a24994-28c9-48d8-941b-70b16e4a6127'::uuid, '[{"hanzi":"她的丈夫是医生。","pinyin":"Tā de zhàngfu shì yīshēng.","tg":"Шавҳари ӯ духтур аст."}]'::jsonb),
('4c54dd75-77da-4cbe-94b6-1901cf163a5c'::uuid, '[{"hanzi":"他走上去了。","pinyin":"Tā zǒu shàngqù le.","tg":"Ӯ ба боло баромад."}]'::jsonb),
('372afec4-cb71-4cbd-ba5c-9073f77e94cf'::uuid, '[{"hanzi":"请你上来一下。","pinyin":"Qǐng nǐ shànglái yíxià.","tg":"Лутфан, як лаҳза ба боло биё."}]'::jsonb),
('ddc972f2-1974-48e0-bae4-f107fc7b3b65'::uuid, '[{"hanzi":"我晚上常常上网。","pinyin":"Wǒ wǎnshang chángcháng shàngwǎng.","tg":"Ман бегоҳ зуд-зуд ба интернет медароям."}]'::jsonb),
('2ef030f1-f1f3-4e33-810d-efa66ba54d4d'::uuid, '[{"hanzi":"书在桌子上面。","pinyin":"Shū zài zhuōzi shàngmiàn.","tg":"Китоб дар болои миз аст."}]'::jsonb),
('9c0640d9-2e34-4842-8fc9-71772a487268'::uuid, '[{"hanzi":"请继续走下去。","pinyin":"Qǐng jìxù zǒu xiàqù.","tg":"Лутфан, роҳ рафтанро идома деҳ."}]'::jsonb),
('e53511c1-0f7f-4c59-acde-37f796b32911'::uuid, '[{"hanzi":"他从楼上走下来了。","pinyin":"Tā cóng lóushàng zǒu xiàlái le.","tg":"Ӯ аз ошёнаи боло ба поён фаромад."}]'::jsonb),
('7156f7ff-90e5-42d4-9705-7553e3b20b64'::uuid, '[{"hanzi":"猫在桌子下面。","pinyin":"Māo zài zhuōzi xiàmiàn.","tg":"Гурба дар зери миз аст."}]'::jsonb),
('cca62f05-22d5-4cdd-984f-a5a062e194ee'::uuid, '[{"hanzi":"不好意思，我来晚了。","pinyin":"Bù hǎoyìsi, wǒ lái wǎn le.","tg":"Бубахшед, ман дер омадам."}]'::jsonb),
('c51c240f-3df7-4afd-98ba-cd4947af8e68'::uuid, '[{"hanzi":"这家饭店的菜不错。","pinyin":"Zhè jiā fàndiàn de cài búcuò.","tg":"Таомҳои ин тарабхона хубанд."}]'::jsonb),
('32b9fdff-5df5-4b8d-9d8d-4019eecda935'::uuid, '[{"hanzi":"他的个子很高。","pinyin":"Tā de gèzi hěn gāo.","tg":"Қади ӯ баланд аст."}]'::jsonb),
('3e0340ae-8e28-4bec-9414-4eee5e2f8860'::uuid, '[{"hanzi":"你为什么不去？","pinyin":"Nǐ wèishénme bú qù?","tg":"Чаро ту намеравӣ?"}]'::jsonb),
('b37c2ab6-5139-4fe9-a210-535093bf9000'::uuid, '[{"hanzi":"我的书包在椅子上。","pinyin":"Wǒ de shūbāo zài yǐzi shàng.","tg":"Сумкаи мактабии ман рӯйи курсӣ аст."}]'::jsonb),
('de5e1479-569c-420c-9adb-cb6465ef6bb8'::uuid, '[{"hanzi":"我有一件事情想告诉你。","pinyin":"Wǒ yǒu yí jiàn shìqing xiǎng gàosu nǐ.","tg":"Як масъала ҳаст, ки мехоҳам ба ту бигӯям."}]'::jsonb),
('9d75178e-6f18-408f-96b9-f97b7bdc616f'::uuid, '[{"hanzi":"我来介绍一下我的朋友。","pinyin":"Wǒ lái jièshào yíxià wǒ de péngyou.","tg":"Биё, дӯстамро муаррифӣ мекунам."}]'::jsonb),
('b6689d4a-7f93-4c57-b074-b80b601f7127'::uuid, '[{"hanzi":"我从家里来。","pinyin":"Wǒ cóng jiālǐ lái.","tg":"Ман аз хона омадам."}]'::jsonb),
('9dc8e16e-935c-4648-ae5a-2ca9035914e2'::uuid, '[{"hanzi":"我从小喜欢汉语。","pinyin":"Wǒ cóngxiǎo xǐhuan Hànyǔ.","tg":"Ман аз кӯдакӣ забони чиниро дӯст медорам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
