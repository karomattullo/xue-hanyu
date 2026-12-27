import { useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useT, useTr } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { Badge, Button, Card, Empty, Field, Input, Loading, Modal, PageHeader, Select, Tabs, TextArea } from '../components/ui';
import type { Row } from '../types';

function Post({ p, reload }: { p: Row; reload: () => void }) {
  const { me, isAdmin } = useAuth(); const [open, setOpen] = useState(false); const [text, setText] = useState(''); const [ans, setAns] = useState(p.kind === 'question');
  const cs = useQuery([open, p.id], () => unwrap(sb.from<Row[]>('community_comments_v').select('*').eq('post_id', p.id).order('created_at')), open);
  async function like() { try { await unwrap(sb.rpc('toggle_like', { p_type: 'post', p_id: p.id })); reload(); } catch (e) { toast(errText(e), 'err'); } }
  async function comment() { if (!text.trim()) return; try { await unwrap(sb.rpc('create_comment', { p_post: p.id, p_body: text, p_is_answer: ans })); setText(''); cs.reload(); reload(); } catch (e) { toast(errText(e), 'err'); } }
  async function report(type: string, id: string) { const reason = prompt('Why are you reporting this? (min 3 characters)'); if (!reason || reason.length < 3) return; try { await unwrap(sb.rpc('report_content', { p_type: type, p_id: id, p_reason: reason })); toast('Reported. Thank you.'); } catch (e) { toast(errText(e), 'err'); } }
  async function del(table: string, id: string) { if (!confirm('Delete?')) return; const r = await sb.from(table).delete().eq('id', id); if (r.error) toast(r.error.message, 'err'); else reload(); }
  return <Card><div className="flex items-start justify-between gap-2"><div><div className="flex items-center gap-2"><h3 className="font-semibold text-royal">{p.title}</h3>{p.kind === 'question' && <Badge tone="red">Question</Badge>}{p.status !== 'visible' && <Badge tone="gray">{p.status}</Badge>}</div><p className="text-xs text-slate-500">{p.author_name} · {new Date(p.created_at).toLocaleString()}</p></div>
    <div className="flex gap-1">{p.author_id === me?.profile.id ? <Button size="sm" variant="ghost" onClick={() => del('community_posts', p.id)}>Delete</Button> : <Button size="sm" variant="ghost" onClick={() => report('post', p.id)}>Report</Button>}</div></div>
    <p className="my-2 whitespace-pre-wrap text-[15px]">{p.body}</p>
    <div className="flex gap-3 text-sm"><button onClick={like} className="text-royal">👍 {p.like_count}</button><button onClick={() => setOpen(!open)} className="text-royal">💬 {p.comment_count}</button></div>
    {open && <div className="mt-3 space-y-2 border-t border-royal/10 pt-3">{cs.loading ? <Loading /> : cs.data?.map((c) => <div key={c.id} className="rounded-xl bg-mist/60 p-2.5 text-sm"><div className="flex justify-between"><b>{c.author_name} {c.is_answer && <Badge tone="green">answer</Badge>}</b>{c.author_id === me?.profile.id ? <button className="text-xs text-slate-400" onClick={async () => { await sb.from('community_comments').delete().eq('id', c.id); cs.reload(); reload(); }}>delete</button> : <button className="text-xs text-slate-400" onClick={() => report('comment', c.id)}>report</button>}</div><p className="whitespace-pre-wrap">{c.body}</p></div>)}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); comment(); }}><Input aria-label="Comment" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={ans ? 'Write an answer…' : 'Write a comment…'} /><Button size="sm">Send</Button></form>
      {p.kind === 'question' && <label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" checked={ans} onChange={(e) => setAns(e.target.checked)} /> Mark my reply as an answer</label>}{isAdmin && <p className="text-xs text-slate-400">Moderate in Admin → Community.</p>}</div>}</Card>;
}

export function CommunityPage() {
  const t = useT(); const tr_ = useTr(); const [tab, setTab] = useState<'feed' | 'learners'>('feed'); const [group, setGroup] = useState(''); const [show, setShow] = useState(false);
  const [f, setF] = useState({ kind: 'post', title: '', body: '' });
  const groups = useQuery(['groups'], () => unwrap(sb.from<Row[]>('community_groups').select('*').order('sort_order')));
  const gid = group || groups.data?.find((g) => g.hsk_level === null)?.id || groups.data?.[0]?.id || '';
  const feed = useQuery([gid], () => unwrap(sb.from<Row[]>('community_posts_v').select('*').eq('group_id', gid).order('created_at', { ascending: false }).limit(50)), !!gid);
  const learners = useQuery(['learners'], () => unwrap(sb.rpc<Row[]>('get_public_learners')), tab === 'learners');
  async function create() { try { await unwrap(sb.rpc('create_post', { p_group: gid, p_kind: f.kind, p_title: f.title, p_body: f.body })); setShow(false); setF({ kind: 'post', title: '', body: '' }); feed.reload(); } catch (e) { toast(errText(e), 'err'); } }
  return <div><PageHeader title={t('nav.community')} actions={tab === 'feed' ? <Button onClick={() => setShow(true)}>＋ New post</Button> : undefined} />
    <Tabs value={tab} onChange={setTab} tabs={[{ id: 'feed', label: 'Groups' }, { id: 'learners', label: 'Find learners' }]} />
    {tab === 'learners' ? (learners.loading ? <Loading /> : !learners.data?.length ? <Empty>No learners have chosen to be discoverable yet.</Empty> : <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{learners.data.map((l, i) => <Card key={i} className="flex items-center justify-between !p-3"><b>{l.display_name}</b><span className="text-sm text-slate-500">HSK {l.hsk_level} · {l.xp} XP</span></Card>)}</div>) : <>
      <div className="mb-4 flex flex-wrap gap-2">{groups.data?.map((g) => <button key={g.id} onClick={() => setGroup(g.id)} className={`rounded-full px-3 py-1.5 text-sm ${gid === g.id ? 'bg-royal text-white' : 'bg-mist text-royal'}`}>{tr_(g.name_i18n)}</button>)}</div>
      {feed.loading ? <Loading /> : !feed.data?.length ? <Empty>No posts in this group yet. Be the first!</Empty> : <div className="space-y-3">{feed.data.map((p) => <Post key={p.id} p={p} reload={feed.reload} />)}</div>}</>}
    {show && <Modal title="New post" onClose={() => setShow(false)}><div className="space-y-3"><Field label="Type"><Select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="post">Post</option><option value="question">Question</option></Select></Field><Field label="Title"><Input value={f.title} maxLength={140} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label="Text"><TextArea value={f.body} maxLength={5000} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field><p className="text-xs text-slate-500">Be kind. Posts can be reported and moderated.</p><Button disabled={f.title.trim().length < 3 || !f.body.trim()} onClick={create}>Publish</Button></div></Modal>}</div>;
}
