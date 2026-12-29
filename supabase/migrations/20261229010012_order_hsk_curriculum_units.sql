-- Keep the newly seeded curriculum unit after each level's existing starter unit.
update public.units as added
set sort_order = coalesce((
  select max(existing.sort_order)
  from public.units as existing
  where existing.course_id = added.course_id
    and existing.id <> added.id
), 0) + 1
from public.courses as c
join public.hsk_levels as hl on hl.id = c.level_id
where added.course_id = c.id
  and added.title_i18n ->> 'tg' = 'Мавзӯъҳои асосии сатҳ'
  and hl.level between 1 and 6;
