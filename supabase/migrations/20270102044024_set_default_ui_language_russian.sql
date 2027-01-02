-- Russian is the default interface language for new settings.
alter table public.user_settings alter column ui_language set default 'ru';
