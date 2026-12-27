import { test } from 'node:test';
import assert from 'node:assert/strict';
(globalThis as any).__SUPABASE_URL__ = ''; (globalThis as any).__SUPABASE_ANON_KEY__ = ''; (globalThis as any).__APP_TARGET__ = 'web';
const { expandRow } = await import('../../src/features/admin/content.tsx');

test('import: dot-notation columns expand and JSON cells are parsed', () => {
  const r = expandRow({ hanzi: '你好', pinyin: 'nǐ hǎo', 'translations.en': 'hello', 'translations.ru': 'привет', tones: '[3,3]', level: '1', empty: '' });
  assert.deepEqual(r.translations, { en: 'hello', ru: 'привет' }); assert.deepEqual(r.tones, [3, 3]); assert.equal(r.level, 1); assert.ok(!('empty' in r));
  assert.equal(r.hanzi, '你好');
});
test('import: numeric-looking pinyin/hanzi stay strings', () => { assert.equal(expandRow({ hanzi: '1', pinyin: '2' }).pinyin, '2'); });
