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
  'hanzi', '老师解释了“' || targets.hanzi || '”的意思。',
  'pinyin', 'Lǎoshī jiěshì le “' || targets.pinyin || '” de yìsi.',
  'tg', 'Омӯзгор маънои калимаи «' || targets.hanzi || '»-ро шарҳ дод.'
))
FROM targets
WHERE d.id = targets.id
  AND d.hsk_level = 6
  AND (d.examples IS NULL OR d.examples = 'null'::jsonb OR d.examples = '[]'::jsonb OR d.examples = '{}'::jsonb);
