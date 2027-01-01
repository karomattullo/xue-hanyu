-- HSK 3 dictionary example sentences, batch 16
with data(id,examples) as (values
('6d302fb6-5212-43a4-8f6d-9eb6a0758b72'::uuid, '[{"hanzi":"进站以前，请先检票。","pinyin":"Jìnzhàn yǐqián, qǐng xiān jiǎnpiào.","tg":"Пеш аз ворид шудан ба истгоҳ, аввал чиптаро санҷед."}]'::jsonb),
('7312d785-674a-4508-8bb1-bac0290a9d61'::uuid, '[{"hanzi":"请从楼梯走上去。","pinyin":"Qǐng cóng lóutī zǒu shàngqu.","tg":"Лутфан, аз зинапоя боло равед."}]'::jsonb),
('4b677ee0-c5ad-4169-8ed7-f932e4a321dc'::uuid, '[{"hanzi":"欢迎你来我们学校参观。","pinyin":"Huānyíng nǐ lái wǒmen xuéxiào cānguān.","tg":"Хуш омадед, ки ба мактаби мо барои тамошо омадед."}]'::jsonb),
('6bb4d1ff-24ed-4d00-8a0c-9b02ab865cd9'::uuid, '[{"hanzi":"这段路不太长，我们走过去吧。","pinyin":"Zhè duàn lù bú tài cháng, wǒmen zǒu guòqu ba.","tg":"Ин қитъаи роҳ чандон дур нест, биёед пиёда равем."}]'::jsonb),
('d83d249e-e556-4909-8608-6a4618954590'::uuid, '[{"hanzi":"我喜欢水果，比如苹果和香蕉。","pinyin":"Wǒ xǐhuan shuǐguǒ, bǐrú píngguǒ hé xiāngjiāo.","tg":"Ман меваҳоро дӯст медорам, масалан себ ва бананро."}]'::jsonb),
('58e33d08-dd5e-4abd-82c3-a28103ea24bc'::uuid, '[{"hanzi":"我们学校下周有一场篮球比赛。","pinyin":"Wǒmen xuéxiào xià zhōu yǒu yì chǎng lánqiú bǐsài.","tg":"Ҳафтаи оянда дар мактаби мо мусобиқаи баскетбол баргузор мешавад."}]'::jsonb),
('e1be3172-c9bc-42e5-ae21-0258ab89a08e'::uuid, '[{"hanzi":"今天的天气比较暖和。","pinyin":"Jīntiān de tiānqì bǐjiào nuǎnhuo.","tg":"Ҳавои имрӯз нисбатан гарм аст."}]'::jsonb),
('1bd8a650-ad60-4ecf-82aa-f354cf36b99b'::uuid, '[{"hanzi":"这件毛衣很暖和。","pinyin":"Zhè jiàn máoyī hěn nuǎnhuo.","tg":"Ин свитер хеле гарм аст."}]'::jsonb),
('7318a72b-585c-4abb-9626-9f08e5f43fa4'::uuid, '[{"hanzi":"他的汉语水平提高了很多。","pinyin":"Tā de Hànyǔ shuǐpíng tígāo le hěn duō.","tg":"Сатҳи забони чинии ӯ хеле баланд шуд."}]'::jsonb),
('57110e45-e221-4098-a434-2baa2be41ecd'::uuid, '[{"hanzi":"我爸爸每天开汽车去上班。","pinyin":"Wǒ bàba měitiān kāi qìchē qù shàngbān.","tg":"Падарам ҳар рӯз бо мошин ба кор меравад."}]'::jsonb),
('75cb399a-3b6b-4e39-9515-383f60e732b1'::uuid, '[{"hanzi":"客人坐在沙发上聊天。","pinyin":"Kèrén zuò zài shāfā shàng liáotiān.","tg":"Меҳмонон дар болои диван нишаста суҳбат мекунанд."}]'::jsonb),
('1a4a6b64-ecd3-4265-aa60-264c95264fc9'::uuid, '[{"hanzi":"孩子们在河边散步。","pinyin":"Háizimen zài hébiān sànbù.","tg":"Кӯдакон дар соҳили дарё сайругашт мекунанд."}]'::jsonb),
('61bd9946-9dd7-4ce5-9520-870f7a26e4f0'::uuid, '[{"hanzi":"过马路的时候要注意安全。","pinyin":"Guò mǎlù de shíhou yào zhùyì ānquán.","tg":"Ҳангоми аз роҳ гузаштан ба бехатарӣ диққат диҳед."}]'::jsonb),
('8e5422e3-ba02-465d-a02d-7cea5ce85cba'::uuid, '[{"hanzi":"运动以后，我喜欢洗澡。","pinyin":"Yùndòng yǐhòu, wǒ xǐhuan xǐzǎo.","tg":"Пас аз машқ ман душ гирифтанро дӯст медорам."}]'::jsonb),
('076c0974-86a4-4e15-b5e0-d9a5ddebccdd'::uuid, '[{"hanzi":"妈妈把衣服放进洗衣机里。","pinyin":"Māma bǎ yīfu fàng jìn xǐyījī lǐ.","tg":"Модар либосҳоро ба мошини ҷомашӯӣ мегузорад."}]'::jsonb),
('e5c5681e-c99f-4a00-82eb-18c5de9dc620'::uuid, '[{"hanzi":"暑假我们想去海边玩。","pinyin":"Shǔjià wǒmen xiǎng qù hǎibiān wán.","tg":"Дар таътили тобистона мехоҳем ба соҳили баҳр равем."}]'::jsonb),
('52a16e4e-9659-46c4-b554-4ccbc2890c20'::uuid, '[{"hanzi":"请把你的名字写清楚。","pinyin":"Qǐng bǎ nǐ de míngzi xiě qīngchu.","tg":"Лутфан, номатонро равшан нависед."}]'::jsonb),
('7736e010-837a-4299-9faf-7a115783db48'::uuid, '[{"hanzi":"走了很久以后，我觉得有点儿渴。","pinyin":"Zǒu le hěn jiǔ yǐhòu, wǒ juéde yǒudiǎnr kě.","tg":"Пас аз муддати дароз роҳ рафтан каме ташна шудам."}]'::jsonb),
('46b66ca8-4b86-4c46-8d53-2b19044eea71'::uuid, '[{"hanzi":"很多游客喜欢参观这座古城。","pinyin":"Hěn duō yóukè xǐhuan cānguān zhè zuò gǔchéng.","tg":"Бисёр сайёҳон дидани ин шаҳри қадимиро дӯст медоранд."}]'::jsonb),
('9a8e3fba-460e-44ce-8ada-5f4ae21a6ffa'::uuid, '[{"hanzi":"孩子们在公园里玩游戏。","pinyin":"Háizimen zài gōngyuán lǐ wán yóuxì.","tg":"Кӯдакон дар боғ бозӣ мекунанд."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=3 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
