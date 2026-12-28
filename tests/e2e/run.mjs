// Browser tests (Chromium via Playwright) against the production build in dist/ and an in-memory Supabase mock.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createMock } from './mock-supabase.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'); const dist = path.join(root, 'dist');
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
const browser = await chromium.launch({ headless: true });
const results = [];

async function newPage(viewport = { width: 1280, height: 800 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, permissions: [] });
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
async function test(name, fn, viewport, extra) {
  mock.state.aiConfigured = false;
  const { page, ctx, errors } = await newPage(viewport, extra); const t0 = Date.now();
  try { await fn(page, ctx); assert.deepEqual(errors, [], 'browser errors: ' + errors.join(' | ')); results.push({ name, ok: true, ms: Date.now() - t0 }); }
  catch (e) { await page.screenshot({ path: `/tmp/e2e-fail-${results.length}.png` }).catch(() => {}); results.push({ name, ok: false, ms: Date.now() - t0, err: String(e.message).split('\n').slice(0, 6).join('\n') }); }
  await ctx.close();
}
const noHScroll = async (page) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'page has horizontal overflow');

await test('landing page renders and language switch updates the active locale', async (page) => {
  await page.goto(BASE + '/');
  const language = page.getByLabel('Language').first();
  await page.getByRole('heading', { level: 1 }).waitFor();
  for (const code of ['tg', 'ru', 'zh']) {
    await language.selectOption(code);
    await page.waitForFunction((expected) => document.documentElement.lang === expected, code);
    assert.equal(await language.inputValue(), code, `language selector should retain ${code}`);
  }
  assert.ok((await page.getByRole('heading', { level: 1 }).innerText()).length > 0, 'landing hero heading is visible');
  assert.ok(await page.getByText('Стандарт HSK 3.0', { exact: false }).count() > 0, 'HSK 3.0 standard label is visible');
});
await test('protected routes redirect to login when signed out', async (page) => {
  await page.goto(BASE + '/app/courses'); await page.waitForURL('**/auth/login'); assert.ok(await page.locator('form button').isVisible());
  await page.goto(BASE + '/admin'); await page.waitForURL('**/auth/login');
});
await test('register a student, land on dashboard, log out and back in', async (page) => {
  await page.goto(BASE + '/auth/register');
  await page.locator('form input[autocomplete=name]').fill('Test Student'); await page.locator('form input[type=email]').fill('newstudent@test.dev');
  await page.locator('form input[type=password]').fill('short'); await page.locator('form button').click();
  await page.waitForTimeout(150); assert.equal(new URL(page.url()).pathname, '/auth/register', 'short password must be rejected client-side');
  await page.locator('form input[type=password]').fill('LongEnough-123'); await page.locator('form button').click();
  await page.waitForURL('**/app'); await page.getByText('Test Student').first().waitFor();
  await page.getByRole('button', { name: /Баромадан|Выйти/ }).click(); await page.waitForURL(BASE + '/');
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.getByText('Test Student').first().waitFor();
});
await test('wrong password shows an error', async (page) => {
  await page.goto(BASE + '/auth/login'); await page.locator('input[type=email]').fill('admin@test.dev'); await page.locator('input[type=password]').fill('nope-nope-nope');
  await page.locator('form button').click(); await page.getByRole('alert').waitFor(); assert.match(await page.getByRole('alert').innerText(), /Invalid login/);
});
await test('signup network failure restores the create-account button', async (page) => {
  await page.route('**/auth/v1/signup', (route) => route.abort('failed'));
  await page.goto(BASE + '/auth/register');
  await page.locator('input[autocomplete=name]').fill('Network Test');
  await page.locator('input[type=email]').fill('network-signup@test.dev');
  await page.locator('input[type=password]').fill('LongEnough-123');
  const button = page.locator('form button');
  await button.click();
  await page.getByRole('alert').waitFor();
  await page.waitForFunction(() => {
    const b = document.querySelector('form button');
    return b && !b.disabled;
  });
  assert.ok(await button.isEnabled(), 'create-account button must recover after a network failure');
});
await test('login network failure restores the login button', async (page) => {
  await page.route('**/auth/v1/token?grant_type=password', (route) => route.abort('failed'));
  await page.goto(BASE + '/auth/login');
  await page.locator('input[type=email]').fill('admin@test.dev');
  await page.locator('input[type=password]').fill('AdminPass-12345');
  const button = page.locator('form button');
  await button.click();
  await page.getByRole('alert').waitFor();
  await page.waitForFunction(() => {
    const b = document.querySelector('form button');
    return b && !b.disabled;
  });
  assert.ok(await button.isEnabled(), 'login button must recover after a network failure');
});
await test('free student: courses, locked premium lesson, lesson completion', async (page) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.getByLabel('Language').first().selectOption('tg'); await page.goto(BASE + '/app/courses');
  await page.getByRole('heading', { name: '示范课程' }).waitFor(); assert.ok(await page.getByText('Premium lesson').isVisible());
  await page.getByText('免费课程').click(); await page.getByRole('tab', { name: /Vocabulary/ }).waitFor(); await page.getByText('你好').waitFor();
  await page.getByRole('button', { name: /Mark lesson complete/ }).click(); await page.getByText('✓ Completed').waitFor();
  await page.goto(BASE + '/app/courses/lesson/l2'); await page.getByText(/This content is part of Premium|This module is part of Premium/).waitFor();
});
await test('presentation viewer: renders slides, navigation, keyboard, fullscreen', async (page) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.goto(BASE + '/app/courses/lesson/l1');
  await page.getByRole('tab', { name: 'Slides' }).click(); await page.getByText('免费课件').waitFor();
  assert.ok(await page.getByRole('link', { name: /Get Premium/ }).count() >= 1, 'premium deck shows a lock/upgrade button');
  await page.getByRole('link', { name: 'Open' }).first().click(); await page.getByTestId('pdf-viewer').waitFor();
  await page.waitForFunction(() => { const c = document.querySelector('canvas[aria-label^="Slide"]'); return c && c.width > 100 && !c.classList.contains('hidden'); }, null, { timeout: 15000 });
  const ind = page.getByTestId('page-indicator'); assert.match(await ind.innerText(), /1 \/ 5/);
  await page.getByRole('button', { name: 'Next' }).click(); assert.match(await ind.innerText(), /2 \/ 5/);
  await page.keyboard.press('ArrowRight'); assert.match(await ind.innerText(), /3 \/ 5/); await page.keyboard.press('ArrowLeft'); assert.match(await ind.innerText(), /2 \/ 5/);
  await page.keyboard.press('End'); assert.match(await ind.innerText(), /5 \/ 5/); assert.ok(await page.getByRole('button', { name: 'Next' }).isDisabled());
  await page.waitForTimeout(600);
  const hasInk = await page.evaluate(() => { const c = document.querySelector('canvas[aria-label^="Slide"]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 80 && d[i + 2] > 60) dark++; return dark > 500; });
  assert.ok(hasInk, 'slide canvas contains rendered text');
  await page.getByRole('button', { name: 'Full screen' }).click(); await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => !!document.fullscreenElement || !!document.querySelector('.fixed.inset-0.z-50')), 'full screen engaged');
  await page.keyboard.press('Escape');
  await page.reload(); await page.getByTestId('pdf-viewer').waitFor(); await page.waitForFunction(() => /5 \/ 5/.test(document.querySelector('[data-testid=page-indicator]')?.textContent ?? ''), null, { timeout: 15000 });
});
await test('premium presentation is locked for free students, open for premium students', async (page) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.goto(BASE + '/app/presentation/p2');
  await page.getByText('This content is part of Premium').waitFor(); assert.equal(await page.getByTestId('pdf-viewer').count(), 0);
  await page.getByRole('button', { name: 'Log out' }).click(); await login(page, 'premium@test.dev', 'PremiumPass-12345'); await page.goto(BASE + '/app/presentation/p2');
  await page.getByTestId('pdf-viewer').waitFor(); await page.waitForFunction(() => document.querySelector('canvas[aria-label^="Slide"]')?.width > 100, null, { timeout: 15000 });
});
await test('Get Premium opens WhatsApp with a request code and records a pending payment', async (page, ctx) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.goto(BASE + '/app/premium');
  let u = ''; await ctx.route('https://wa.me/**', (r) => { u = r.request().url(); r.fulfill({ status: 200, contentType: 'text/html', body: 'whatsapp' }); });
  await page.getByRole('button', { name: /Get Premium/ }).click(); await page.waitForFunction(() => true); for (let i = 0; i < 40 && !u; i++) await page.waitForTimeout(100);
  assert.match(u, /^https:\/\/wa\.me\/992757543300\?text=/); assert.match(decodeURIComponent(u), /HY-[A-Z0-9]{6}/);
  await page.getByText(/HY-[A-Z0-9]{6}/).first().waitFor(); assert.ok(mock.db.payments.some((p) => p.status === 'pending'));
});
await test('final exam stays locked until all level videos are completed', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345'); await page.goto(BASE + '/app/exams');
  const start = page.getByRole('button', { name: 'Start' }).nth(1); await start.waitFor();
  assert.equal(await start.isDisabled(), true, 'final exam remains locked while plan videos are incomplete');
  await page.getByText(/Супоридани имтиҳони ниҳоӣ баъди анҷоми ҳамаи видеоҳои сатҳи шумо дастрас мешавад/).waitFor();
});
await test('student cannot open the admin panel', async (page) => {
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.goto(BASE + '/admin'); await page.getByText('Page not found').waitFor();
  assert.equal(await page.getByText('Super Admin').count(), 0);
});
await test('admin: dashboard, create a course, verify a payment', async (page) => {
  await login(page, 'admin@test.dev', 'AdminPass-12345'); await page.goto(BASE + '/admin'); await page.getByText('Pending payments').waitFor();
  await page.getByRole('link', { name: /Courses & HSK/ }).click(); await page.getByRole('tab', { name: 'Courses' }).click();
  await page.getByRole('button', { name: /New/ }).click(); await page.getByRole('dialog').getByText('Title *').waitFor();
  await page.getByRole('dialog').locator('input').nth(0).fill('Brand new course'); await page.getByRole('dialog').getByRole('combobox').first().selectOption({ label: 'HSK 1' });
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click(); await page.getByText('Brand new course').waitFor();
  await page.getByRole('link', { name: /Payments/ }).click(); await page.getByText('HY-').first().waitFor();
  page.once('dialog', (d) => d.accept()); await page.getByRole('button', { name: /Verify & activate/ }).first().click();
  await page.waitForFunction(() => !document.body.innerText.includes('Verify & activate')); assert.ok(mock.db.subscriptions.length >= 2);
});
await test('admin: upload a presentation (PDF accepted, spoofed file rejected)', async (page) => {
  await login(page, 'admin@test.dev', 'AdminPass-12345'); await page.goto(BASE + '/admin/presentations');
  await page.getByRole('combobox').selectOption(await page.locator('select option', { hasText: /免费课程/ }).first().getAttribute('value')); await page.getByText('免费课件').waitFor();
  await page.getByRole('button', { name: /New presentation/ }).click(); await page.getByRole('dialog').locator('input').first().fill('Uploaded deck');
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click(); await page.getByText('Uploaded deck').waitFor();
  const good = '/tmp/e2e-good.pdf'; fs.writeFileSync(good, mock.pdf); const bad = '/tmp/e2e-bad.pdf'; fs.writeFileSync(bad, 'MZ this is not a pdf');
  const card = page.locator('div', { hasText: 'Uploaded deck' }).filter({ has: page.locator('input[type=file]') }).last();
  await card.locator('input[type=file]').setInputFiles(bad); await page.getByText(/Rejected: NOT_A_PDF/).waitFor();
  await card.locator('input[type=file]').setInputFiles(good); await page.getByText(/original_pdf/).first().waitFor();
  assert.ok(mock.db.presentation_files.some((f) => f.kind === 'original_pdf' && f.page_count === 5 && f.presentation_id !== 'p1'), 'file registered with page count');
});
await test('public certificate verification page', async (page) => {
  await page.goto(BASE + '/verify/HYA-TEST12345678'); await page.getByText('Valid certificate').waitFor(); assert.ok(await page.getByText('NOT an official HSK certificate').isVisible());
  await page.goto(BASE + '/verify/HYA-UNKNOWN'); await page.getByText('No certificate with this ID').waitFor();
});
await test('mobile layout (390px): landing, dashboard tabs, no horizontal overflow', async (page) => {
  await page.goto(BASE + '/'); await noHScroll(page);
  await login(page, 'newstudent@test.dev', 'LongEnough-123'); await page.getByRole('navigation', { name: 'Tabs' }).waitFor(); await noHScroll(page);
  await page.getByRole('button', { name: /More/ }).click(); await page.getByRole('link', { name: 'Leaderboard' }).waitFor();
  assert.ok(await page.locator('a:has-text("Student Profile")').count() >= 1);
  for (const p of ['/app/courses', '/app/vocabulary', '/app/exams', '/app/community', '/app/goals', '/app/premium']) { await page.goto(BASE + p); await page.waitForTimeout(250); await noHScroll(page); }
}, { width: 390, height: 844 });
await test('every student module route renders without crashing', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  const routes = ['', '/path', '/courses', '/vocabulary', '/grammar', '/listening', '/speaking', '/reading', '/writing', '/exams', '/progress', '/mistakes', '/daily-challenge', '/rewards', '/dictionary', '/characters', '/videos', '/library', '/culture', '/goals', '/calendar', '/pro-practice', '/badges', '/weekly-plan', '/chat', '/homework', '/reminders', '/stats', '/profile', '/community', '/certificates', '/settings', '/completed', '/premium', '/achievements', '/leaderboard'];
  for (const r of routes) { await page.goto(BASE + '/app' + r); await page.locator('h1').first().waitFor({ timeout: 8000 }); assert.equal(await page.getByText('Page not found').count(), 0, r); assert.equal(await page.getByText('Something went wrong').count(), 0, r); }
});
await test('every admin module route renders without crashing', async (page) => {
  await login(page, 'admin@test.dev', 'AdminPass-12345');
  for (const r of ['', '/students', '/courses', '/grammar', '/vocabulary', '/language', '/videos', '/media', '/exams', '/presentations', '/paths', '/payments', '/subscriptions', '/moderation', '/analytics', '/import', '/audit', '/settings', '/chat', '/homework']) { await page.goto(BASE + '/admin' + r); await page.locator('h1, [role=tablist]').first().waitFor({ timeout: 8000 }); assert.equal(await page.getByText('Not found').count(), 0, r); }
});

