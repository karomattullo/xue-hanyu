# HanYu Academy 汉语 — v2

HSK 1–6 learning platform: React + TypeScript + Tailwind (website and Capacitor Android app, one account and database) on Supabase (Auth, Postgres with RLS, Storage, Edge Functions), hosted as Cloudflare Workers static assets. See `TEST_REPORT.md` for what has and has not been verified.

## 1. Install and run
```bash
npm install
cp .env.example .env          # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (public), optional VITE_TELEGRAM_URL
npm run dev                   # http://localhost:5173
```
Without a configured backend the site loads but sign-in is unavailable. Without AI credentials everything else works and AI features say they are unavailable.

## 2. Supabase (use a new project for testing — never production data)
```bash
npm i -g supabase
supabase start && supabase db reset                 # LOCAL check of all 14 migrations — do this before any real project
supabase link --project-ref <ref> && supabase db push
supabase functions deploy ai capabilities speech-analyze tts presentation-finalize presentation-convert presentation-convert-callback account-delete
cp supabase/functions/.env.example supabase/functions/.env   # fill in, never commit
supabase secrets set --env-file supabase/functions/.env
```
* Sign up in the app, then run `supabase/scripts/promote_super_admin.sql` (SQL editor) with your email.
* Reminders: enable `pg_cron`, then `select cron.schedule('hy-reminders','0 * * * *','select app.dispatch_reminders()');`
* Set Auth Site URL / redirect URLs, SMTP, and consider email confirmation and CAPTCHA.
* Migrations 0011–0014 harden access, grading, storage, lesson progression, quotas and function search paths. The Xue Hanyu test project currently records migrations 0001–0014; do not push them again.

## 3. AI without mandatory paid APIs
Providers are chosen by server secrets and can be swapped without code changes (`supabase/functions/_shared/ai/providers.ts`). There is **no paid default** and no automatic fallback to a paid service.

| Function | Options |
|---|---|
| Chat (AI Teacher, writing rubric, goal assistant) | `gemini` (Google Gemini API), `workers-ai`, `ollama` (local Qwen), `openai-compatible` (your own server) |
| Speech recognition | `workers-ai` (Whisper), `openai-compatible` (self-hosted faster-whisper) |
| Text to speech | `http` (your MeloTTS/CosyVoice server), `workers-ai` (set a model) — otherwise the browser voice |

**Google Gemini API:** set `AI_CHAT_PROVIDER=gemini`, `AI_CHAT_MODEL=gemini-3.8-flash` (or another model currently available to this Google AI Studio project), and `AI_API_KEY` from Google AI Studio. The adapter calls Google's official OpenAI-compatible endpoint; the key stays in Supabase secrets. Review current quotas and pricing in AI Studio before enabling usage.

**Cloudflare Workers AI (checked Dec 2026):** free pool of 10,000 Neurons/day for the whole account, reset 00:00 UTC; some models require the paid plan; model names change. `@cf/myshell-ai/melotts` was scheduled for removal on 2026-11-20 and its suggested replacement is English-only, so Chinese TTS on Workers AI cannot be relied on. Keep the account on the Workers **Free** plan so usage stops rather than being billed. Verify the current catalog before going live. Large models cannot run inside an ordinary Worker.

**Local development (Windows 11):** install Ollama, `ollama pull qwen2.5:7b`, then in `supabase/functions/.env` set `AI_CHAT_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://host.docker.internal:11434`, `AI_CHAT_MODEL=qwen2.5:7b`, and run `supabase functions serve --env-file supabase/functions/.env`.

**Self-hosted TTS contract:** `POST TTS_URL` with `{"text":"你好","lang":"zh"}` → `audio/*` bytes or `{"audio":"<base64>","mime":"audio/mpeg"}`.

Speaking analysis = speech-to-text transcript, transcript-vs-target match, and grammar/vocabulary feedback. **Pronunciation and tones are never scored.**

