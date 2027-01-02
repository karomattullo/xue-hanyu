-- Consolidate equivalent SELECT policy pairs without changing effective access.
-- Administrators retain access; each learner retains access to their own rows.
drop policy if exists community_likes_admin_read on public.community_likes;
drop policy if exists likes_own_read on public.community_likes;
create policy community_likes_select on public.community_likes
  for select to authenticated
  using (app.is_super_admin() or user_id = (select auth.uid()));

drop policy if exists speaking_submissions_admin_read on public.speaking_submissions;
drop policy if exists speaking_submissions_select on public.speaking_submissions;
create policy speaking_submissions_select_combined on public.speaking_submissions
  for select to authenticated
  using (app.is_super_admin() or user_id = (select auth.uid()));

drop policy if exists writing_submissions_admin_read on public.writing_submissions;
drop policy if exists writing_submissions_select on public.writing_submissions;
create policy writing_submissions_select_combined on public.writing_submissions
  for select to authenticated
  using (app.is_super_admin() or user_id = (select auth.uid()));
