import { useRef, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useLang, useT, useLearningText } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useLevels } from './learn';
import { Link, useParams } from '../lib/router';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Loading, LinkButton, LockBanner, PageHeader, Select, Tabs } from '../components/ui';
import { AudioPlayer } from './skills';
import { StrokeAnimation, WritingPad } from './language';
import type { Exercise, Row } from '../types';

export function VideosPage() {
  const t = useT(); const tr_ = useLearningText(); const { me, isPremium } = useAuth(); const levels = useLevels(); const [lvl, setLvl] = useState('');
  const q = useQuery([me?.profile.id, lvl], async () => {
    let b = sb.from<Row[]>('video_lessons').select('*').eq('status', 'published').order('sort_order');
    if (lvl) b = b.eq('level_id', lvl);
    return { videos: await unwrap(b), prog: await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed,position_seconds')), unlocks: await unwrap(sb.from<Row[]>('video_xp_unlocks').select('video_id,expires_at').gt('expires_at', new Date().toISOString())) };
  });
  return <div><PageHeader title={t('nav.videos')} actions={<Select aria-label="Level" value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">All levels</option>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.videos.length ? <Empty>Ҳоло видеодарси нашршуда нест. Видеоҳоро баъдтар администратор илова мекунад.</Empty> :
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{q.data.videos.map((v) => { const unlocked = q.data!.unlocks.some((x) => x.video_id === v.id); const locked = v.access_level === 'premium' && !isPremium && !unlocked; const p = q.data!.prog.find((x) => x.video_id === v.id);
        return <Card key={v.id} className="flex flex-col"><div className="mb-3 grid aspect-video place-items-center rounded-xl bg-royal text-4xl text-white">{locked ? '🔒' : p?.completed ? '✅' : '▶'}</div>
          <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-royal">{tr_(v.title_i18n)}</h3>{v.is_demo && <DemoBadge />}</div><p className="text-sm text-slate-600">{tr_(v.description_i18n)}</p>
          <div className="mt-auto flex items-center justify-between pt-3"><Badge tone={v.access_level === 'premium' ? 'red' : 'green'}>{v.access_level === 'premium' ? 'Premium' : t('common.free')}</Badge>{locked ? <LinkButton size="sm" variant="secondary" to={isPremium ? '/app/premium' : '/app/rewards'}>{'Кушодан бо XP'}</LinkButton> : <LinkButton size="sm" to={`/app/videos/${v.id}`}>{t('common.open')}</LinkButton>}</div></Card>; })}</div>}</div>;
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
  return <div><PageHeader title="Мағозаи мукофотҳо" sub="Бо XP як видеодарсро муваққатан кушоед. Барои Pro ҳамаи видеодарсҳо ройгон дастрасанд." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <div className="space-y-4">
      {!isPremium && <Card className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-slate-500">Бақияи дастрас</p><p className="text-3xl font-semibold text-royal">{Number(q.data!.balance ?? 0).toLocaleString()} XP</p></div><div className="text-right text-sm text-slate-600">Кушодани пешфарз: <b>{q.data!.cost} XP</b><br/>Муҳлати дастрасӣ: <b>{q.data!.hours} соат</b></div></Card>}
      {isPremium && <Card><Badge tone="green">Pro фаъол аст</Badge><p className="mt-2 text-sm text-slate-600">Ҳамаи видеодарсҳо ба Pro дохиланд. Барои тамошои онҳо XP лозим нест.</p></Card>}
      {!isPremium && active && <Card><Badge tone="blue">Мукофоти фаъол</Badge><p className="mt-2 text-sm">Як видеодарс то ин вақт кушода аст: {new Date(active.expires_at).toLocaleString()}. Видеои нав баъди анҷоми ин мукофот кушода мешавад.</p><LinkButton className="mt-2" to={'/app/videos/' + active.video_id}>Тамошои видео</LinkButton></Card>}
      {!q.data!.videos.length ? <Empty>Ҳоло видеодарси нашршуда нест. Барои Pro ҳамаи видеодарсҳо бе XP дастрас мешаванд; видеоҳоро администратор баъдтар илова мекунад.</Empty> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data!.videos.map((v) => {
        const current = q.data!.unlocks.find((x) => x.video_id === v.id);
        const free = v.access_level === 'free';
        return <Card key={v.id} className="flex flex-col gap-2"><h3 className="font-semibold text-royal">{v.title_i18n?.tg ?? v.title_i18n?.ru ?? v.title_i18n?.en ?? 'Video lesson'}</h3>
          <p className="text-sm text-slate-500">{v.description_i18n?.tg ?? v.description_i18n?.ru ?? v.description_i18n?.en ?? ''}</p>
          <div className="mt-auto pt-2">{isPremium || free ? <LinkButton size="sm" to={'/app/videos/' + v.id}>Тамошои видео</LinkButton>
            : current ? <LinkButton size="sm" to={'/app/videos/' + v.id}>Тамошо · фаъол</LinkButton>
            : active ? <Button size="sm" disabled>Баъди анҷоми кушодани ҷорӣ дастрас мешавад</Button>
            : <Button size="sm" disabled={q.data!.balance < Number(v.xp_unlock_cost ?? q.data!.cost)} onClick={() => unlock(v.id)}>Кушодан бо {Number(v.xp_unlock_cost ?? q.data!.cost)} XP</Button>}</div>
        </Card>;
      })}</div>}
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

const CATS = ['history', 'traditions', 'festivals', 'geography', 'daily_life', 'etiquette', 'video'];
export function CulturePage() {
  const t = useT(); const tr_ = useLearningText(); const { isPremium } = useAuth(); const levels = useLevels(); const [cat, setCat] = useState(''); const [lvl, setLvl] = useState('');
  const q = useQuery([cat, lvl], async () => {
    let query = sb.from<Row[]>('culture_articles').select('*').eq('status', 'published').order('created_at');
    if (cat) query = query.eq('category', cat);
    if (lvl) query = query.eq('level_id', lvl);
    const rows = await unwrap(query);
    return Promise.all(rows.map(async (a): Promise<Row & { image_url: string | null }> => ({ ...a, image_url: a.image_path ? (await sb.storage.signedUrl('images', String(a.image_path), 3600)).data : null })));
  });
  const lang = useLang();
  const labels = lang === 'ru'
    ? { all: 'Все уровни', topics: 'Все темы', history: 'История', traditions: 'Традиции', festivals: 'Праздники', geography: 'География', daily_life: 'Повседневная жизнь', etiquette: 'Этикет', video: 'Видео', empty: 'В этом разделе пока нет опубликованных статей. Материалы добавляет администратор.' }
    : lang === 'zh'
      ? { all: '全部级别', topics: '全部主题', history: '历史', traditions: '传统', festivals: '节日', geography: '地理', daily_life: '日常生活', etiquette: '礼仪', video: '视频', empty: '本栏目暂时没有已发布的文章。内容由管理员添加。' }
      : { all: 'Ҳамаи сатҳҳо', topics: 'Ҳамаи мавзӯъҳо', history: 'Таърих', traditions: 'Анъанаҳо', festivals: 'Ҷашнҳо', geography: 'Ҷуғрофия', daily_life: 'Ҳаёти ҳаррӯза', etiquette: 'Одоб', video: 'Видео', empty: 'Дар ин бахш ҳоло мақолаи нашршуда нест. Маводро администратор илова мекунад.' };
  return <div><PageHeader title={t('nav.culture')} actions={<Select aria-label={lang === 'ru' ? 'Уровень HSK' : lang === 'zh' ? 'HSK级别' : 'Сатҳи HSK'} value={lvl} onChange={(e) => setLvl(e.target.value)}><option value="">{labels.all}</option>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>} /><Tabs value={cat} onChange={setCat} tabs={[{ id: '', label: labels.topics }, ...CATS.map((c) => ({ id: c, label: labels[c as keyof typeof labels] }))]} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.length ? <Empty>{labels.empty}</Empty> : <div className="grid gap-3 sm:grid-cols-2">{q.data.map((a) => { const locked = a.access_level === 'premium' && !isPremium;
      return <Card key={a.id} className="overflow-hidden p-0"><div className="p-4">{a.image_url && <img src={a.image_url} alt={tr_(a.title_i18n)} loading="lazy" className="mb-3 aspect-[16/9] w-full rounded-xl object-cover" />}<div className="flex justify-between gap-2"><h3 className="font-semibold text-royal">{tr_(a.title_i18n)}</h3>{a.is_demo && <DemoBadge />}</div><p className="my-2 text-sm text-slate-600">{tr_(a.summary_i18n)}</p>{locked ? <LinkButton size="sm" variant="red" to="/app/premium">🔒 {t('common.getpremium')}</LinkButton> : <LinkButton size="sm" to={`/app/culture/${a.id}`}>{t('common.open')}</LinkButton>}</div></Card>; })}</div>}</div>;
}
export function CultureArticle() {
  const tr_ = useLearningText(); const { id = '' } = useParams(); const t = useT();
  const q = useQuery([id], async () => {
    const [a, body, quiz] = await Promise.all([
      unwrap(sb.from<Row>('culture_articles').select('*').eq('id', id).maybeSingle()),
      unwrap(sb.from<Row>('culture_bodies').select('*').eq('article_id', id).maybeSingle()),
      unwrap(sb.from<Exercise[]>('exercises').select('*').eq('culture_article_id', id).eq('status', 'published')),
    ]);
    const image_url = a?.image_path ? (await sb.storage.signedUrl('images', String(a.image_path), 3600)).data : null;
    return { a, body, quiz, image_url };
  });
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
  if (!q.data?.a) return <Empty>Ин мақола ёфт нашуд ё ҳоло нашр нашудааст.</Empty>;
  return <div className="mx-auto max-w-3xl"><PageHeader title={tr_(q.data.a.title_i18n)} actions={<LinkButton size="sm" variant="secondary" to="/app/culture">{t('common.back')}</LinkButton>} />
    {q.data.image_url && <img src={q.data.image_url} alt={tr_(q.data.a.title_i18n)} className="mb-4 aspect-[16/9] w-full rounded-2xl object-cover" />}
    {q.data.body ? <Card><div className="whitespace-pre-wrap leading-relaxed">{tr_(q.data.body.body_i18n)}</div>{q.data.body.video_url && <p className="mt-3"><a className="text-royal underline" href={q.data.body.video_url} target="_blank" rel="noopener noreferrer">Тамошои видео ↗</a></p>}</Card> : <Empty>Матни ин мақола ҳоло илова нашудааст.</Empty>}
    {q.data.quiz.map((e) => <Card key={e.id} className="mt-3 flex items-center justify-between"><span>Quiz: {tr_(e.title_i18n)}</span><LinkButton size="sm" to={`/app/practice/${e.id}`}>{t('common.start')}</LinkButton></Card>)}
    <Link to="/app/culture" className="sr-only">back</Link></div>;
}
