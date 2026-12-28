-- Badge Shop, daily login rewards, configurable video unlock prices and Pro options.
alter table public.video_lessons
  add column if not exists xp_unlock_cost integer
  check (xp_unlock_cost is null or xp_unlock_cost >= 0);

alter table public.badges
  add column if not exists shop_enabled boolean not null default false,
  add column if not exists price_xp integer not null default 0 check (price_xp >= 0),
  add column if not exists price_tjs numeric(8,2) not null default 0 check (price_tjs >= 0),
  add column if not exists badge_style text not null default 'classic'
    check (badge_style in ('classic','verified','royal','gradient','minimal'));

alter table public.profiles
  add column if not exists profile_theme text not null default 'classic'
    check (profile_theme in ('classic','ocean','royal','forest'));

create table if not exists public.daily_login_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  local_day date not null,
  streak_day smallint not null check (streak_day between 1 and 7),
  reward_xp integer not null check (reward_xp >= 0),
  created_at timestamptz not null default now(),
  primary key (user_id, local_day)
);
create index if not exists daily_login_claims_day_idx on public.daily_login_claims(local_day desc);
alter table public.daily_login_claims enable row level security;
drop policy if exists daily_login_claims_own_read on public.daily_login_claims;
create policy daily_login_claims_own_read on public.daily_login_claims
  for select to authenticated using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.daily_login_claims from anon, authenticated;
grant select on public.daily_login_claims to authenticated;

create table if not exists public.badge_purchase_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete restrict,
  request_code text not null unique,
  amount numeric(8,2) not null check (amount > 0),
  currency char(3) not null default 'TJS',
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  admin_note text,
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists badge_purchase_requests_status_idx on public.badge_purchase_requests(status, created_at desc);
alter table public.badge_purchase_requests enable row level security;
drop policy if exists badge_purchase_requests_read on public.badge_purchase_requests;
create policy badge_purchase_requests_read on public.badge_purchase_requests
  for select to authenticated using (user_id = (select auth.uid()) or app.is_super_admin());
revoke all on public.badge_purchase_requests from anon, authenticated;
grant select on public.badge_purchase_requests to authenticated;

insert into public.app_settings(key,value,is_confirmed,description) values
 ('xp.video_unlock_cost','500'::jsonb,true,'Default XP cost for a 24-hour video unlock when a video has no individual price'),
 ('xp.video_unlock_hours','24'::jsonb,true,'Hours a Free student can watch a video after an XP unlock'),
 ('daily_login.enabled','true'::jsonb,true,'Enable daily login XP rewards'),
 ('daily_login.schedule','[20,25,30,35,40,50,100]'::jsonb,true,'XP reward for streak days 1 through 7; missing a day resets the streak'),
 ('pro.extra_practice_tests_enabled','true'::jsonb,true,'Enable extra practice tests for Pro students'),
 ('pro.study_calendar_enabled','true'::jsonb,true,'Enable personal study calendar for Pro students'),
 ('pro.profile_customization_enabled','true'::jsonb,true,'Enable exclusive profile themes for Pro students')
on conflict (key) do update set is_confirmed = true, description = excluded.description;

