import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextReview } from '../../src/lib/srs.ts';
import { numericToMarks, plainPinyin, hasHanzi } from '../../src/lib/pinyin.ts';
import { matchPath } from '../../src/lib/router.tsx';

test('SRS: intervals grow 1 → 6 → ease-scaled; lapse resets', () => {
  let s = { ease: 2.5, interval: 0, reps: 0, lapses: 0 };
  const a = nextReview(s, 4); assert.equal(a.interval, 1);
  const b = nextReview(a, 4); assert.equal(b.interval, 6);
  const c = nextReview(b, 4); assert.equal(c.interval, Math.round(6 * b.ease));
  assert.ok(c.interval > b.interval);
  const lapse = nextReview(c, 1); assert.equal(lapse.reps, 0); assert.equal(lapse.interval, 0); assert.equal(lapse.lapses, 1);
  assert.ok(lapse.dueInDays < 1);
});
test('SRS: ease never drops below 1.3', () => {
  let s = { ease: 1.35, interval: 6, reps: 2, lapses: 0 };
  for (let i = 0; i < 10; i++) s = { ...nextReview(s, 3) };
  assert.ok(s.ease >= 1.3);
});
test('SRS: easy answers lengthen intervals more than hard ones', () => {
  const base = { ease: 2.5, interval: 10, reps: 5, lapses: 0 };
  assert.ok(nextReview(base, 5).interval >= nextReview(base, 3).interval);
});
test('pinyin: numeric to tone marks', () => {
  assert.equal(numericToMarks('ni3 hao3'), 'nǐ hǎo');
  assert.equal(numericToMarks('zhong1 guo2'), 'zhōng guó');
  assert.equal(numericToMarks('lv4'), 'lǜ');
  assert.equal(numericToMarks('xie4 xie5'), 'xiè xie');
  assert.equal(numericToMarks('hui4'), 'huì');
  assert.equal(numericToMarks('liu2'), 'liú');
});
test('pinyin: plain search form and hanzi detection', () => {
  assert.equal(plainPinyin('nǐ hǎo'), 'ni hao');
  assert.equal(plainPinyin('lǜ'), 'lu');
  assert.equal(plainPinyin('ni3'), 'ni');
  assert.ok(hasHanzi('你好')); assert.ok(!hasHanzi('hello'));
});
test('router: path matching with params and wildcards', () => {
  assert.deepEqual(matchPath('/app/courses/lesson/:id', '/app/courses/lesson/abc'), { id: 'abc' });
  assert.equal(matchPath('/app', '/app/courses'), null);
  assert.deepEqual(matchPath('/app/*', '/app/courses/x'), {});
  assert.equal(matchPath('/verify/:code', '/verify'), null);
  assert.deepEqual(matchPath('/', '/'), {});
  assert.deepEqual(matchPath('/app/x', '/app/x/'), {});
  assert.deepEqual(matchPath('/v/:c', '/v/a%20b'), { c: 'a b' });
});
