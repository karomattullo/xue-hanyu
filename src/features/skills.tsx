import { useEffect, useRef, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, fnError, toast, useQuery } from '../lib/query';
import { CRITERIA, CRITERION_LABEL } from '../lib/grading';
import { useT, useTr, useLang, tr } from '../lib/i18n';
import { useAuth, useCapabilities } from '../lib/auth';
import { useParams } from '../lib/router';
import { Badge, Button, Card, Empty, ErrorBox, Loading, LinkButton, LockBanner, NotConfigured, PageHeader, PremiumGate, ProgressBar, Select, TextArea, cn, speak } from '../components/ui';
import { useLevels } from './learn';
import type { Exercise, Question } from '../types';

export function AudioPlayer({ bucket = 'audio', path }: { bucket?: string; path: string }) {
  const q = useQuery([bucket, path], () => unwrap(sb.storage.signedUrl(bucket, path, 3600)));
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

const typeLabel: Record<string, string> = { single_choice: 'Choose one', true_false: 'True / False', fill_blank: 'Fill in', ordering: 'Arrange', short_text: 'Short answer', dictation: 'Dictation', free_writing: 'Writing', audio_response: 'Speaking' };

export function QuestionView({ q, value, onChange, pinyin, result }: { q: Question; value: unknown; onChange: (v: unknown) => void; pinyin: boolean; result?: { correct?: boolean; manual?: boolean; correct_answer?: unknown; explanation?: Record<string, string> } }) {
  const tr_ = useTr(); const lang = useLang(); const p = q.prompt;
  const opts = q.options ?? [];
  const chosen = Array.isArray(value) ? (value as string[]) : [];
  return <Card className={cn('space-y-3', result && (result.manual ? '' : result.correct ? 'ring-emerald-400' : 'ring-cred/50'))}>
    <div className="flex items-center justify-between"><Badge tone="gray">{typeLabel[q.type] ?? q.type}</Badge>{result && !result.manual && <span>{result.correct ? '✅' : '❌'}</span>}</div>
    {p.text_i18n && <p className="text-lg">{tr_(p.text_i18n)}</p>}
    {p.hanzi && <p className="hanzi text-3xl text-royal">{p.hanzi}{pinyin && p.pinyin && <span className="block font-sans text-sm text-royal/70">{p.pinyin}</span>}</p>}
    {p.image_path && <PromptImage path={p.image_path} />}{p.audio_path && <AudioPlayer path={p.audio_path} />}
    {q.type === 'single_choice' && <div className="grid gap-2">{opts.map((o) => <button key={o.id} disabled={!!result} onClick={() => onChange(o.id)} className={cn('hanzi rounded-xl px-4 py-2.5 text-left ring-1 ring-royal/15 transition', value === o.id && 'bg-royal text-white')}>{o.text}{pinyin && o.pinyin && <span className="ml-2 font-sans text-sm opacity-70">{o.pinyin}</span>}</button>)}</div>}
    {q.type === 'true_false' && <div className="flex gap-2">{[true, false].map((b) => <Button key={String(b)} disabled={!!result} variant={value === b ? 'primary' : 'secondary'} onClick={() => onChange(b)}>{b ? 'True' : 'False'}</Button>)}</div>}
    {['fill_blank', 'short_text', 'dictation'].includes(q.type) && <input aria-label="Answer" disabled={!!result} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className="hanzi w-full rounded-xl border border-royal/20 px-3 py-2.5 text-lg outline-none focus:border-royal" />}
    {q.type === 'ordering' && <div><div className="mb-2 min-h-12 rounded-xl bg-mist p-2">{chosen.length ? chosen.map((id) => <span key={id} className="hanzi mr-1 inline-block rounded-lg bg-white px-2 py-1">{opts.find((o) => o.id === id)?.text}</span>) : <span className="text-sm text-slate-500">Tap the words in order</span>}</div>
      <div className="flex flex-wrap gap-2">{opts.filter((o) => !chosen.includes(o.id)).map((o) => <button key={o.id} disabled={!!result} onClick={() => onChange([...chosen, o.id])} className="hanzi rounded-xl px-3 py-1.5 ring-1 ring-royal/20">{o.text}</button>)}{!!chosen.length && !result && <Button size="sm" variant="ghost" onClick={() => onChange([])}>Reset</Button>}</div></div>}
    {q.type === 'free_writing' && <TextArea aria-label="Your text" value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={3000} className="hanzi" />}
    {q.type === 'audio_response' && <Recorder onDone={(b) => onChange(b)} />}
    {result && !result.manual && !result.correct && result.correct_answer != null && <p className="text-sm text-slate-600">Correct answer: <b className="hanzi">{JSON.stringify((result.correct_answer as Record<string, unknown>).answer ?? (result.correct_answer as Record<string, unknown>).answers)}</b></p>}
    {result?.explanation && <p className="rounded-lg bg-mist/70 p-2 text-sm">{tr(result.explanation as never, lang)}</p>}</Card>;
}

interface WritingFb { rubric: Record<string, number>; comments?: Record<string, string>; corrected?: string | null; summary?: string | null; provider?: string; model?: string }
interface SpeakFb { transcript: string; expected?: string | null; match_percent?: number | null; feedback?: { grammar?: string | null; vocabulary?: string | null; corrected?: string | null }; notice: string; stt?: { provider: string; model: string } }
type Fb = { writing?: WritingFb; speaking?: SpeakFb; error?: string };

export function RubricFeedback({ fb }: { fb: WritingFb }) {
  return <div className="space-y-2 text-sm" data-testid="writing-feedback"><div className="font-semibold text-royal">AI evaluation <span className="font-normal text-slate-500">({fb.provider} · {fb.model})</span></div>
    {CRITERIA.free_writing.map((c) => <div key={c}><div className="flex justify-between"><span>{CRITERION_LABEL[c]}</span><b>{fb.rubric[c]} / 5</b></div><ProgressBar value={(fb.rubric[c] ?? 0) * 20} />{fb.comments?.[c] && <p className="text-slate-600">{fb.comments[c]}</p>}</div>)}
    {fb.corrected && <p className="rounded-lg bg-mist/70 p-2"><b>Corrected:</b> <span className="hanzi">{fb.corrected}</span></p>}{fb.summary && <p>{fb.summary}</p>}
    <p className="text-xs text-slate-500">AI feedback can contain mistakes.</p></div>;
}
export function SpeakingFeedback({ a }: { a: SpeakFb }) {
  return <div className="space-y-2 text-sm" data-testid="speaking-feedback"><div className="font-semibold text-royal">Speech recognition result</div>
    <p>Heard: <span className="hanzi text-lg">{a.transcript || '(nothing recognised)'}</span></p>
    {a.expected && <p>Target: <span className="hanzi">{a.expected}</span> — transcript match <b>{a.match_percent}%</b></p>}
    {a.feedback && <div className="rounded-lg bg-mist/70 p-2">{a.feedback.grammar && <p><b>Grammar:</b> {a.feedback.grammar}</p>}{a.feedback.vocabulary && <p><b>Vocabulary:</b> {a.feedback.vocabulary}</p>}{a.feedback.corrected && <p><b>Corrected:</b> <span className="hanzi">{a.feedback.corrected}</span></p>}</div>}
    <p className="rounded-lg bg-cred/5 p-2 text-xs text-slate-700">{a.notice}</p></div>;
}

/** Correct-pronunciation audio. Server voice (Premium + configured TTS) or the browser voice as a clearly labelled fallback. */
export function PronounceButton({ text }: { text: string }) {
  const caps = useCapabilities(); const { isPremium } = useAuth(); const [busy, setBusy] = useState(false);
  async function play() {
    if (caps.tts && isPremium) {
      setBusy(true); const r = await sb.functions.invoke<{ audio_base64: string; mime: string }>('tts', { text, lang: 'zh' }); setBusy(false);
      if (r.data) { new Audio(`data:${r.data.mime};base64,${r.data.audio_base64}`).play(); return; }
      toast(`${fnError(r.error!)} Using the browser voice instead.`, 'err');
    }
    if (!speak(text)) toast('No voice available on this device', 'err');
  }
  return <Button size="sm" variant="secondary" disabled={busy} onClick={play}>🔊 Hear it {caps.tts && isPremium ? '' : '(browser voice)'}</Button>;
}

export function ExercisePage() {
  const t = useT(); const tr_ = useTr(); const { id = '' } = useParams(); const { me, isPremium } = useAuth(); const caps = useCapabilities();
  const [answers, setAnswers] = useState<Record<string, unknown>>({}); const [pinyin, setPinyin] = useState(me?.settings.show_pinyin ?? true);
  const [res, setRes] = useState<{ score_percent: number; results: { question_id: string; correct?: boolean; manual?: boolean }[] } | null>(null); const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState<Record<string, Fb>>({});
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
      const objective: Record<string, unknown> = {}; const out: Record<string, Fb> = {};
      for (const question of qs) {
        const v = answers[question.id]; if (v === undefined) continue;
        if (question.type === 'free_writing') {
          const sub = await unwrap(sb.from<{ id: string }[]>('writing_submissions').insert({ user_id: me!.profile.id, question_id: question.id, mode: pinyin ? 'pinyin' : 'no_pinyin', text_zh: String(v) }).select('id'));
          if (!caps.chat) out[question.id] = { error: 'AI evaluation is not available (no AI provider is configured). Your text was saved.' };
          else { const r = await sb.functions.invoke<{ feedback: WritingFb }>('ai', { task: 'writing', text: String(v), prompt: question.prompt.hanzi ?? '', submission_id: sub[0]?.id }); out[question.id] = r.error ? { error: fnError(r.error) } : { writing: r.data!.feedback }; }
        } else if (question.type === 'audio_response') {
          const path = `${me!.profile.id}/${crypto.randomUUID()}.webm`;
          await unwrap(sb.storage.upload('speaking', path, v as Blob));
          const sub = await unwrap(sb.from<{ id: string }[]>('speaking_submissions').insert({ user_id: me!.profile.id, question_id: question.id, audio_path: path, status: 'recorded' }).select('id'));
          if (!caps.stt) out[question.id] = { error: 'Speech recognition is not configured on the server. Your recording was saved but not analysed.' };
          else { const r = await sb.functions.invoke<{ analysis: SpeakFb }>('speech-analyze', { submission_id: sub[0]?.id }); out[question.id] = r.error ? { error: fnError(r.error) } : { speaking: r.data!.analysis }; }
        } else objective[question.id] = v;
      }
      setFb(out); setRes(await unwrap(sb.rpc('submit_exercise', { p_exercise: id, p_answers: objective })));
    } catch (e) { toast(errText(e), 'err'); }
    setBusy(false);
  }
  const resMap = new Map(res?.results.map((r) => [r.question_id, r]));
  const hasSpeaking = qs.some((x) => x.type === 'audio_response');
  return <div className="mx-auto max-w-3xl"><PageHeader title={tr_(ex.title_i18n)} sub={tr_(ex.instructions_i18n)} actions={<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pinyin} onChange={(e) => setPinyin(e.target.checked)} /> Pinyin</label>} />
    {hasSpeaking && !caps.stt && <div className="mb-4"><NotConfigured what="speech recognition (STT_PROVIDER). Recordings are saved; no transcript or feedback is produced. Pronunciation/tones are never scored" /></div>}
    {!qs.length ? <Empty>This exercise has no questions yet.</Empty> : <div className="space-y-3">{qs.map((x, i) => <div key={x.id}><div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>#{i + 1}</span>{x.type === 'audio_response' && x.prompt.hanzi && <PronounceButton text={x.prompt.hanzi} />}</div>
      <QuestionView q={x} value={answers[x.id]} onChange={(v) => setAnswers((a) => ({ ...a, [x.id]: v }))} pinyin={pinyin} result={resMap.get(x.id) as never} />
      {fb[x.id]?.error && <div className="mt-2"><ErrorBox message={fb[x.id]!.error!} /></div>}{fb[x.id]?.writing && <Card className="mt-2"><RubricFeedback fb={fb[x.id]!.writing!} /></Card>}{fb[x.id]?.speaking && <Card className="mt-2"><SpeakingFeedback a={fb[x.id]!.speaking!} /></Card>}</div>)}</div>}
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
