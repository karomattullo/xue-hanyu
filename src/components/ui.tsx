import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Link } from '../lib/router';
import { useT, useLang, adminText } from '../lib/i18n';
import { config } from '../lib/config';
import { useToasts } from '../lib/query';

const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

export function Button({ variant = 'primary', size = 'md', className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'red'; size?: 'sm' | 'md' | 'lg' }) {
  const lang = useLang();
  const v = { primary: 'bg-royal text-white hover:bg-royal-700', secondary: 'bg-mist text-royal hover:bg-[#dbe7f6]', ghost: 'text-royal hover:bg-mist',
    danger: 'bg-white text-cred ring-1 ring-cred/40 hover:bg-cred/5', red: 'bg-cred text-white hover:bg-[#a82020]' }[variant];
  const s = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5 text-[15px]', lg: 'px-6 py-3.5 text-base' }[size];
  return <button {...p} className={cx('inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none', v, s, className)}>{typeof children === 'string' ? adminText(children, lang) : children}</button>;
}
export function LinkButton({ to, variant = 'primary', size = 'md', children, className }: { to: string; variant?: 'primary' | 'secondary' | 'ghost' | 'red'; size?: 'sm' | 'md' | 'lg'; children: ReactNode; className?: string }) {
  const lang = useLang();
  const v = { primary: 'bg-royal text-white hover:bg-royal-700', secondary: 'bg-mist text-royal hover:bg-[#dbe7f6]', ghost: 'text-royal hover:bg-mist', red: 'bg-cred text-white hover:bg-[#a82020]' }[variant];
  const s = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5 text-[15px]', lg: 'px-6 py-3.5 text-base' }[size];
  return <Link to={to} className={cx('inline-flex items-center justify-center gap-2 rounded-full font-medium transition', v, s, className)}>{typeof children === 'string' ? adminText(children, lang) : children}</Link>;
}
export const Card = ({ children, className, onClick, ...rest }: { children: ReactNode; className?: string; onClick?: () => void; 'data-testid'?: string }) =>
  <div {...rest} onClick={onClick} className={cx('rounded-[1.25rem] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,114,.06),0_8px_24px_-12px_rgba(18,59,114,.18)] ring-1 ring-royal/5', className)}>{children}</div>;

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const lang = useLang();
  return <label className="block space-y-1.5"><span className="text-sm font-medium text-royal">{adminText(label, lang)}</span>{children}{hint && <span className="block text-xs text-slate-500">{adminText(hint, lang)}</span>}</label>;
}
const inputCls = 'w-full rounded-xl border border-royal/15 bg-white px-3.5 py-2.5 text-[15px] outline-none transition focus:border-royal focus:ring-2 focus:ring-royal/20';
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => { const lang = useLang(); return <input {...p} placeholder={p.placeholder ? adminText(p.placeholder, lang) : p.placeholder} aria-label={p['aria-label'] ? adminText(p['aria-label'], lang) : p['aria-label']} className={cx(inputCls, p.className)} />; };
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => { const lang = useLang(); return <textarea {...p} placeholder={p.placeholder ? adminText(p.placeholder, lang) : p.placeholder} aria-label={p['aria-label'] ? adminText(p['aria-label'], lang) : p['aria-label']} className={cx(inputCls, 'min-h-24', p.className)} />; };
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cx(inputCls, p.className)} />;

export const Spinner = () => <div role="status" aria-label="loading" className="mx-auto my-8 h-7 w-7 animate-spin rounded-full border-2 border-royal/20 border-t-royal" />;
export function Loading() { const t = useT(); return <div className="py-10 text-center text-slate-500"><Spinner />{t('common.loading')}</div>; }
export function Empty({ children }: { children?: ReactNode }) { const t = useT(); const lang = useLang(); return <div className="rounded-2xl bg-mist/60 p-8 text-center text-slate-600">{typeof children === 'string' ? adminText(children, lang) : children ?? t('common.empty')}</div>; }
export const ErrorBox = ({ message }: { message: string }) => { const lang = useLang(); return <div role="alert" className="rounded-xl bg-cred/5 p-3 text-sm text-cred ring-1 ring-cred/20">{adminText(message, lang)}</div>; };
export const NotConfigured = ({ what }: { what: string }) =>
  <div className="rounded-2xl border border-dashed border-royal/30 bg-mist/50 p-5 text-sm text-slate-700"><b className="text-royal">Not configured:</b> {what}. The feature stays disabled until the administrator sets it up (see README).</div>;
export const Badge = ({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'red' | 'gray' | 'green' }) => {
  const lang = useLang();
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', { blue: 'bg-mist text-royal', red: 'bg-cred/10 text-cred', gray: 'bg-slate-100 text-slate-600', green: 'bg-emerald-50 text-emerald-700' }[tone])}>{typeof children === 'string' ? adminText(children, lang) : children}</span>;
};
export const DemoBadge = () => <Badge tone="red">DEMO</Badge>;
export const ProgressBar = ({ value }: { value: number }) =>
  <div className="h-2 w-full overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-royal transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
