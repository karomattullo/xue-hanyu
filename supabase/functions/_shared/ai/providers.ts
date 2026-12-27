// Replaceable AI providers. Credentials come ONLY from the server environment (Supabase function secrets). Nothing here talks to a paid API by default:
//  chat : workers-ai (Cloudflare, free pool 10,000 neurons/day) | ollama (local) | openai-compatible (YOUR OWN server, AI_BASE_URL is mandatory)
//  stt  : workers-ai (Whisper) | openai-compatible (e.g. a self-hosted faster-whisper server)
//  tts  : http (self-hosted MeloTTS / CosyVoice wrapper) | workers-ai (model configurable; MeloTTS was scheduled for removal on 2026-11-20)
import { AIError, type ChatMessage, type ChatProvider, type Env, type FetchFn, type SttProvider, type TtsProvider } from './types.ts';

const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Maps HTTP failures to stable error codes. Messages never include credentials. */
export function mapHttpError(provider: string, status: number, body: string): AIError {
  const snippet = body.replace(/\s+/g, ' ').slice(0, 200);
  if (status === 429 || /neurons|quota|rate limit|4006|3040/i.test(snippet)) {
    const detail = provider === 'workers-ai' ? 'Workers AI capacity or free quota exhausted; its free pool resets at 00:00 UTC' : 'provider rate or usage limit reached';
    return new AIError('PROVIDER_QUOTA', `${provider}: ${detail}`, 503);
  }
  if (provider === 'workers-ai' && status === 403 && /5035/.test(snippet)) return new AIError('PROVIDER_UNAVAILABLE', `${provider}: this model needs a paid plan; choose a model available on the free plan`, 503);
  if (status === 410 || /5028/.test(snippet)) return new AIError('PROVIDER_UNAVAILABLE', `${provider}: this model was removed by the provider; configure a different model`, 503);
  if (status === 401 || status === 403) return new AIError('PROVIDER_UNAVAILABLE', `${provider}: credentials rejected`, 503);
  return new AIError('PROVIDER_UNAVAILABLE', `${provider}: HTTP ${status}`, 503);
}
async function call(f: FetchFn, provider: string, url: string, init: RequestInit): Promise<Response> {
  let r: Response;
  try { r = await f(url, { ...init, signal: AbortSignal.timeout(25000) }); }
  catch (e) { throw new AIError('PROVIDER_UNAVAILABLE', `${provider}: cannot reach the service (${(e as Error).name})`, 503); }
  if (!r.ok) throw mapHttpError(provider, r.status, await r.text().catch(() => ''));
  return r;
}
const need = (env: Env, ...keys: string[]) => { const miss = keys.filter((k) => !env[k]); if (miss.length) throw new AIError('NOT_CONFIGURED', `missing ${miss.join(', ')}`, 501); };
const cfUrl = (env: Env, model: string) => `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/ai/run/${model}`;
const cfHeaders = (env: Env) => ({ Authorization: `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' });

function textOf(j: any): string | null {
  const r = j?.result ?? j;
  const t = r?.response ?? r?.choices?.[0]?.message?.content ?? r?.output_text ?? r?.message?.content;
  if (typeof t === 'string') return t;
  if (Array.isArray(t)) {
    const joined = t.map((part: any) => typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '').filter(Boolean).join('\n');
    return joined || null;
  }
  return null;
}

// ---------- chat ----------
export function workersAiChat(env: Env, f: FetchFn = fetch): ChatProvider {
  need(env, 'CF_ACCOUNT_ID', 'CF_API_TOKEN', 'AI_CHAT_MODEL'); const model = env.AI_CHAT_MODEL!;
  return { id: 'workers-ai', model, async chat(messages, o) {
    const r = await call(f, 'workers-ai', cfUrl(env, model), { method: 'POST', headers: cfHeaders(env), body: JSON.stringify({ messages, max_tokens: o.maxTokens, temperature: o.temperature ?? 0.3 }) });
    const j = await r.json(); if (j?.success === false) throw mapHttpError('workers-ai', 400, JSON.stringify(j.errors ?? j));
    const t = textOf(j); if (!t) throw new AIError('BAD_RESPONSE', 'workers-ai: empty response'); return t;
  } };
}
export function ollamaChat(env: Env, f: FetchFn = fetch): ChatProvider {
  need(env, 'OLLAMA_BASE_URL', 'AI_CHAT_MODEL'); const model = env.AI_CHAT_MODEL!; const base = env.OLLAMA_BASE_URL!.replace(/\/$/, '');
  return { id: 'ollama', model, async chat(messages, o) {
    const r = await call(f, 'ollama', `${base}/api/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, messages, stream: false, options: { num_predict: o.maxTokens, temperature: o.temperature ?? 0.3 } }) });
    const t = textOf(await r.json()); if (!t) throw new AIError('BAD_RESPONSE', 'ollama: empty response'); return t;
  } };
}
export function openaiCompatibleChat(env: Env, f: FetchFn = fetch): ChatProvider {
  need(env, 'AI_BASE_URL', 'AI_CHAT_MODEL'); const model = env.AI_CHAT_MODEL!; const base = env.AI_BASE_URL!.replace(/\/$/, '');
  return { id: 'openai-compatible', model, async chat(messages, o) {
    const headers: Record<string, string> = { 'content-type': 'application/json' }; if (env.AI_API_KEY) headers.Authorization = `Bearer ${env.AI_API_KEY}`;
    const r = await call(f, 'openai-compatible', `${base}/chat/completions`, { method: 'POST', headers, body: JSON.stringify({ model, messages, max_tokens: o.maxTokens, temperature: o.temperature ?? 0.3 }) });
    const t = textOf(await r.json()); if (!t) throw new AIError('BAD_RESPONSE', 'openai-compatible: empty response'); return t;
  } };
}


