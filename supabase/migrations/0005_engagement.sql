-- 0005: goals, calendar, notifications, gamification, community, certificates
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text,
  deadline date,
  status text not null default 'active' check (status in ('active','completed','abandoned')),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index goals_user_idx on public.goals (user_id, status);
create table public.goal_tasks (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null,
  due_on date,
  done boolean not null default false,
  generated_by text not null default 'user' check (generated_by in ('user','ai')),
  created_at timestamptz not null default now()
);
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  event_date date not null,
  start_time time,
  note text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index calendar_user_idx on public.calendar_events (user_id, event_date);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('study','goal','vocab','unfinished','system','premium')),
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('android','web')),
  token text not null unique,
  last_seen_at timestamptz not null default now()
);

create table public.xp_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount int not null check (amount > 0),
  reason text not null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create index xp_user_idx on public.xp_transactions (user_id, created_at desc);
create table public.student_levels (
  level int primary key check (level >= 1),
  min_xp int not null check (min_xp >= 0),
  name_i18n jsonb check (app.valid_i18n(name_i18n))
);
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name_i18n jsonb not null check (app.valid_i18n(name_i18n)),
  description_i18n jsonb check (app.valid_i18n(description_i18n)),
  icon text default '🏅',
  criteria jsonb not null   -- {"type":"lessons_completed|xp_total|streak|levels_completed","count":N}
);
create table public.user_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table public.community_groups (
  id uuid primary key default gen_random_uuid(),
  name_i18n jsonb not null check (app.valid_i18n(name_i18n)),
  hsk_level smallint check (hsk_level between 1 and 6),
  sort_order int not null default 0
);
insert into public.community_groups(name_i18n, hsk_level, sort_order)
  select jsonb_build_object('en','HSK '||n,'ru','HSK '||n,'tg','HSK '||n,'zh','HSK '||n), n, n from generate_series(1,6) n;
insert into public.community_groups(name_i18n, sort_order)
  values ('{"en":"General","ru":"Общее","tg":"Умумӣ","zh":"综合"}', 0);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  group_id uuid not null references public.community_groups(id),
  kind text not null default 'post' check (kind in ('post','question')),
  title text not null check (char_length(title) between 3 and 140),
  body text not null check (char_length(body) between 1 and 5000),
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  like_count int not null default 0,
  comment_count int not null default 0,
  created_at timestamptz not null default now()
);
create index posts_group_idx on public.community_posts (group_id, created_at desc) where status = 'visible';
create table public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  is_answer boolean not null default false,
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.community_comments (post_id, created_at);
create table public.community_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment')),
  target_id uuid not null,
  primary key (user_id, target_type, target_id)
);
create table public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open','dismissed','actioned')),
  handled_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  level_id uuid not null references public.hsk_levels(id),
  exam_attempt_id uuid references public.exam_attempts(id) on delete set null,
  student_name text not null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoke_reason text,
  unique (user_id, level_id)
);