export const Stat = ({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) => {
  const lang = useLang();
  return <Card className="!p-4"><div className="text-xs uppercase tracking-wide text-slate-500">{adminText(label, lang)}</div><div className="mt-1 text-2xl font-semibold text-royal">{value}</div>{sub && <div className="text-xs text-slate-500">{adminText(sub, lang)}</div>}</Card>;
}
export const PageHeader = ({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) => {
  const lang = useLang();
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold tracking-tight text-royal sm:text-3xl">{adminText(title, lang)}</h1>{sub && <p className="mt-1 text-slate-600">{adminText(sub, lang)}</p>}</div>{actions && <div className="flex gap-2">{actions}</div>}</div>;
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const lang = useLang();
  return <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto rounded-full bg-mist p-1">{tabs.map((t) =>
    <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
      className={cx('whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition', value === t.id ? 'bg-white text-royal shadow-sm' : 'text-slate-600 hover:text-royal')}>{adminText(t.label, lang)}</button>)}</div>;
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="fade-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold text-royal">{title}</h2><button aria-label="Close" onClick={onClose} className="rounded-full p-2 text-slate-500 hover:bg-mist">✕</button></div>{children}</div></div>;
}
export function Toaster() {
  const list = useToasts();
  return <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6" aria-live="polite">{list.map((t) =>
    <div key={t.id} className={cx('fade-in pointer-events-auto rounded-full px-4 py-2 text-sm text-white shadow-lg', t.kind === 'ok' ? 'bg-royal' : 'bg-cred')}>{t.msg}</div>)}</div>;
}
export function LockBanner({ compact }: { compact?: boolean }) {
  const t = useT();
  return <div className={cx('flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cred/5 p-4 ring-1 ring-cred/20', compact && 'p-3')}>
    <span className="text-sm text-slate-700">🔒 {t('lock.text')}</span><LinkButton to="/app/premium" variant="red" size="sm">{t('common.getpremium')}</LinkButton></div>;
}
export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  const lang = useLang();
  return <div className="overflow-x-auto rounded-2xl ring-1 ring-royal/10"><table className="w-full text-left text-sm"><thead className="bg-mist text-royal"><tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2.5 font-semibold">{adminText(h, lang)}</th>)}</tr></thead><tbody className="divide-y divide-royal/5">{children}</tbody></table></div>;
}
export function Ruby({ hanzi, pinyin, show = true }: { hanzi: string; pinyin?: string; show?: boolean }) {
  return <ruby className="hanzi">{hanzi}{show && pinyin && <rt className="text-[0.55em] text-royal/70">{pinyin}</rt>}</ruby>;
}
export function speak(text: string, lang = 'zh-CN') {
  if (typeof speechSynthesis === 'undefined') return false;
  const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.85;
  speechSynthesis.cancel(); speechSynthesis.speak(u); return true;
}
export const SpeakButton = ({ text }: { text: string }) =>
  <button aria-label="Pronounce" title="Browser voice" onClick={() => speak(text)} className="rounded-full p-1.5 text-royal hover:bg-mist">🔊</button>;
export const cn = cx;

/** Shown instead of a Premium-only module to Free students. Access is ALSO enforced by the database and Edge Functions. */
export function PremiumGate({ title, children }: { title: string; children?: ReactNode }) {
  const t = useT();
  return <div className="mx-auto max-w-2xl" data-testid="premium-gate"><PageHeader title={title} />
    <Card className="space-y-4 text-center"><div className="text-5xl">🔒</div><h2 className="text-xl font-semibold text-royal">{t('gate.title')}</h2>
      <p className="text-slate-600">{t('gate.body')}</p>{children}
      <p className="text-sm text-slate-500">{t('premium.price')}</p><LinkButton to="/app/premium" variant="red" size="lg">{t('common.getpremium')}</LinkButton></Card></div>;
}
export function TelegramLink({ light }: { light?: boolean }) {
  if (!config.telegramUrl) return null;
  return <a href={config.telegramUrl} target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram" className={cn('rounded-full p-2 transition hover:bg-mist', light && 'hover:bg-white/10')}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill={light ? '#fff' : '#123B72'} aria-hidden="true"><path d="M21.9 4.6 18.7 19.6c-.2 1-.8 1.2-1.6.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.8 8.7-7.9c.4-.3-.1-.5-.6-.2L6.9 13.5 2.3 12c-1-.3-1-1 .2-1.5L20.4 3.6c.8-.3 1.6.2 1.5 1Z"/></svg></a>;
}