/** Google Gemini Developer API through its official OpenAI-compatible Chat Completions endpoint. */
export function geminiChat(env: Env, f: FetchFn = fetch): ChatProvider {
  need(env, 'AI_API_KEY', 'AI_CHAT_MODEL'); const model = env.AI_CHAT_MODEL!;
  return { id: 'gemini', model, async chat(messages, o) {
    const r = await call(f, 'gemini', 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AI_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model, messages, max_tokens: o.maxTokens, temperature: o.temperature ?? 0.3 }),
    });
    const t = textOf(await r.json());
    if (!t?.trim()) throw new AIError('BAD_RESPONSE', 'gemini: empty response');
    return t.trim();
  } };
}

// ---------- speech to text ----------
export function workersAiStt(env: Env, f: FetchFn = fetch): SttProvider {
  need(env, 'CF_ACCOUNT_ID', 'CF_API_TOKEN'); const model = env.STT_MODEL || '@cf/openai/whisper-large-v3-turbo';
  return { id: 'workers-ai', model, async transcribe(audio, _mime, language) {
    const r = await call(f, 'workers-ai-stt', cfUrl(env, model), { method: 'POST', headers: cfHeaders(env), body: JSON.stringify({ audio: b64(audio), language }) });
    const j = await r.json(); const t = j?.result?.text ?? j?.text; if (typeof t !== 'string') throw new AIError('BAD_RESPONSE', 'workers-ai-stt: no text'); return { text: t.trim() };
  } };
}
export function openaiCompatibleStt(env: Env, f: FetchFn = fetch): SttProvider {
  need(env, 'STT_BASE_URL', 'STT_MODEL'); const model = env.STT_MODEL!; const base = env.STT_BASE_URL!.replace(/\/$/, '');
  return { id: 'openai-compatible', model, async transcribe(audio, mime, language) {
    const form = new FormData(); form.append('file', new Blob([Uint8Array.from(audio).buffer], { type: mime }), 'audio.' + (mime.split('/')[1] ?? 'webm')); form.append('model', model); form.append('language', language); form.append('response_format', 'json');
    const headers: Record<string, string> = {}; if (env.STT_API_KEY) headers.Authorization = `Bearer ${env.STT_API_KEY}`;
    const r = await call(f, 'stt', `${base}/audio/transcriptions`, { method: 'POST', headers, body: form });
    const t = (await r.json())?.text; if (typeof t !== 'string') throw new AIError('BAD_RESPONSE', 'stt: no text'); return { text: t.trim() };
  } };
}

