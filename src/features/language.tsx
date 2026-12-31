import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useLang, useT, useLearningText } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { plainPinyin } from '../lib/pinyin';
import { Badge, Button, Card, Empty, ErrorBox, Input, Loading, Modal, PageHeader, Select, SpeakButton, Tabs, cn, speak } from '../components/ui';
import { useLevels } from './learn';
import type { Grammar, Row, Vocab } from '../types';

const meaning = (t: Record<string, string> | null | undefined, lang: string) => {
  if (!t) return '';
  if (lang === 'ru') return t.ru || t.en || '';
  if (lang === 'tg') return t.tg || t.ru || t.en || '';
  return t.zh || t.ru || t.en || '';
};

function TranslationPair({ translations }: { translations: Record<string, string> | null | undefined }) {
  const tg = translations?.tg?.trim();
  const ru = translations?.ru?.trim();
  return <div className="mt-2 grid gap-1 text-sm">
    <p><span className="mr-1 text-xs font-semibold text-slate-400">Тоҷикӣ:</span>{tg || 'Тарҷума илова нашудааст'}</p>
    <p><span className="mr-1 text-xs font-semibold text-slate-400">Русский:</span>{ru || 'Перевод ещё не добавлен'}</p>
  </div>;
}

export function GrammarCard({ g }: { g: Grammar }) {
  const tr_ = useLearningText(); const t = useT();
  return <Card><div className="flex items-start justify-between"><h3 className="text-lg font-semibold text-royal">{tr_(g.title_i18n)}</h3>{g.is_demo && <Badge tone="red">DEMO</Badge>}</div>
    {g.structure && <p className="hanzi my-2 inline-block rounded-lg bg-mist px-3 py-1.5 text-royal">{g.structure}</p>}
    <p className="whitespace-pre-wrap text-slate-700">{tr_(g.explanation_i18n)}</p>
    {g.examples?.length > 0 && <div className="mt-3 space-y-2">{g.examples.map((e, i) => <div key={i} className="rounded-xl bg-mist/60 p-2.5"><div className="hanzi text-lg">{e.hanzi} <SpeakButton text={e.hanzi} /></div><div className="text-sm text-royal/70">{e.pinyin}</div><div className="text-sm text-slate-600">{tr_(e.translations as never)}</div></div>)}</div>}
    {tr_(g.common_mistakes_i18n) && <div className="mt-3 rounded-xl bg-cred/5 p-3 text-sm"><b className="text-cred">Common mistakes</b><p className="mt-1 whitespace-pre-wrap">{tr_(g.common_mistakes_i18n)}</p></div>}
    <span className="sr-only">{t('nav.grammar')}</span></Card>;
}

export function GrammarPage() {
  const t = useT(); const tr_ = useLearningText(); const { me } = useAuth(); const levels = useLevels(); const [lvl, setLvl] = useState('');
  const level = lvl || me?.level?.id || '';
  const q = useQuery([level], () => unwrap(sb.from<Grammar[]>('grammar_points').select('*').eq('level_id', level).eq('status', 'published')), !!level);
  return <div><PageHeader title={t('nav.grammar')} actions={<Select aria-label="Level" value={level} onChange={(e) => setLvl(e.target.value)}>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.length ? <Empty>No grammar published for this level yet.</Empty> : <div className="space-y-3">{q.data.map((g) => <GrammarCard key={g.id} g={g} />)}</div>}</div>;
}

type Sched = { vocabulary_id: string; due_at: string; interval_days: number; is_mastered: boolean; lapses: number; state: string };

