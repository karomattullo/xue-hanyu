-- 0019: server-controlled XP spending and temporary video access.
create table public.xp_spends (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount int not null check (amount > 0),
  reason text not null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create index xp_spends_user_idx on public.xp_spends(user_id, created_at desc);
alter table public.xp_spends enable row level security;
create policy xp_spends_own_read on public.xp_spends for select to authenticated
  using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.xp_spends from anon, authenticated;
grant select on public.xp_spends to authenticated;

create table public.video_xp_unlocks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references public.video_lessons(id) on delete cascade,
  xp_spent int not null check (xp_spent > 0),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);
create index video_xp_unlocks_active_idx on public.video_xp_unlocks(user_id, expires_at desc);
alter table public.video_xp_unlocks enable row level security;
create policy video_xp_unlocks_own_read on public.video_xp_unlocks for select to authenticated
  using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.video_xp_unlocks from anon, authenticated;
grant select on public.video_xp_unlocks to authenticated;

insert into public.app_settings(key, value, is_confirmed, description) values
  ('xp.video_unlock_cost', '500'::jsonb, true, 'XP cost to temporarily unlock one video lesson for a Free student'),
  ('xp.video_unlock_hours', '24'::jsonb, true, 'Hours of temporary video access purchased with XP')
on conflict (key) do update set value = excluded.value, is_confirmed = true, description = excluded.description;

create or replace function app.can_view_video(p_video uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.video_lessons v
    where v.id = p_video and v.status = 'published'
      and (
        v.access_level = 'free'
        or app.user_is_premium((select auth.uid()))
        or exists (
          select 1 from public.video_xp_unlocks u
          where u.user_id = (select auth.uid()) and u.video_id = v.id
            and u.starts_at <= now() and u.expires_at > now()
        )
      )
  );
$$;

create or replace function public.my_xp_balance() returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(0,
    coalesce((select s.xp_total from public.user_stats s where s.user_id = (select auth.uid())), 0)
    - coalesce((select sum(x.amount) from public.xp_spends x where x.user_id = (select auth.uid())), 0)
  )::integer;
$$;

create or replace function public.unlock_video_with_xp(p_video uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_video public.video_lessons;
  v_cost int;
  v_hours int;
  v_earned int;
  v_spent int;
  v_balance int;
  v_active_video uuid;
  v_active_until timestamptz;
  v_until timestamptz;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_video from public.video_lessons where id = p_video and status = 'published';
  if not found then raise exception 'VIDEO_NOT_FOUND'; end if;
  if v_video.access_level = 'free' or app.user_is_premium(v_uid) then
    return jsonb_build_object('already_accessible', true, 'video_id', p_video, 'cost', 0);
  end if;

  select xp_total into v_earned from public.user_stats where user_id = v_uid for update;
  if not found then raise exception 'STATS_NOT_FOUND'; end if;

  select u.video_id, u.expires_at into v_active_video, v_active_until
    from public.video_xp_unlocks u
   where u.user_id = v_uid and u.starts_at <= now() and u.expires_at > now()
   order by u.expires_at desc limit 1;
  if found then
    if v_active_video = p_video then
      return jsonb_build_object('already_unlocked', true, 'video_id', p_video, 'expires_at', v_active_until,
        'xp_balance', public.my_xp_balance());
    end if;
    raise exception 'ACTIVE_VIDEO_UNLOCK_EXISTS';
  end if;

  select coalesce((value #>> '{}')::integer, 500) into v_cost
    from public.app_settings where key = 'xp.video_unlock_cost';
  v_cost := coalesce(v_cost, 500);
  select coalesce((value #>> '{}')::integer, 24) into v_hours
    from public.app_settings where key = 'xp.video_unlock_hours';
  v_hours := coalesce(v_hours, 24);

  select coalesce(sum(amount), 0)::integer into v_spent from public.xp_spends where user_id = v_uid;
  v_balance := greatest(0, v_earned - v_spent);
  if v_balance < v_cost then raise exception 'INSUFFICIENT_XP'; end if;

  v_until := now() + make_interval(hours => v_hours);
  insert into public.xp_spends(user_id, amount, reason, idempotency_key)
  values (v_uid, v_cost, 'video_unlock', 'video_unlock:' || v_uid::text || ':' || gen_random_uuid()::text);
  insert into public.video_xp_unlocks(user_id, video_id, xp_spent, starts_at, expires_at)
  values (v_uid, p_video, v_cost, now(), v_until);

  return jsonb_build_object('already_unlocked', false, 'video_id', p_video, 'expires_at', v_until,
    'cost', v_cost, 'xp_balance', v_balance - v_cost);
end $$;

drop policy if exists video_assets_read on public.video_assets;
create policy video_assets_read on public.video_assets for select to authenticated using (
  exists (select 1 from public.video_lessons v where v.id = video_id and app.can_view_video(v.id))
);

create or replace function app.can_read_object(p_bucket text, p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare v_first text := split_part(p_name, '/', 1);
begin
  if app.is_super_admin() then return true; end if;
  if p_bucket = 'avatars' then return true; end if;
  if p_bucket = 'images' then
    return exists (
      select 1 from public.questions q
      where q.status = 'published' and q.prompt ->> 'image_path' = p_name
        and (
          (q.pool in ('practice','culture') and exists (
            select 1 from public.exercises e
            where e.id = q.exercise_id and e.status = 'published'
              and app.exercise_ok(e.lesson_id, e.culture_article_id, e.access_level)
              and (not app.skill_requires_premium(q.skill) or app.current_is_premium())
          ))
          or exists (
            select 1 from public.exam_attempt_questions aq
            join public.exam_attempts a on a.id = aq.attempt_id
            where aq.question_id = q.id and a.user_id = (select auth.uid())
              and a.status in ('in_progress','grading','graded')
          )
        )
    );
  end if;
  if p_bucket = 'speaking' then return v_first = (select auth.uid())::text; end if;
  if p_bucket = 'presentations' then
    return exists (select 1 from public.presentation_files f join public.presentations p on p.id = f.presentation_id
      where f.storage_path = p_name and p.status = 'published'
        and app.lesson_ok(p.lesson_id) and app.can_access(p.access_level)
        and (f.kind <> 'original_pptx' or p.allow_download));
  end if;
  if p_bucket = 'videos' then
    return exists (select 1 from public.video_assets a join public.video_lessons v on v.id = a.video_id
      where a.storage_path = p_name and app.can_view_video(v.id));
  end if;
  if p_bucket = 'library' then
    return exists (select 1 from public.library_items i where i.id::text = v_first and i.status = 'published' and app.can_access(i.access_level));
  end if;
  if p_bucket = 'audio' then
    if v_first = 'public' then return true; end if;
    if v_first = 'library' then
      return exists (select 1 from public.library_items i where i.id::text = split_part(p_name, '/', 2) and i.status = 'published' and app.can_access(i.access_level));
    end if;
    if v_first = 'lesson' then return app.lesson_ok(split_part(p_name, '/', 2)::uuid); end if;
  end if;
  return false;
exception when others then return false;
end $$;

revoke all on function app.can_view_video(uuid), public.my_xp_balance(), public.unlock_video_with_xp(uuid) from public, anon;
grant execute on function app.can_view_video(uuid), public.my_xp_balance(), public.unlock_video_with_xp(uuid) to authenticated;
