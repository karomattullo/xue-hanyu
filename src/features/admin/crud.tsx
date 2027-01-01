import { useEffect, useState } from 'react';
import { sb, unwrap } from '../../lib/supabase';
import { toast, useQuery } from '../../lib/query';
import { tr, LANGS, type Lang } from '../../lib/i18n';
import { plainPinyin } from '../../lib/pinyin';
import { useAuth } from '../../lib/auth';
import { Badge, Button, DemoBadge, Empty, ErrorBox, Field, Input, Loading, Modal, PageHeader, Select, Table, TextArea } from '../../components/ui';
import type { Row } from '../../types';

export type FType = 'text' | 'textarea' | 'i18n' | 'i18nArea' | 'number' | 'bool' | 'select' | 'json' | 'level' | 'access' | 'status' | 'fk' | 'file' | 'date';
export interface F { name: string; label: string; type: FType; options?: string[]; fk?: { table: string; label: string }; bucket?: string; prefix?: (v: Row) => string; required?: boolean; hint?: string; accept?: string }
export interface Resource {
  table: string; title: string; fields: F[]; cols: string[]; pk?: string; order?: string; noCreate?: boolean; noDelete?: boolean; hint?: string;
  extra?: { table: string; key: string; fields: F[] }; beforeSave?: (v: Row, admin: string) => Row; defaults?: Row;
}

const isI18n = (t: FType) => t === 'i18n' || t === 'i18nArea';
const show = (r: Row, c: string): string => { const v = r[c]; if (v && typeof v === 'object' && !Array.isArray(v)) return tr(v as never); if (Array.isArray(v)) return `[${v.length}]`; if (typeof v === 'boolean') return v ? '✓' : '–'; return v == null ? '' : String(v); };

function FkSelect({ f, value, onChange }: { f: F; value: string; onChange: (v: string) => void }) {
  const q = useQuery([f.fk!.table], () => unwrap(sb.from<Row[]>(f.fk!.table).select('*').limit(500)));
  return <Select value={value ?? ''} onChange={(e) => onChange(e.target.value)}><option value="">—</option>{q.data?.map((r) => <option key={r.id} value={r.id}>{show(r, f.fk!.label)}</option>)}</Select>;
}
function LevelSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const q = useQuery(['lv'], () => unwrap(sb.from<Row[]>('hsk_levels').select('id,level').order('level')));
  return <Select value={value ?? ''} onChange={(e) => onChange(e.target.value)}><option value="">—</option>{q.data?.map((l) => <option key={l.id} value={l.id}>HSK {l.level}</option>)}</Select>;
}

function FieldInput({ f, v, set, row }: { f: F; v: Row; set: (n: string, x: unknown) => void; row: Row }) {
  const val = v[f.name];
  const [busy, setBusy] = useState(false);
  switch (f.type) {
    case 'i18n': case 'i18nArea': {
      const o = (val ?? {}) as Record<string, string>; const Cmp = f.type === 'i18n' ? Input : TextArea;
      return <div className="grid gap-2 sm:grid-cols-2">{LANGS_ORDER.map((l) => <div key={l}><span className="text-xs uppercase text-slate-400">{l}</span><Cmp value={o[l] ?? ''} onChange={(e) => set(f.name, { ...o, [l]: (e.target as HTMLInputElement).value })} /></div>)}</div>;
    }
    case 'textarea': return <TextArea value={val ?? ''} onChange={(e) => set(f.name, e.target.value)} />;
    case 'number': return <Input type="number" step="any" value={val ?? ''} onChange={(e) => set(f.name, e.target.value === '' ? null : Number(e.target.value))} />;
    case 'bool': return <input type="checkbox" className="h-5 w-5 accent-[#123B72]" checked={!!val} onChange={(e) => set(f.name, e.target.checked)} />;
    case 'date': return <Input type="date" value={val ?? ''} onChange={(e) => set(f.name, e.target.value || null)} />;
    case 'select': return <Select value={val ?? ''} onChange={(e) => set(f.name, e.target.value || null)}><option value="">—</option>{f.options!.map((o) => <option key={o} value={o}>{o}</option>)}</Select>;
    case 'access': return <Select value={val ?? ''} onChange={(e) => set(f.name, e.target.value || null)}><option value="">(module default)</option><option value="free">free</option><option value="premium">premium</option></Select>;
    case 'status': return <Select value={val ?? 'draft'} onChange={(e) => set(f.name, e.target.value)}><option>draft</option><option>published</option><option>archived</option></Select>;
    case 'level': return <LevelSelect value={val} onChange={(x) => set(f.name, x || null)} />;
    case 'fk': return <FkSelect f={f} value={val} onChange={(x) => set(f.name, x || null)} />;
    case 'json': return <JsonArea value={val} onChange={(x) => set(f.name, x)} />;
    case 'file': return <div className="space-y-1"><input type="file" accept={f.accept} disabled={busy} onChange={async (e) => {
        const file = e.target.files?.[0]; if (!file) return; setBusy(true);
        const ext = file.name.split('.').pop()!.toLowerCase(); const path = `${f.prefix ? f.prefix({ ...row, ...v }) : 'public'}/${crypto.randomUUID()}.${ext}`;
        const r = await sb.storage.upload(f.bucket!, path, file); setBusy(false);
        if (r.error) toast(r.error.message, 'err'); else { set(f.name, path); toast('Uploaded'); }
      }} />{val && <p className="break-all text-xs text-slate-500">{val}</p>}{busy && <p className="text-xs">Uploading…</p>}</div>;
    default: return <Input value={val ?? ''} onChange={(e) => set(f.name, e.target.value)} />;
  }
}
const LANGS_ORDER: Lang[] = LANGS.map((l) => l.code);

