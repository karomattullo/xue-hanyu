-- Xue Hanyu 0001: extensions, enums, identity, settings, commerce, audit
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create schema if not exists app;

create type public.app_role as enum ('student','super_admin');
create type public.content_status as enum ('draft','published','archived');
create type public.access_level as enum ('free','premium');
create type public.content_source as enum ('official_supplied','admin_authored','ai_draft','demo');
create type public.skill as enum ('listening','reading','writing','speaking','vocab_grammar','culture');
create type public.exam_type as enum ('placement','mock','progress','final');
create type public.exam_status as enum ('in_progress','grading','graded','expired');
create type public.payment_status as enum ('pending','verified','rejected','cancelled');

create or replace function app.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create or replace function app.valid_i18n(v jsonb) returns boolean language sql immutable as $$
  select v is null or (jsonb_typeof(v) = 'object'
    and not exists (select 1 from jsonb_object_keys(v) k where k not in ('tg','ru','en','zh')));
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  avatar_path text,
  bio text check (char_length(bio) <= 300),
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ui_language text not null default 'en' check (ui_language in ('tg','ru','en','zh')),
  show_pinyin boolean not null default true,
  daily_goal_minutes smallint check (daily_goal_minutes between 5 and 600),
  notify_study boolean not null default true,
  notify_goals boolean not null default true,
  notify_vocab boolean not null default true,
  notify_unfinished boolean not null default true,
  preferred_study_time time,
  privacy_leaderboard boolean not null default false,
  privacy_profile_visible boolean not null default false,
  privacy_show_badges boolean not null default true,
  privacy_find_me boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.user_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp_total int not null default 0,
  student_level int not null default 1,
  streak_current int not null default 0,
  streak_longest int not null default 0,
  last_study_day date,
  updated_at timestamptz not null default now()
);

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  is_confirmed boolean not null default false,
  description text,
  updated_at timestamptz not null default now()
);

create table public.access_policies (
  module text primary key,
  default_level public.access_level not null,
  is_confirmed boolean not null default false,
  note text
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name_i18n jsonb not null check (app.valid_i18n(name_i18n)),
  price_amount numeric(10,2) not null check (price_amount >= 0),
  currency char(3) not null default 'TJS',
  duration_days int not null check (duration_days > 0),
  is_active boolean not null default true
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  request_code text not null unique,
  amount numeric(10,2) not null,
  currency char(3) not null,
  method text not null default 'whatsapp_manual',
  status public.payment_status not null default 'pending',
  admin_note text,
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index payments_user_idx on public.payments (user_id, created_at desc);
create index payments_status_idx on public.payments (status, created_at);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  payment_id uuid references public.payments(id),
  status text not null default 'active' check (status in ('active','revoked')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  activated_by uuid not null references auth.users(id),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id),
  revoke_reason text,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index subscriptions_user_idx on public.subscriptions (user_id, status, ends_at desc);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index audit_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);

-- helper functions (tables exist now, so SQL bodies validate)
create or replace function app.is_super_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r
                 where r.user_id = (select auth.uid()) and r.role = 'super_admin');
$$;

create or replace function app.current_is_premium() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.subscriptions s
                 where s.user_id = (select auth.uid()) and s.status = 'active'
                   and now() >= s.starts_at and now() < s.ends_at);
$$;

create or replace function app.can_access(p_level public.access_level) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_level = 'free' or app.is_super_admin() or app.current_is_premium();
$$;

create or replace function app.setting(p_key text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select value from public.app_settings where key = p_key;
$$;

create or replace function app.setting_num(p_key text, p_default numeric) returns numeric
language sql stable security definer set search_path = '' as $$
  select coalesce((select (value #>> '{}')::numeric from public.app_settings where key = p_key), p_default);
$$;

create or replace function app.app_day(p_ts timestamptz default now()) returns date
language sql stable security definer set search_path = '' as $$
  select (p_ts at time zone coalesce((select value #>> '{}' from public.app_settings where key = 'app.timezone'), 'Asia/Dushanbe'))::date;
$$;

create or replace function app.write_audit(p_action text, p_entity text, p_id text, p_detail jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, detail)
  values ((select auth.uid()), p_action, p_entity, p_id, p_detail);
$$;

-- seeds: CONFIRMED values from the PRD are is_confirmed = true; everything else is a flagged placeholder
insert into public.app_settings(key, value, is_confirmed, description) values
 ('ai.limit.free','5',true,'PRD 9: AI Teacher free messages/day'),
 ('ai.limit.premium','50',true,'PRD 9: AI Teacher premium messages/day'),
 ('exam.final.pass_percent','70',true,'PRD 6: final exam pass threshold'),
 ('exam.final.max_per_day','1',true,'PRD 6: max final exam attempts/day'),
 ('premium.whatsapp_url','"https://wa.me/992757543300"',true,'PRD 25: WhatsApp payment contact'),
 ('videos.free_count','2',true,'PRD 14: first N videos are Free by default'),
 ('app.timezone','"Asia/Dushanbe"',false,'UNRESOLVED T-08: timezone for day boundaries'),
 ('exam.writing_grader','"admin"',false,'UNRESOLVED U-07: admin | ai (AI never auto-passes)'),
 ('exam.abandoned_counts','true',false,'UNRESOLVED U-08: expired attempt consumes the day'),
 ('exam.min_section_percent','null',false,'UNRESOLVED U-06: optional per-section minimum'),
 ('certificates.issue_on_level_pass','true',false,'UNRESOLVED U-14'),
 ('certificates.public_show_name','false',false,'UNRESOLVED U-14: show name on verify page'),
 ('xp.lesson','10',false,'UNRESOLVED U-11'),
 ('xp.review','2',false,'UNRESOLVED U-11'),
 ('xp.exercise','5',false,'UNRESOLVED U-11'),
 ('xp.exam_pass','100',false,'UNRESOLVED U-11'),
 ('srs.mastered_interval_days','21',false,'T-03 mastered threshold'),
 ('placement.level_accuracy','0.6',false,'UNRESOLVED U-09: accuracy needed to place at a level'),
 ('community.max_posts_per_hour','5',false,'UNRESOLVED U-25'),
 ('ai.system_prompt_extra','""',false,'Optional extra teacher instructions');

insert into public.access_policies(module, default_level, is_confirmed, note) values
 ('courses','free',false,'UNRESOLVED U-01'),
 ('units','free',false,'UNRESOLVED U-01'),
 ('lessons','free',false,'UNRESOLVED U-01'),
 ('presentations','free',false,'UNRESOLVED U-01'),
 ('video_lessons','premium',false,'First two videos free (confirmed); rest UNRESOLVED U-01'),
 ('library_items','premium',true,'PRD 15: Library is Premium-only by default'),
 ('culture_articles','free',false,'UNRESOLVED U-01');

insert into public.plans(code, name_i18n, price_amount, currency, duration_days) values
 ('premium_30d','{"en":"Premium (30 days)","ru":"Премиум (30 дней)","tg":"Premium (30 рӯз)","zh":"高级会员（30天）"}',49,'TJS',30);

-- Default access: new gated rows take the module default; first N videos are free.
create or replace function app.apply_default_access() returns trigger language plpgsql
security definer set search_path = '' as $$
declare v public.access_level;
begin
  if new.access_level is not null then return new; end if;
  if tg_table_name = 'video_lessons'
     and (select count(*) from public.video_lessons) < app.setting_num('videos.free_count', 2) then
    new.access_level := 'free';
  else
    select default_level into v from public.access_policies where module = tg_table_name;
    new.access_level := coalesce(v, 'free');
  end if;
  return new;
end $$;
