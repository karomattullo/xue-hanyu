-- Add indexes for foreign-key columns used by joins and referential checks.
-- Safe additive change: no rows or existing indexes are modified.
create index if not exists vocabulary_items_entry_id_idx
  on public.vocabulary_items (entry_id);

create index if not exists questions_lesson_id_idx
  on public.questions (lesson_id);

create index if not exists questions_level_id_idx
  on public.questions (level_id);

create index if not exists characters_level_id_idx
  on public.characters (level_id);
