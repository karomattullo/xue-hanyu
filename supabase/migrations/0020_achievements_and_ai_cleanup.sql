-- 0020: keep XP achievements current and retire obsolete AI configuration.
create or replace function app.award_xp(p_user uuid, p_amount int, p_reason text, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_total int; v_lvl int; v_cap numeric := app.setting_num('xp.daily_cap', 0); v_today numeric; v_amt int := p_amount;
begin
  if p_user is null or v_amt is null or v_amt <= 0 then return; end if;
  if v_cap > 0 then
    select coalesce(sum(amount), 0) into v_today from public.xp_transactions
      where user_id = p_user and app.app_day(created_at) = app.app_day();
    v_amt := least(v_amt, greatest(0, v_cap - v_today))::int;
    if v_amt <= 0 then return; end if;
  end if;
  insert into public.user_stats(user_id) values (p_user) on conflict (user_id) do nothing;
  insert into public.xp_transactions(user_id, amount, reason, idempotency_key)
    values (p_user, v_amt, p_reason, p_key) on conflict (idempotency_key) do nothing;
  if not found then return; end if;
  update public.user_stats set xp_total = xp_total + v_amt, updated_at = now()
    where user_id = p_user returning xp_total into v_total;
  select coalesce(max(level), 1) into v_lvl from public.student_levels where min_xp <= v_total;
  update public.user_stats set student_level = v_lvl where user_id = p_user;
  perform app.check_badges(p_user);
end $$;

create or replace function app.touch_streak(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_today date := app.app_day(); v_last date; v_cur int;
begin
  select last_study_day, streak_current into v_last, v_cur from public.user_stats where user_id = p_user;
  if v_last = v_today then return; end if;
  if v_last = v_today - 1 then v_cur := v_cur + 1; else v_cur := 1; end if;
  update public.user_stats
     set streak_current = v_cur, streak_longest = greatest(streak_longest, v_cur),
         last_study_day = v_today, updated_at = now()
   where user_id = p_user;
  perform app.check_badges(p_user);
end $$;

-- Remove obsolete provider settings. Historical AI conversations and usage rows are retained.
delete from public.app_settings where key like 'ai.%';
update public.app_settings
set value = '["writing","speaking","video_lessons","library"]'::jsonb,
    is_confirmed = true,
    description = 'Premium-only modules: Writing, Speaking, all video lessons and the Chinese Library.'
where key = 'premium.locked_modules';
