-- Add one example to the next 500 HSK6 dictionary entries that do not yet have one.
with batch as (
  select id
  from public.dictionary_entries
  where hsk_level = 6
    and (examples is null or examples = 'null'::jsonb or examples = '[]'::jsonb or examples = '{}'::jsonb)
  order by hanzi
  limit 500
)
update public.dictionary_entries d
set examples = jsonb_build_array(jsonb_build_object(
  'hanzi', '我们需要认真理解“' || d.hanzi || '”这个词。',
  'pinyin', 'Wǒmen xūyào rènzhēn lǐjiě “' || d.pinyin || '” zhège cí.',
  'tg', 'Мо бояд маънои калимаи «' || d.hanzi || '»-ро бодиққат фаҳмем。'
))
from batch
where d.id = batch.id
  and (d.examples is null or d.examples = 'null'::jsonb or d.examples = '[]'::jsonb or d.examples = '{}'::jsonb);