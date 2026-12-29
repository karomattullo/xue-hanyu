import { useState } from 'react';
import { Link, Switch, usePath, type RouteDef } from '../../lib/router';
import { sb, unwrap } from '../../lib/supabase';
import { toast, useQuery } from '../../lib/query';

import { useAuth } from '../../lib/auth';
import { Badge, Button, Card, Empty, ErrorBox, Input, Loading, LinkButton, PageHeader, Select, Stat, Table, Tabs, cn } from '../../components/ui';
import { Logo } from '../../app/chrome';
import { AdminCrud, R } from './crud';
import { GradingAdmin, HomeworkReview, ImportAdmin, PresentationsAdmin } from './content';
import { AdminRewards } from './rewards';
import type { Row } from '../../types';

const dt = (s?: string | null) => (s ? new Date(s).toLocaleString() : '–');

function AdminChat() {
  const [selected, setSelected] = useState(''); const [body, setBody] = useState('');
  const q = useQuery(['admin-chat-inbox'], async () => {
    const messages = await unwrap(sb.from<Row[]>('admin_chat_messages').select('*').order('created_at').limit(1000));
    const ids = [...new Set(messages.map((m) => m.user_id))];
    const profiles = ids.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id', ids)) : [];
    return { messages, profiles };
  });
  const threads = [...new Set((q.data?.messages ?? []).map((m) => m.user_id))].map((id) => ({
    id, profile: q.data?.profiles.find((x) => x.id === id),
    latest: [...(q.data?.messages ?? [])].reverse().find((m) => m.user_id === id),
  })).sort((x, y) => (y.latest?.created_at ?? '').localeCompare(x.latest?.created_at ?? ''));
  const activeId = selected || threads[0]?.id || '';
  const messages = (q.data?.messages ?? []).filter((m) => m.user_id === activeId);
  async function send() {
    const message = body.trim(); if (!message || !activeId) return;
    const r = await sb.rpc('admin_reply_message', { p_user: activeId, p_body: message });
    if (r.error) toast(r.error.message, 'err'); else { setBody(''); q.reload(); }
  }
  return <div><PageHeader title="Direct admin chat" sub="Messages from active Pro students." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !threads.length ? <Empty>No messages yet.</Empty> :
      <div className="grid gap-3 lg:grid-cols-[250px_1fr]"><Card className="space-y-2">{threads.map((t) => <button key={t.id} onClick={() => setSelected(t.id)} className={'w-full rounded-xl p-3 text-left ' + (activeId === t.id ? 'bg-mist ring-1 ring-royal/20' : 'hover:bg-mist/60')}><b className="block truncate text-sm text-royal">{t.profile?.display_name ?? 'Student'}</b><span className="block truncate text-xs text-slate-500">{t.latest?.body ?? ''}</span></button>)}</Card>
        <Card><div className="max-h-[55vh] space-y-3 overflow-y-auto">{messages.map((m) => <div key={m.id} className={'flex ' + (m.sender_role === 'admin' ? 'justify-end' : 'justify-start')}><div className={'max-w-[85%] rounded-2xl px-4 py-3 ' + (m.sender_role === 'admin' ? 'bg-royal text-white' : 'bg-mist text-ink')}><p className="whitespace-pre-wrap text-sm">{m.body}</p><p className={'mt-1 text-[10px] ' + (m.sender_role === 'admin' ? 'text-white/65' : 'text-slate-400')}>{new Date(m.created_at).toLocaleString()}</p></div></div>)}</div>
          <div className="mt-4 space-y-2"><textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={3} placeholder="Reply to student…" className="w-full rounded-xl border border-royal/15 p-3 text-sm outline-none focus:border-royal"/><Button className="w-full" disabled={!body.trim()} onClick={send}>Send reply</Button></div></Card>
      </div>}
  </div>;
}

