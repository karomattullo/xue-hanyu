import { useEffect, useRef, useState } from 'react';
import { pinyin as toPinyin } from 'pinyin-pro';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { CRITERIA, CRITERION_LABEL } from '../lib/grading';
import { learningText as tr, useT, useLang, useLearningText as useTr } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useParams } from '../lib/router';
import { Badge, Button, Card, Empty, ErrorBox, Loading, LinkButton, LockBanner, PageHeader, PremiumGate, ProgressBar, Select, TextArea, cn, speak } from '../components/ui';
import { useLevels } from './learn';
import type { Exercise, Question } from '../types';

export function AudioPlayer({ bucket = 'audio', path }: { bucket?: string; path: string }) {
  const q = useQuery([bucket, path], () => path.startsWith('/') || path.startsWith('http://') || path.startsWith('https://') ? Promise.resolve(path) : unwrap(sb.storage.signedUrl(bucket, path, 3600)));
  if (q.loading) return <span className="text-sm text-slate-500">…</span>;
  if (q.error || !q.data) return <span className="text-sm text-cred">Audio unavailable</span>;
  return <audio controls src={q.data} className="w-full" preload="none" />;
}
function PromptImage({ path }: { path: string }) {
  const q = useQuery([path], () => unwrap(sb.storage.signedUrl('images', path)));
  return q.data ? <img src={q.data} alt="" className="max-h-60 rounded-xl" /> : null;
}

export function Recorder({ onDone }: { onDone: (b: Blob) => void }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null); const [url, setUrl] = useState(''); const [err, setErr] = useState('');
  const chunks = useRef<Blob[]>([]);
  async function start() {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream); chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); const b = new Blob(chunks.current, { type: (r.mimeType || 'audio/webm').split(';')[0] }); setUrl(URL.createObjectURL(b)); onDone(b); };
      r.start(); setRec(r);
    } catch { setErr('Microphone is not available or permission was denied.'); }
  }
  return <div className="space-y-2">{err && <ErrorBox message={err} />}
    {rec?.state === 'recording' ? <Button variant="red" onClick={() => { rec.stop(); setRec(null); }}>⏹ Stop</Button> : <Button variant="secondary" onClick={start}>🎙️ {url ? 'Record again' : 'Record'}</Button>}
    {url && <audio controls src={url} className="w-full" />}</div>;
}

const typeLabel: Record<string, string> = { single_choice: 'Як ҷавобро интихоб кунед', true_false: 'Дуруст ё нодуруст', fill_blank: 'Ҷойи холиро пур кунед', ordering: 'Калимаҳоро ба тартиб гузоред', short_text: 'Ҷавоби кӯтоҳ', dictation: 'Имло', free_writing: 'Навиштан', audio_response: 'Гуфтугӯ' };