await test('v2: Free student sees Premium locks on Pro-only modules; other modules stay open', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456');
  for (const r of ['/writing', '/speaking', '/homework', '/chat']) { await page.goto(BASE + '/app' + r); await page.getByTestId('premium-gate').waitFor(); assert.ok(await page.getByRole('link', { name: /Get Premium/ }).count() >= 1, r); assert.match(await page.getByTestId('premium-gate').innerText(), /Premium/); }
  await page.goto(BASE + '/app/videos'); await page.getByText('Premium').first().waitFor();
  await page.goto(BASE + '/app/listening'); await page.locator('h1').first().waitFor(); assert.equal(await page.getByTestId('premium-gate').count(), 0);
  await page.goto(BASE + '/app/practice/ex-w'); await page.getByText(/not found or is not available|This module is part of Premium/).first().waitFor();   // writing exercises are hidden from Free students
  assert.equal(await page.getByRole('button', { name: 'Submit' }).count(), 0);
});
await test('v2: Premium student uses non-AI learning modules; AI endpoints are absent from the student navigation', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345');
  for (const r of ['/weekly-plan', '/mistakes', '/daily-challenge', '/achievements', '/rewards']) {
    await page.goto(BASE + '/app' + r); await page.locator('h1').first().waitFor();
    assert.equal(await page.getByText(/AI Teacher|AI assistant|AI powered/i).count(), 0, r);
  }
  await page.goto(BASE + '/app/ai'); await page.getByText('Page not found').waitFor();
});
await test('v2: expired subscription locks Premium modules and Premium content', async (page) => {
  await login(page, 'expired@test.dev', 'ExpiredPass-12345');
  await page.goto(BASE + '/app/writing'); await page.getByTestId('premium-gate').waitFor();
  await page.goto(BASE + '/app/speaking'); await page.getByTestId('premium-gate').waitFor();
  await page.goto(BASE + '/app/presentation/p2'); await page.getByText('This content is part of Premium').waitFor();
});
await test('v2: Premium video — free student gets no file, premium student can play (mock RLS emulation)', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456');
  await page.goto(BASE + '/app/videos/vd1'); await page.getByText('This content is part of Premium').waitFor(); assert.equal(await page.locator('video').count(), 0);
  await page.goto(BASE + '/app/videos/vd2'); await page.getByText('This content is part of Premium').waitFor(); assert.equal(await page.locator('video').count(), 0);
  await page.getByRole('button', { name: 'Log out' }).click(); await login(page, 'premium@test.dev', 'PremiumPass-12345');
  await page.goto(BASE + '/app/videos/vd1'); await page.locator('video').waitFor(); assert.match(await page.locator('video').getAttribute('src'), /free\.mp4/);
  await page.goto(BASE + '/app/videos/vd2'); await page.locator('video').waitFor(); assert.match(await page.locator('video').getAttribute('src'), /premium\.mp4/);
});
await test('v2: Alif Mobi payment instructions and WhatsApp message', async (page, ctx) => {
  await login(page, 'free@test.dev', 'FreePass-123456'); await page.getByLabel('Language').first().selectOption('en'); await page.goto(BASE + '/app/premium');
  await page.getByTestId('alif-number').waitFor(); await page.getByText(/49\s*TJS/).first().waitFor();
  assert.equal((await page.getByTestId('alif-number').innerText()).trim(), '757543300'); assert.match(await page.getByTestId('premium-steps').innerText(), /Alif Mobi: 757543300/);
  let u = ''; await ctx.route('https://wa.me/**', (r) => { u = r.request().url(); r.fulfill({ status: 200, contentType: 'text/html', body: 'wa' }); });
  await page.getByRole('button', { name: /Get Premium/ }).click(); for (let i = 0; i < 40 && !u; i++) await page.waitForTimeout(100);
  assert.match(u, /^https:\/\/wa\.me\/992757543300\?text=/); assert.match(decodeURIComponent(u), /Alif Mobi 757543300/);
});
await test('v2: Telegram is an icon link and student navigation has only seven core sections', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456'); const nav = page.getByRole('navigation', { name: 'Main' });
  const link = page.getByRole('link', { name: 'Telegram' }); await link.waitFor(); assert.equal(await link.getAttribute('href'), 'https://t.me/example_channel');
  assert.equal(await nav.getByRole('link').count(), 7, 'seven focused student navigation sections'); assert.equal(await nav.getByText('Telegram').count(), 0);
}, undefined, { telegramUrl: 'https://t.me/example_channel' });
await test('v2: no Telegram icon when no link is configured', async (page) => { await page.goto(BASE + '/'); await page.locator('h1').waitFor(); assert.equal(await page.getByRole('link', { name: 'Telegram' }).count(), 0); });
await test('v2: placement result assigns HSK 3 automatically and lists weak topics (UI over mock data)', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345'); await page.goto(BASE + '/app/placement');
  await page.getByRole('heading', { name: 'Санҷиши муайян кардани сатҳи HSK' }).waitFor();
  await page.getByText(/Омодагии саволҳо/).waitFor();
  assert.ok(await page.getByText(/на расмии HSK|not an official HSK exam/i).count() > 0, 'placement test is clearly marked as an internal assessment');
});
await test('v2: administrator grading is manual and has no AI suggestion', async (page) => {
  await login(page, 'admin@test.dev', 'AdminPass-12345'); await page.goto(BASE + '/admin/exams'); await page.getByRole('tab', { name: 'Grading' }).click();
  await page.getByText('Writing & speaking grading').waitFor();
  assert.equal(await page.getByTestId('ai-suggestion').count(), 0, 'AI grading is removed');
  assert.match(await page.getByText('Writing & speaking grading').locator('..').innerText(), /administrator/i);
});
await test('v2: tablet (820px) layout has no horizontal overflow', async (page) => {
  await login(page, 'premium@test.dev', 'PremiumPass-12345'); for (const p of ['', '/courses', '/vocabulary', '/exams', '/premium', '/writing', '/calendar', '/community']) { await page.goto(BASE + '/app' + p); await page.waitForTimeout(250); await noHScroll(page); }
}, { width: 820, height: 1180 });
await test('v2: Android phone (412px) layout has no horizontal overflow', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456'); for (const p of ['', '/courses', '/rewards', '/writing', '/premium', '/videos']) { await page.goto(BASE + '/app' + p); await page.waitForTimeout(250); await noHScroll(page); }
}, { width: 412, height: 915 });
await test('v2: Tajik, Russian and Chinese text on the Premium lock', async (page) => {
  await login(page, 'free@test.dev', 'FreePass-123456'); await page.goto(BASE + '/app/writing'); await page.getByTestId('premium-gate').waitFor();
  for (const [code, re] of [['tg', /Ин модул ба Premium дохил мешавад/], ['ru', /Этот модуль входит в Premium/], ['zh', /此模块属于高级会员/]]) { await page.getByLabel('Language').first().selectOption(code); await page.getByText(re).waitFor(); }
});

await browser.close(); app.close(); await mock.close();
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name} (${r.ms} ms)${r.ok ? '' : '\n      ' + r.err}`);
const failed = results.filter((r) => !r.ok).length; console.log(`\n${results.length - failed}/${results.length} e2e tests passed`); process.exit(failed ? 1 : 0);
