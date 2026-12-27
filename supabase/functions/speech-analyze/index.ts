import { adminClient, guard, json, preflight, requirePremium, setting } from '../_shared/http.ts';
import { AIError } from '../_shared/ai/types.ts';
import { getChat, getStt } from '../_shared/ai/providers.ts';
import { extractJson, transcriptMatch } from '../_shared/ai/text.ts';
import { speakingFeedbackSystem } from '../_shared/ai/prompts.ts';

const MAX_AUDIO_BYTES = 5 * 1024 * 1024;

// Speaking evaluation (Premium only). Speech recognition -> transcript; transcript vs target text -> match %; optional grammar/vocabulary feedback.
// NO pronunciation or tone score is ever produced: the recogniser cannot supply a trustworthy one.
Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requirePremium(req);
  if (auth instanceof Response) return auth;
  const { user, db } = auth;
  const { submission_id } = await req.json().catch(() => ({}));
  if (!submission_id) return json(req, { error: 'BAD_REQUEST' }, 400);
  let stt; try { stt = getStt(Deno.env.toObject()); } catch (e) { if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status); throw e; }
  if (!stt) return json(req, { error: 'NOT_CONFIGURED', message: 'Speech recognition is not configured on the server. Your recording is saved but cannot be transcribed.' }, 501);
  const admin = adminClient();
  const blocked = await guard(req, admin, user.id, 'stt', 6); if (blocked) return blocked;
  const { data: sub } = await db.from('speaking_submissions').select('id,audio_path,question_id').eq('id', submission_id).maybeSingle();   // RLS: own rows only
  if (!sub) return json(req, { error: 'NOT_FOUND' }, 404);
  const limit = Number(await setting(admin, 'ai.limit.speaking_per_day', 20));
  try {
    const file = await admin.storage.from('speaking').download(sub.audio_path);
    if (file.error || !file.data) return json(req, { error: 'AUDIO_NOT_FOUND' }, 404);
    if (file.data.size > MAX_AUDIO_BYTES) return json(req, { error: 'AUDIO_TOO_LARGE' }, 413);
    const used = await admin.rpc('consume_feature', { p_user: user.id, p_feature: 'speaking', p_limit: limit });
    if (used.error) return json(req, { error: used.error.message === 'PREMIUM_REQUIRED' ? 'PREMIUM_REQUIRED' : 'QUOTA_ERROR' }, used.error.message === 'PREMIUM_REQUIRED' ? 403 : 503);
    if (used.data === null || used.data === undefined) return json(req, { error: 'LIMIT_REACHED', limit, message: 'Daily speaking-analysis limit reached.' }, 429);
    const { text } = await stt.transcribe(new Uint8Array(await file.data.arrayBuffer()), file.data.type || 'audio/webm', 'zh');
    let expected: string | null = null;
    if (sub.question_id) { const { data: q } = await admin.from('questions').select('prompt').eq('id', sub.question_id).maybeSingle(); expected = q?.prompt?.hanzi ?? null; }
    const result: Record<string, unknown> = { status: 'analyzed', transcript: text, expected, match_percent: expected ? transcriptMatch(text, expected) : null,
      method: 'speech-recognition transcript compared with the target text', pronunciation: null,
      notice: 'Pronunciation and tones are NOT scored. The match shows how closely the recogniser understood you.', stt: { provider: stt.id, model: stt.model } };
    let chat = null; try { chat = getChat(Deno.env.toObject()); } catch { /* feedback is optional */ }
    if (chat && text) {
      try {
        const { data: s } = await db.from('user_settings').select('ui_language').eq('user_id', user.id).maybeSingle();
        const fb = extractJson(await chat.chat([{ role: 'system', content: speakingFeedbackSystem(s?.ui_language ?? 'en') }, { role: 'user', content: text }], { maxTokens: 400, temperature: 0.1 })) as Record<string, string> | null;
        if (fb) result.feedback = { grammar: fb.grammar ?? null, vocabulary: fb.vocabulary ?? null, corrected: fb.corrected ?? null, by: chat.id };
      } catch { result.feedback_unavailable = true; }
    }
    const { error: storeError } = await admin.rpc('store_submission_result', { p_kind: 'speaking', p_id: sub.id, p_user: user.id, p_result: result });
    if (storeError) return json(req, { error: 'RESULT_STORE_FAILED' }, 503);
    return json(req, { analysis: result });
  } catch (e) {
    if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status);
    console.error('speech error', (e as Error).message); return json(req, { error: 'INTERNAL' }, 500);
  }
});
