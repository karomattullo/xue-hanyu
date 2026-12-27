import { useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { tr, useLang, useT, useTr } from '../lib/i18n';
import { useAuth, useCapabilities } from '../lib/auth';
import { Link, useParams } from '../lib/router';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Loading, LinkButton, LockBanner, NotConfigured, PageHeader, ProgressBar, Select, SpeakButton, Stat, Tabs } from '../components/ui';
import { LessonPresentations } from './presentations';
import { GrammarCard } from './language';
import type { Course, Exercise, Grammar, Lesson, Level, Unit, Vocab } from '../types';

export async function loadCurriculum(levelId?: string) {
  let cq = sb.from<Course[]>('courses').select('*').eq('status', 'published').order('sort_order');
  if (levelId) cq = cq.eq('level_id', levelId);
  const courses = await unwrap(cq);
  if (!courses.length) return { courses, units: [] as Unit[], lessons: [] as Lesson[] };
  const units = await unwrap(sb.from<Unit[]>('units').select('*').in('course_id', courses.map((c) => c.id)).eq('status', 'published').order('sort_order'));
  const lessons = units.length ? await unwrap(sb.from<Lesson[]>('lessons').select('*').in('unit_id', units.map((u) => u.id)).eq('status', 'published').order('sort_order')) : [];
  return { courses, units, lessons };
}
export const useLevels = () => useQuery(['levels'], () => unwrap(sb.from<Level[]>('hsk_levels').select('*').order('level')));
export const useCompleted = () => { const { me } = useAuth(); return useQuery(['completed', me?.profile.id], async () => new Set((await unwrap(sb.from<{ lesson_id: string }[]>('student_progress').select('lesson_id').eq('status', 'completed'))).map((r) => r.lesson_id))); };

