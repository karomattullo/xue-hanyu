// Browser tests (Chromium via Playwright) against the production build in dist/ and an in-memory Supabase mock.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createMock } from './mock-supabase.mjs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('Run `npm run build` first'); process.exit(1); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const app = http.createServer((req, res) => {
  let p = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dist) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) p = path.join(dist, 'index.html');
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] ?? 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => app.listen(4173, r));
const mock = await createMock(54399);
const BASE = 'http://localhost:4173';
const browser = await chromium.launch({ headless: true, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const results = [];

async function newPage(viewport = { width: 1280, height: 800 }, extra = {}, timezoneId) {
  const ctx = await browser.newContext({ viewport, permissions: [], ...(timezoneId ? { timezoneId } : {}) });
  await ctx.addInitScript((x) => { window.__HY_CONFIG__ = { url: 'http://localhost:54399', anonKey: 'anon-test-key', ...x }; }, extra);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  return { page, ctx, errors };
}
async function login(page, email, password) {
  await page.goto(BASE + '/auth/login'); await page.locator('input[type=email]').fill(email); await page.locator('input[type=password]').fill(password);
  await page.locator('form button').click(); await page.waitForURL('**/app**');
}
async function test(name, fn, viewport, extra, timezoneId) {
  mock.state.aiConfigured = false;
  const { page, ctx, errors } = await newPage(viewport, extra, timezoneId); const t0 = Date.now();
  try { await fn(page, ctx); assert.deepEqual(errors, [], 'browser errors: ' + errors.join(' | ')); results.push({ name, ok: true, ms: Date.now() - t0 }); }
  catch (e) { await page.screenshot({ path: `/tmp/e2e-fail-${results.length}.png` }).catch(() => {}); results.push({ name, ok: false, ms: Date.now() - t0, err: String(e.message).split('\n').slice(0, 6).join('\n') }); }
  await ctx.close();
}
const noHScroll = async (page) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'page has horizontal overflow');

await test('landing page renders and all three supported languages switch correctly', async (page) => {
  await page.goto(BASE + '/');
  const language = page.locator('select').first();
  await page.getByRole('heading', { level: 1 }).waitFor();
  for (const code of ['tg', 'ru', 'zh']) {
    await language.selectOption(code);
    await page.waitForFunction((expected) => document.documentElement.lang === expected, code);
    assert.equal(await language.inputValue(), code);
  }
  assert.ok((await page.getByRole('heading', { level: 1 }).innerText()).length > 0);
});
await test('protected student and admin routes redirect to login when signed out', async (page) => {
  await page.goto(BASE + '/app/courses'); await page.waitForURL('**/auth/login');
  await page.goto(BASE + '/admin'); await page.waitForURL('**/auth/login');
});
await test('student can register, reach dashboard, log out and log back in', async (page) => {
  await page.goto(BASE + '/auth/register');
  await page.locator('form input[autocomplete=name]').fill('Test Student');
  await page.locator('form input[type=email]').fill('newstudent@test.dev');
  await page.locator('form input[type=password]').fill('short');
  await page.locator('form button').click();
  await page.waitForTimeout(150);
  assert.equal(new URL(page.url()).pathname, '/auth/register');
  await page.locator('form input[type=password]').fill('LongEnough-123');
  await page.locator('form button').click();
  await page.waitForURL('**/app');
  await page.getByText('Test Student').first().waitFor();
  await page.getByRole('button', { name: /Баромадан|Выйти|退出/ }).click();
  await page.waitForURL(BASE + '/');
  await login(page, 'newstudent@test.dev', 'LongEnough-123');
  await page.getByText('Test Student').first().waitFor();
});
await test('Premium student records and submits a speaking response', async (page, ctx) => {
  await ctx.grantPermissions(['microphone']);
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  await page.goto(BASE + '/app/practice/ex-s');
  await page.getByText('请介绍一下自己。').waitFor();
  const record = page.getByRole('button', { name: /Record/ });
  await record.click();
  await page.getByRole('button', { name: /Stop/ }).waitFor();
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: /Stop/ }).click();
  await page.locator('audio').waitFor();
  await page.getByRole('button', { name: /Submit|Ирсол|提交|Отправить/ }).click();
  await page.getByText(/100%/).waitFor();
  assert.equal(mock.db.speaking_submissions.length, 1, 'speaking submission row should be saved');
  assert.ok(mock.db.speaking_submissions[0].audio_path, 'audio storage path should be saved');
  assert.ok(mock.calls.requests.some((x) => x.includes('/storage/v1/object/speaking/')), 'audio file should be uploaded to speaking storage');
});

