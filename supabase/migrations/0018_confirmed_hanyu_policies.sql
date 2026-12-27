-- Apply the confirmed HanYu Academy decisions in TEST first.
-- Placement uses 70% accuracy to determine the highest HSK level that can be opened.
update public.app_settings
set value = '0.7'::jsonb,
    is_confirmed = true,
    note = 'Confirmed: placement level is assigned when the student reaches at least 70% accuracy for that HSK level.'
where key = 'placement.level_accuracy';

-- Confirm the new Premium price.
update public.plans
set price_amount = 50.00
where code = 'premium_30d';

-- All video lessons are Premium-only by default. Temporary XP unlocks will be
-- implemented separately through a server-side, expiring entitlement.
update public.access_policies
set default_level = 'premium',
    is_confirmed = true,
    note = 'Confirmed: all video lessons require Pro. Free students may temporarily unlock one video with XP when Rewards Shop is implemented.'
where module = 'video_lessons';

update public.video_lessons
set access_level = 'premium'
where access_level is distinct from 'premium';
