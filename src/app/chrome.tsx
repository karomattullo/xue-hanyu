import { useState, type ReactNode } from 'react';
import { Link, usePath, navigate } from '../lib/router';
import { LANGS, setLang, useLang, useT } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { adminEnabled } from '../lib/config';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { Badge, Button, TelegramLink, cn } from '../components/ui';
import { useStudyTimer } from '../lib/study-timer';

export const Logo = ({ light, compact }: { light?: boolean; compact?: boolean }) => (
  <Link to="/" className="flex items-center gap-2 font-semibold" aria-label="HanYu Academy">
    <span className="hanzi grid h-9 w-9 place-items-center rounded-xl bg-royal text-lg text-white">汉<i className="absolute ml-5 -mt-5 h-2 w-2 rounded-full bg-cred" /></span>
    <span className={cn('tracking-tight', compact && 'hidden sm:inline', light ? 'text-white' : 'text-royal')}>HanYu Academy <span className="hanzi text-cred">汉语</span></span>
  </Link>
);

export function LangSwitch({ light }: { light?: boolean }) {
  const lang = useLang();
  return <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as never)}
    className={cn('rounded-full border px-3 py-1.5 text-sm outline-none', light ? 'border-white/30 bg-transparent text-white' : 'border-royal/15 bg-white text-royal')}>
    {LANGS.map((l) => <option key={l.code} value={l.code} className="text-ink">{l.label}</option>)}</select>;
}

export const NAV: { to: string; key: string; icon: string }[] = [
  { to: '/app', key: 'nav.dashboard', icon: '🏠' }, { to: '/app/path', key: 'nav.path', icon: '🧭' }, { to: '/app/courses', key: 'nav.courses', icon: '📚' },
  { to: '/app/vocabulary', key: 'nav.vocabulary', icon: '🔤' }, { to: '/app/grammar', key: 'nav.grammar', icon: '🧩' }, { to: '/app/listening', key: 'nav.listening', icon: '🎧' },
  { to: '/app/speaking', key: 'nav.speaking', icon: '🎙️' }, { to: '/app/reading', key: 'nav.reading', icon: '📖' }, { to: '/app/writing', key: 'nav.writing', icon: '✍️' },
  { to: '/app/exams', key: 'nav.exams', icon: '📝' }, { to: '/app/ai', key: 'nav.ai', icon: '🤖' }, { to: '/app/progress', key: 'nav.progress', icon: '📈' },
  { to: '/app/dictionary', key: 'nav.dictionary', icon: '🔍' }, { to: '/app/characters', key: 'nav.characters', icon: '汉' }, { to: '/app/videos', key: 'nav.videos', icon: '🎬' },
  { to: '/app/library', key: 'nav.library', icon: '🏛️' }, { to: '/app/culture', key: 'nav.culture', icon: '🏮' }, { to: '/app/goals', key: 'nav.goals', icon: '🎯' },
  { to: '/app/calendar', key: 'nav.calendar', icon: '📅' }, { to: '/app/reminders', key: 'nav.reminders', icon: '🔔' }, { to: '/app/stats', key: 'nav.stats', icon: '📊' },
  { to: '/app/profile', key: 'nav.profile', icon: '👤' }, { to: '/app/community', key: 'nav.community', icon: '💬' }, { to: '/app/certificates', key: 'nav.certificates', icon: '🎓' },
  { to: '/app/settings', key: 'nav.settings', icon: '⚙️' }, { to: '/app/completed', key: 'nav.completed', icon: '✅' },
];
const TABS = ['/app', '/app/courses', '/app/exams', '/app/ai'];

export function StudentShell({ children }: { children: ReactNode }) {
  const t = useT(); const path = usePath(); const { me, isAdmin, isPremium, signOut } = useAuth();
  const [more, setMore] = useState(false);
  useStudyTimer();
  const unread = useQuery([me?.profile.id], async () => {
    const r = await sb.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null); return r.count ?? 0;
  });
  const active = (to: string) => (to === '/app' ? path === '/app' : path.startsWith(to));
  return (
    <div className="min-h-screen bg-[#F5F8FD] text-ink">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-royal/10 bg-white/90 px-3 py-3 shadow-[0_5px_24px_-22px_rgba(18,59,114,.5)] backdrop-blur-2xl sm:px-6">
        <Logo compact />
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          {isPremium ? <Badge tone="green">Premium</Badge> : <Link to="/app/premium" className="hidden rounded-full bg-cred px-3 py-1.5 text-sm font-medium text-white sm:block">{t('common.getpremium')}</Link>}
          <Link to="/app/reminders" aria-label="Notifications" className="relative rounded-full p-2 hover:bg-mist">🔔{!!unread.data && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-cred px-1 text-[10px] text-white">{unread.data}</span>}</Link>
          <TelegramLink /><LangSwitch />
          {isAdmin && adminEnabled() && <Link to="/admin" className="hidden rounded-full bg-mist px-3 py-1.5 text-sm font-medium text-royal sm:block">{t('nav.admin')}</Link>}
          <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate('/'); }}>{t('nav.logout')}</Button>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1480px] gap-7 px-3 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-7">
        <nav aria-label="Main" className="sticky top-20 hidden h-[calc(100vh-6rem)] w-[250px] shrink-0 overflow-y-auto rounded-[26px] border border-royal/8 bg-white/90 p-3 shadow-[0_16px_44px_-36px_rgba(18,59,114,.4)] lg:block">
          {NAV.map((n) => <Link key={n.to} to={n.to} className={cn('mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition', active(n.to) ? 'bg-royal text-white shadow-md shadow-royal/15' : 'text-slate-600 hover:bg-mist hover:text-royal')}><span className="hanzi w-5 text-center">{n.icon}</span>{t(n.key)}</Link>)}
          <Link to="/app/leaderboard" className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] text-slate-700 hover:bg-mist"><span className="w-5 text-center">🏆</span>{t('nav.leaderboard')}</Link>
        </nav>
        <main className="min-w-0 flex-1 fade-in">{children}</main>
      </div>
      <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-royal/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_35px_-28px_rgba(18,59,114,.45)] backdrop-blur-2xl lg:hidden">
        {NAV.filter((n) => TABS.includes(n.to)).map((n) => <Link key={n.to} to={n.to} className={cn('flex flex-col items-center gap-0.5 py-2 text-[11px]', active(n.to) ? 'text-royal font-semibold' : 'text-slate-500')}><span className="hanzi text-lg">{n.icon}</span>{t(n.key).split(' ')[0]}</Link>)}
        <button onClick={() => setMore(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-slate-500"><span className="text-lg">☰</span>{t('nav.more')}</button>
      </nav>
      {more && <div className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden" onClick={() => setMore(false)}>
        <div className="fade-in absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
          <div className="grid grid-cols-3 gap-2">{[...NAV, { to: '/app/leaderboard', key: 'nav.leaderboard', icon: '🏆' }, { to: '/app/premium', key: 'nav.premium', icon: '⭐' }].map((n) =>
            <Link key={n.to} to={n.to} onClick={() => setMore(false)} className="flex flex-col items-center gap-1 rounded-2xl bg-mist/60 p-3 text-center text-xs text-royal"><span className="hanzi text-xl">{n.icon}</span>{t(n.key)}</Link>)}
            {isAdmin && adminEnabled() && <Link to="/admin" onClick={() => setMore(false)} className="flex flex-col items-center gap-1 rounded-2xl bg-royal p-3 text-center text-xs text-white"><span className="text-xl">🛠️</span>{t('nav.admin')}</Link>}</div></div></div>}
    </div>
  );
}
