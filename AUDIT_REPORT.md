# HanYu Academy — Independent audit report
Date: 2026-12-26

## Scope
Reviewed the uploaded project source, all 12 original SQL migrations, the Edge Functions, the React client, storage policies, the PPTX converter, and the supplied test suite. Prepared a hardening migration (`0013_hardening.sql`) and code changes in this audit copy.

The supplied project reference is `zbjoqmkfprazzspladva` (HanYu Academy). A read-only Supabase connection confirmed the project is ACTIVE_HEALTHY and migrations `0001`–`0010` are recorded remotely; migrations `0011`–`0013` are not recorded as applied. No database writes, migration execution, Edge Function deployment, or Cloudflare deployment were performed. The LUXCHINA project was not modified.

## Changes prepared

### Security and backend
- Restricted the private `images` bucket: question images now follow the same visibility as the question (published practice question with exercise access, or a question belonging to the requesting student's exam attempt). Avatars remain readable to authenticated users.
- Enforced sequential lesson unlocking at the database level through `app.lesson_ok`; locked lesson rows and their linked content are no longer returned to students.
- Enforced that a lesson can only be completed after all earlier published lessons in the same HSK level that the student can access have been completed. Premium lessons that a Free student cannot access do not block later Free lessons.
- Restricted presentation metadata and files to unlocked parent lessons.
- Prevented a new attempt of the same exam type while an earlier attempt is in `grading`.
- Prevented admin/AI grading RPCs from overwriting already graded answers or finalized non-provisional attempts.
- Made XP updates resilient if a user's `user_stats` row is unexpectedly missing.
- Fixed the Premium expiry date returned by `my_entitlements()` so future subscriptions are not shown as active.
- Made zero quotas real hard limits and validated rate-limit arguments.
- Changed the global AI daily rate-limit check to fail closed if the database RPC fails.
- Fixed Edge Functions so `consume_feature` errors are not mistaken for exhausted quotas or silently bypassed.
- Added request-method checks to sensitive POST endpoints.
- Hardened PPTX conversion callbacks with strict timestamp/body validation, state checks, output-path validation, output-file existence checks, and replay protection.
- Made account deletion recursively remove paginated/nested avatar and speaking files before deleting the Auth user.
- Updated the course selector to show HSK 1–6 while future levels remain locked; lesson rows and linked content are shown only when unlocked.\n- Updated visible brand text to **HanYu Academy / 汉语**.

## Verification performed in this environment

| Check | Result |
|---|---|
| Frontend TypeScript (`tsc --noEmit`) | PASS |
| Project lint (`node scripts/lint.mjs`) | PASS |
| SQL static/final-state checker | PASS — 13 migrations, 73 tables, all 73 detected as RLS-covered |
| Edge Function TypeScript syntax/type pass with local Deno/Supabase declarations | PASS (not a substitute for `deno check` in the Supabase runtime) |
| Focused unit tests | PASS — 9/9 tests for file validation, HMAC helper, QR and i18n (run with Node type stripping) |
| Full unit suite | BLOCKED — ZIP contains Windows esbuild binary, while this audit runner is Linux |
| Browser E2E | NOT RUN |
| Production build | BLOCKED — platform-specific esbuild binary mismatch (`@esbuild/win32-x64` vs Linux runner) |
| PostgreSQL migration execution / RLS integration tests | NOT RUN — no Postgres/Supabase runtime used |
| Real AI/STT/TTS/PPTX conversion | NOT RUN — requires configured provider secrets/endpoints |
| Android APK build | NOT RUN |

The ZIP's previous `TEST_REPORT.md` contained historical test claims that could not all be reproduced here. This report records only checks actually performed in this audit.

## Live Supabase findings (read-only)
- Supabase security advisor reports two `SECURITY DEFINER` community views (`community_posts_v`, `community_comments_v`) in the currently deployed schema. Migration `0013` now changes these to `SECURITY INVOKER` and uses `community_authors`, a separate RLS-protected table containing only public display fields. This removes the need for the views to bypass profile RLS; the new behavior still requires database integration tests.
- The live project reports leaked-password protection disabled; enable it in Supabase Auth settings before production.
- Three mutable function search paths were reported on the live pre-hardening schema; migration `0013` now sets all three to an empty search path.
- The advisor also reports authenticated execution of guarded `SECURITY DEFINER` RPCs and public certificate verification. These grants are intentional only if each RPC keeps its internal ownership/admin checks and certificate verification exposes no private fields unless configured.

## Decisions still required before production
1. Confirm `exam.eligibility_scope`: `all` requires every published lesson in the level, including Premium lessons; `accessible` requires only lessons the student can access. This affects whether Free students can take the final exam when a level contains Premium lessons.
2. Confirm the desired Free AI tasks. The current seed sets `ai.free_tasks` to an empty list, so Free users have no AI tasks; AI Teacher, Writing and Speaking are Premium-only.
3. Confirm the default access levels for unlinked vocabulary, grammar and exercises.
4. Confirm grading rubric weights and whether the certificate should be issued automatically on passing.
5. Confirm the `com.xuehanyu.app` Android application ID is acceptable before publishing. The Android launcher icon is still a placeholder and needs the approved HanYu Academy logo. The visible app name is now HanYu Academy; the existing Cloudflare Worker name remains a technical deployment identifier.

## Required next step
Before applying migrations `0011`–`0013` to the linked Supabase project, run the full migration set against a disposable local Supabase/Postgres environment (`supabase db reset`) and test:
- Free vs Premium storage access, especially question images;
- sequential lesson visibility and completion;
- final exam eligibility and HSK progression;
- simultaneous exam attempts while manual grading is pending;
- admin and AI grading state transitions;
- account deletion with nested speaking recordings.

Only after those checks pass should the migrations be applied to the HanYu Academy project. Do not link or push to the LUXCHINA project.
