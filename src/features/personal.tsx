import { useEffect, useMemo, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { LANGS, setLang, useLang, useT, useTr, adminText } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { navigate } from '../lib/router';
import { headBytes, validateImage } from '../lib/files';
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Loading, LinkButton, PageHeader, ProgressBar, Select, Stat, Tabs, TextArea, cn } from '../components/ui';
import { useLevels } from './learn';
import type { Row, Settings } from '../types';


export function HomeworkPage() {
  const { me } = useAuth(); const [answers, setAnswers] = useState<Record<string,string>>({});
  const [files, setFiles] = useState<Record<string,File | null>>({}); const [busy, setBusy] = useState('');
  const q = useQuery([me?.profile.id, 'homework'], async () => {
    const assignments = await unwrap(sb.from<Row[]>('homework_assignments').select('*').eq('status','published').order('created_at'));
    const ids = assignments.map((x) => x.id);
    const submissions = ids.length ? await unwrap(sb.from<Row[]>('homework_submissions').select('*').in('assignment_id',ids).order('submitted_at',{ascending:false})) : [];
    const lessonIds = [...new Set(assignments.map((x) => x.lesson_id))];
    const lessons = lessonIds.length ? await unwrap(sb.from<Row[]>('lessons').select('id,title_i18n').in('id',lessonIds)) : [];
    return { assignments, submissions, lessons };
  });
  async function submit(a: Row) {
    if (!me?.profile.id) return;
    const file = files[a.id] ?? null; const answer = (answers[a.id] ?? '').trim();
    if (!file && !answer) { toast(adminText('Write an answer or attach a photo of your notebook.'), 'err'); return; }
    if (file && (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      toast(adminText('Attach a JPG, PNG or WebP image up to 10 MB.'), 'err'); return;
    }
    setBusy(a.id);
    try {
      let filePath: string | null = null;
      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        filePath = me.profile.id + '/homework/' + a.id + '/' + crypto.randomUUID() + '-' + safeName;
        await unwrap(sb.storage.upload('homework', filePath, file));
      }
      await unwrap(sb.rpc('submit_homework', { p_assignment: a.id, p_answer: answer || null, p_file_path: filePath }));
      setAnswers((v) => ({ ...v, [a.id]: '' })); setFiles((v) => ({ ...v, [a.id]: null }));
      toast(adminText('Homework submitted. The administrator will review it.'), 'ok'); q.reload();
    } catch (e) { toast(errText(e), 'err'); }
    setBusy('');
  }
  return <div><PageHeader title={adminText('Homework')} sub={adminText('Submit your written answer or a photo of your notebook. The next lesson unlocks after approval.')} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.assignments.length ? <Empty>{adminText('No homework has been published for Pro students yet.')}</Empty> :
      <div className="space-y-3">{q.data.assignments.map((a) => {
        const latest = q.data!.submissions.find((x) => x.assignment_id === a.id);
        const lesson = q.data!.lessons.find((x) => x.id === a.lesson_id);
        return <Card key={a.id}><div className="mb-2 flex flex-wrap items-center gap-2"><Badge tone="gray">{lesson?.title_i18n?.tg ?? lesson?.title_i18n?.ru ?? 'Дарс'}</Badge>
          {latest && <Badge tone={latest.status === 'approved' ? 'green' : latest.status === 'needs_revision' ? 'red' : 'blue'}>{latest.status === 'needs_revision' ? adminText('Needs revision') : latest.status}</Badge>}</div>
          <h2 className="text-lg font-semibold text-royal">{a.title_i18n?.tg ?? a.title_i18n?.ru ?? 'Вазифаи хонагӣ'}</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{a.instructions_i18n?.tg ?? a.instructions_i18n?.ru ?? ''}</p>
          {latest?.admin_feedback && <div className="mt-3 rounded-xl bg-mist p-3 text-sm"><b>{adminText('Administrator feedback')}</b><p className="mt-1 whitespace-pre-wrap">{latest.admin_feedback}</p></div>}
          {latest?.status === 'approved' ? <p className="mt-3 text-sm font-medium text-emerald-700" >✓ {adminText('Approved — the next lesson is available.')}</p> :
            <div className="mt-4 space-y-2"><TextArea value={answers[a.id] ?? ''} onChange={(e) => setAnswers((v) => ({ ...v, [a.id]: e.target.value }))} rows={3} placeholder={adminText('Write your answer here…')} />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles((v) => ({ ...v, [a.id]: e.target.files?.[0] ?? null }))} className="block w-full text-sm"/>
              {files[a.id] && <p className="text-xs text-slate-500">Attached: {files[a.id]!.name}</p>}
              <Button disabled={busy === a.id} onClick={() => submit(a)}>{busy === a.id ? adminText('Submitting…') : latest?.status === 'needs_revision' ? adminText('Resubmit homework') : adminText('Submit homework')}</Button>
            </div>}
        </Card>;
      })}</div>}
  </div>;
}

