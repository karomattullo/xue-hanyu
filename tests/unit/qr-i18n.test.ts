import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qrMatrix, qrSvg } from '../../src/lib/qr.ts';
import { tr, translate, LANGS } from '../../src/lib/i18n.ts';

test('qr: size grows with payload and finder patterns exist', () => {
  assert.equal(qrMatrix('HYA-ABCDEF123456').length, 21);
  assert.equal(qrMatrix('https://example.com/verify/HYA-0123456789AB').length, 29);
  const m = qrMatrix('HYA-1'); const n = m.length;
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]] as const) { assert.ok(m[r]![c]); assert.ok(m[r + 3]![c + 3]); assert.ok(!m[r + 1]![c + 1]); }
  assert.throws(() => qrMatrix('x'.repeat(200)));
  assert.match(qrSvg('HYA-1'), /^<svg /);
});
test('i18n: tr() falls back through supported languages without English', () => {
  assert.equal(tr({ ru: 'Привет' }, 'tg'), 'Привет');
  assert.equal(tr({ zh: '你好' }, 'ru'), '你好');
  assert.equal(tr({ tg: 'Салом' }, 'tg'), 'Салом');
  assert.equal(tr(null, 'tg'), '');
});
test('i18n: every UI string exists in the supported languages', () => {
  assert.equal(translate('tg', 'missing.key'), 'missing.key');
  const keys = Array.from(new Set(['nav.dashboard', 'hero.title', 'auth.login', 'common.save', 'dash.noplan', 'premium.how', 'lock.text', 'home.notice', 'exam.internal']));
  for (const l of LANGS) for (const k of keys) assert.notEqual(translate(l.code, k), k, `${l.code}:${k}`);
});
