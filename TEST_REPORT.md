# HanYu Academy — Verification report
Date: 2026-12-26

## Checks run in this environment
| Check | Result |
|---|---|
| Frontend TypeScript (`npm run typecheck`) | PASS |
| Project lint (`npm run lint`) | PASS |
| SQL static/final-state checker (`npm run check:db`) | PASS — 13 migrations, 74 public tables, all 74 detected as RLS-covered |
| Focused unit tests | PASS — 9/9 file validation, HMAC, QR and i18n tests using Node's TypeScript stripping |
| Remaining unit tests | BLOCKED — 4 tests require `tsx`/esbuild; archive dependencies contain the Windows esbuild binary and this audit runner is Linux |
| Production build and bundle-secret scan | BLOCKED — same platform-specific esbuild mismatch |
| Browser E2E | NOT RUN — no production `dist/` build available |
| PostgreSQL migration execution / RLS integration tests | NOT RUN — no local Docker/Postgres runtime available in this audit environment |
| Deno runtime check | NOT RUN — Deno is not installed |
| Real AI, STT, TTS, PPTX conversion | NOT RUN — configured providers and service endpoints are required |
| Android Gradle build / APK | NOT RUN — Android SDK/JDK build environment not configured |

## Important interpretation
The SQL checker verifies structure and final migration definitions only. It does not prove SQL syntax against PostgreSQL, runtime behavior, RLS enforcement, or concurrency. The frontend TypeScript check excludes `supabase/functions`. Run `deno check` for Edge Functions and run all migrations against a disposable local Supabase environment before production.

## Live Supabase read-only check
- Project: `hanyu-academy` (`zbjoqmkfprazzspladva`), status `ACTIVE_HEALTHY`.
- Remote migration history currently records `0001` through `0010`. Migrations `0011`, `0012`, and `0013` are pending.
- The live security advisor reports two SECURITY DEFINER community views, three mutable search paths, and leaked-password protection disabled. Migration `0013` now hardens the search paths and changes the community views to SECURITY INVOKER backed by a minimal `community_authors` projection table. Enable leaked-password protection in Supabase Auth settings before production.
- This was a read-only inspection. No migration, SQL write, function deployment, or Cloudflare deployment was performed. The LUXCHINA project was not modified.

## Decisions still required
1. Confirm `exam.eligibility_scope`: `all` requires every published lesson in the level, including Premium lessons; `accessible` requires only lessons the student can access.
2. Confirm desired Free AI tasks. Current seed `ai.free_tasks` is empty, so Free users have no AI tasks; AI Teacher, Writing and Speaking are Premium-only.
3. Confirm default access levels for unlinked vocabulary, grammar and exercises.
4. Confirm grading rubric weights and whether certificates should be issued automatically on passing.
5. Confirm Android application ID `com.xuehanyu.app` and provide the approved HanYu Academy launcher icon before publishing.

## Required before production
1. On Windows with Docker running, run `npx.cmd supabase start` and `npx.cmd supabase db reset` from the project folder to execute all 13 migrations against a local disposable database.
2. Test Free vs Premium Storage access, question images, sequential lessons, final exam eligibility, HSK progression, concurrent attempts during grading, grading state transitions, and recursive account deletion.
3. Run `deno check` for every Edge Function, `npm run check`, and browser E2E tests after `npm ci` installs platform-correct dependencies.
4. Back up the live HanYu database before applying migrations `0011`–`0013`. Never link or push to LUXCHINA (`fbhoiffvepelmqcbexpc`).
