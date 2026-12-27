-- Store the learner's preferred language for AI explanations separately from the app UI language.
alter table public.user_settings
  add column if not exists ai_response_language text not null default 'tg'
  check (ai_response_language in ('zh', 'tg', 'ru'));