## 4. Premium (49 TJS / 30 days)
Student presses Get Premium → WhatsApp `https://wa.me/992757543300` with a request code → pays Alif Mobi **757543300** → sends receipt → Super Admin verifies in Admin → Payments → activates (30 days from activation). **AI Teacher, Writing and Speaking are Premium-only** (enforced by RLS and Edge Functions on every request; expiry is immediate). Library is Premium; the first two videos are Free. Exams and placement remain available to everyone (writing there is graded by the administrator's rubric).

## 5. Curriculum and dictionary
The HSK 3.0 (2025) source lists 5,400 entries across levels 1–6; the app stores 5,399 unique dictionary entries after merging one duplicate item. It is searchable by Hanzi, Pinyin, English meaning, and HSK level. Course lessons, grammar, exercises, exam questions, and presentations remain intentionally empty until reviewed content is prepared.

Dictionary data attribution:
- HSK vocabulary dataset: https://github.com/marpalo/hsk-vocabulary-dataset (CC BY 4.0).
- English dictionary definitions derive from CC-CEDICT: https://cc-cedict.org (CC BY-SA 4.0). The imported definitions are adapted into the app's dictionary records; retain this attribution and the CC BY-SA 4.0 terms when redistributing those definitions.

## 6. Open decisions (Admin → Settings, `is_confirmed = false`)
Free/Premium defaults for other modules; unlinked-content access; exam eligibility scope; per-section pass mark; writing grader (admin/AI, AI never auto-passes a final); rubric weights; XP values/caps; badges; renewal while Premium is active; AI daily caps; free AI tasks; community rules; Android release signing key and final store metadata.

## 7. Checks
```bash
npm run typecheck && npm run lint && npm run check:db && npm test && npm run build
npx playwright install chromium && npm run test:e2e   # browser tests against a MOCK backend
```

## 8. Test website deployment (Cloudflare Workers)
A separate test Worker config (`wrangler.test.toml`) and manual GitHub Actions workflow (`Deploy test website`) are included. It deploys only to `xue-hanyu-test` and refuses any Supabase URL other than the Xue Hanyu test project `https://zbjoqmkfprazzspladva.supabase.co`.

Before running the workflow, add these GitHub repository settings:
- Actions secrets: `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit permission) and `CLOUDFLARE_ACCOUNT_ID`.
- Actions variables: `XUE_HANYU_TEST_SUPABASE_URL` = `https://zbjoqmkfprazzspladva.supabase.co`; `XUE_HANYU_TEST_SUPABASE_ANON_KEY` = the test project's public anon/publishable key.

Then open GitHub → Actions → Deploy test website → Run workflow. The build runs `npm run check` before deployment. The workflow is manual; pushing to `main` does not deploy. Do not use the production Worker config for this test workflow.

After the first deployment, add the exact `https://xue-hanyu-test.<account-subdomain>.workers.dev` URL to Supabase Auth Site URL / redirect URLs (include `/auth/reset`) and to the Edge Function secret `ALLOWED_ORIGINS`. Configure SMTP before enabling email confirmation. These settings cannot be inferred safely before the Worker URL and mail provider are known. Never put the service-role key or AI provider credentials in browser variables.

## 9. Android
Needs JDK 21 and the Android SDK (Android Studio). Set `ANDROID_HOME` or `android/local.properties` (`sdk.dir=...`).
```bash
npm install
VITE_APP_TARGET=android npm run build        # PowerShell: $env:VITE_APP_TARGET="android"; npm run build
npx cap sync android                         # regenerates Capacitor gradle files
cd android && ./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
```
`gradlew` / `gradlew.bat` are a bootstrap (not the official wrapper JAR, which is a binary not included here): they download Gradle 8.11.1, verify its SHA-256 and run it. To switch to the official wrapper run `gradle wrapper --gradle-version 8.11.1`. The provisional Android application id is `com.xuehanyu.app`; confirm it is unused before publishing. No APK has been built.