export function AdminChatPage() {
  const { me } = useAuth(); const [body, setBody] = useState('');
  const q = useQuery([me?.profile.id, 'admin-chat'], async () => unwrap(sb.from<Row[]>('admin_chat_messages').select('*').order('created_at').limit(100)));
  async function send() {
    const message = body.trim(); if (!message) return;
    const r = await sb.rpc('send_admin_message', { p_body: message });
    if (r.error) toast(errText(r.error), 'err'); else { setBody(''); q.reload(); }
  }
  return <div className="mx-auto max-w-2xl"><PageHeader title={adminText('Chat with administrator')} sub={adminText('Direct support is available to active Pro students.')} />
    <Card><div className="max-h-[55vh] space-y-3 overflow-y-auto">{q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.length ? <Empty>{adminText('Start a conversation with the administrator.')}</Empty> : q.data.map((m) =>
      <div key={m.id} className={'flex ' + (m.sender_role === 'student' ? 'justify-end' : 'justify-start')}><div className={'max-w-[85%] rounded-2xl px-4 py-3 ' + (m.sender_role === 'student' ? 'bg-royal text-white' : 'bg-mist text-ink')}><p className="whitespace-pre-wrap text-sm">{m.body}</p><p className={'mt-1 text-[10px] ' + (m.sender_role === 'student' ? 'text-white/65' : 'text-slate-400')}>{new Date(m.created_at).toLocaleString()}</p></div></div>
    )}</div><div className="mt-4 space-y-2"><TextArea value={body} onChange={(e) => setBody(e.target.value)} placeholder={adminText('Write a message…')} rows={3} maxLength={2000} /><Button className="w-full" disabled={!body.trim()} onClick={send} >{adminText('Send message')}</Button></div></Card>
  </div>;
}