function HomeworkHub() {
  const [tab,setTab]=useState('assignments');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{id:'assignments',label:'Assignments'},{id:'review',label:'Student submissions'}]}/>
    {tab==='review' ? <HomeworkReview/> : <AdminCrud res={R.homework!}/>}
  </div>;
}
function Dashboard() {
  const q = useQuery(['stats'], async () => ({
    s: await unwrap(sb.rpc<Row>('admin_stats')),
    un: (await sb.from('app_settings').select('key', { count: 'exact', head: true }).eq('is_confirmed', false)).count ?? 0,
    up: (await sb.from('access_policies').select('module', { count: 'exact', head: true }).eq('is_confirmed', false)).count ?? 0,
  }));
  if (q.loading) return <Loading />; if (q.error) return <ErrorBox message={q.error} />;
  const s = q.data!.s;
  return <div><PageHeader title="Dashboard" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Students" value={s.students} /><Stat label="Active Premium" value={s.active_premium} /><Stat label="Pending payments" value={s.pending_payments} /><Stat label="Published lessons" value={s.lessons_published} /><Stat label="Exam attempts (7d)" value={s.attempts_last_7d} /><Stat label="Open reports" value={s.open_reports} /><Stat label="Answers to grade" value={s.ungraded_answers} /></div>
    {(q.data!.un > 0 || q.data!.up > 0) && <Card className="mt-4 bg-cred/5 ring-cred/20"><b className="text-cred">Decisions pending</b><p className="text-sm">{q.data!.un} settings and {q.data!.up} access-policy defaults are placeholders (not confirmed). Review them in <Link to="/admin/settings" className="underline">Settings</Link> before launch.</p></Card>}
    {s.demo_rows > 0 && <Card className="mt-4"><b className="text-royal">DEMO content present</b> <span className="text-sm text-slate-600">({s.demo_rows} rows) — remove it under Content import before launch.</span></Card>}
</div>;
}

function Students() {
  const [text, setText] = useState('');
  const q = useQuery(['students'], () => unwrap(sb.rpc<Row[]>('admin_list_students')));
  const list = (q.data ?? []).filter((s) => !text || `${s.display_name} ${s.email}`.toLowerCase().includes(text.toLowerCase()));
  return <div><PageHeader title="Students" actions={<Input placeholder="Search name or email" value={text} onChange={(e) => setText(e.target.value)} />} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !list.length ? <Empty /> : <Table head={['Name', 'Email', 'HSK', 'XP', 'Premium until', 'Joined']}>{list.map((s) => <tr key={s.id}><td className="px-3 py-2">{s.display_name}</td><td className="px-3 py-2">{s.email}</td><td className="px-3 py-2">{s.hsk_level}</td><td className="px-3 py-2">{s.xp}</td><td className="px-3 py-2">{s.premium_until ? <Badge tone="green">{new Date(s.premium_until).toLocaleDateString()}</Badge> : '–'}</td><td className="px-3 py-2">{new Date(s.created_at).toLocaleDateString()}</td></tr>)}</Table>}</div>;
}

function Payments() {
  const [f, setF] = useState('pending');
  const q = useQuery([f], async () => {
    let b = sb.from<Row[]>('payments').select('*').order('created_at', { ascending: false }).limit(200); if (f) b = b.eq('status', f);
    const pays = await unwrap(b); const pr = pays.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id', [...new Set(pays.map((p) => p.user_id))])) : [];
    return pays.map((p): Row => ({ ...p, name: pr.find((x) => x.id === p.user_id)?.display_name }));
  });
  async function act(p: Row, kind: 'activate' | 'reject') {
    try {
      if (kind === 'activate') { if (!confirm(`Activate 30 days of Premium for ${p.name}? Make sure you have verified the receipt (${p.request_code}).`)) return; await unwrap(sb.rpc('admin_activate_subscription', { p_payment: p.id })); toast('Premium activated'); }
      else { const note = prompt('Reason for rejecting?') ?? ''; await unwrap(sb.rpc('admin_reject_payment', { p_payment: p.id, p_note: note })); toast('Rejected'); }
      q.reload();
    } catch (e) { toast((e as Error).message === 'ALREADY_ACTIVE' ? 'This student already has an active subscription — revoke it first (renewal rule not decided yet).' : (e as Error).message, 'err'); }
  }
  return <div><PageHeader title="Payments" sub="Students pay via WhatsApp. Verify the receipt, then activate." actions={<Select value={f} onChange={(e) => setF(e.target.value)}><option value="">All</option><option>pending</option><option>verified</option><option>rejected</option></Select>} />
    {q.loading ? <Loading /> : !q.data?.length ? <Empty /> : <Table head={['Code', 'Student', 'Amount', 'Requested', 'Status', '']}>{q.data.map((p) => <tr key={p.id}><td className="px-3 py-2 font-mono">{p.request_code}</td><td className="px-3 py-2">{p.name}</td><td className="px-3 py-2">{p.amount} {p.currency}</td><td className="px-3 py-2">{dt(p.created_at)}</td><td className="px-3 py-2"><Badge tone={p.status === 'verified' ? 'green' : p.status === 'pending' ? 'blue' : 'red'}>{p.status}</Badge></td>
      <td className="whitespace-nowrap px-3 py-2 text-right">{p.status === 'pending' && <><Button size="sm" onClick={() => act(p, 'activate')}>Verify &amp; activate</Button> <Button size="sm" variant="danger" onClick={() => act(p, 'reject')}>Reject</Button></>}</td></tr>)}</Table>}</div>;
}

