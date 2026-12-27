-- 0009: smart reminders (hourly). Schedule with pg_cron once enabled:
--   select cron.schedule('hy-reminders', '0 * * * *', 'select app.dispatch_reminders()');
create or replace function app.dispatch_reminders() returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_tz text := coalesce((select value #>> '{}' from public.app_settings where key = 'app.timezone'), 'Asia/Dushanbe');
  v_hour int := extract(hour from (now() at time zone v_tz))::int;
  v_today date := app.app_day();
  v_n int := 0; c int;
begin
  insert into public.notifications(user_id, category, title, body)
  select us.user_id, 'study', 'Time to study', 'Your daily Chinese practice is waiting.'
  from public.user_settings us
  where us.notify_study and us.preferred_study_time is not null
    and extract(hour from us.preferred_study_time)::int = v_hour
    and not exists (select 1 from public.notifications n where n.user_id = us.user_id and n.category = 'study' and app.app_day(n.created_at) = v_today);
  get diagnostics c = row_count; v_n := v_n + c;

  insert into public.notifications(user_id, category, title, body)
  select us.user_id, 'vocab', 'Words to review', d.cnt || ' words are due for review.'
  from public.user_settings us
  join (select user_id, count(*) cnt from public.review_schedule where due_at <= now() group by user_id) d on d.user_id = us.user_id
  where us.notify_vocab and v_hour = coalesce(extract(hour from us.preferred_study_time)::int, 9)
    and not exists (select 1 from public.notifications n where n.user_id = us.user_id and n.category = 'vocab' and app.app_day(n.created_at) = v_today);
  get diagnostics c = row_count; v_n := v_n + c;

  insert into public.notifications(user_id, category, title, body)
  select us.user_id, 'goal', 'Goal deadline approaching', g.title || ' is due ' || g.deadline
  from public.user_settings us join public.goals g on g.user_id = us.user_id
  where us.notify_goals and g.status = 'active' and g.deadline between v_today and v_today + 2
    and v_hour = coalesce(extract(hour from us.preferred_study_time)::int, 9)
    and not exists (select 1 from public.notifications n where n.user_id = us.user_id and n.category = 'goal' and n.body = g.title || ' is due ' || g.deadline);
  get diagnostics c = row_count; v_n := v_n + c;

  insert into public.notifications(user_id, category, title, body)
  select us.user_id, 'unfinished', 'Unfinished lessons', 'You have lessons planned for today that are not completed yet.'
  from public.user_settings us
  where us.notify_unfinished and v_hour = 18
    and exists (select 1 from public.learning_paths p join public.learning_path_items i on i.path_id = p.id
                where p.user_id = us.user_id and p.status = 'active' and i.item_type = 'lesson' and i.scheduled_for <= v_today
                  and not exists (select 1 from public.student_progress sp where sp.user_id = us.user_id and sp.lesson_id = i.item_id))
    and not exists (select 1 from public.notifications n where n.user_id = us.user_id and n.category = 'unfinished' and app.app_day(n.created_at) = v_today);
  get diagnostics c = row_count; v_n := v_n + c;
  return v_n;
end $$;
revoke all on function app.dispatch_reminders() from public, anon, authenticated;
grant execute on function app.dispatch_reminders() to service_role;
