-- Correct HSK outline disambiguation suffixes: they are not part of Hanzi.
-- Rebuild only the imported HSK 3.0 rows; the dictionary was empty before import.
delete from public.dictionary_entries
where hsk_level between 1 and 6
  and source = 'official_supplied';

drop index if exists public.dictionary_entries_hsk_level_hanzi_pinyin_uidx;

create unique index dictionary_entries_hsk30_identity_uidx
  on public.dictionary_entries (hsk_level, hanzi, pinyin, coalesce(pos, ''))
  where hsk_level is not null;
