import { adminClient, guard, json, preflight, requireUser, setting } from '../_shared/http.ts';
import { AIError } from '../_shared/ai/types.ts';
import { getChat } from '../_shared/ai/providers.ts';
import { extractJson, parseRubric } from '../_shared/ai/text.ts';
import { teacherSystem, writingRubricSystem } from '../_shared/ai/prompts.ts';

const MAX_INPUT = 2000;
const ALWAYS_PREMIUM = ['chat', 'writing', 'grade_attempt'];

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json(req, { error: 'METHOD_NOT_ALLOWED' }, 405);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { user, db } = auth;
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json(req, { error: 'BAD_JSON' }, 400); }
  const task = String(body.task ?? 'chat');
  if (!['chat', 'writing', 'explain', 'recommend', 'plan', 'goals', 'grade_attempt', 'revision'].includes(task)) return json(req, { error: 'UNKNOWN_TASK' }, 400);

  const admin = adminClient();
  const ent = await db.rpc('my_entitlements');
  if (ent.error) return json(req, { error: 'ENTITLEMENT_CHECK_FAILED' }, 503);
  const premium = !!ent.data?.premium;
  if (!premium) {
    const free = await setting<string[]>(admin, 'ai.free_tasks', []);
    if (ALWAYS_PREMIUM.includes(task) || !free.includes(task)) return json(req, { error: 'PREMIUM_REQUIRED', message: 'This AI feature is part of Premium.' }, 403);
  }
  let provider; try { provider = getChat(Deno.env.toObject()); } catch (e) { if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status); throw e; }
  if (!provider) return json(req, { error: 'NOT_CONFIGURED', message: 'No AI provider is configured on the server.' }, 501);
  const blocked = await guard(req, admin, user.id, 'ai', 10); if (blocked) return blocked;

  const input = String(body.message ?? body.text ?? '').slice(0, MAX_INPUT);
  const { data: settings } = await db.from('user_settings').select('ui_language,ai_response_language').eq('user_id', user.id).maybeSingle();
  const supportedLanguages = ['zh', 'tg', 'ru'];
  const requestedLanguage = typeof body.response_language === 'string' ? body.response_language : '';
  const savedLanguage = settings?.ai_response_language;
  const uiLanguage = settings?.ui_language;
  const lang = supportedLanguages.includes(requestedLanguage) ? requestedLanguage
    : supportedLanguages.includes(savedLanguage) ? savedLanguage
    : supportedLanguages.includes(uiLanguage) ? uiLanguage : 'tg';
  const extra = String(await setting<string>(admin, 'ai.system_prompt_extra', ''));

  async function context(q: string) {
    const words = [...new Set(q.split(/[\\s,.;:!?，。！？]+/).filter((w) => w.length >= 2))].slice(0, 4);
    const parts: string[] = []; const sources: string[] = [];
    for (const w of words) {
      const safe = w.replace(/[%,()*]/g, ''); if (!safe) continue;
      const { data: v } = await db.from('vocabulary_items').select('id,hanzi,pinyin,translations').or(`hanzi.ilike.*${safe}*,pinyin.ilike.*${safe}*`).eq('status', 'published').limit(3);
      for (const r of v ?? []) { parts.push(`Vocabulary: ${r.hanzi} (${r.pinyin}) = ${JSON.stringify(r.translations)}`); sources.push('vocabulary:' + r.id); }
      const { data: g } = await db.from('grammar_points').select('id,structure,explanation_i18n').eq('status', 'published').ilike('structure', `*${safe}*`).limit(2);
      for (const r of g ?? []) { parts.push(`Grammar: ${r.structure} — ${JSON.stringify(r.explanation_i18n)}`); sources.push('grammar:' + r.id); }
    }
    return { text: parts.join('\\n').slice(0, 3000), sources };
  }

  try {
    if (task === 'chat') {
      if (!input.trim()) return json(req, { error: 'EMPTY' }, 400);
      let convId: string | undefined = body.conversation_id;
      if (convId) { const { data: c } = await db.from('ai_conversations').select('id').eq('id', convId).maybeSingle(); if (!c) return json(req, { error: 'NOT_FOUND' }, 404); }
      const limit = Number(await setting(admin, 'ai.limit.premium', 50));
      const used = await admin.rpc('consume_ai_message', { p_user: user.id, p_limit: limit });
      if (used.error) return json(req, { error: used.error.message === 'PREMIUM_REQUIRED' ? 'PREMIUM_REQUIRED' : 'QUOTA_ERROR' }, used.error.message === 'PREMIUM_REQUIRED' ? 403 : 503);
      if (used.data === null) return json(req, { error: 'LIMIT_REACHED', limit, message: 'Daily message limit reached.' }, 429);
      if (!convId) { const { data: c, error } = await admin.from('ai_conversations').insert({ user_id: user.id, title: input.slice(0, 60) }).select('id').single(); if (error) throw error; convId = c.id; }
      const { data: hist } = await admin.from('ai_messages').select('role,content').eq('conversation_id', convId).order('id', { ascending: false }).limit(10);
      const ctx = await context(input);
      const reply = await provider.chat([{ role: 'system', content: teacherSystem(lang, ctx.text, extra) }, ...(hist ?? []).reverse() as any, { role: 'user', content: input }], { maxTokens: 700 });
      await admin.from('ai_messages').insert([{ conversation_id: convId, role: 'user', content: input }, { conversation_id: convId, role: 'assistant', content: reply, sources: ctx.sources }]);
      await admin.from('ai_conversations').update({ updated_at: new Date().toISOString() }).eq('id', convId);
      return json(req, { conversation_id: convId, reply, sources: ctx.sources, used: used.data, limit, provider: provider.id, model: provider.model });
    }

    if (task === 'writing') {
      if (!input.trim()) return json(req, { error: 'EMPTY' }, 400);
      const limit = Number(await setting(admin, 'ai.limit.writing_per_day', 20));
      const used = await admin.rpc('consume_feature', { p_user: user.id, p_feature: 'writing', p_limit: limit });
      if (used.error) return json(req, { error: used.error.message === 'PREMIUM_REQUIRED' ? 'PREMIUM_REQUIRED' : 'QUOTA_ERROR' }, used.error.message === 'PREMIUM_REQUIRED' ? 403 : 503);
      if (used.data === null || used.data === undefined) return json(req, { error: 'LIMIT_REACHED', limit, message: 'Daily writing-evaluation limit reached.' }, 429);
      const out = await provider.chat([{ role: 'system', content: writingRubricSystem(lang, String(body.prompt ?? '').slice(0, 500)) }, { role: 'user', content: input }], { maxTokens: 800, temperature: 0.1 });
      const raw = extractJson(out) as Record<string, unknown> | null; const { rubric, comments } = parseRubric(raw);
      const result = { rubric, comments, corrected: typeof raw?.corrected === 'string' ? raw.corrected : null, summary: typeof raw?.summary === 'string' ? raw.summary : null, evaluated_by: 'ai', provider: provider.id, model: provider.model };
      if (body.submission_id) {
        const own = await db.from('writing_submissions').select('id').eq('id', body.submission_id).maybeSingle();
        if (own.data) {
          const { error: storeError } = await admin.rpc('store_submission_result', { p_kind: 'writing', p_id: body.submission_id, p_user: user.id, p_result: result });
          if (storeError) return json(req, { error: 'RESULT_STORE_FAILED' }, 503);
        }
      }
      return json(req, { feedback: result });
    }

    if (task === 'grade_attempt') {
      const { data: att } = await db.from('exam_attempts').select('id,exam_type,status,provisional').eq('id', body.attempt_id ?? '').maybeSingle();
      if (!att) return json(req, { error: 'NOT_FOUND' }, 404);
      if (att.status !== 'grading' && !(att.status === 'graded' && att.provisional)) return json(req, { error: 'ATTEMPT_NOT_GRADEABLE' }, 409);
      const { data: ans } = await admin.from('exam_answers').select('question_id,answer,ai_rubric').eq('attempt_id', att.id).eq('needs_review', true).is('score', null);
      const results: Record<string, string>[] = [];
      for (const a of ans ?? []) {
        if (a.ai_rubric || typeof a.answer !== 'string') continue;
        const { data: q } = await admin.from('questions').select('type,prompt').eq('id', a.question_id).maybeSingle();
        if (q?.type !== 'free_writing') continue;
        const limit = Number(await setting(admin, 'ai.limit.writing_per_day', 20));
        const used = await admin.rpc('consume_feature', { p_user: user.id, p_feature: 'writing', p_limit: limit });
        if (used.error) {
          if (used.error.message === 'PREMIUM_REQUIRED') return json(req, { error: 'PREMIUM_REQUIRED' }, 403);
          return json(req, { error: 'QUOTA_ERROR' }, 503);
        }
        if (used.data === null || used.data === undefined) { results.push({ question_id: a.question_id, status: 'limit_reached' }); break; }
        const out = await provider.chat([{ role: 'system', content: writingRubricSystem(lang, q.prompt?.hanzi ?? '') }, { role: 'user', content: a.answer.slice(0, 1500) }], { maxTokens: 800, temperature: 0.1 });
        const raw = extractJson(out) as Record<string, any> | null; const { rubric, comments } = parseRubric(raw);
        const mode = await admin.rpc('ai_set_rubric', { p_attempt: att.id, p_question: a.question_id, p_rubric: rubric, p_feedback: `${raw?.summary ?? ''} ${JSON.stringify(comments)}`.trim() });
        results.push({ question_id: a.question_id, status: mode.error ? 'error' : String(mode.data) });
      }
      return json(req, { results, note: 'AI scores are suggestions unless the administrator enabled AI grading for non-final exams.' });
    }

    if (task === 'revision') {
      const { data: att } = await db.from('exam_attempts').select('weak_topics,score_by_skill,passed').eq('id', body.attempt_id ?? '').maybeSingle();
      if (!att) return json(req, { error: 'NOT_FOUND' }, 404);
      const out = await provider.chat([{ role: 'system', content: `You are a study coach. In ${lang}, give 3-5 concrete revision steps based ONLY on this data about the student's weak topics. Do not invent topics.` }, { role: 'user', content: JSON.stringify(att) }], { maxTokens: 400 });
      return json(req, { advice: out, source: 'ai', based_on: 'weak_topics detected from wrong answers' });
    }

    if (task === 'explain') {
      const ctx = await context(input);
      const out = await provider.chat([{ role: 'system', content: teacherSystem(lang, ctx.text, extra) + '\\nExplain the Chinese text word by word, briefly.' }, { role: 'user', content: input }], { maxTokens: 600 });
      return json(req, { explanation: out });
    }

    if (task === 'recommend' || task === 'plan') {
      const { data: lp } = await db.from('learning_profiles').select('skill_scores,weaknesses,estimated_level').eq('user_id', user.id).maybeSingle();
      const { data: us } = await db.from('user_stats').select('xp_total,streak_current').eq('user_id', user.id).maybeSingle();
      const out = await provider.chat([{ role: 'system', content: `You are a study coach for a Chinese learner. Give 3-5 short, concrete recommendations in ${lang} based only on the data given.` }, { role: 'user', content: JSON.stringify({ lp, us }) }], { maxTokens: 400 });
      return json(req, { recommendations: out });
    }

    if (task === 'goals') {
      const { data: goal } = await db.from('goals').select('id,title,description,deadline').eq('id', body.goal_id ?? '').maybeSingle();
      if (!goal) return json(req, { error: 'NOT_FOUND' }, 404);
      const out = await provider.chat([{ role: 'system', content: 'Break the learning goal into 3-8 concrete tasks. Reply ONLY with JSON {"tasks":[{"title":string,"due_on":"YYYY-MM-DD"|null}]}. Today is ' + new Date().toISOString().slice(0, 10) + '.' }, { role: 'user', content: JSON.stringify(goal) }], { maxTokens: 500 });
      const parsed = extractJson(out) as { tasks?: { title: string; due_on: string | null }[] } | null;
      const tasks = (parsed?.tasks ?? []).slice(0, 8).filter((t) => typeof t.title === 'string' && t.title.trim());
      if (!tasks.length) return json(req, { error: 'BAD_RESPONSE', message: 'The model did not return usable tasks.' }, 502);
      const { error: insertError } = await admin.from('goal_tasks').insert(tasks.map((t) => ({ goal_id: goal.id, title: t.title.slice(0, 200), due_on: /^\\d{4}-\\d{2}-\\d{2}$/.test(String(t.due_on)) ? t.due_on : null, generated_by: 'ai' })));
      if (insertError) throw insertError;
      return json(req, { created: tasks.length });
    }
    return json(req, { error: 'UNKNOWN_TASK' }, 400);
  } catch (e) {
    if (e instanceof AIError) return json(req, { error: e.code, message: e.message }, e.status);
    console.error('ai error', (e as Error).message);
    return json(req, { error: 'INTERNAL' }, 500);
  }
});