export function GoalsPage() {
  const t = useT(); const { me } = useAuth(); const [tab, setTab] = useState<'active' | 'history'>('active');
  const [f, setF] = useState({ title: '', description: '', deadline: '' });
  const q = useQuery([me?.profile.id], async () => {
    const goals = await unwrap(sb.from<Row[]>('goals').select('*').order('created_at', { ascending: false }));
    const tasks = goals.length ? await unwrap(sb.from<Row[]>('goal_tasks').select('*').in('goal_id', goals.map((g) => g.id)).order('due_on')) : [];
    return { goals, tasks };
  });
  async function add() { if (!f.title.trim()) return; const r = await sb.from('goals').insert({ user_id: me!.profile.id, title: f.title.trim(), description: f.description || null, deadline: f.deadline || null }); if (r.error) toast(r.error.message, 'err'); else { setF({ title: '', description: '', deadline: '' }); q.reload(); } }
  const setStatus = async (id: string, status: string) => { await sb.from('goals').update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null }).eq('id', id); q.reload(); };
  const addTask = async (goal: string, title: string) => { if (!title.trim()) return; await sb.from('goal_tasks').insert({ goal_id: goal, title: title.trim() }); q.reload(); };
  const toggle = async (task: Row) => { await sb.from('goal_tasks').update({ done: !task.done }).eq('id', task.id); q.reload(); };
  const today = new Date().toISOString().slice(0, 10);
  const list = (q.data?.goals ?? []).filter((g) => (tab === 'active' ? g.status === 'active' : g.status !== 'active'));
  return <div><PageHeader title={t('nav.goals')} />
    <Card className="mb-4"><div className="grid gap-3 sm:grid-cols-4"><div className="sm:col-span-2"><Field label={adminText('New goal')}><Input value={f.title} maxLength={120} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Pass HSK 2 final exam" /></Field></div><Field label={adminText('Deadline')}><Input type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field><div className="flex items-end"><Button className="w-full" onClick={add}>{t('common.add')}</Button></div></div></Card>
    <Tabs value={tab} onChange={setTab} tabs={[{ id: 'active', label: 'Active' }, { id: 'history', label: 'History' }]} />
    {q.loading ? <Loading /> : !list.length ? <Empty /> : <div className="space-y-3">{list.map((g) => { const tasks = q.data!.tasks.filter((x) => x.goal_id === g.id); const done = tasks.filter((x) => x.done).length; const late = g.status === 'active' && g.deadline && g.deadline < today;
      return <Card key={g.id}><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold text-royal">{g.title}</h3><p className="text-sm text-slate-500">{g.deadline ? `Due ${g.deadline}` : 'No deadline'} {late && <Badge tone="red">overdue</Badge>} {g.status !== 'active' && <Badge tone={g.status === 'completed' ? 'green' : 'gray'}>{g.status}</Badge>}</p></div>
        {g.status === 'active' && <div className="flex gap-1"><Button size="sm" onClick={() => setStatus(g.id, 'completed')}>✓ Complete</Button><Button size="sm" variant="ghost" onClick={() => setStatus(g.id, 'abandoned')}>Abandon</Button></div>}</div>
        {tasks.length > 0 && <div className="my-2 flex items-center gap-2"><ProgressBar value={(done * 100) / tasks.length} /><span className="text-xs text-slate-500">{done}/{tasks.length}</span></div>}
        <ul className="space-y-1">{tasks.map((x) => <li key={x.id}><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={x.done} onChange={() => toggle(x)} /> <span className={cn(x.done && 'line-through text-slate-400')}>{x.title}</span> {x.due_on && <span className="text-xs text-slate-400">{x.due_on}</span>} </label></li>)}</ul>
        {g.status === 'active' && <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const i = (e.currentTarget.elements.namedItem('task') as HTMLInputElement); addTask(g.id, i.value); i.value = ''; }}><Input name="task" placeholder={adminText('Add a task')} className="!py-1.5" /><Button size="sm" variant="secondary">+</Button></form>}</Card>; })}</div>}</div>;
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function CalendarPage() {
  const t = useT(); const { me } = useAuth(); const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d; }); const [sel, setSel] = useState(ymd(new Date())); const [title, setTitle] = useState('');
  const from = ymd(cur); const to = ymd(new Date(cur.getFullYear(), cur.getMonth() + 1, 0));
  const q = useQuery([from], async () => ({
    ev: await unwrap(sb.from<Row[]>('calendar_events').select('*').gte('event_date', from).lte('event_date', to)),
    goals: await unwrap(sb.from<Row[]>('goals').select('id,title,deadline,status').gte('deadline', from).lte('deadline', to)),
    plan: await unwrap(sb.from<Row[]>('learning_path_items').select('label,scheduled_for,item_type').gte('scheduled_for', from).lte('scheduled_for', to)),
    done: await unwrap(sb.from<Row[]>('student_progress').select('completed_at').gte('completed_at', from).lte('completed_at', to + 'T23:59:59')),
    xp: await unwrap(sb.from<Row[]>('xp_transactions').select('created_at').gte('created_at', from).lte('created_at', to + 'T23:59:59')),
  }));
  const byDay = useMemo(() => {
    const m = new Map<string, { label: string; kind: string; id?: string; done?: boolean }[]>(); const add = (d: string, x: { label: string; kind: string; id?: string; done?: boolean }) => m.set(d, [...(m.get(d) ?? []), x]);
    q.data?.ev.forEach((e) => add(e.event_date, { label: e.title, kind: 'event', id: e.id, done: e.done })); q.data?.goals.forEach((g) => add(g.deadline, { label: `🎯 ${g.title}`, kind: 'goal' }));
    q.data?.plan.forEach((p) => add(p.scheduled_for, { label: `📘 ${p.label}`, kind: 'plan' })); q.data?.done.forEach((p) => add(ymd(new Date(p.completed_at)), { label: '✅ Lesson completed', kind: 'done' }));
    return m;
  }, [q.data]);
  const studyDays = new Set(q.data?.xp.map((x) => ymd(new Date(x.created_at))));
  const first = (cur.getDay() + 6) % 7; const days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const wk = (() => { const d = new Date(); d.setDate(d.getDate() - 6); return ymd(d); })();
  async function add() { if (!title.trim()) return; const r = await sb.from('calendar_events').insert({ user_id: me!.profile.id, title: title.trim(), event_date: sel }); if (r.error) toast(r.error.message, 'err'); else { setTitle(''); q.reload(); } }
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
  return <div><PageHeader title={t('nav.calendar')} />
    <div className="grid gap-4 lg:grid-cols-3"><Card className="lg:col-span-2"><div className="mb-3 flex items-center justify-between"><Button variant="ghost" size="sm" aria-label="Previous month" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() - 1, 1))}>‹</Button><b className="text-royal">{cur.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b><Button variant="ghost" size="sm" aria-label="Next month" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() + 1, 1))}>›</Button></div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-400">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <div key={d}>{d}</div>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">{cells.map((d, i) => { if (!d) return <div key={i} />; const key = ymd(new Date(cur.getFullYear(), cur.getMonth(), d)); const items = byDay.get(key) ?? [];
        return <button key={i} onClick={() => setSel(key)} className={cn('relative aspect-square rounded-xl p-1 text-sm ring-1 ring-royal/10 hover:bg-mist', sel === key && 'bg-royal text-white hover:bg-royal', key === ymd(new Date()) && sel !== key && 'ring-2 ring-cred')}>{d}{studyDays.has(key) && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />}{items.length > 0 && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] opacity-70">{items.length}</span>}</button>; })}</div>
      <p className="mt-2 text-xs text-slate-500">🟢 study day · number = items that day</p></Card>
      <div className="space-y-4"><Card><h3 className="mb-2 font-semibold text-royal">{sel}</h3>{(byDay.get(sel) ?? []).map((x, i) => <div key={i} className="flex items-center justify-between border-b border-royal/5 py-1.5 text-sm"><span className={x.done ? 'line-through' : ''}>{x.label}</span>{x.kind === 'event' && <button aria-label={adminText('Delete event')} onClick={async () => { await sb.from('calendar_events').delete().eq('id', x.id!); q.reload(); }} className="text-slate-400 hover:text-cred">✕</button>}</div>)}{!(byDay.get(sel) ?? []).length && <p className="text-sm text-slate-500">Nothing planned.</p>}
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}><Input aria-label="Event title" placeholder="Add event" value={title} onChange={(e) => setTitle(e.target.value)} className="!py-1.5" /><Button size="sm">+</Button></form></Card>
        <Card><h3 className="mb-2 font-semibold text-royal">Progress</h3><p className="text-sm">This month: <b>{q.data?.done.length ?? 0}</b> lessons · <b>{studyDays.size}</b> study days</p><p className="text-sm">Last 7 days: <b>{q.data?.done.filter((x) => ymd(new Date(x.completed_at)) >= wk).length ?? 0}</b> lessons</p></Card></div></div></div>;
}

export function Reminders() {
  const t = useT(); const { me, reload } = useAuth(); const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
  const q = useQuery(['notifs'], () => unwrap(sb.from<Row[]>('notifications').select('*').order('created_at', { ascending: false }).limit(50)));
  async function set(patch: Partial<Settings>) { const r = await sb.from('user_settings').update(patch).eq('user_id', me!.profile.id); if (r.error) toast(r.error.message, 'err'); else { toast('Saved'); reload(); } }
  const s = me!.settings;
  const sw = (key: keyof Settings, label: string) => <label className="flex items-center justify-between rounded-xl bg-mist/50 px-3 py-2.5 text-sm"><span>{label}</span><input type="checkbox" checked={!!s[key]} onChange={(e) => set({ [key]: e.target.checked })} className="h-5 w-5 accent-[#123B72]" /></label>;
  async function readAll() { await sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null); q.reload(); }
  return <div><PageHeader title={t('nav.reminders')} sub="You control every reminder type." />
    <div className="grid gap-4 lg:grid-cols-2"><Card className="space-y-2">{sw('notify_study', 'Study reminders')}{sw('notify_goals', 'Goal reminders')}{sw('notify_vocab', 'Vocabulary review reminders')}{sw('notify_unfinished', 'Unfinished task reminders')}
      <Field label="Preferred study time"><Input type="time" value={s.preferred_study_time?.slice(0, 5) ?? ''} onChange={(e) => set({ preferred_study_time: e.target.value || null })} /></Field>
      <p className="text-xs text-slate-500">Reminders appear here and in the bell icon. Push notifications to your phone need an FCM setup by the administrator (not configured).</p>
      {perm === 'default' && <Button variant="secondary" size="sm" onClick={async () => setPerm(await Notification.requestPermission())}>Allow browser notifications</Button>}</Card>
      <Card><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold text-royal">Inbox</h3><Button size="sm" variant="ghost" onClick={readAll}>Mark all read</Button></div>
        {q.loading ? <Loading /> : !q.data?.length ? <Empty /> : <ul className="space-y-2">{q.data.map((n) => <li key={n.id} className={cn('rounded-xl p-3 text-sm', n.read_at ? 'bg-slate-50' : 'bg-mist')}><b>{n.title}</b><p>{n.body}</p><span className="text-xs text-slate-400">{new Date(n.created_at).toLocaleString()}</span></li>)}</ul>}</Card></div></div>;
}