function Subscriptions() {
  const q = useQuery(['subs'], async () => { const s = await unwrap(sb.from<Row[]>('subscriptions').select('*').order('created_at', { ascending: false }).limit(200)); const pr = s.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id', [...new Set(s.map((x) => x.user_id))])) : []; return s.map((x): Row => ({ ...x, name: pr.find((p) => p.id === x.user_id)?.display_name })); });
  async function revoke(s: Row) { const reason = prompt('Reason for revoking?'); if (reason === null) return; try { await unwrap(sb.rpc('admin_revoke_subscription', { p_sub: s.id, p_reason: reason })); toast('Revoked'); q.reload(); } catch (e) { toast((e as Error).message, 'err'); } }
  return <div><PageHeader title="Subscriptions" />{q.loading ? <Loading /> : !q.data?.length ? <Empty /> : <Table head={['Student', 'Starts', 'Ends', 'Status', '']}>{q.data.map((s) => { const live = s.status === 'active' && new Date(s.ends_at) > new Date(); return <tr key={s.id}><td className="px-3 py-2">{s.name}</td><td className="px-3 py-2">{dt(s.starts_at)}</td><td className="px-3 py-2">{dt(s.ends_at)}</td><td className="px-3 py-2"><Badge tone={live ? 'green' : 'gray'}>{s.status === 'revoked' ? 'revoked' : live ? 'active' : 'expired'}</Badge></td><td className="px-3 py-2 text-right">{live && <Button size="sm" variant="danger" onClick={() => revoke(s)}>Revoke</Button>}</td></tr>; })}</Table>}</div>;
}

function Moderation() {
  const q = useQuery(['reports'], async () => {
    const rs = await unwrap(sb.from<Row[]>('community_reports').select('*').eq('status', 'open').order('created_at'));
    return Promise.all(rs.map(async (r): Promise<Row> => ({ ...r, target: await unwrap(sb.from<Row>(r.target_type === 'post' ? 'community_posts' : 'community_comments').select('*').eq('id', r.target_id).maybeSingle()) })));
  });
  async function act(r: Row, status: string) { try { await unwrap(sb.rpc('admin_moderate', { p_type: r.target_type, p_id: r.target_id, p_status: status, p_report: r.id })); toast('Done'); q.reload(); } catch (e) { toast((e as Error).message, 'err'); } }
  return <div><PageHeader title="Community moderation" />{q.loading ? <Loading /> : !q.data?.length ? <Empty>No open reports.</Empty> : <div className="space-y-3">{q.data.map((r) => <Card key={r.id}><Badge tone="red">{r.target_type}</Badge> <span className="text-sm text-slate-500">reported: “{r.reason}”</span><p className="my-2 whitespace-pre-wrap rounded-xl bg-mist/60 p-3 text-sm">{r.target?.title ? <b>{r.target.title}<br /></b> : null}{r.target?.body ?? '(content deleted)'}</p><div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => act(r, 'visible')}>Keep (dismiss)</Button><Button size="sm" variant="secondary" onClick={() => act(r, 'hidden')}>Hide</Button><Button size="sm" variant="danger" onClick={() => act(r, 'removed')}>Remove</Button></div></Card>)}</div>}</div>;
}

function Audit() {
  const q = useQuery(['audit'], () => unwrap(sb.from<Row[]>('audit_logs').select('*').order('created_at', { ascending: false }).limit(200)));
  return <div><PageHeader title="Audit log" sub="Append-only record of privileged actions." />{q.loading ? <Loading /> : !q.data?.length ? <Empty /> : <Table head={['When', 'Action', 'Entity', 'Detail']}>{q.data.map((a) => <tr key={a.id}><td className="whitespace-nowrap px-3 py-2">{dt(a.created_at)}</td><td className="px-3 py-2">{a.action}</td><td className="px-3 py-2">{a.entity_type} {a.entity_id}</td><td className="max-w-xs truncate px-3 py-2 font-mono text-xs">{JSON.stringify(a.detail)}</td></tr>)}</Table>}</div>;
}

function Analytics() {
  const q = useQuery(['analytics'], async () => {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    return { users: await unwrap(sb.from<Row[]>('profiles').select('created_at').gte('created_at', since)), att: await unwrap(sb.from<Row[]>('exam_attempts').select('exam_type,passed,status').gte('started_at', since)), prog: await unwrap(sb.from<Row[]>('student_progress').select('completed_at').gte('completed_at', since)) };
  });
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10));
  const bars = (rows: Row[], key: string) => { const max = Math.max(1, ...days.map((d) => rows.filter((r) => String(r[key]).startsWith(d)).length)); return <div className="flex h-28 items-end gap-0.5" role="img" aria-label="chart">{days.map((d) => { const n = rows.filter((r) => String(r[key]).startsWith(d)).length; return <div key={d} title={`${d}: ${n}`} className="flex-1 rounded-t bg-royal" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 3 : 0 }} />; })}</div>; };
  if (q.loading) return <Loading />; if (q.error) return <ErrorBox message={q.error} />;
  const d = q.data!; const finals = d.att.filter((a) => a.exam_type === 'final' && a.status === 'graded');
  return <div><PageHeader title="Analytics (last 30 days)" /><div className="grid gap-4 lg:grid-cols-2"><Card><h3 className="mb-2 font-semibold text-royal">New students per day ({d.users.length})</h3>{bars(d.users, 'created_at')}</Card><Card><h3 className="mb-2 font-semibold text-royal">Lessons completed per day ({d.prog.length})</h3>{bars(d.prog, 'completed_at')}</Card>
    <Card><h3 className="mb-2 font-semibold text-royal">Exams</h3><p className="text-sm">Attempts: <b>{d.att.length}</b> · Final exams graded: <b>{finals.length}</b> · pass rate: <b>{finals.length ? Math.round((finals.filter((a) => a.passed).length * 100) / finals.length) + '%' : '–'}</b></p></Card></div></div>;
}