export function Dashboard() {
  const t = useT(); const { me, isPremium } = useAuth(); const lang = useLang();
  const q = useQuery([me?.profile.id], async () => {
    const now = new Date().toISOString(); const today = new Date().toISOString().slice(0, 10);
    const due = (await sb.from('review_schedule').select('vocabulary_id', { count: 'exact', head: true }).lte('due_at', now)).count ?? 0;
    const goals = (await sb.from('goals').select('id', { count: 'exact', head: true }).eq('status', 'active')).count ?? 0;
    const profile = await unwrap(sb.from('learning_profiles').select('estimated_level').maybeSingle());
    const path = await unwrap(sb.from<{ id: string }>('learning_paths').select('id').eq('status', 'active').maybeSingle());
    const items = path ? await unwrap(sb.from<{ id: string; label: string; item_type: string; item_id: string | null; scheduled_for: string }[]>('learning_path_items').select('*').eq('path_id', path.id).lte('scheduled_for', today).order('scheduled_for').limit(5)) : [];
    return { due, goals, placed: !!profile, items };
  });
  if (!me) return null;
  return <div>
    <PageHeader title={`${t('dash.welcome')}, ${me.profile.display_name}`} sub={me.level ? `${t('common.level')}: ${tr(me.level.name_i18n, lang)}` : ''} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="XP" value={me.stats.xp_total} sub={`Level ${me.stats.student_level}`} />
      <Stat label={t('dash.streak')} value={`🔥 ${me.stats.streak_current}`} sub={`best ${me.stats.streak_longest}`} />
      <Stat label={t('dash.due')} value={q.data?.due ?? '–'} />
      <Stat label={t('nav.goals')} value={q.data?.goals ?? '–'} />
    </div>
    {q.data && !q.data.placed && <Card className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-mist"><div><b className="text-royal">{t('dash.placement')}</b><p className="text-sm text-slate-600">{t('exam.internal')}</p></div><LinkButton to="/app/exams">{t('common.start')}</LinkButton></Card>}
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2"><h2 className="mb-3 font-semibold text-royal">{t('dash.today')}</h2>
        {q.loading ? <Loading /> : q.data?.items.length ? <ul className="space-y-2">{q.data.items.map((i) => <li key={i.id} className="flex items-center justify-between rounded-xl bg-mist/60 px-3 py-2">
          <span>{i.item_type === 'review' || i.item_type === 'revision' ? '🔁' : '📘'} {i.label}</span>
          {(i.item_type === 'lesson' || i.item_type === 'revision') && i.item_id ? <Link to={`/app/courses/lesson/${i.item_id}`} className="text-sm text-royal underline">{t('common.open')}</Link> : <Link to="/app/vocabulary" className="text-sm text-royal underline">{t('common.open')}</Link>}</li>)}</ul>
          : <Empty>{t('dash.noplan')} <Link to="/app/path" className="text-royal underline">{t('nav.path')}</Link></Empty>}</Card>
      <Card><h2 className="mb-3 font-semibold text-royal">{t('nav.premium')}</h2>
        {isPremium ? <p className="text-sm text-slate-700">{t('premium.active')} {me.premiumUntil ? new Date(me.premiumUntil).toLocaleDateString() : '∞'}</p>
          : <><p className="mb-3 text-sm text-slate-700">{t('premium.price')}</p><LinkButton to="/app/premium" variant="red" size="sm">{t('common.getpremium')}</LinkButton></>}</Card>
    </div></div>;
}

export function LearningPath() {
  const t = useT(); const { me } = useAuth(); const caps = useCapabilities(); const done = useCompleted();
  const [rec, setRec] = useState(''); const [busy, setBusy] = useState(false);
  const q = useQuery([me?.profile.id], async () => {
    const path = await unwrap(sb.from<{ id: string; generated_by: string; rationale: string }>('learning_paths').select('*').eq('status', 'active').maybeSingle());
    const items = path ? await unwrap(sb.from<{ id: string; label: string; item_type: string; item_id: string | null; scheduled_for: string }[]>('learning_path_items').select('*').eq('path_id', path.id).order('scheduled_for').order('position')) : [];
    const lp = await unwrap(sb.from<{ estimated_level: number; weaknesses: string[] }>('learning_profiles').select('*').maybeSingle());
    return { path, items, lp };
  });
  async function gen() { setBusy(true); try { await unwrap(sb.rpc('generate_learning_path')); toast('Path updated'); q.reload(); } catch (e) { toast(errText(e), 'err'); } setBusy(false); }
  async function ask() {
    const { data, error } = await sb.functions.invoke<{ recommendations: string }>('ai', { task: 'recommend' });
    if (error) toast(errText(new Error(error.code ?? error.message)), 'err'); else setRec(data?.recommendations ?? '');
  }
  const grouped = new Map<string, NonNullable<typeof q.data>['items']>();
  q.data?.items.forEach((i) => grouped.set(i.scheduled_for, [...(grouped.get(i.scheduled_for) ?? []), i]));
  return <div><PageHeader title={t('nav.path')} sub={q.data?.path?.rationale} actions={<Button onClick={gen} disabled={busy}>↻ Generate path</Button>} />
    {q.data?.lp && <Card className="mb-4"><b className="text-royal">Placement recommendation:</b> HSK {q.data.lp.estimated_level}{q.data.lp.weaknesses?.length ? ` · weakest skills: ${q.data.lp.weaknesses.join(', ')}` : ''}<p className="mt-1 text-xs text-slate-500">{t('recommended.note')} {t('exam.internal')}</p></Card>}
    {q.loading ? <Loading /> : !q.data?.items.length ? <Empty>{t('dash.noplan')}</Empty> :
      [...grouped.entries()].map(([day, items]) => <div key={day} className="mb-4"><h3 className="mb-2 text-sm font-semibold text-slate-500">{new Date(day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</h3>
        <div className="space-y-2">{items.map((i) => <Card key={i.id} className="flex items-center justify-between !p-3"><span>{i.item_type === 'revision' ? '🔁' : done.data?.has(i.item_id ?? '') ? '✅' : i.item_type === 'review' ? '🔁' : '📘'} {i.label}</span>
          <LinkButton size="sm" variant="secondary" to={i.item_type === 'lesson' || i.item_type === 'revision' ? `/app/courses/lesson/${i.item_id}` : '/app/vocabulary'}>{t('common.open')}</LinkButton></Card>)}</div></div>)}
    <Card className="mt-6"><h3 className="mb-2 font-semibold text-royal">AI recommendations</h3>
      {caps.ai ? <><Button variant="secondary" size="sm" onClick={ask}>Ask AI coach</Button>{rec && <p className="mt-3 whitespace-pre-wrap text-sm">{rec}</p>}</> : <NotConfigured what="AI provider (AI_PROVIDER, AI_API_KEY, AI_MODEL)" />}</Card></div>;
}

export function Courses() {
  const t = useT(); const tr_ = useTr(); const { me, isPremium } = useAuth(); const levels = useLevels(); const done = useCompleted();
  const [sel, setSel] = useState('');
  const levelId = sel || me?.level?.id || '';
  const q = useQuery([levelId], () => loadCurriculum(levelId), !!levelId);
  const current = me?.level?.level ?? 1;
  const allLevels = levels.data ?? [];
  const selectedLevel = allLevels.find((l) => l.id === levelId);
  const levelLocked = !!selectedLevel && selectedLevel.level > current;
  return <div><PageHeader title={t('nav.courses')} sub={me?.level ? `${t('common.level')}: ${tr_(me.level.name_i18n)}` : ''}
    actions={allLevels.length ? <Select aria-label="Level" value={levelId} onChange={(e) => setSel(e.target.value)}>{allLevels.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}{l.level > current ? ' · 🔒 Locked' : l.id === me?.level?.id ? ' ★ Current' : ' · Review'}</option>)}</Select> : undefined} />
    {levelLocked ? <Card><h2 className="font-semibold text-royal">{tr_(selectedLevel!.name_i18n)} is locked</h2><p className="mt-2 text-sm text-slate-600">Complete the unlocked lessons in your current level and pass its final exam to unlock this level.</p></Card>
      : q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.courses.length ? <Empty>No published courses for this level yet. The administrator adds them in the Admin panel.</Empty> :
      q.data.courses.map((c) => {
        const units = q.data!.units.filter((u) => u.course_id === c.id);
        const ls = q.data!.lessons.filter((l) => units.some((u) => u.id === l.unit_id));
        const n = ls.filter((l) => done.data?.has(l.id)).length;
        return <Card key={c.id} className="mb-4"><div className="mb-1 flex items-start justify-between gap-2"><div><h2 className="text-lg font-semibold text-royal">{tr_(c.title_i18n)}</h2><p className="text-sm text-slate-600">{tr_(c.description_i18n)}</p></div>{c.is_demo && <DemoBadge />}</div>
          <div className="my-3 flex items-center gap-3"><ProgressBar value={ls.length ? (n * 100) / ls.length : 0} /><span className="text-xs tabular-nums text-slate-500">{n}/{ls.length}</span></div>
          {units.map((u) => <div key={u.id} className="mt-3"><h3 className="mb-1 text-sm font-semibold text-slate-500">{tr_(u.title_i18n)}</h3>
            <ul className="divide-y divide-royal/5">{q.data!.lessons.filter((l) => l.unit_id === u.id).map((l) => {
              const locked = l.access_level === 'premium' && !isPremium;
              return <li key={l.id}><Link to={`/app/courses/lesson/${l.id}`} className="flex items-center justify-between gap-2 py-2.5 hover:text-royal"><span>{done.data?.has(l.id) ? '✅' : locked ? '🔒' : '○'} {tr_(l.title_i18n)}</span>
                <span className="flex gap-1">{l.is_demo && <DemoBadge />}{locked && <Badge tone="red">Premium</Badge>}</span></Link></li>; })}</ul></div>)}</Card>; })}</div>;
}

export function LessonPage() {
  const t = useT(); const tr_ = useTr(); const lang = useLang(); const { id = '' } = useParams(); const { me, isPremium, reload } = useAuth(); const done = useCompleted();
  const [tab, setTab] = useState<'vocab' | 'grammar' | 'exercises' | 'slides'>('vocab');
  const q = useQuery([id], async () => {
    const lesson = await unwrap(sb.from<Lesson>('lessons').select('*').eq('id', id).maybeSingle());
    if (!lesson) return null;
    const [vocab, grammar, exercises] = await Promise.all([
      unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').eq('lesson_id', id).eq('status', 'published')),
      unwrap(sb.from<Grammar[]>('grammar_points').select('*').eq('lesson_id', id).eq('status', 'published')),
      unwrap(sb.from<Exercise[]>('exercises').select('*').eq('lesson_id', id).eq('status', 'published')),
    ]);
    return { lesson, vocab, grammar, exercises };
  });
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
  if (!q.data) return <Empty>This lesson is not available yet. Complete the earlier unlocked lessons first, or check that the lesson is published.</Empty>;
  const { lesson, vocab, grammar, exercises } = q.data;
  const locked = lesson.access_level === 'premium' && !isPremium;
  async function complete() { try { await unwrap(sb.rpc('complete_lesson', { p_lesson: id })); toast('Lesson completed +XP'); done.reload(); reload(); } catch (e) { toast(errText(e), 'err'); } }
  async function addReview(v: Vocab) { try { await unwrap(sb.rpc('add_to_review', { p_vocab: v.id })); toast('Added to review'); } catch (e) { toast(errText(e), 'err'); } }
  return <div>
    <PageHeader title={tr_(lesson.title_i18n)} sub={tr_(lesson.summary_i18n)} actions={<>{lesson.is_demo && <DemoBadge />}<LinkButton to="/app/courses" variant="secondary" size="sm">{t('common.back')}</LinkButton></>} />
    {locked ? <LockBanner /> : <>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'vocab', label: `${t('nav.vocabulary')} (${vocab.length})` }, { id: 'grammar', label: `${t('nav.grammar')} (${grammar.length})` }, { id: 'exercises', label: `Exercises (${exercises.length})` }, { id: 'slides', label: 'Slides' }]} />
      {tab === 'vocab' && (vocab.length ? <div className="grid gap-3 sm:grid-cols-2">{vocab.map((v) => <Card key={v.id} className="!p-4"><div className="flex items-start justify-between"><div><div className="hanzi text-3xl text-royal">{v.hanzi}</div><div className="text-sm text-royal/70">{v.pinyin}</div></div><SpeakButton text={v.hanzi} /></div>
        <p className="mt-1">{v.translations[lang] || v.translations.en || Object.values(v.translations)[0]}</p>
        {v.examples?.[0] && <p className="mt-2 rounded-lg bg-mist/60 p-2 text-sm"><span className="hanzi">{v.examples[0].hanzi}</span><br /><span className="text-slate-500">{v.examples[0].pinyin}</span></p>}
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => addReview(v)}>+ Review</Button></Card>)}</div> : <Empty />)}
      {tab === 'grammar' && (grammar.length ? <div className="space-y-3">{grammar.map((g) => <GrammarCard key={g.id} g={g} />)}</div> : <Empty />)}
      {tab === 'exercises' && (exercises.length ? <div className="space-y-2">{exercises.map((e) => <Card key={e.id} className="flex items-center justify-between !p-3"><span>{tr_(e.title_i18n)} <Badge tone="gray">{e.skill}</Badge></span><LinkButton size="sm" to={`/app/practice/${e.id}`}>{t('common.start')}</LinkButton></Card>)}</div> : <Empty />)}
      {tab === 'slides' && <LessonPresentations lessonId={id} />}
      <div className="mt-6 flex justify-end">{done.data?.has(id) ? <Badge tone="green">✓ Completed</Badge> : <Button onClick={complete} disabled={!me}>✓ Mark lesson complete</Button>}</div></>}
  </div>;
}

