import { useState } from 'react';
import { pinyin } from 'pinyin-pro';
import { sb, unwrap } from '../../lib/supabase';
import { errText, toast, useQuery } from '../../lib/query';
import { CRITERIA, CRITERION_LABEL, isRubricComplete, rubricScore, type FreeType } from '../../lib/grading';
import { AudioPlayer } from '../skills';
import { tr, learningText, useT, adminText } from '../../lib/i18n';
import { useAuth, useCapabilities } from '../../lib/auth';
import { headBytes, validatePresentation } from '../../lib/files';
import { plainPinyin } from '../../lib/pinyin';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Field, Input, Loading, Modal, NotConfigured, PageHeader, Select, TextArea } from '../../components/ui';
import type { PFile, Presentation, Row } from '../../types';

export function HomeworkReview() {
  const [feedback, setFeedback] = useState<Record<string,string>>({});
  const q = useQuery(['homework-review'], async () => {
    const submissions = await unwrap(sb.from<Row[]>('homework_submissions').select('*').order('submitted_at',{ascending:false}).limit(200));
    const assignmentIds = [...new Set(submissions.map((x) => x.assignment_id))];
    const userIds = [...new Set(submissions.map((x) => x.user_id))];
    const assignments = assignmentIds.length ? await unwrap(sb.from<Row[]>('homework_assignments').select('*').in('id',assignmentIds)) : [];
    const profiles = userIds.length ? await unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id',userIds)) : [];
    const files = await Promise.all(submissions.map(async (x) => x.file_path ? (await sb.storage.signedUrl('homework',x.file_path,3600)).data : null));
    return { submissions, assignments, profiles, files };
  });
  async function review(id: number, status: 'approved'|'needs_revision') {
    const r = await sb.rpc('admin_review_homework',{p_submission:id,p_status:status,p_feedback:feedback[String(id)] ?? null});
    if (r.error) toast(errText(r.error),'err'); else { toast(status === 'approved' ? 'Homework approved' : 'Revision requested'); q.reload(); }
  }
  return <div><PageHeader title={adminText("Homework review")} sub={adminText("Review Pro student submissions and approve or request a revision.")} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.submissions.length ? <Empty>{adminText("No homework submissions yet.")}</Empty> :
      <div className="space-y-3">{q.data.submissions.map((s,i) => {
        const a=q.data!.assignments.find((x)=>x.id===s.assignment_id); const p=q.data!.profiles.find((x)=>x.id===s.user_id);
        return <Card key={s.id}><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold text-royal">{a?.title_i18n?.tg ?? a?.title_i18n?.ru ?? a?.title_i18n?.en ?? 'Homework'}</h3><p className="text-xs text-slate-500">{p?.display_name ?? 'Student'} · {new Date(s.submitted_at).toLocaleString()}</p></div><Badge tone={s.status==='approved'?'green':s.status==='needs_revision'?'red':'blue'}>{s.status}</Badge></div>
          {s.answer_text && <div className="mt-3 whitespace-pre-wrap rounded-xl bg-mist p-3 text-sm">{s.answer_text}</div>}
          {q.data!.files[i] && <p className="mt-2"><a className="text-sm font-semibold text-royal underline" href={q.data!.files[i]} target="_blank" rel="noreferrer">{adminText("Open notebook photo")}</a></p>}
          {s.status !== 'approved' && <div className="mt-3 space-y-2"><TextArea rows={2} value={feedback[String(s.id)] ?? ''} onChange={(e)=>setFeedback((v)=>({...v,[String(s.id)]:e.target.value}))} placeholder={adminText("Feedback for the student (optional)…")}/>
            <div className="flex flex-wrap gap-2"><Button size="sm" onClick={()=>review(s.id,'approved')}>{adminText("Approve")}</Button><Button size="sm" variant="secondary" onClick={()=>review(s.id,'needs_revision')}>{adminText("Request revision")}</Button></div></div>}
          {s.admin_feedback && <p className="mt-2 text-sm text-slate-500">{adminText("Previous feedback:")} {s.admin_feedback}</p>}
        </Card>;
      })}</div>}
  </div>;
}

