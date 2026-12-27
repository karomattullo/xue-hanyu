import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getChat, getStt, getTts, describe, mapHttpError } from '../../supabase/functions/_shared/ai/providers.ts';
import { AIError } from '../../supabase/functions/_shared/ai/types.ts';
import { teacherSystem, writingRubricSystem } from '../../supabase/functions/_shared/ai/prompts.ts';
import { transcriptMatch, parseRubric, extractJson } from '../../supabase/functions/_shared/ai/text.ts';
import { rubricScore, isRubricComplete, rubricCorrect, passes } from '../../src/lib/grading.ts';

type Call = { url: string; init: RequestInit };
const mk = (res: () => Response) => { const calls: Call[] = []; return { calls, f: async (url: string, init: RequestInit = {}) => { calls.push({ url, init }); return res(); } }; };
const json = (o: unknown, status = 200) => () => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const CF = { AI_CHAT_PROVIDER: 'workers-ai', CF_ACCOUNT_ID: 'ACC', CF_API_TOKEN: 'secret-token-123', AI_CHAT_MODEL: '@cf/zai-org/glm-4.7-flash' };

test('AI Teacher follows the selected explanation language while keeping learning examples Chinese', () => {
  const tg = teacherSystem('tg', '', '');
  const ru = teacherSystem('ru', '', '');
  const zh = teacherSystem('zh', '', '');
  assert.match(tg, /Tajik/); assert.match(ru, /Russian/); assert.match(zh, /Chinese/);
  for (const prompt of [tg, ru, zh]) {
    assert.match(prompt, /always.*Mandarin Chinese/i);
    assert.match(prompt, /Pinyin/i);
    assert.match(prompt, /consistently/i);
  }
  assert.match(writingRubricSystem('tg', ''), /Tajik/);
  assert.match(writingRubricSystem('ru', ''), /Russian/);
  assert.match(writingRubricSystem('zh', ''), /Chinese/);
});

