-- Correct the HSK 4 classifier example and verify batch 05
update public.dictionary_entries
set examples='[{"hanzi":"这部电影很受年轻人欢迎。","pinyin":"Zhè bù diànyǐng hěn shòu niánqīng rén huānyíng.","tg":"Ин филм дар байни ҷавонон хеле машҳур аст."}]'::jsonb
where id='920b87ef-0a85-45ba-a5d1-3e299ac35b22'::uuid and hsk_level=4;

select count(*) total,
count(*) filter(where examples is not null and examples<>'null'::jsonb and examples<>'[]'::jsonb and examples<>'{}'::jsonb) with_examples,
count(*) filter(where examples is null or examples='null'::jsonb or examples='[]'::jsonb or examples='{}'::jsonb) without_examples,
count(*) filter(where jsonb_typeof(examples)='array' and jsonb_array_length(examples)=1 and examples->0 ? 'hanzi' and examples->0 ? 'pinyin' and examples->0 ? 'tg') valid_one_example
from public.dictionary_entries where hsk_level=4;
