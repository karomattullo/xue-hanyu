-- Correct a stray English word in HSK 6 飘 translation.
update public.dictionary_entries
set translations = jsonb_set(
  jsonb_set(coalesce(translations,'{}'::jsonb),'{tg}',to_jsonb('дар ҳаво шино кардан; паридан; ларзидан'::text)),
  '{ru}',to_jsonb('парить; развеваться; колыхаться'::text)
)
where hsk_level=6 and hanzi='飘' and pinyin='piāo'
and pos='verb';