export function Progress() {
  const t = useT(); const tr_ = useTr(); const { me } = useAuth(); const levels = useLevels(); const done = useCompleted();
  const q = useQuery([me?.profile.id], async () => {
    const cur = await loadCurriculum();
    const mist = await unwrap(sb.from<{ skill: string; wrong_count: number }[]>('mistake_history').select('skill,wrong_count'));
    const res = await unwrap(sb.from<{ score_percent: number; created_at: string }[]>('exercise_results').select('score_percent,created_at').order('created_at', { ascending: false }).limit(10));
    return { ...cur, mist, res };
  });
  const bySkill = new Map<string, number>(); q.data?.mist.forEach((m) => bySkill.set(m.skill ?? 'other', (bySkill.get(m.skill ?? 'other') ?? 0) + m.wrong_count));
  return <div><PageHeader title={t('nav.progress')} />
    {q.loading || levels.loading ? <Loading /> : <div className="grid gap-4 lg:grid-cols-2">
      <Card><h2 className="mb-3 font-semibold text-royal">HSK</h2>{levels.data?.map((l) => {
        const courseIds = q.data!.courses.filter((c) => c.level_id === l.id).map((c) => c.id);
        const unitIds = q.data!.units.filter((u) => courseIds.includes(u.course_id)).map((u) => u.id);
        const ls = q.data!.lessons.filter((x) => unitIds.includes(x.unit_id)); const n = ls.filter((x) => done.data?.has(x.id)).length;
        return <div key={l.id} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span>{tr_(l.name_i18n)} {l.id === me?.level?.id && <Badge>current</Badge>}</span><span className="text-slate-500">{n}/{ls.length}</span></div><ProgressBar value={ls.length ? (n * 100) / ls.length : 0} /></div>; })}</Card>
      <div className="space-y-4"><Card><h2 className="mb-3 font-semibold text-royal">Mistakes by skill</h2>{bySkill.size ? [...bySkill.entries()].map(([k, v]) => <div key={k} className="flex justify-between border-b border-royal/5 py-1.5 text-sm"><span>{k}</span><b>{v}</b></div>) : <Empty />}</Card>
        <Card><h2 className="mb-3 font-semibold text-royal">Recent exercises</h2>{q.data!.res.length ? q.data!.res.map((r, i) => <div key={i} className="flex justify-between border-b border-royal/5 py-1.5 text-sm"><span>{new Date(r.created_at).toLocaleDateString()}</span><b>{r.score_percent}%</b></div>) : <Empty />}</Card></div></div>}</div>;
}