function Paths() {
  const q = useQuery(['paths'], async () => { const ps = await unwrap(sb.from<Row[]>('learning_paths').select('*').order('created_at', { ascending: false }).limit(100)); const pr = ps.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id', [...new Set(ps.map((p) => p.user_id))])) : []; const lp = await unwrap(sb.from<Row[]>('learning_profiles').select('*')); return { ps: ps.map((p): Row => ({ ...p, name: pr.find((x) => x.id === p.user_id)?.display_name })), lp }; });
  return <div><PageHeader title="Learning paths" sub="Paths are generated per student from placement results and progress. Rules (XP, placement accuracy) are configured in Settings." />
    {q.loading ? <Loading /> : !q.data?.ps.length ? <Empty /> : <Table head={['Student', 'Status', 'Generated by', 'Created', 'Estimated level']}>{q.data.ps.map((p) => <tr key={p.id}><td className="px-3 py-2">{p.name}</td><td className="px-3 py-2">{p.status}</td><td className="px-3 py-2">{p.generated_by}</td><td className="px-3 py-2">{dt(p.created_at)}</td><td className="px-3 py-2">{q.data!.lp.find((x) => x.user_id === p.user_id)?.estimated_level ?? '–'}</td></tr>)}</Table>}</div>;
}

function SettingsHub() {
  const [tab, setTab] = useState('settings');
  const tabs = [['settings', 'App settings'], ['policies', 'Access policies'], ['plans', 'Plans'], ['levels', 'HSK levels'], ['studentLevels', 'Student levels'], ['badges', 'Badges'], ['groups', 'Community groups']];
  return <div><Tabs value={tab} onChange={setTab} tabs={tabs.map(([id, label]) => ({ id: id!, label: label! }))} /><AdminCrud key={tab} res={R[tab]!} /></div>;
}
function ExamsHub() {
  const [tab, setTab] = useState('blueprints');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{ id: 'blueprints', label: 'Blueprints' }, { id: 'questions', label: 'Questions' }, { id: 'exercises', label: 'Exercises' }, { id: 'grading', label: 'Grading' }]} />{tab === 'grading' ? <GradingAdmin /> : <AdminCrud key={tab} res={R[tab]!} />}</div>;
}
function CoursesHub() {
  const [tab, setTab] = useState('levels');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{ id: 'levels', label: 'HSK levels' }, { id: 'courses', label: 'Courses' }, { id: 'units', label: 'Units' }, { id: 'lessons', label: 'Lessons' }]} /><AdminCrud key={tab} res={R[tab]!} /></div>;
}
function LanguageHub() {
  const [tab, setTab] = useState('dictionary');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{ id: 'dictionary', label: 'Dictionary' }, { id: 'characters', label: 'Characters' }]} /><AdminCrud key={tab} res={R[tab]!} /></div>;
}
function LibraryHub() {
  const [tab, setTab] = useState('library');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{ id: 'library', label: 'Books & items' }, { id: 'libraryAssets', label: 'PDF files' }, { id: 'libraryTexts', label: 'Reading texts' }]} /><AdminCrud key={tab} res={R[tab]!} /></div>;
}
function MediaHub() {
  const [tab, setTab] = useState('culture');
  return <div><Tabs value={tab} onChange={setTab} tabs={[{ id: 'culture', label: 'Culture articles' }, { id: 'cultureBodies', label: 'Culture text' }]} /><AdminCrud key={tab} res={R[tab]!} /></div>;
}

