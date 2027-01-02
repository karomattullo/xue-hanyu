import { useEffect, useState } from 'react';
import { Link, Switch, usePath, type RouteDef } from '../../lib/router';
import { sb, unwrap } from '../../lib/supabase';
import { toast, useQuery } from '../../lib/query';

import { useAuth } from '../../lib/auth';
import { useLang, adminText } from '../../lib/i18n';
import { Badge, Button, Card, Empty, ErrorBox, Input, Loading, LinkButton, PageHeader, Select, Stat, Table, Tabs, cn } from '../../components/ui';
import { Logo, LangSwitch } from '../../app/chrome';
import { AdminCrud, R } from './crud';
import { GradingAdmin, HomeworkReview, ImportAdmin, PresentationsAdmin, SentencePinyinReview } from './content';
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
  return <div><PageHeader title={adminText("Community moderation")} />{q.loading ? <Loading /> : !q.data?.length ? <Empty>{adminText("No open reports.")}</Empty> : <div className="space-y-3">{q.data.map((r) => <Card key={r.id}><Badge tone="red">{r.target_type}</Badge> <span className="text-sm text-slate-500">reported: “{r.reason}”</span><p className="my-2 whitespace-pre-wrap rounded-xl bg-mist/60 p-3 text-sm">{r.target?.title ? <b>{r.target.title}<br /></b> : null}{r.target?.body ?? '(content deleted)'}</p><div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => act(r, 'visible')}>{adminText("Keep (dismiss)")}</Button><Button size="sm" variant="secondary" onClick={() => act(r, 'hidden')}>{adminText("Hide")}</Button><Button size="sm" variant="danger" onClick={() => act(r, 'removed')}>{adminText("Remove")}</Button></div></Card>)}</div>}</div>;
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
  return <div><PageHeader title={adminText("Analytics (last 30 days)")} /><div className="grid gap-4 lg:grid-cols-2"><Card><h3 className="mb-2 font-semibold text-royal">{adminText("New students per day")} ({d.users.length})</h3>{bars(d.users, 'created_at')}</Card><Card><h3 className="mb-2 font-semibold text-royal">{adminText("Lessons completed per day")} ({d.prog.length})</h3>{bars(d.prog, 'completed_at')}</Card>
    <Card><h3 className="mb-2 font-semibold text-royal">{adminText("Exams")}</h3><p className="text-sm">{adminText("Attempts:")} <b>{d.att.length}</b> · Final exams graded: <b>{finals.length}</b> · pass rate: <b>{finals.length ? Math.round((finals.filter((a) => a.passed).length * 100) / finals.length) + '%' : '–'}</b></p></Card></div></div>;
}

