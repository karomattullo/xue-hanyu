-- HSK 3.0 (2025) dictionary levels 1–6.
-- Vocabulary data source: https://github.com/marpalo/hsk-vocabulary-dataset
-- English full_definitions derive from CC-CEDICT (CC BY-SA 4.0).
alter table public.dictionary_entries
  add column if not exists hsk_level smallint;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dictionary_entries'::regclass
      and conname = 'dictionary_entries_hsk_level_check'
  ) then
    alter table public.dictionary_entries
      add constraint dictionary_entries_hsk_level_check
      check (hsk_level is null or hsk_level between 1 and 6);
  end if;
end $$;

create index if not exists dictionary_entries_hsk_level_idx
  on public.dictionary_entries (hsk_level);

drop index if exists public.dictionary_entries_hsk_level_hanzi_pinyin_uidx;
create unique index if not exists dictionary_entries_hsk30_identity_uidx
  on public.dictionary_entries (hsk_level, hanzi, pinyin, coalesce(pos, ''))
  where hsk_level is not null;

comment on column public.dictionary_entries.hsk_level is
  'HSK 3.0 (2025 exam outline) vocabulary level, 1 through 6.';
