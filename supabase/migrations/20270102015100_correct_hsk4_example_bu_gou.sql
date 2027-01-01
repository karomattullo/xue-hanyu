-- Correct HSK 4 不够 example sentence
update public.dictionary_entries set examples='[{"hanzi":"这些椅子不够，还需要再拿几把。","pinyin":"Zhèxiē yǐzi búgòu, hái xūyào zài ná jǐ bǎ.","tg":"Ин курсӣҳо кофӣ нестанд, боз чандто овардан лозим аст."}]'::jsonb where id='6b3ea8c6-f607-4d7e-a15d-dfda5e0df57d'::uuid and hsk_level=4;
