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
    const profile = await unwrap(sb.from<Row>('learning_profiles').select('*').maybeSingle());
    const videos = me?.level?.id ? await unwrap(sb.from<Row[]>('video_lessons').select('*').eq('level_id', me.level.id).eq('status', 'published').order('sort_order')) : [];
    const progress = videos.length ? await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed').in('video_id', videos.map(v => v.id))) : [];
    const leaderboard = await unwrap(sb.rpc<Row[]>('get_leaderboard', { p_scope: 'global', p_level: null }));
    return { profile, videos, progress, leaderboard: leaderboard.slice(0, 5) };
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
  const rank = q.data?.leaderboard.find(x => x.is_me);
  const quick = [
    {to:'/app/library',icon:'▣',title:'Китобхона',desc:'Маводҳои омӯзишӣ'},
    {to:'/app/videos',icon:'▷',title:'Видео дарсҳо',desc:'Омӯзиши интерактивӣ'},
    {to:'/app/listening',icon:'◖',title:'Гӯшкунӣ',desc:'Матнҳо ва аудио'},
    {to:'/app/reading',icon:'▤',title:'Хондан',desc:'Матнҳои мувофиқи сатҳ'},
    {to:'/app/writing',icon:'✎',title:'Навиштан',desc:'Машқҳо ва вазифаҳо'},
    {to:'/app/exams',icon:'▣',title:'Санҷишҳо',desc:'Санҷиши сатҳи шумо'},
    {to:'/app/leaderboard',icon:'♜',title:'Рейтинг',desc:'Оли шудан бо дигарон'},
    {to:'/app/calendar',icon:'▦',title:'Тақвим',desc:'Нақшаи омӯзиш'},
  ];
  return <div className="hy-dashboard hy-reference-dashboard">
    <section className="hy-reference-banner">
      <div className="hy-reference-banner-art" aria-hidden="true"><span className="hy-banner-mountain mountain-a"/><span className="hy-banner-mountain mountain-b"/><span className="hy-banner-pagoda">亭</span><span className="hy-banner-blossom">✿</span></div>
      <div className="hy-reference-banner-copy">
        <span className="hy-reference-chinese">学汉语</span>
        <h1>Xue Hanyu · HanYu Academy</h1>
        <p>Забони чинӣ — калиди имкониятҳои нав!</p>
        <div className="hy-reference-actions">
          <LinkButton to={nextVideo ? '/app/videos/'+nextVideo.id : placed ? '/app/path' : '/app/placement'} size="md"><span className="hy-reference-play">▶</span>{placed ? 'Оғози дарс' : 'Муайян кардани сатҳ'} <span>→</span></LinkButton>
          <LinkButton to="/app/library" variant="secondary" size="md">▣ Китобхона</LinkButton>
        </div>
      </div>
      <span className="hy-reference-calligraphy" aria-hidden="true">加油！</span>
    </section>

    <div className="hy-reference-columns">
      <div className="hy-reference-main">
        <section className="hy-reference-panel hy-reference-progress">
          <div className="hy-reference-panel-heading"><h2><span>↗</span> Пешрафти шумо</h2><Link to="/app/progress">Бинед тафсилот →</Link></div>
          <div className="hy-reference-progress-content">
            <div className="hy-reference-ring" style={{'--progress': (placed ? videoPercent : 0)+'%'} as CSSProperties}><div><strong>{placed ? videoPercent+'%' : '—'}</strong><small>Пешравӣ</small></div></div>
            <div className="hy-reference-stats">
              <div><b className="stat-symbol">★</b><span><strong>{me.stats.xp_total.toLocaleString()} XP</strong><small>Ҷамъшуда</small></span></div>
              <div><b className="stat-symbol">🏆</b><span><strong>HSK {me.level?.level ?? '—'}</strong><small>Сатҳ</small></span></div>
              <div><b className="stat-symbol">▦</b><span><strong>{me.stats.streak_current} рӯз</strong><small>Фаъолият</small></span></div>
            </div>
            <div className="hy-reference-chart" aria-label="Намоиши пешрафти омӯзиш"><svg viewBox="0 0 520 112" role="img"><defs><linearGradient id="hyChartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4c9cff" stopOpacity=".25"/><stop offset="1" stopColor="#4c9cff" stopOpacity="0"/></linearGradient></defs><path d="M0 100 L70 89 L130 82 L185 76 L235 73 L285 58 L330 63 L385 35 L430 34 L480 10 L520 0 L520 112 L0 112Z" fill="url(#hyChartFill)"/><path d="M0 100 L70 89 L130 82 L185 76 L235 73 L285 58 L330 63 L385 35 L430 34 L480 10 L520 0" fill="none" stroke="#3989ef" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>{[[70,89],[130,82],[185,76],[235,73],[285,58],[330,63],[385,35],[430,34],[480,10],[520,0]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.5" fill="#fff" stroke="#3989ef" strokeWidth="2"/>)}</svg></div>
          </div>
        </section>

        <section className="hy-reference-panel hy-reference-functions">
          <div className="hy-reference-panel-heading"><h2><span>▦</span> Функсияҳои асосӣ</h2><Link to="/app/path">Ҳамаи бахшҳо →</Link></div>
          <div className="hy-reference-quick-grid">{quick.map((x,i)=><Link key={x.to} to={x.to} className={'hy-reference-quick tone-'+(i%4)}><span>{x.icon}</span><strong>{x.title}</strong><small>{x.desc}</small></Link>)}</div>
        </section>

        <section className="hy-reference-goal">
          <div className="hy-goal-icon">◎</div><div className="hy-goal-copy"><strong>Ҳадафи имрӯзи шумо:</strong><span>{placed ? 'Имрӯз як қадам ба пеш гузоред!' : '10 навои чиниро омӯзед!'}</span></div>
          <LinkButton to={placed ? '/app/daily-challenge' : '/app/placement'} size="sm">Оғоз кардан →</LinkButton>
          <div className="hy-goal-panda" aria-hidden="true">🐼</div>
        </section>
      </div>

      <aside className="hy-reference-aside">
        <section className="hy-reference-premium">
          <div className="hy-premium-crown">♛</div><div><strong>{isPremium ? 'Premium фаъол' : 'Premium'}</strong><p>{isPremium ? 'Имкониятҳои иловагӣ барои омӯзиш' : 'Имкониятҳои бештар барои омӯзиш'}</p></div>
          <Link to="/app/premium">{isPremium ? 'Идора кардан' : 'Баҳрамандӣ'} <span>→</span></Link>
        </section>
        <section className="hy-reference-panel hy-reference-ranking">
          <div className="hy-reference-panel-heading"><h2><span>▥</span> Рейтинги донишҷӯён</h2><Link to="/app/leaderboard">Бинед ҳама →</Link></div>
          <ol>{(q.data?.leaderboard ?? []).map((r,i)=><li key={r.rank} className={r.is_me?'is-me':''}><span className="hy-rank-place">{i<3?['♛','♜','♜'][i]:r.rank}</span><span className="hy-rank-avatar">{String(r.display_name??'学').slice(0,1)}</span><span className="hy-rank-name">{r.display_name}</span><b>{Number(r.xp).toLocaleString()} XP</b></li>)}</ol>
          {rank && <p className="hy-reference-my-rank">Ҷойи шумо: <strong>#{rank.rank}</strong></p>}
        </section>
        <Link to="/app/library" className="hy-reference-library"><span>▣</span><div><strong>Китобхонаи донишӣ</strong><small>Маводҳои омӯзишӣ барои такмили дониш</small></div><b>›</b></Link>
      </aside>
    </div>
  </div>;
}
