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
  <Link to="/" className="flex items-center gap-2.5 font-semibold" aria-label="Xue Hanyu 学汉语">
    <img src="/xue-hanyu-mark.svg" alt="" className="h-10 w-10 shrink-0 rounded-[13px] shadow-[0_5px_14px_rgba(16,35,68,.18)]" />
    <span className={cn('min-w-0 leading-tight tracking-tight', compact && 'hidden sm:inline', light ? 'text-white' : 'text-[#14294b]')}>
      <span className="block text-[15px] font-semibold lowercase tracking-[.04em]">xue hanyu</span>
      <span className={cn('mt-0.5 block text-[9px] font-medium uppercase tracking-[.28em]', light ? 'text-white/70' : 'text-[#1769ff]')}>Learn Chinese · 学汉语</span>
    </span>
  </Link>
);

export function LangSwitch({ light }: { light?: boolean }) {
  const lang = useLang();
  return <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as never)}
    className={cn('rounded-full border px-3 py-1.5 text-sm outline-none', light ? 'border-white/30 bg-transparent text-white' : 'border-royal/15 bg-white text-royal')}>
    {LANGS.map((l) => <option key={l.code} value={l.code} className="text-ink">{l.label}</option>)}</select>;
}

type NavItem = { to: string; key: string; icon: string };
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
 {title:'nav.group.navigation',items:[{to:'/app',key:'nav.dashboard',icon:'grid'},{to:'/app/path',key:'nav.path',icon:'route'},{to:'/app/courses',key:'nav.courses',icon:'book'}]},
 {title:'nav.group.learning',items:[{to:'/app/vocabulary',key:'nav.vocabulary',icon:'languages'},{to:'/app/grammar',key:'nav.grammar',icon:'braces'},{to:'/app/listening',key:'nav.listening',icon:'headphones'},{to:'/app/speaking',key:'nav.speaking',icon:'mic'},{to:'/app/reading',key:'nav.reading',icon:'book-open'},{to:'/app/writing',key:'nav.writing',icon:'pen'},{to:'/app/characters',key:'nav.characters',icon:'character'},{to:'/app/dictionary',key:'nav.dictionary',icon:'search'}]},
 {title:'nav.group.practice',items:[{to:'/app/exams',key:'nav.exams',icon:'clipboard'},{to:'/app/placement',key:'dash.placement',icon:'clipboard'},{to:'/app/videos',key:'nav.videos',icon:'play'},{to:'/app/rewards',key:'nav.rewards',icon:'sparkles'},{to:'/app/progress',key:'nav.progress',icon:'chart'},{to:'/app/mistakes',key:'nav.mistakes',icon:'clipboard'},{to:'/app/daily-challenge',key:'nav.dailyChallenge',icon:'sparkles'},{to:'/app/completed',key:'nav.completed',icon:'check'}]},
 {title:'nav.group.culture',items:[{to:'/app/culture',key:'nav.culture',icon:'landmark'},{to:'/app/community',key:'nav.community',icon:'users'},{to:'/app/leaderboard',key:'nav.leaderboard',icon:'trophy'}]},
 {title:'nav.group.personal',items:[{to:'/app/goals',key:'nav.goals',icon:'target'},{to:'/app/calendar',key:'nav.calendar',icon:'calendar'},{to:'/app/weekly-plan',key:'nav.weeklyPlan',icon:'calendar'},{to:'/app/chat',key:'nav.adminChat',icon:'users'},{to:'/app/homework',key:'nav.homework',icon:'clipboard'},{to:'/app/reminders',key:'nav.reminders',icon:'bell'},{to:'/app/stats',key:'nav.stats',icon:'chart'},{to:'/app/profile',key:'nav.profile',icon:'user'},{to:'/app/certificates',key:'nav.certificates',icon:'award'},{to:'/app/achievements',key:'nav.achievements',icon:'award'},{to:'/app/settings',key:'nav.settings',icon:'settings'}]},
];
const NAV = NAV_GROUPS.flatMap((g) => g.items);
const TABS = ['/app', '/app/path', '/app/courses', '/app/exams'];
const ICONS: Record<string,string> = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',route:'M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M8 6h5a3 3 0 0 1 0 6h-2a3 3 0 0 0 0 6h5',
 book:'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15 M8 7h8 M8 11h8',languages:'M4 5h12 M10 3v2c0 6-3 10-7 12 M6 10c2 3 5 5 8 6 M16 13l4 8 M14 19h8',
 braces:'M8 4H6a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2 M16 4h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2',
 headphones:'M3 14v-3a9 9 0 0 1 18 0v3 M3 14h4v7H5a2 2 0 0 1-2-2z M21 14h-4v7h2a2 2 0 0 0 2-2z',mic:'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z M19 11a7 7 0 0 1-14 0 M12 18v4 M8 22h8',
 'book-open':'M3 4h6a4 4 0 0 1 4 4v13a4 4 0 0 0-4-4H3z M21 4h-6a4 4 0 0 0-4 4v13a4 4 0 0 1 4-4h6z',pen:'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z',
 character:'M4 5h16 M12 3v18 M6 9c2 4 5 7 10 9 M18 9c-2 4-5 7-10 9',search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z M16 16l5 5',
 clipboard:'M9 4h6 M9 3h6v3H9z M6 5H4v16h16V5h-2 M8 12h8 M8 16h8',sparkles:'m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
 play:'M5 3v18l15-9z',chart:'M4 19V5 M4 19h17 M8 15l4-4 3 2 5-7',check:'m5 12 4 4L19 6',library:'M4 5h16v15H4z M8 3v17 M12 7h5 M12 11h5 M12 15h5',
 landmark:'M3 9h18L12 3z M5 10v8 M10 10v8 M14 10v8 M19 10v8 M3 21h18',users:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M20 8a3 3 0 0 1-2 2.8 M18 15h1a3 3 0 0 1 3 3v3',
 trophy:'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H3v2a4 4 0 0 0 4 4 M17 6h4v2a4 4 0 0 1-4 4',target:'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 10v4 M10 12h4',
 calendar:'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',user:'M20 21a8 8 0 0 0-16 0 M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
 award:'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8 14l-1 8 5-3 5 3-1-8',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M19 13a7 7 0 0 0 0-2l2-1-2-4-2 1a7 7 0 0 0-2-1l-.3-2h-5L9 6a7 7 0 0 0-2 1L5 6l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-1a7 7 0 0 0 2 1l.7 2h5L15 18a7 7 0 0 0 2-1l2 1 2-4z'
};
function NavIcon({name}:{name:string}) { return name==='character' ? <span className="hanzi text-lg font-semibold">汉</span> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[19px] w-[19px] shrink-0"><path d={ICONS[name] || ICONS.grid}/></svg>; }
export function StudentShell({ children }: { children: ReactNode }) {
 const t=useT(); const path=usePath(); const {me,isAdmin,isPremium,signOut}=useAuth(); const [more,setMore]=useState(false); useStudyTimer();
 const unread=useQuery([me?.profile.id],async()=>{const r=await sb.from('notifications').select('id',{count:'exact',head:true}).is('read_at',null);return r.count??0;});
 const active=(to:string)=>to==='/app'?path==='/app':path.startsWith(to);
 const item=(n:NavItem,mobile=false)=><Link key={n.to} to={n.to} onClick={()=>mobile&&setMore(false)} aria-current={active(n.to)?'page':undefined} className={cn('group flex items-center gap-3 rounded-xl font-medium transition-all',mobile?'min-h-[74px] flex-col justify-center gap-1 px-2 py-2 text-center text-[11px]':'mb-1 px-3 py-2.5 text-[13px]',active(n.to)?'bg-royal text-white shadow-lg shadow-royal/15':'text-slate-600 hover:bg-[#edf3fb] hover:text-royal')}><NavIcon name={n.icon}/>{mobile?t(n.key).split(' ')[0]:<span className="truncate">{t(n.key)}</span>}</Link>;
 return <div className="hy-app min-h-screen text-ink">
  <header className="hy-topbar sticky top-0 z-30 flex items-center justify-between gap-3 px-3 py-3 sm:px-6"><div className="flex min-w-0 items-center gap-3"><span className="hidden text-xs font-medium tracking-wide text-slate-400 sm:block">{t('nav.group.workspace')}</span></div>
   <div className="flex min-w-0 items-center gap-1.5 sm:gap-2"><Logo compact/>{isPremium?<Badge tone="green">Premium</Badge>:<Link to="/app/premium" className="hidden rounded-full bg-cred px-3 py-2 text-xs font-semibold text-white sm:block">{t('common.getpremium')}</Link>}
   <Link to="/app/reminders" aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-mist"><NavIcon name="bell"/>{!!unread.data&&<span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-cred px-1 text-[10px] text-white">{unread.data}</span>}</Link><TelegramLink/><span title="Experience points" className="inline-flex items-center gap-1 rounded-full border border-[#1769ff]/15 bg-[#edf4ff] px-2.5 py-1.5 text-xs font-bold text-[#1769ff]"><span aria-hidden="true">✦</span><span>{me?.stats?.xp_total ?? 0} XP</span></span><LangSwitch/>
   {isAdmin&&adminEnabled()&&<Link to="/admin" className="hidden rounded-full bg-mist px-3 py-2 text-xs font-semibold text-royal sm:block">{t('nav.admin')}</Link>}
   <Button variant="ghost" size="sm" onClick={async()=>{await signOut();navigate('/');}}>{t('nav.logout')}</Button></div></header>
  <div className="mx-auto flex max-w-[1440px] gap-5 px-3 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-6">
   <aside className="hy-sidebar sticky top-[82px] hidden h-[calc(100vh-100px)] w-[254px] shrink-0 flex-col overflow-hidden rounded-[22px] border border-royal/10 bg-white lg:flex">
    <div className="border-b border-royal/8 px-4 py-4"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">HAN YU ACADEMY · 汉语</p><p className="mt-1 text-sm font-semibold text-royal">{t('nav.group.workspace')}</p></div>
    <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-3 py-3">{NAV_GROUPS.map(g=><section key={g.title} className="mb-4"><h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">{t(g.title)}</h2>{g.items.map(n=>item(n))}</section>)}</nav>
    <div className="border-t border-royal/8 p-3"><Link to="/app/premium" className="flex items-center gap-3 rounded-xl bg-[#f7f0ed] px-3 py-3 text-sm font-semibold text-[#9f3b31]"><NavIcon name="award"/>{t('nav.premium')}<span className="ml-auto text-xs">50 TJS</span></Link></div>
   </aside><main className="hy-main min-w-0 flex-1 fade-in">{children}</main>
  </div>
  <nav aria-label="Tabs" className="hy-mobile-tabs fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-royal/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">{NAV.filter(n=>TABS.includes(n.to)).map(n=>item(n,true))}<button onClick={()=>setMore(true)} className="flex min-h-[74px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500"><span className="text-xl">•••</span>{t('nav.more')}</button></nav>
  {more&&<div className="fixed inset-0 z-40 bg-ink/45 backdrop-blur-sm lg:hidden" onClick={()=>setMore(false)}><div className="hy-mobile-sheet absolute inset-x-0 bottom-0 max-h-[86vh] overflow-y-auto rounded-t-[26px] bg-white p-4" onClick={e=>e.stopPropagation()}>
   <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200"/><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">HanYu Academy 汉语</p><h2 className="text-lg font-semibold text-royal">{t('nav.group.all')}</h2></div><button onClick={()=>setMore(false)} className="rounded-full bg-mist px-3 py-2 text-sm text-royal">{t('common.close')}</button></div>
   {NAV_GROUPS.map(g=><section key={g.title} className="mb-5"><h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">{t(g.title)}</h3><div className="grid grid-cols-3 gap-2">{g.items.map(n=><Link key={n.to} to={n.to} onClick={()=>setMore(false)} className={cn('flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-xs font-medium',active(n.to)?'border-royal bg-mist text-royal':'border-slate-100 bg-white text-slate-600')}><NavIcon name={n.icon}/>{t(n.key)}</Link>)}</div></section>)}
   {isAdmin&&adminEnabled()&&<Link to="/admin" onClick={()=>setMore(false)} className="mt-2 flex items-center justify-center rounded-xl bg-royal p-3 text-sm font-semibold text-white">{t('nav.admin')}</Link>}
  </div></div>}
 </div>;
}
