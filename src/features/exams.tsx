import { useEffect, useRef, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { learningText as tr, useT, useLearningText as useTr } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { navigate, useParams } from '../lib/router';
import { Badge, Button, Card, Empty, ErrorBox, Loading, LinkButton, PageHeader, Table } from '../components/ui';
import { useLevels } from './learn';
import { QuestionView } from './skills';
import type { Question, Row } from '../types';

/** Audio answers are uploaded to storage; the exam stores only the path. */
async function prepareAnswer(v: unknown, uid: string): Promise<unknown> {
  if (v instanceof Blob) { const path = `${uid}/exam/${crypto.randomUUID()}.webm`; await unwrap(sb.storage.upload('speaking', path, v)); return { audio_path: path }; }
  return v;
}

interface Attempt { id: string; exam_type: string; level_id: string | null; status: string; started_at: string; score_percent: number | null; passed: boolean | null; estimated_level: number | null; score_by_skill: Record<string, number> | null; provisional?: boolean; pending_manual?: number; weak_topics?: { lesson_id: string | null; topic: string | null; section: string; wrong: number }[] | null }

export function ExamsPage() {
  const t = useT(); const tr_ = useTr(); const { me } = useAuth(); const levels = useLevels(); const [busy, setBusy] = useState('');
  const q = useQuery([me?.profile.id, me?.level?.id], async () => {
    return {
      attempts: await unwrap(sb.from<Attempt[]>('exam_attempts').select('*').order('started_at', { ascending: false }).limit(50)),
      bps: await unwrap(sb.from<Row[]>('exam_blueprints').select('id,exam_type,level_id,title,duration_minutes').eq('status', 'published')),
      placementQuestions: await unwrap(sb.from<Row[]>('questions').select('skill,level_id').eq('pool', 'placement').eq('status', 'published')),
      placementLevels: await unwrap(sb.from<Row[]>('hsk_levels').select('id,level').order('level')),
    };
  });
  async function start(type: string, level: string | null) {
    setBusy(type + level);
    try {
      const id = await unwrap(sb.rpc<string>('start_exam_attempt', { p_type: type, p_level: level }));
      navigate(`/app/exams/${id}`);
    } catch (e) {
      const message = errText(e);
      // If a previous click already created the attempt, resume it instead of
      // leaving the learner stuck on the start screen with ATTEMPT_ACTIVE.
      if (message.includes('ATTEMPT_ACTIVE') || message === 'You already have an exam in progress.') {
        try {
          const existing = await unwrap(sb.from<Row[]>('exam_attempts').select('id')
            .eq('exam_type', type).in('status', ['in_progress', 'grading'])
            .order('started_at', { ascending: false }).limit(1));
          if (existing[0]?.id) {
            navigate(`/app/exams/${existing[0].id}`);
            return;
          }
        } catch (lookupError) {
          toast(errText(lookupError), 'err');
          return;
        }
      }
      toast(message, 'err');
    } finally {
      setBusy('');
    }
  }
  const active = q.data?.attempts.find((a) => a.status === 'in_progress');
  const hasBp = (type: string, lvl: string | null) => q.data?.bps.some((b) => b.exam_type === type && (b.level_id ?? null) === lvl);
  const placementReady = (q.data?.placementLevels.length ?? 0) === 6 && (q.data?.placementLevels ?? []).every((level) => ['listening', 'reading', 'vocab_grammar'].every((skill) => q.data!.placementQuestions.filter((x) => x.skill === skill && x.level_id === level.id).length >= 3));
  return <div><PageHeader title={t('nav.exams')} sub={t('exam.internal')} />
    {active && <Card className="mb-4 flex items-center justify-between bg-mist"><span>Шумо имтиҳони нотамом доред ({active.exam_type}).</span><LinkButton to={`/app/exams/${active.id}`}>Идома додан</LinkButton></Card>}
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <div className="grid gap-4 md:grid-cols-2">
      <Card><h2 className="font-semibold text-royal">Санҷиши муайян кардани сатҳ</h2><p className="my-2 text-sm text-slate-600">Шаш марҳилаи пайдарпай аз HSK 1 то HSK 6. Дар ҳар марҳила 3 саволи шунидан, 3 саволи хондан ва 3 саволи луғат ва грамматика мавҷуд аст. Ҳамагӣ 9 савол дар ҳар марҳила; барои ҳар савол 30 сония вақт дода мешавад. Ҳадди гузаштан: 60%.</p>
        <Button disabled={!!busy || !!active || !placementReady} onClick={() => start('placement', null)}>{t('common.start')}</Button>
        {!placementReady && <p className="mt-2 text-xs text-cred">Санҷиш ҳоло дастрас нест: барои ҳар сатҳи HSK аз 1 то 6 дар ҳар яке аз 3 бахш бояд на кам аз 3 саволи нашршуда бошад.</p>}</Card>
      <Card><h2 className="font-semibold text-royal">Имтиҳони ниҳоӣ — {me?.level ? tr_(me.level.name_i18n) : ''}</h2><p className="my-2 text-sm text-slate-600">Барои кушодани сатҳи навбатӣ. Имтиҳонро новобаста аз анҷоми дарсҳо ё видеоҳо супорида метавонед. Ҳадди гузаштан 70%; як кӯшиш дар як рӯз.</p>
        <Button disabled={!!busy || !!active || !me?.level || !hasBp('final', me.level.id)} onClick={() => start('final', me!.level!.id)}>{t('common.start')}</Button>
        {me?.level && !hasBp('final', me.level.id) && <p className="mt-2 text-xs text-cred">Имтиҳон ҳанӯз аз тарафи администратор нашр нашудааст.</p>}</Card>
      {levels.data?.some((l) => me?.level && l.level <= me.level.level && (hasBp('mock', l.id) || hasBp('progress', l.id))) && <Card className="md:col-span-2"><h2 className="font-semibold text-royal">Имтиҳонҳои намунавӣ ва санҷиши пешрафт</h2><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{levels.data?.filter((l) => me?.level && l.level <= me.level.level && (hasBp('mock', l.id) || hasBp('progress', l.id))).map((l) => <div key={l.id} className="flex items-center justify-between rounded-xl bg-mist/60 p-2.5"><span className="text-sm font-medium">{tr_(l.name_i18n)}</span>
        <span className="flex gap-1">{hasBp('mock', l.id) && <Button size="sm" variant="secondary" disabled={!!busy || !!active} onClick={() => start('mock', l.id)}>Намуна</Button>}{hasBp('progress', l.id) && <Button size="sm" variant="secondary" disabled={!!busy || !!active} onClick={() => start('progress', l.id)}>Пешрафт</Button>}</span></div>)}</div></Card>}</div>}
    <h2 className="mb-2 mt-8 font-semibold text-royal">Таърихи имтиҳонҳо</h2>
    {q.data?.attempts.length ? <Table head={['Сана', 'Навъ', 'Ҳолат', 'Хол', 'Натиҷа', '']}>{q.data.attempts.map((a) => <tr key={a.id}><td className="px-3 py-2">{new Date(a.started_at).toLocaleString()}</td><td className="px-3 py-2">{a.exam_type}</td><td className="px-3 py-2"><Badge tone={a.status === 'graded' ? 'green' : 'gray'}>{a.status}</Badge></td><td className="px-3 py-2">{a.score_percent != null ? `${a.score_percent}%` : '–'}</td><td className="px-3 py-2">{a.passed === true ? '✅ гузашт' : a.passed === false ? '❌ нагузашт' : a.estimated_level ? `HSK ${a.estimated_level}` : '–'}</td><td className="px-3 py-2"><LinkButton size="sm" variant="ghost" to={`/app/exams/${a.id}`}>Кушодан</LinkButton></td></tr>)}</Table> : <Empty />}</div>;
}

