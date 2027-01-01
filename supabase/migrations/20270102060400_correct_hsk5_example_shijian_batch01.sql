-- Correct natural classifier usage for 事件 in HSK 5 batch 01
update public.dictionary_entries
set examples='[{"hanzi":"这起事件引起了大家的关注。","pinyin":"Zhè qǐ shìjiàn yǐnqǐ le dàjiā de guānzhù.","tg":"Ин воқеа диққати ҳамаро ҷалб кард."}]'::jsonb
where id='4e71b5c9-0880-4818-b532-fc01a1973ab3'::uuid and hsk_level=5;