// ---------- text to speech ----------
export function httpTts(env: Env, f: FetchFn = fetch): TtsProvider {
  need(env, 'TTS_URL'); const url = env.TTS_URL!;
  return { id: 'http', model: env.TTS_MODEL || 'self-hosted', async speak(text, lang) {
    const headers: Record<string, string> = { 'content-type': 'application/json' }; if (env.TTS_API_KEY) headers.Authorization = `Bearer ${env.TTS_API_KEY}`;
    const r = await call(f, 'tts', url, { method: 'POST', headers, body: JSON.stringify({ text, lang }) });
    const ct = r.headers.get('content-type') ?? '';
    if (ct.startsWith('audio/')) return { bytes: new Uint8Array(await r.arrayBuffer()), mime: ct.split(';')[0]! };
    const j = await r.json(); if (typeof j?.audio !== 'string') throw new AIError('BAD_RESPONSE', 'tts: no audio'); return { bytes: unb64(j.audio), mime: j.mime ?? 'audio/mpeg' };
  } };
}
export function workersAiTts(env: Env, f: FetchFn = fetch): TtsProvider {
  need(env, 'CF_ACCOUNT_ID', 'CF_API_TOKEN', 'TTS_MODEL'); const model = env.TTS_MODEL!;
  return { id: 'workers-ai', model, async speak(text, lang) {
    const r = await call(f, 'workers-ai-tts', cfUrl(env, model), { method: 'POST', headers: cfHeaders(env), body: JSON.stringify({ prompt: text, lang }) });
    const ct = r.headers.get('content-type') ?? '';
    if (ct.startsWith('audio/')) return { bytes: new Uint8Array(await r.arrayBuffer()), mime: ct.split(';')[0]! };
    const j = await r.json(); const a = j?.result?.audio ?? j?.audio; if (typeof a !== 'string') throw new AIError('BAD_RESPONSE', 'workers-ai-tts: no audio'); return { bytes: unb64(a), mime: 'audio/mpeg' };
  } };
}

// ---------- factories (null = not configured; callers must answer NOT_CONFIGURED, never invent output) ----------
function build<T>(kind: string | undefined, table: Record<string, () => T>): T | null {
  if (!kind) return null;
  const make = table[kind]; if (!make) throw new AIError('NOT_CONFIGURED', `unknown provider "${kind}"`, 501);
  return make();
}
export const getChat = (env: Env, f?: FetchFn) => build<ChatProvider>(env.AI_CHAT_PROVIDER, { 'workers-ai': () => workersAiChat(env, f), gemini: () => geminiChat(env, f), ollama: () => ollamaChat(env, f), 'openai-compatible': () => openaiCompatibleChat(env, f) });
export const getStt = (env: Env, f?: FetchFn) => build<SttProvider>(env.STT_PROVIDER, { 'workers-ai': () => workersAiStt(env, f), 'openai-compatible': () => openaiCompatibleStt(env, f) });
export const getTts = (env: Env, f?: FetchFn) => build<TtsProvider>(env.TTS_PROVIDER, { http: () => httpTts(env, f), 'workers-ai': () => workersAiTts(env, f) });

/** Non-secret description for the capabilities endpoint / Admin panel. Invalid configuration is reported, not hidden. */
export function describe(env: Env) {
  const one = <T extends { id: string; model: string }>(get: () => T | null) => { try { const p = get(); return p ? { configured: true, provider: p.id, model: p.model, error: null } : { configured: false, provider: null, model: null, error: null }; } catch (e) { return { configured: false, provider: null, model: null, error: (e as Error).message }; } };
  return { chat: one(() => getChat(env)), stt: one(() => getStt(env)), tts: one(() => getTts(env)) };
}
export type { ChatMessage };
