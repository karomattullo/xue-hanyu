-- Store cumulative HSK 3.0 vocabulary targets for each level.
alter table public.hsk_levels
  add column if not exists cumulative_word_count integer;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.hsk_levels'::regclass
      and conname = 'hsk_levels_cumulative_word_count_positive'
  ) then
    alter table public.hsk_levels
      add constraint hsk_levels_cumulative_word_count_positive
      check (cumulative_word_count is null or cumulative_word_count > 0);
  end if;
end $$;

update public.hsk_levels
set cumulative_word_count = case level
  when 1 then 300
  when 2 then 500
  when 3 then 1000
  when 4 then 2000
  when 5 then 3600
  when 6 then 5400
end
where level between 1 and 6
  and cumulative_word_count is distinct from case level
    when 1 then 300
    when 2 then 500
    when 3 then 1000
    when 4 then 2000
    when 5 then 3600
    when 6 then 5400
  end;