function Bars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return <div className="flex h-36 items-end gap-1" role="img" aria-label="Bar chart">{data.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1"><div className="w-full rounded-t bg-royal" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 3 : 0 }} title={`${d.label}: ${d.value}`} /><span className="text-[9px] text-slate-400">{d.label}</span></div>)}</div>;
}
export function StatsPage() {
  const t = useT(); const { me } = useAuth();
  const q = useQuery([me?.profile.id], async () => {
    const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
    const xp = await unwrap(sb.from<Row[]>('xp_transactions').select('amount,created_at').gte('created_at', since));
    const time = await unwrap(sb.from<Row[]>('study_time').select('day,seconds'));
    const attempts = await unwrap(sb.from<Row[]>('exam_attempts').select('*').eq('status', 'graded').order('started_at'));
    const lessons = (await sb.from('student_progress').select('lesson_id', { count: 'exact', head: true })).count ?? 0;
    const mastered = (await sb.from('review_schedule').select('vocabulary_id', { count: 'exact', head: true }).eq('is_mastered', true)).count ?? 0;
    const ex = await unwrap(sb.from<Row[]>('exercise_results').select('score_percent'));
    return { xp, time, attempts, lessons, mastered, ex };
  });
  const d = q.data; const days = Array.from({ length: 14 }, (_, i) => { const x = new Date(Date.now() - (13 - i) * 864e5); return ymd(x); });
  const skills = new Map<string, number[]>(); d?.attempts.forEach((a) => Object.entries(a.score_by_skill ?? {}).forEach(([k, v]) => skills.set(k, [...(skills.get(k) ?? []), Number(v)])));
  const avg = (a: number[]) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const weakest = [...skills.entries()].sort((a, b) => avg(a[1]) - avg(b[1]))[0];
  const totalMin = Math.round((d?.time.reduce((n, r) => n + r.seconds, 0) ?? 0) / 60);
  return <div><PageHeader title={t('nav.stats')} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <><div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Study time" value={`${totalMin} min`} /><Stat label="Lessons completed" value={d!.lessons} /><Stat label="Mastered words" value={d!.mastered} /><Stat label="Exam attempts graded" value={d!.attempts.length} /></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2"><Card><h3 className="mb-3 font-semibold text-royal">XP — last 14 days</h3><Bars data={days.map((k) => ({ label: k.slice(8), value: d!.xp.filter((x) => String(x.created_at).startsWith(k)).reduce((n, x) => n + x.amount, 0) }))} /></Card>
        <Card><h3 className="mb-3 font-semibold text-royal">Study minutes — last 14 days</h3><Bars data={days.map((k) => ({ label: k.slice(8), value: Math.round((d!.time.find((x) => x.day === k)?.seconds ?? 0) / 60) }))} /></Card>
        <Card><h3 className="mb-3 font-semibold text-royal">Skill scores (exams)</h3>{skills.size ? [...skills.entries()].map(([k, v]) => <div key={k} className="mb-2"><div className="flex justify-between text-sm"><span>{k}</span><b>{avg(v)}%</b></div><ProgressBar value={avg(v)} /></div>) : <Empty>Take an exam to see skill scores.</Empty>}
          <p className="mt-2 text-xs text-slate-500">Exercise average: {d!.ex.length ? avg(d!.ex.map((x) => Number(x.score_percent))) + '%' : '–'} · Speaking analysis: not available</p></Card>
        <Card><h3 className="mb-3 font-semibold text-royal">Recommendations</h3><p className="text-sm">{weakest ? `Rule-based: your weakest skill so far is ${weakest[0]} (${avg(weakest[1])}%). Practise it next.` : 'Rule-based: complete a placement test or exam to get skill-specific advice.'}</p>
</Card>
        <Card className="lg:col-span-2"><h3 className="mb-3 font-semibold text-royal">Exam history</h3>{d!.attempts.length ? <Bars data={d!.attempts.slice(-14).map((a) => ({ label: a.exam_type[0].toUpperCase(), value: Math.round(a.score_percent) }))} /> : <Empty />}</Card></div></>}</div>;
}

