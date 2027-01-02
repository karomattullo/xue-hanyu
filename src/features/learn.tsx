import { useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { learningText as tr, useLang, useT, useLearningText as useTr } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { Link, useParams } from '../lib/router';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Loading, LinkButton, LockBanner, PageHeader, ProgressBar, Select, SpeakButton, Stat, Tabs } from '../components/ui';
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
export const useCompleted = () => { const { me } = useAuth(); return useQuery(['completed', me?.profile.id], async () => new Set((await unwrap(sb.from<{ lesson_id: string }[]>('student_progress').select('lesson_id').eq('user_id', me!.profile.id).eq('status', 'completed'))).map((r) => r.lesson_id)), !!me?.profile.id); };

export function Dashboard() {
 const t=useT(); const {me,isPremium}=useAuth();
 const q=useQuery([me?.profile.id],async()=>{
  const now=new Date().toISOString();const today=new Date().toISOString().slice(0,10);
  const due=(await sb.from('review_schedule').select('vocabulary_id',{count:'exact',head:true}).lte('due_at',now)).count??0;
  const goals=(await sb.from('goals').select('id',{count:'exact',head:true}).eq('status','active')).count??0;
  const profile=await unwrap(sb.from('learning_profiles').select('estimated_level').eq('user_id',me!.profile.id).maybeSingle());
  const path=await unwrap(sb.from<{id:string}>('learning_paths').select('id').eq('user_id',me!.profile.id).eq('status','active').maybeSingle());
  const items=path?await unwrap(sb.from<{id:string;label:string;item_type:string;item_id:string|null;scheduled_for:string}[]>('learning_path_items').select('*').eq('path_id',path.id).lte('scheduled_for',today).order('scheduled_for').limit(5)):[];
  const curriculum=await loadCurriculum();
  const completed=await unwrap(sb.from<{lesson_id:string}[]>('student_progress').select('lesson_id').eq('user_id',me!.profile.id).eq('status','completed'));
  const ids=new Set(curriculum.lessons.map(lesson=>lesson.id));
  const completedCount=new Set(completed.map(row=>row.lesson_id).filter(id=>ids.has(id))).size;
  return {due,goals,placed:!!profile,items,completedCount,totalLessons:curriculum.lessons.length};
 });
 const progressRate=q.data?.totalLessons?Math.round(q.data.completedCount*100/q.data.totalLessons):0;
 if(!me)return null;
 return <div className="hy-dashboard space-y-5">
  <section className="hy-student-hero relative overflow-hidden rounded-[26px] border border-[#e3ebf6] p-5 sm:p-7 lg:p-8">
   <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#e6efff] blur-3xl"/>
   <div className="relative grid items-center gap-7 lg:grid-cols-[1fr_1fr]">
    <div className="max-w-xl"><p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#1769ff]">HAN YU ACADEMY · 汉语</p>
     <p className="text-sm font-medium text-[#71819a]">{t('dash.welcome')}</p>
     <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#102344] sm:text-4xl">{me.profile.display_name}</h1>
     <p className="mt-3 max-w-lg text-sm leading-6 text-[#71819a]">{me.level?t('common.level')+': '+tr(me.level.name_i18n):t('dash.dailyChinese')} · {t('dash.continue')}</p>
     <div className="mt-5 flex flex-wrap gap-2"><Link to="/app/path" className="inline-flex items-center rounded-xl bg-[#1769ff] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#1769ff]/20">{t('nav.path')} <span className="ml-2">→</span></Link><Link to="/app/courses" className="inline-flex items-center rounded-xl border border-[#dce5f2] bg-white px-4 py-2.5 text-sm font-semibold text-[#203b61]">{t('nav.courses')}</Link></div>
    </div>
    <div className="relative grid gap-3 sm:grid-cols-[.8fr_1.2fr]">
     <div className="flex flex-col items-center justify-center rounded-[22px] border border-[#e7edf6] bg-white/90 p-4 text-center shadow-sm">
      <div className="hy-dashboard-ring" style={{background:`conic-gradient(#1769ff 0deg ${progressRate*3.6}deg,#e3ebf6 ${progressRate*3.6}deg 360deg)`}}><div><strong>{q.loading?'—':`${progressRate}%`}</strong><span>Дарсҳои анҷомёфта</span></div></div>
      <p className="mt-3 text-xs font-semibold text-[#536985]">{q.loading?'Маълумот бор мешавад…':`${q.data?.completedCount??0} аз ${q.data?.totalLessons??0} дарс`}</p>
     </div>
     <div className="flex flex-col justify-between gap-3">
      <div className="rounded-[20px] border border-[#e7edf6] bg-white/90 p-4 shadow-sm">
       <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#91a0b4]">Текущий уровень</p>
       <p className="mt-1 text-lg font-semibold text-[#102344]">{me.level?tr(me.level.name_i18n):'HSK —'}</p>
       <p className="mt-1 text-xs text-[#71819a]">Продолжайте изучать китайский каждый день</p>
       <p className="mt-3 text-[11px] font-semibold text-[#1769ff]">Учитесь шаг за шагом →</p>
      </div>
      <div className="rounded-[20px] bg-gradient-to-br from-[#102344] to-[#1769ff] p-4 text-white shadow-lg shadow-[#102344]/10">
       <div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-white/65">Урок дня</span><span className="text-[10px] text-white/65">汉语</span></div>
       <p className="hanzi mt-2 text-3xl">你好</p><p className="mt-1 text-sm font-semibold">Приветствие и знакомство</p><p className="mt-1 text-xs text-white/70">Nǐ hǎo · Здравствуйте</p>
      </div>
     </div>
    </div>
   </div>
  </section>
  <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
   <div className="hy-metric"><span className="hy-metric-icon">✦</span><p className="hy-metric-label">XP</p><p className="hy-metric-value">{Number(me.stats?.xp_total ?? 0).toLocaleString()}</p><p className="hy-metric-note">Level {me.stats.student_level}</p></div>
   <div className="hy-metric"><span className="hy-metric-icon">↗</span><p className="hy-metric-label">{t('dash.streak')}</p><p className="hy-metric-value">{me.stats.streak_current} <small>{t('dash.days')}</small></p><p className="hy-metric-note">{t('dash.record')} {me.stats.streak_longest}</p></div>
   <div className="hy-metric"><span className="hy-metric-icon">◷</span><p className="hy-metric-label">{t('dash.due')}</p><p className="hy-metric-value">{q.data?.due??'–'}</p><p className="hy-metric-note">{t('dash.reviewWords')}</p></div>
   <div className="hy-metric"><span className="hy-metric-icon">◎</span><p className="hy-metric-label">{t('nav.goals')}</p><p className="hy-metric-value">{q.data?.goals??'–'}</p><p className="hy-metric-note">{t('dash.activeGoals')}</p></div>
  </section>
  {q.data&&!q.data.placed&&<Card className="flex flex-wrap items-center justify-between gap-3 border border-blue-100 bg-[#eef5ff]"><div><b className="text-royal">{t('dash.placement')}</b><p className="text-sm text-slate-600">{t('exam.internal')}</p></div><LinkButton to="/app/placement">{t('common.start')}</LinkButton></Card>}
  <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
   <Card className="hy-panel"><div className="mb-4 flex items-center justify-between gap-3"><div><p className="hy-eyebrow">{t('dash.yourPlan')}</p><h2 className="text-lg font-semibold text-royal">{t('dash.today')}</h2></div><Link to="/app/path" className="text-sm font-semibold text-royal hover:underline">{t('dash.allPlan')} →</Link></div>
    {q.loading?<Loading/>:q.data?.items.length?<ul className="space-y-2">{q.data.items.map((i,idx)=><li key={i.id} className="hy-task-row"><span className="hy-task-index">{String(idx+1).padStart(2,'0')}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-800">{i.label}</span><span className="mt-0.5 block text-xs text-slate-400">{i.item_type==='review'||i.item_type==='revision'?t('dash.revision'):t('dash.lesson')}</span></span>{(i.item_type==='lesson'||i.item_type==='revision')&&i.item_id?<Link to={'/app/courses/lesson/'+i.item_id} className="rounded-lg bg-mist px-3 py-2 text-xs font-semibold text-royal">{t('common.open')}</Link>:<Link to="/app/vocabulary" className="rounded-lg bg-mist px-3 py-2 text-xs font-semibold text-royal">{t('common.open')}</Link>}</li>)}</ul>
    :<div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center"><p className="text-sm text-slate-500">{t('dash.noplan')}</p><Link to="/app/path" className="mt-2 inline-block text-sm font-semibold text-royal underline">{t('nav.path')}</Link></div>}</Card>
   <Card className="hy-panel flex flex-col"><div className="mb-4"><p className="hy-eyebrow">{t('dash.membership')}</p><h2 className="text-lg font-semibold text-royal">{t('nav.premium')}</h2></div>
    {isPremium?<div className="rounded-2xl bg-emerald-50 p-4"><p className="font-semibold text-emerald-800">{t('premium.active')}</p><p className="mt-1 text-sm text-emerald-700">{me.premiumUntil?new Date(me.premiumUntil).toLocaleDateString():'∞'}</p></div>
    :<><div className="flex-1 rounded-2xl bg-[#fbf4f1] p-4"><p className="text-3xl font-semibold tracking-tight text-royal">49 <span className="text-sm font-medium">TJS</span></p><p className="mt-1 text-sm text-slate-600">{t('premium.price')}</p><ul className="mt-3 space-y-2 text-xs text-slate-600"><li>✓ {t('dash.premiumBenefit1')}</li><li>✓ {t('dash.premiumBenefit2')}</li><li>✓ {t('dash.premiumBenefit3')}</li></ul></div><LinkButton to="/app/premium" variant="red" className="mt-4 w-full justify-center">{t('common.getpremium')}</LinkButton></>}</Card>
  </div>
  <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{to:'/app/vocabulary',title:t('nav.vocabulary'),desc:t('dash.wordDesc'),icon:'字'},{to:'/app/grammar',title:t('nav.grammar'),desc:t('dash.grammarDesc'),icon:'文'},{to:'/app/listening',title:t('nav.listening'),desc:t('dash.listenDesc'),icon:'听'}].map(x=><Link key={x.to} to={x.to} className="hy-shortcut"><span className="hy-shortcut-mark hanzi">{x.icon}</span><span className="min-w-0 flex-1"><b className="block text-sm text-royal">{x.title}</b><span className="mt-1 block text-xs leading-5 text-slate-500">{x.desc}</span></span><span className="text-slate-300">↗</span></Link>)}</section>
 </div>;
}

export function LearningPath() {
  const t = useT(); const { me } = useAuth(); const done = useCompleted();
  const [busy, setBusy] = useState(false);
  const q = useQuery([me?.profile.id], async () => {
    const path = await unwrap(sb.from<{ id: string; generated_by: string; rationale: string }>('learning_paths').select('*').eq('status', 'active').maybeSingle());
    const items = path ? await unwrap(sb.from<{ id: string; label: string; item_type: string; item_id: string | null; scheduled_for: string }[]>('learning_path_items').select('*').eq('path_id', path.id).order('scheduled_for').order('position')) : [];
    const lp = await unwrap(sb.from<{ estimated_level: number; weaknesses: string[] }>('learning_profiles').select('*').maybeSingle());
    return { path, items, lp };
  });
  async function gen() { setBusy(true); try { await unwrap(sb.rpc('generate_learning_path')); toast('Path updated'); q.reload(); } catch (e) { toast(errText(e), 'err'); } setBusy(false); }
  const grouped = new Map<string, NonNullable<typeof q.data>['items']>();
  q.data?.items.forEach((i) => grouped.set(i.scheduled_for, [...(grouped.get(i.scheduled_for) ?? []), i]));
  return <div><PageHeader title={t('nav.path')} sub={q.data?.path?.rationale} actions={<Button onClick={gen} disabled={busy}>↻ Generate path</Button>} />
    {q.data?.lp && <Card className="mb-4"><b className="text-royal">Placement recommendation:</b> HSK {q.data.lp.estimated_level}{q.data.lp.weaknesses?.length ? ` · weakest skills: ${q.data.lp.weaknesses.join(', ')}` : ''}<p className="mt-1 text-xs text-slate-500">{t('recommended.note')} {t('exam.internal')}</p></Card>}
    {q.loading ? <Loading /> : !q.data?.items.length ? <Empty>{t('dash.noplan')}</Empty> :
      [...grouped.entries()].map(([day, items]) => <div key={day} className="mb-4"><h3 className="mb-2 text-sm font-semibold text-slate-500">{new Date(day).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</h3>
        <div className="space-y-2">{items.map((i) => <Card key={i.id} className="flex items-center justify-between !p-3"><span>{i.item_type === 'revision' ? '🔁' : done.data?.has(i.item_id ?? '') ? '✅' : i.item_type === 'review' ? '🔁' : '📘'} {i.label}</span>
          <LinkButton size="sm" variant="secondary" to={i.item_type === 'video' ? `/app/videos/${i.item_id}` : i.item_type === 'lesson' || i.item_type === 'revision' ? `/app/courses/lesson/${i.item_id}` : '/app/vocabulary'}>{t('common.open')}</LinkButton></Card>)}</div></div>)}
    <Card className="mt-6"><h3 className="mb-2 font-semibold text-royal">Automatic study plan</h3><p className="text-sm text-slate-600">This plan is generated by HanYu Academy rules from your current HSK level, published lessons, completed lessons and vocabulary reviews. No AI service or API key is required.</p></Card></div>;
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
    actions={allLevels.length ? <Select aria-label="Level" value={levelId} onChange={(e) => setSel(e.target.value)}>{allLevels.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)} · {Number(l.cumulative_word_count ?? 0).toLocaleString()} words{l.level > current ? ' · 🔒 Locked' : l.id === me?.level?.id ? ' ★ Current' : ' · Review'}</option>)}</Select> : undefined} />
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
  const t = useT(); const tr_ = useTr(); const { id = '' } = useParams(); const { me, isPremium, reload } = useAuth(); const done = useCompleted();
  const [tab, setTab] = useState<'vocab' | 'grammar' | 'exercises' | 'slides'>('vocab');
  const q = useQuery([id], async () => {
    const lesson = await unwrap(sb.from<Lesson>('lessons').select('*').eq('id', id).maybeSingle());
    if (!lesson) return null;
    const canOpen = await unwrap(sb.rpc<boolean>('can_open_lesson', { p_lesson: id }));
    if (!canOpen) return { lesson, lockedByHomework: true, vocab: [] as Vocab[], grammar: [] as Grammar[], exercises: [] as Exercise[] };
    const [vocab, grammar, exercises] = await Promise.all([
      unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').eq('lesson_id', id).eq('status', 'published')),
      unwrap(sb.from<Grammar[]>('grammar_points').select('*').eq('lesson_id', id).eq('status', 'published')),
      unwrap(sb.from<Exercise[]>('exercises').select('*').eq('lesson_id', id).eq('status', 'published')),
    ]);
    return { lesson, lockedByHomework: false, vocab, grammar, exercises };
  });
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
  if (!q.data) return <Empty>This lesson is not available yet. Complete the earlier unlocked lessons first, or check that the lesson is published.</Empty>;
  const { lesson, vocab, grammar, exercises } = q.data;
  if (q.data.lockedByHomework) return <div><PageHeader title={tr_(lesson.title_i18n)} sub={tr_(lesson.summary_i18n)} /><Card><h2 className="font-semibold text-royal">Lesson locked</h2><p className="mt-2 text-sm text-slate-600">Complete and receive approval for the previous Pro homework to unlock this lesson.</p><LinkButton className="mt-3" to="/app/homework">Open homework</LinkButton></Card></div>;
  const locked = lesson.access_level === 'premium' && !isPremium;
  async function complete() { try { await unwrap(sb.rpc('complete_lesson', { p_lesson: id })); toast('Lesson completed +XP'); done.reload(); reload(); } catch (e) { toast(errText(e), 'err'); } }
  async function addReview(v: Vocab) { try { await unwrap(sb.rpc('add_to_review', { p_vocab: v.id })); toast('Added to review'); } catch (e) { toast(errText(e), 'err'); } }
  return <div>
    <PageHeader title={tr_(lesson.title_i18n)} sub={tr_(lesson.summary_i18n)} actions={<>{lesson.is_demo && <DemoBadge />}<LinkButton to="/app/courses" variant="secondary" size="sm">{t('common.back')}</LinkButton></>} />
    {locked ? <LockBanner /> : <>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'vocab', label: `${t('nav.vocabulary')} (${vocab.length})` }, { id: 'grammar', label: `${t('nav.grammar')} (${grammar.length})` }, { id: 'exercises', label: `Exercises (${exercises.length})` }, { id: 'slides', label: 'Slides' }]} />
      {tab === 'vocab' && (vocab.length ? <div className="grid gap-3 sm:grid-cols-2">{vocab.map((v) => <Card key={v.id} className="!p-4"><div className="flex items-start justify-between"><div><div className="hanzi text-3xl text-royal">{v.hanzi}</div><div className="text-sm text-royal/70">{v.pinyin}</div></div><SpeakButton text={v.hanzi} /></div>
        <p className="mt-1">{v.translations.zh || ''}</p>
        {v.examples?.[0] && <p className="mt-2 rounded-lg bg-mist/60 p-2 text-sm"><span className="hanzi">{v.examples[0].hanzi}</span><br /><span className="text-slate-500">{v.examples[0].pinyin}</span></p>}
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => addReview(v)}>+ Review</Button></Card>)}</div> : <Empty />)}
      {tab === 'grammar' && (grammar.length ? <div className="space-y-3">{grammar.map((g) => <GrammarCard key={g.id} g={g} />)}</div> : <Empty />)}
      {tab === 'exercises' && (exercises.length ? <div className="space-y-2">{exercises.map((e) => <Card key={e.id} className="flex items-center justify-between !p-3"><span>{tr_(e.title_i18n)} <Badge tone="gray">{e.skill}</Badge></span><LinkButton size="sm" to={`/app/practice/${e.id}`}>{t('common.start')}</LinkButton></Card>)}</div> : <Empty />)}
      {tab === 'slides' && <LessonPresentations lessonId={id} />}
      {isPremium && <Card className="mt-5 flex flex-wrap items-center justify-between gap-3"><div><b className="text-royal">Homework</b><p className="text-sm text-slate-500">Submit your work and wait for administrator approval before moving to the next lesson.</p></div><LinkButton to="/app/homework" variant="secondary">Open homework</LinkButton></Card>}
      <div className="mt-6 flex justify-end">{done.data?.has(id) ? <Badge tone="green">✓ Completed</Badge> : <Button onClick={complete} disabled={!me}>✓ Mark lesson complete</Button>}</div></>}
  </div>;
}

