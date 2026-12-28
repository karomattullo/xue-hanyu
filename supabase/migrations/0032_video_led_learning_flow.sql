-- 0032: Simplified video-led learning flow and one-time placement.
alter table public.video_lessons
  add column if not exists lesson_id uuid references public.lessons(id) on delete set null;
create index if not exists video_lessons_lesson_order_idx
  on public.video_lessons(lesson_id, sort_order);

alter table public.exercises
  add column if not exists activity_type text not null default 'practice'
  check (activity_type in ('practice','homework','test'));

create or replace function app.guard_single_placement_attempt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.exam_type = 'placement' and new.user_id = auth.uid()
     and exists (
       select 1 from public.learning_profiles lp
       where lp.user_id = new.user_id and lp.placement_attempt_id is not null
     ) then
    raise exception 'PLACEMENT_ALREADY_COMPLETED';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_single_placement_attempt on public.exam_attempts;
create trigger guard_single_placement_attempt
before insert on public.exam_attempts
for each row execute function app.guard_single_placement_attempt();

create or replace function app.guard_published_exercise_question_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_type text;
  v_status public.content_status;
begin
  select activity_type, status into v_type, v_status
  from public.exercises where id = coalesce(new.exercise_id, old.exercise_id);
  if v_status = 'published' and v_type in ('homework','test') then
    select count(*) into v_count from public.questions
    where exercise_id = coalesce(new.exercise_id, old.exercise_id)
      and status = 'published';
    if v_count < 3 or v_count > 10 then
      raise exception 'PUBLISHED_HOMEWORK_TEST_REQUIRES_3_TO_10_QUESTIONS';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists enforce_activity_question_count on public.questions;
create constraint trigger enforce_activity_question_count
after insert or update or delete on public.questions
deferrable initially deferred
for each row execute function app.guard_published_exercise_question_count();

create or replace function app.guard_exercise_publish_question_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_count integer;
begin
  if new.status = 'published' and new.activity_type in ('homework','test') then
    select count(*) into v_count from public.questions
    where exercise_id = new.id and status = 'published';
    if v_count < 3 or v_count > 10 then
      raise exception 'PUBLISHED_HOMEWORK_TEST_REQUIRES_3_TO_10_QUESTIONS';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_exercise_publish_question_count on public.exercises;
create trigger enforce_exercise_publish_question_count
before insert or update of status, activity_type on public.exercises
for each row execute function app.guard_exercise_publish_question_count();