test('chat: nothing configured means null (never a fake provider)', () => { assert.equal(getChat({}), null); assert.equal(getStt({}), null); assert.equal(getTts({}), null); });
test('chat: unknown provider and missing settings are reported as NOT_CONFIGURED', () => {
  assert.throws(() => getChat({ AI_CHAT_PROVIDER: 'openai' }), (e: AIError) => e.code === 'NOT_CONFIGURED');
  assert.throws(() => getChat({ AI_CHAT_PROVIDER: 'workers-ai' }), (e: AIError) => e.code === 'NOT_CONFIGURED' && /CF_ACCOUNT_ID/.test(e.message));
  assert.throws(() => getChat({ AI_CHAT_PROVIDER: 'openai-compatible', AI_CHAT_MODEL: 'x' }), (e: AIError) => e.code === 'NOT_CONFIGURED' && /AI_BASE_URL/.test(e.message), 'no implicit paid default URL');
});
test('workers-ai chat: correct REST call and both response shapes', async () => {
  const a = mk(json({ success: true, result: { response: 'ni hao' } }));
  assert.equal(await getChat(CF, a.f)!.chat([{ role: 'user', content: 'hi' }], { maxTokens: 50 }), 'ni hao');
  assert.equal(a.calls[0]!.url, 'https://api.cloudflare.com/client/v4/accounts/ACC/ai/run/@cf/zai-org/glm-4.7-flash');
  assert.equal((a.calls[0]!.init.headers as Record<string, string>).Authorization, 'Bearer secret-token-123');
  const body = JSON.parse(a.calls[0]!.init.body as string); assert.equal(body.messages[0].content, 'hi'); assert.equal(body.max_tokens, 50);
  const b = mk(json({ success: true, result: { choices: [{ message: { content: 'hello' } }] } }));
  assert.equal(await getChat(CF, b.f)!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 }), 'hello');
});
test('workers-ai chat: quota, paid-plan, removed-model and network errors are explicit', async () => {
  const run = (res: () => Response) => getChat(CF, mk(res).f)!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 });
  await assert.rejects(run(json({ errors: [{ code: 4006, message: 'you have used up your daily free allocation of 10,000 neurons' }] }, 429)), (e: AIError) => e.code === 'PROVIDER_QUOTA');
  await assert.rejects(run(json({ errors: [{ code: 5035, message: 'upgrade' }] }, 403)), (e: AIError) => e.code === 'PROVIDER_UNAVAILABLE' && /paid plan/.test(e.message));
  await assert.rejects(run(json({ errors: [{ code: 5028 }] }, 410)), (e: AIError) => /removed/.test(e.message));
  await assert.rejects(run(json({ success: true, result: {} })), (e: AIError) => e.code === 'BAD_RESPONSE');
  await assert.rejects(getChat(CF, async () => { throw new TypeError('fetch failed'); })!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 }), (e: AIError) => e.code === 'PROVIDER_UNAVAILABLE');
});
test('errors never contain credentials', async () => {
  const e = mapHttpError('workers-ai', 500, 'internal server details and secret-token-123'); assert.ok(!e.message.includes('secret-token-123')); assert.ok(!e.message.includes('internal server details'));
  await assert.rejects(getChat(CF, mk(json({}, 401)).f)!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 }), (err: AIError) => !err.message.includes('secret-token-123'));
});
test('ollama and openai-compatible adapters use the configured server', async () => {
  const o = mk(json({ message: { content: 'qwen says hi' } }));
  assert.equal(await getChat({ AI_CHAT_PROVIDER: 'ollama', OLLAMA_BASE_URL: 'http://localhost:11434/', AI_CHAT_MODEL: 'qwen2.5:7b' }, o.f)!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 }), 'qwen says hi');
  assert.equal(o.calls[0]!.url, 'http://localhost:11434/api/chat'); assert.equal(JSON.parse(o.calls[0]!.init.body as string).stream, false);
  const c = mk(json({ choices: [{ message: { content: 'ok' } }] })); await getChat({ AI_CHAT_PROVIDER: 'openai-compatible', AI_BASE_URL: 'https://my.server/v1', AI_CHAT_MODEL: 'm' }, c.f)!.chat([{ role: 'user', content: 'x' }], { maxTokens: 5 });
  assert.equal(c.calls[0]!.url, 'https://my.server/v1/chat/completions'); assert.equal((c.calls[0]!.init.headers as Record<string, string>).Authorization, undefined);
});
test('Gemini chat: official OpenAI-compatible endpoint, bearer key, and text response', async () => {
  const a = mk(json({ choices: [{ message: { content: '你好！' } }] }));
  const provider = getChat({ AI_CHAT_PROVIDER: 'gemini', AI_API_KEY: 'gemini-test-secret', AI_CHAT_MODEL: 'gemini-helium' }, a.f)!;
  assert.equal(provider.id, 'gemini');
  assert.equal(await provider.chat([{ role: 'system', content: 'Reply in Chinese.' }, { role: 'user', content: 'Say hello.' }], { maxTokens: 80 }), '你好！');
  assert.equal(a.calls[0]!.url, 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
  assert.equal((a.calls[0]!.init.headers as Record<string, string>).Authorization, 'Bearer gemini-test-secret');
  const body = JSON.parse(a.calls[0]!.init.body as string);
  assert.equal(body.model, 'gemini-helium'); assert.equal(body.max_tokens, 80);
  const b = mk(json({ choices: [{ message: { content: [{ type: 'text', text: '你好' }] } }] }));
  assert.equal(await getChat({ AI_CHAT_PROVIDER: 'gemini', AI_API_KEY: 'k', AI_CHAT_MODEL: 'gemini-helium' }, b.f)!.chat([{ role: 'user', content: 'hi' }], { maxTokens: 10 }), '你好');
  assert.throws(() => getChat({ AI_CHAT_PROVIDER: 'gemini', AI_CHAT_MODEL: 'm' }), (e: AIError) => e.code === 'NOT_CONFIGURED' && /AI_API_KEY/.test(e.message));
});
test('speech to text: Whisper on Workers AI and self-hosted OpenAI-compatible', async () => {
  const w = mk(json({ result: { text: '  你好 ' } }));
  const stt = getStt({ STT_PROVIDER: 'workers-ai', CF_ACCOUNT_ID: 'ACC', CF_API_TOKEN: 't' }, w.f)!;
  assert.deepEqual(await stt.transcribe(new Uint8Array([1, 2, 3]), 'audio/webm', 'zh'), { text: '你好' });
  assert.match(w.calls[0]!.url, /ai\/run\/@cf\/openai\/whisper-large-v3-turbo$/); const b = JSON.parse(w.calls[0]!.init.body as string); assert.equal(b.language, 'zh'); assert.equal(b.audio, 'AQID');
  const s = mk(json({ text: '谢谢' })); const stt2 = getStt({ STT_PROVIDER: 'openai-compatible', STT_BASE_URL: 'http://stt:8000/v1', STT_MODEL: 'small' }, s.f)!;
  assert.equal((await stt2.transcribe(new Uint8Array([1]), 'audio/webm', 'zh')).text, '谢谢'); assert.ok(s.calls[0]!.init.body instanceof FormData);
});
test('text to speech: http adapter handles audio and base64 JSON; workers-ai needs an explicit model', async () => {
  const a = mk(() => new Response(new Uint8Array([9, 9]), { headers: { 'content-type': 'audio/mpeg' } }));
  const r = await getTts({ TTS_PROVIDER: 'http', TTS_URL: 'http://tts/speak' }, a.f)!.speak('你好', 'zh'); assert.deepEqual([...r.bytes], [9, 9]); assert.equal(r.mime, 'audio/mpeg');
  assert.deepEqual(JSON.parse(a.calls[0]!.init.body as string), { text: '你好', lang: 'zh' });
  const b = mk(json({ audio: 'CQk=' })); assert.deepEqual([...(await getTts({ TTS_PROVIDER: 'http', TTS_URL: 'http://t' }, b.f)!.speak('x', 'zh')).bytes], [9, 9]);
  assert.throws(() => getTts({ TTS_PROVIDER: 'workers-ai', CF_ACCOUNT_ID: 'a', CF_API_TOKEN: 't' }), (e: AIError) => /TTS_MODEL/.test(e.message));
});
test('describe() reports status without leaking secrets', () => {
  const d = describe({ ...CF, STT_PROVIDER: 'workers-ai' }); const s = JSON.stringify(d);
  assert.equal(d.chat.configured, true); assert.equal(d.tts.configured, false); assert.ok(!s.includes('secret-token-123'));
  assert.equal(describe({ AI_CHAT_PROVIDER: 'nope' }).chat.configured, false);
  assert.equal(mapHttpError('gemini', 429, 'quota exceeded').code, 'PROVIDER_QUOTA');
  assert.match(mapHttpError('gemini', 429, 'quota exceeded').message, /provider rate or usage limit reached/);
});
test('transcriptMatch compares what was heard with the target (not a pronunciation score)', () => {
  assert.equal(transcriptMatch('你好，世界！', '你好世界'), 100); assert.equal(transcriptMatch('', '你好'), 0); assert.equal(transcriptMatch('', ''), 100);
  assert.ok(transcriptMatch('你好吗', '你好') >= 60 && transcriptMatch('你好吗', '你好') < 100); assert.ok(transcriptMatch('再见', '你好') < 30);
});
test('AI rubric output is validated, never repaired', () => {
  const ok = parseRubric({ grammar: { score: 4, comment: 'good' }, vocabulary: 3.5, structure: { score: 2 }, relevance: 5 });
  assert.deepEqual(ok.rubric, { grammar: 4, vocabulary: 3.5, structure: 2, relevance: 5 }); assert.equal(ok.comments.grammar, 'good');
  for (const bad of [null, {}, { grammar: 4, vocabulary: 3, structure: 2 }, { grammar: 6, vocabulary: 3, structure: 2, relevance: 1 }, { grammar: 'x', vocabulary: 3, structure: 2, relevance: 1 }, { grammar: -1, vocabulary: 1, structure: 1, relevance: 1 }])
    assert.throws(() => parseRubric(bad), (e: AIError) => e.code === 'BAD_RESPONSE');
  assert.deepEqual(extractJson('text {"a":1} tail'), { a: 1 }); assert.equal(extractJson('no json'), null);
});
test('grading rubric: weighted score, completeness, thresholds', () => {
  assert.equal(rubricScore('free_writing', { grammar: 5, vocabulary: 5, structure: 5, relevance: 5 }, 10), 10);
  assert.equal(rubricScore('free_writing', { grammar: 0, vocabulary: 0, structure: 0, relevance: 0 }, 10), 0);
  assert.equal(rubricScore('free_writing', { grammar: 4, vocabulary: 3, structure: 2, relevance: 1 }, 10), 5);
  assert.equal(rubricScore('free_writing', { grammar: 5, vocabulary: 0, structure: 0, relevance: 0 }, 10, { grammar: 3 }), 5);
  assert.equal(rubricScore('audio_response', { pronunciation: 5, grammar: 5, vocabulary: 5, relevance: 5 }, 4), 4);
  assert.throws(() => rubricScore('free_writing', { grammar: 5, vocabulary: 5, structure: 5 }, 10), /RUBRIC_INCOMPLETE/);
  assert.throws(() => rubricScore('free_writing', { grammar: 9, vocabulary: 5, structure: 5, relevance: 5 }, 10), /RUBRIC_INCOMPLETE/);
  assert.ok(!isRubricComplete('audio_response', { grammar: 1, vocabulary: 1, relevance: 1 }));
  assert.ok(rubricCorrect(6, 10) && !rubricCorrect(5.99, 10));
});
test('final exam threshold: 70% passes, 69.99% does not (unrounded comparison)', () => {
  assert.ok(passes(70, 100)); assert.ok(passes(7, 10)); assert.ok(!passes(6999, 10000)); assert.ok(!passes(0, 0)); assert.ok(passes(35, 50)); assert.ok(!passes(34, 50));
});
