-- Enforce Pro-only extras at the database layer and protect profile themes.
alter table public.video_lessons drop constraint if exists video_lessons_xp_unlock_cost_check;
alter table public.video_lessons add constraint video_lessons_xp_unlock_cost_check
  check (xp_unlock_cost is null or xp_unlock_cost > 0);

alter table public.exercises
  add column if not exists pro_only boolean not null default false;

create or replace function app.guard_pro_exercise_result()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_pro_only boolean; v_enabled boolean;
begin
  select pro_only into v_pro_only from public.exercises where id = new.exercise_id;
  if coalesce(v_pro_only,false) then
    select coalesce((value #>> '{}')::boolean,true) into v_enabled
      from public.app_settings where key='pro.extra_practice_tests_enabled';
    if not coalesce(v_enabled,true) or not app.user_is_premium(new.user_id) then
      raise exception 'PRO_FEATURE_REQUIRED';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_pro_exercise_result on public.exercise_results;
create trigger guard_pro_exercise_result
  before insert on public.exercise_results
  for each row execute function app.guard_pro_exercise_result();

create or replace function app.guard_profile_theme()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_enabled boolean;
begin
  if new.profile_theme is distinct from old.profile_theme then
    select coalesce((value #>> '{}')::boolean,true) into v_enabled
      from public.app_settings where key='pro.profile_customization_enabled';
    if not coalesce(v_enabled,true) or not app.user_is_premium(old.id) then
      new.profile_theme := old.profile_theme;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_profile_theme on public.profiles;
create trigger guard_profile_theme
  before update on public.profiles
  for each row execute function app.guard_profile_theme();

update public.user_settings set ui_language='tg' where ui_language='en';