create or replace function public.claim_daily_login_bonus()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := app.app_day();
  v_last date;
  v_streak int;
  v_schedule jsonb;
  v_enabled boolean;
  v_reward int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select coalesce((value #>> '{}')::boolean,true) into v_enabled
    from public.app_settings where key='daily_login.enabled';
  if not coalesce(v_enabled,true) then
    return jsonb_build_object('enabled',false);
  end if;
  insert into public.user_stats(user_id) values(v_uid) on conflict(user_id) do nothing;
  perform 1 from public.user_stats where user_id=v_uid for update;

  if exists(select 1 from public.daily_login_claims where user_id=v_uid and local_day=v_today) then
    return (select jsonb_build_object('enabled',true,'already_claimed',true,'streak_day',streak_day,'reward_xp',reward_xp,'claimed_at',created_at)
      from public.daily_login_claims where user_id=v_uid and local_day=v_today);
  end if;

  select max(local_day) into v_last from public.daily_login_claims where user_id=v_uid;
  v_streak := case when v_last = v_today - 1 then
    least(7, (select streak_day from public.daily_login_claims where user_id=v_uid and local_day=v_last) + 1)
    else 1 end;

  select value into v_schedule from public.app_settings where key='daily_login.schedule';
  v_reward := coalesce(((v_schedule -> (v_streak - 1)) #>> '{}')::integer, 20);

  insert into public.daily_login_claims(user_id,local_day,streak_day,reward_xp)
  values(v_uid,v_today,v_streak,v_reward);

  perform app.award_xp(v_uid,v_reward,'daily_login','daily_login:'||v_uid::text||':'||v_today::text);
  perform app.touch_streak(v_uid);

  return jsonb_build_object('enabled',true,'already_claimed',false,'streak_day',v_streak,'reward_xp',v_reward,'local_day',v_today);
end;
$$;

create or replace function public.purchase_badge_with_xp(p_badge uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_badge public.badges;
  v_earned int;
  v_spent int;
  v_balance int;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_badge from public.badges where id=p_badge and shop_enabled for update;
  if not found then raise exception 'BADGE_NOT_FOR_SALE'; end if;
  if v_badge.price_xp <= 0 then raise exception 'XP_PRICE_NOT_SET'; end if;
  if exists(select 1 from public.user_badges where user_id=v_uid and badge_id=p_badge) then
    return jsonb_build_object('already_owned',true);
  end if;
  select xp_total into v_earned from public.user_stats where user_id=v_uid for update;
  if not found then raise exception 'STATS_NOT_FOUND'; end if;
  select coalesce(sum(amount),0)::integer into v_spent from public.xp_spends where user_id=v_uid;
  v_balance := greatest(0,v_earned-v_spent);
  if v_balance < v_badge.price_xp then raise exception 'INSUFFICIENT_XP'; end if;
  insert into public.xp_spends(user_id,amount,reason,idempotency_key)
  values(v_uid,v_badge.price_xp,'badge_purchase','badge:'||v_uid::text||':'||p_badge::text);
  insert into public.user_badges(user_id,badge_id) values(v_uid,p_badge) on conflict do nothing;
  return jsonb_build_object('purchased',true,'badge_id',p_badge,'xp_spent',v_badge.price_xp,'xp_balance',v_balance-v_badge.price_xp);
end;
$$;

create or replace function public.request_badge_purchase_tjs(p_badge uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_badge public.badges;
  v_code text;
  v_id uuid;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_badge from public.badges where id=p_badge and shop_enabled;
  if not found then raise exception 'BADGE_NOT_FOR_SALE'; end if;
  if v_badge.price_tjs <= 0 then raise exception 'TJS_PRICE_NOT_SET'; end if;
  if exists(select 1 from public.user_badges where user_id=v_uid and badge_id=p_badge) then raise exception 'BADGE_ALREADY_OWNED'; end if;
  if (select count(*) from public.badge_purchase_requests where user_id=v_uid and status='pending') >= 5 then raise exception 'TOO_MANY_PENDING'; end if;
  v_code := 'BD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,7));
  insert into public.badge_purchase_requests(user_id,badge_id,request_code,amount)
  values(v_uid,p_badge,v_code,v_badge.price_tjs) returning id into v_id;
  return jsonb_build_object('request_id',v_id,'request_code',v_code,'amount',v_badge.price_tjs,'currency','TJS');
end;
$$;

create or replace function public.admin_resolve_badge_purchase(p_request uuid,p_approve boolean,p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_req public.badge_purchase_requests;
begin
  if not app.is_super_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  select * into v_req from public.badge_purchase_requests where id=p_request for update;
  if not found then raise exception 'REQUEST_NOT_FOUND'; end if;
  if v_req.status <> 'pending' then raise exception 'REQUEST_ALREADY_RESOLVED'; end if;
  if p_approve then
    insert into public.user_badges(user_id,badge_id) values(v_req.user_id,v_req.badge_id) on conflict do nothing;
    update public.badge_purchase_requests set status='verified',admin_note=p_note,verified_by=auth.uid(),verified_at=now() where id=p_request;
  else
    update public.badge_purchase_requests set status='rejected',admin_note=p_note,verified_by=auth.uid(),verified_at=now() where id=p_request;
  end if;
  return jsonb_build_object('status',case when p_approve then 'verified' else 'rejected' end);
end;
$$;

create or replace function public.unlock_video_with_xp(p_video uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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
  select * into v_video from public.video_lessons where id=p_video and status='published';
  if not found then raise exception 'VIDEO_NOT_FOUND'; end if;
  if v_video.access_level='free' or app.user_is_premium(v_uid) then
    return jsonb_build_object('already_accessible',true,'video_id',p_video,'cost',0);
  end if;
  select xp_total into v_earned from public.user_stats where user_id=v_uid for update;
  if not found then raise exception 'STATS_NOT_FOUND'; end if;
  select u.video_id,u.expires_at into v_active_video,v_active_until
    from public.video_xp_unlocks u
   where u.user_id=v_uid and u.starts_at<=now() and u.expires_at>now()
   order by u.expires_at desc limit 1;
  if found then
    if v_active_video=p_video then
      return jsonb_build_object('already_unlocked',true,'video_id',p_video,'expires_at',v_active_until,'xp_balance',public.my_xp_balance());
    end if;
    raise exception 'ACTIVE_VIDEO_UNLOCK_EXISTS';
  end if;
  select coalesce(v_video.xp_unlock_cost,(select (value #>> '{}')::integer from public.app_settings where key='xp.video_unlock_cost'),500) into v_cost;
  select coalesce((value #>> '{}')::integer,24) into v_hours from public.app_settings where key='xp.video_unlock_hours';
  v_hours := coalesce(v_hours,24);
  select coalesce(sum(amount),0)::integer into v_spent from public.xp_spends where user_id=v_uid;
  v_balance := greatest(0,v_earned-v_spent);
  if v_balance < v_cost then raise exception 'INSUFFICIENT_XP'; end if;
  v_until := now()+make_interval(hours=>v_hours);
  insert into public.xp_spends(user_id,amount,reason,idempotency_key)
  values(v_uid,v_cost,'video_unlock','video_unlock:'||v_uid::text||':'||gen_random_uuid()::text);
  insert into public.video_xp_unlocks(user_id,video_id,xp_spent,starts_at,expires_at)
  values(v_uid,p_video,v_cost,now(),v_until);
  return jsonb_build_object('already_unlocked',false,'video_id',p_video,'expires_at',v_until,'cost',v_cost,'xp_balance',v_balance-v_cost);
end;
$$;

revoke all on function public.claim_daily_login_bonus(), public.purchase_badge_with_xp(uuid),
  public.request_badge_purchase_tjs(uuid), public.admin_resolve_badge_purchase(uuid,boolean,text),
  public.unlock_video_with_xp(uuid) from public, anon;
grant execute on function public.claim_daily_login_bonus(), public.purchase_badge_with_xp(uuid),
  public.request_badge_purchase_tjs(uuid), public.admin_resolve_badge_purchase(uuid,boolean,text),
  public.unlock_video_with_xp(uuid) to authenticated;