export function PresentationsAdmin() {
  const caps = useCapabilities(); const { me } = useAuth();
  const [lesson, setLesson] = useState(''); const [edit, setEdit] = useState<Row | null>(null); const [busy, setBusy] = useState('');
  const lessons = useQuery(['lessons-all'], async () => {
    const ls = await unwrap(sb.from<Row[]>('lessons').select('id,title_i18n,unit_id,status'));
    const us = await unwrap(sb.from<Row[]>('units').select('id,title_i18n,course_id')); const cs = await unwrap(sb.from<Row[]>('courses').select('id,title_i18n'));
    return ls.map((l) => { const u = us.find((x) => x.id === l.unit_id); const c = cs.find((x) => x.id === u?.course_id); return { id: l.id, label: `${learningText(c?.title_i18n ?? {})} › ${learningText(u?.title_i18n ?? {})} › ${learningText(l.title_i18n ?? {})}` }; }).sort((a, b) => a.label.localeCompare(b.label));
  });
  const q = useQuery([lesson], async () => {
    const ps = await unwrap(sb.from<Presentation[]>('presentations').select('*').eq('lesson_id', lesson).order('sort_order'));
    const files = ps.length ? await unwrap(sb.from<PFile[]>('presentation_files').select('*').in('presentation_id', ps.map((p) => p.id)).order('created_at', { ascending: false })) : [];
    return { ps, files };
  }, !!lesson);

  async function savePres() {
    if (!edit) return; const isNew = !edit.id;
    const row = { title_i18n: edit.title_i18n ?? {}, description_i18n: edit.description_i18n ?? {}, allow_download: !!edit.allow_download, status: edit.status ?? 'draft', is_demo: !!edit.is_demo, ...(edit.access_level ? { access_level: edit.access_level } : {}) };
    if (!tr(row.title_i18n)) { toast('Title is required', 'err'); return; }
    const r = isNew ? await sb.from('presentations').insert({ ...row, lesson_id: lesson, sort_order: (q.data?.ps.length ?? 0) + 1, created_by: me!.profile.id }) : await sb.from('presentations').update(row).eq('id', edit.id);
    if (r.error) toast(r.error.message, 'err'); else { toast('Saved'); setEdit(null); q.reload(); }
  }
  async function move(p: Presentation, dir: -1 | 1) {
    const list = q.data!.ps; const i = list.findIndex((x) => x.id === p.id); const o = list[i + dir]; if (!o) return;
    await sb.from('presentations').update({ sort_order: -1 }).eq('id', p.id);
    await sb.from('presentations').update({ sort_order: p.sort_order }).eq('id', o.id);
    await sb.from('presentations').update({ sort_order: o.sort_order }).eq('id', p.id); q.reload();
  }
  async function remove(p: Presentation) {
    if (!confirm('Delete this presentation and its files?')) return;
    const paths = q.data!.files.filter((f) => f.presentation_id === p.id).map((f) => f.storage_path);
    if (paths.length) await sb.storage.remove('presentations', paths);
    const r = await sb.from('presentations').delete().eq('id', p.id); if (r.error) toast(r.error.message, 'err'); else q.reload();
  }
  async function pageCount(file: File): Promise<number | null> {
    if (!file.name.toLowerCase().endsWith('.pdf')) return null;
    try { const pdfjs: any = await import('pdfjs-dist'); pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs'; const d = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), cMapUrl: '/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/pdfjs/standard_fonts/' }).promise; const n = d.numPages; d.destroy(); return n; } catch { return null; }
  }
  async function upload(p: Presentation, file: File) {
    setBusy(p.id);
    try {
      const check = validatePresentation(file.name, file.size, await headBytes(file));
      if (!check.ok) throw new Error(`Rejected: ${check.error}`);
      const ext = check.kind === 'pdf' ? 'pdf' : 'pptx'; const path = `${p.id}/${crypto.randomUUID()}.${ext}`; const pages = await pageCount(file);
      await unwrap(sb.storage.upload('presentations', path, file));
      const r = await sb.functions.invoke<{ needs_companion_pdf: boolean }>('presentation-finalize', { presentation_id: p.id, path, name: file.name, page_count: pages });
      if (r.error && (r.error.code === 'NETWORK' || r.error.status === 404)) {
        // function not deployed (local dev): register the file directly; browser-side validation only
        await unwrap(sb.from('presentation_files').update({ is_current: false }).eq('presentation_id', p.id).eq('kind', check.kind === 'pdf' ? 'original_pdf' : 'original_pptx'));
        await unwrap(sb.from('presentation_files').insert({ presentation_id: p.id, kind: check.kind === 'pdf' ? 'original_pdf' : 'original_pptx', storage_path: path, size_bytes: file.size, page_count: pages, mime_type: check.kind === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.presentationml.presentation', conversion: 'not_needed' }));
        if (pages) await sb.from('presentations').update({ page_count: pages }).eq('id', p.id);
        toast('Uploaded (validated in the browser only — deploy the presentation-finalize function for server validation)');
      } else if (r.error) { await sb.storage.remove('presentations', [path]); throw new Error(r.error.message); }
      else toast(r.data?.needs_companion_pdf ? 'PPTX uploaded. Also upload a PDF export of it so students can view the slides.' : 'Uploaded');
      q.reload();
    } catch (e) { toast((e as Error).message, 'err'); }
    setBusy('');
  }
  async function delFile(f: PFile) { if (!confirm('Delete this file?')) return; await sb.storage.remove('presentations', [f.storage_path]); await sb.from('presentation_files').delete().eq('id', f.id); q.reload(); }
  async function convert(f: PFile) { const r = await sb.functions.invoke('presentation-convert', { file_id: f.id }); toast(r.error ? `${r.error.code}: ${r.error.message}` : 'Conversion started', r.error ? 'err' : 'ok'); q.reload(); }
  const setI = (k: string, v: string) => setEdit((e) => ({ ...(e ?? {}), [k]: { ...((e?.[k] as object) ?? {}), zh: v } }));
  return <div><PageHeader title={adminText("Presentations")} sub={adminText("Attach PPTX/PDF slide decks to lesson topics. Students view them inside the site.")} actions={lesson ? <Button onClick={() => setEdit({ status: 'draft', allow_download: false })}>＋ New presentation</Button> : undefined} />
    {!caps.converter && <div className="mb-4"><NotConfigured what={adminText("Not configured: PPTX→PDF converter. PPTX files are stored, but slides are only viewable once you also upload a PDF export (or configure the converter service). The feature stays disabled until the administrator sets it up (see README).")} /></div>}
    <Field label={adminText("Lesson topic")}><Select value={lesson} onChange={(e) => setLesson(e.target.value)}><option value="">{adminText("Select a lesson…")}</option>{lessons.data?.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</Select></Field>
    <div className="mt-4 space-y-3">{lesson && (q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.ps.length ? <Empty>{adminText("No presentations for this lesson yet.")}</Empty> : q.data.ps.map((p, i) => { const files = q.data!.files.filter((f) => f.presentation_id === p.id);
      return <Card key={p.id}><div className="flex flex-wrap items-start justify-between gap-2"><div><b className="text-royal">{i + 1}. {learningText(p.title_i18n ?? {})}</b> {p.is_demo && <DemoBadge />}<div className="mt-1 flex gap-1"><Badge tone={p.status === 'published' ? 'green' : 'gray'}>{p.status}</Badge><Badge tone={p.access_level === 'premium' ? 'red' : 'green'}>{p.access_level}</Badge><Badge tone="gray">download {p.allow_download ? 'on' : 'off'}</Badge></div></div>
        <div className="flex flex-wrap gap-1"><Button size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(p, -1)}>↑</Button><Button size="sm" variant="ghost" aria-label="Move down" disabled={i === q.data!.ps.length - 1} onClick={() => move(p, 1)}>↓</Button><Button size="sm" variant="secondary" onClick={() => setEdit(p as never)}>{adminText("Edit")}</Button><Button size="sm" variant="danger" onClick={() => remove(p)}>{adminText("Delete")}</Button></div></div>
        <ul className="my-3 space-y-1 text-sm">{files.map((f) => <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-mist/60 px-3 py-1.5"><span>{f.kind} · {(f.size_bytes / 1048576).toFixed(1)} MB · {f.is_current ? 'current' : 'old'} · {f.conversion}{f.conversion_error ? ` (${f.conversion_error})` : ''}</span><span>{f.kind === 'original_pptx' && caps.converter && <Button size="sm" variant="ghost" onClick={() => convert(f)}>Convert</Button>}<Button size="sm" variant="ghost" onClick={() => delFile(f)}>✕</Button></span></li>)}{!files.length && <li className="text-slate-500">{adminText("No files yet.")}</li>}</ul>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-royal px-4 py-2 text-sm font-medium text-white">{busy === p.id ? 'Uploading…' : files.length ? '⬆ Replace / add file (PPTX or PDF)' : '⬆ Upload PPTX or PDF'}<input type="file" className="hidden" accept=".pdf,.pptx,application/pdf" disabled={busy === p.id} onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(p, f); e.target.value = ''; }} /></label></Card>; }))}</div>
    {edit && <Modal title={edit.id ? 'Edit presentation' : 'New presentation'} onClose={() => setEdit(null)}><div className="space-y-4">
      <Field label="Title (中文)"><Input value={(edit.title_i18n as Row | undefined)?.zh ?? ''} onChange={(e) => setI('title_i18n', e.target.value)} /></Field>
      <Field label="Description (中文)"><TextArea value={(edit.description_i18n as Row | undefined)?.zh ?? ''} onChange={(e) => setI('description_i18n', e.target.value)} /></Field>
      <div className="grid gap-3 sm:grid-cols-3"><Field label="Access"><Select value={edit.access_level ?? ''} onChange={(e) => setEdit({ ...edit, access_level: e.target.value })}><option value="">(default)</option><option value="free">free</option><option value="premium">premium</option></Select></Field>
        <Field label="Status"><Select value={edit.status ?? 'draft'} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option>draft</option><option>published</option><option>archived</option></Select></Field>
        <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.allow_download} onChange={(e) => setEdit({ ...edit, allow_download: e.target.checked })} /> Allow download</label></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.is_demo} onChange={(e) => setEdit({ ...edit, is_demo: e.target.checked })} /> DEMO content</label>
      <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={savePres}>Save</Button></div></div></Modal>}</div>;
}

export function GradingAdmin() {
  const q = useQuery(['grading'], async () => {
    const ans = await unwrap(sb.from<Row[]>('exam_answers').select('*').eq('needs_review', true).is('score', null).order('answered_at', { ascending: true }).limit(100));
    const qs = ans.length ? await unwrap(sb.from<Row[]>('questions').select('id,prompt,skill,type,max_score,level_id,topic').in('id', [...new Set(ans.map((a) => a.question_id))])) : [];
    const w = await unwrap(sb.from<Row>('app_settings').select('value').eq('key', 'grading.weights').maybeSingle());
    const levels = [...new Set(qs.map((x) => x.level_id).filter(Boolean))];
    const levelRows = levels.length ? await unwrap(sb.from<Row[]>('hsk_levels').select('id,level').in('id', levels)) : [];
    const attempts = [...new Set(ans.map((x) => x.attempt_id))];
    const attemptRows = attempts.length ? await unwrap(sb.from<Row[]>('exam_attempts').select('id,exam_type,level_id,started_at,submitted_at').in('id', attempts)) : [];
    return { rows: ans.map((a): Row => ({ ...a, q: qs.find((x) => x.id === a.question_id), level: levelRows.find((l) => l.id === qs.find((x) => x.id === a.question_id)?.level_id)?.level, attempt: attemptRows.find((x) => x.id === a.attempt_id) })), weights: (w?.value ?? {}) as Record<string, number> };
  });
  const [rub, setRub] = useState<Record<string, Record<string, number>>>({}); const [fb, setFb] = useState<Record<string, string>>({});
  async function grade(a: Row, type: FreeType) {
    const k = a.attempt_id + a.question_id;
    try { await unwrap(sb.rpc('admin_grade_answer', { p_attempt: a.attempt_id, p_question: a.question_id, p_rubric: rub[k] ?? {}, p_feedback: fb[k] ?? '' })); toast('Graded'); q.reload(); }
    catch (e) { toast(errText(e), 'err'); }
    void type;
  }
  return <div><PageHeader title="Writing & speaking grading" sub="Score each criterion 0–5. The score is the weighted mean of the criteria (weights: Settings → grading.weights). All writing and speaking answers are reviewed by an administrator." />
    {q.loading ? <Loading /> : !q.data?.rows.length ? <Empty>Nothing to grade.</Empty> : <div className="space-y-3">{q.data.rows.map((a) => {
      const k = a.attempt_id + a.question_id; const type = (a.q?.type ?? 'free_writing') as FreeType; const r = rub[k] ?? {}; const ready = isRubricComplete(type, r);
      const preview = ready ? rubricScore(type, r, Number(a.max_score), q.data!.weights) : null; const audio = a.answer && typeof a.answer === 'object' ? (a.answer as Row).audio_path as string | undefined : undefined;
      return <Card key={k}><div className="flex flex-wrap items-center gap-2"><Badge tone="gray">{a.q?.skill}</Badge><Badge>{type}</Badge><Badge tone="blue">HSK {a.level ?? '—'}</Badge><Badge tone="gray">{a.attempt?.exam_type ?? 'exam'}</Badge><span className="text-xs text-slate-500">Max: {a.max_score}</span></div><p className="mt-2 text-sm font-medium text-slate-700">{tr(a.q?.prompt?.text_i18n ?? a.q?.prompt?.instruction_i18n ?? a.q?.prompt?.title_i18n) || a.q?.topic || 'Writing task'}</p>
        {a.q?.prompt?.hanzi && <p className="hanzi mt-2 text-lg">{a.q.prompt.hanzi}</p>}
        {a.q?.prompt?.sample_answer?.hanzi && <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3"><p className="text-xs font-semibold text-royal">Sample answer · reference only</p><p className="hanzi mt-2 whitespace-pre-wrap text-sm">{a.q.prompt.sample_answer.hanzi}</p><p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">{a.q.prompt.sample_answer.pinyin}</p><p className="mt-1 text-xs text-slate-500">Accept other correct answers; do not require exact wording.</p></div>}
        {audio ? <div className="mt-2"><AudioPlayer bucket="speaking" path={audio} /></div> : <p className="hanzi mt-2 whitespace-pre-wrap rounded-xl bg-mist p-3">{typeof a.answer === 'string' ? a.answer : (a.answer && typeof a.answer === 'object' ? JSON.stringify(a.answer) : '(no text answer)')}</p>}
        <div className="mt-3 rounded-xl bg-mist/60 p-3"><p className="text-xs font-semibold text-slate-600">Scoring guide · each criterion 0–5</p><p className="mt-1 text-xs text-slate-500">Grammar: accuracy and word order · Vocabulary: appropriate range and use · Structure: organization and coherence · Relevance: fulfills the task.</p></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">{CRITERIA[type].map((c) => <label key={c} className="text-xs text-slate-500">{CRITERION_LABEL[c]}<Input type="number" min={0} max={5} step={0.5} aria-label={`${c} score`} value={r[c] ?? ''} onChange={(e) => setRub({ ...rub, [k]: { ...r, [c]: e.target.value === '' ? (undefined as never) : Number(e.target.value) } })} /></label>)}</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-4"><div className="sm:col-span-3"><Input placeholder="Feedback to the student" value={fb[k] ?? ''} onChange={(e) => setFb({ ...fb, [k]: e.target.value })} /></div><Button disabled={!ready} onClick={() => grade(a, type)}>Save grade{preview !== null ? ` (${preview} / ${a.max_score})` : ''}</Button></div></Card>; })}</div>}</div>;
}

const IMPORTS: Record<string, { table: string; label: string; needsLevel?: boolean; sample: Row }> = {
  vocabulary: { table: 'vocabulary_items', label: 'Vocabulary', needsLevel: true, sample: { level: 1, hanzi: '你好', pinyin: 'nǐ hǎo', 'translations.en': 'hello', 'translations.ru': 'привет', 'translations.tg': 'салом' } },
  dictionary: { table: 'dictionary_entries', label: 'Dictionary', sample: { hanzi: '谢谢', pinyin: 'xièxie', 'translations.ru': 'спасибо', 'translations.tg': 'ташаккур', examples: '[{"hanzi":"谢谢你。","pinyin":"Xièxie nǐ."}]' } },
  characters: { table: 'characters', label: 'Characters', sample: { hanzi: '人', pinyin: 'rén', 'meaning_i18n.en': 'person', radical: '人', stroke_count: 2, strokes: '[]' } },
};
function parseCsv(text: string): Row[] {
  const rows: string[][] = []; let cur = ''; let row: string[] = []; let q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]!;
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; } else cur += c; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift() ?? []; return rows.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}
export function expandRow(flat: Row): Row {
  const out: Row = {};
  for (const [k, raw] of Object.entries(flat)) {
    let v: unknown = raw; if (typeof raw === 'string') { const s = raw.trim(); if (s === '') continue; if (/^[[{]/.test(s)) { try { v = JSON.parse(s); } catch { v = raw; } } else if (/^-?\d+(\.\d+)?$/.test(s) && !['hanzi', 'pinyin'].includes(k)) v = Number(s); else if (s === 'true' || s === 'false') v = s === 'true'; }
    const path = k.split('.'); let o = out; path.slice(0, -1).forEach((p) => { o[p] = o[p] ?? {}; o = o[p]; }); o[path[path.length - 1]!] = v;
  }
  return out;
}
export function ImportAdmin() {
  const t = useT(); const [kind, setKind] = useState('vocabulary'); const [rows, setRows] = useState<Row[]>([]); const [demo, setDemo] = useState(true); const [errs, setErrs] = useState<string[]>([]); const [busy, setBusy] = useState(false); const [name, setName] = useState('');
  const levels = useQuery(['lvl'], () => unwrap(sb.from<Row[]>('hsk_levels').select('id,level')));
  const cfg = IMPORTS[kind]!;
  async function load(file: File) {
    const text = await file.text(); setName(file.name);
    try { const parsed: Row[] = file.name.endsWith('.json') ? JSON.parse(text) : parseCsv(text); setRows(parsed.map(expandRow)); setErrs([]); } catch (e) { setRows([]); setErrs([`Could not parse file: ${(e as Error).message}`]); }
  }
  function prepare(): { ok: Row[]; bad: string[] } {
    const ok: Row[] = []; const bad: string[] = [];
    rows.forEach((r, i) => {
      const x = { ...r };
      if (!x.hanzi) { bad.push(`Row ${i + 1}: hanzi is required`); return; } if (!x.pinyin) { bad.push(`Row ${i + 1}: pinyin is required`); return; }
      if (cfg.needsLevel) { const l = levels.data?.find((v) => v.level === Number(x.level)); if (!l) { bad.push(`Row ${i + 1}: level must be 1-6`); return; } x.level_id = l.id; delete x.level; x.status = x.status ?? 'draft'; }
      if (kind === 'characters') x.status = x.status ?? 'draft';
      if (kind === 'dictionary') { x.pinyin_plain = plainPinyin(String(x.pinyin)).replace(/\s+/g, ''); x.examples = Array.isArray(x.examples) ? x.examples.slice(0, 1).map((example: Row) => ({ hanzi: example.hanzi, ...(example.pinyin ? { pinyin: example.pinyin } : {}) })) : []; }
      x.is_demo = demo; x.source = demo ? 'demo' : (x.source ?? 'admin_authored'); ok.push(x);
    });
    return { ok, bad };
  }
  async function run() {
    const { ok, bad } = prepare(); setErrs(bad); if (!ok.length) return; setBusy(true);
    let done = 0;
    for (let i = 0; i < ok.length; i += 100) { const r = await sb.from(cfg.table).insert(ok.slice(i, i + 100)); if (r.error) { setErrs((e) => [...e, `Rows ${i + 1}-${i + 100}: ${r.error!.message}`]); break; } done += ok.slice(i, i + 100).length; }
    setBusy(false); toast(`Imported ${done} of ${ok.length} rows`, done === ok.length ? 'ok' : 'err');
  }
  function sample() { const blob = new Blob([JSON.stringify([cfg.sample], null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${kind}-sample.json`; a.click(); }
  async function removeDemo() { if (!confirm('Delete ALL content marked DEMO? This cannot be undone.')) return; try { await unwrap(sb.rpc('admin_remove_demo_content')); toast('Demo content removed'); } catch (e) { toast((e as Error).message, 'err'); } }
  return <div><PageHeader title={adminText("Content import")} sub={adminText("Add curriculum from JSON or CSV. Nothing is imported unless you provide it — the platform ships with no official HSK content.")} />
    <Card className="space-y-4"><div className="grid gap-3 sm:grid-cols-3"><Field label={adminText("Content type")}><Select value={kind} onChange={(e) => { setKind(e.target.value); setRows([]); }}>{Object.entries(IMPORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></Field>
      <Field label={adminText("File (.json or .csv)")}><input type="file" accept=".json,.csv" onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} /></Field><div className="flex items-end"><Button variant="secondary" onClick={sample}>{adminText("Download sample")}</Button></div></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /> Mark imported rows as DEMO (labelled and removable)</label>
      <p className="text-xs text-slate-500">CSV columns use dot notation for translations (<code>translations.en</code>) and JSON text for lists (<code>examples</code>). Imported rows are created as drafts; publish them in the matching admin page.</p>
      {rows.length > 0 && <div><p className="text-sm">{name}: <b>{rows.length}</b> rows. Preview:</p><pre className="max-h-48 overflow-auto rounded-xl bg-mist/60 p-3 text-xs">{JSON.stringify(rows.slice(0, 3), null, 1)}</pre><Button className="mt-2" disabled={busy} onClick={run}>Import {rows.length} rows</Button></div>}
      {errs.map((e, i) => <ErrorBox key={i} message={e} />)}</Card>
    <Card className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><b className="text-royal">Remove DEMO content</b><p className="text-sm text-slate-600">Deletes every course, lesson, vocabulary, exercise, presentation… that is marked DEMO.</p></div><Button variant="danger" onClick={removeDemo}>{adminText("Remove all DEMO content")}</Button></Card><span className="sr-only">{t('nav.admin')}</span></div>;
}


type DictionaryExample = { hanzi: string; pinyin?: string; tg?: string; ru?: string; [key: string]: unknown };

export function SentencePinyinReview() {
  const q = useQuery(['hsk5-sentence-pinyin-review'], async () => {
    const entries = await unwrap(sb.from<Row[]>('dictionary_entries')
      .select('id,hanzi,pinyin,examples')
      .eq('hsk_level', 5)
      .order('hanzi')
      .limit(2000));
    const polyphoneCandidates = /[嗯行重长乐觉还得只发了着过好为]/;
    return entries.flatMap((entry) => {
      const examples = Array.isArray(entry.examples) ? entry.examples as DictionaryExample[] : [];
      return examples.flatMap((example, index) => !example.pinyin?.trim() && example.hanzi?.trim()
        ? [{ entry, example, index, generated: pinyin(example.hanzi), possiblePolyphone: polyphoneCandidates.test(example.hanzi) }]
        : []);
    }).sort((a, b) => Number(b.possiblePolyphone) - Number(a.possiblePolyphone));
  });
  const [busy, setBusy] = useState('');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [priorityOnly, setPriorityOnly] = useState(true);
  const [page, setPage] = useState(0);
  async function save(item: { entry: Row; example: DictionaryExample; index: number; generated: string }) {
    const key = String(item.entry.id) + ':' + item.index;
    setBusy(key);
    try {
      const examples = Array.isArray(item.entry.examples) ? item.entry.examples as DictionaryExample[] : [];
      const correctedPinyin = (edits[key] ?? item.generated).trim();
      if (!correctedPinyin) throw new Error('Pinyin cannot be empty');
      const next = examples.map((example, index) => index === item.index
        ? { ...example, pinyin: correctedPinyin }
        : example);
      await unwrap(sb.from('dictionary_entries').update({ examples: next }).eq('id', item.entry.id));
      toast('Sentence pinyin saved');
      setEdits((current) => { const next = { ...current }; delete next[key]; return next; });
      q.reload();
    } catch (e) {
      toast(errText(e), 'err');
    } finally {
      setBusy('');
    }
  }
  const visibleItems = (q.data ?? []).filter((item) => !priorityOnly || item.possiblePolyphone);
  const pageSize = 25;
  const pageCount = Math.ceil(visibleItems.length / pageSize);
  const safePage = Math.min(page, Math.max(0, pageCount - 1));
  const pageItems = visibleItems.slice(safePage * pageSize, (safePage + 1) * pageSize);
  return <div>
    <PageHeader title="HSK5 sentence pinyin review" sub="Review automatically generated sentence readings. Save each one only after checking it; unreviewed readings are not written to the dictionary." />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <>
      <Card className="mb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><b className="text-royal">{q.data?.length ?? 0} sentences need review</b><p className="text-xs text-slate-500">{q.data?.filter((item) => item.possiblePolyphone).length ?? 0} priority candidates contain characters that may have multiple readings. This is a review aid, not proof of an error.</p><p className="text-xs text-slate-500">Generated with pinyin-pro · context-aware but not guaranteed correct for every polyphonic character. Priority candidates appear first.</p></div>
          <Badge tone={q.data?.length ? 'blue' : 'green'}>{q.data?.length ? 'Pending review' : 'Complete'}</Badge>
        </div>
      </Card>
      {!q.data?.length ? <Empty>All HSK5 example sentences have saved pinyin.</Empty> :
        <>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Button size="sm" variant={priorityOnly ? 'primary' : 'secondary'} onClick={() => { setPriorityOnly((v) => !v); setPage(0); }}>{priorityOnly ? 'Showing priority candidates' : 'Showing all missing pinyin'}</Button>
          <span className="text-xs text-slate-500">Page {safePage + 1} of {Math.max(pageCount, 1)} · {visibleItems.length} shown</span>
        </div>
        <div className="space-y-3">{pageItems.map((item) => {
          const key = String(item.entry.id) + ':' + item.index;
          return <Card key={key}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><span className="hanzi text-xl text-royal">{item.entry.hanzi}</span><span className="ml-2 text-xs text-slate-500">{item.entry.pinyin}</span></div>
              <div className="flex gap-2"><Badge tone="gray">HSK 5 · {item.index + 1}</Badge>{item.possiblePolyphone && <Badge tone="blue">Check pronunciation</Badge>}</div>
            </div>
            <p className="hanzi mt-3 text-lg">{item.example.hanzi}</p>
            <label className="mt-2 block text-xs font-medium text-slate-600">Check and correct pinyin before saving</label><input className="mt-1 w-full rounded-lg border border-slate-200 bg-mist px-3 py-2 text-sm font-medium text-royal" value={edits[key] ?? item.generated} onChange={(event) => setEdits((current) => ({ ...current, [key]: event.target.value }))} aria-label={`Sentence pinyin for ${item.example.hanzi}`} />
            {item.example.tg && <p className="mt-2 text-sm text-slate-600">{item.example.tg}</p>}
            {item.example.ru && <p className="mt-1 text-sm text-slate-500">{item.example.ru}</p>}
            <div className="mt-3 flex justify-end"><Button size="sm" disabled={!!busy} onClick={() => save(item)}>{busy === key ? 'Saving…' : 'Confirm &amp; save pinyin'}</Button></div>
          </Card>;
        })}</div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <Button size="sm" variant="secondary" disabled={safePage === 0} onClick={() => setPage((v) => Math.max(0, v - 1))}>Previous</Button>
          <Button size="sm" variant="secondary" disabled={safePage + 1 >= pageCount} onClick={() => setPage((v) => Math.min(pageCount - 1, v + 1))}>Next</Button>
        </div>
        </>
      }
    </>}
  </div>;
}
