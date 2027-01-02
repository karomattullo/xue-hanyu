import { Link } from '../lib/router';
import type { CSSProperties } from 'react';
import { useAuth } from '../lib/auth';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { Badge, Button, Empty, ErrorBox, Loading, LinkButton } from '../components/ui';
import { useT, useLearningText, useLang } from '../lib/i18n';
import type { Row } from '../types';
import { loadCurriculum } from './learn';

export function HomeDashboard() {
  const { me, isPremium } = useAuth();
  const t = useT();
  const tr = useLearningText();
  const lang = useLang();
  const q = useQuery([me?.profile.id, me?.level?.id], async () => {
    const userId = me!.profile.id;
    const rangeStart = new Date(); rangeStart.setHours(0,0,0,0); rangeStart.setDate(rangeStart.getDate()-6);
    const [profile, videos, curriculum, studentProgress, exerciseActivity] = await Promise.all([
      unwrap(sb.from<Row>('learning_profiles').select('*').eq('user_id', userId).maybeSingle()),
      me?.level?.id ? unwrap(sb.from<Row[]>('video_lessons').select('*').eq('level_id', me.level.id).eq('status', 'published').order('sort_order')).catch(() => [] as Row[]) : Promise.resolve([] as Row[]),
      loadCurriculum(),
      unwrap(sb.from<Row[]>('student_progress').select('lesson_id,completed_at').eq('user_id', userId).eq('status', 'completed')),
      unwrap(sb.from<Row[]>('exercise_results').select('created_at').eq('user_id', userId).gte('created_at', rangeStart.toISOString())).catch(() => [] as Row[])
    ]);
    const leaderboard = await unwrap(sb.rpc<Row[]>('get_leaderboard', { p_scope: 'global', p_level: null })).catch(() => [] as Row[]);
    const videoProgress = videos.length ? await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed').eq('user_id', userId).in('video_id', videos.map(v => v.id))).catch(() => [] as Row[]) : [];
    return { profile, videos, videoProgress, curriculum, studentProgress, exerciseActivity, leaderboard: leaderboard.slice(0, 5) };
  });
  if (!me) return null;
  if (q.loading) return <Loading />;
  if (q.error) return <div className="space-y-3"><ErrorBox message={q.error} /><Button onClick={q.reload}>{t('homeDash.retry')}</Button></div>;
  const placed = !!q.data?.profile?.placement_attempt_id;
  const completedVideos = new Set((q.data?.videoProgress ?? []).filter(v => v.completed).map(v => v.video_id));
  const nextVideo = q.data?.videos.find(v => !completedVideos.has(v.id));
  const lessonIds = new Set((q.data?.curriculum.lessons ?? []).map(lesson => lesson.id));
  const completedLessons = new Set((q.data?.studentProgress ?? []).map(row => row.lesson_id).filter(id => lessonIds.has(id)));
  const totalLessons = q.data?.curriculum.lessons.length ?? 0;
  const progressPercent = totalLessons ? Math.round(completedLessons.size * 100 / totalLessons) : 0;
  const activityDays = Array.from({length:7},(_,index)=>{
    const date=new Date(); date.setHours(0,0,0,0); date.setDate(date.getDate()-(6-index));
    const key=date.toLocaleDateString('en-CA');
    const lessons=(q.data?.studentProgress ?? []).filter(row=>row.completed_at && new Date(row.completed_at).toLocaleDateString('en-CA')===key).length;
    const exercises=(q.data?.exerciseActivity ?? []).filter(row=>new Date(row.created_at).toLocaleDateString('en-CA')===key).length;
    return {key,label:date.toLocaleDateString(lang === 'tg' ? 'tg-TJ' : lang === 'ru' ? 'ru-RU' : 'zh-CN',{weekday:'short'}),lessons,exercises,total:lessons+exercises};
  });
  const maxActivity=Math.max(1,...activityDays.map(day=>day.total));
  const rank = q.data?.leaderboard.find(x => x.is_me);
  const quick = [
    {to:'/app/library',icon:'▣',title:t('home.library'),desc:t('home.libraryDesc')},
    {to:'/app/videos',icon:'▷',title:t('home.videos'),desc:t('home.videoDesc')},
    {to:'/app/listening',icon:'◖',title:t('home.listening'),desc:t('home.audioDesc')},
    {to:'/app/reading',icon:'▤',title:t('home.reading'),desc:t('home.readingDesc')},
    {to:'/app/writing',icon:'✎',title:t('home.writing'),desc:t('home.writingDesc')},
    {to:'/app/exams',icon:'▣',title:t('home.tests'),desc:t('home.testsDesc')},
    {to:'/app/leaderboard',icon:'♜',title:t('home.rating'),desc:t('home.ratingDesc')},
    {to:'/app/calendar',icon:'▦',title:t('home.calendar'),desc:t('home.calendarDesc')},
  ];
  return <div className="hy-dashboard hy-reference-dashboard">
    <section className="hy-reference-banner">
      <div className="hy-reference-banner-art" aria-hidden="true"><span className="hy-banner-mountain mountain-a"/><span className="hy-banner-mountain mountain-b"/><span className="hy-banner-pagoda">亭</span><span className="hy-banner-blossom">✿</span></div>
      <div className="hy-reference-banner-copy">
        <span className="hy-reference-chinese">学汉语</span>
        <h1>Xue Hanyu</h1>
        <p>{t('home.banner')}</p>
        <div className="hy-reference-actions">
          <LinkButton to={nextVideo ? '/app/videos/'+nextVideo.id : placed ? '/app/path' : '/app/placement'} size="md"><span className="hy-reference-play">▶</span>{placed ? t('home.startLesson') : t('home.determine')} <span>→</span></LinkButton>
          <LinkButton to="/app/library" variant="secondary" size="md">▣ {t('home.library')}</LinkButton>
        </div>
      </div>
      <span className="hy-reference-calligraphy" aria-hidden="true">加油！</span>
    </section>

    <div className="hy-reference-columns">
      <div className="hy-reference-main">
        <section className="hy-reference-panel hy-reference-progress">
          <div className="hy-reference-panel-heading"><h2><span>↗</span> {t('home.progress')}</h2><Link to="/app/progress">{t('home.details')}</Link></div>
          <div className="hy-reference-progress-content">
            <div className="hy-reference-ring" style={{'--progress': progressPercent+'%'} as CSSProperties}><div><strong>{progressPercent}%</strong><small>{t('home.advancement')}</small></div></div><p className="mt-2 text-xs text-slate-500">{completedLessons.size} / {totalLessons} дарс анҷом ёфт</p>
            <div className="hy-reference-stats">
              <div><b className="stat-symbol">★</b><span><strong>{Number(me.stats?.xp_total ?? 0).toLocaleString()} XP</strong><small>{t('home.collected')}</small></span></div>
              <div><b className="stat-symbol">🏆</b><span><strong>HSK {me.level?.level ?? '—'}</strong><small>{t('home.level')}</small></span></div>
              <div><b className="stat-symbol">▦</b><span><strong>{me.stats.streak_current} {t('home.days')}</strong><small>{t('home.activity')}</small></span></div>
            </div>
            <div className="hy-reference-chart" aria-label="Фаъолияти воқеии ҳафт рӯзи охир"><div className="grid grid-cols-7 items-end gap-2">{activityDays.map(day=><div key={day.key} className="flex min-w-0 flex-col items-center gap-1"><div className="flex h-16 w-full items-end justify-center gap-1"><span title={day.lessons+' дарс'} className="w-2 rounded-t bg-[#3989ef]" style={{height:(day.lessons/maxActivity*100)+'%',minHeight:day.lessons?'3px':'0'}}/><span title={day.exercises+' машқ'} className="w-2 rounded-t bg-[#a8c9f5]" style={{height:(day.exercises/maxActivity*100)+'%',minHeight:day.exercises?'3px':'0'}}/></div><small className="text-[9px] text-slate-500">{day.label}</small><b className="text-[9px] text-slate-600">{day.total}</b></div>)}</div><p className="mt-2 text-[10px] text-slate-400">Дарсҳои анҷомёфта + машқҳои сабтшуда; бе рақамҳои сохта.</p></div>
          </div>
        </section>

        <section className="hy-reference-panel hy-reference-functions">
          <div className="hy-reference-panel-heading"><h2><span>▦</span> {t('home.functions')}</h2><Link to="/app/path">{t('home.allSections')}</Link></div>
          <div className="hy-reference-quick-grid">{quick.map((x,i)=><Link key={x.to} to={x.to} className={'hy-reference-quick tone-'+(i%4)}><span>{x.icon}</span><strong>{x.title}</strong><small>{x.desc}</small></Link>)}</div>
        </section>

        <section className="hy-reference-goal">
          <div className="hy-goal-icon">◎</div><div className="hy-goal-copy"><strong>{t('home.todayGoal')}</strong><span>{placed ? t('home.learnWords') : t('home.learnWords')}</span></div>
          <LinkButton to={placed ? '/app/daily-challenge' : '/app/placement'} size="sm">{t('home.start')}</LinkButton>
          <div className="hy-goal-panda" aria-hidden="true">🐼</div>
        </section>
      </div>

      <aside className="hy-reference-aside">
        <section className="hy-reference-premium">
          <div className="hy-premium-crown">♛</div><div><strong>{isPremium ? t('home.premiumActive') : 'Premium'}</strong><p>{t('home.premiumDesc')}</p></div>
          <Link to="/app/premium">{t('home.manage')} <span>→</span></Link>
        </section>
        <section className="hy-reference-panel hy-reference-ranking">
          <div className="hy-reference-panel-heading"><h2><span>▥</span> {t('home.studentRating')}</h2><Link to="/app/leaderboard">{t('home.seeAll')}</Link></div>
          <ol>{(q.data?.leaderboard ?? []).map((r,i)=><li key={r.rank} className={r.is_me?'is-me':''}><span className="hy-rank-place">{i<3?['♛','♜','♜'][i]:r.rank}</span><span className="hy-rank-avatar">{String(r.display_name??'学').slice(0,1)}</span><span className="hy-rank-name">{r.display_name}</span><b>{Number(r.xp).toLocaleString()} XP</b></li>)}</ol>
          {rank && <p className="hy-reference-my-rank">{t('home.yourPlace')} <strong>#{rank.rank}</strong></p>}
        </section>
        <Link to="/app/library" className="hy-reference-library"><span>▣</span><div><strong>{t('home.knowledgeLibrary')}</strong><small>{t('home.knowledgeDesc')}</small></div><b>›</b></Link>
      </aside>
    </div>
  </div>;
}
