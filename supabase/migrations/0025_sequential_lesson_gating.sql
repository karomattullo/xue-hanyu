-- 0025: sequential content gating, including approved Pro homework.
create or replace function app.lesson_ok(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_lesson is not null and (
    app.is_super_admin()
    or exists (
      select 1 from public.lessons l
      join public.units cu on cu.id = l.unit_id
      join public.courses cc on cc.id = cu.course_id
      where l.id = p_lesson and l.status = 'published' and cu.status = 'published'
        and cc.status = 'published' and app.can_access(l.access_level)
        and not exists (
          select 1 from public.lessons prev
          join public.units pu on pu.id = prev.unit_id
          join public.courses pc on pc.id = pu.course_id
          where pc.level_id = cc.level_id and pc.status = 'published'
            and pu.status = 'published' and prev.status = 'published'
            and (pc.sort_order, pu.sort_order, prev.sort_order, prev.id)
                < (cc.sort_order, cu.sort_order, l.sort_order, l.id)
            and (
              not exists (
                select 1 from public.student_progress sp
                where sp.user_id = (select auth.uid()) and sp.lesson_id = prev.id and sp.status = 'completed'
              )
              or not app.homework_ok((select auth.uid()), prev.id)
            )
        )
    )
  );
$$;

drop policy if exists video_assets_read on public.video_assets;
create policy video_assets_read on public.video_assets for select to authenticated using (
  exists (
    select 1 from public.video_lessons v
    where v.id = video_id and v.status = 'published'
      and (app.can_access(v.access_level) or app.can_view_video(v.id))
  )
);
