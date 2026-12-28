import { useEffect, useRef, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useT, useLearningText } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { Link, useParams } from '../lib/router';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Loading, LinkButton, LockBanner, PageHeader, Select, Tabs } from '../components/ui';
import { AudioPlayer } from './skills';
import { StrokeAnimation, WritingPad } from './language';
import PdfViewer from './pdf-viewer';
import { useLevels } from './learn';
import type { Exercise, Row } from '../types';

export function VideosPage() {
  const t = useT(); const tr_ = useLearningText(); const { me, isPremium } = useAuth(); const levels = useLevels(); const [lvl, setLvl] = useState('');
  const q = useQuery([me?.profile.id, lvl], async () => {
    let b = sb.from<Row[]>('video_lessons').select('*').eq('status', 'published').order('sort_order');
    if (lvl) b = b.eq('level_id', lvl);
    return { videos: await unwrap(b), prog: await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed,position_seconds')), unlocks: await unwrap(sb.from<Row[]>('video_xp_unlocks').select('video_id,expires_at').gt('expires_at', new Date().toISOString())) };
  });
  return <div><PageHeader title={t('nav.videos')} actions={<Select aria-label="Level" value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.videos.length ? <Empty>No video lessons published yet.</Empty> :
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{q.data.videos.map((v) => { const unlocked = q.data!.unlocks.some((x) => x.video_id === v.id); const locked = v.access_level === 'premium' && !isPremium && !unlocked; const p = q.data!.prog.find((x) => x.video_id === v.id);
        return <Card key={v.id} className="flex flex-col"><div className="mb-3 grid aspect-video place-items-center rounded-xl bg-royal text-4xl text-white">{locked ? '🔒' : p?.completed ? '✅' : '▶'}</div>
          <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-royal">{tr_(v.title_i18n)}</h3>{v.is_demo && <DemoBadge />}</div><p className="text-sm text-slate-600">{tr_(v.description_i18n)}</p>
          <div className="mt-auto flex items-center justify-between pt-3"><Badge tone={v.access_level === 'premium' ? 'red' : 'green'}>{v.access_level === 'premium' ? 'Premium' : t('common.free')}</Badge>{locked ? <LinkButton size="sm" variant="secondary" to={isPremium ? '/app/premium' : '/app/rewards'}>{isPremium ? t('common.getpremium') : 'Unlock with XP'}</LinkButton> : <LinkButton size="sm" to={`/app/videos/${v.id}`}>{t('common.open')}</LinkButton>}</div></Card>; })}</div>}</div>;
}

export function RewardsShopPage() {
  const { me, isPremium } = useAuth();
  const q = useQuery([me?.profile.id, 'rewards-shop'], async () => {
    const [videos, unlocks, balance, costRow, hoursRow] = await Promise.all([
      unwrap(sb.from<Row[]>('video_lessons').select('id,title_i18n,description_i18n,level_id,access_level,xp_unlock_cost').eq('status', 'published').order('sort_order')),
      unwrap(sb.from<Row[]>('video_xp_unlocks').select('video_id,expires_at').gt('expires_at', new Date().toISOString())),
      unwrap(sb.rpc<number>('my_xp_balance')),
      unwrap(sb.from<Row>('app_settings').select('value').eq('key', 'xp.video_unlock_cost').maybeSingle()),
      unwrap(sb.from<Row>('app_settings').select('value').eq('key', 'xp.video_unlock_hours').maybeSingle()),
    ]);
    return { videos, unlocks, balance, cost: Number(costRow?.value ?? 500), hours: Number(hoursRow?.value ?? 24) };
  });
  async function unlock(videoId: string) {
    try {
      const result = await unwrap(sb.rpc<Row>('unlock_video_with_xp', { p_video: videoId }));
      toast(result.already_accessible ? 'This video is already included in your access.' : result.already_unlocked ? 'This video is already unlocked.' : 'Video unlocked temporarily.', 'ok');
      q.reload();
    } catch (e) {
      const message = errText(e);
      if (message.includes('INSUFFICIENT_XP')) toast('Not enough XP for this reward.', 'err');
      else if (message.includes('ACTIVE_VIDEO_UNLOCK_EXISTS')) toast('You already have one active video unlock. Wait until it expires.', 'err');
      else toast(message, 'err');
    }
  }
  const active = q.data?.unlocks[0];
  return <div><PageHeader title="Rewards Shop" sub="Use XP to temporarily unlock one video lesson." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-slate-500">Available balance</p><p className="text-3xl font-semibold text-royal">{q.data!.balance.toLocaleString()} XP</p></div><div className="text-right text-sm text-slate-600">Default unlock: <b>{q.data!.cost} XP</b><br/>Access duration: <b>{q.data!.hours} hours</b></div></Card>
      {isPremium && <Card><Badge tone="green">Pro active</Badge><p className="mt-2 text-sm text-slate-600">All video lessons are already included in Pro. XP is not required to watch them.</p></Card>}
      {!isPremium && active && <Card><Badge tone="blue">Active reward</Badge><p className="mt-2 text-sm">One video is currently unlocked until {new Date(active.expires_at).toLocaleString()}. A new video can be unlocked after this reward expires.</p><LinkButton className="mt-2" to={'/app/videos/' + active.video_id}>Watch unlocked video</LinkButton></Card>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data!.videos.map((v) => {
        const current = q.data!.unlocks.find((x) => x.video_id === v.id);
        const free = v.access_level === 'free';
        return <Card key={v.id} className="flex flex-col gap-2"><h3 className="font-semibold text-royal">{v.title_i18n?.tg ?? v.title_i18n?.ru ?? v.title_i18n?.en ?? 'Video lesson'}</h3>
          <p className="text-sm text-slate-500">{v.description_i18n?.tg ?? v.description_i18n?.ru ?? v.description_i18n?.en ?? ''}</p>
          <div className="mt-auto pt-2">{isPremium || free ? <LinkButton size="sm" to={'/app/videos/' + v.id}>Watch video</LinkButton>
            : current ? <LinkButton size="sm" to={'/app/videos/' + v.id}>Watch · active</LinkButton>
            : active ? <Button size="sm" disabled>Available after current unlock expires</Button>
            : <Button size="sm" disabled={q.data!.balance < Number(v.xp_unlock_cost ?? q.data!.cost)} onClick={() => unlock(v.id)}>Unlock for {Number(v.xp_unlock_cost ?? q.data!.cost)} XP</Button>}</div>
        </Card>;
      })}</div>
    </div>}
  </div>;
}

