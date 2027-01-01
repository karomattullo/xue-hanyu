# HanYu Academy — TEST verification report
Date: 2027-01-01

## Scope and environment
- Repository: `karomattullo/xue-hanyu`, branch `feature/hanyu-final-plan`.
- TEST Supabase project: `zbjoqmkfprazzspladva`.
- TEST website: `https://xue-hanyu-test.amir-abos-2202.workers.dev`.
- Production was not modified. Library records were not deleted or changed.
- Premium price confirmed: **49 TJS / 30 days**.

## Verified checks
| Check | Result |
|---|---|
| GitHub Actions TEST deployment runs #455, #456 and #457 | PASS — verification, build, isolated TEST deploy and JavaScript smoke-test completed successfully |
| Live browser visual / full role-based E2E | NOT VERIFIED — browser access to the deployed site was unavailable in this audit environment |
| Automated Playwright E2E | NOT VERIFIED — the normal `npm run check` script does not include `npm run test:e2e` |
| Production environment | NOT TOUCHED |

## TEST data snapshot
| Area | Observed state |
|---|---:|
| Dictionary entries | 5,399 |
| Dictionary entries with HSK level | 5,399 |
| Published courses | 6 |
| Published lessons | 30 |
| Published questions | 429 |
| Draft questions | 22 |
| Published Library items | 6 |
| Library texts | 18 |
| Published video lessons | 0 |
| Published culture articles / bodies | 6 / 6 |

## Issues requiring correction or review

### Documentation and configuration consistency
1. README and the previous TEST report contained outdated migration counts and stale curriculum / dictionary figures. The repository documentation must not be used as evidence of the remote migration state.
2. RESOLVED: Premium price is 49 TJS / 30 days in README, Premium page and student dashboard.
3. The language selector supports Tajik, Russian and Chinese; landing-page wording that advertises four interface languages including English is inconsistent.
4. The app setting `videos.free_count=2` conflicts with the frontend behavior that permits one active temporary video unlock. Confirm whether the setting is obsolete or the frontend should honor it before changing reward logic.

### Learning content
5. 1,171 HSK6 entries still match the generic-example pattern and need editorial replacement. Do not mass-generate filler examples or mark these as complete.
6. Six draft Listening questions have generic prompts / placeholder answer labels and no attached audio. They should remain drafts until reviewed and supplied with suitable Mandarin audio.
7. 60 of 120 published Listening questions have no `audio_path`; the current UI falls back to browser/device speech synthesis where a script exists. This is device-dependent and is not equivalent to reviewed recorded audio.

### Database security and performance
8. Supabase security advisor reports 40 SECURITY DEFINER notices. Function inspection indicates mixed authorization patterns; these notices are not, by themselves, proof of 40 exploitable vulnerabilities. Each function needs review for authorization checks and a fixed `search_path`.
9. Supabase advisor reports leaked-password protection is disabled. Enable it in Auth settings after confirming the desired sign-up and password-reset behavior.
10. Performance advisor reports 55 missing foreign-key indexes, 45 multiple-permissive-policy notices and 12 unused indexes. Review query plans and policy overlap before applying changes; do not blindly create or remove indexes/policies.
11. Public `verify_certificate(text)` is executable by anon. Confirm that its response exposes only intended certificate-verification fields and that certificate identifiers are sufficiently unguessable / rate-limited.
12. The `rate_limits` table has RLS enabled and no anon/authenticated grants in the inspected privilege snapshot; this appears service-only and is not classified as a confirmed public exposure.

### Migration history
13. The remote TEST migration table contains 188 versions, 174 of which match the timestamped-version pattern. Repository documentation previously described a much smaller history. Reconcile local migration files and remote history before any future migration push. No migration push was performed during this audit.

### Follow-up fixes — 2027-01-01
14. Updated the student dashboard Premium price from 50 to 49 TJS.
15. Aligned Placement Test readiness checks with the Placement page: six HSK stages, four skills and at least 10 published questions per skill per stage (40 per stage). Updated the visible Tajik instructions to match.
16. Translated Placement Test question-type labels and common answer controls into Tajik.
17. The Pro Rewards Shop now hides XP unlock pricing for active Pro students and explicitly states that all video lessons are included without XP. The default unlock duration is displayed in Tajik.
18. Culture list/article pages now display query errors explicitly and no longer show a Premium lock when an article body is simply missing.
19. Calendar now shows its loading/error state instead of appearing blank while queries are unresolved.
20. TEST data check: six published culture articles and six corresponding bodies exist, all currently free. However, `culture_articles` has no HSK `level_id` field, so the articles are not assigned separately to HSK 1–6. This is a content/schema gap, not an empty culture table.
21. No published video lesson records exist in TEST. The video page therefore correctly reports that no video has been published; videos must be uploaded/published by the administrator.
22. Character-page mirror-like appearance has not been reproduced in a browser session. Do not guess at a visual fix without a screenshot or reproducible steps.

## Verification boundaries
- The deployed site was not visually inspected through a real browser session.
- Student and administrator login flows, Premium payment activation, file/audio playback, and actual student-role RLS behavior were not exercised end-to-end.
- No database migration, security policy, function, or Auth setting was changed as part of the audit.
- No Production resource was touched.
- Library content was preserved.

## Recommended next QA sequence
1. Run Playwright E2E against TEST with student, Premium student and administrator accounts.
2. Verify the exact language selector and Premium price across landing, checkout instructions and admin payment views.
3. Review Listening questions and attach reviewed Mandarin audio before publishing drafts.
4. Replace remaining generic HSK6 examples in small reviewed batches.
5. Reconcile migration history before any schema deployment.
6. Review each SECURITY DEFINER function and policy with least-privilege tests; then address advisor notices based on evidence.
