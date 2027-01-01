-- Complete the final missing HSK 4 dictionary example in batch 05
update public.dictionary_entries
set examples='[{"hanzi":"天气很冷，出门前要保护好鼻子。","pinyin":"Tiānqì hěn lěng, chūmén qián yào bǎohù hǎo bízi.","tg":"Ҳаво хеле сард аст, пеш аз баромадан биниро хуб муҳофизат кардан лозим."}]'::jsonb
where id='1235abf5-b27e-4209-99b2-ded903e7e7e4'::uuid and hsk_level=4
and (examples is null or examples='null'::jsonb or examples='[]'::jsonb or examples='{}'::jsonb);