await test('exam answer is saved and restored after reloading the attempt', async (page) => {
  const student = mock.db.profiles.find((x) => x.display_name === 'Premium Student');
  mock.db.exam_attempts = [{ id: 'att-persist', user_id: student.id, exam_type: 'final', status: 'in_progress', expires_at: new Date(Date.now() + 45 * 60 * 1000).toISOString(), level_id: 'lv1', started_at: new Date().toISOString() }];
  mock.db.exam_attempt_questions = [{ attempt_id: 'att-persist', question_id: 'q-exam-persist', position: 1, section: 'reading' }];
  mock.db.questions.push({ id: 'q-exam-persist', skill: 'reading', type: 'true_false', prompt: { hanzi: '你好。' }, status: 'published', options: [] });
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  await page.goto(BASE + '/app/exams/att-persist');
  await page.getByText('你好。').waitFor();
  const correct = page.getByRole('button', { name: 'Дуруст', exact: true });
  await correct.click();
  await page.waitForFunction(() => document.querySelector('button') !== null);
  assert.ok(mock.db.exam_answers.some((x) => x.attempt_id === 'att-persist' && x.question_id === 'q-exam-persist' && x.answer === true), 'answer should be persisted by save_exam_answer');
  // Simulate a connection drop only after the server has acknowledged the saved answer.
  await page.context().setOffline(true);
  assert.match(await correct.getAttribute('class') ?? '', /bg-royal/, 'the selected answer should remain visible while offline');
  assert.ok(mock.db.exam_answers.some((x) => x.attempt_id === 'att-persist' && x.question_id === 'q-exam-persist' && x.answer === true), 'a network outage must not erase an answer already stored on the server');
  await page.context().setOffline(false);
  await page.reload();
  await page.getByText('你好。').waitFor();
  const restored = page.getByRole('button', { name: 'Дуруст', exact: true });
  assert.match(await restored.getAttribute('class') ?? '', /bg-royal/, 'saved answer should still be selected after reconnecting and reloading');
  assert.ok(mock.calls.rpc.filter((x) => x === 'get_exam_questions').length >= 2, 'attempt should be fetched again after reconnecting');
});
await test('daily challenge uses the Dushanbe day boundary on devices in other timezones', async (page) => {
  // Begin at 23:00 Dushanbe so the next-day transition is only two hours away.
  // A 25-hour jump would expire the mock auth session and redirect away from the page.
  const actualParts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const actualPart = (type) => actualParts.find((x) => x.type === type)?.value;
  const startYear = Number(actualPart('year')); const startMonth = Number(actualPart('month')); const startDay = Number(actualPart('day'));
  const startAtDushanbe2300 = Date.UTC(startYear, startMonth - 1, startDay) - 5 * 60 * 60 * 1000 + 23 * 60 * 60 * 1000;
  await page.clock.install({ time: new Date(startAtDushanbe2300) });
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  assert.equal(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone), 'Pacific/Honolulu');
  await page.goto(BASE + '/app/daily-challenge');
  await page.getByRole('heading', { name: 'Ежедневное задание' }).waitFor();
  const dailyIds = ['ex-daily', 'ex-daily-premium'];
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const selectedDailyId = Array.from(dayKey).reduce((n, ch) => n + ch.charCodeAt(0), 0) % dailyIds.length === 0 ? dailyIds[0] : dailyIds[1];
  await page.getByText(selectedDailyId === 'ex-daily' ? 'Daily challenge' : 'Premium daily challenge').waitFor();
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type) => parts.find((x) => x.type === type)?.value;
  const year = Number(part('year')); const month = Number(part('month')); const day = Number(part('day'));
  const expectedDate = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  await page.getByText(expectedDate, { exact: false }).waitFor();
  const student = mock.db.profiles.find((x) => x.display_name === 'Premium Student');
  const dushanbeMidnightUtc = Date.UTC(year, month - 1, day) - 5 * 60 * 60 * 1000;
  const yesterdayLastSecond = new Date(dushanbeMidnightUtc - 1000).toISOString();
  mock.db.exercise_results = [{ id: 'daily-yesterday', user_id: student.id, exercise_id: selectedDailyId, score_percent: 100, created_at: yesterdayLastSecond }];
  await page.reload();
  await page.getByText('Задание на сегодня').waitFor();
  assert.equal(await page.getByText('Выполнено сегодня').count(), 0, 'completion just before Dushanbe midnight must belong to the previous day');
  mock.db.exercise_results[0].created_at = new Date(Date.UTC(year, month - 1, day) - 5 * 60 * 60 * 1000).toISOString();
  await page.reload();
  await page.getByText('Выполнено сегодня').waitFor();
  assert.equal(await page.getByText('Задание на сегодня').count(), 0, 'completion at Dushanbe midnight must count for the new day');
  assert.equal(mock.db.exercise_results.filter((x) => x.user_id === student.id && x.exercise_id === selectedDailyId).length, 1, 'one completed daily challenge should remain one result row');
  await page.goto(BASE + '/app');
  await page.goto(BASE + '/app/daily-challenge');
  await page.getByText('Выполнено сегодня').waitFor();
  await page.getByRole('link', { name: 'Посмотреть ещё раз' }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Начать' }).count(), 0, 'a completed challenge must not be presented as a new start on the same Dushanbe day');
  await page.clock.setFixedTime(new Date(dushanbeMidnightUtc + 24 * 60 * 60 * 1000 + 60 * 60 * 1000));
  // Start a fresh route navigation after advancing the clock so the app remounts
  // and derives the Dushanbe date and React Query key from the new browser time.
  await page.goto(BASE + '/app');
  await page.goto(BASE + '/app/daily-challenge');
  await page.getByRole('heading', { name: 'Ежедневное задание' }).waitFor();
  await page.getByText('Задание на сегодня').waitFor();
  assert.equal(await page.getByText('Выполнено сегодня').count(), 0, 'the previous Dushanbe day completion must not carry over to the new day');
}, undefined, undefined, 'Pacific/Honolulu');
await test('daily challenge pool is scoped by HSK level and Free/Premium access', async (page) => {
  const free = mock.db.profiles.find((x) => x.display_name === 'Free Student');
  const premium = mock.db.profiles.find((x) => x.display_name === 'Premium Student');
  const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const index = Array.from(dayKey).reduce((n, c) => n + c.charCodeAt(0), 0);
  const titleById = (id) => id === 'ex-daily' ? 'Daily challenge' : id === 'ex-daily-premium' ? 'Premium daily challenge' : id.replace('ex-daily-h', 'HSK ').replace('-free', ' free daily challenge').replace('-premium', ' premium daily challenge');
  await login(page, 'free@test.dev', 'FreePass-123456');
  for (let level = 1; level <= 6; level++) {
    mock.db.student_level_state.find((x) => x.user_id === free.id).current_level_id = 'lv' + level;
    await page.goto(BASE + '/app/daily-challenge');
    const pool = level === 1 ? ['ex-daily', 'ex-daily-h1-free'] : ['ex-daily-h' + level + '-free'];
    const selected = [...pool].sort()[index % pool.length];
    await page.getByText(titleById(selected), { exact: true }).waitFor();
    assert.equal(await page.getByText(/premium daily challenge/i).count(), 0, 'Free must not see Premium exercises');
    assert.equal(await page.getByText(new RegExp('HSK ' + (level === 6 ? 1 : level + 1) + ' .*daily challenge')).count(), 0, 'challenge must stay within current HSK level');
  }
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE + '/auth/login');
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  for (let level = 1; level <= 6; level++) {
    mock.db.student_level_state.find((x) => x.user_id === premium.id).current_level_id = 'lv' + level;
    await page.goto(BASE + '/app/daily-challenge');
    const pool = level === 1 ? ['ex-daily', 'ex-daily-h1-free', 'ex-daily-h1-premium', 'ex-daily-premium'] : ['ex-daily-h' + level + '-free', 'ex-daily-h' + level + '-premium'];
    const selected = [...pool].sort()[index % pool.length];
    await page.getByText(titleById(selected), { exact: true }).waitFor();
    assert.equal(await page.getByText(new RegExp('HSK ' + (level === 6 ? 1 : level + 1) + ' .*daily challenge')).count(), 0, 'Premium challenge must stay within current HSK level');
  }
}, undefined, undefined, 'Pacific/Honolulu');
await test('wrong password displays an authentication error', async (page) => {
  await page.goto(BASE + '/auth/login');
  await page.locator('input[type=email]').fill('admin@test.dev');
  await page.locator('input[type=password]').fill('nope-nope-nope');
  await page.locator('form button').click();
  await page.getByRole('alert').waitFor();
});
await test('signup network failure restores the create-account button', async (page) => {
  await page.route('**/auth/v1/signup', (route) => route.abort('failed'));
  await page.goto(BASE + '/auth/register');
  await page.locator('input[autocomplete=name]').fill('Network Test');
  await page.locator('input[type=email]').fill('network-signup@test.dev');
  await page.locator('input[type=password]').fill('LongEnough-123');
  const button = page.locator('form button'); await button.click();
  await page.getByRole('alert').waitFor();
  await page.waitForFunction(() => { const b = document.querySelector('form button'); return b && !b.disabled; });
  assert.ok(await button.isEnabled());
});
await test('login network failure restores the login button', async (page) => {
  await page.route('**/auth/v1/token?grant_type=password', (route) => route.abort('failed'));
  await page.goto(BASE + '/auth/login');
  await page.locator('input[type=email]').fill('admin@test.dev');
  await page.locator('input[type=password]').fill('AdminPass-12345');
  const button = page.locator('form button'); await button.click();
  await page.getByRole('alert').waitFor();
  await page.waitForFunction(() => { const b = document.querySelector('form button'); return b && !b.disabled; });
  assert.ok(await button.isEnabled());
});
await test('student cannot open administrator pages', async (page) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123');
  await page.goto(BASE + '/admin');
  await page.getByText('Page not found').waitFor();
  assert.equal(await page.getByText('Super Admin').count(), 0);
});
await test('public certificate verification handles valid and unknown codes', async (page) => {
  await page.goto(BASE + '/verify/HYA-TEST12345678');
  await page.getByText('Сертификат действителен').waitFor();
  await page.getByText('Это не официальный сертификат HSK.').waitFor();
  await page.goto(BASE + '/verify/HYA-UNKNOWN');
  await page.getByText('Сертификат с таким номером не найден.').waitFor();
});
await test('all student module routes render without JavaScript errors', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  const routes = ['', '/path', '/courses', '/vocabulary', '/grammar', '/listening', '/speaking', '/reading', '/writing', '/exams', '/progress', '/mistakes', '/daily-challenge', '/rewards', '/dictionary', '/characters', '/videos', '/culture', '/goals', '/calendar', '/pro-practice', '/badges', '/weekly-plan', '/chat', '/homework', '/reminders', '/stats', '/profile', '/community', '/certificates', '/settings', '/completed', '/premium', '/achievements', '/leaderboard'];
  for (const route of routes) {
    await page.goto(BASE + '/app' + route);
    await page.locator('h1').first().waitFor({ timeout: 10000 });
    assert.equal(await page.getByText('Page not found').count(), 0, route);
    assert.equal(await page.getByText('Something went wrong').count(), 0, route);
  }
});
await test('all administrator module routes render without JavaScript errors', async (page) => {
  await login(page, 'admin@test.dev', 'AdminPass-12345');
  for (const route of ['', '/students', '/courses', '/grammar', '/vocabulary', '/language', '/videos', '/media', '/exams', '/presentations', '/paths', '/payments', '/subscriptions', '/moderation', '/analytics', '/import', '/audit', '/settings', '/chat', '/homework']) {
    await page.goto(BASE + '/admin' + route);
    await page.locator('h1, [role=tablist]').first().waitFor({ timeout: 10000 });
    assert.equal(await page.getByText('Not found').count(), 0, route);
  }
});
await test('placement page clearly identifies the assessment as internal', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  await page.goto(BASE + '/app/placement');
  await page.getByRole('heading', { name: 'Санҷиши муайян кардани сатҳи HSK' }).waitFor();
  await page.getByText(/санҷиши дохилии HanYu Academy/i).waitFor();
});
await test('Premium lock copy switches between Tajik, Russian and Chinese', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456');
  await page.goto(BASE + '/app/writing');
  await page.getByTestId('premium-gate').waitFor();
  for (const [code, pattern] of [['tg', /Ин модул ба Premium дохил мешавад/], ['ru', /Этот модуль входит в Premium/], ['zh', /此模块属于高级会员/]]) {
    await page.locator('select').first().selectOption(code);
    await page.getByText(pattern).waitFor();
  }
});
await test('student module layouts have no horizontal overflow on phone and tablet', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  for (const route of ['', '/courses', '/vocabulary', '/exams', '/premium', '/writing', '/calendar', '/community']) {
    await page.goto(BASE + '/app' + route);
    await page.waitForTimeout(150);
    await noHScroll(page);
  }
}, { width: 390, height: 844 });
await test('no Telegram icon is shown when no channel is configured', async (page) => {
  await page.goto(BASE + '/');
  await page.locator('h1').waitFor();
  assert.equal(await page.getByRole('link', { name: 'Telegram' }).count(), 0);
});
await browser.close(); app.close(); await mock.close();
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name} (${r.ms} ms)${r.ok ? '' : '\n      ' + r.err}`);
const failed = results.filter((r) => !r.ok).length; console.log(`\n${results.length - failed}/${results.length} e2e tests passed`); process.exit(failed ? 1 : 0);
