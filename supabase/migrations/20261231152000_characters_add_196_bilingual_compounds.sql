-- Add 196 additional bilingual multi-character entries to the Characters library.
-- Source: existing dictionary_entries table; preserve HSK level and Tajik/Russian translations.
with candidates as (
  select distinct on (d.hanzi)
    d.hanzi, d.pinyin, d.translations, d.hsk_level
  from public.dictionary_entries d
  where char_length(d.hanzi) > 1
    and d.hanzi ~ '^[一-龥]+$'
    and d.hsk_level between 1 and 6
    and coalesce(d.pinyin, '') <> ''
    and coalesce(d.translations->>'tg', '') <> ''
    and coalesce(d.translations->>'ru', '') <> ''
    and not exists (
      select 1 from public.characters c where c.hanzi = d.hanzi
    )
  order by d.hanzi, d.hsk_level, d.pinyin
),
batch as (
  select *
  from candidates
  order by hsk_level, hanzi
  limit 196
)
insert into public.characters (hanzi, pinyin, meaning_i18n, level_id, status)
select
  b.hanzi,
  b.pinyin,
  jsonb_build_object('tg', b.translations->>'tg', 'ru', b.translations->>'ru'),
  case b.hsk_level
    when 1 then '9479e8b7-2a4e-4641-9117-e35dbdd8e444'::uuid
    when 2 then 'aeaca04d-77e2-4072-8e84-acd43a20b165'::uuid
    when 3 then '4bc8103a-3647-44a2-b05b-dae1a0072ec9'::uuid
    when 4 then '665b96ea-4f06-4f73-bc60-ae853acd94d9'::uuid
    when 5 then '3d1713d5-444e-4058-9da4-cc1cd6b4bfff'::uuid
    when 6 then 'da66c13a-0773-4732-a6a7-8d87eab80b5e'::uuid
  end,
  'published'
from batch b
where not exists (
  select 1 from public.characters c where c.hanzi = b.hanzi
);