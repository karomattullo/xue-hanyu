import { Link } from '../lib/router';
import type { CSSProperties } from 'react';
import { useAuth } from '../lib/auth';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { Badge, Button, Empty, ErrorBox, Loading, LinkButton } from '../components/ui';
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
  const videoPercent = total ? Math.round(done * 100 / total) : 0;
  return <div className="hy-home-dashboard">
    <section className="hy-home-hero">
      <div className="hy-home-hero-glow" aria-hidden="true"/>
      <div className="hy-home-copy">
        <span className="hy-home-kicker">XUE HANYU · 学汉语</span>
        <p className="hy-home-greeting">{t('homeDash.welcome')}, {me.profile.display_name}</p>
        <h1>{placed ? t('homeDash.titlePath') : t('homeDash.titleStart')}</h1>
        <p className="hy-home-description">{placed ? t('homeDash.pathDescription') : t('homeDash.startDescription')}</p>
        <div className="hy-home-actions">
          {!placed ? <LinkButton to="/app/placement" size="lg">{t('homeDash.determine')} <span aria-hidden="true">↗</span></LinkButton> : <LinkButton to={nextVideo ? '/app/videos/'+nextVideo.id : '/app/path'} size="lg">{nextVideo ? t('homeDash.continue') : t('homeDash.viewPath')} <span aria-hidden="true">→</span></LinkButton>}
          {placed && <LinkButton to="/app/path" variant="secondary" size="lg">{t('homeDash.fullPath')}</LinkButton>}
        </div>
      </div>
      <aside className="hy-home-progress-card" aria-label="Learning progress">
        <div className="hy-home-progress-top"><span>LEARNING OVERVIEW</span><span className="hy-home-status-dot"/></div>
        <div className="hy-home-progress-ring" style={{'--progress': `${videoPercent}%`} as CSSProperties}>
          <div><strong>{placed ? `${videoPercent}%` : 'HSK'}</strong><small>{placed ? 'Видеодарсҳо' : '学汉语'}</small></div>
        </div>
        <div className="hy-home-progress-foot"><span>{placed ? `${done} аз ${total} дарс` : 'Нуқтаи оғоз'}</span><b>{placed ? `HSK ${q.data?.profile?.estimated_level ?? me.level?.level ?? '—'}` : 'Welcome'}</b></div>
      </aside>
    </section>
    {placed ? <>
      <section className="hy-home-stat-grid">
        <article><span className="hy-home-stat-icon">学</span><div><small>{t('homeDash.level')}</small><strong>HSK {q.data?.profile?.estimated_level ?? me.level?.level ?? '—'}</strong></div></article>
        <article><span className="hy-home-stat-icon">✓</span><div><small>{t('homeDash.videoPlan')}</small><strong>{done}<em> / {total}</em></strong></div></article>
        <article><span className="hy-home-stat-icon">✦</span><div><small>{t('homeDash.subscription')}</small><strong className="hy-home-plan">{isPremium ? t('homeDash.premiumActive') : 'Free'}</strong></div></article>
      </section>
      <section className="hy-home-lessons">
        <div className="hy-home-section-heading"><div><span>YOUR LEARNING PATH</span><h2>{t('homeDash.learningVideos')}</h2></div><Link to="/app/videos">{t('homeDash.all')} <span aria-hidden="true">→</span></Link></div>
        {!q.data?.videos.length ? <Empty>{t('homeDash.noVideos')}</Empty> :
          <div className="hy-home-video-list">{q.data.videos.map((v,i)=><Link key={v.id} to={'/app/videos/'+v.id} className="hy-home-video-row">
            <span className="hy-home-video-number">{completed.has(v.id) ? '✓' : String(i+1).padStart(2,'0')}</span>
            <span className="hy-home-video-copy"><b>{tr(v.title_i18n)}</b><small>{tr(v.description_i18n)}</small></span>
            {completed.has(v.id) ? <Badge tone="green">{t('homeDash.completed')}</Badge> : i===0 ? <Badge tone="blue">{t('homeDash.begin')}</Badge> : <Badge>{t('homeDash.inPlan')}</Badge>}
            <span className="hy-home-video-arrow" aria-hidden="true">↗</span>
          </Link>)}</div>}
      </section>
    </> : <section className="hy-home-start-card"><span className="hy-home-stat-icon">01</span><div><h2>{t('homeDash.howStart')}</h2><ol><li>{t('homeDash.step1')}</li><li>{t('homeDash.step2')}</li><li>{t('homeDash.step3')}</li><li>{t('homeDash.step4')}</li></ol></div></section>}
    <section className="hy-home-shortcuts" aria-label="Quick learning links">
      <Link to="/app/vocabulary"><span>字</span><b>{t('homeDash.vocabulary')}</b><i>↗</i></Link>
      <Link to="/app/listening"><span>听</span><b>{t('homeDash.listening')}</b><i>↗</i></Link>
      <Link to="/app/leaderboard"><span>榜</span><b>{t('homeDash.ranking')}</b><i>↗</i></Link>
    </section>
    <div className="hy-home-footer-links"><LinkButton to="/app/profile" variant="secondary">{t('homeDash.profile')}</LinkButton><LinkButton to="/app/leaderboard" variant="secondary">Рейтинг</LinkButton></div>
  </div>;
}