export function VideoPage() {
  const tr_ = useLearningText(); const { id = '' } = useParams(); const { me, isPremium } = useAuth(); const ref = useRef<HTMLVideoElement>(null); const lastSave = useRef(0);
  const q = useQuery([id], async () => {
    const v = await unwrap(sb.from<Row>('video_lessons').select('*').eq('id', id).maybeSingle());
    if (!v) return null;
    const asset = await unwrap(sb.from<Row>('video_assets').select('*').eq('video_id', id).maybeSingle());
    const url = asset?.storage_path ? await unwrap(sb.storage.signedUrl('videos', asset.storage_path, 7200)).catch(() => null) : null;
    const p = await unwrap(sb.from<Row>('video_progress').select('*').eq('video_id', id).maybeSingle());
    const words = v.lesson_id ? await unwrap(sb.from<Row[]>('vocabulary_items').select('*').eq('lesson_id', v.lesson_id).eq('status', 'published').order('hanzi')) : [];
    const chars = words.length ? await unwrap(sb.from<Row[]>('characters').select('*').in('hanzi', words.map(w => w.hanzi)).eq('status', 'published')) : [];
    const exercises = v.lesson_id ? await unwrap(sb.from<Row[]>('exercises').select('*').eq('lesson_id', v.lesson_id).eq('status', 'published').order('created_at')) : [];
    const counts = exercises.length ? await unwrap(sb.from<{exercise_id:string}[]>('questions').select('exercise_id').eq('status','published').in('exercise_id',exercises.map(e=>e.id))) : [];
    return { v, url, p, external: asset?.external_url as string | null | undefined, words, chars, exercises: exercises.map((e): Row => ({...e, question_count:counts.filter(x=>x.exercise_id===e.id).length})) };
  });
  const save = (done = false) => { if (!me || !ref.current) return; sb.from('video_progress').upsert({ user_id: me.profile.id, video_id: id, position_seconds: Math.floor(ref.current.currentTime), completed: done, updated_at: new Date().toISOString() }, { onConflict: 'user_id,video_id' }).then(() => {}); };
  if (q.loading) return <Loading />;
  if (q.error || !q.data) return <ErrorBox message={q.error ?? 'Video not found'} />;
  const { v, url, p, external, words, chars, exercises } = q.data;
  const activities = exercises.filter(e => ['homework','test'].includes(e.activity_type) && e.question_count >= 3 && e.question_count <= 10);
  return <div className="space-y-5"><PageHeader title={tr_(v.title_i18n)} sub={tr_(v.description_i18n)} actions={<LinkButton variant="secondary" size="sm" to="/app/videos">Back</LinkButton>} />
    {url ? <video ref={ref} src={url} controls playsInline className="w-full rounded-2xl bg-black" onLoadedMetadata={() => { if (p?.position_seconds && !p.completed && ref.current) ref.current.currentTime = p.position_seconds; }}
      onTimeUpdate={() => { const n = Date.now(); if (n - lastSave.current > 10000) { lastSave.current = n; save(); } }} onPause={() => save()} onEnded={() => { save(true); toast('Video completed'); }} />
      : external ? <Card><a className="text-royal underline" href={external} target="_blank" rel="noopener noreferrer">Open video ↗</a></Card> : <LockBanner />}
    <Card><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-royal">Калимаҳои ин видео</h2><Badge>{words.length} калима</Badge></div>
      {!words.length ? <Empty>Admin ҳоло луғатро ба ин дарс пайваст накардааст.</Empty> : <div className="grid gap-3 sm:grid-cols-2">{words.map(w=>{const ch=chars.find(c=>c.hanzi===w.hanzi);return <div key={w.id} className="rounded-2xl border border-slate-200 p-3">
        <div className="flex items-start justify-between gap-2"><div><p className="hanzi text-3xl font-semibold text-royal">{w.hanzi}</p><p className="text-sm text-[#1769ff]">{w.pinyin}</p></div>{w.audio_path && <div className="w-28"><AudioPlayer path={w.audio_path}/></div>}</div>
        <p className="mt-2 text-sm">{w.translations?.tg ?? ''}</p><p className="text-xs text-slate-500">{w.translations?.ru ?? ''}</p>
        {w.examples?.[0] && <p className="mt-2 rounded-xl bg-mist/60 p-2"><span className="hanzi">{w.examples[0].hanzi}</span><span className="block text-xs text-slate-500">{w.examples[0].pinyin}</span></p>}
        <details className="mt-3 rounded-xl bg-[#f5f8fd] p-3"><summary className="cursor-pointer text-sm font-semibold text-royal">Тартиби хатҳо ва машқи навиштан</summary>
          {ch?.strokes?.length ? <StrokeAnimation strokes={ch.strokes} run={0}/> : <p className="mt-2 text-xs text-slate-500">Маълумоти тартиби хатҳо барои ин иероглиф ҳанӯз дар Admin илова нашудааст.</p>}
          <p className="my-2 text-xs text-slate-500">Иероглифро бо ангушт ё муш нависед:</p><WritingPad guide={w.hanzi}/>
        </details>
      </div>;})}</div>}
    </Card>
    <Card><h2 className="mb-3 font-semibold text-royal">Вазифаи хонагӣ ва тест</h2>
      {!activities.length ? <Empty>Барои ин видео вазифаи хонагӣ ё тест нашр нашудааст. Admin бояд барои ҳар фаъолият 3–10 савол илова кунад.</Empty> :
      <div className="grid gap-2 sm:grid-cols-2">{activities.map(e=><div key={e.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div><b className="text-sm text-royal">{tr_(e.title_i18n)}</b><p className="text-xs text-slate-500">{e.question_count} савол · {e.activity_type==='homework'?'Вазифаи хонагӣ':'Тест'}</p></div>{e.activity_type==='homework'&&!isPremium?<LinkButton size="sm" variant="red" to="/app/premium">Premium</LinkButton>:<LinkButton size="sm" to={'/app/practice/'+e.id}>Оғоз</LinkButton>}</div>)}</div>}
    </Card>
    <div className="flex justify-between"><span className="text-xs text-slate-500">{p?.completed ? 'Видео анҷом ёфт' : 'Пешрафти видео худкор нигоҳ дошта мешавад'}</span><LinkButton size="sm" variant="secondary" to="/app/vocabulary">Луғати шахсӣ</LinkButton></div>
  </div>;
}

const KINDS = ['book', 'graded_reader', 'story_short', 'story_long', 'audio_story', 'audiobook'];
export function LibraryPage() {
  const t = useT(); const tr_ = useLearningText(); const { isPremium } = useAuth(); const [kind, setKind] = useState(''); const [lvl, setLvl] = useState(''); const levels = useLevels();
  const q = useQuery([kind, lvl], () => { let b = sb.from<Row[]>('library_items').select('*').eq('status', 'published').order('created_at'); if (kind) b = b.eq('kind', kind); if (lvl) b = b.eq('level_id', lvl); return unwrap(b); });
  return <div><PageHeader title={t('nav.library')} sub="Graded reading, stories, audiobooks. Premium by default." actions={<><Select aria-label="Type" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All types</option>{KINDS.map((k) => <option key={k} value={k}>{k.replace('_', ' ')}</option>)}</Select><Select aria-label="Level" value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select></>} />
    {q.loading ? <Loading /> : !q.data?.length ? <Empty>No library items published yet.</Empty> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data.map((i) => { const locked = i.access_level === 'premium' && !isPremium;
      return <Card key={i.id} className="flex flex-col gap-1"><div className="flex justify-between"><Badge tone="gray">{String(i.kind).replace('_', ' ')}</Badge>{i.is_demo && <DemoBadge />}</div><h3 className="font-semibold text-royal">{tr_(i.title_i18n)}</h3><p className="text-sm text-slate-500">{i.author}</p>
        <div className="mt-auto pt-2">{locked ? <LinkButton size="sm" variant="red" to="/app/premium">🔒 {t('common.getpremium')}</LinkButton> : <LinkButton size="sm" to={`/app/library/${i.id}`}>{t('common.open')}</LinkButton>}</div></Card>; })}</div>}</div>;
}