export function ProPracticePage() {
  const { me } = useAuth();
  const q = useQuery([me?.profile.id,'pro-extra-tests'], async () => {
    const exercises = await unwrap(sb.from<Row[]>('exercises').select('*').eq('status','published').eq('activity_type','test').eq('pro_only',true).order('created_at',{ascending:false}));
    const ids = exercises.map(x=>x.id);
    const questions = ids.length ? await unwrap(sb.from<Row[]>('questions').select('exercise_id').eq('status','published').in('exercise_id',ids)) : [];
    return exercises.map((x): Row => ({...x,question_count:questions.filter(q=>q.exercise_id===x.id).length})).filter((x): x is Row => x.question_count>=3);
  });
  const tr_ = useTr();
  return <div><PageHeader title="Тестҳои иловагии Pro" sub="Маҷмӯи тестҳои иловагӣ барои мустаҳкам кардани дониш." />
    {q.loading ? <Loading/> : q.error ? <ErrorBox message={q.error}/> : !q.data?.length ? <Empty>Ҳоло админ тестҳои иловагиро нашр накардааст.</Empty> :
      <div className="grid gap-3 sm:grid-cols-2">{q.data.map(x=><Card key={x.id} className="flex items-center justify-between gap-3"><div><h3 className="font-semibold text-royal">{tr_(x.title_i18n)}</h3><p className="text-xs text-slate-500">{x.question_count} савол · {tr_(x.instructions_i18n)}</p></div><LinkButton size="sm" to={'/app/practice/'+x.id}>Оғоз</LinkButton></Card>)}</div>}
  </div>;
}

export function WeeklyPlanPage() {
  const { me } = useAuth(); const t = useT(); const lang = useLang();
  const ui = (tg: string, ru: string, zh: string) => lang === 'tg' ? tg : lang === 'ru' ? ru : zh;
  const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const dateKey = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const start = dateKey(monday);
  const sunday = new Date(monday); sunday.setDate(sunday.getDate() + 6);
  const end = dateKey(sunday);
  const q = useQuery([me?.profile.id, start], () => unwrap(sb.from<Row[]>('learning_path_items').select('*').gte('scheduled_for', start).lte('scheduled_for', end).order('scheduled_for')));
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return dateKey(d); });
  return <div><PageHeader title={t('nav.weeklyPlan')} sub={start + ' — ' + end} actions={<LinkButton to="/app/path" variant="secondary">{ui("Роҳи омӯзиш","Путь обучения","学习路径")}</LinkButton>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <div className="space-y-3">{days.map((day) => {
      const items = q.data?.filter((x) => x.scheduled_for === day) ?? [];
      return <Card key={day}><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold text-royal">{new Date(day + 'T12:00:00').toLocaleDateString(lang === 'tg' ? 'tg-TJ' : lang === 'ru' ? 'ru-RU' : 'zh-CN', { weekday: 'long', month: 'short', day: 'numeric' })}</h3><Badge tone="gray">{items.length} {ui('вазифа','задач','项任务')}</Badge></div>
        {!items.length ? <p className="text-sm text-slate-500">{ui('Барои ин рӯз вазифаи омӯзишӣ таъин нашудааст.','На этот день учебные задания не запланированы.','当天没有安排学习任务。')}</p> : <ul className="space-y-2">{items.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 rounded-xl bg-mist/60 px-3 py-2"><span className="min-w-0"><b className="block truncate text-sm">{x.label}</b><span className="text-xs text-slate-500">{x.item_type}</span></span>{x.item_id && (x.item_type === 'lesson' || x.item_type === 'revision') ? <LinkButton size="sm" variant="secondary" to={'/app/courses/lesson/' + x.item_id}>{ui('Кушодан','Открыть','打开')}</LinkButton> : <LinkButton size="sm" variant="secondary" to="/app/vocabulary">{ui("Кушодан","Открыть","打开")}</LinkButton>}</li>)}</ul>}
      </Card>;
    })}</div>}
  </div>;
}

export function AchievementsPage() {
  const tr_ = useTr(); const { me } = useAuth();
  const q = useQuery([me?.profile.id], async () => {
    const badges = await unwrap(sb.from<Row[]>('badges').select('*').order('code'));
    const earned = await unwrap(sb.from<Row[]>('user_badges').select('badge_id,awarded_at'));
    return { badges, earned };
  });
  const earned = new Map((q.data?.earned ?? []).map((x) => [x.badge_id, x.awarded_at]));
  return <div><PageHeader title="Achievements" sub="Collect badges by studying, completing lessons and passing exams." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.badges.length ? <Empty>No achievements have been configured yet.</Empty> :
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data.badges.map((b) => {
        const date = earned.get(b.id);
        return <Card key={b.id} className={date ? 'ring-1 ring-emerald-300' : 'opacity-75'}>
          <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-2xl">{b.icon || '🏅'}</span><div className="min-w-0"><h3 className="font-semibold text-royal">{tr_(b.name_i18n)}</h3><p className="text-xs text-slate-500">{date ? 'Earned ' + new Date(date).toLocaleDateString() : 'Not earned yet'}</p></div></div>
          <p className="mt-3 text-sm text-slate-600">{tr_(b.description_i18n)}</p>
          {date && <Badge tone="green">Earned</Badge>}
        </Card>;
      })}</div>}
  </div>;
}

