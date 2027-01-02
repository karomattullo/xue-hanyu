// In-memory stand-in for Supabase used ONLY by UI tests. It emulates the parts of Auth, PostgREST, Storage and RPC the UI needs.
// It is NOT a substitute for testing real RLS/SQL (see KNOWN_ISSUES in README).
import http from 'node:http';
import crypto from 'node:crypto';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const I = (en, ru, zh = en) => ({ en, ru: ru ?? en, zh });

export async function makePdf(pages = 5) {
  const doc = await PDFDocument.create(); const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let i = 1; i <= pages; i++) { const p = doc.addPage([960, 540]); p.drawRectangle({ x: 0, y: 0, width: 960, height: 540, color: rgb(0.92, 0.95, 0.98) }); p.drawText(`Slide ${i}`, { x: 60, y: 260, size: 72, font, color: rgb(0.07, 0.23, 0.45) }); }
  return Buffer.from(await doc.save());
}

export async function createMock(port = 54399) {
  const pdf = await makePdf(5);
  const db = {};
  const T = (n) => (db[n] ??= []);
  const levels = [1, 2, 3, 4, 5, 6].map((n) => ({ id: `lv${n}`, level: n, name_i18n: I('HSK ' + n), cumulative_word_count: [0,300,500,1000,2000,3599,5399][n], pass_percent: 70, stage_id: null, final_exam_enabled: true }));
  db.hsk_levels = levels;
  const users = []; const sessions = new Map();
  function addUser(email, password, name, role = 'student') {
    const id = uid(); users.push({ id, email, password });
    T('profiles').push({ id, display_name: name, avatar_path: null, bio: null, country: null, created_at: now() });
    T('user_settings').push({ user_id: id, ui_language: 'ru', show_pinyin: true, daily_goal_minutes: null, notify_study: true, notify_goals: true, notify_vocab: true, notify_unfinished: true, preferred_study_time: null, privacy_leaderboard: false, privacy_profile_visible: false, privacy_show_badges: true, privacy_find_me: false });
    T('user_stats').push({ user_id: id, xp_total: 0, student_level: 1, streak_current: 0, streak_longest: 0, last_study_day: null });
    T('user_roles').push({ user_id: id, role });
    T('student_level_state').push({ user_id: id, current_level_id: 'lv1' });
    return id;
  }
  const adminId = addUser('admin@test.dev', 'AdminPass-12345', 'Admin Test', 'super_admin');
  const premId = addUser('premium@test.dev', 'PremiumPass-12345', 'Premium Student');
  addUser('free@test.dev', 'FreePass-123456', 'Free Student');
  const expId = addUser('expired@test.dev', 'ExpiredPass-12345', 'Expired Student');
  const state = { aiConfigured: false, adminCalls: [], fnCalls: [] };
  T('subscriptions').push({ id: uid(), user_id: premId, plan_id: 'plan1', status: 'active', starts_at: now(), ends_at: new Date(Date.now() + 20 * 864e5).toISOString() });
  T('subscriptions').push({ id: uid(), user_id: expId, plan_id: 'plan1', status: 'active', starts_at: new Date(Date.now() - 40 * 864e5).toISOString(), ends_at: new Date(Date.now() - 10 * 864e5).toISOString() });
  db.plans = [{ id: 'plan1', code: 'premium_30d', name_i18n: I('Premium'), price_amount: 49, currency: 'TJS', duration_days: 30, is_active: true }];
  db.app_settings = [{ key: 'premium.whatsapp_url', value: 'https://wa.me/992757543300', is_confirmed: true }, { key: 'premium.alif_number', value: '757543300' }, { key: 'xp.video_unlock_cost', value: 500 }, { key: 'xp.video_unlock_hours', value: 24 }];
  db.courses = [{ id: 'c1', level_id: 'lv1', title_i18n: I('Demo Course', undefined, '示范课程'), description_i18n: I('A demo course', undefined, '示范课程'), status: 'published', access_level: 'free', sort_order: 1, is_demo: true }];
  db.units = [{ id: 'u1', course_id: 'c1', title_i18n: I('Unit 1', undefined, '第一单元'), status: 'published', sort_order: 1 }];
  db.lessons = [
    { id: 'l1', unit_id: 'u1', title_i18n: I('Free lesson', undefined, '免费课程'), summary_i18n: I('Greetings', undefined, '问候'), status: 'published', access_level: 'free', sort_order: 1, is_demo: true },
    { id: 'l2', unit_id: 'u1', title_i18n: I('Premium lesson'), summary_i18n: I('Extra'), status: 'published', access_level: 'premium', sort_order: 2, is_demo: true }];
  db.vocabulary_items = [{ id: 'v1', level_id: 'lv1', lesson_id: 'l1', hanzi: '你好', pinyin: 'nǐ hǎo', translations: { en: 'hello' }, examples: [], status: 'published', is_demo: true }];
  db.presentations = [
    { id: 'p1', lesson_id: 'l1', title_i18n: I('Free slides', undefined, '免费课件'), description_i18n: I('Intro deck', undefined, '课程介绍'), sort_order: 1, access_level: 'free', allow_download: false, status: 'published', page_count: 5, is_demo: true },
    { id: 'p2', lesson_id: 'l1', title_i18n: I('Premium slides'), description_i18n: I('Locked deck'), sort_order: 2, access_level: 'premium', allow_download: false, status: 'published', page_count: 5, is_demo: true }];
  db.presentation_files = [
    { id: 'f1', presentation_id: 'p1', kind: 'original_pdf', storage_path: 'p1/a.pdf', conversion: 'not_needed', is_current: true, size_bytes: pdf.length, page_count: 5 },
    { id: 'f2', presentation_id: 'p2', kind: 'original_pdf', storage_path: 'p2/b.pdf', conversion: 'not_needed', is_current: true, size_bytes: pdf.length, page_count: 5 }];
  db.video_lessons = [
    { id: 'vd1', title_i18n: I('First video'), description_i18n: I('First video'), level_id: 'lv1', category: 'intro', status: 'published', access_level: 'premium', sort_order: 1, is_demo: true },
    { id: 'vd2', title_i18n: I('Premium video'), description_i18n: I('Second video'), level_id: 'lv1', category: 'intro', status: 'published', access_level: 'premium', sort_order: 3, is_demo: true }];
  db.video_assets = [{ video_id: 'vd1', storage_path: 'files/free.mp4', external_url: null }, { video_id: 'vd2', storage_path: 'files/premium.mp4', external_url: null }];
  db.exercises = [
    { id: 'ex-w', lesson_id: 'l1', skill: 'writing', level_id: 'lv1', title_i18n: I('Writing practice'), status: 'published', access_level: 'free', is_demo: true },
    { id: 'ex-l', lesson_id: 'l1', skill: 'listening', level_id: 'lv1', title_i18n: I('Listening practice'), status: 'published', access_level: 'free', is_demo: true },
    { id: 'ex-s', lesson_id: 'l1', skill: 'speaking', level_id: 'lv1', title_i18n: I('Speaking practice'), status: 'published', access_level: 'premium', is_demo: true },
    { id: 'ex-daily', lesson_id: 'l1', skill: 'reading', level_id: 'lv1', title_i18n: I('Daily challenge'), instructions_i18n: I('Complete this short daily exercise.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-premium', lesson_id: 'l2', skill: 'reading', level_id: 'lv1', title_i18n: I('Premium daily challenge'), instructions_i18n: I('Complete this premium daily exercise.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h1-free', lesson_id: null, skill: 'reading', level_id: 'lv1', title_i18n: I('HSK 1 free daily challenge'), instructions_i18n: I('Free practice for HSK 1.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h1-premium', lesson_id: null, skill: 'reading', level_id: 'lv1', title_i18n: I('HSK 1 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 1.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h2-free', lesson_id: null, skill: 'reading', level_id: 'lv2', title_i18n: I('HSK 2 free daily challenge'), instructions_i18n: I('Free practice for HSK 2.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h2-premium', lesson_id: null, skill: 'reading', level_id: 'lv2', title_i18n: I('HSK 2 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 2.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h3-free', lesson_id: null, skill: 'reading', level_id: 'lv3', title_i18n: I('HSK 3 free daily challenge'), instructions_i18n: I('Free practice for HSK 3.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h3-premium', lesson_id: null, skill: 'reading', level_id: 'lv3', title_i18n: I('HSK 3 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 3.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h4-free', lesson_id: null, skill: 'reading', level_id: 'lv4', title_i18n: I('HSK 4 free daily challenge'), instructions_i18n: I('Free practice for HSK 4.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h4-premium', lesson_id: null, skill: 'reading', level_id: 'lv4', title_i18n: I('HSK 4 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 4.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h5-free', lesson_id: null, skill: 'reading', level_id: 'lv5', title_i18n: I('HSK 5 free daily challenge'), instructions_i18n: I('Free practice for HSK 5.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h5-premium', lesson_id: null, skill: 'reading', level_id: 'lv5', title_i18n: I('HSK 5 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 5.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h6-free', lesson_id: null, skill: 'reading', level_id: 'lv6', title_i18n: I('HSK 6 free daily challenge'), instructions_i18n: I('Free practice for HSK 6.'), status: 'published', access_level: 'free', pro_only: false, activity_type: 'practice', is_demo: true },
    { id: 'ex-daily-h6-premium', lesson_id: null, skill: 'reading', level_id: 'lv6', title_i18n: I('HSK 6 premium daily challenge'), instructions_i18n: I('Premium practice for HSK 6.'), status: 'published', access_level: 'premium', pro_only: false, activity_type: 'practice', is_demo: true }];
  db.exam_answers = [{ attempt_id: 'att-g', question_id: 'q-w', answer: '我喜欢学习中文。', needs_review: true, score: null, max_score: 4, ai_rubric: { grammar: 4, vocabulary: 3, structure: 4, relevance: 5 }, ai_feedback: 'Good sentence.' }];
  db.questions = [
    { id: 'q-w', exercise_id: 'ex-w', skill: 'writing', type: 'free_writing', prompt: { hanzi: '请写一句话。' }, status: 'published' },
    { id: 'q-s', exercise_id: 'ex-s', skill: 'speaking', type: 'audio_response', prompt: { hanzi: '请介绍一下自己。', pinyin: 'Qǐng jièshào yíxià zìjǐ.' }, status: 'published' },
  ];
  db.community_groups = [{ id: 'g0', name_i18n: I('General'), hsk_level: null, sort_order: 0 }];
  const files = new Map([['presentations/p1/a.pdf', pdf], ['presentations/p2/b.pdf', pdf], ['videos/files/free.mp4', Buffer.from('free')], ['videos/files/premium.mp4', Buffer.from('premium')]]);

  const OWN = ['user_settings', 'favorites', 'search_history', 'vocab_lists', 'goals', 'calendar_events', 'video_progress', 'presentation_views', 'writing_submissions', 'speaking_submissions', 'user_stats', 'student_level_state', 'student_progress', 'review_schedule', 'payments', 'subscriptions', 'xp_transactions', 'notifications', 'exam_attempts', 'learning_paths', 'user_roles', 'exercise_results', 'mistake_history', 'user_badges', 'certificates', 'learning_profiles'];
  const CATALOG = ['courses', 'units', 'lessons', 'video_lessons', 'culture_articles', 'presentations', 'exam_blueprints', 'vocabulary_items', 'grammar_points', 'exercises'];
  const ADMIN_WRITE = [...CATALOG, 'presentation_files', 'plans', 'app_settings', 'hsk_levels'];
  const premium = (u) => u && (T('user_roles').find((r) => r.user_id === u.id)?.role === 'super_admin' || T('subscriptions').some((s) => s.user_id === u.id && s.status === 'active' && new Date(s.ends_at) > new Date()));
  const isAdmin = (u) => u && T('user_roles').find((r) => r.user_id === u.id)?.role === 'super_admin';
  const lessonOk = (l, u) => { const x = db.lessons.find((y) => y.id === l); return !l || (x && x.status === 'published' && (x.access_level === 'free' || premium(u))); };
  const visible = (table, u) => (row) => {
    if (isAdmin(u)) return true;
    if (OWN.includes(table)) return u && (row.user_id === u.id || row.id === u.id);
    if (table === 'profiles') return u && row.id === u.id;
    if (table === 'exercises' && ['writing', 'speaking'].includes(row.skill)) return row.status === 'published' && premium(u);
    if (['vocabulary_items', 'grammar_points', 'exercises'].includes(table)) return row.status === 'published' && lessonOk(row.lesson_id, u);
    if (CATALOG.includes(table)) return row.status === 'published';
    if (table === 'video_assets') { const v = db.video_lessons.find((x) => x.id === row.video_id); return v && v.status === 'published' && (v.access_level === 'free' || premium(u)); }
    if (table === 'presentation_files') { const p = db.presentations.find((x) => x.id === row.presentation_id); return p && p.status === 'published' && (p.access_level === 'free' || premium(u)); }
    return true;
  };

  function filterRows(rows, params) {
    let out = rows;
    for (const [k, v] of params) {
      if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(k)) continue;
      if (k === 'or') { const conds = v.replace(/^\(|\)$/g, '').split(','); out = out.filter((r) => conds.some((c) => test(r, ...parseCond(c)))); continue; }
      const m = v.match(/^(\w+)\.(.*)$/); if (!m) continue; out = out.filter((r) => test(r, k, m[1], m[2]));
    }
    return out;
  }
  const parseCond = (c) => { const [col, op, ...rest] = c.split('.'); return [col, op, rest.join('.')]; };
  function test(r, col, op, val) {
    const x = col.includes('->>') ? (r[col.split('->>')[0]] ?? {})[col.split('->>')[1]] : r[col];
    switch (op) {
      case 'eq': return String(x) === val; case 'neq': return String(x) !== val; case 'gt': return x > val; case 'gte': return x >= val; case 'lt': return x < val; case 'lte': return x <= val;
      case 'is': return val === 'null' ? x == null : String(x) === val;
      case 'in': return val.replace(/^\(|\)$/g, '').split(',').includes(String(x));
      case 'ilike': return String(x ?? '').toLowerCase().includes(val.replaceAll('*', '').toLowerCase());
      default: return true;
    }
  }

  const rpc = {
    request_premium: (u) => { const code = 'HY-' + uid().slice(0, 6).toUpperCase(); T('payments').push({ id: uid(), user_id: u.id, plan_id: 'plan1', request_code: code, amount: 49, currency: 'TJS', status: 'pending', created_at: now() }); return { request_code: code, amount: 49, currency: 'TJS' }; },
    complete_lesson: (u, a) => { const l = db.lessons.find((x) => x.id === a.p_lesson); if (!l || (l.access_level === 'premium' && !premium(u))) throw new Error('LESSON_NOT_AVAILABLE'); if (!T('student_progress').some((p) => p.user_id === u.id && p.lesson_id === l.id)) T('student_progress').push({ user_id: u.id, lesson_id: l.id, status: 'completed', completed_at: now() }); return null; },
    start_exam_attempt: (u, a) => { if (a.p_type === 'final') { const done = T('student_progress').filter((p) => p.user_id === u.id).length; if (done < 1) throw new Error('LESSONS_INCOMPLETE'); throw new Error('NO_BLUEPRINT'); } throw new Error('NO_BLUEPRINT'); },
    admin_stats: (u) => { if (!isAdmin(u)) throw new Error('FORBIDDEN'); return { students: users.length, active_premium: 1, pending_payments: T('payments').filter((p) => p.status === 'pending').length, lessons_published: 2, attempts_last_7d: 0, ai_messages_today: 0, open_reports: 0, ungraded_answers: 0, demo_rows: 4 }; },
    admin_list_students: (u) => { if (!isAdmin(u)) throw new Error('FORBIDDEN'); return T('profiles').map((p) => ({ ...p, email: users.find((x) => x.id === p.id)?.email, hsk_level: 1, xp: 0, premium_until: null })); },
    admin_activate_subscription: (u, a) => { if (!isAdmin(u)) throw new Error('FORBIDDEN'); const p = T('payments').find((x) => x.id === a.p_payment); p.status = 'verified'; T('subscriptions').push({ id: uid(), user_id: p.user_id, plan_id: 'plan1', status: 'active', starts_at: now(), ends_at: new Date(Date.now() + 30 * 864e5).toISOString() }); return null; },
    can_open_lesson: (u, a) => { const l = db.lessons.find((x) => x.id === a.p_lesson); return !!l && l.status === 'published'; },
    get_exam_questions: (u, a) => {
      const attempt = T('exam_attempts').find((x) => x.id === a.p_attempt && x.user_id === u.id);
      if (!attempt) throw new Error('ATTEMPT_NOT_FOUND');
      return { attempt: { id: attempt.id, exam_type: attempt.exam_type, status: attempt.status, expires_at: attempt.expires_at, level_id: attempt.level_id },
        questions: T('exam_attempt_questions').filter((x) => x.attempt_id === attempt.id).map((x) => {
          const q = db.questions.find((z) => z.id === x.question_id);
          const answer = T('exam_answers').find((z) => z.attempt_id === attempt.id && z.question_id === x.question_id)?.answer ?? null;
          return { ...q, position: x.position, section: x.section, answer };
        }) };
    },
    save_exam_answer: (u, a) => {
      const attempt = T('exam_attempts').find((x) => x.id === a.p_attempt && x.user_id === u.id);
      if (!attempt || attempt.status !== 'in_progress') throw new Error('ATTEMPT_NOT_ACTIVE');
      if (!T('exam_attempt_questions').some((x) => x.attempt_id === attempt.id && x.question_id === a.p_question)) throw new Error('QUESTION_NOT_IN_ATTEMPT');
      const existing = T('exam_answers').find((x) => x.attempt_id === attempt.id && x.question_id === a.p_question);
      if (existing) existing.answer = a.p_answer;
      else T('exam_answers').push({ attempt_id: attempt.id, question_id: a.p_question, answer: a.p_answer });
      return null;
    },
    my_entitlements: (u) => ({ premium: !!premium(u), is_admin: !!isAdmin(u), premium_until: null }),
    get_attempt_review: (u, a) => { if (a.p_attempt !== 'att-prov') throw new Error('ATTEMPT_NOT_FOUND'); return { attempt: { id: 'att-prov', exam_type: 'placement', status: 'graded', provisional: false, pending_manual: 0, score_percent: 78, passed: null, estimated_level: 3, score_by_skill: { listening: 80, reading: 75, vocab_grammar: 79 }, weak_topics: [{ lesson_id: 'l1', topic: 'Greetings', section: 'reading', wrong: 3 }] }, items: [{ question: { id: 'q1', prompt: { hanzi: '你好' } }, section: 'reading', answer: 'a', is_correct: false, score: 0, max_score: 1, correct: { answer: 'b' } }] }; },
    admin_grade_answer: (u, a) => { if (!isAdmin(u)) throw new Error('FORBIDDEN'); state.adminCalls.push(a); const r = db.exam_answers.find((x) => x.question_id === a.p_question); if (r) { r.score = 3; r.needs_review = false; } return null; },
    submit_exercise: () => ({ score_percent: 100, results: [] }), get_leaderboard: () => [], generate_learning_path: () => null, get_public_learners: () => [], verify_certificate: (u, a) => (a.p_code === 'HYA-TEST12345678' ? [{ valid: true, level: 1, issued_at: now(), student_name: null, revoked: false }] : []),
  };

  const send = (res, status, body, extra = {}) => { res.writeHead(status, { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': 'content-range', 'content-type': 'application/json', ...extra }); res.end(body === undefined ? '' : typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
  // Keep mock sessions valid across browser-clock boundary tests; the mock server uses real time while Playwright may advance the browser clock.
  const session = (u) => { const t = 'tok-' + u.id; sessions.set(t, u); const sessionLifetime = 7 * 24 * 60 * 60; return { access_token: t, refresh_token: 'ref-' + u.id, expires_in: sessionLifetime, expires_at: Math.floor(Date.now() / 1000) + sessionLifetime, user: { id: u.id, email: u.email } }; };
  const calls = { rpc: [], requests: [] };

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') return send(res, 204);
    const url = new URL(req.url, 'http://x'); const chunks = []; for await (const c of req) chunks.push(c); const raw = Buffer.concat(chunks);
    const json = () => { try { return JSON.parse(raw.toString() || 'null'); } catch { return null; } };
    const tok = (req.headers.authorization ?? '').replace('Bearer ', ''); const user = sessions.get(tok) ?? null;
    calls.requests.push(`${req.method} ${url.pathname}`);
    const p = url.pathname;
    if (p === '/auth/v1/signup') { const b = json(); if (users.some((x) => x.email === b.email)) return send(res, 422, { code: 422, msg: 'User already registered' }); const id = addUser(b.email, b.password, b.data?.display_name ?? 'Student'); return send(res, 200, session(users.find((x) => x.id === id))); }
    if (p === '/auth/v1/token') { const b = json(); if (url.searchParams.get('grant_type') === 'refresh_token') { const u = users.find((x) => 'ref-' + x.id === b.refresh_token); return u ? send(res, 200, session(u)) : send(res, 400, { msg: 'bad refresh' }); } const u = users.find((x) => x.email === b.email && x.password === b.password); return u ? send(res, 200, session(u)) : send(res, 400, { error_description: 'Invalid login credentials' }); }
    if (p === '/auth/v1/user') return user ? send(res, 200, { id: user.id, email: user.email }) : send(res, 401, { msg: 'no' });
    if (p === '/auth/v1/logout') return send(res, 204);
    if (p === '/functions/v1/capabilities') return send(res, 200, { ai: state.aiConfigured, chat: state.aiConfigured, stt: state.aiConfigured, tts: false, speech: state.aiConfigured, converter: false, push: false, providers: { chat: { configured: state.aiConfigured, provider: state.aiConfigured ? 'mock' : null, model: state.aiConfigured ? 'mock-model' : null, error: null }, stt: { configured: state.aiConfigured, provider: null, model: null, error: null }, tts: { configured: false, provider: null, model: null, error: null } } });
    if (['ai', 'speech-analyze', 'tts'].includes(p.split('/')[3])) { state.fnCalls.push(p.split('/')[3] + ':' + (user ? 'user' : 'anon')); if (!user) return send(res, 401, { error: 'UNAUTHENTICATED' }); if (!premium(user)) return send(res, 403, { error: 'PREMIUM_REQUIRED' }); if (!state.aiConfigured) return send(res, 501, { error: 'NOT_CONFIGURED', message: 'No AI provider is configured on the server.' }); const b = json() ?? {}; if (b.task === 'writing') return send(res, 200, { feedback: { rubric: { grammar: 4, vocabulary: 3, structure: 4, relevance: 5 }, comments: {}, corrected: null, summary: 'MOCK-WRITING', provider: 'mock', model: 'mock-model' } }); return send(res, 200, { conversation_id: 'c1', reply: 'MOCK-AI-REPLY', used: 1, limit: 50 }); }
    if (p.startsWith('/functions/v1/')) return send(res, 404, { error: 'NOT_FOUND' });
    if (p.startsWith('/rest/v1/rpc/')) {
      const fn = p.split('/').pop(); calls.rpc.push(fn);
      if (!rpc[fn]) return send(res, 404, { message: 'function not found', code: 'PGRST202' });
      if (!user && fn !== 'verify_certificate') return send(res, 401, { message: 'JWT required', code: '401' });
      try { return send(res, 200, rpc[fn](user, json() ?? {})); } catch (e) { return send(res, 400, { code: 'P0001', message: e.message }); }
    }
    if (p.startsWith('/rest/v1/')) {
      const table = p.split('/')[3]; const rows = T(table); const vis = visible(table, user);
      if (req.method === 'GET' || req.method === 'HEAD') {
        let out = filterRows(rows.filter(vis), url.searchParams);
        const ord = url.searchParams.get('order'); if (ord) { const [c, d] = ord.split('.'); out = [...out].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (d === 'desc' ? -1 : 1)); }
        const total = out.length; const off = Number(url.searchParams.get('offset') ?? 0); const lim = url.searchParams.get('limit'); out = out.slice(off, lim ? off + Number(lim) : undefined);
        const extra = { 'content-range': `0-${Math.max(total - 1, 0)}/${total}` };
        if (req.headers.accept?.includes('vnd.pgrst.object')) return out.length === 1 ? send(res, 200, out[0], extra) : send(res, 406, { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' });
        return send(res, 200, req.method === 'HEAD' ? '' : out, extra);
      }
      const canWrite = (row) => isAdmin(user) || (OWN.includes(table) && !['user_stats', 'student_level_state', 'student_progress', 'payments', 'subscriptions', 'xp_transactions', 'user_roles', 'exam_attempts', 'learning_paths', 'exercise_results', 'mistake_history', 'user_badges', 'certificates', 'learning_profiles'].includes(table) && user && (!row || row.user_id === user.id)) || (table === 'profiles' && user && req.method === 'PATCH');
      if (!user) return send(res, 401, { message: 'JWT required' });
      const rep = (req.headers.prefer ?? '').includes('return=representation');
      if (req.method === 'POST') {
        const b = json(); const list = (Array.isArray(b) ? b : [b]); const made = [];
        for (const r of list) { if (!canWrite(r)) return send(res, 403, { code: '42501', message: 'new row violates row-level security policy for table "' + table + '"' }); const conflict = (url.searchParams.get('on_conflict') ?? '').split(',').filter(Boolean);
          if ((req.headers.prefer ?? '').includes('merge-duplicates') && conflict.length) { const ex = rows.find((x) => conflict.every((c) => x[c] === r[c])); if (ex) { Object.assign(ex, r); made.push(ex); continue; } }
          const row = { id: r.id ?? uid(), created_at: now(), ...r }; if (table === 'presentations' && !row.access_level) row.access_level = 'free'; if (table === 'courses' && !row.access_level) row.access_level = 'free'; rows.push(row); made.push(row); }
        return send(res, 201, rep ? made : '');
      }
      const matched = filterRows(rows.filter(vis), url.searchParams);
      if (req.method === 'PATCH') { const b = json(); if (!matched.every(canWrite)) return send(res, 403, { code: '42501', message: 'RLS' }); matched.forEach((r) => Object.assign(r, b)); return send(res, rep ? 200 : 204, rep ? matched : ''); }
      if (req.method === 'DELETE') { if (!matched.every(canWrite)) return send(res, 403, { code: '42501', message: 'RLS' }); db[table] = rows.filter((r) => !matched.includes(r)); return send(res, 204); }
    }
    if (p.startsWith('/storage/v1/object/sign/')) {
      const [, , , , , bucket, ...rest] = p.split('/'); const path = rest.join('/');
      if (req.method === 'POST') {
        const f = db.presentation_files.find((x) => x.storage_path === path); const va = db.video_assets.find((x) => x.storage_path === path);
        const allowed = (bucket === 'presentations' ? (isAdmin(user) || (f && visible('presentation_files', user)(f))) : bucket === 'videos' ? (isAdmin(user) || (va && visible('video_assets', user)(va))) : true);
        if (!user || !allowed || !files.has(`${bucket}/${path}`)) return send(res, 400, { error: 'not_found', message: 'Object not found' });
        return send(res, 200, { signedURL: `/object/sign/${bucket}/${path}?token=t` });
      }
      const buf = files.get(`${bucket}/${path}`); return buf ? send(res, 200, buf, { 'content-type': 'application/pdf', 'accept-ranges': 'none' }) : send(res, 404, { message: 'nf' });
    }
    if (p.startsWith('/storage/v1/object/') && req.method === 'POST') { if (!user) return send(res, 401, { message: 'no' }); const parts = p.split('/'); files.set(`${parts[4]}/${parts.slice(5).join('/')}`, raw); return send(res, 200, { Key: p }); }
    if (p.startsWith('/storage/v1/object/') && req.method === 'DELETE') return send(res, 200, []);
    send(res, 404, { message: 'mock: unknown route ' + p });
  });
  await new Promise((r) => server.listen(port, r));
  return { server, db, calls, state, pdf, url: `http://localhost:${port}`, close: () => new Promise((r) => server.close(r)) };
}