function ReviewSession() {
  const lang = useLang(); const t = useT();
  const [i, setI] = useState(0); const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [done, setDone] = useState(0);
  const q = useQuery(['due'], async () => {
    const due = await unwrap(sb.from<Sched[]>('review_schedule').select('*').lte('due_at', new Date().toISOString()).order('due_at').limit(30));
    const vocab = due.length ? await unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').in('id', due.map((d) => d.vocabulary_id))) : [];
    const all = await sb.from('review_schedule').select('vocabulary_id', { count: 'exact', head: true });
    const mastered = await sb.from('review_schedule').select('vocabulary_id', { count: 'exact', head: true }).eq('is_mastered', true);
    return { cards: due.map((d) => ({ d, v: vocab.find((x) => x.id === d.vocabulary_id) })).filter((c) => c.v), total: all.count ?? 0, mastered: mastered.count ?? 0 };
  });
  if (q.loading) return <Loading />;
  const cards = q.data?.cards ?? []; const card = cards[i];
  async function grade(g: number) {
    if (!card) return; setBusy(true);
    try { const due = await unwrap(sb.rpc<string>('review_submit', { p_vocab: card.d.vocabulary_id, p_grade: g })); toast(`${t('vocab.nextReview')}: ${new Date(due).toLocaleDateString()}`); setDone((n) => n + 1); setShow(false); setI((n) => n + 1); }
    catch (e) { toast(errText(e), 'err'); } setBusy(false);
  }
  return <div className="mx-auto max-w-xl"><p className="mb-3 text-center text-sm text-slate-500">{q.data?.total ?? 0} {t('vocab.scheduled')} · {q.data?.mastered ?? 0} {t('vocab.mastered')} · {t('vocab.reviewedSession')}: {done}</p>
    {!card ? <Empty>{t('vocab.nothingDue')}</Empty> :
      <Card className="text-center"><div className="mb-1 text-xs text-slate-500">{i + 1} / {cards.length} {card.d.state === 'relearning' && <Badge tone="red">{t('vocab.relearning')}</Badge>}</div>
        <div className="hanzi my-6 text-6xl text-royal">{card.v!.hanzi}</div>
        {show ? <><div className="text-xl text-royal/80">{card.v!.pinyin} <SpeakButton text={card.v!.hanzi} /></div><TranslationPair translations={card.v!.translations} />
          <div className="mt-6 grid grid-cols-4 gap-2">{[[t('vocab.again'), 1, 'danger'], [t('vocab.hard'), 3, 'secondary'], [t('vocab.good'), 4, 'primary'], [t('vocab.easy'), 5, 'primary']].map(([l, g, v]) => <Button key={l as string} disabled={busy} variant={v as never} onClick={() => grade(g as number)}>{l}</Button>)}</div></> :
          <Button size="lg" onClick={() => { setShow(true); speak(card.v!.hanzi); }}>{t('vocab.showAnswer')}</Button>}</Card>}
    <span className="sr-only">{t('nav.vocabulary')}</span></div>;
}

