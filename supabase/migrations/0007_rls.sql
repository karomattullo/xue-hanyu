-- NOTE (v2): video access and lesson_ok() semantics were tightened in 0011_v2_fixes.sql, which also re-issues all function privileges.
-- 0007: Row Level Security. Every public table is enabled here or in the lists below (checked by scripts/check-sql.mjs).
do $$ declare t text; begin
  -- tables students may only read their own rows from (writes happen through RPCs)
  foreach t in array array['user_stats','student_level_state','level_completions','student_progress','exercise_results',
    'mistake_history','review_schedule','review_history','learning_profiles','learning_paths','exam_attempts',
    'ai_usage','xp_transactions','user_badges','payments','subscriptions','certificates','user_roles','ai_conversations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (user_id = (select auth.uid()) or app.is_super_admin())', t || '_own_read', t);
  end loop;
  -- own rows read + write
  foreach t in array array['user_settings','favorites','search_history','vocab_lists','goals','calendar_events',
    'video_progress','presentation_views','push_tokens','writing_submissions','speaking_submissions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t || '_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (app.is_super_admin())', t || '_admin_read', t);
  end loop;
  -- catalogs: published rows are readable by any signed-in user; only the Super Admin writes
  foreach t in array array['courses','units','lessons','video_lessons','library_items','culture_articles','presentations','exam_blueprints'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (status = ''published'' or app.is_super_admin())', t || '_read', t);
    execute format('create policy %I on public.%I for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin())', t || '_admin', t);
  end loop;
  -- reference tables readable by all signed-in users
  foreach t in array array['hsk_stages','hsk_levels','badges','student_levels','community_groups','access_policies','app_settings','dictionary_entries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t || '_read', t);
    execute format('create policy %I on public.%I for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin())', t || '_admin', t);
  end loop;
  -- admin only
  foreach t in array array['question_keys','exam_answers','audit_logs','exam_attempt_questions','community_reports','community_likes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (app.is_super_admin())', t || '_admin_read', t);
  end loop;
end $$;
-- audit log is append-only: no write policy for anyone; question_keys and exam_answers are admin-writable
create policy question_keys_admin on public.question_keys for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

alter table public.profiles enable row level security;
create policy profiles_read on public.profiles for select to authenticated using (id = (select auth.uid()) or app.is_super_admin());
create policy profiles_update_own on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

alter table public.plans enable row level security;
create policy plans_read on public.plans for select to authenticated using (is_active or app.is_super_admin());
create policy plans_admin on public.plans for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

-- own-readable child tables
alter table public.learning_path_items enable row level security;
create policy path_items_own on public.learning_path_items for select to authenticated
  using (exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = (select auth.uid())) or app.is_super_admin());
alter table public.ai_messages enable row level security;
create policy ai_messages_own on public.ai_messages for select to authenticated
  using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())) or app.is_super_admin());
create policy ai_conversations_write on public.ai_conversations for insert to authenticated with check (user_id = (select auth.uid()));
create policy ai_conversations_delete on public.ai_conversations for delete to authenticated using (user_id = (select auth.uid()));
alter table public.vocab_list_items enable row level security;
create policy vocab_list_items_own on public.vocab_list_items for all to authenticated
  using (exists (select 1 from public.vocab_lists l where l.id = list_id and l.user_id = (select auth.uid())))
  with check (exists (select 1 from public.vocab_lists l where l.id = list_id and l.user_id = (select auth.uid())));
alter table public.goal_tasks enable row level security;
create policy goal_tasks_own on public.goal_tasks for all to authenticated
  using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())))
  with check (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())));