export function DailyChallengePage() {
  const t = useT(); const tr_ = useTr(); const lang = useLang(); const { me, isPremium } = useAuth();
  // Daily challenges use the same fixed Asia/Dushanbe calendar as app.app_day().
  // Tajikistan is UTC+05:00 year-round; do not depend on the learner's device timezone.
  const dayParts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (type: string) => dayParts.find((x) => x.type === type)?.value ?? '';
  const year = Number(part('year')); const month = Number(part('month')); const date = Number(part('day'));
  const day = [year, String(month).padStart(2, '0'), String(date).padStart(2, '0')].join('-');
  const dayStart = new Date(Date.UTC(year, month - 1, date) - 5 * 60 * 60 * 1000);
  const nextDayStart = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  const copy = {
    tg: { title: 'Вазифаи ҳаррӯза', subtitle: 'Як машқи кӯтоҳ мувофиқи сатҳи кунунии HSK', placement: 'Аввал санҷиши муайян кардани сатҳро гузаред, то сатҳи омӯзишии шумо муайян шавад.', empty: 'Ҳоло барои сатҳи HSK-и шумо вазифаи ҳаррӯза нашр нашудааст. Администратор бояд машқро илова ва нашр кунад.', completed: 'Имрӯз анҷом ёфт', today: 'Вазифаи имрӯз', reward: 'Барои гирифтани XP-и муқаррарии машқ супоришро иҷро кунед. Барои ҳар машқ дар як рӯз танҳо як бор XP дода мешавад.', review: 'Такроран дидан' },
    ru: { title: 'Ежедневное задание', subtitle: 'Одно короткое упражнение для вашего текущего уровня HSK', placement: 'Сначала пройдите тест на определение уровня, чтобы установить ваш учебный уровень.', empty: 'Для вашего уровня HSK пока не опубликовано ежедневное задание. Администратор должен добавить и опубликовать упражнение.', completed: 'Выполнено сегодня', today: 'Задание на сегодня', reward: 'Выполните упражнение, чтобы получить обычную награду XP. За одно упражнение XP начисляется только один раз в день.', review: 'Посмотреть ещё раз' },
    zh: { title: '每日挑战', subtitle: '根据您当前 HSK 等级安排的一项简短练习', placement: '请先完成水平测试，以确定您的学习等级。', empty: '目前还没有为您的 HSK 等级发布每日挑战。管理员需要添加并发布练习。', completed: '今日已完成', today: '今日挑战', reward: '完成练习即可获得常规练习 XP 奖励。每项练习每天只奖励一次 XP。', review: '再次查看' }
  }[lang];
  const q = useQuery([me?.profile.id, day, me?.level?.id, isPremium], async () => {
    if (!me?.level?.id) return { exercises: [], completed: [] as string[] };
    const exercises = await unwrap(sb.from<Exercise[]>('exercises').select('*').eq('level_id', me.level.id).eq('status', 'published').in('access_level', isPremium ? ['free', 'premium'] : ['free']).eq('pro_only', false).eq('activity_type', 'practice').order('id'));
    const start = dayStart.toISOString(); const end = nextDayStart.toISOString();
    const completed = exercises.length ? await unwrap(sb.from<{ exercise_id: string }[]>('exercise_results').select('exercise_id').eq('user_id', me!.profile.id).gte('created_at', start).lt('created_at', end).in('exercise_id', exercises.map((x) => x.id))) : [];
    return { exercises, completed: completed.map((x) => x.exercise_id) };
  });
  const challenge = q.data?.exercises.length ? q.data.exercises[Array.from(day).reduce((n, c) => n + c.charCodeAt(0), 0) % q.data.exercises.length] : null;
  const done = !!challenge && q.data?.completed.includes(challenge.id);
  const dateLabel = new Intl.DateTimeFormat(lang === 'tg' ? 'tg-TJ' : lang === 'ru' ? 'ru-RU' : 'zh-CN', { timeZone: 'Asia/Dushanbe', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(Date.UTC(year, month - 1, date, 12)));
  return <div className="mx-auto max-w-2xl"><PageHeader title={copy.title} sub={dateLabel + ' · ' + copy.subtitle} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !me?.level ? <Empty>{copy.placement}</Empty> : !challenge ? <Empty>{copy.empty}</Empty> :
      <Card className="space-y-3"><div className="flex items-center justify-between"><Badge tone="gray">{tr_(me.level.name_i18n)}</Badge>{done ? <Badge tone="green">{copy.completed}</Badge> : <Badge tone="blue">{copy.today}</Badge>}</div>
        <h2 className="text-xl font-semibold text-royal">{tr_(challenge.title_i18n)}</h2><p className="text-sm text-slate-600">{tr_(challenge.instructions_i18n)}</p>
        <p className="text-sm text-slate-500">{copy.reward}</p>
        <LinkButton to={'/app/practice/' + challenge.id}>{done ? copy.review : t('common.start')}</LinkButton>
      </Card>}
  </div>;
}

