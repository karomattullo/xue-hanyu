-- 0003: questions, exercises, exams, SRS, learning path, AI
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete set null,
  culture_article_id uuid,
  level_id uuid references public.hsk_levels(id),
  skill public.skill not null,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  instructions_i18n jsonb check (app.valid_i18n(instructions_i18n)),
  status public.content_status not null default 'draft',
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exercises_skill_idx on public.exercises (skill, level_id, status);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid references public.exercises(id) on delete cascade,
  skill public.skill not null,
  type text not null check (type in ('single_choice','true_false','fill_blank','ordering','short_text','dictation','free_writing','audio_response')),
  level_id uuid references public.hsk_levels(id),
  difficulty smallint not null default 3 check (difficulty between 1 and 5),
  pool text not null default 'practice' check (pool in ('practice','placement','mock','progress','final','culture')),
  prompt jsonb not null,           -- {text_i18n?, hanzi?, pinyin?, image_path?, audio_path?}
  options jsonb,                   -- [{id, text, pinyin?}] WITHOUT correctness
  max_score numeric(5,2) not null default 1,
  sort_order int not null default 0,
  status public.content_status not null default 'draft',
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index questions_pool_idx on public.questions (pool, skill, level_id, difficulty) where status = 'published';
create index questions_exercise_idx on public.questions (exercise_id, sort_order);

-- answer keys: admin / security-definer functions only
create table public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct jsonb,                   -- {answer: ...} | {answers: [...]}
  rubric text,
  explanation_i18n jsonb check (app.valid_i18n(explanation_i18n))
);

create table public.exam_blueprints (
  id uuid primary key default gen_random_uuid(),
  exam_type public.exam_type not null,
  level_id uuid references public.hsk_levels(id),
  title text not null,
  sections jsonb not null,         -- [{"skill":"listening","count":10,"pool":"final"}]
  duration_minutes int check (duration_minutes > 0),
  pass_percent numeric(5,2) check (pass_percent between 0 and 100),
  min_section_percent numeric(5,2) check (min_section_percent between 0 and 100),
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index blueprints_idx on public.exam_blueprints (exam_type, level_id, status);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_type public.exam_type not null,
  level_id uuid references public.hsk_levels(id),
  blueprint_id uuid references public.exam_blueprints(id),
  status public.exam_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  expires_at timestamptz,
  submitted_at timestamptz,
  attempt_date date not null,
  score_percent numeric(5,2),
  score_by_skill jsonb,
  passed boolean,
  graded_at timestamptz,
  estimated_level smallint,
  check (status <> 'graded' or score_percent is not null)
);
create unique index exam_one_final_per_day on public.exam_attempts (user_id, level_id, attempt_date) where exam_type = 'final';
create unique index exam_one_active on public.exam_attempts (user_id, exam_type) where status = 'in_progress';
create index exam_attempts_user_idx on public.exam_attempts (user_id, started_at desc);

create table public.exam_attempt_questions (
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  position smallint not null,
  section public.skill not null,
  primary key (attempt_id, question_id)
);

create table public.exam_answers (
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  answer jsonb,
  answered_at timestamptz not null default now(),
  is_correct boolean,
  score numeric(5,2),
  max_score numeric(5,2),
  needs_review boolean not null default false,
  graded_by text check (graded_by in ('auto','ai','admin')),
  feedback text,
  primary key (attempt_id, question_id)
);

create table public.exercise_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  score_percent numeric(5,2) not null,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index exercise_results_user_idx on public.exercise_results (user_id, created_at desc);

create table public.mistake_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  vocabulary_id uuid references public.vocabulary_items(id) on delete cascade,
  skill public.skill,
  wrong_count int not null default 1,
  last_wrong_at timestamptz not null default now(),
  unique (user_id, question_id),
  unique (user_id, vocabulary_id)
);

create table public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid references public.questions(id) on delete set null,
  mode text not null default 'free',
  text_zh text not null check (char_length(text_zh) <= 5000),
  ai_feedback jsonb,
  created_at timestamptz not null default now()
);

create table public.speaking_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid references public.questions(id) on delete set null,
  audio_path text not null,
  analysis jsonb,
  status text not null default 'recorded' check (status in ('recorded','analyzed','analysis_unavailable')),
  created_at timestamptz not null default now()
);

-- spaced repetition (T-03: SM-2 style). due_at is the stored next review date.
create table public.review_schedule (
  user_id uuid not null references auth.users(id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary_items(id) on delete cascade,
  state text not null default 'new' check (state in ('new','learning','review','relearning')),
  ease numeric(4,2) not null default 2.50,
  interval_days int not null default 0,
  repetitions int not null default 0,
  lapses int not null default 0,
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  is_mastered boolean not null default false,
  primary key (user_id, vocabulary_id)
);
create index review_due_idx on public.review_schedule (user_id, due_at);

create table public.review_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary_items(id) on delete cascade,
  grade smallint not null check (grade between 0 and 5),
  prev_interval int,
  new_interval int,
  reviewed_at timestamptz not null default now()
);
create index review_history_idx on public.review_history (user_id, reviewed_at desc);

create table public.learning_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  estimated_level smallint,
  skill_scores jsonb,
  weaknesses jsonb,
  placement_attempt_id uuid references public.exam_attempts(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active','superseded')),
  generated_by text not null default 'rules' check (generated_by in ('rules','ai')),
  rationale text,
  created_at timestamptz not null default now()
);
create unique index one_active_path on public.learning_paths (user_id) where status = 'active';

create table public.learning_path_items (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  position int not null,
  item_type text not null check (item_type in ('lesson','review','exercise','exam')),
  item_id uuid,
  label text,
  scheduled_for date not null,
  created_at timestamptz not null default now()
);
create index path_items_idx on public.learning_path_items (path_id, scheduled_for);

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  sources jsonb,
  created_at timestamptz not null default now()
);
create index ai_messages_conv_idx on public.ai_messages (conversation_id, id);
create table public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null,
  messages_used int not null default 0,
  primary key (user_id, usage_date)
);
