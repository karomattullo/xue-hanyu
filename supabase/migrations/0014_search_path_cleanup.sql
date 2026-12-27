-- 0014: pin the search_path for the remaining immutable helper functions.
-- These functions do not use dynamic SQL and reference no unqualified application objects.
alter function app.rubric_criteria(text) set search_path = '';
alter function app.skill_requires_premium(public.skill) set search_path = '';