interface Tok { h: string; p?: string }
export function LibraryReader() {
  const tr_ = useLearningText(); const { id = '' } = useParams(); const { me } = useAuth();
  const [ch, setCh] = useState(0); const [pinyin, setPinyin] = useState(true); const [word, setWord] = useState<{ h: string; entry: Row | null } | null>(null);
  const q = useQuery([id], async () => {
    const item = await unwrap(sb.from<Row>('library_items').select('*').eq('id', id).maybeSingle());
    const texts = await unwrap(sb.from<Row[]>('library_texts').select('*').eq('item_id', id).order('chapter_no'));
    const asset = await unwrap(sb.from<Row>('library_assets').select('*').eq('item_id', id).maybeSingle());
    const pdfUrl = asset?.storage_path ? await unwrap(sb.storage.signedUrl('library', asset.storage_path, 3600)).catch(() => null) : null;
    return { item, texts, asset, pdfUrl };
  });
  if (q.loading) return <Loading />;
  if (!q.data?.item) return <ErrorBox message="Not found" />;
  const text = q.data.texts[ch]; const tokens: Tok[] = text?.tokens ?? [];
  async function lookup(h: string) {
    if (!/[\\u3400-\\u9fff]/.test(h)) return;
    const e = await unwrap(sb.from<Row[]>('dictionary_entries').select('*').eq('hanzi', h).limit(1)); setWord({ h, entry: e[0] ?? null });
  }
  async function fav() { if (!word?.entry || !me) return; const r = await sb.from('favorites').upsert({ user_id: me.profile.id, target_type: 'dictionary', target_id: word.entry.id }, { onConflict: 'user_id,target_type,target_id' }); toast(r.error ? r.error.message : 'Saved to favorites', r.error ? 'err' : 'ok'); }
  return <div className="space-y-4"><PageHeader title={tr_(q.data.item.title_i18n)} sub={q.data.item.author} actions={<><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pinyin} onChange={(e) => setPinyin(e.target.checked)} /> Pinyin</label><LinkButton size="sm" variant="secondary" to="/app/library">Back</LinkButton></>} />
    {q.data.pdfUrl && <PdfViewer url={q.data.pdfUrl} title={tr_(q.data.item.title_i18n)} />}
    {q.data.texts.length > 1 && <Tabs value={String(ch)} onChange={(v) => setCh(Number(v))} tabs={q.data.texts.map((x, i) => ({ id: String(i), label: x.title || `Ch. ${x.chapter_no}` }))} />}
    {!text ? (!q.data.pdfUrl ? <Empty>No text or PDF has been added to this item yet.</Empty> : null) : <div className="grid gap-4 lg:grid-cols-3"><Card className="hanzi text-2xl leading-[2.6] lg:col-span-2">{text.audio_path && <div className="mb-3 font-sans"><AudioPlayer path={text.audio_path} /></div>}
      {tokens.map((k, i) => <button key={i} onClick={() => lookup(k.h)} className="rounded px-px hover:bg-mist">{pinyin && k.p ? <ruby>{k.h}<rt className="font-sans text-[0.5em] text-royal/70">{k.p}</rt></ruby> : k.h}</button>)}</Card>
      <div className="space-y-3"><Card><h3 className="mb-2 font-semibold text-royal">Word lookup</h3>{!word ? <p className="text-sm text-slate-500">Click a word in the text.</p> : <div><div className="hanzi text-3xl">{word.h}</div>{word.entry ? <><div className="text-royal/80">{word.entry.pinyin}</div><p className="mt-1">{word.entry.translations?.tg ?? word.entry.translations?.ru ?? '—'}</p><Button size="sm" variant="secondary" className="mt-2" onClick={fav}>☆ Save</Button></> : <p className="text-sm text-slate-500">Not in the dictionary yet.</p>}</div>}</Card></div>
    </div>}
  </div>;
}

