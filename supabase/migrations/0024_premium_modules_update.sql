update public.app_settings
set value = '["writing","speaking","video_lessons","library","homework","admin_chat"]'::jsonb,
    is_confirmed = true,
    description = 'Premium-only modules: Writing, Speaking, all video lessons, Chinese Library, Homework and direct administrator chat.'
where key = 'premium.locked_modules';
