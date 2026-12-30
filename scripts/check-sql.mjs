// Static checks for supabase/migrations (no database needed). Catches missing RLS, unsafe SECURITY DEFINER, broken references.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../supabase/migrations');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
const errors = []; const warn = [];
const created = new Map(); // table -> file index
const enabled = new Set(); const refs = [];

const strip = (sql) => sql.replace(/--[^\n]*/g, '');
files.forEach((f, idx) => {
  const sql = strip(fs.readFileSync(path.join(dir, f), 'utf8'));
  if ((sql.match(/\$\$/g) ?? []).length % 2) errors.push(`${f}: unbalanced $$ dollar quoting`);
  const noStr = sql.replace(/\$\$[\s\S]*?\$\$/g, (m) => m).replace(/'(?:[^']|'')*'/g, "''");
  if ((noStr.match(/'/g) ?? []).length % 2) errors.push(`${f}: unbalanced single quotes`);
  let depth = 0; for (const ch of noStr) { if (ch === '(') depth++; else if (ch === ')') depth--; if (depth < 0) break; }
  if (depth !== 0) errors.push(`${f}: unbalanced parentheses (${depth})`);
  for (const m of sql.matchAll(/create table (?:if not exists )?public\.(\w+)/g)) created.set(m[1], idx);
  for (const m of sql.matchAll(/alter table public\.(\w+) enable row level security/g)) enabled.add(m[1]);
  for (const m of sql.matchAll(/references public\.(\w+)/g)) refs.push([m[1], idx, f]);
  // every statement should end with a semicolon: last non-space char of file
  if (!/;\s*$/.test(sql)) errors.push(`${f}: file does not end with a semicolon`);
  // SECURITY DEFINER must pin search_path
  for (const m of sql.matchAll(/create (?:or replace )?function ([\w.]+)\(([\s\S]*?)\$\$/g)) {
    const header = m[0].toLowerCase();
    if (header.includes('security definer') && !header.includes('set search_path')) errors.push(`${f}: function ${m[1]} is SECURITY DEFINER without set search_path`);
  }
});
// tables covered by loops in 0007 (string literals inside foreach ... array[...])
const rls = strip(fs.readFileSync(path.join(dir, '0007_rls.sql'), 'utf8'));
for (const block of rls.matchAll(/foreach t in array array\[([\s\S]*?)\] loop/g)) for (const m of block[1].matchAll(/'(\w+)'/g)) enabled.add(m[1]);
const stor = '0008_storage.sql';
for (const t of created.keys()) if (!enabled.has(t)) errors.push(`table public.${t} has no ROW LEVEL SECURITY enabled`);
for (const [t, idx, f] of refs) { if (!created.has(t)) errors.push(`${f}: references unknown table public.${t}`); else if (created.get(t) > idx) errors.push(`${f}: references public.${t} before it is created`); }
// confirmed PRD settings must be seeded as confirmed
const core = fs.readFileSync(path.join(dir, '0001_core.sql'), 'utf8');
for (const k of ['ai.limit.free', 'ai.limit.premium', 'exam.final.pass_percent', 'exam.final.max_per_day']) if (!new RegExp(`'${k.replace('.', '\\.')}'[^)]*true`).test(core)) errors.push(`setting ${k} is not seeded as confirmed`);
if (!/50,'TJS',30/.test(core)) errors.push('premium plan 50 TJS / 30 days not seeded');
if (!/unique index exam_one_final_per_day/.test(fs.readFileSync(path.join(dir, '0003_learning.sql'), 'utf8'))) errors.push('one-final-attempt-per-day unique index missing');
if (!fs.readFileSync(path.join(dir, '0006_functions.sql'), 'utf8').includes("v_passed := v_pct >= v_thr")) errors.push('finalize_attempt threshold comparison missing');

// ---- final-state checks: replay create/drop of policies and function definitions in migration order ----
const policies = new Map(); const funcs = new Map(); let allSql = '';
for (const f of files) {
  const sql = strip(fs.readFileSync(path.join(dir, f), 'utf8')); allSql += sql;
  const events = [];
  for (const m of sql.matchAll(/create policy (\w+) on (?:\w+\.)?(\w+)\b[\s\S]*?;/g)) events.push([m.index, 'create', `${m[2]}.${m[1]}`, m[0]]);
  for (const m of sql.matchAll(/drop policy (\w+) on (?:\w+\.)?(\w+)\s*;/g)) events.push([m.index, 'drop', `${m[2]}.${m[1]}`]);
  events.sort((a, b) => a[0] - b[0]).forEach(([, kind, key, text]) => (kind === 'create' ? policies.set(key, text) : policies.delete(key)));
  for (const m of sql.matchAll(/create (?:or replace )?function ([\w.]+)\s*\(([\s\S]*?)\$\$([\s\S]*?)\$\$/g)) funcs.set(m[1], m[0]);
}
const must = (cond, msg) => { if (!cond) errors.push(msg); };
const fn = (n) => funcs.get(n) ?? ''; const pol = (k) => policies.get(k) ?? '';
must(/p_lesson is not null/.test(fn('app.lesson_ok')), 'lesson_ok(NULL) must not grant access');
for (const t of ['vocabulary_items', 'grammar_points']) must(/content_ok\(lesson_id, access_level\)/.test(pol(`${t}.${t}_read`)), `${t}: unlinked rows need an explicit access level`);
must(/exercise_ok/.test(pol('exercises.exercises_read')) && /skill_requires_premium/.test(pol('exercises.exercises_read')), 'exercises policy must gate Premium skills');
must(/skill_requires_premium/.test(pol('questions.questions_practice_read')), 'question policy must gate Premium skills');
must(/drop column storage_path, drop column external_url/.test(allSql), 'video file paths must not stay in the public catalog table');
must(/can_access\(v\.access_level\)/.test(pol('video_assets.video_assets_read')), 'video_assets must be gated by access level');
must(/video_assets/.test(fn('app.can_read_object')) && !/v\.storage_path/.test(fn('app.can_read_object')), 'videos storage policy must use video_assets');
const fin = fn('app.finalize_attempt');
const placementBranch = fin.slice(fin.indexOf("elsif a.exam_type = 'placement'"));
must(placementBranch.length > 50 && /student_level_state/.test(placementBranch) && /generate_path/.test(placementBranch), 'placement must assign and open the detected HSK level');
must(/x\.score is not null/.test(fin) && /v_passed := v_pct >= v_thr/.test(fin), 'finalize must score all graded answers and compare unrounded');
must(/'free_writing','audio_response'/.test(fn('public.submit_exam_attempt')) && /needs_review = true/.test(fn('public.submit_exam_attempt')), 'writing and speaking answers must enter grading');
must(/rubric_score/.test(fn('public.admin_grade_answer')), 'manual grading must use the rubric');
for (const k of ['writing_submissions.writing_submissions_insert', 'speaking_submissions.speaking_submissions_insert']) must(/current_is_premium/.test(pol(k)), `${k} must require Premium`);
must(!policies.has('ai_conversations.ai_conversations_write'), 'students must not create AI conversations directly');
must(/user_is_premium/.test(fn('app.consume_ai_message')) && /user_is_premium/.test(fn('public.consume_feature')), 'AI quota functions must require Premium');
must(/now\(\) < s\.ends_at/.test(fn('app.current_is_premium')), 'premium status must check expiry on every call');
must(/revoke execute on all functions in schema app from public, anon/i.test(allSql), 'internal app functions must not be executable by PUBLIC/anon');
const edgeHttp = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../supabase/functions/_shared/http.ts'), 'utf8');
must(/rpc\('hit_rate_limit'/.test(edgeHttp) && /p_window_seconds:\s*60/.test(edgeHttp), 'authenticated Edge Functions must enforce database-backed rate limits');
must(/LEVEL_LOCKED/.test(fn('public.complete_lesson')) && /PREVIOUS_LESSONS_INCOMPLETE/.test(fn('public.complete_lesson')), 'lesson progression must be sequential');
must(/not exists/.test(fn('app.lesson_ok')) && /student_progress/.test(fn('app.lesson_ok')), 'locked lesson content must be hidden by lesson_ok');
must(/app.lesson_ok\(lesson_id\)/.test(pol('presentations.presentations_read')) && /app.lesson_ok\(p\.lesson_id\)/.test(pol('presentation_files.pfiles_read')), 'presentation assets must follow lesson unlocks');
must(!/if p_bucket in \('avatars','images'\) then return true/.test(fn('app.can_read_object')) && /prompt ->> 'image_path'/.test(fn('app.can_read_object')), 'question images must follow question access');
must(/status in \('in_progress','grading'\)/.test(fn('public.start_exam_attempt')), 'grading attempts must block a second active attempt');
must(/score is null/.test(fn('public.admin_grade_answer')), 'manual grading must not overwrite graded answers');
must(/LESSONS_INCOMPLETE/.test(fn('public.start_exam_attempt')) && /DAILY_LIMIT/.test(fn('public.start_exam_attempt')), 'final exam rules missing');
for (const m of allSql.matchAll(/grant execute on function ([^;]*?) to ([^;]*);/gi)) if (/\banon\b/.test(m[2])) must(/^public\.verify_certificate\(text\)$/.test(m[1].trim()), 'anon may only execute verify_certificate');
console.log(`SQL files: ${files.length}, tables: ${created.size}, RLS-covered: ${[...created.keys()].filter((t) => enabled.has(t)).length}`);
warn.forEach((w) => console.log('warn:', w));
if (errors.length) { console.error(errors.map((e) => 'FAIL ' + e).join('\n')); process.exit(1); }
console.log('check-sql: OK вЂ” static and final-state checks only; migrations have NOT been executed against Postgres');

