-- Import 314 additional single-character entries from the existing bilingual dictionary.
-- CC-BY-SA attribution applies to the upstream dictionary data already present in dictionary_entries.
insert into public.characters (hanzi,pinyin,meaning_i18n,level_id,status)
select d.hanzi,d.pinyin,
       jsonb_build_object('tg',d.translations->>'tg','ru',d.translations->>'ru'),
       case d.hsk_level
         when 1 then '9479e8b7-2a4e-4641-9117-e35dbdd8e444'::uuid
         when 2 then 'aeaca04d-77e2-4072-8e84-acd43a20b165'::uuid
         when 3 then '4bc8103a-3647-44a2-b05b-dae1a0072ec9'::uuid
         when 4 then '665b96ea-4f06-4f73-bc60-ae853acd94d9'::uuid
         when 5 then '3d1713d5-444e-4058-9da4-cc1cd6b4bfff'::uuid
         when 6 then 'da66c13a-0773-4732-a6a7-8d87eab80b5e'::uuid
       end,
       'published'
from (
  select distinct on (hanzi) hanzi,pinyin,translations,hsk_level
  from public.dictionary_entries
  where char_length(hanzi)=1
    and hanzi ~ '^[一-龥]$'
    and hsk_level between 1 and 6
    and coalesce(translations->>'tg','') <> ''
    and coalesce(translations->>'ru','') <> ''
  order by hanzi,hsk_level,pinyin
) d
where not exists (select 1 from public.characters c where c.hanzi=d.hanzi);