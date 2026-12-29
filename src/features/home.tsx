import { Link } from '../lib/router';
import { useAuth } from '../lib/auth';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { Badge, Button, Card, Empty, ErrorBox, Loading, LinkButton, ProgressBar } from '../components/ui';
import { useT, useLearningText } from '../lib/i18n';
import type { Row } from '../types';

export function HomeDashboard() {
  const { me, isPremium } = useAuth();
  const t = useT();
  const tr = useLearningText();
  const q = useQuery([me?.profile.id, me?.level?.id], async () => {
    // Keep the dashboard query lean: optional path/reward widgets must not block the primary learning action.
    const profile = await unwrap(sb.from<Row>('learning_profiles').select('*').maybeSingle());
    const videos = me?.level?.id
      ? await unwrap(sb.from<Row[]>('video_lessons').select('*').eq('level_id', me.level.id).eq('status', 'published').order('sort_order'))
      : [];
    const progress = videos.length
      ? await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed').in('video_id', videos.map(v => v.id)))
      : [];
    return { profile, videos, progress };
  });
  if (!me) return null;
  if (q.loading) return <Loading />;
  if (q.error) return <div className="space-y-3"><ErrorBox message={q.error} /><Button onClick={q.reload}>{t('homeDash.retry')}</Button></div>;
  const placed = !!q.data?.profile?.placement_attempt_id;
  const completed = new Set((q.data?.progress ?? []).filter(v => v.completed).map(v => v.video_id));
  const nextVideo = q.data?.videos.find(v => !completed.has(v.id));
  const total = q.data?.videos.length ?? 0;
  const done = completed.size;
  return <div className="space-y-5">
    <section className="relative overflow-hidden rounded-[26px] border border-[#dce7f7] bg-gradient-to-br from-[#f1f6ff] via-white to-[#e9f1ff] p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#d7e6ff] blur-3xl"/>
      <div className="relative max-w-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#1769ff]">HAN YU ACADEMY · 汉语</p>
        <p className="mt-3 text-sm text-slate-500">{t('homeDash.welcome')}, {me.profile.display_name}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#102344] sm:text-4xl">{placed ? t('homeDash.titlePath') : t('homeDash.titleStart')}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{placed ? t('homeDash.pathDescription') : t('homeDash.startDescription')}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {!placed ? <LinkButton to="/app/placement" size="lg">{t('homeDash.determine')}</LinkButton> : <LinkButton to={nextVideo ? '/app/videos/'+nextVideo.id : '/app/path'} size="lg">{nextVideo ? t('homeDash.continue') : t('homeDash.viewPath')}</LinkButton>}
          {placed && <LinkButton to="/app/path" variant="secondary" size="lg">{t('homeDash.fullPath')}</LinkButton>}
        </div>
      </div>
    </section>
    {placed ? <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-xs text-slate-500">{t('homeDash.level')}</p><p className="mt-1 text-2xl font-semibold text-royal">HSK {q.data?.profile?.estimated_level ?? me.level?.level ?? '—'}</p></Card>
        <Card><p className="text-xs text-slate-500">{t('homeDash.videoPlan')}</p><p className="mt-1 text-2xl font-semibold text-royal">{done}/{total}</p><ProgressBar value={total ? done*100/total : 0}/></Card>
        <Card><p className="text-xs text-slate-500">{t('homeDash.subscription')}</p><p className="mt-1 text-lg font-semibold text-royal">{isPremium ? t('homeDash.premiumActive') : 'Free'}</p></Card>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#1769ff]" >{t('homeDash.learningPath')}</p><h2 className="text-xl font-semibold text-[#102344]">{t('homeDash.learningVideos')}</h2></div><Link to="/app/videos" className="text-sm font-semibold text-royal" >{t('homeDash.all')}</Link></div>
        {!q.data?.videos.length ? <Empty>{t('homeDash.noVideos')}</Empty> :
          <div className="space-y-2">{q.data.videos.map((v,i)=><Link key={v.id} to={'/app/videos/'+v.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-[#1769ff]/40">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#edf4ff] text-[#1769ff]">{completed.has(v.id) ? '✓' : String(i+1).padStart(2,'0')}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-sm text-royal">{tr(v.title_i18n)}</b><span className="text-xs text-slate-500">{tr(v.description_i18n)}</span></span>
            {completed.has(v.id) ? <Badge tone="green">{t('homeDash.completed')}</Badge> : i===0 ? <Badge tone="blue">{t('homeDash.begin')}</Badge> : <Badge>{t('homeDash.inPlan')}</Badge>}
          </Link>)}</div>}
      </section>
    </> : <Card className="border-dashed"><h2 className="font-semibold text-royal" >{t('homeDash.howStart')}</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-600"><li>{t('homeDash.step1')}</li><li>{t('homeDash.step2')}</li><li>{t('homeDash.step3')}</li><li>{t('homeDash.step4')}</li></ol></Card>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[['/app/vocabulary',t('homeDash.vocabulary'),'字'],['/app/library',t('homeDash.library'),'书'],['/app/listening',t('homeDash.listening'),'听'],['/app/leaderboard',t('homeDash.ranking'),'🏆']].map(([to,label,icon])=><Link key={to} to={to} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#1769ff]/40"><span className="hanzi text-2xl text-royal">{icon}</span><b className="text-sm text-royal">{label}</b></Link>)}
    </div>
    <div className="flex flex-wrap gap-2"><LinkButton to="/app/profile" variant="secondary" >{t('homeDash.profile')}</LinkButton><LinkButton to="/app/leaderboard" variant="secondary">Рейтинг</LinkButton></div>
  </div>;
}