export function ProfilePage() {
  const t = useT(); const tr_ = useTr(); const { me, reload, isPremium } = useAuth(); const [name, setName] = useState(me!.profile.display_name); const [bio, setBio] = useState(me!.profile.bio ?? ''); const [country, setCountry] = useState(me!.profile.country ?? ''); const [profileTheme, setProfileTheme] = useState(me!.profile.profile_theme ?? 'classic');
  const q = useQuery([me?.profile.id], async () => ({
    badges: await unwrap(sb.from<Row[]>('user_badges').select('awarded_at,badges(*)').eq('user_id', me!.profile.id).order('awarded_at')).catch(() => [] as Row[]),
    goals: (await sb.from('goals').select('id', { count: 'exact', head: true }).eq('user_id', me!.profile.id).eq('status', 'completed')).count ?? 0,
    certs: (await sb.from('certificates').select('id', { count: 'exact', head: true }).eq('user_id', me!.profile.id)).count ?? 0,
    avatar: me!.profile.avatar_path ? await sb.storage.signedUrl('avatars', me!.profile.avatar_path).then((r) => r.data) : null,
    profileCustomization: (await sb.from<Row>('app_settings').select('value').eq('key','pro.profile_customization_enabled').maybeSingle()).data?.value ?? true,
  }));
  async function save() { const r = await sb.from('profiles').update({ display_name: name.trim(), bio: bio || null, country: country || null, profile_theme: profileTheme }).eq('id', me!.profile.id); if (r.error) toast(r.error.message, 'err'); else { toast('Saved'); reload(); } }
  async function upload(file: File) {
    const head = await headBytes(file, 16);
    if (!validateImage(file.name, file.size, head, 2 * 1024 * 1024)) { toast('Use a PNG, JPG or WebP image up to 2 MB.', 'err'); return; }
    const ext = file.name.split('.').pop()!.toLowerCase(); const path = `${me!.profile.id}/avatar.${ext}`;
    const u = await sb.storage.upload('avatars', path, file, true); if (u.error) { toast(u.error.message, 'err'); return; }
    await sb.from('profiles').update({ avatar_path: path }).eq('id', me!.profile.id); reload(); q.reload();
  }
  async function priv(patch: Partial<Settings>) { const r = await sb.from('user_settings').update(patch).eq('user_id', me!.profile.id); if (r.error) toast(r.error.message, 'err'); else reload(); }
  const s = me!.settings;
  return <div><PageHeader title={t('nav.profile')} />
    <div className="grid gap-4 lg:grid-cols-3"><Card className={`text-center ${profileTheme === 'ocean' ? 'bg-sky-50' : profileTheme === 'royal' ? 'bg-violet-50' : profileTheme === 'forest' ? 'bg-emerald-50' : ''}`}><div className={`mx-auto mb-3 grid h-24 w-24 place-items-center overflow-hidden rounded-full border-4 ${profileTheme === 'ocean' ? 'border-sky-400 bg-sky-700' : profileTheme === 'royal' ? 'border-violet-400 bg-violet-800' : profileTheme === 'forest' ? 'border-emerald-400 bg-emerald-800' : 'border-royal bg-royal'} text-4xl text-white`}>{q.data?.avatar ? <img src={q.data.avatar} alt="" className="h-full w-full object-cover" /> : me!.profile.display_name[0]}</div>
      <label className="cursor-pointer text-sm text-royal underline">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
      <h2 className="mt-2 flex items-center justify-center gap-2 text-lg font-semibold text-royal">{me!.profile.display_name}{isPremium && <Badge tone="blue">♛ PRO</Badge>}</h2><p className="text-sm text-slate-500">{me!.level ? tr_(me!.level.name_i18n) : ''} · XP {me!.stats.xp_total} · Level {me!.stats.student_level} · 🔥 {me!.stats.streak_current}</p>
      <p className="mt-1 text-xs text-slate-500">Goals done {q.data?.goals ?? 0} · Certificates {q.data?.certs ?? 0}</p></Card>
      <Card className="space-y-3 lg:col-span-2"><Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></Field><Field label="Country"><Input value={country} onChange={(e) => setCountry(e.target.value)} /></Field><Field label="About"><TextArea value={bio} maxLength={300} onChange={(e) => setBio(e.target.value)} /></Field>
        {isPremium && q.data?.profileCustomization !== false ? <Field label="Ороиши профили Pro"><Select value={profileTheme} onChange={e=>setProfileTheme(e.target.value as typeof profileTheme)}><option value="classic">Classic</option><option value="ocean">Ocean</option><option value="royal">Royal</option><option value="forest">Forest</option></Select></Field> : <p className="text-xs text-slate-500">Ороиши махсуси профил барои Pro дастрас аст.</p>}
        <Button onClick={save}>{t('common.save')}</Button></Card>
      <Card><h3 className="mb-2 font-semibold text-royal">Badges</h3>{q.data?.badges.length ? <div className="flex flex-wrap gap-2">{q.data.badges.map((b, i) => <span key={i} title={tr_(b.badges?.description_i18n)} className={`rounded-full border px-3 py-1 text-sm ${b.badges?.badge_style === 'verified' ? 'border-sky-300 bg-sky-50 text-sky-700' : b.badges?.badge_style === 'royal' ? 'border-amber-300 bg-amber-50 text-amber-800' : b.badges?.badge_style === 'gradient' ? 'border-violet-300 bg-violet-50 text-violet-800' : 'border-slate-200 bg-mist text-slate-700'}`}>{b.badges?.icon} {tr_(b.badges?.name_i18n)}</span>)}</div> : <p className="text-sm text-slate-500">No badges yet.</p>}</Card>
      <Card className="space-y-2 lg:col-span-2"><h3 className="font-semibold text-royal">Privacy</h3>
        {([['privacy_leaderboard', 'Show me on leaderboards'], ['privacy_profile_visible', 'Public profile'], ['privacy_find_me', 'Let other learners find me'], ['privacy_show_badges', 'Show my badges']] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between rounded-xl bg-mist/50 px-3 py-2.5 text-sm"><span>{l}</span><input type="checkbox" className="h-5 w-5 accent-[#123B72]" checked={!!s[k]} onChange={(e) => priv({ [k]: e.target.checked })} /></label>)}</Card></div></div>;
}

export function SettingsPage() {
  const t = useT(); const lang = useLang(); const { me, reload, signOut } = useAuth(); const [pw, setPw] = useState(''); const [confirm, setConfirm] = useState('');
  async function lng(l: string) { setLang(l as never); await sb.from('user_settings').update({ ui_language: l }).eq('user_id', me!.profile.id); reload(); }
  async function prefs(patch: Partial<Settings>) { const r = await sb.from('user_settings').update(patch).eq('user_id', me!.profile.id); toast(r.error ? r.error.message : 'Saved', r.error ? 'err' : 'ok'); reload(); }
  async function changePw() { if (pw.length < 10) { toast(t('auth.minpass'), 'err'); return; } const r = await sb.auth.updatePassword(pw); toast(r.error ? r.error.message : 'Password changed', r.error ? 'err' : 'ok'); setPw(''); }
  async function del() { const r = await sb.functions.invoke('account-delete'); if (r.error) toast(errText(new Error(r.error.code ?? r.error.message)), 'err'); else { await signOut(); navigate('/'); } }
  return <div className="max-w-2xl"><PageHeader title={t('nav.settings')} />
    <div className="space-y-4"><Card className="space-y-3"><Field label="Interface language"><Select value={lang} onChange={(e) => lng(e.target.value)}>{LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}</Select></Field>
      <label className="flex items-center justify-between text-sm"><span>Show Pinyin by default</span><input type="checkbox" className="h-5 w-5 accent-[#123B72]" checked={me!.settings.show_pinyin} onChange={(e) => prefs({ show_pinyin: e.target.checked })} /></label>
      <Field label="Daily goal (minutes)"><Input type="number" min={5} max={600} defaultValue={me!.settings.daily_goal_minutes ?? ''} onBlur={(e) => prefs({ daily_goal_minutes: e.target.value ? Number(e.target.value) : null })} /></Field></Card>
      <Card className="space-y-3"><Field label={t('auth.newpass')} hint={t('auth.minpass')}><Input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field><Button variant="secondary" onClick={changePw}>Change password</Button></Card>
      <Card className="space-y-3 border border-cred/20"><h3 className="font-semibold text-cred">Delete account</h3><p className="text-sm text-slate-600">Removes your account and learning data permanently. Type DELETE to confirm.</p><Input value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Confirm" /><Button variant="danger" disabled={confirm !== 'DELETE'} onClick={del}>Delete my account</Button></Card></div></div>;
}

export function PremiumPage() {
  const t = useT(); const { me, isPremium } = useAuth(); const [busy, setBusy] = useState(false);
  const q = useQuery([me?.profile.id], async () => ({
    pays: await unwrap(sb.from<Row[]>('payments').select('*').order('created_at', { ascending: false }).limit(10)),
    url: (await unwrap(sb.from<Row>('app_settings').select('value').eq('key', 'premium.whatsapp_url').maybeSingle()))?.value as string | undefined,
    plan: await unwrap(sb.from<Row>('plans').select('*').eq('code', 'premium_30d').maybeSingle()),
    alif: (await unwrap(sb.from<Row>('app_settings').select('value').eq('key', 'premium.alif_number').maybeSingle()))?.value as string | undefined,
  }));
  async function request() {
    setBusy(true);
    try {
      const r = await unwrap(sb.rpc<{ request_code: string; amount: number; currency: string }>('request_premium'));
      const msg = `Hello! I want to activate HanYu Academy Premium (${r.amount} ${r.currency} / 30 days). Request code: ${r.request_code}. Name: ${me!.profile.display_name}. I will pay to Alif Mobi ${q.data?.alif ?? '757543300'} and send the receipt here.`;
      window.open(`${q.data?.url ?? 'https://wa.me/992757543300'}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      q.reload();
    } catch (e) { toast(errText(e), 'err'); } setBusy(false);
  }
  const pending = q.data?.pays.filter((p) => p.status === 'pending') ?? [];
  return <div className="mx-auto max-w-2xl"><PageHeader title={t('premium.title')} sub={t('premium.price')} />
    <Card className="space-y-3">{isPremium && <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">⭐ {t('premium.active')} {me?.premiumUntil ? new Date(me.premiumUntil).toLocaleDateString() : ''}</div>}
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700" data-testid="premium-steps"><li>{t('premium.step1')}</li><li>{t('premium.step2')}</li><li>{t('premium.step3')}</li><li>{t('premium.step4')}</li></ol>
      <div className="rounded-xl bg-mist p-3 text-sm"><b className="text-royal">{t('premium.alif')}:</b> <span className="font-mono text-base" data-testid="alif-number">{q.data?.alif ?? '757543300'}</span></div>
      <p className="text-sm text-slate-600">Premium: {q.data?.plan?.price_amount ?? 49} {q.data?.plan?.currency ?? 'TJS'} / 30 days · <b>all video lessons, homework and direct admin chat</b>. Premium never skips exams.</p>
      <Button variant="red" size="lg" disabled={busy} onClick={request}>{t('common.getpremium')} — {t('premium.whatsapp')}</Button></Card>
    <h2 className="mb-2 mt-6 font-semibold text-royal">{t('premium.pending')} ({pending.length})</h2>
    {q.data?.pays.length ? <div className="space-y-2">{q.data.pays.map((p) => <Card key={p.id} className="flex items-center justify-between !p-3"><span className="font-mono text-sm">{p.request_code}</span><span className="text-sm text-slate-500">{new Date(p.created_at).toLocaleDateString()}</span><Badge tone={p.status === 'verified' ? 'green' : p.status === 'pending' ? 'blue' : 'red'}>{p.status}</Badge></Card>)}</div> : <Empty />}</div>;
}

export function LeaderboardPage() {
  const t = useT(); const lang = useLang(); const levels = useLevels(); const [scope, setScope] = useState('global');
  const ui = (tg: string, ru: string, zh: string) => lang === 'tg' ? tg : lang === 'ru' ? ru : zh;
  const q = useQuery([scope], () => unwrap(sb.rpc<Row[]>('get_leaderboard', { p_scope: scope === 'global' ? 'global' : 'hsk', p_level: scope === 'global' ? null : Number(scope) })));
  return <div><PageHeader title={t('nav.leaderboard')} sub={ui('Дар рейтинг танҳо хонандагоне нишон дода мешаванд, ки намоиши худро дар Профил → Махфият фаъол кардаанд. XP аз ҷониби сервер ҳисоб мешавад.','В рейтинге отображаются ученики, разрешившие показ профиля в разделе Профиль → Конфиденциальность. XP начисляется сервером.','排行榜仅显示在“个人资料 → 隐私”中允许展示的学生。XP 由服务器计算。')} actions={<Select aria-label={ui('Намуди рейтинг','Тип рейтинга','排行榜类型')} value={scope} onChange={(e) => setScope(e.target.value)}><option value="global">{ui('Умумӣ','Общий','全球')}</option>{levels.data?.map((l) => <option key={l.id} value={l.level}>HSK {l.level}</option>)}</Select>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.length ? <Empty>{ui('Ҳоло дар ин рейтинг хонандае нест.','В этом рейтинге пока нет учеников.','当前排行榜暂无学生。')}</Empty> : <Card className="!p-2"><ol>{q.data.map((r) => <li key={r.rank} className={cn('flex items-center justify-between rounded-xl px-3 py-2', r.is_me && 'bg-mist')}><span className="flex min-w-0 items-center gap-2"><b className="inline-block w-7 text-center text-royal">{r.rank===1?'🥇':r.rank===2?'🥈':r.rank===3?'🥉':r.rank}</b><span className="truncate">{r.display_name}</span> {r.is_me && <Badge>{ui('Шумо','Вы','你')}</Badge>}</span><b className="shrink-0">{r.xp} XP</b></li>)}</ol></Card>}</div>;
}
