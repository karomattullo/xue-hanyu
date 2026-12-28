alter table public.user_settings alter column ui_language set default 'tg';
update public.user_settings set ui_language='tg' where ui_language='en';