function Countdown({ to, onEnd }: { to: string; onEnd: () => void }) {
  const [left, setLeft] = useState(Math.max(0, new Date(to).getTime() - Date.now()));
  useEffect(() => { const i = setInterval(() => { const l = Math.max(0, new Date(to).getTime() - Date.now()); setLeft(l); if (l === 0) { clearInterval(i); onEnd(); } }, 1000); return () => clearInterval(i); }, [to, onEnd]);
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  return <span className={left < 60000 ? 'font-semibold text-cred' : 'font-medium text-royal'} aria-live="off">⏱ {m}:{String(s).padStart(2, '0')}</span>;
}

function examAnswerValue(value: unknown): unknown { return value && typeof value === 'object' && !Array.isArray(value) && 'answer' in value ? (value as { answer: unknown }).answer : value; }
interface Payload { attempt: { id: string; exam_type: string; status: string; expires_at: string | null; level_id: string | null }; questions: (Question & { position: number; section: string; answer: unknown })[] }

export function ExamAttemptPage() {
  const t = useT(); const { id = '' } = useParams(); const { reload, me } = useAuth();
  const q = useQuery([id], () => unwrap(sb.rpc<Payload>('get_exam_questions', { p_attempt: id })));
  const [answers, setAnswers] = useState<Record<string, unknown>>({}); const [pending, setPending] = useState<(Question & { question_started_at?: string }) | null | undefined>(undefined); const [busy, setBusy] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(30);
  const [done, setDone] = useState<string | null>(null); const [inactive, setInactive] = useState(false); const submitLock = useRef(false);
  const [stageResult, setStageResult] = useState<{ stage_complete: true; passed: boolean; stage: number; score: number; highest_passed: number; finished: boolean } | null>(null);
  const answersRef = useRef<Record<string, unknown>>({});
  const advanceLock = useRef(false);
  const seeded = useRef(false);
  const data = q.data; const placement = data?.attempt.exam_type === 'placement';
  useEffect(() => { if (data && !seeded.current) { seeded.current = true; setAnswers(Object.fromEntries(data.questions.filter((x) => x.answer != null).map((x) => [x.id, examAnswerValue(x.answer)]))); } }, [data]);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  async function advancePlacement() {
    if (!pending || inactive || advanceLock.current) return;
    advanceLock.current = true; setBusy(true);
    try {
      const answer = answersRef.current[pending.id];
      await unwrap(sb.rpc('save_exam_answer', { p_attempt: id, p_question: pending.id, p_answer: answer === undefined ? { skipped: true } : await prepareAnswer(answer, me!.profile.id) }));
      q.reload();
    } catch (e) {
      advanceLock.current = false;
      const message = errText(e);
      if (message.includes('ATTEMPT_NOT_ACTIVE') || message.includes('ATTEMPT_NOT_FOUND')) setInactive(true);
      else toast(message, 'err');
    } finally { setBusy(false); }
  }
  useEffect(() => {
    if (!placement || !pending || done || inactive) return;
    advanceLock.current = false;
    const startedAt = pending.question_started_at ? new Date(pending.question_started_at).getTime() : Date.now();
    const endsAt = startedAt + 30000;
    setRemainingSeconds(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left === 0) { window.clearInterval(timer); void advancePlacement(); }
    }, 250);
    return () => window.clearInterval(timer);
    // The timer must restart only when the current question changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placement, pending?.id, done, inactive]);
  useEffect(() => {
    if (!data || data.attempt.status !== 'in_progress' || !placement) return;
    if (stageResult) return;
    // Always ask the server for the next placement question so its 30-second
    // start timestamp is authoritative, including after a page refresh.
    unwrap(sb.rpc<Question | { stage_complete: true; passed: boolean; stage: number; score: number; highest_passed: number; finished: boolean } | null>('next_placement_question', { p_attempt: id })).then((nq) => {
      if (nq && 'stage_complete' in nq) {
        setPending(null); setStageResult(nq);
        if (nq.finished) { setDone('graded'); q.reload(); void reload(); }
      } else { setPending(nq as Question | null); if (nq) q.reload(); }
    }).catch((e) => { const message = errText(e); if (message.includes('ATTEMPT_NOT_ACTIVE') || message.includes('ATTEMPT_NOT_FOUND')) setInactive(true); else toast(message, 'err'); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.questions.length, data?.questions.filter((x) => x.answer != null).length, stageResult]);
  const submit = async () => {
    if (submitLock.current || inactive) return;
    submitLock.current = true; setBusy(true);
    try { const r = await unwrap(sb.rpc<string>('submit_exam_attempt', { p_attempt: id })); setDone(r); await reload(); }
    catch (e) { const message = errText(e); if (message.includes('ATTEMPT_NOT_ACTIVE') || message.includes('ATTEMPT_NOT_FOUND')) setInactive(true); else toast(message, 'err'); }
    finally { submitLock.current = false; setBusy(false); }
  };
  if (q.loading) return <Loading />;
  if (q.error && (q.error.includes('ATTEMPT_NOT_ACTIVE') || q.error.includes('ATTEMPT_NOT_FOUND'))) return <div className="mx-auto max-w-xl"><Card className="text-center"><h2 className="text-lg font-semibold text-royal">Кӯшиши санҷиш фаъол нест</h2><p className="my-2 text-sm text-slate-600">Ин саҳифа ба кӯшиши кӯҳна ё анҷомёфта тааллуқ дорад. Ба саҳифаи имтиҳонҳо баргардед ва кӯшиши фаъоли худро идома диҳед.</p><LinkButton to="/app/exams">Бозгашт ба санҷишҳо</LinkButton></Card></div>;
  if (q.error || !data) return <ErrorBox message={errText(new Error(q.error ?? ''))} />;
  if (inactive) return <div className="mx-auto max-w-xl"><Card className="text-center"><h2 className="text-lg font-semibold text-royal">Кӯшиши санҷиш фаъол нест</h2><p className="my-2 text-sm text-slate-600">Ҷавобҳои нав қабул намешаванд. Ба саҳифаи имтиҳонҳо баргардед ва кӯшиши фаъоли худро идома диҳед.</p><LinkButton to="/app/exams">Бозгашт ба санҷишҳо</LinkButton></Card></div>;
  if (done === 'expired' || data.attempt.status === 'expired' || (data.attempt.expires_at && new Date(data.attempt.expires_at).getTime() <= Date.now())) return <div className="mx-auto max-w-xl"><Card className="text-center"><h2 className="text-lg font-semibold text-royal">Вақти санҷиш ба анҷом расид</h2><p className="my-2 text-sm text-slate-600">Муҳлати 45-дақиқаии ин кӯшиши имтиҳон ба анҷом расид. Ҷавобҳои нав қабул намешаванд. Барои оғози санҷиши нав ба саҳифаи имтиҳонҳо баргардед.</p><LinkButton to="/app/exams">Бозгашт ба санҷишҳо</LinkButton></Card></div>;
  if (data.attempt.status !== 'in_progress' || done) return <ExamResult id={id} />;
  async function save(qid: string, v: unknown) {
    setAnswers((a) => ({ ...a, [qid]: v }));
    if (!placement || v === undefined) { try { await unwrap(sb.rpc('save_exam_answer', { p_attempt: id, p_question: qid, p_answer: await prepareAnswer(v, me!.profile.id) })); } catch (e) { const message = errText(e); if (message.includes('ATTEMPT_NOT_ACTIVE') || message.includes('ATTEMPT_NOT_FOUND') || message.includes('EXPIRED')) { setInactive(true); await q.reload(); } else toast(message, 'err'); } }
  }
  async function placementNext() { await advancePlacement(); }
  async function continuePlacementStage() {
    setBusy(true);
    try {
      const next = await unwrap(sb.rpc<(Question & { question_started_at?: string }) | { stage_complete: true; passed: boolean; stage: number; score: number; highest_passed: number; finished: boolean } | null>('next_placement_question', { p_attempt: id }));
      setStageResult(null);
      if (next && 'stage_complete' in next) { setStageResult(next); if (next.finished) { setDone('graded'); q.reload(); await reload(); } }
      else { setPending(next as Question | null); if (next) q.reload(); }
    } catch (e) { const message = errText(e); if (message.includes('ATTEMPT_NOT_ACTIVE') || message.includes('ATTEMPT_NOT_FOUND')) setInactive(true); else toast(message, 'err'); }
    finally { setBusy(false); }
  }
  const list = placement ? [] : data.questions;
  const answered = placement ? data.questions.filter((x) => x.answer != null).length : Object.keys(answers).length;
  return <div className="mx-auto max-w-3xl">
    <PageHeader title={placement ? 'Санҷиши муайян кардани сатҳ' : `Имтиҳон: ${{ placement: 'Муайян кардани сатҳ', final: 'ниҳоӣ', mock: 'намунавӣ', progress: 'пешрафт' }[data.attempt.exam_type] ?? data.attempt.exam_type}`} sub={t('exam.internal')} actions={data.attempt.expires_at && !placement ? <Countdown to={data.attempt.expires_at} onEnd={submit} /> : undefined} />
    {placement ? (stageResult ? <Card className="mx-auto max-w-xl text-center"><div className="text-3xl font-semibold text-royal">HSK {stageResult.stage}</div><p className="mt-2 text-lg font-semibold">{stageResult.passed ? `Шумо HSK ${stageResult.stage}-ро бомуваффақият гузаштед!` : 'Ин марҳиларо нагузаштед.'}</p><p className="my-2 text-slate-600">Натиҷа: {stageResult.score}% · Ҳадди гузаштан: 60%</p><p className="mb-4 text-sm text-slate-600">{stageResult.finished ? (stageResult.highest_passed > 0 ? `Сатҳи охирини гузаштаи шумо: HSK ${stageResult.highest_passed}.` : 'Шумо ҳоло ягон сатҳро нагузаштед. Барои омодагӣ бештар машқ кунед.') : `Марҳилаи навбатӣ: HSK ${stageResult.stage + 1}.`}</p>
        {!stageResult.passed && <div className="mt-4 rounded-2xl bg-mist/70 p-4 text-left">
          <h3 className="font-semibold text-royal">Нақшаи омодагӣ барои 7 рӯз</h3>
          <p className="mt-1 text-sm text-slate-600">Ҳар рӯз 30 дақиқа ҷудо кунед. Баъд аз такрор санҷишро аз нав супоред.</p>
          <ol className="mt-3 space-y-2 text-sm">
            <li><b>Рӯзи 1:</b> <LinkButton size="sm" variant="ghost" to="/app/listening">Шунидан</LinkButton> — 3 аудио ва саволҳо.</li>
            <li><b>Рӯзи 2:</b> <LinkButton size="sm" variant="ghost" to="/app/reading">Хондан</LinkButton> — 2 матн ва саволҳои фаҳмиш.</li>
            <li><b>Рӯзи 3:</b> <LinkButton size="sm" variant="ghost" to="/app/vocabulary">Луғат</LinkButton> — такрори калимаҳои сатҳи HSK {stageResult.stage}.</li>
            <li><b>Рӯзи 4:</b> <LinkButton size="sm" variant="ghost" to="/app/grammar">Грамматика</LinkButton> — қоидаҳо ва сохтани ҷумлаҳо.</li>
            <li><b>Рӯзи 5:</b> такрори шунидан ва хондан.</li>
            <li><b>Рӯзи 6:</b> ислоҳи хатогиҳо дар <LinkButton size="sm" variant="ghost" to="/app/mistakes">Дафтари хатогиҳо</LinkButton>.</li>
            <li><b>Рӯзи 7:</b> <LinkButton size="sm" variant="ghost" to="/app/exams">имтиҳони такрорӣ</LinkButton>.</li>
          </ol>
        </div>}{!stageResult.finished && <Button size="lg" disabled={busy} onClick={continuePlacementStage}>Идома ба HSK {stageResult.stage + 1}</Button>}{stageResult.finished && <Button size="lg" onClick={() => navigate('/app/exams')}>Бозгашт ба имтиҳонҳо</Button>}</Card> : pending === undefined ? <Loading /> : pending ? <div><div className="mb-2 flex items-center justify-between gap-3 text-sm text-slate-500"><span>Саволи {data.questions.filter((x) => x.answer != null).length + 1} · {({ listening: 'Шунидан', reading: 'Хондан', writing: 'Навиштан', vocab_grammar: 'Луғат ва грамматика' } as Record<string, string>)[pending.skill] ?? pending.skill}</span><span className={remainingSeconds <= 10 ? 'font-semibold text-cred' : 'font-semibold text-royal'}>⏱ {remainingSeconds} сония</span></div>
        <QuestionView q={pending} value={answers[pending.id]} onChange={(v) => { answersRef.current = { ...answersRef.current, [pending.id]: v }; setAnswers((a) => ({ ...a, [pending.id]: v })); }} pinyin shuffleSeed={placement ? id : undefined} />
        <div className="mt-4 flex justify-end"><Button size="lg" disabled={busy} onClick={placementNext}>{t('common.next')}</Button></div></div>
        : <Card className="text-center"><p className="mb-3">Ба ҳамаи саволҳо ҷавоб дода шуд.</p><Button size="lg" disabled={busy} onClick={submit}>Анҷом додан ва дидани натиҷа</Button></Card>)
      : <><div className="mb-3 text-sm text-slate-500">{answered} аз {list.length} савол ҷавоб дода шуд</div>
        <div className="space-y-3">{list.map((x, i) => <div key={x.id}><div className="mb-1 text-xs text-slate-500">Саволи №{i + 1} · {x.section}</div><QuestionView q={x} value={answers[x.id]} onChange={(v) => save(x.id, v)} pinyin /></div>)}</div>
        <div className="mt-4 flex justify-end"><Button size="lg" disabled={busy} onClick={submit}>{t('common.submit')}</Button></div></>}</div>;
}

export function ExamResult({ id }: { id: string }) {
  const t = useT();
  const q = useQuery([id], () => unwrap(sb.rpc<{ attempt: Attempt; items: { question: Question; section: string; answer: unknown; is_correct: boolean | null; score: number | null; max_score: number | null; feedback: string | null; correct: unknown; explanation: Record<string, string> | null }[] }>('get_attempt_review', { p_attempt: id })));
  const lessons = useQuery([id, q.data?.attempt.weak_topics?.length], async () => { const ids = (q.data?.attempt.weak_topics ?? []).map((w) => w.lesson_id).filter(Boolean) as string[]; return ids.length ? unwrap(sb.from<Row[]>('lessons').select('id,title_i18n').in('id', ids)) : []; }, !!q.data);
  if (q.loading) return <Loading />;
  if (q.error || !q.data) return <div className="mx-auto max-w-xl"><Card className="text-center"><h2 className="text-lg font-semibold text-royal">Ҷавобҳо фиристода шуданд</h2><p className="my-2 text-slate-600">Ҷавобҳои навиштан ва гуфтугӯи шумо барои санҷиши администратор фиристода шуданд. Натиҷа баъди санҷиш дар таърихи имтиҳонҳо пайдо мешавад.</p><LinkButton to="/app/exams">{t('nav.exams')}</LinkButton></Card></div>;
  const a = q.data.attempt; const wrong = q.data.items.filter((i) => i.is_correct === false); const pending = q.data.items.filter((i) => i.score === null);
  return <div className="mx-auto max-w-3xl">
    <PageHeader title="Натиҷаи имтиҳон" sub={t('exam.internal')} />
    {a.provisional && <div className="mb-4" role="status" data-testid="provisional"><ErrorBox message={`Натиҷаи пешакӣ: ${a.pending_manual ?? pending.length} ҷавоби навиштан ё гуфтугӯ ҳанӯз санҷида нашудааст. Натиҷа баъди санҷиши администратор нав мешавад.`} /></div>}
    <Card className="mb-4 text-center">
      <div className="text-5xl font-semibold text-royal">{a.score_percent}%</div>
      {a.passed === true && <p className="mt-2 text-lg text-emerald-700">{a.exam_type === 'placement' ? `Шумо HSK ${a.estimated_level ?? 6}-ро бомуваффақият гузаштед!` : '✅ Имтиҳон гузашт — сатҳи навбатӣ кушода шуд'}</p>}
      {a.passed === false && <p className="mt-2 text-lg text-cred">{a.exam_type === 'placement' ? (a.estimated_level ? `Ин марҳиларо нагузаштед. Сатҳи охирини гузаштаи шумо: HSK ${a.estimated_level}.` : 'Шумо ҳоло ягон сатҳи HSK-ро нагузаштед.') : 'Имтиҳон нагузашт. Барои гузаштан 70% хол лозим аст. Пагоҳ метавонед дубора кӯшиш кунед.'}</p>}
      {a.estimated_level && <div className="mt-2"><p className="text-lg">{a.exam_type === 'placement' ? 'Сатҳи HSK-и шумо — кушода шуд:' : 'Сатҳи тавсияшаванда:'} <b>HSK {a.estimated_level}</b>{a.provisional ? ' (натиҷаи пешакӣ)' : ''}</p><p className="mx-auto mt-1 max-w-md text-xs text-slate-600">{t('recommended.note')}</p></div>}
      {a.score_by_skill && <div className="mt-4 flex flex-wrap justify-center gap-2">{Object.entries(a.score_by_skill).map(([k, v]) => <Badge key={k}>{k}: {v}%</Badge>)}</div>}
    </Card>
    {pending.length > 0 && <Card className="mb-4"><h3 className="font-semibold text-royal">Дар интизори санҷиши администратор ({pending.length})</h3><p className="text-sm text-slate-600">Ҷавобҳои навиштан ва гуфтугӯ аз ҷониби администратор мувофиқи меъёрҳои нашршуда санҷида мешаванд. Санҷиши автоматӣ истифода намешавад.</p></Card>}
    {!!a.weak_topics?.length && <Card className="mb-4" data-testid="weak-topics"><h3 className="font-semibold text-royal">Мавзӯъҳое, ки бояд такрор шаванд</h3><p className="mb-2 text-xs text-slate-500">Аз рӯи ҷавобҳои нодурусти шумо муайян шудаанд.</p>
      <ul className="space-y-1 text-sm">{a.weak_topics.map((w, i) => { const l = lessons.data?.find((x) => x.id === w.lesson_id); return <li key={i} className="flex justify-between"><span>{w.topic ?? (l ? tr(l.title_i18n as never) : w.section)} <Badge tone="gray">{w.section}</Badge></span>{w.lesson_id ? <LinkButton size="sm" variant="ghost" to={`/app/courses/lesson/${w.lesson_id}`}>Такрор кардан</LinkButton> : <span>{w.wrong} ҷавоби нодуруст</span>}</li>; })}</ul>
    </Card>}
    {a.passed === false && <Card className="mb-4" data-testid="automatic-study-plan">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><Badge tone="blue">Нақшаи шахсии омӯзиш</Badge><h3 className="mt-2 text-lg font-semibold text-royal">Нақшаи омӯзишии 7-рӯза</h3>
          <p className="mt-1 text-sm text-slate-600">Нақша аз рӯи натиҷаи имтиҳони шумо сохта шудааст. Аввал малакаҳои холашон пастро такрор кунед.</p></div>
        <span className="rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-royal">30–40 дақиқа дар рӯз</span>
      </div>
      {(() => {
        const labels: Record<string, { title: string; path: string; task: string }> = {
          listening: { title: 'Шунидан', path: '/app/listening', task: '3 машқи аудиоиро гӯш кунед ва ба саволҳо ҷавоб диҳед.' },
          reading: { title: 'Хондан', path: '/app/reading', task: '2 матни сатҳи худро хонед ва саволҳои фаҳмишро ҳал кунед.' },
          vocab_grammar: { title: 'Луғат ва грамматика', path: '/app/vocabulary', task: '20 калимаи муҳимро такрор кунед ва баъд грамматикаро машқ кунед.' },
          writing: { title: 'Навиштан', path: '/app/writing', task: '5 ҷумла нависед ва сохтори онҳоро санҷед.' },
          speaking: { title: 'Гуфтугӯ', path: '/app/speaking', task: 'Матни кӯтоҳро бо овози баланд хонед ва талаффузро машқ кунед.' },
        };
        const ranked = Object.entries(a.score_by_skill ?? {}).filter(([k, v]) => labels[k] && Number.isFinite(Number(v))).sort((x, y) => Number(x[1]) - Number(y[1])).map(([k]) => k);
        const focus = [...new Set([...ranked, 'vocab_grammar', 'listening', 'reading'])].filter((k) => labels[k]).slice(0, 3);
        const plan = [
          { day: 1, skill: focus[0], task: 'Аввалин малакаи заифро аз нав омӯзед.' },
          { day: 2, skill: focus[1], task: 'Малакаи дуюми заифро бо машқҳо мустаҳкам кунед.' },
          { day: 3, skill: focus[2], task: 'Луғат ва ибораҳои асосии сатҳро такрор кунед.' },
          { day: 4, skill: 'vocab_grammar', task: 'Қоидаҳои грамматикиро такрор карда, ҷумла созед.' },
          { day: 5, skill: focus[0], task: 'Малакаи аввалро боз санҷед ва хатогиҳоро ислоҳ кунед.' },
          { day: 6, skill: focus[1], task: 'Ҷавобҳои нодурусти имтиҳонро аз нав таҳлил кунед.' },
          { day: 7, skill: null, task: 'Санҷиши машқӣ супоред ва пешрафти худро муқоиса кунед.' },
        ];
        return <ol className="mt-4 space-y-2">{plan.map((item) => {
          const skill = item.skill ? labels[item.skill] : null;
          return <li key={item.day} className="flex gap-3 rounded-xl border border-slate-100 p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mist text-sm font-semibold text-royal">{item.day}</span>
            <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-royal">Рӯзи {item.day}{skill ? ` · ${skill.title}` : ' · Санҷиши ҷамъбастӣ'}</p>
              <p className="mt-1 text-sm text-slate-600">{item.day === 1 || item.day === 2 || item.day === 3 ? skill?.task : item.task}</p>
              {skill && <LinkButton className="mt-2" size="sm" variant="ghost" to={skill.path}>Оғози машқ →</LinkButton>}
              {!skill && <LinkButton className="mt-2" size="sm" variant="ghost" to="/app/exams">Ба имтиҳонҳо →</LinkButton>}
            </div>
          </li>;
        })}</ol>;
      })()}
      {!!a.weak_topics?.length && <p className="mt-3 text-xs text-slate-500">Мавзӯъҳои мушаххаси такрорӣ низ дар бахши «Мавзӯъҳои заиф» нишон дода шудаанд.</p>}
    </Card>}
    <h2 className="mb-2 font-semibold text-royal">Таҳлили ҷавобҳои нодуруст ({wrong.length})</h2>
    {!wrong.length ? <Empty>Ҳамаи ҷавобҳо дурустанд 🎉</Empty> : <div className="space-y-3">{wrong.map((w, i) => <Card key={i} className="!p-4"><Badge tone="gray">{w.section}</Badge><p className="hanzi mt-1 text-xl">{w.question.prompt.hanzi ?? tr(w.question.prompt.text_i18n as never)}</p>
      <p className="mt-1 text-sm">Ҷавоби шумо: <b>{JSON.stringify(w.answer)}</b></p>{w.correct != null && <p className="text-sm">Ҷавоби дуруст: <b>{JSON.stringify((w.correct as Row | null)?.answer ?? (w.correct as Row | null)?.answers)}</b></p>}{w.feedback && <p className="mt-1 text-sm text-slate-600">{w.feedback}</p>}{w.explanation && <p className="mt-1 text-sm text-slate-600">{tr(w.explanation as never)}</p>}</Card>)}</div>}
    <div className="mt-6 flex gap-2"><LinkButton to="/app/exams">{t('nav.exams')}</LinkButton><LinkButton variant="secondary" to="/app/courses">{t('nav.courses')}</LinkButton></div>
  </div>;
}
