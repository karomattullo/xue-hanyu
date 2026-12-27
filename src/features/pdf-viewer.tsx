import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, ErrorBox, Loading } from '../components/ui';
import { useT } from '../lib/i18n';

interface Props { url: string; startPage?: number; onPage?: (p: number, total: number) => void; downloadHref?: string | null; title?: string }

/** Slide viewer: pdf.js canvas rendering, keyboard/swipe/button navigation, Fullscreen API with CSS fallback. */
export default function PdfViewer({ url, startPage = 1, onPage, downloadHref, title }: Props) {
  const t = useT();
  const boxRef = useRef<HTMLDivElement>(null); const canvasRef = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<any>(null); const [err, setErr] = useState(''); const [page, setPage] = useState(startPage);
  const [total, setTotal] = useState(0); const [full, setFull] = useState(false); const [size, setSize] = useState(0);
  const renderTask = useRef<any>(null); const touch = useRef<number | null>(null);

  useEffect(() => {
    let alive = true; let loaded: any = null;
    setDoc(null); setErr('');
    (async () => {
      try {
        const pdfjs: any = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs';
        loaded = pdfjs.getDocument({ url, cMapUrl: '/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/pdfjs/standard_fonts/' });
        const d = await loaded.promise;
        if (!alive) { d.destroy(); return; }
        setDoc(d); setTotal(d.numPages); setPage((p) => Math.min(Math.max(1, p), d.numPages));
      } catch (e) { if (alive) setErr((e as Error).message || 'Could not open the document'); }
    })();
    return () => { alive = false; loaded?.destroy?.(); };
  }, [url]);

  useEffect(() => {
    const el = boxRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize(el.clientWidth + el.clientHeight * 1000));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!doc || !canvasRef.current || !boxRef.current) return;
    let alive = true;
    (async () => {
      const p = await doc.getPage(page);
      if (!alive) return;
      const box = boxRef.current!; const base = p.getViewport({ scale: 1 });
      const maxW = box.clientWidth; const maxH = full ? window.innerHeight - 64 : Math.min(window.innerHeight * 0.72, 900);
      const scale = Math.min(maxW / base.width, maxH / base.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = p.getViewport({ scale: scale * dpr });
      const c = canvasRef.current!; c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      c.style.width = `${Math.floor(vp.width / dpr)}px`; c.style.height = `${Math.floor(vp.height / dpr)}px`;
      renderTask.current?.cancel?.();
      const task = p.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: vp });
      renderTask.current = task;
      try { await task.promise; } catch { /* cancelled by a newer render */ }
    })();
    onPage?.(page, total);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, page, full, size]);

  const go = useCallback((n: number) => setPage((p) => Math.min(Math.max(1, typeof n === 'number' ? n : p), total || 1)), [total]);
  const toggleFull = useCallback(async () => {
    const el = boxRef.current?.parentElement; if (!el) return;
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    if (el.requestFullscreen) { try { await el.requestFullscreen(); return; } catch { /* fall back */ } }
    setFull((f) => !f);
  }, []);

  useEffect(() => {
    const onFs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs); return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); setPage((p) => Math.min(p + 1, total)); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); setPage((p) => Math.max(p - 1, 1)); }
      else if (e.key === 'Home') setPage(1); else if (e.key === 'End') setPage(total);
      else if (e.key === 'f' || e.key === 'F') toggleFull();
      else if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [total, toggleFull]);

  if (err) return <ErrorBox message={err} />;
  const fixed = full && !document.fullscreenElement;
  return (
    <div data-testid="pdf-viewer" className={fixed ? 'fixed inset-0 z-50 flex flex-col bg-ink' : 'flex flex-col rounded-2xl bg-ink/95'}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-white">
        <span className="truncate text-sm text-white/80">{title}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" aria-label={t('common.prev')} disabled={page <= 1} onClick={() => go(page - 1)}>‹</Button>
          <span data-testid="page-indicator" className="min-w-16 text-center text-sm tabular-nums">{page} / {total || '…'}</span>
          <Button size="sm" variant="secondary" aria-label={t('common.next')} disabled={page >= total} onClick={() => go(page + 1)}>›</Button>
          <input aria-label="Go to slide" type="range" min={1} max={Math.max(total, 1)} value={page} onChange={(e) => go(Number(e.target.value))} className="hidden w-32 accent-white sm:block" />
          <Button size="sm" variant="secondary" onClick={toggleFull} aria-label={t('common.fullscreen')}>⛶ <span className="hidden sm:inline">{t('common.fullscreen')}</span></Button>
          {downloadHref && <a href={downloadHref} download className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-royal">{t('common.download')}</a>}
        </div>
      </div>
      <div ref={boxRef} className="grid flex-1 place-items-center overflow-hidden px-2 pb-3 touch-pan-y"
        onPointerDown={(e) => { touch.current = e.clientX; }}
        onPointerUp={(e) => { if (touch.current !== null) { const dx = e.clientX - touch.current; if (Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1)); touch.current = null; } }}>
        {!doc && <Loading />}
        <canvas ref={canvasRef} className={doc ? 'rounded bg-white shadow-xl' : 'hidden'} aria-label={`Slide ${page}`} role="img" />
      </div>
    </div>
  );
}
