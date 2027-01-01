-- HSK 2 dictionary example sentences, batch 08
with data(id,examples) as (values
('a497eadc-0d0d-4203-ab84-29a494a72a8a'::uuid, '[{"hanzi":"自己的事情自己做。","pinyin":"Zìjǐ de shìqing zìjǐ zuò.","tg":"Корҳои худро худат иҷро кун."}]'::jsonb),
('3f2104df-018a-4c33-b7c9-67eda7e54797'::uuid, '[{"hanzi":"这张椅子很舒服。","pinyin":"Zhè zhāng yǐzi hěn shūfu.","tg":"Ин курсӣ хеле роҳат аст."}]'::jsonb),
('983a5001-a0ca-4cff-b0b1-e0afd55336df'::uuid, '[{"hanzi":"桌子上有很多花。","pinyin":"Zhuōzi shàng yǒu hěn duō huā.","tg":"Рӯйи миз гулҳои зиёд ҳастанд."}]'::jsonb),
('2c32296a-b09b-4d23-98f5-2d9f7123d16a'::uuid, '[{"hanzi":"买这本书花了十块钱。","pinyin":"Mǎi zhè běn shū huā le shí kuài qián.","tg":"Харидани ин китоб даҳ юан арзиш дошт."}]'::jsonb),
('df42f141-9194-4a6a-8e98-060288538adf'::uuid, '[{"hanzi":"我感冒了，要吃药。","pinyin":"Wǒ gǎnmào le, yào chī yào.","tg":"Ман шамол хӯрдам, бояд дору истеъмол кунам."}]'::jsonb),
('3766ecc5-423f-43f6-baaa-e08df87ee602'::uuid, '[{"hanzi":"我去药店买药。","pinyin":"Wǒ qù yàodiàn mǎi yào.","tg":"Ман барои харидани дору ба дорухона меравам."}]'::jsonb),
('525d0788-9dfe-4c36-865f-186304b3e890'::uuid, '[{"hanzi":"虽然今天很冷，但是我很开心。","pinyin":"Suīrán jīntiān hěn lěng, dànshì wǒ hěn kāixīn.","tg":"Ҳарчанд имрӯз ҳаво хунук аст, аммо ман хурсанд ҳастам."}]'::jsonb),
('4515b085-2f67-489a-bb8b-d7facdead56d'::uuid, '[{"hanzi":"这条裤子很便宜。","pinyin":"Zhè tiáo kùzi hěn piányi.","tg":"Ин шим арзон аст."}]'::jsonb),
('bcf43ab4-2f4c-4952-a40f-157a95508bd0'::uuid, '[{"hanzi":"请让我看看你的照片。","pinyin":"Qǐng ràng wǒ kànkan nǐ de zhàopiàn.","tg":"Лутфан, иҷозат диҳед аксатро бинам."}]'::jsonb),
('38615749-a666-4b75-914a-9ba2ff25aa19'::uuid, '[{"hanzi":"我记得他的名字。","pinyin":"Wǒ jìde tā de míngzi.","tg":"Ман номи ӯро дар хотир дорам."}]'::jsonb),
('a1b27a6a-616c-4c77-82e7-3a5f88a14210'::uuid, '[{"hanzi":"这个词是什么意思？","pinyin":"Zhège cí shì shénme yìsi?","tg":"Маънои ин калима чист?"}]'::jsonb),
('b395da4e-c5db-43cb-a91c-dba744d86de3'::uuid, '[{"hanzi":"我们走吧，时间不早了。","pinyin":"Wǒmen zǒu ba, shíjiān bù zǎo le.","tg":"Биёед равем, вақт дер шуд."}]'::jsonb),
('d72ea47f-c897-44a4-aa95-149c4259a9f5'::uuid, '[{"hanzi":"我每天走路去学校。","pinyin":"Wǒ měitiān zǒulù qù xuéxiào.","tg":"Ман ҳар рӯз пиёда ба мактаб меравам."}]'::jsonb),
('00a5ebee-eb60-497d-9509-e0c9b7c398ee'::uuid, '[{"hanzi":"孩子们早上七点起来。","pinyin":"Háizimen zǎoshang qī diǎn qǐlái.","tg":"Кӯдакон саҳар соати ҳафт мехезанд."}]'::jsonb),
('a602cc6a-82b5-4d92-824a-0a6b5b091a93'::uuid, '[{"hanzi":"我喜欢踢足球。","pinyin":"Wǒ xǐhuan tī zúqiú.","tg":"Ман футбол бозӣ карданро дӯст медорам."}]'::jsonb),
('c657bb12-45c6-4e59-baca-554844ecb572'::uuid, '[{"hanzi":"小狗跑得很快。","pinyin":"Xiǎo gǒu pǎo de hěn kuài.","tg":"Сагбачаи хурд хеле тез медавад."}]'::jsonb),
('12b52be2-b0d9-42a5-b64f-6f636449eb54'::uuid, '[{"hanzi":"我每天早上跑步。","pinyin":"Wǒ měitiān zǎoshang pǎobù.","tg":"Ман ҳар саҳар медавам."}]'::jsonb),
('682c6327-6cef-48ad-b3f9-55f4f11e1171'::uuid, '[{"hanzi":"我跟朋友一起去商店。","pinyin":"Wǒ gēn péngyou yìqǐ qù shāngdiàn.","tg":"Ман бо дӯстам якҷоя ба мағоза меравам."}]'::jsonb),
('c0785e14-0043-4e43-a29e-2e951a346c73'::uuid, '[{"hanzi":"这条路很长。","pinyin":"Zhè tiáo lù hěn cháng.","tg":"Ин роҳ хеле дароз аст."}]'::jsonb),
('0dd63dae-ced6-4ac3-a5bc-4e92128fb919'::uuid, '[{"hanzi":"我在路上遇见老师了。","pinyin":"Wǒ zài lùshang yùjiàn lǎoshī le.","tg":"Ман дар роҳ бо омӯзгор вохӯрдам."}]'::jsonb)
)
update public.dictionary_entries d set examples=data.examples from data where d.id=data.id and d.hsk_level=2 and (d.examples is null or d.examples='null'::jsonb or d.examples='[]'::jsonb or d.examples='{}'::jsonb);
