-- Validate and correct HSK 4 dictionary examples batch 04
update public.dictionary_entries
set examples='[{"hanzi":"大家周末聚在一起讨论学习计划。","pinyin":"Dàjiā zhōumò jù zài yìqǐ tǎolùn xuéxí jìhuà.","tg":"Ҳама рӯзҳои истироҳат ҷамъ омада, нақшаи таҳсилро муҳокима мекунанд."}]'::jsonb
where id='54bc23d9-a9d1-4771-af3f-31adcb651b88'::uuid and hsk_level=4
  and (examples is null or examples='null'::jsonb or examples='[]'::jsonb or examples='{}'::jsonb);

update public.dictionary_entries
set examples='[{"hanzi":"老虎是森林里非常强壮的动物。","pinyin":"Lǎohǔ shì sēnlín lǐ fēicháng qiángzhuàng de dòngwù.","tg":"Паланг ҳайвони хеле пурқуввати ҷангал аст."}]'::jsonb
where id='5c7357c4-4f05-40b9-bf45-f1c86aef03e0'::uuid and hsk_level=4;
