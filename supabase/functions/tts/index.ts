import { adminClient, guard, json, preflight, requirePremium, setting } from '../_shared/http.ts';
import { AIError } from '../_shared/ai/types.ts';
import { getTts } from '../_shared/ai/providers.ts';

// "Correct pronunciation" audio for Speaking exercises (Premium only). Needs a configured TTS provider; otherwise 501 and the UI falls back to the browser voice.
Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requirePremium(req);
  if (auth instanceof Response) return auth;
  const { text, lang } = await req.json().catch(() => ({}));
  const t = String(text ?? '').trim(); if (!t || t.length > 200) return json(req, { error: 'BAD_TEXT', message: 'Text must be 1-200 characters.' }, 400);
  let tts; try { tts = getTts(Deno.env.toObject()); } catch (e) { if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status); throw e; }
  if (!tts) return json(req, { error: 'NOT_CONFIGURED', message: 'No text-to-speech provider is configured.' }, 501);
  const admin = adminClient();
  const blocked = await guard(req, admin, auth.user.id, 'tts', 12); if (blocked) return blocked;
  const limit = Number(await setting(admin, 'ai.limit.tts_per_day', 50));
  const used = await admin.rpc('consume_feature', { p_user: auth.user.id, p_feature: 'tts', p_limit: limit });
  if (used.error) return json(req, { error: used.error.message === 'PREMIUM_REQUIRED' ? 'PREMIUM_REQUIRED' : 'QUOTA_ERROR' }, used.error.message === 'PREMIUM_REQUIRED' ? 403 : 503);
  if (used.data === null || used.data === undefined) return json(req, { error: 'LIMIT_REACHED', limit }, 429);
  try {
    const { bytes, mime } = await tts.speak(t, String(lang ?? 'zh'));
    let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return json(req, { audio_base64: btoa(s), mime, provider: tts.id });
  } catch (e) {
    if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status);
    return json(req, { error: 'INTERNAL' }, 500);
  }
});
