update public.dictionary_entries d
set examples = v.examples
from (values
('80d3095b-2838-4820-ae0f-ce6fec9d1673'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我一天喝一杯水。','pinyin','Wǒ yì tiān hē yì bēi shuǐ.','tg','Ман дар як рӯз як пиёла об менӯшам。'))),
('ad20f696-7056-4635-ada4-b2f01786da2a'::uuid, jsonb_build_array(jsonb_build_object('hanzi','请等一下。','pinyin','Qǐng děng yíxià.','tg','Лутфан, каме интизор шавед。'))),
('f0091f5c-ce02-42ac-9609-824026b8b57f'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我买了一些水果。','pinyin','Wǒ mǎi le yìxiē shuǐguǒ.','tg','Ман каме мева харидам。'))),
('cd676f9c-9727-419b-aff7-d2a75e7a6270'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这个苹果我吃了一半。','pinyin','Zhège píngguǒ wǒ chī le yíbàn.','tg','Ман нисфи ин себро хӯрдам。'))),
('c3d63f23-cc0a-413e-a38e-be50458151c1'::uuid, jsonb_build_array(jsonb_build_object('hanzi','请给我一点儿水。','pinyin','Qǐng gěi wǒ yìdiǎnr shuǐ.','tg','Лутфан, ба ман каме об диҳед。'))),
('b425118c-4895-4747-816f-f72e2d71586b'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我家有七个人。','pinyin','Wǒ jiā yǒu qī ge rén.','tg','Дар оилаи ман ҳафт нафар ҳастанд。'))),
('ceb730c6-bad6-436d-9385-ab50b540d5cc'::uuid, jsonb_build_array(jsonb_build_object('hanzi','桌子上有三个苹果。','pinyin','Zhuōzi shàng yǒu sān ge píngguǒ.','tg','Дар рӯйи миз се себ ҳаст。'))),
('1f823374-fc35-477d-a957-f3ec5ddebd72'::uuid, jsonb_build_array(jsonb_build_object('hanzi','书在桌子上。','pinyin','Shū zài zhuōzi shàng.','tg','Китоб дар болои миз аст。'))),
('71cf3aeb-c56a-4dbf-98ee-5978090f4312'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我上午有汉语课。','pinyin','Wǒ shàngwǔ yǒu Hànyǔ kè.','tg','Ман саҳар дарси забони чинӣ дорам。'))),
('b14999dc-c9d1-4f4f-890a-5675a505b497'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我每天早上八点上学。','pinyin','Wǒ měitiān zǎoshang bā diǎn shàngxué.','tg','Ман ҳар рӯз соати ҳашт ба мактаб меравам。'))),
('4b3cb696-1e09-4e0a-8de8-54efc7d40302'::uuid, jsonb_build_array(jsonb_build_object('hanzi','爸爸每天八点上班。','pinyin','Bàba měitiān bā diǎn shàngbān.','tg','Падар ҳар рӯз соати ҳашт ба кор меравад。'))),
('d0bd043f-f0c0-497f-956d-e29453672f88'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我们现在上课。','pinyin','Wǒmen xiànzài shàngkè.','tg','Мо ҳоло дарс мехонем。'))),
('24e77f85-6e2b-48c6-a61f-f36016d354cc'::uuid, jsonb_build_array(jsonb_build_object('hanzi','猫在桌子下。','pinyin','Māo zài zhuōzi xià.','tg','Гурба дар зери миз аст。'))),
('a490be5a-44a3-4af5-b725-9b68cd071002'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我下午去商店。','pinyin','Wǒ xiàwǔ qù shāngdiàn.','tg','Ман баъд аз нисфирӯзӣ ба мағоза меравам。'))),
('aa8feefb-2d34-43dd-8cdf-d3914b422b82'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我五点下班。','pinyin','Wǒ wǔ diǎn xiàbān.','tg','Ман соати панҷ аз кор мебароям。'))),
('2dc63e29-8f9d-43bc-ab14-cc5ef0a97705'::uuid, jsonb_build_array(jsonb_build_object('hanzi','下课以后我们去吃饭。','pinyin','Xiàkè yǐhòu wǒmen qù chīfàn.','tg','Баъд аз дарс мо барои хӯрокхӯрӣ меравем。'))),
('be452e2e-7932-4268-9698-d450ad88fd94'::uuid, jsonb_build_array(jsonb_build_object('hanzi','今天下雨了。','pinyin','Jīntiān xiàyǔ le.','tg','Имрӯз борон борид。'))),
('7c183880-d539-435c-87c3-5542cd288d85'::uuid, jsonb_build_array(jsonb_build_object('hanzi','我不是老师。','pinyin','Wǒ bú shì lǎoshī.','tg','Ман омӯзгор нестам。'))),
('7865fb03-6590-4695-9079-1684c3ebfb67'::uuid, jsonb_build_array(jsonb_build_object('hanzi','谢谢你！——不客气！','pinyin','Xièxie nǐ! — Bú kèqi!','tg','Ташаккур! — Марҳамат!'))),
('7b41f6b0-92eb-45e1-985d-4f18523fc675'::uuid, jsonb_build_array(jsonb_build_object('hanzi','这里不要拍照。','pinyin','Zhèlǐ bú yào pāizhào.','tg','Дар ин ҷо акс гирифтан мумкин нест。')))
) as v(id, examples)
where d.id = v.id;
