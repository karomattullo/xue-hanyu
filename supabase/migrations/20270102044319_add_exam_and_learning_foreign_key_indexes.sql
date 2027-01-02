-- Add supporting indexes for frequently joined foreign-key columns.
-- Additive only: no table rows, constraints, or existing indexes are changed.
create index if not exists exam_attempt_questions_question_id_idx
  on public.exam_attempt_questions (question_id);
create index if not exists exam_answers_question_id_idx
  on public.exam_answers (question_id);
create index if not exists exercises_culture_article_id_idx
  on public.exercises (culture_article_id);
create index if not exists exercises_lesson_id_idx
  on public.exercises (lesson_id);
create index if not exists exercises_level_id_idx
  on public.exercises (level_id);
create index if not exists grammar_points_reviewed_by_idx
  on public.grammar_points (reviewed_by);
create index if not exists exam_attempts_blueprint_id_idx
  on public.exam_attempts (blueprint_id);
create index if not exists exam_attempts_level_id_idx
  on public.exam_attempts (level_id);
create index if not exists student_progress_lesson_id_idx
  on public.student_progress (lesson_id);
