-- Correct HSK 4 亮 example sentence
update public.dictionary_entries set examples='[{"hanzi":"房间里的灯很亮。","pinyin":"Fángjiān lǐ de dēng hěn liàng.","tg":"Чароғи дохили ҳуҷра хеле равшан аст."}]'::jsonb where id='73030bb6-b261-4131-9ce1-d62c5b7e5e75'::uuid and hsk_level=4;