const hasHanzi = (value?: string) => !!value && /[\u3400-\u9fff]/.test(value);
const pinyinFor = (value?: string, saved?: string) => { if (!value || !hasHanzi(value)) return ''; const generated = toPinyin(value); return generated || saved || ''; };
function optionLabel(option: NonNullable<Question['options']>[number], lang: 'tg' | 'ru' | 'zh') {
  // Placement questions may have only Tajik/Russian option text and no Chinese label.
  // Never render an empty button just because the selected locale key is absent.
  return option.text_i18n?.[lang] || option.text || option.text_i18n?.tg || option.text_i18n?.ru || option.text_i18n?.zh || '';
}
function shuffleQuestionOptions<T>(options: T[], seed: string): T[] {
  const shuffled = [...options];
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  for (let i = shuffled.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
export function QuestionView({ q, value, onChange, pinyin, result, shuffleSeed }: { q: Question; value: unknown; onChange: (v: unknown) => void; pinyin: boolean; result?: { correct?: boolean; manual?: boolean; correct_answer?: unknown; explanation?: Record<string, string> }; shuffleSeed?: string }) {
  const tr_ = useTr(); const lang = useLang(); const p = q.prompt;
  // A stable per-attempt order prevents the correct answer from always appearing first.
  // Option IDs are preserved, so answer saving and grading remain unchanged.
  const opts = shuffleSeed ? shuffleQuestionOptions(q.options ?? [], `${shuffleSeed}:${q.id}`) : (q.options ?? []);
  const chosen = Array.isArray(value) ? (value as string[]) : [];
  const promptZh = p.text_i18n?.zh;
  const passage = (p as typeof p & { passage_hanzi?: string; passage_pinyin?: string }).passage_hanzi;
  const passagePinyin = (p as typeof p & { passage_pinyin?: string }).passage_pinyin;
  const selectedLabel = (id: string) => { const o = opts.find((x) => x.id === id); return o ? optionLabel(o, lang) : id; };
  return <Card className={cn('space-y-3', result && (result.manual ? '' : result.correct ? 'ring-emerald-400' : 'ring-cred/50'))}>
    <div className="flex items-center justify-between"><Badge tone="gray">{typeLabel[q.type] ?? q.type}</Badge>{result && !result.manual && <span>{result.correct ? '✅' : '❌'}</span>}</div>
    {p.audio_path && <div className="rounded-xl border border-royal/15 bg-mist/60 p-3"><p className="mb-2 flex items-center gap-2 text-sm font-semibold text-royal">🎧 Аудио — аввал гӯш кунед</p><AudioPlayer path={p.audio_path} /></div>}
    {p.text_i18n && !p.audio_path && <p className="text-lg">{tr_(p.text_i18n)}</p>}
    {(p as typeof p & { admin_script_hanzi?: string }).admin_script_hanzi && !p.audio_path && <Button size="sm" variant="secondary" onClick={() => { if (!speak((p as typeof p & { admin_script_hanzi: string }).admin_script_hanzi)) toast('Овози чинӣ дар ин дастгоҳ дастрас нест.', 'err'); }}>▶️ Шунидани матн</Button>}
    {pinyin && promptZh && hasHanzi(promptZh) && promptZh !== p.hanzi && <div className="rounded-lg bg-mist/60 p-2"><p className="hanzi text-lg text-royal">{promptZh}</p><p className="text-sm text-royal/70">{pinyinFor(promptZh)}</p></div>}
    {p.hanzi && <div><p className="hanzi text-3xl text-royal">{p.hanzi}</p>{pinyin && <p className="font-sans text-sm text-royal/70">{pinyinFor(p.hanzi, p.pinyin)}</p>}</div>}
    {passage && <div className="rounded-xl bg-mist/60 p-3"><p className="hanzi whitespace-pre-wrap text-lg leading-8 text-royal">{passage}</p>{pinyin && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-royal/70">{pinyinFor(passage, passagePinyin)}</p>}</div>}
    {p.image_path && <PromptImage path={p.image_path} />}
    {q.type === 'single_choice' && <div className="grid gap-2">{opts.map((o) => {
      const label = optionLabel(o, lang);
      const zh = o.text_i18n?.zh && hasHanzi(o.text_i18n.zh) ? o.text_i18n.zh : (hasHanzi(o.text) ? o.text : '');
      const pronunciation = pinyinFor(zh || label, o.pinyin);
      return <button type="button" key={o.id} disabled={!!result} onClick={() => onChange(o.id)} className={cn('w-full rounded-xl border border-royal/20 bg-white px-4 py-3 text-left text-slate-800 shadow-sm transition-colors hover:border-royal/50 hover:bg-mist/60', value === o.id && 'border-royal bg-royal text-white hover:bg-royal')}>
        <span className={hasHanzi(label) ? 'hanzi block' : 'block'}>{label}</span>
        {pinyin && zh && zh !== label && <span className="hanzi mt-1 block text-sm text-royal/80">{zh}</span>}
        {pinyin && pronunciation && <span className="mt-1 block font-sans text-sm text-royal/70">{pronunciation}</span>}
      </button>;
    })}</div>}
    {q.type === 'true_false' && <div className="flex gap-2">{[true, false].map((b) => <Button key={String(b)} type="button" disabled={!!result} variant={value === b ? 'primary' : 'secondary'} onClick={() => onChange(b)}>{b ? 'Дуруст' : 'Нодуруст'}</Button>)}</div>}
    {['fill_blank', 'short_text', 'dictation'].includes(q.type) && <input aria-label="Ҷавоб" disabled={!!result} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className="hanzi w-full rounded-xl border border-royal/20 px-3 py-2.5 text-lg outline-none focus:border-royal" />}
    {q.type === 'ordering' && <div><div className="mb-2 min-h-12 rounded-xl bg-mist p-2">{chosen.length ? chosen.map((id) => <span key={id} className="hanzi mr-1 inline-block rounded-lg bg-white px-2 py-1">{selectedLabel(id)}</span>) : <span className="text-sm text-slate-500">Калимаҳоро бо тартиби дуруст интихоб кунед</span>}</div>
      <div className="flex flex-wrap gap-2">{opts.filter((o) => !chosen.includes(o.id)).map((o) => <button type="button" key={o.id} disabled={!!result} onClick={() => onChange([...chosen, o.id])} className="rounded-xl px-3 py-1.5 ring-1 ring-royal/20"><span className={hasHanzi(optionLabel(o, lang)) ? 'hanzi block' : 'block'}>{optionLabel(o, lang)}</span>{pinyin && pinyinFor(optionLabel(o, lang), o.pinyin) && <span className="block text-xs text-royal/70">{pinyinFor(optionLabel(o, lang), o.pinyin)}</span>}</button>)}{!!chosen.length && !result && <Button size="sm" variant="ghost" onClick={() => onChange([])}>Аз нав</Button>}</div></div>}
    {q.type === 'free_writing' && <TextArea aria-label="Ҷавоби худро нависед" value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={3000} className="hanzi" />}
    {q.type === 'audio_response' && <Recorder onDone={(b) => onChange(b)} />}
    {result && !result.manual && !result.correct && result.correct_answer != null && <p className="text-sm text-slate-600">Ҷавоби дуруст: <b className="hanzi">{JSON.stringify((result.correct_answer as Record<string, unknown>).answer ?? (result.correct_answer as Record<string, unknown>).answers)}</b></p>}
    {result?.explanation && <p className="rounded-lg bg-mist/70 p-2 text-sm">{tr(result.explanation as never)}</p>}</Card>;
}

/** Correct-pronunciation audio. Server voice (Premium + configured TTS) or the browser voice as a clearly labelled fallback. */
export function PronounceButton({ text }: { text: string }) {
  function play() { if (!speak(text)) toast('No voice available on this device', 'err'); }
  return <Button size="sm" variant="secondary" onClick={play}>🔊 Hear it (browser voice)</Button>;
}

export function ExercisePage() {
  const t = useT(); const tr_ = useTr(); const lang = useLang(); const { id = '' } = useParams(); const { me, isPremium } = useAuth();
  const [answers, setAnswers] = useState<Record<string, unknown>>({}); const [pinyin, setPinyin] = useState(me?.settings.show_pinyin ?? true);
  const [res, setRes] = useState<{ score_percent: number; results: { question_id: string; correct?: boolean; manual?: boolean }[] } | null>(null); const [busy, setBusy] = useState(false);
  const q = useQuery([id], async () => ({
    ex: await unwrap(sb.from<Exercise>('exercises').select('*').eq('id', id).maybeSingle()),
    qs: await unwrap(sb.from<Question[]>('questions').select('*').eq('exercise_id', id).eq('status', 'published').order('sort_order')),
  }));
  if (q.loading) return <Loading />;
  if (q.error || !q.data?.ex) return <div className="space-y-3"><ErrorBox message={q.error ?? 'This exercise was not found or is not available on your plan.'} />{!isPremium && <LockBanner />}</div>;
  const { ex, qs } = q.data;
  if (['writing', 'speaking'].includes(ex!.skill) && !isPremium) return <PremiumGate title={t(`nav.${ex!.skill}`)} />;
  async function submit() {
    setBusy(true);
    try {
      const objective: Record<string, unknown> = {};
      for (const question of qs) {
        const v = answers[question.id]; if (v === undefined) continue;
        if (question.type === 'free_writing') {
          await unwrap(sb.from('writing_submissions').insert({ user_id: me!.profile.id, question_id: question.id, mode: pinyin ? 'pinyin' : 'no_pinyin', text_zh: String(v) }));
        } else if (question.type === 'audio_response') {
          const path = `${me!.profile.id}/${crypto.randomUUID()}.webm`;
          await unwrap(sb.storage.upload('speaking', path, v as Blob));
          await unwrap(sb.from('speaking_submissions').insert({ user_id: me!.profile.id, question_id: question.id, audio_path: path, status: 'recorded' }));
        } else objective[question.id] = v;
      }
      const result = await unwrap(sb.rpc('submit_exercise', { p_exercise: id, p_answers: objective }));
      await unwrap(sb.rpc('generate_learning_path'));
      setRes(result);
      toast('Ҷавобҳо санҷида шуданд; хатогиҳо ба нақшаи такрор илова шуданд.');
    } catch (e) { toast(errText(e), 'err'); }
    setBusy(false);
  }
  const resMap = new Map(res?.results.map((r) => [r.question_id, r]));
  return <div className="mx-auto max-w-3xl"><PageHeader title={tr_(ex.title_i18n)} sub={tr_(ex.instructions_i18n)} actions={<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pinyin} onChange={(e) => setPinyin(e.target.checked)} /> Pinyin</label>} />
    {!qs.length ? <Empty>This exercise has no questions yet.</Empty> : <div className="space-y-3">{qs.map((x, i) => <div key={x.id}><div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>#{i + 1}</span>{x.type === 'audio_response' && x.prompt.hanzi && <PronounceButton text={x.prompt.hanzi} />}</div>
      <QuestionView q={x} value={answers[x.id]} onChange={(v) => setAnswers((a) => ({ ...a, [x.id]: v }))} pinyin={pinyin} result={resMap.get(x.id) as never} />
      {x.type === 'free_writing' && res && (() => {
        const sample = (x.prompt as typeof x.prompt & { sample_answer?: { hanzi?: string; pinyin?: string } }).sample_answer;
        if (!sample?.hanzi) return null;
        const sampleTitle = lang === 'ru' ? 'Пример ответа' : lang === 'zh' ? '参考答案' : 'Ҷавоби намунавӣ';
        const sampleNote = lang === 'ru' ? 'Это образец для сравнения, а не единственный правильный ответ.' : lang === 'zh' ? '这是参考范例，并非唯一正确答案。' : 'Ин намуна барои муқоиса аст, на ҷавоби ягонаи дуруст.';
        return <Card className="mt-3 space-y-2 border border-royal/15 bg-mist/50">
          <div><h4 className="font-semibold text-royal">{sampleTitle}</h4><p className="text-xs text-slate-500">{sampleNote}</p></div>
          <p className="hanzi whitespace-pre-wrap text-lg leading-8 text-royal">{sample.hanzi}</p>
          {pinyin && sample.pinyin && <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">{sample.pinyin}</p>}
        </Card>;
      })()}
      {['free_writing', 'audio_response'].includes(x.type) && <p className="mt-2 text-xs text-slate-500">Your response is saved for review; no automated evaluation is used.</p>}</div>)}</div>}
    {res ? <Card className="mt-4 text-center"><div className="text-3xl font-semibold text-royal">{res.score_percent}%</div><p className="text-sm text-slate-600">on auto-graded questions</p><LinkButton className="mt-3" to="/app/courses" variant="secondary">{t('common.back')}</LinkButton></Card>
      : !!qs.length && <div className="mt-4 flex justify-end"><Button size="lg" onClick={submit} disabled={busy}>{t('common.submit')}</Button></div>}</div>;
}

export function SkillPage({ skill, titleKey, intro }: { skill: 'listening' | 'reading' | 'writing' | 'speaking'; titleKey: string; intro: string }) {
  const t = useT(); const tr_ = useTr(); const { me } = useAuth(); const levels = useLevels(); const [lvl, setLvl] = useState('');
  const level = lvl || me?.level?.id || '';
  const q = useQuery([skill, level], async () => ({
    ex: await unwrap(sb.from<Exercise[]>('exercises').select('*').eq('skill', skill).eq('level_id', level).eq('status', 'published').order('created_at')),
    res: await unwrap(sb.from<{ exercise_id: string; score_percent: number }[]>('exercise_results').select('exercise_id,score_percent')),
  }), !!level);
  const best = new Map<string, number>(); q.data?.res.forEach((r) => best.set(r.exercise_id, Math.max(best.get(r.exercise_id) ?? 0, Number(r.score_percent))));
  useEffect(() => { document.title = `${t(titleKey)} · HanYu Academy`; }, [t, titleKey]);
  return <div><PageHeader title={t(titleKey)} sub={intro} actions={<Select aria-label="Level" value={level} onChange={(e) => setLvl(e.target.value)}>{levels.data?.map((l) => <option key={l.id} value={l.id}>{tr_(l.name_i18n)}</option>)}</Select>} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.ex.length ? <Empty>No {skill} exercises published for this level yet.</Empty> :
      <div className="grid gap-3 sm:grid-cols-2">{q.data.ex.map((e) => <Card key={e.id} className="flex items-center justify-between"><div><h3 className="font-semibold text-royal">{tr_(e.title_i18n)}</h3>{best.has(e.id) && <span className="text-xs text-slate-500">Best: {best.get(e.id)}%</span>}</div><LinkButton to={`/app/practice/${e.id}`} size="sm">{t('common.start')}</LinkButton></Card>)}</div>}</div>;
}