export function MistakeNotebook() {
  const tr_ = useTr(); const { me } = useAuth();
  const q = useQuery([me?.profile.id], async () => {
    const mistakes = await unwrap(sb.from<any[]>('mistake_history').select('*').eq('user_id', me!.profile.id).order('last_wrong_at', { ascending: false }).limit(100));
    const qids = [...new Set(mistakes.map((m) => m.question_id).filter(Boolean))] as string[];
    const vids = [...new Set(mistakes.map((m) => m.vocabulary_id).filter(Boolean))] as string[];
    const questions = qids.length ? await unwrap(sb.from<any[]>('questions').select('*').in('id', qids)) : [];
    const keys = qids.length ? await unwrap(sb.from<any[]>('question_keys').select('question_id,correct,explanation_i18n').in('question_id', qids)) : [];
    const words = vids.length ? await unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').in('id', vids)) : [];
    return { mistakes, questions, keys, words };
  });
  return <div><PageHeader title="Mistake Notebook" sub="Review questions and words you have answered incorrectly." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.mistakes.length ? <Empty>No saved mistakes yet. Mistakes from exercises and exams will appear here.</Empty> :
      <div className="space-y-3">{q.data.mistakes.map((m) => {
        const question = q.data!.questions.find((x) => x.id === m.question_id);
        const word = q.data!.words.find((x) => x.id === m.vocabulary_id);
        const prompt = question?.prompt ?? {};
        const key = q.data!.keys.find((x) => x.question_id === m.question_id);
        const title = word?.hanzi ?? prompt.hanzi ?? (prompt.text_i18n ? tr_(prompt.text_i18n) : 'Question');
        return <Card key={m.id} className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Badge tone="gray">{m.skill ?? 'vocabulary'}</Badge><Badge tone="red">Wrong {m.wrong_count}×</Badge></div>
            <h3 className="hanzi mt-2 text-xl text-royal">{title}</h3>
            {word && <p className="text-sm text-slate-600">{word.pinyin} · {word.translations?.tg ?? word.translations?.ru ?? word.translations?.en ?? ''}</p>}
            {prompt.pinyin && <p className="text-sm text-slate-500">{prompt.pinyin}</p>}
            {key?.correct?.answer && <p className="mt-2 text-sm text-emerald-700">Ҷавоби дуруст: {String(key.correct.answer)}</p>}
            {key?.explanation_i18n && <p className="mt-1 text-sm text-slate-600">{tr_(key.explanation_i18n)}</p>}
            <p className="mt-1 text-xs text-slate-400">Last mistake: {new Date(m.last_wrong_at).toLocaleDateString()}</p>
          </div>
          <LinkButton size="sm" variant="secondary" to={word ? '/app/vocabulary' : question?.exercise_id ? '/app/practice/' + question.exercise_id : '/app/exams'}>{word ? 'Review words' : 'Practise again'}</LinkButton>
        </Card>;
      })}</div>}
  </div>;
}

