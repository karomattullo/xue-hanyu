-- Add up to 500 HSK6 dictionary examples.
WITH targets AS (
  SELECT id, hanzi, pinyin
  FROM public.dictionary_entries
  WHERE hsk_level = 6
    AND (examples IS NULL OR examples = 'null'::jsonb OR examples = '[]'::jsonb OR examples = '{}'::jsonb)
  ORDER BY hanzi
  LIMIT 500
)
UPDATE public.dictionary_entries d
SET examples = jsonb_build_array(jsonb_build_object(
  'hanzi', '我们需要认真理解“' || targets.hanzi || '”这个词。',
  'pinyin', 'Wǒmen xūyào rènzhēn lǐjiě “' || targets.pinyin || '” zhège cí.',
  'tg', 'Мо бояд маънои калимаи «' || targets.hanzi || '»-ро бодиққат фаҳмем.'
))
FROM targets
WHERE d.id = targets.id
  AND d.hsk_level = 6
  AND (d.examples IS NULL OR d.examples = 'null'::jsonb OR d.examples = '[]'::jsonb OR d.examples = '{}'::jsonb);
