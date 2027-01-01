-- HSK 3 dictionary example sentences, batch 04
with data(id,examples) as (values
('33fa44a5-0447-4aeb-8b3a-2e14a637b43a'::uuid, '[{"hanzi":"其实，我已经看过这本书了。","pinyin":"Qíshí, wǒ yǐjīng kàn guo zhè běn shū le.","tg":"Дар асл, ман ин китобро аллакай хондаам."}]'::jsonb),
('eea00afb-f0d0-4b93-a18c-18608700ac57'::uuid, '[{"hanzi":"我家养了一只小狗。","pinyin":"Wǒ jiā yǎng le yì zhī xiǎogǒu.","tg":"Оилаи мо як сагбачаро нигоҳубин мекунад."}]'::jsonb),
('e1d39e49-808f-4dfb-8ea1-d87588a6b094'::uuid, '[{"hanzi":"最后一个问题比较难。","pinyin":"Zuìhòu yí ge wèntí bǐjiào nán.","tg":"Саволи охирин нисбатан душвор аст."}]'::jsonb),
('d251808e-f20d-474d-964e-3399de9b8e79'::uuid, '[{"hanzi":"你最好早点儿休息。","pinyin":"Nǐ zuìhǎo zǎodiǎnr xiūxi.","tg":"Беҳтараш ту барвақттар истироҳат кун."}]'::jsonb),
('ccefc0ab-fcf4-41df-aee6-5f1bbf5478a8'::uuid, '[{"hanzi":"最近天气越来越暖和了。","pinyin":"Zuìjìn tiānqì yuèláiyuè nuǎnhuo le.","tg":"Вақтҳои охир ҳаво рӯз то рӯз гармтар шуда истодааст."}]'::jsonb),
('a08e9f51-593e-4c2d-8fe0-17b8b9550a37'::uuid, '[{"hanzi":"冬天这里常常下雪。","pinyin":"Dōngtiān zhèlǐ chángcháng xià xuě.","tg":"Зимистон дар ин ҷо зуд-зуд барф меборад."}]'::jsonb),
('eca3191f-0223-46bd-8222-2e7e2cd8af0b'::uuid, '[{"hanzi":"水太冷了，里面有冰。","pinyin":"Shuǐ tài lěng le, lǐmiàn yǒu bīng.","tg":"Об хеле хунук аст, дар он ях ҳаст."}]'::jsonb),
('2f211c03-06a8-4de6-992c-41bf29575cdd'::uuid, '[{"hanzi":"天气热的时候，我喜欢吃冰激凌。","pinyin":"Tiānqì rè de shíhou, wǒ xǐhuan chī bīngjīlíng.","tg":"Вақте ҳаво гарм аст, ман хӯрдани яхмосро дӯст медорам."}]'::jsonb),
('9358c0ab-f8b4-42d1-a519-1ac647563524'::uuid, '[{"hanzi":"牛奶在冰箱里。","pinyin":"Niúnǎi zài bīngxiāng lǐ.","tg":"Шир дар яхдон аст."}]'::jsonb),
('b73734b6-9f8e-498b-aad5-fcfb1ce037bc'::uuid, '[{"hanzi":"我们决定明天去爬山。","pinyin":"Wǒmen juédìng míngtiān qù páshān.","tg":"Мо қарор кардем, ки пагоҳ ба кӯҳнавардӣ равем."}]'::jsonb),
('25827fdd-6f44-4a48-b420-a966d4741e48'::uuid, '[{"hanzi":"晚上外面很凉快。","pinyin":"Wǎnshang wàimiàn hěn liángkuai.","tg":"Бегоҳ дар берун ҳаво хеле салқин аст."}]'::jsonb),
('b83ae902-8c8b-4fd7-b9bf-7a5221e7c51d'::uuid, '[{"hanzi":"今天我几乎没有时间休息。","pinyin":"Jīntiān wǒ jīhū méiyǒu shíjiān xiūxi.","tg":"Имрӯз ман қариб барои истироҳат вақт надоштам."}]'::jsonb),
('ac89eb80-71cb-4faf-90af-32cb4b954ebd'::uuid, '[{"hanzi":"火车早上八点出发。","pinyin":"Huǒchē zǎoshang bā diǎn chūfā.","tg":"Қатора соати ҳашти саҳар роҳ мебарояд."}]'::jsonb),
('19a4f279-adf2-4ffc-8048-c9dada102e91'::uuid, '[{"hanzi":"我出生在一个小城市。","pinyin":"Wǒ chūshēng zài yí ge xiǎo chéngshì.","tg":"Ман дар як шаҳри хурд таваллуд шудаам."}]'::jsonb),
('a4a13408-b7f4-4b66-8fa3-5b4dbf00f4c7'::uuid, '[{"hanzi":"医生说他明天可以出院。","pinyin":"Yīshēng shuō tā míngtiān kěyǐ chūyuàn.","tg":"Духтур гуфт, ки ӯ пагоҳ метавонад аз беморхона ҷавоб шавад."}]'::jsonb),
('aeac698a-34ce-4f0f-9798-88aca4348770'::uuid, '[{"hanzi":"请把这些书分开放。","pinyin":"Qǐng bǎ zhèxiē shū fēnkāi fàng.","tg":"Лутфан ин китобҳоро ҷудо гузоред."}]'::jsonb),
('3fd4f312-41aa-46c2-a6b0-4be8f8c57714'::uuid, '[{"hanzi":"我刚到家，还没吃饭。","pinyin":"Wǒ gāng dào jiā, hái méi chīfàn.","tg":"Ман ҳозир ба хона расидам, ҳанӯз хӯрок нахӯрдаам."}]'::jsonb),
('b2341d85-4569-4b05-b8c5-9e5c91946b3b'::uuid, '[{"hanzi":"他刚刚给我打了电话。","pinyin":"Tā gānggāng gěi wǒ dǎ le diànhuà.","tg":"Ӯ ҳамин ҳозир ба ман занг зад."}]'::jsonb),
('64ea9786-1ccd-4ed3-afb1-ab4211d2a472'::uuid, '[{"hanzi":"刚才有人来找你。","pinyin":"Gāngcái yǒu rén lái zhǎo nǐ.","tg":"Чанд лаҳза пеш касе ба ҷустуҷӯи ту омад."}]'::jsonb),
('4dcb1b20-04be-472e-833d-9d51e9d0cd84'::uuid, '[{"hanzi":"我姐姐在初中教数学。","pinyin":"Wǒ jiějie zài chūzhōng jiāo shùxué.","tg":"Хоҳари калонии ман дар мактаби миёна математика дарс медиҳад."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