function JsonArea({ value, onChange }: { value: unknown; onChange: (v: unknown) => void }) {
  const [text, setText] = useState(JSON.stringify(value ?? null, null, 1)); const [bad, setBad] = useState(false);
  useEffect(() => { setText(JSON.stringify(value ?? null, null, 1)); }, [value === undefined]); // eslint-disable-line react-hooks/exhaustive-deps
  return <><TextArea className="font-mono text-xs" rows={5} value={text} onChange={(e) => { setText(e.target.value); try { onChange(JSON.parse(e.target.value)); setBad(false); } catch { setBad(true); } }} />{bad && <p className="text-xs text-cred">Invalid JSON — not saved until fixed.</p>}</>;
}

export function AdminCrud({ res, filter }: { res: Resource; filter?: Row }) {
  const { me } = useAuth(); const pk = res.pk ?? 'id';
  const [edit, setEdit] = useState<Row | null>(null); const [isNew, setIsNew] = useState(false); const [busy, setBusy] = useState(false);
  const q = useQuery([res.table, JSON.stringify(filter)], async () => {
    let b = sb.from<Row[]>(res.table).select('*').order(res.order ?? 'created_at', { ascending: !!res.order && res.order !== 'created_at' }).limit(300);
    for (const [k, v] of Object.entries(filter ?? {})) b = b.eq(k, v);
    const r = await b; if (r.error?.code === '42703' || (r.error?.message ?? '').includes('does not exist')) return unwrap(sb.from<Row[]>(res.table).select('*').limit(300));
    if (r.error) throw new Error(r.error.message); return r.data!;
  });
  async function open(row: Row | null) {
    if (!row) { setIsNew(true); setEdit({ ...(res.defaults ?? {}) }); return; }
    let full = { ...row };
    if (res.extra) { const x = await unwrap(sb.from<Row>(res.extra.table).select('*').eq(res.extra.key, row[pk]).maybeSingle()); full = { ...full, ...(x ?? {}) }; }
    setIsNew(false); setEdit(full);
  }
  async function save() {
    if (!edit) return; setBusy(true);
    try {
      const main: Row = {}; const extra: Row = {};
      for (const f of res.fields) if (f.name in edit && !(isNew === false && f.name === pk)) main[f.name] = edit[f.name];
      for (const f of res.extra?.fields ?? []) if (f.name in edit) extra[f.name] = edit[f.name];
      for (const f of res.fields) if (f.required && (main[f.name] === undefined || main[f.name] === null || main[f.name] === '')) throw new Error(`${f.label} is required`);
      let payload = res.beforeSave ? res.beforeSave(main, me!.profile.id) : main;
      payload = Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, v === '' ? null : v]));
      if (!isNew && 'access_level' in payload && payload.access_level == null) delete payload.access_level;
      if (isNew && payload.access_level == null) delete payload.access_level;
      let id = edit[pk];
      if (isNew) { const r = await unwrap(sb.from<Row[]>(res.table).insert({ ...payload, ...(filter ?? {}) }).select()); id = r[0]?.[pk]; }
      else await unwrap(sb.from(res.table).update(payload).eq(pk, edit[pk]));
      if (res.extra) await unwrap(sb.from(res.extra.table).upsert({ [res.extra.key]: id, ...extra }, { onConflict: res.extra.key }));
      toast('Saved'); setEdit(null); q.reload();
    } catch (e) { toast((e as Error).message, 'err'); }
    setBusy(false);
  }
  async function del(r: Row) { if (!confirm('Delete this item permanently?')) return; const x = await sb.from(res.table).delete().eq(pk, r[pk]); if (x.error) toast(x.error.message, 'err'); else { toast('Deleted'); q.reload(); } }
  async function toggle(r: Row) { const next = r.status === 'published' ? 'draft' : 'published'; const patch: Row = { status: next }; const x = await sb.from(res.table).update(patch).eq(pk, r[pk]); if (x.error) toast(x.error.message, 'err'); else q.reload(); }
  const hasStatus = res.fields.some((f) => f.type === 'status');
  const set = (n: string, x: unknown) => setEdit((e) => ({ ...(e ?? {}), [n]: x }));
  const allFields = [...res.fields, ...(res.extra?.fields ?? [])];
  return <div><PageHeader title={res.title} sub={res.hint} actions={!res.noCreate ? <Button onClick={() => open(null)}>＋ New</Button> : undefined} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : !q.data?.length ? <Empty /> :
      <Table head={[...res.cols, '']}>{q.data.map((r) => <tr key={r[pk]}>{res.cols.map((c) => <td key={c} className="max-w-xs truncate px-3 py-2">{c === 'status' ? <Badge tone={r.status === 'published' ? 'green' : 'gray'}>{r.status}</Badge> : c === 'access_level' ? <Badge tone={r.access_level === 'premium' ? 'red' : 'green'}>{r.access_level}</Badge> : show(r, c)}{c === res.cols[0] && r.is_demo && <> <DemoBadge /></>}</td>)}
        <td className="whitespace-nowrap px-3 py-2 text-right">{hasStatus && <Button size="sm" variant="ghost" onClick={() => toggle(r)}>{r.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}<Button size="sm" variant="ghost" onClick={() => open(r)}>Edit</Button>{!res.noDelete && <Button size="sm" variant="ghost" onClick={() => del(r)}>✕</Button>}</td></tr>)}</Table>}
    {edit && <Modal title={`${isNew ? 'New' : 'Edit'} · ${res.title}`} onClose={() => setEdit(null)}><div className="space-y-4">{allFields.map((f) => <Field key={f.name} label={f.label + (f.required ? ' *' : '')} hint={f.hint}><FieldInput f={f} v={edit} set={set} row={edit} /></Field>)}
      <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={busy} onClick={save}>Save</Button></div></div></Modal>}</div>;
}