const CATS = ['history', 'traditions', 'festivals', 'geography', 'daily_life', 'etiquette', 'video'];
export function CulturePage() {
  const t = useT(); const tr_ = useLearningText(); const { isPremium } = useAuth(); const [cat, setCat] = useState('history');
  const q = useQuery([cat], () => unwrap(sb.from<Row[]>('culture_articles').select('*').eq('status', 'published').eq('category', cat).order('created_at')));
  return <div><PageHeader title={t('nav.culture')} /><Tabs value={cat} onChange={setCat} tabs={CATS.map((c) => ({ id: c, label: c.replace('_', ' ') }))} />
    {q.loading ? <Loading /> : !q.data?.length ? <Empty>No articles in this category yet.</Empty> : <div className="grid gap-3 sm:grid-cols-2">{q.data.map((a) => { const locked = a.access_level === 'premium' && !isPremium;
      return <Card key={a.id}><div className="flex justify-between"><h3 className="font-semibold text-royal">{tr_(a.title_i18n)}</h3>{a.is_demo && <DemoBadge />}</div><p className="my-1 text-sm text-slate-600">{tr_(a.summary_i18n)}</p>{locked ? <LinkButton size="sm" variant="red" to="/app/premium">🔒 {t('common.getpremium')}</LinkButton> : <LinkButton size="sm" to={`/app/culture/${a.id}`}>{t('common.open')}</LinkButton>}</Card>; })}</div>}</div>;
}
export function CultureArticle() {
  const tr_ = useLearningText(); const { id = '' } = useParams(); const t = useT();
  const q = useQuery([id], async () => ({ a: await unwrap(sb.from<Row>('culture_articles').select('*').eq('id', id).maybeSingle()), body: await unwrap(sb.from<Row>('culture_bodies').select('*').eq('article_id', id).maybeSingle()), quiz: await unwrap(sb.from<Exercise[]>('exercises').select('*').eq('culture_article_id', id).eq('status', 'published')) }));
  if (q.loading) return <Loading />;
  if (!q.data?.a) return <ErrorBox message="Not found" />;
  return <div className="mx-auto max-w-3xl"><PageHeader title={tr_(q.data.a.title_i18n)} actions={<LinkButton size="sm" variant="secondary" to="/app/culture">{t('common.back')}</LinkButton>} />
    {q.data.body ? <Card><div className="whitespace-pre-wrap leading-relaxed">{tr_(q.data.body.body_i18n)}</div>{q.data.body.video_url && <p className="mt-3"><a className="text-royal underline" href={q.data.body.video_url} target="_blank" rel="noopener noreferrer">Watch video ↗</a></p>}</Card> : <LockBanner />}
    {q.data.quiz.map((e) => <Card key={e.id} className="mt-3 flex items-center justify-between"><span>Quiz: {tr_(e.title_i18n)}</span><LinkButton size="sm" to={`/app/practice/${e.id}`}>{t('common.start')}</LinkButton></Card>)}
    <Link to="/app/culture" className="sr-only">back</Link></div>;
}