function Browse() {
  const lang = useLang(); const t = useT(); const tr_ = useLearningText(); const { me } = useAuth(); const levels = useLevels();
  const [lvl, setLvl] = useState(''); const [text, setText] = useState('');
  const level = lvl || me?.level?.id || '';
  const q = useQuery([level], async () => {
    const vocab: Vocab[] = [];
    for (let offset = 0; ; offset += 1000) {
      const page = await unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').eq('level_id', level).eq('status', 'published').order('hanzi').range(offset, offset + 999));
      vocab.push(...page);
      if (page.length < 1000) break;
    }
    const chars = await unwrap(sb.from<Ch[]>('characters').select('*').eq('status', 'published'));
    return {
      vocab, chars,
      favs: new Set((await unwrap(sb.from<{ target_id: string }[]>('favorites').select('target_id').eq('target_type', 'vocabulary'))).map((f) => f.target_id)),
      lists: await unwrap(sb.from<Row[]>('vocab_lists').select('*').order('created_at')),
    };
  }, !!level);
  const filtered = (q.data?.vocab ?? []).filter((v) => !text || v.hanzi.includes(text) || plainPinyin(v.pinyin).includes(plainPinyin(text)) || meaning(v.translations, lang).toLowerCase().includes(text.toLowerCase()));
  async function fav(v: Vocab) {
    const on = q.data?.favs.has(v.id);
    const r = on ? await sb.from('favorites').delete().match({ user_id: me!.profile.id, target_type: 'vocabulary', target_id: v.id }) : await sb.from('favorites').insert({ user_id: me!.profile.id, target_type: 'vocabulary', target_id: v.id });
    if (r.error) toast(r.error.message, 'err'); else q.reload();
  }
  async function review(v: Vocab) { try { await unwrap(sb.rpc('add_to_review', { p_vocab: v.id })); toast(t('vocab.addCard')); } catch (e) { toast(errText(e), 'err'); } }
  async function toList(v: Vocab, list: string) { if (!list) return; const r = await sb.from('vocab_list_items').upsert({ list_id: list, vocabulary_id: v.id }, { onConflict: 'list_id,vocabulary_id' }); toast(r.error ? r.error.message : 'Added to list', r.error ? 'err' : 'ok'); }
  return <div><div className="mb-4 flex flex-wrap gap-2"><Select aria-label="Level" value={level} onChange={(e) => setLvl(e.target.value)} className="!w-auto">{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>
    <Input placeholder={t('vocab.filter')} value={text} onChange={(e) => setText(e.target.value)} className="!w-56" /></div>
    {q.loading ? <Loading /> : !filtered.length ? <Empty>{t('vocab.noWords')}</Empty> :
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((v) => {
        const ch = q.data?.chars.find(c => c.hanzi === v.hanzi);
        return <Card key={v.id} className="!p-4"><div className="flex justify-between"><div><div className="hanzi text-3xl text-royal">{v.hanzi}</div><div className="text-sm text-royal/70">{v.pinyin}</div></div>
          <div className="flex"><SpeakButton text={v.hanzi} /><button aria-label="Favorite" onClick={() => fav(v)} className="p-1.5">{q.data?.favs.has(v.id) ? '⭐' : '☆'}</button></div></div>
          <TranslationPair translations={v.translations} />
          <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => review(v)}>{t('vocab.addCard')}</Button>
            {!!q.data?.lists.length && <Select aria-label={t('vocab.addToList')} className="!w-auto !py-1 text-sm" defaultValue="" onChange={(e) => { toList(v, e.target.value); e.target.value = ''; }}><option value="">+ {t('vocab.addToList')}…</option>{q.data.lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</Select>}
          </div>
          <details className="mt-3 rounded-xl bg-[#f5f8fd] p-3"><summary className="cursor-pointer text-sm font-semibold text-royal">{t('vocab.writeCharacter')}</summary>
            <StrokeAnimation strokes={ch?.strokes ?? []} run={0} hanzi={v.hanzi} />
            <p className="my-2 text-xs text-slate-500">{t('vocab.writeHint')}</p><WritingPad guide={v.hanzi}/>
          </details>
        </Card>;
      })}</div>}
  </div>;
}

