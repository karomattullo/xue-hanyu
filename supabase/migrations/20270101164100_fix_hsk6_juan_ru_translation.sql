-- Remove a stray Chinese character from the Russian translation of 卷.
update public.dictionary_entries
set translations=jsonb_set(coalesce(translations,'{}'::jsonb),'{ru}',to_jsonb('том; экзаменационный лист; свиток'::text))
where hsk_level=6 and hanzi='卷' and pinyin='juàn';