alter table public.notifications enable row level security;
create policy notifications_own_read on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_own_update on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- gated learning content (rows follow the lesson's Free/Premium setting)
do $$ declare t text; begin
  foreach t in array array['vocabulary_items','grammar_points','exercises'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using ((status = ''published'' and app.lesson_ok(lesson_id)) or app.is_super_admin())', t || '_read', t);
    execute format('create policy %I on public.%I for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin())', t || '_admin', t);
  end loop;
end $$;
alter table public.questions enable row level security;
create policy questions_practice_read on public.questions for select to authenticated using (
  (status = 'published' and pool in ('practice','culture') and exists (
     select 1 from public.exercises e where e.id = exercise_id and e.status = 'published' and app.lesson_ok(e.lesson_id)))
  or app.is_super_admin());
create policy questions_admin on public.questions for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

alter table public.characters enable row level security;
create policy characters_read on public.characters for select to authenticated using (status = 'published' or app.is_super_admin());
create policy characters_admin on public.characters for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

alter table public.presentation_files enable row level security;
create policy pfiles_read on public.presentation_files for select to authenticated using (
  exists (select 1 from public.presentations p where p.id = presentation_id and p.status = 'published' and app.can_access(p.access_level))
  or app.is_super_admin());
create policy pfiles_admin on public.presentation_files for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());
alter table public.library_texts enable row level security;
create policy ltexts_read on public.library_texts for select to authenticated using (
  exists (select 1 from public.library_items i where i.id = item_id and i.status = 'published' and app.can_access(i.access_level))
  or app.is_super_admin());
create policy ltexts_admin on public.library_texts for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());
alter table public.culture_bodies enable row level security;
create policy cbodies_read on public.culture_bodies for select to authenticated using (
  exists (select 1 from public.culture_articles a where a.id = article_id and a.status = 'published' and app.can_access(a.access_level))
  or app.is_super_admin());
create policy cbodies_admin on public.culture_bodies for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());

-- community: reads go through the *_v views; direct reads limited to admin/author
alter table public.community_posts enable row level security;
create policy posts_read on public.community_posts for select to authenticated using (status = 'visible' or author_id = (select auth.uid()) or app.is_super_admin());
create policy posts_admin on public.community_posts for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());
create policy posts_delete_own on public.community_posts for delete to authenticated using (author_id = (select auth.uid()));
alter table public.community_comments enable row level security;
create policy comments_read on public.community_comments for select to authenticated using (status = 'visible' or author_id = (select auth.uid()) or app.is_super_admin());
create policy comments_admin on public.community_comments for all to authenticated using (app.is_super_admin()) with check (app.is_super_admin());
create policy comments_delete_own on public.community_comments for delete to authenticated using (author_id = (select auth.uid()));
create policy likes_own_read on public.community_likes for select to authenticated using (user_id = (select auth.uid()));

-- ---------- privileges ----------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema app from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant usage on schema app to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- protected tables: no direct writes from clients even if a policy were added by mistake
revoke insert, update, delete on public.user_stats, public.student_level_state, public.level_completions, public.student_progress,
  public.exercise_results, public.mistake_history, public.review_schedule, public.review_history, public.learning_profiles,
  public.learning_paths, public.learning_path_items, public.exam_attempts, public.exam_attempt_questions, public.exam_answers,
  public.ai_usage, public.ai_messages, public.xp_transactions, public.user_badges, public.payments, public.subscriptions,
  public.certificates, public.user_roles, public.audit_logs, public.community_reports, public.community_likes from authenticated;
revoke insert, delete on public.profiles from authenticated;
grant execute on function app.is_super_admin(), app.current_is_premium(), app.can_access(public.access_level), app.lesson_ok(uuid) to authenticated;
grant execute on function public.complete_lesson(uuid), public.add_to_review(uuid), public.review_submit(uuid, int),
  public.submit_exercise(uuid, jsonb), public.request_premium(), public.generate_learning_path(),
  public.start_exam_attempt(public.exam_type, uuid), public.next_placement_question(uuid), public.get_exam_questions(uuid),
  public.save_exam_answer(uuid, uuid, jsonb), public.submit_exam_attempt(uuid), public.get_attempt_review(uuid),
  public.get_leaderboard(text, int), public.get_public_learners(), public.create_post(uuid, text, text, text),
  public.create_comment(uuid, text, boolean), public.toggle_like(text, uuid), public.report_content(text, uuid, text),
  public.admin_activate_subscription(uuid), public.admin_reject_payment(uuid, text), public.admin_revoke_subscription(uuid, text),
  public.admin_grade_answer(uuid, uuid, numeric, text), public.admin_list_students(), public.admin_stats(),
  public.admin_remove_demo_content(), public.admin_moderate(text, uuid, text, uuid) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
grant select on public.community_posts_v, public.community_comments_v to authenticated;
revoke insert, update, delete on public.community_posts_v, public.community_comments_v from authenticated;
-- service_role (edge functions) keeps full access
grant execute on function public.consume_ai_message(uuid, int) to service_role;
grant usage on schema app to service_role;
grant execute on function app.consume_ai_message(uuid, int), app.award_xp(uuid, int, text, text), app.issue_certificate(uuid, uuid, uuid) to service_role;