function Lists() {
  const lang = useLang(); const t = useT(); const { me } = useAuth(); const [name, setName] = useState(''); const [open, setOpen] = useState<string | null>(null);
  const q = useQuery([open], async () => ({
    lists: await unwrap(sb.from<Row[]>('vocab_lists').select('*').order('created_at')),
    items: open ? await unwrap(sb.from<Row[]>('vocab_list_items').select('vocabulary_id').eq('list_id', open)) : [],
  }));
  const vocab = useQuery([q.data?.items.map((i) => i.vocabulary_id).join(',')], async () => (q.data?.items.length ? unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').in('id', q.data.items.map((i) => i.vocabulary_id))) : []), !!q.data);
  async function create() { if (!name.trim()) return; const r = await sb.from('vocab_lists').insert({ user_id: me!.profile.id, name: name.trim() }); if (r.error) toast(r.error.message, 'err'); else { setName(''); q.reload(); } }
  async function del(id: string) { await sb.from('vocab_lists').delete().eq('id', id); if (open === id) setOpen(null); q.reload(); }
  async function rm(vid: string) { await sb.from('vocab_list_items').delete().match({ list_id: open!, vocabulary_id: vid }); q.reload(); }
  return <div><div className="mb-4 flex gap-2"><Input placeholder={t('vocab.newList')} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="!w-64" /><Button onClick={create}>{t('vocab.createList')}</Button></div>
    {!q.data?.lists.length ? <Empty>{t('vocab.noLists')}</Empty> : <div className="grid gap-4 lg:grid-cols-3"><div className="space-y-2">{q.data.lists.map((l) => <Card key={l.id} className={cn('flex items-center justify-between !p-3', open === l.id && 'ring-2 ring-royal')}><button className="flex-1 text-left font-medium" onClick={() => setOpen(l.id)}>{l.name}</button><Button size="sm" variant="danger" onClick={() => del(l.id)}>✕</Button></Card>)}</div>
      <div className="lg:col-span-2">{open ? (vocab.data?.length ? <div className="grid gap-2 sm:grid-cols-2">{vocab.data.map((v) => <Card key={v.id} className="flex items-center justify-between !p-3"><span><span className="hanzi text-xl">{v.hanzi}</span> <span className="text-sm text-slate-500">{v.pinyin}</span><TranslationPair translations={v.translations} /></span><Button size="sm" variant="ghost" onClick={() => rm(v.id)}>✕</Button></Card>)}</div> : <Empty />) : <Empty>{t('vocab.selectList')}</Empty>}</div></div>}</div>;
}

function Favorites() {
  const lang = useLang(); const t = useT();
  const q = useQuery(['favs'], async () => {
    const f = await unwrap(sb.from<{ target_id: string }[]>('favorites').select('target_id').eq('target_type', 'vocabulary'));
    return f.length ? unwrap(sb.from<Vocab[]>('vocabulary_items').select('*').in('id', f.map((x) => x.target_id))) : [];
  });
  return q.loading ? <Loading /> : !q.data?.length ? <Empty>{t('vocab.noFavorites')}</Empty> : <div className="grid gap-2 sm:grid-cols-2">{q.data.map((v) => <Card key={v.id} className="!p-3"><span className="hanzi text-2xl text-royal">{v.hanzi}</span> <span className="text-sm text-slate-500">{v.pinyin}</span><TranslationPair translations={v.translations} /></Card>)}</div>;
}

export function VocabularyPage() {
  const t = useT(); const [tab, setTab] = useState<'review' | 'browse' | 'lists' | 'favs'>('review');
  return <div><PageHeader title={t('nav.vocabulary')} sub={t('vocab.spaced')} />
    <Tabs value={tab} onChange={setTab} tabs={[{ id: 'review', label: t('vocab.review') }, { id: 'browse', label: t('vocab.browse') }, { id: 'lists', label: t('vocab.lists') }, { id: 'favs', label: t('vocab.favorites') }]} />
    {tab === 'review' && <ReviewSession />}{tab === 'browse' && <Browse />}{tab === 'lists' && <Lists />}{tab === 'favs' && <Favorites />}</div>;
}

interface Dict { id: string; hanzi: string; pinyin: string; pinyin_plain: string; translations: Record<string, string>; examples: { hanzi: string; pinyin?: string; tg?: string; ru?: string; zh?: string; translations?: Record<string, string> }[]; hsk_level: number | null }
export function DictionaryPage() {
  const t = useT(); const lang = useLang();
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  const [hskLevel, setHskLevel] = useState('');
  const res = useQuery([term, hskLevel], async () => {
    const s = term.replace(/[,()*%]/g, ' ').trim();
    const p = plainPinyin(s).replace(/\s+/g, '');
    const conds = s ? [
      `hanzi.ilike.*${s}*`,
      `pinyin_plain.ilike.*${p || s}*`,
      ...['tg', 'ru'].map((l) => `translations->>${l}.ilike.*${s}*`),
    ] : [];
    const base = sb.from<Dict[]>('dictionary_entries').select('id,hanzi,pinyin,pinyin_plain,translations,examples,hsk_level');
    const filtered = hskLevel ? base.eq('hsk_level', Number(hskLevel)) : base;
    const matched = conds.length ? filtered.or(conds.join(',')) : filtered;
    const entries: Dict[] = [];
    for (let offset = 0; ; offset += 1000) {
      const page = await unwrap(matched.order('hanzi').range(offset, offset + 999));
      entries.push(...page);
      if (page.length < 1000) break;
    }
    return entries;
  }, term.length > 0 || hskLevel.length > 0);

  function search(value: string) {
    const next = value.trim();
    if (!next) return;
    setTerm(next);
    setText(next);
  }

  return <div>
    <PageHeader title={t('nav.dictionary')} sub={t('dict.searchHint')} />
    <div className="mb-4 flex flex-wrap gap-2">
      <form className="flex min-w-0 flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); search(text); }}>
        <Input aria-label="Search dictionary" placeholder={t('dict.searchPlaceholder')} value={text} onChange={(e) => setText(e.target.value)} />
        <Button>{t('common.search')}</Button>
      </form>
      <Select aria-label="HSK level" value={hskLevel} onChange={(e) => setHskLevel(e.target.value)}>
        <option value="">{t('dict.allLevels')}</option>
        {[1, 2, 3, 4, 5, 6].map((level) => <option key={level} value={String(level)}>HSK {level}</option>)}
      </Select>
    </div>
    {res.loading ? <Loading /> : term && !res.data?.length ? <Empty>{t('dict.notFound')}</Empty> :
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {res.data?.map((entry) => {
          const example = entry.examples?.[0];
          return <Card key={entry.id} className="!p-4">
            <div className="flex items-center gap-2"><div className="hanzi text-3xl font-semibold text-royal">{entry.hanzi}</div><SpeakButton text={entry.hanzi} /></div>
            <div className="mt-1 text-sm text-royal/70">{entry.pinyin}</div>
            <div className="mt-3 space-y-2 text-sm">
              <p><span className="mr-2 text-xs font-semibold uppercase text-slate-400">Тоҷикӣ</span>{entry.translations?.tg || '—'}</p>
              <p><span className="mr-2 text-xs font-semibold uppercase text-slate-400">Русский</span>{entry.translations?.ru || '—'}</p>
            </div>
            {example?.hanzi && <div className="mt-3 rounded-xl bg-mist/60 p-3">
              <div className="flex items-center gap-2"><p className="hanzi text-base text-ink">{example.hanzi}</p><SpeakButton text={example.hanzi} /></div>
              {example.pinyin && <p className="mt-1 text-sm text-royal/70">{example.pinyin}</p>}
              {(example[lang] || example.translations?.[lang]) && <p className="mt-1 text-sm text-slate-600">{example[lang] || example.translations?.[lang]}</p>}
            </div>}
          </Card>;
        })}
      </div>}
  </div>;
}

interface Ch { id: string; hanzi: string; pinyin: string; meaning_i18n: Record<string, string>; radical: string | null; stroke_count: number | null; strokes: string[]; compounds: { hanzi: string; pinyin?: string; meaning?: string }[] }

type StrokeCharacterData = { strokes: string[]; medians: number[][][] };

export function StrokeAnimation({ strokes, run, hanzi }: { strokes: string[]; run: number; hanzi?: string }) {
  const [strokeGroups, setStrokeGroups] = useState<StrokeCharacterData[]>([]);
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const chars = Array.from(hanzi ?? '');
    if (!chars.length) { setStrokeGroups([]); setUnavailable(true); return; }
    const controller = new AbortController();
    setLoading(true); setUnavailable(false); setStrokeGroups([]);
    Promise.all(chars.map(async (character) => {
      const response = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(character)}.json`, { signal: controller.signal });
      if (!response.ok) throw new Error('Stroke data unavailable');
      const data = await response.json() as Partial<StrokeCharacterData>;
      if (!Array.isArray(data.strokes) || !data.strokes.length || !Array.isArray(data.medians) || data.medians.length !== data.strokes.length) throw new Error('Stroke order data unavailable');
      return { strokes: data.strokes, medians: data.medians };
    })).then((groups) => setStrokeGroups(groups))
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) setUnavailable(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [hanzi]);
  const width = Math.max(1, strokeGroups.length) * 1024;
  let sequence = 0;
  return <div>
    <svg key={run} viewBox={`0 0 ${width} 1024`} className="h-auto w-full max-w-[28rem] rounded-2xl bg-mist/60" role="img" aria-label="Chinese character stroke order animation">
      <path d={strokeGroups.map((_, i) => `M${i * 1024 + 512} 0V1024M${i * 1024} 512H${i * 1024 + 1024}`).join(' ')} stroke="#c9d8ee" strokeWidth="6" strokeDasharray="20 20" />
      {strokeGroups.map((group, groupIndex) => <g key={groupIndex} transform={`translate(${groupIndex * 1024} 0)`}>
        {group.strokes.map((d, i) => <path key={`guide-${i}`} d={d} fill="#123B72" opacity=".12" />)}
        {group.medians.map((points, i) => {
          const order = sequence++;
          const d = points.map(([x, y], pointIndex) => `${pointIndex ? 'L' : 'M'}${x} ${y}`).join(' ');
          return <path key={`stroke-${i}`} d={d} fill="none" stroke="#123B72" strokeWidth="76" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1"
            style={{ animation: `draw-stroke .55s ease-out forwards`, animationDelay: `${order * 0.7}s` }} />;
        })}
      </g>)}
      <style>{`@keyframes draw-stroke{to{stroke-dashoffset:0}}`}</style>
    </svg>
    {loading && <p className="mt-1 text-xs text-slate-500">Loading stroke order…</p>}
    {unavailable && <p className="mt-1 text-xs text-slate-500">Stroke order data is unavailable for this character.</p>}
  </div>;
}
export function WritingPad({ guide }: { guide: string }) {
  const ref = useRef<HTMLCanvasElement>(null); const drawing = useRef(false);
  const pos = (e: RPointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [(e.clientX - r.left) * (ref.current!.width / r.width), (e.clientY - r.top) * (ref.current!.height / r.height)] as const; };
  return <div><div className="relative h-56 w-56"><div className="hanzi pointer-events-none absolute inset-0 grid place-items-center text-[10rem] leading-none text-royal/10">{guide}</div>
    <canvas ref={ref} width={448} height={448} className="absolute inset-0 h-56 w-56 touch-none rounded-2xl ring-1 ring-royal/20" aria-label="Writing pad"
      onPointerDown={(e) => { drawing.current = true; const c = ref.current!.getContext('2d')!; const [x, y] = pos(e); c.beginPath(); c.moveTo(x, y); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = '#123B72'; ref.current!.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (!drawing.current) return; const c = ref.current!.getContext('2d')!; const [x, y] = pos(e); c.lineTo(x, y); c.stroke(); }}
      onPointerUp={() => { drawing.current = false; }} /></div>
    <Button size="sm" variant="secondary" className="mt-2" onClick={() => { const c = ref.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); }}>Clear</Button></div>;
}
function CharQuiz({ chars }: { chars: Ch[] }) {
  const lang = useLang(); const [n, setN] = useState(0); const [score, setScore] = useState(0); const [picked, setPicked] = useState<string | null>(null);
  const q = useMemo(() => { const target = chars[Math.floor(Math.random() * chars.length)]!; const others = chars.filter((c) => c.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3); return { target, opts: [...others, target].sort(() => Math.random() - 0.5) }; }, [n, chars]);
  if (chars.length < 4) return <Empty>At least 4 characters must be published to run a quiz.</Empty>;
  return <Card className="mx-auto max-w-md text-center"><p className="text-sm text-slate-500">Score {score} / {n}</p><p className="my-3 text-lg">Which character means “{meaning(q.target.meaning_i18n, lang)}” ({q.target.pinyin})?</p>
    <div className="grid grid-cols-2 gap-2">{q.opts.map((o) => <button key={o.id} disabled={!!picked} onClick={() => { setPicked(o.id); if (o.id === q.target.id) setScore((s) => s + 1); }} className={cn('hanzi rounded-2xl p-4 text-4xl ring-1 ring-royal/15', picked && (o.id === q.target.id ? 'bg-emerald-100' : o.id === picked ? 'bg-cred/10' : ''))}>{o.hanzi}</button>)}</div>
    {picked && <Button className="mt-4" onClick={() => { setPicked(null); setN((x) => x + 1); }}>Next</Button>}</Card>;
}

export function CharactersPage() {
  const t = useT(); const lang = useLang(); const [tab, setTab] = useState<'browse' | 'quiz'>('browse'); const [text, setText] = useState(''); const [sel, setSel] = useState<Ch | null>(null); const [run, setRun] = useState(0);
  const q = useQuery(['chars'], () => unwrap(sb.from<Ch[]>('characters').select('*').eq('status', 'published').order('hanzi').limit(500)));
  useEffect(() => { setRun((r) => r + 1); }, [sel]);
  const list = (q.data ?? []).filter((c) => !text || c.hanzi.includes(text) || plainPinyin(c.pinyin).includes(plainPinyin(text)) || meaning(c.meaning_i18n, lang).toLowerCase().includes(text.toLowerCase()));
  return <div><PageHeader title={t('nav.characters')} />
    <Tabs value={tab} onChange={setTab} tabs={[{ id: 'browse', label: 'Characters' }, { id: 'quiz', label: 'Quiz' }]} />
    {tab === 'quiz' ? <CharQuiz chars={q.data ?? []} /> : <><Input placeholder="Filter…" value={text} onChange={(e) => setText(e.target.value)} className="mb-4 !w-64" />
      {q.loading ? <Loading /> : !list.length ? <Empty>No characters published yet.</Empty> : <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">{list.map((c) => <button key={c.id} onClick={() => setSel(c)} className="hanzi rounded-2xl bg-white p-3 text-3xl text-royal shadow-sm ring-1 ring-royal/10 hover:bg-mist">{c.hanzi}<div className="font-sans text-[11px] text-slate-500">{c.pinyin}</div></button>)}</div>}</>}
    {sel && <Modal title={`${sel.hanzi} · ${sel.pinyin}`} onClose={() => setSel(null)}><div className="grid gap-4 sm:grid-cols-2"><div><StrokeAnimation strokes={sel.strokes ?? []} run={run} hanzi={sel.hanzi} />{!sel.strokes?.length && <p className="mt-1 text-xs text-slate-500">No stroke data imported for this character.</p>}<Button size="sm" variant="secondary" className="mt-2" onClick={() => setRun((r) => r + 1)}>↻ Replay</Button></div>
      <div><p className="text-lg">{meaning(sel.meaning_i18n, lang)}</p><p className="mt-1 text-sm text-slate-600">Radical: {sel.radical ?? '–'} · Strokes: {sel.stroke_count ?? sel.strokes?.length ?? '–'}</p>
        {sel.compounds?.length > 0 && <div className="mt-3"><b className="text-sm text-royal">Compounds</b>{sel.compounds.map((w, i) => <p key={i} className="text-sm"><span className="hanzi">{w.hanzi}</span> {w.pinyin} {w.meaning}</p>)}</div>}</div>
      <div className="sm:col-span-2"><b className="text-sm text-royal">Writing practice</b><WritingPad guide={sel.hanzi} /></div></div></Modal>}</div>;
}
