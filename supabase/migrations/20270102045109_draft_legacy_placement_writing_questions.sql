-- The current Placement Test uses only listening, reading, and vocabulary/grammar.
-- Keep legacy placement-writing items for reference, but remove them from the active question pool.
-- No question content or answer keys are deleted.
update public.questions
set status = 'draft'
where pool = 'placement'
  and skill = 'writing'
  and status = 'published';