export function CompletedLevels() {
  const t = useT(); const tr_ = useTr(); const levels = useLevels(); const { me } = useAuth();
  const q = useQuery([me?.profile.id], async () => ({ done: await unwrap(sb.from<{ level_id: string; completed_at: string }[]>('level_completions').select('*').order('completed_at')), certs: await unwrap(sb.from<{ level_id: string; certificate_code: string }[]>('certificates').select('level_id,certificate_code')) }));
  return <div><PageHeader title={t('nav.completed')} sub="Previous lessons stay available for review." />
    {q.loading ? <Loading /> : !q.data?.done.length ? <Empty>No completed levels yet. Pass a level's final exam to complete it.</Empty> :
      <div className="grid gap-3 sm:grid-cols-2">{q.data.done.map((d) => { const l = levels.data?.find((x) => x.id === d.level_id); const c = q.data!.certs.find((x) => x.level_id === d.level_id);
        return <Card key={d.level_id}><div className="flex items-center justify-between"><h3 className="text-lg font-semibold text-royal">✅ {l ? tr_(l.name_i18n) : ''}</h3><span className="text-xs text-slate-500">{new Date(d.completed_at).toLocaleDateString()}</span></div>
          <div className="mt-3 flex gap-2"><LinkButton size="sm" variant="secondary" to="/app/courses">Review lessons</LinkButton>{c && <LinkButton size="sm" to={`/app/certificates/${c.certificate_code}`}>Certificate</LinkButton>}</div></Card>; })}</div>}</div>;
}
