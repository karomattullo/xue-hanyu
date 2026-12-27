import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePresentation, validateImage, hmacHex, safeEqual, MAX_PRESENTATION_BYTES } from '../../supabase/functions/_shared/files.ts';

const bytes = (...a: (number | string)[]) => new Uint8Array(a.flatMap((x) => (typeof x === 'string' ? [...new TextEncoder().encode(x)] : [x])));
const pdf = bytes('%PDF-1.7\n'); const pptx = bytes(0x50, 0x4b, 3, 4, ' ', '[Content_Types].xml', ' ppt/presentation.xml');

test('upload: valid PDF and PPTX are accepted', () => {
  assert.deepEqual(validatePresentation('a.pdf', 1000, pdf), { ok: true, kind: 'pdf' });
  assert.deepEqual(validatePresentation('Deck.PPTX', 1000, pptx), { ok: true, kind: 'pptx' });
});
test('upload: spoofed content is rejected by magic bytes', () => {
  assert.equal((validatePresentation('evil.pdf', 1000, bytes('MZ', 0x90, 0)) as { error: string }).error, 'NOT_A_PDF');
  assert.equal((validatePresentation('x.pptx', 1000, bytes('%PDF-1.4')) as { error: string }).error, 'NOT_A_PPTX');
  assert.equal((validatePresentation('x.pptx', 1000, bytes(0x50, 0x4b, 3, 4, 'random zip no office parts')) as { error: string }).error, 'NOT_A_PPTX');
});
test('upload: macro-enabled and legacy formats are rejected', () => {
  for (const n of ['a.pptm', 'a.ppsm', 'a.ppt', 'a.exe', 'a.zip', 'a.docx', 'noext']) assert.equal(validatePresentation(n, 10, pptx).ok, false, n);
  assert.equal((validatePresentation('a.pptx', 10, bytes(0x50, 0x4b, 3, 4, '[Content_Types].xml vbaProject.bin')) as { error: string }).error, 'MACROS_NOT_ALLOWED');
});
test('upload: size limits', () => {
  assert.equal((validatePresentation('a.pdf', 0, pdf) as { error: string }).error, 'EMPTY_FILE');
  assert.equal((validatePresentation('a.pdf', MAX_PRESENTATION_BYTES + 1, pdf) as { error: string }).error, 'FILE_TOO_LARGE');
  assert.equal(validatePresentation('a.pdf', MAX_PRESENTATION_BYTES, pdf).ok, true);
});
test('upload: images by signature and size', () => {
  assert.ok(validateImage('a.png', 10, bytes(0x89, 0x50, 0x4e, 0x47), 100));
  assert.ok(!validateImage('a.png', 10, bytes('GIF89a'), 100));
  assert.ok(!validateImage('a.svg', 10, bytes('<svg'), 100));
  assert.ok(!validateImage('a.jpg', 1000, bytes(0xff, 0xd8, 0xff), 100));
});
test('hmac: signature is deterministic and compared in constant time', async () => {
  const a = await hmacHex('secret', 'payload'); const b = await hmacHex('secret', 'payload'); const c = await hmacHex('secret2', 'payload');
  assert.equal(a, b); assert.notEqual(a, c); assert.equal(a.length, 64);
  assert.ok(safeEqual(a, b)); assert.ok(!safeEqual(a, c)); assert.ok(!safeEqual(a, a.slice(1)));
});
