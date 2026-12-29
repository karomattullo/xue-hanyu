-- All HanYu Academy video lessons are Pro-only by default.
-- Free students may only view a video while a server-verified XP unlock is active.
update public.video_lessons
set access_level = 'premium'
where access_level is distinct from 'premium';

alter table public.video_lessons
  alter column access_level set default 'premium';
