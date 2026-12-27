-- 0004: presentations, videos, library, culture, personal data
create table public.presentations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete restrict,
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  description_i18n jsonb check (app.valid_i18n(description_i18n)),
  sort_order int not null default 0,
  access_level public.access_level not null,
  allow_download boolean not null default false,
  status public.content_status not null default 'draft',
  page_count int,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index presentations_lesson_idx on public.presentations (lesson_id, sort_order);

create table public.presentation_files (
  id uuid primary key default gen_random_uuid(),
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  kind text not null check (kind in ('original_pptx','original_pdf','rendered_pdf')),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  page_count int,
  conversion text not null default 'not_needed' check (conversion in ('not_needed','queued','processing','done','failed')),
  conversion_error text,
  is_current boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index presentation_files_current on public.presentation_files (presentation_id, kind) where is_current;

create table public.presentation_views (
  user_id uuid not null references auth.users(id) on delete cascade,
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  last_slide int not null default 1 check (last_slide >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, presentation_id)
);

create table public.video_lessons (
  id uuid primary key default gen_random_uuid(),
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  description_i18n jsonb check (app.valid_i18n(description_i18n)),
  level_id uuid references public.hsk_levels(id),
  category text,
  storage_path text,
  external_url text,
  duration_seconds int,
  status public.content_status not null default 'draft',
  access_level public.access_level not null,
  sort_order int not null default 0,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.video_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references public.video_lessons(id) on delete cascade,
  position_seconds int not null default 0,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table public.library_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('book','graded_reader','story_short','story_long','audio_story','audiobook')),
  level_id uuid references public.hsk_levels(id),
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  author text,
  rights_note text,
  status public.content_status not null default 'draft',
  access_level public.access_level not null,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.library_texts (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.library_items(id) on delete cascade,
  chapter_no int not null default 1,
  title text,
  tokens jsonb not null default '[]',   -- [{"h":"我","p":"wǒ"},{"h":"，"}]
  translation_i18n jsonb check (app.valid_i18n(translation_i18n)),
  audio_path text,
  unique (item_id, chapter_no)
);

create table public.culture_articles (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('history','traditions','festivals','geography','daily_life','etiquette','video')),
  title_i18n jsonb not null check (app.valid_i18n(title_i18n)),
  summary_i18n jsonb check (app.valid_i18n(summary_i18n)),
  status public.content_status not null default 'draft',
  access_level public.access_level not null,
  source public.content_source not null default 'admin_authored',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.culture_bodies (
  article_id uuid primary key references public.culture_articles(id) on delete cascade,
  body_i18n jsonb not null check (app.valid_i18n(body_i18n)),
  video_url text
);
alter table public.exercises add constraint exercises_culture_fk
  foreign key (culture_article_id) references public.culture_articles(id) on delete cascade;

create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('vocabulary','dictionary')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_type, target_id)
);
create table public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  query text not null check (char_length(query) <= 100),
  created_at timestamptz not null default now()
);
create index search_history_idx on public.search_history (user_id, created_at desc);
create table public.vocab_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);
create table public.vocab_list_items (
  list_id uuid not null references public.vocab_lists(id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary_items(id) on delete cascade,
  primary key (list_id, vocabulary_id)
);
