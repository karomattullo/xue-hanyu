import { lazy, Suspense, useRef } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { useQuery, errText } from '../lib/query';
import { useT, useLearningText } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useParams } from '../lib/router';
import { Badge, Card, DemoBadge, Empty, ErrorBox, Loading, LinkButton, LockBanner, PageHeader } from '../components/ui';
import type { PFile, Presentation } from '../types';

const PdfViewer = lazy(() => import('./pdf-viewer'));

export function LessonPresentations({ lessonId }: { lessonId: string }) {
  const t = useT(); const tr = useLearningText(); const { isPremium } = useAuth();
  const q = useQuery([lessonId], () => unwrap(sb.from<Presentation[]>('presentations').select('*').eq('lesson_id', lessonId).eq('status', 'published').order('sort_order')));
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
  if (!q.data?.length) return <Empty />;
  return <div className="grid gap-3 sm:grid-cols-2">{q.data.map((p) => {
    const locked = p.access_level === 'premium' && !isPremium;
    return <Card key={p.id} className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-royal">{tr(p.title_i18n)}</h3>
        <div className="flex gap-1">{p.is_demo && <DemoBadge />}<Badge tone={p.access_level === 'premium' ? 'red' : 'green'}>{p.access_level === 'premium' ? 'Premium' : t('common.free')}</Badge></div></div>
      <p className="text-sm text-slate-600">{tr(p.description_i18n)}</p>
      <div className="mt-auto flex items-center justify-between"><span className="text-xs text-slate-500">{p.page_count ? `${p.page_count} slides` : ''}</span>
        {locked ? <LinkButton to="/app/premium" variant="red" size="sm">🔒 {t('common.getpremium')}</LinkButton> : <LinkButton to={`/app/presentation/${p.id}`} size="sm">{t('common.open')}</LinkButton>}</div></Card>; })}</div>;
}

export function PresentationPage() {
  const t = useT(); const tr = useLearningText(); const { id = '' } = useParams(); const { me } = useAuth();
  const last = useRef<number>(0);
  const q = useQuery([id], async () => {
    const p = await unwrap(sb.from<Presentation>('presentations').select('*').eq('id', id).maybeSingle());
    if (!p) return null;
    const files = await unwrap(sb.from<PFile[]>('presentation_files').select('*').eq('presentation_id', id).eq('is_current', true));
    const view = await unwrap(sb.from<{ last_slide: number }>('presentation_views').select('last_slide').eq('presentation_id', id).maybeSingle());
    const viewFile = files.find((f) => f.kind === 'rendered_pdf') ?? files.find((f) => f.kind === 'original_pdf');
    const original = files.find((f) => f.kind === 'original_pptx') ?? files.find((f) => f.kind === 'original_pdf');
    let url: string | null = null; let download: string | null = null;
    if (viewFile) url = await unwrap(sb.storage.signedUrl('presentations', viewFile.storage_path, 3600));
    if (p.allow_download && original) download = await unwrap(sb.storage.signedUrl('presentations', original.storage_path, 600)).then((u) => u + '&download=');
    const pending = files.find((f) => f.kind === 'original_pptx' && !viewFile);
    return { p, url, download, start: view?.last_slide ?? 1, files, pending };
  });
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={errText(new Error(q.error))} />;
  if (!q.data) return <Empty />;
  const { p, url, download, start, files, pending } = q.data;
  const save = (page: number) => {
    if (!me || page === last.current) return; last.current = page;
    sb.from('presentation_views').upsert({ user_id: me.profile.id, presentation_id: id, last_slide: page, updated_at: new Date().toISOString() }, { onConflict: 'user_id,presentation_id' }).then(() => {});
  };
  return <div>
    <PageHeader title={tr(p.title_i18n)} sub={tr(p.description_i18n)} actions={<LinkButton to={`/app/courses/lesson/${p.lesson_id}`} variant="secondary" size="sm">{t('common.back')}</LinkButton>} />
    {!files.length && p.access_level === 'premium' ? <LockBanner /> :
      url ? <Suspense fallback={<Loading />}><PdfViewer url={url} startPage={start} title={tr(p.title_i18n)} downloadHref={download} onPage={(pg) => save(pg)} /></Suspense> :
      <Card><p className="text-slate-700">{pending ? `This PowerPoint is waiting for conversion (${pending.conversion}). Slides will appear when the administrator provides a PDF version or conversion finishes.` : 'No slides are available for this presentation yet.'}</p></Card>}
  </div>;
}