export function Progress() {
  const t = useT(); const tr_ = useTr(); const { me } = useAuth(); const levels = useLevels(); const done = useCompleted();
  const q = useQuery([me?.profile.id], async () => {
    const cur = await loadCurriculum(); const userId = me!.profile.id;
    const rangeStart = new Date(); rangeStart.setHours(0,0,0,0); rangeStart.setDate(rangeStart.getDate()-6);
    const [mist,res,completions,exerciseActivity]=await Promise.all([
      unwrap(sb.from<{skill:string;wrong_count:number}[]>('mistake_history').select('skill,wrong_count').eq('user_id',userId)),
      unwrap(sb.from<{score_percent:number;created_at:string}[]>('exercise_results').select('score_percent,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(10)),
      unwrap(sb.from<{completed_at:string}[]>('student_progress').select('completed_at').eq('user_id',userId).eq('status','completed').gte('completed_at',rangeStart.toISOString())),
      unwrap(sb.from<{created_at:string}[]>('exercise_results').select('created_at').eq('user_id',userId).gte('created_at',rangeStart.toISOString()))
    ]);
    return {...cur,mist,res,completions,exerciseActivity};
  },!!me?.profile.id);
  const bySkill = new Map<string, number>(); q.data?.mist.forEach((m) => bySkill.set(m.skill ?? 'other', (bySkill.get(m.skill ?? 'other') ?? 0) + m.wrong_count));
  const activityDays=Array.from({length:7},(_,index)=>{const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-(6-index));const key=date.toLocaleDateString('en-CA');const lessons=q.data?.completions.filter(x=>new Date(x.completed_at).toLocaleDateString('en-CA')===key).length??0;const exercises=q.data?.exerciseActivity.filter(x=>new Date(x.created_at).toLocaleDateString('en-CA')===key).length??0;return {key,label:date.toLocaleDateString(undefined,{weekday:'short'}),lessons,exercises,total:lessons+exercises};});
  const maxActivity=Math.max(1,...activityDays.map(day=>day.total));
  const totalLessons = q.data?.lessons.length ?? 0;
  const completedLessons = q.data?.lessons.filter((lesson) => done.data?.has(lesson.id)).length ?? 0;
  const completionRate = totalLessons ? Math.round(completedLessons * 100 / totalLessons) : 0;
  const latestScore = q.data?.res[0]?.score_percent;
  return <div className="hy-progress-page space-y-5">
    <section className="hy-progress-hero">
      <div className="hy-progress-hero-copy">
        <span className="hy-progress-eyebrow">HAN YU ACADEMY · 学习数据</span>
        <h1>{t('nav.progress')}</h1>
        <p>Пешрафти омӯзиш, сатҳи HSK ва натиҷаҳои машқҳоро дар як ҷо бинед.</p>
      </div>
      <div className="hy-progress-orbit" aria-hidden="true"><span>{completionRate}%</span><small>Иҷро шуд</small></div>
    </section>
    {q.loading || levels.loading ? <Loading /> : <>
      <div className="hy-progress-metrics">
        <article><span>Дарсҳои анҷомёфта</span><strong>{completedLessons}<small> / {totalLessons}</small></strong></article>
        <article><span>Сатҳи ҷорӣ</span><strong>HSK {me?.level?.level ?? '—'}</strong></article>
        <article><span>Натиҷаи охирин</span><strong>{latestScore == null ? '—' : `${latestScore}%`}</strong></article>
      </div>
      <Card className="mb-4"><div className="hy-progress-card-heading"><span className="hy-progress-card-icon">▥</span><div><h2>Фаъолияти 7 рӯзи охир</h2><p>Дарсҳои анҷомёфта ва машқҳои сабтшуда</p></div></div><div className="mt-4 grid grid-cols-7 items-end gap-2">{activityDays.map(day=><div key={day.key} className="flex min-w-0 flex-col items-center gap-2"><div className="flex h-24 w-full items-end justify-center gap-1"><span title={day.lessons + ' дарс'} className="w-2 rounded-t bg-[#1769ff]" style={{height:(day.lessons/maxActivity*100)+'%',minHeight:day.lessons?'4px':'0'}}/><span title={day.exercises + ' машқ'} className="w-2 rounded-t bg-[#8db5ff]" style={{height:(day.exercises/maxActivity*100)+'%',minHeight:day.exercises?'4px':'0'}}/></div><span className="text-[10px] text-slate-500">{day.label}</span><b className="text-[10px] text-slate-600">{day.total}</b></div>)}</div><p className="mt-3 text-xs text-slate-400">Танҳо рӯйдодҳои сабтшуда ҳисоб мешаванд; вақти омӯзиш тахмин карда намешавад.</p></Card>
      <div className="hy-progress-grid">
        <Card><div className="hy-progress-card-heading"><span className="hy-progress-card-icon">学</span><div><h2>Пешрафти сатҳҳои HSK</h2><p>Раванди омӯзиш аз рӯйи ҳар сатҳ</p></div></div>{levels.data?.map((l) => {
          const courseIds = q.data!.courses.filter((c) => c.level_id === l.id).map((c) => c.id);
          const unitIds = q.data!.units.filter((u) => courseIds.includes(u.course_id)).map((u) => u.id);
          const ls = q.data!.lessons.filter((x) => unitIds.includes(x.unit_id)); const n = ls.filter((x) => done.data?.has(x.id)).length;
          const percent = ls.length ? Math.round(n * 100 / ls.length) : 0;
          return <div key={l.id} className="hy-progress-level"><div className="hy-progress-level-top"><span>{tr_(l.name_i18n)} {l.id === me?.level?.id && <Badge>current</Badge>}</span><b>{percent}%</b></div><div className="hy-progress-track"><span style={{ width: `${percent}%` }} /></div><small>{n} аз {ls.length} дарс · {Number(l.cumulative_word_count ?? 0).toLocaleString()} калимаи ҷамъшуда</small></div>; })}</Card>
        <div className="hy-progress-side">
          <Card><div className="hy-progress-card-heading"><span className="hy-progress-card-icon">↗</span><div><h2>Хатогиҳо аз рӯйи малака</h2><p>Мавзӯъҳое, ки машқи бештар мехоҳанд</p></div></div>{bySkill.size ? [...bySkill.entries()].map(([k, v]) => <div key={k} className="hy-progress-list-row"><span>{k}</span><b>{v}</b></div>) : <Empty />}</Card>
          <Card><div className="hy-progress-card-heading"><span className="hy-progress-card-icon">✓</span><div><h2>Машқҳои охирин</h2><p>Натиҷаҳои охирини санҷишҳо</p></div></div>{q.data!.res.length ? q.data!.res.map((r, i) => <div key={i} className="hy-progress-list-row"><span>{new Date(r.created_at).toLocaleDateString()}</span><b>{r.score_percent}%</b></div>) : <Empty />}</Card>
        </div>
      </div>
    </>}
  </div>;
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