const NAVA: { to: string; label: string; icon: string }[] = [
  { to: '/admin', label: 'Dashboard', icon: '📊' }, { to: '/admin/students', label: 'Students', icon: '👥' }, { to: '/admin/chat', label: 'Direct chat', icon: '💬' }, { to: '/admin/homework', label: 'Homework', icon: '📘' }, { to: '/admin/courses', label: 'Courses & HSK', icon: '📚' }, { to: '/admin/grammar', label: 'Grammar', icon: '🧩' },
  { to: '/admin/vocabulary', label: 'Vocabulary', icon: '🔤' }, { to: '/admin/language', label: 'Dictionary & 汉字', icon: '🔍' }, { to: '/admin/videos', label: 'Video lessons', icon: '🎬' }, { to: '/admin/library', label: 'Library', icon: '📖' }, { to: '/admin/media', label: 'Culture', icon: '🏛️' },
  { to: '/admin/exams', label: 'Exercises & Exams', icon: '📝' }, { to: '/admin/presentations', label: 'Presentations', icon: '🖼️' }, { to: '/admin/paths', label: 'Learning paths', icon: '🧭' },
  { to: '/admin/payments', label: 'Payments', icon: '💳' }, { to: '/admin/subscriptions', label: 'Subscriptions', icon: '⭐' }, { to: '/admin/moderation', label: 'Community', icon: '💬' }, { to: '/admin/analytics', label: 'Analytics', icon: '📈' },
  { to: '/admin/import', label: 'Content import', icon: '⬆️' }, { to: '/admin/audit', label: 'Audit log', icon: '🧾' }, { to: '/admin/rewards', label: 'Rewards & Pro', icon: '🎁' }, { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
];
const routes: RouteDef[] = [
  { path: '/admin', render: () => <Dashboard /> }, { path: '/admin/students', render: () => <Students /> }, { path: '/admin/chat', render: () => <AdminChat /> }, { path: '/admin/homework', render: () => <HomeworkHub /> }, { path: '/admin/courses', render: () => <CoursesHub /> },
  { path: '/admin/grammar', render: () => <AdminCrud res={R.grammar!} /> }, { path: '/admin/vocabulary', render: () => <AdminCrud res={R.vocabulary!} /> }, { path: '/admin/language', render: () => <LanguageHub /> },
  { path: '/admin/videos', render: () => <AdminCrud res={R.videos!} /> }, { path: '/admin/library', render: () => <LibraryHub /> }, { path: '/admin/media', render: () => <MediaHub /> }, { path: '/admin/exams', render: () => <ExamsHub /> },
  { path: '/admin/presentations', render: () => <PresentationsAdmin /> }, { path: '/admin/paths', render: () => <Paths /> },
  { path: '/admin/payments', render: () => <Payments /> }, { path: '/admin/subscriptions', render: () => <Subscriptions /> }, { path: '/admin/moderation', render: () => <Moderation /> },
  { path: '/admin/analytics', render: () => <Analytics /> }, { path: '/admin/import', render: () => <ImportAdmin /> }, { path: '/admin/audit', render: () => <Audit /> }, { path: '/admin/rewards', render: () => <AdminRewards /> }, { path: '/admin/settings', render: () => <SettingsHub /> },
];

export default function AdminApp() {
  const path = usePath(); const { signOut } = useAuth();
  const groups = [
    { title: 'Overview', items: NAVA.slice(0, 3) },
    { title: 'Learning content', items: NAVA.slice(3, 13) },
    { title: 'Students & revenue', items: NAVA.slice(13, 16) },
    { title: 'Reports & system', items: NAVA.slice(16) },
  ];
  const active = NAVA.find((n) => (n.to === '/admin' ? path === '/admin' : path.startsWith(n.to)));
  return <div className="hy-app hy-premium-refresh min-h-screen bg-[#f4f7fc] text-ink"><header className="hy-topbar sticky top-0 z-30 flex items-center justify-between gap-3 px-3 py-3 sm:px-6"><div className="flex min-w-0 items-center gap-3"><Logo compact/><span className="hidden rounded-full bg-[#edf4ff] px-3 py-1.5 text-xs font-semibold text-royal sm:inline-flex">Admin workspace</span><Badge tone="red">Super Admin</Badge></div><div className="flex shrink-0 items-center gap-2"><LinkButton to="/app" variant="secondary" size="sm">Student view</LinkButton><Button size="sm" variant="ghost" onClick={() => signOut()}>Log out</Button></div></header>
    <div className="mx-auto flex max-w-[1500px] gap-5 px-3 py-5 sm:px-6 lg:px-8 lg:py-6"><aside aria-label="Admin" className="hy-sidebar sticky top-[82px] hidden h-[calc(100vh-100px)] w-[260px] shrink-0 flex-col overflow-y-auto rounded-[22px] border border-royal/10 bg-white p-3 lg:flex"><div className="mb-3 rounded-2xl bg-[#f0f5ff] p-4"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">XUE HANYU · 汉语</p><p className="mt-1 text-sm font-semibold text-royal">Administration</p><p className="mt-1 text-xs text-slate-500">Manage learning platform</p></div>{groups.map((g) => <section key={g.title} className="mb-4"><h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">{g.title}</h2>{g.items.map((n) => <Link key={n.to} to={n.to} aria-current={active?.to===n.to?'page':undefined} className={cn('mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all', (n.to === '/admin' ? path === '/admin' : path.startsWith(n.to)) ? 'bg-royal text-white shadow-lg shadow-royal/15' : 'text-slate-600 hover:bg-[#edf3fb] hover:text-royal')}><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-black/5 text-sm">{n.icon}</span>{n.label}</Link>)}</section>)}</aside>
      <main className="hy-main min-w-0 flex-1"><div className="mb-4 flex items-center justify-between rounded-2xl border border-royal/10 bg-white px-4 py-3 shadow-sm"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Admin panel</p><p className="text-sm font-semibold text-royal">{active?.label ?? 'Administration'}</p></div><div className="lg:hidden"><Select aria-label="Admin section" value={active?.to ?? '/admin'} onChange={(e) => { history.pushState(null, '', e.target.value); window.dispatchEvent(new Event('hy:nav')); }}>{NAVA.map((n) => <option key={n.to} value={n.to}>{n.label}</option>)}</Select></div></div><Switch routes={routes} fallback={<Empty>Not found</Empty>} /></main></div></div>;
}
