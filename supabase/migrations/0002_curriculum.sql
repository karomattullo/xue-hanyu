-- 0002: HSK structure, courses, lessons, language content
create table public.hsk_stages (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name_i18n jsonb not null check (app.valid_i18n(name_i18n)),
  sort_order int not null default 0
);

create table public.hsk_levels (
  id uuid primary key default gen_random_uuid(),
  level smallint not null unique check (level between 1 and 6),
  stage_id uuid references public.hsk_stages(id),
  name_i18n jsonb not null check (app.valid_i18n(name_i18n)),
  pass_percent numeric(5,2) not null default 70 check (pass_percent between 0 and 100),
  final_exam_enabled boolean not null default true
);
insert into public.hsk_levels(level, name_i18n) select n,
  jsonb_build_object('en','HSK '||n,'ru','HSK '||n,'tg','HSK '||n,'zh','HSK '||n) from generate_series(1,6) n;

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.hsk_levels(id),
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  description_i18n jsonb check (app.valid_i18n(description_i18n)),
  status public.content_status not null default 'draft',
  access_level public.access_level not null,
  sort_order int not null default 0,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_level_idx on public.courses (level_id, sort_order);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  status public.content_status not null default 'draft',
  sort_order int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index units_course_idx on public.units (course_id, sort_order);

-- lesson = "topic" (T-09 / U-27)
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete restrict,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  summary_i18n jsonb check (app.valid_i18n(summary_i18n)),
  estimated_minutes int check (estimated_minutes > 0),
  status public.content_status not null default 'draft',
  access_level public.access_level not null,
  sort_order int not null default 0,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_unit_idx on public.lessons (unit_id, sort_order);

create table public.dictionary_entries (
  id uuid primary key default gen_random_uuid(),
  hanzi text not null,
  pinyin text not null,
  pinyin_plain text not null,
  tones smallint[] not null default '{}',
  translations jsonb not null default '{}',
  pos text,
  examples jsonb not null default '[]',
  audio_path text,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index dict_hanzi_trgm on public.dictionary_entries using gin (hanzi extensions.gin_trgm_ops);
create index dict_pinyin_trgm on public.dictionary_entries using gin (pinyin_plain extensions.gin_trgm_ops);

create table public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.hsk_levels(id),
  lesson_id uuid references public.lessons(id) on delete set null,
  entry_id uuid references public.dictionary_entries(id) on delete set null,
  hanzi text not null,
  pinyin text not null,
  translations jsonb not null default '{}',
  examples jsonb not null default '[]',
  audio_path text,
  status public.content_status not null default 'draft',
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index vocab_level_idx on public.vocabulary_items (level_id, status);
create index vocab_lesson_idx on public.vocabulary_items (lesson_id);

create table public.grammar_points (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.hsk_levels(id),
  lesson_id uuid references public.lessons(id) on delete set null,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  explanation_i18n jsonb check (app.valid_i18n(explanation_i18n)),
  structure text,
  examples jsonb not null default '[]',
  common_mistakes_i18n jsonb check (app.valid_i18n(common_mistakes_i18n)),
  status public.content_status not null default 'draft',
  origin text not null default 'admin' check (origin in ('admin','ai_draft')),
  reviewed_by uuid references auth.users(id),
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- AI-generated grammar can never be published without human review (PRD 8)
  constraint grammar_ai_needs_review check (status <> 'published' or origin <> 'ai_draft' or reviewed_by is not null)
);
create index grammar_level_idx on public.grammar_points (level_id, status);
create index grammar_lesson_idx on public.grammar_points (lesson_id);

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  hanzi text not null unique,
  pinyin text not null,
  meaning_i18n jsonb check (app.valid_i18n(meaning_i18n)),
  radical text,
  stroke_count smallint,
  strokes jsonb not null default '[]',
  compounds jsonb not null default '[]',
  level_id uuid references public.hsk_levels(id),
  status public.content_status not null default 'draft',
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- progression state
create table public.student_level_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_level_id uuid not null references public.hsk_levels(id),
  level_started_at timestamptz not null default now()
);

create table public.level_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  level_id uuid not null references public.hsk_levels(id),
  exam_attempt_id uuid,
  completed_at timestamptz not null default now(),
  unique (user_id, level_id)
);

create table public.student_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'completed' check (status in ('in_progress','completed')),
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- new user bootstrap
create or replace function app.handle_new_user() returns trigger language plpgsql
security definer set search_path = '' as $$
declare v_name text;
begin
  v_name := coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1));
  if char_length(v_name) < 2 then v_name := 'Student'; end if;
  insert into public.profiles(id, display_name) values (new.id, left(v_name, 60));
  insert into public.user_settings(user_id) values (new.id);
  insert into public.user_stats(user_id) values (new.id);
  insert into public.user_roles(user_id, role) values (new.id, 'student');
  insert into public.student_level_state(user_id, current_level_id)
    select new.id, id from public.hsk_levels where level = 1;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app.handle_new_user();