function Paths() {
  const q = useQuery(['paths'], async () => { const ps = await unwrap(sb.from<Row[]>('learning_paths').select('*').order('created_at', { ascending: false }).limit(100)); const pr = ps.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id', [...new Set(ps.map((p) => p.user_id))])) : []; const lp = await unwrap(sb.from<Row[]>('learning_profiles').select('*')); return { ps: ps.map((p): Row => ({ ...p, name: pr.find((x) => x.id === p.user_id)?.display_name })), lp }; });
  return <div><PageHeader title="Learning paths" sub="Paths are generated per student from placement results and progress. Rules (XP, placement accuracy) are configured in Settings." />
    {q.loading ? <Loading /> : !q.data?.ps.length ? <Empty /> : <Table head={['Student', 'Status', 'Generated by', 'Created', 'Estimated level']}>{q.data.ps.map((p) => <tr key={p.id}><td className="px-3 py-2">{p.name}</td><td className="px-3 py-2">{p.status}</td><td className="px-3 py-2">{p.generated_by}</td><td className="px-3 py-2">{dt(p.created_at)}</td><td className="px-3 py-2">{q.data!.lp.find((x) => x.user_id === p.user_id)?.estimated_level ?? '–'}</td></tr>)}</Table>}</div>;
}


type BannerConfig = { enabled:boolean; image_url:string; title:string; subtitle:string; button_label:string; button_url:string; eyebrow:string };
const DEFAULT_BANNER: BannerConfig = { enabled:true, image_url:'', eyebrow:'HAN YU ACADEMY · 学汉语', title:'学汉语', subtitle:'Забони чинӣ — калиди имкониятҳои нав!', button_label:'Оғози дарс', button_url:'/auth/register' };
function BannerManager() {
  const lang = useLang();
  const tx = (value: string) => adminText(value, lang);
  const [v,setV]=useState<BannerConfig>(DEFAULT_BANNER);
  const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false); const [uploading,setUploading]=useState(false); const [error,setError]=useState('');
  useEffect(() => { let live=true; (async()=>{const {data,error}=await sb.from('app_settings').select('value').eq('key','site.banner').maybeSingle(); if(!live)return; if(error)setError(error.message); else if(data?.value)setV({...DEFAULT_BANNER,...(data.value as Partial<BannerConfig>)}); setLoading(false);})(); return ()=>{live=false}; }, []);
  const set=(key:keyof BannerConfig,value:string|boolean)=>setV(old=>({...old,[key]:value}));
  async function uploadImage(file?:File){
    if(!file)return;
    setError('');
    if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){setError(tx('Choose a JPG, PNG, WEBP or GIF image.'));return;}
    if(file.size>5*1024*1024){setError(tx('Image must be 5 MB or smaller.'));return;}
    setUploading(true);
    try{
      const ext=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];
      const path='homepage/'+crypto.randomUUID()+'.'+ext;
      const {error}=await sb.storage.upload('site-banners',path,file);
      if(error)throw new Error(error.message);
      const {config}=await import('../../lib/config');
      set('image_url',config.url+'/storage/v1/object/public/site-banners/'+path);
      toast(tx('Image uploaded. Save the banner to publish it.'));
    }catch(e){const msg=e instanceof Error?e.message:tx('Image upload failed');setError(msg);toast(msg,'err');}
    finally{setUploading(false);}
  }
  async function save(){setSaving(true);setError('');try{const {error}=await sb.from('app_settings').upsert({key:'site.banner',value:v,is_confirmed:true,description:'Public homepage hero banner settings'},{onConflict:'key'});if(error)throw error;toast('Banner settings saved');}catch(e){const msg=e instanceof Error?e.message:'Could not save banner';setError(msg);toast(msg,'err');}finally{setSaving(false);}}
  if(loading)return <Loading/>;
  return <div className="space-y-4"><PageHeader title="Homepage banner" sub="Change the main banner shown on the public Xue Hanyu homepage."/>
    <Card className="space-y-4"><div className="flex items-center justify-between gap-3"><div><b className="text-sm text-royal">{tx('Banner visibility')}</b><p className="text-xs text-slate-500">{tx('Turn the homepage hero banner on or off.')}</p></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.enabled} onChange={e=>set('enabled',e.target.checked)}/> {tx('Enabled')}</label></div>
    <div className="grid gap-3 md:grid-cols-2"><div className="space-y-2"><label className="block space-y-1 text-xs font-semibold text-slate-600">{tx('Upload banner image')}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={e=>{const f=e.target.files?.[0];void uploadImage(f);e.currentTarget.value='';}} className="block w-full rounded-xl border border-royal/15 bg-white p-2 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-royal file:px-3 file:py-2 file:text-white"/></label><p className="text-[11px] text-slate-500">{uploading?tx('Uploading image…'):tx('JPG, PNG, WEBP or GIF · maximum 5 MB')}</p><label className="block space-y-1 text-xs font-semibold text-slate-600">{tx('Image URL')}<input value={v.image_url} onChange={e=>set('image_url',e.target.value)} placeholder="https://.../banner.jpg" className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label></div>
    <label className="block space-y-1 text-xs font-semibold text-slate-600">{tx('Small heading')}<input value={v.eyebrow} onChange={e=>set('eyebrow',e.target.value)} className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label>
    <label className="block space-y-1 text-xs font-semibold text-slate-600">{tx('Main title')}<input value={v.title} onChange={e=>set('title',e.target.value)} className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label>
    <label className="block space-y-1 text-xs font-semibold text-slate-600">{tx('Button text')}<input value={v.button_label} onChange={e=>set('button_label',e.target.value)} className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label>
    <label className="block space-y-1 text-xs font-semibold text-slate-600 md:col-span-2">{tx('Subtitle')}<textarea value={v.subtitle} onChange={e=>set('subtitle',e.target.value)} rows={2} className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label>
    <label className="block space-y-1 text-xs font-semibold text-slate-600 md:col-span-2">{tx('Button link')}<input value={v.button_url} onChange={e=>set('button_url',e.target.value)} placeholder="/auth/register" className="w-full rounded-xl border border-royal/15 p-3 text-sm font-normal"/></label></div>
    {v.image_url&&<div><p className="mb-2 text-xs font-semibold text-slate-500">{tx('Image preview')}</p><img src={v.image_url} alt="Banner preview" className="max-h-64 w-full rounded-2xl object-cover" onError={()=>setError('The image URL could not be loaded. Check the address.')}/></div>}
    {error&&<ErrorBox message={error}/>}<div className="flex justify-end"><Button onClick={save} disabled={saving}>{saving?tx('Saving…'):tx('Save banner')}</Button></div></Card>
  </div>;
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
  { to: '/admin', label: 'Dashboard', icon: 'chart' }, { to: '/admin/banner', label: 'Homepage banner', icon: 'image' }, { to: '/admin/students', label: 'Students', icon: 'users' }, { to: '/admin/chat', label: 'Direct chat', icon: 'message' }, { to: '/admin/homework', label: 'Homework', icon: 'book' }, { to: '/admin/courses', label: 'Courses & HSK', icon: 'book' }, { to: '/admin/grammar', label: 'Grammar', icon: 'grammar' },
  { to: '/admin/vocabulary', label: 'Vocabulary', icon: 'text' }, { to: '/admin/language', label: 'Dictionary & 汉字', icon: 'search' }, { to: '/admin/pinyin-review', label: 'Sentence pinyin review', icon: 'text' }, { to: '/admin/videos', label: 'Video lessons', icon: 'play' }, { to: '/admin/library', label: 'Library', icon: 'library' }, { to: '/admin/media', label: 'Culture', icon: 'culture' },
  { to: '/admin/exams', label: 'Exercises & Exams', icon: 'clipboard' }, { to: '/admin/presentations', label: 'Presentations', icon: 'image' }, { to: '/admin/paths', label: 'Learning paths', icon: 'route' },
  { to: '/admin/payments', label: 'Payments', icon: 'card' }, { to: '/admin/subscriptions', label: 'Subscriptions', icon: 'star' }, { to: '/admin/moderation', label: 'Community', icon: 'message' }, { to: '/admin/analytics', label: 'Analytics', icon: 'chart' },
  { to: '/admin/import', label: 'Content import', icon: 'upload' }, { to: '/admin/audit', label: 'Audit log', icon: 'receipt' }, { to: '/admin/rewards', label: 'Rewards & Pro', icon: 'gift' }, { to: '/admin/settings', label: 'Settings', icon: 'settings' },
];
const ADMIN_ICON_PATHS: Record<string,string> = {
 chart:'M4 19V5 M4 19h17 M8 15l4-4 3 2 5-7',users:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M20 8a3 3 0 0 1-2 3',message:'M21 11.5a8.5 8.5 0 0 1-12.8 7.3L3 20l1.2-4.2A8.5 8.5 0 1 1 21 11.5z',book:'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15',grammar:'M8 4H6a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2 M16 4h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2',text:'M4 6h16 M4 12h16 M4 18h10',search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z M16 16l5 5',play:'M5 3v18l15-9z',library:'M3 5h18v15H3z M7 3v17 M11 8h6 M11 12h6',culture:'M3 9h18L12 3z M5 10v8 M10 10v8 M14 10v8 M19 10v8 M3 21h18',clipboard:'M9 4h6 M9 3h6v3H9z M6 5H4v16h16V5h-2 M8 12h8',image:'M3 4h18v16H3z M8 14l3-3 3 3 2-2 3 4 M8 9h.01',route:'M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M8 6h5a3 3 0 0 1 0 6h-2a3 3 0 0 0 0 6h5',card:'M3 6h18v12H3z M3 10h18',star:'m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',upload:'M12 16V4 M7 9l5-5 5 5 M4 20h16',receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',gift:'M3 9h18v12H3z M12 9v12 M2 6h20v3H2z M12 6c-5-7-10 0 0 0 M12 6c5-7 10 0 0 0',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M19 13a7 7 0 0 0 0-2l2-1-2-4-2 1a7 7 0 0 0-2-1l-.3-2h-5L9 6a7 7 0 0 0-2 1L5 6l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-1a7 7 0 0 0 2 1l.7 2h5L15 18a7 7 0 0 0 2-1l2 1 2-4z'
};
function AdminNavIcon({name}:{name:string}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[19px] w-[19px] shrink-0"><path d={ADMIN_ICON_PATHS[name]||ADMIN_ICON_PATHS.chart}/></svg>}

const routes: RouteDef[] = [
  { path: '/admin', render: () => <Dashboard /> }, { path: '/admin/banner', render: () => <BannerManager /> }, { path: '/admin/students', render: () => <Students /> }, { path: '/admin/chat', render: () => <AdminChat /> }, { path: '/admin/homework', render: () => <HomeworkHub /> }, { path: '/admin/courses', render: () => <CoursesHub /> },
  { path: '/admin/grammar', render: () => <AdminCrud res={R.grammar!} /> }, { path: '/admin/vocabulary', render: () => <AdminCrud res={R.vocabulary!} /> }, { path: '/admin/language', render: () => <LanguageHub /> }, { path: '/admin/pinyin-review', render: () => <SentencePinyinReview /> },
  { path: '/admin/videos', render: () => <AdminCrud res={R.videos!} /> }, { path: '/admin/library', render: () => <LibraryHub /> }, { path: '/admin/media', render: () => <MediaHub /> }, { path: '/admin/exams', render: () => <ExamsHub /> },
  { path: '/admin/presentations', render: () => <PresentationsAdmin /> }, { path: '/admin/paths', render: () => <Paths /> },
  { path: '/admin/payments', render: () => <Payments /> }, { path: '/admin/subscriptions', render: () => <Subscriptions /> }, { path: '/admin/moderation', render: () => <Moderation /> },
  { path: '/admin/analytics', render: () => <Analytics /> }, { path: '/admin/import', render: () => <ImportAdmin /> }, { path: '/admin/audit', render: () => <Audit /> }, { path: '/admin/rewards', render: () => <AdminRewards /> }, { path: '/admin/settings', render: () => <SettingsHub /> },
];

export default function AdminApp() {
  const language = useLang();
  const path = usePath(); const { signOut, me } = useAuth();
  const navItems = NAVA.map((n) => ({ ...n, label: adminText(n.label, language) }));
  const groups = [
    { title: adminText('Overview', language), items: navItems.slice(0, 3) },
    { title: adminText('Learning content', language), items: navItems.slice(3, 13) },
    { title: adminText('Students & revenue', language), items: navItems.slice(13, 16) },
    { title: adminText('Reports & system', language), items: navItems.slice(16) },
  ];
  const active = navItems.find((n) => (n.to === '/admin' ? path === '/admin' : path.startsWith(n.to)));
  return <div className="hy-app hy-premium-refresh hy-reference-app hy-reference-admin hy-admin-redesign min-h-screen text-ink">
    <header className="hy-topbar hy-reference-topbar hy-admin-topbar sticky top-0 z-30 flex items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
      <div className="flex min-w-0 items-center gap-3"><Logo compact/><span className="hy-admin-topbar-divider hidden sm:block"/><span className="hidden rounded-full bg-[#edf4ff] px-3 py-1.5 text-xs font-semibold text-royal sm:inline-flex">{adminText("Admin workspace", language)}</span><Badge tone="red">{adminText("Super Admin", language)}</Badge></div>
      <div className="flex shrink-0 items-center gap-2"><LangSwitch/><LinkButton to="/app" variant="secondary" size="sm">{adminText("Student view", language)}</LinkButton><span className="hidden text-right sm:block"><b className="block max-w-[150px] truncate text-xs text-[#172d50]">{me?.profile.display_name}</b><small className="text-[10px] text-[#73839b]">{adminText("Administrator", language)}</small></span><Button size="sm" variant="ghost" onClick={() => signOut()}>{adminText("Log out", language)}</Button></div>
    </header>
    <div className="hy-reference-layout mx-auto flex max-w-[1600px] gap-4 px-3 pb-8 pt-3 sm:px-4 lg:gap-5 lg:px-5">
      <aside aria-label="Admin" className="hy-sidebar hy-reference-sidebar hy-admin-sidebar sticky top-[80px] hidden h-[calc(100vh-94px)] w-[250px] shrink-0 flex-col overflow-y-auto rounded-[22px] border border-royal/10 bg-white lg:flex">
        <div className="hy-reference-sidebar-brand hy-admin-brand px-4 py-4"><Logo/><div className="mt-4 flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">Administration</p><span className="hy-admin-live-dot" title="Admin workspace"/></div></div>
        {groups.map((g) => <section key={g.title} className="hy-admin-nav-group mb-3 px-2.5 pt-2"><h2 className="mb-1.5 px-3 text-[9px] font-bold uppercase tracking-[.15em] text-slate-400">{g.title}</h2>{g.items.map((n) => <Link key={n.to} to={n.to} aria-current={active?.to===n.to?'page':undefined} className={cn('hy-admin-nav-button group mb-1 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-semibold transition-all', (n.to === '/admin' ? path === '/admin' : path.startsWith(n.to)) ? 'is-active' : 'text-slate-600')}><span className="hy-admin-nav-icon"><AdminNavIcon name={n.icon}/></span><span className="min-w-0 flex-1 truncate">{n.label}</span><span className="hy-admin-nav-arrow" aria-hidden="true">›</span></Link>)}</section>)}
      </aside>
      <main className="hy-main hy-reference-content hy-admin-workspace min-w-0 flex-1"><div className="hy-reference-admin-heading hy-admin-pagebar mb-4 flex items-center justify-between rounded-2xl border border-royal/10 bg-white px-4 py-3 shadow-sm"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">HAN YU ACADEMY · CONTROL CENTER</p><p className="text-sm font-semibold text-royal">{active?.label ?? 'Administration'}</p></div><nav aria-label="Admin quick actions" className="hy-admin-mobile-actions lg:hidden">{navItems.map((n) => <Link key={n.to} to={n.to} aria-current={active?.to===n.to?'page':undefined} className={cn('hy-admin-mobile-button', (n.to === '/admin' ? path === '/admin' : path.startsWith(n.to)) ? 'is-active' : '')}><span className="hy-admin-mobile-icon"><AdminNavIcon name={n.icon}/></span><span>{n.label}</span></Link>)}</nav></div><Switch routes={routes} fallback={<Empty>Not found</Empty>} /></main>
    </div>
  </div>;
}
