import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

(globalThis as any).__SUPABASE_URL__ = 'http://sb.test'; (globalThis as any).__SUPABASE_ANON_KEY__ = 'anon-key'; (globalThis as any).__APP_TARGET__ = 'web';
const { sb, Query, unwrap } = await import('../../src/lib/supabase.ts');

type Call = { url: string; init: RequestInit };
let calls: Call[] = []; let responder: (c: Call) => Response = () => new Response('[]');
beforeEach(() => { calls = []; responder = () => new Response('[]', { status: 200 }); });
(globalThis as any).fetch = async (url: string, init: RequestInit = {}) => { const c = { url, init }; calls.push(c); return responder(c); };
const hdr = (c: Call, k: string) => (c.init.headers as Record<string, string>)[k];
const session = (exp: number) => ({ access_token: 'tok', refresh_token: 'ref', expires_in: 3600, expires_at: exp, user: { id: 'u1', email: 'a@b.c' } });

test('query builder produces PostgREST URLs', () => {
  assert.equal(new Query('lessons').select('*').eq('status', 'published').order('sort_order').limit(5).url(), '/rest/v1/lessons?select=*&status=eq.published&order=sort_order.asc&limit=5');
  assert.equal(new Query('t').select('id').in('id', ['a', 'b']).url(), '/rest/v1/t?select=id&id=in.(a,b)');
  assert.equal(new Query('t').order('x', { ascending: false }).url(), '/rest/v1/t?order=x.desc');
  assert.ok(new Query('t').or('a.eq.1,b.eq.2').url().includes('or=(a.eq.1%2Cb.eq.2)'));
  assert.equal(new Query('t').range(10, 19).url(), '/rest/v1/t?offset=10&limit=10');
  assert.equal(new Query('t').eq('name', 'a b&c').url(), '/rest/v1/t?name=eq.a%20b%26c');
});
test('anonymous requests use the anon key; no service key anywhere', async () => {
  await sb.from('hsk_levels').select('*');
  assert.equal(hdr(calls[0]!, 'apikey'), 'anon-key'); assert.equal(hdr(calls[0]!, 'Authorization'), 'Bearer anon-key');
});
test('sign-in stores the session and later requests send the user JWT', async () => {
  responder = () => new Response(JSON.stringify(session(Math.floor(Date.now() / 1000) + 3600)), { status: 200 });
  const r = await sb.auth.signIn('a@b.c', 'pw'); assert.equal(r.error, null);
  responder = () => new Response('[]'); await sb.from('profiles').select('*');
  const last = calls[calls.length - 1]!; assert.equal(hdr(last, 'Authorization'), 'Bearer tok');
  assert.equal(calls[0]!.url, 'http://sb.test/auth/v1/token?grant_type=password');
});
test('expired token is refreshed before the request', async () => {
  responder = () => new Response(JSON.stringify(session(Math.floor(Date.now() / 1000) - 10)), { status: 200 });
  await sb.auth.signIn('a@b.c', 'pw');
  calls = []; responder = (c) => (c.url.includes('refresh_token') ? new Response(JSON.stringify({ ...session(Math.floor(Date.now() / 1000) + 3600), access_token: 'tok2' })) : new Response('[]'));
  await sb.from('profiles').select('*');
  assert.ok(calls[0]!.url.includes('grant_type=refresh_token')); assert.equal(hdr(calls[1]!, 'Authorization'), 'Bearer tok2');
});
test('errors are normalised; unwrap throws with the server message', async () => {
  responder = () => new Response(JSON.stringify({ code: 'P0001', message: 'DAILY_LIMIT' }), { status: 400 });
  const r = await sb.rpc('start_exam_attempt', { p_type: 'final' });
  assert.equal(r.error?.message, 'DAILY_LIMIT'); assert.equal(r.data, null);
  await assert.rejects(() => unwrap(sb.rpc('x')), /DAILY_LIMIT/);
});
test('mutations ask for representation only when select() is chained; single() sets the object Accept header', async () => {
  await sb.from('goals').insert({ title: 'x' }); assert.equal(hdr(calls[calls.length - 1]!, 'Prefer'), 'return=minimal');
  await sb.from('goals').insert({ title: 'x' }).select(); assert.equal(hdr(calls[calls.length - 1]!, 'Prefer'), 'return=representation');
  await sb.from('goals').select('*').eq('id', '1').single(); assert.equal(hdr(calls[calls.length - 1]!, 'Accept'), 'application/vnd.pgrst.object+json');
});
test('signed storage URLs are made absolute', async () => {
  responder = () => new Response(JSON.stringify({ signedURL: '/object/sign/presentations/a.pdf?token=t' }));
  const r = await sb.storage.signedUrl('presentations', 'a.pdf'); assert.equal(r.data, 'http://sb.test/storage/v1/object/sign/presentations/a.pdf?token=t');
});
test('network failures do not throw', async () => {
  (globalThis as any).fetch = async () => { throw new Error('offline'); };
  const r = await sb.from('x').select('*'); assert.equal(r.error?.code, 'NETWORK');
});