const T = (name: string, label: string, extra: Partial<F> = {}): F => ({ name, label, type: 'text', ...extra });
const I = (name: string, label: string, area = false, required = false): F => ({ name, label, type: area ? 'i18nArea' : 'i18n', required });
const common: F[] = [{ name: 'status', label: 'Status', type: 'status' }, { name: 'is_demo', label: 'DEMO content (removable)', type: 'bool' }];
const sortF: F = { name: 'sort_order', label: 'Order', type: 'number' };
const lvl: F = { name: 'level_id', label: 'HSK level', type: 'level', required: true };
const acc: F = { name: 'access_level', label: 'Access', type: 'access', hint: 'Empty = module default (see Settings → Access policies)' };

export const R: Record<string, Resource> = {
  courses: { table: 'courses', title: 'Courses', cols: ['title_i18n', 'level_id', 'status', 'access_level', 'sort_order'], order: 'sort_order', fields: [lvl, I('title_i18n', 'Title', false, true), I('description_i18n', 'Description', true), sortF, acc, ...common] },
  units: { table: 'units', title: 'Units', cols: ['title_i18n', 'course_id', 'status', 'sort_order'], order: 'sort_order', fields: [{ name: 'course_id', label: 'Course', type: 'fk', fk: { table: 'courses', label: 'title_i18n' }, required: true }, I('title_i18n', 'Title', false, true), sortF, { name: 'status', label: 'Status', type: 'status' }, { name: 'is_demo', label: 'DEMO', type: 'bool' }] },
  lessons: { table: 'lessons', title: 'Lessons (topics)', cols: ['title_i18n', 'unit_id', 'status', 'access_level', 'sort_order'], order: 'sort_order', hint: 'Premium/Free is set per lesson; vocabulary, grammar, exercises and presentations follow the lesson.', fields: [{ name: 'unit_id', label: 'Unit', type: 'fk', fk: { table: 'units', label: 'title_i18n' }, required: true }, I('title_i18n', 'Title', false, true), I('summary_i18n', 'Summary', true), { name: 'estimated_minutes', label: 'Minutes', type: 'number' }, sortF, acc, ...common] },
  homework: { table: 'homework_assignments', title: 'Homework assignments', hint: 'All homework is Pro-only. Students submit text or a notebook photo; the next lesson unlocks after approval.', cols: ['title_i18n', 'lesson_id', 'status'], order: 'created_at', fields: [{ name: 'lesson_id', label: 'Lesson', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' }, required: true }, I('title_i18n', 'Title', false, true), I('instructions_i18n', 'Instructions', true), { name: 'status', label: 'Status', type: 'status' }], defaults: { status: 'draft', activity_type: 'practice' } },
  vocabulary: { table: 'vocabulary_items', title: 'Vocabulary', cols: ['hanzi', 'pinyin', 'translations', 'level_id', 'status'], fields: [lvl, { name: 'lesson_id', label: 'Lesson', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' } }, T('hanzi', 'Hanzi', { required: true }), T('pinyin', 'Pinyin', { required: true }), I('translations', 'Translations'), { name: 'examples', label: 'Examples [{hanzi,pinyin,translations}]', type: 'json' }, { name: 'audio_path', label: 'Audio', type: 'file', bucket: 'audio', accept: 'audio/*', prefix: (v) => (v.lesson_id ? `lesson/${v.lesson_id}` : 'public') }, { name: 'access_level', label: 'Access if NOT linked to a lesson', type: 'access', hint: 'Linked items follow their lesson. Unlinked items use this value (default: Premium until you decide).' }, ...common], defaults: { examples: [] } },
  grammar: { table: 'grammar_points', title: 'Grammar', hint: 'Draft grammar entries require administrator review before publication.', cols: ['title_i18n', 'level_id', 'origin', 'status'], fields: [lvl, { name: 'lesson_id', label: 'Lesson', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' } }, I('title_i18n', 'Title', false, true), I('explanation_i18n', 'Explanation', true), T('structure', 'Sentence structure'), { name: 'examples', label: 'Examples', type: 'json' }, I('common_mistakes_i18n', 'Common mistakes', true), { name: 'origin', label: 'Origin', type: 'select', options: ['admin'] }, { name: 'access_level', label: 'Access if NOT linked to a lesson', type: 'access' }, ...common], defaults: { examples: [], origin: 'admin' }, beforeSave: (v) => v },
  dictionary: { table: 'dictionary_entries', title: 'Dictionary', cols: ['hanzi', 'pinyin', 'translations'], fields: [T('hanzi', 'Hanzi', { required: true }), T('pinyin', 'Pinyin (with tone marks)', { required: true }), { name: 'tones', label: 'Tones [1,3]', type: 'json' }, I('translations', 'Translations (tg/ru/en)'), T('pos', 'Part of speech'), { name: 'examples', label: 'Examples', type: 'json' }, { name: 'audio_path', label: 'Audio', type: 'file', bucket: 'audio', accept: 'audio/*', prefix: () => 'public' }, { name: 'is_demo', label: 'DEMO', type: 'bool' }], defaults: { tones: [], examples: [] }, beforeSave: (v) => ({ ...v, pinyin_plain: plainPinyin(String(v.pinyin ?? '')).replace(/\s+/g, '') }) },
  characters: { table: 'characters', title: 'Chinese characters (汉字)', hint: 'strokes: array of SVG path strings (center-lines) in a 1024×1024 box, in stroke order.', cols: ['hanzi', 'pinyin', 'meaning_i18n', 'status'], fields: [T('hanzi', 'Character', { required: true }), T('pinyin', 'Pinyin', { required: true }), I('meaning_i18n', 'Meaning'), T('radical', 'Radical'), { name: 'stroke_count', label: 'Stroke count', type: 'number' }, { name: 'strokes', label: 'Strokes (SVG paths)', type: 'json' }, { name: 'compounds', label: 'Compounds [{hanzi,pinyin,meaning}]', type: 'json' }, { name: 'level_id', label: 'HSK level', type: 'level' }, ...common], defaults: { strokes: [], compounds: [] } },
  videos: { table: 'video_lessons', title: 'Video lessons', hint: 'All video lessons are Premium-only. Free students may receive a temporary XP unlock through Rewards Shop.', cols: ['title_i18n', 'category', 'status', 'access_level', 'xp_unlock_cost', 'sort_order'], order: 'sort_order', fields: [I('title_i18n', 'Title', false, true), I('description_i18n', 'Description', true), { name: 'level_id', label: 'HSK level', type: 'level' }, { name: 'lesson_id', label: 'Linked curriculum lesson', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' } }, T('category', 'Category'), { name: 'duration_seconds', label: 'Duration (s)', type: 'number' }, { name: 'xp_unlock_cost', label: 'XP price (empty = default)', type: 'number', hint: 'Leave empty to use the global default. Set access level to Free to make a video free.' }, sortF, acc, ...common],
    extra: { table: 'video_assets', key: 'video_id', fields: [{ name: 'storage_path', label: 'Video file (private; Free/Premium enforced by the database)', type: 'file', bucket: 'videos', accept: 'video/mp4,video/webm,video/quicktime', prefix: () => 'files' }, T('external_url', 'or external URL (opens in a new tab)')] }, defaults: { access_level: 'premium' } },
  library: { table: 'library_items', title: 'Library — books & PDF', hint: 'Upload only original or licensed learning materials. PDF files are stored privately and shown inside the site.', cols: ['title_i18n', 'kind', 'level_id', 'status', 'access_level'], order: 'created_at', fields: [{ name: 'kind', label: 'Type', type: 'select', options: ['book','graded_reader','story_short','story_long','audio_story','audiobook'], required: true }, { name: 'level_id', label: 'HSK level', type: 'level' }, I('title_i18n', 'Title', false, true), T('author', 'Author'), T('rights_note', 'Copyright / licence note', { required: true }), acc, ...common], defaults: { kind: 'book', status: 'draft', access_level: 'free' } },
  libraryAssets: { table: 'library_assets', title: 'Library — private PDF files', hint: 'Create the book first, then select it here and upload its PDF. Files are stored under the book ID.', cols: ['item_id', 'storage_path'], fields: [{ name: 'item_id', label: 'Library item', type: 'fk', fk: { table: 'library_items', label: 'title_i18n' }, required: true }, { name: 'storage_path', label: 'PDF file (private)', type: 'file', bucket: 'library', accept: 'application/pdf,.pdf', prefix: (v) => String(v.item_id) }], defaults: {} },
  libraryTexts: { table: 'library_texts', title: 'Library — reading texts', cols: ['item_id', 'chapter_no', 'title'], order: 'chapter_no', fields: [{ name: 'item_id', label: 'Library item', type: 'fk', fk: { table: 'library_items', label: 'title_i18n' }, required: true }, T('chapter_no', 'Chapter number', { required: true }), T('title', 'Chapter title'), { name: 'tokens', label: 'Chinese tokens JSON [{h,p}]', type: 'json', required: true }, I('translation_i18n', 'Translation', true), { name: 'audio_path', label: 'Audio file', type: 'file', bucket: 'audio', accept: 'audio/*', prefix: (v) => `library/${v.item_id}` }], defaults: { chapter_no: 1, tokens: [] } },
  culture: { table: 'culture_articles', title: 'Culture — articles', hint: 'Assign each article to an HSK level. Students can filter culture content by HSK 1–6.', cols: ['title_i18n', 'level_id', 'category', 'status', 'access_level'], fields: [{ name: 'level_id', label: 'HSK level', type: 'level' }, { name: 'category', label: 'Category', type: 'select', options: ['history', 'traditions', 'festivals', 'geography', 'daily_life', 'etiquette', 'video'], required: true }, I('title_i18n', 'Title', false, true), I('summary_i18n', 'Summary', true), { name: 'image_path', label: 'Article image / cover', type: 'file', bucket: 'images', accept: 'image/jpeg,image/png,image/webp', hint: 'PNG, JPG or WebP · maximum 5 MB.', prefix: () => 'culture' }, acc, ...common] },
  cultureBodies: { table: 'culture_bodies', title: 'Culture — article text', pk: 'article_id', order: 'article_id', cols: ['article_id', 'body_i18n'], fields: [{ name: 'article_id', label: 'Article', type: 'fk', fk: { table: 'culture_articles', label: 'title_i18n' }, required: true }, I('body_i18n', 'Text', true, true), T('video_url', 'Video URL')] },
  exercises: { table: 'exercises', title: 'Exercises', cols: ['title_i18n', 'skill', 'lesson_id', 'status'], fields: [{ name: 'skill', label: 'Skill', type: 'select', options: ['listening', 'reading', 'writing', 'speaking', 'vocab_grammar', 'culture'], required: true }, { name: 'activity_type', label: 'Activity type', type: 'select', options: ['practice','homework','test'], required: true }, { name: 'level_id', label: 'HSK level', type: 'level' }, { name: 'lesson_id', label: 'Lesson', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' } }, { name: 'culture_article_id', label: 'Culture article (quiz)', type: 'fk', fk: { table: 'culture_articles', label: 'title_i18n' } }, I('title_i18n', 'Title', false, true), I('instructions_i18n', 'Instructions', true), { name: 'access_level', label: 'Access if NOT linked to a lesson/article', type: 'access', hint: 'Writing and Speaking exercises are Premium-only regardless of this setting.' }, { name: 'pro_only', label: 'Extra Pro practice test', type: 'bool' }, ...common], defaults: { activity_type: 'practice' } },
  questions: { table: 'questions', title: 'Questions & answer keys', hint: 'Answer keys are stored separately and are never sent to students. single_choice/true_false/ordering: {"answer": …}; fill_blank/short_text/dictation: {"answers": ["…"]}. Placement questions need an HSK level.', cols: ['prompt', 'skill', 'type', 'pool', 'level_id', 'status'],
    fields: [{ name: 'exercise_id', label: 'Exercise (practice pool)', type: 'fk', fk: { table: 'exercises', label: 'title_i18n' } }, { name: 'skill', label: 'Skill', type: 'select', options: ['listening', 'reading', 'writing', 'speaking', 'vocab_grammar', 'culture'], required: true }, { name: 'type', label: 'Type', type: 'select', options: ['single_choice', 'true_false', 'fill_blank', 'ordering', 'short_text', 'dictation', 'free_writing', 'audio_response'], required: true }, { name: 'pool', label: 'Pool', type: 'select', options: ['practice', 'placement', 'mock', 'progress', 'final', 'culture'], required: true }, { name: 'level_id', label: 'HSK level', type: 'level' }, { name: 'lesson_id', label: 'Lesson (topic) — used to recommend revision', type: 'fk', fk: { table: 'lessons', label: 'title_i18n' } }, T('topic', 'Topic label (optional)'), { name: 'difficulty', label: 'Difficulty 1-5', type: 'number' }, { name: 'prompt', label: 'Prompt {text_i18n, hanzi, pinyin, image_path, audio_path}', type: 'json', required: true }, { name: 'options', label: 'Options [{id,text,pinyin?}]', type: 'json' }, { name: 'max_score', label: 'Max score', type: 'number' }, { name: 'sort_order', label: 'Order', type: 'number' }, ...common],
    extra: { table: 'question_keys', key: 'question_id', fields: [{ name: 'correct', label: 'ANSWER KEY (private)', type: 'json' }, T('rubric', 'Rubric (free writing)'), I('explanation_i18n', 'Explanation', true)] }, defaults: { prompt: {}, difficulty: 3, max_score: 1, pool: 'practice', options: null } },
  blueprints: { table: 'exam_blueprints', title: 'Exam blueprints', hint: 'sections example: [{"skill":"listening","count":10,"pool":"final"}]. Pass mark for final exams is the confirmed 70% setting. Whether sections need their own minimum is your decision (min section %).', cols: ['title', 'exam_type', 'level_id', 'duration_minutes', 'status'], fields: [{ name: 'exam_type', label: 'Type', type: 'select', options: ['placement', 'mock', 'progress', 'final'], required: true }, { name: 'level_id', label: 'HSK level (empty for placement)', type: 'level' }, T('title', 'Title', { required: true }), { name: 'sections', label: 'Sections', type: 'json', required: true }, { name: 'duration_minutes', label: 'Duration (min)', type: 'number' }, { name: 'pass_percent', label: 'Pass % (mock/progress)', type: 'number' }, { name: 'min_section_percent', label: 'Min % per section (optional)', type: 'number' }, { name: 'status', label: 'Status', type: 'status' }], defaults: { sections: [] } },
  badges: { table: 'badges', title: 'Badges', hint: 'criteria: {"type":"lessons_completed|xp_total|streak|levels_completed","count":5}', cols: ['code', 'name_i18n', 'icon', 'shop_enabled', 'price_xp', 'price_tjs', 'badge_style'], fields: [T('code', 'Code', { required: true }), I('name_i18n', 'Name', false, true), I('description_i18n', 'Description'), T('icon', 'Icon (emoji)'), { name: 'shop_enabled', label: 'Show in Badge Shop', type: 'bool' }, { name: 'price_xp', label: 'XP price (0 = unavailable)', type: 'number' }, { name: 'price_tjs', label: 'TJS price (0 = unavailable)', type: 'number' }, { name: 'badge_style', label: 'Badge design', type: 'select', options: ['classic','verified','royal','gradient','minimal'] }, { name: 'criteria', label: 'Achievement criteria', type: 'json', required: true }], defaults: { criteria: { type: 'lessons_completed', count: 5 }, shop_enabled: false, price_xp: 0, price_tjs: 0, badge_style: 'classic' } },
  studentLevels: { table: 'student_levels', title: 'Student levels (XP)', pk: 'level', order: 'level', cols: ['level', 'min_xp', 'name_i18n'], fields: [{ name: 'level', label: 'Level', type: 'number', required: true }, { name: 'min_xp', label: 'Minimum XP', type: 'number', required: true }, I('name_i18n', 'Name')] },
  plans: { table: 'plans', title: 'Subscription plans', cols: ['code', 'name_i18n', 'price_amount', 'currency', 'duration_days', 'is_active'], fields: [T('code', 'Code', { required: true }), I('name_i18n', 'Name', false, true), { name: 'price_amount', label: 'Price', type: 'number', required: true }, T('currency', 'Currency'), { name: 'duration_days', label: 'Days', type: 'number', required: true }, { name: 'is_active', label: 'Active', type: 'bool' }] },
  groups: { table: 'community_groups', title: 'Community groups', cols: ['name_i18n', 'hsk_level', 'sort_order'], fields: [I('name_i18n', 'Name', false, true), { name: 'hsk_level', label: 'HSK level (1-6)', type: 'number' }, sortF] },
  levels: { table: 'hsk_levels', title: 'HSK levels', noCreate: true, noDelete: true, order: 'level', cols: ['level', 'name_i18n', 'pass_percent', 'final_exam_enabled'], hint: 'Final exam pass mark is the confirmed 70% (setting exam.final.pass_percent).', fields: [I('name_i18n', 'Name', false, true), { name: 'pass_percent', label: 'Pass % (mock/progress default)', type: 'number' }, { name: 'final_exam_enabled', label: 'Final exam enabled', type: 'bool' }] },
  settings: { table: 'app_settings', title: 'App settings', pk: 'key', order: 'key', hint: 'is_confirmed = false marks a placeholder awaiting the owner’s decision.', cols: ['key', 'value', 'is_confirmed', 'description'], fields: [T('key', 'Key', { required: true }), { name: 'value', label: 'Value (JSON)', type: 'json', required: true }, { name: 'is_confirmed', label: 'Confirmed decision', type: 'bool' }, T('description', 'Description')], defaults: { value: null } },
  policies: { table: 'access_policies', title: 'Access policies (Free/Premium defaults)', pk: 'module', order: 'module', hint: 'Defaults for NEW content. Existing items keep their own setting.', cols: ['module', 'default_level', 'is_confirmed', 'note'], fields: [T('module', 'Module (table name)', { required: true }), { name: 'default_level', label: 'Default', type: 'select', options: ['free', 'premium'], required: true }, { name: 'is_confirmed', label: 'Confirmed decision', type: 'bool' }, T('note', 'Note')] },
};
