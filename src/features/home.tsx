import { Link } from '../lib/router';
import { useAuth } from '../lib/auth';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { Badge, Card, Empty, ErrorBox, Loading, LinkButton, ProgressBar } from '../components/ui';
import { useLearningText } from '../lib/i18n';
import type { Row } from '../types';

export function HomeDashboard() {
  const { me, isPremium } = useAuth();
  const tr = useLearningText();
  const q = useQuery([me?.profile.id, me?.level?.id], async () => {
    const profile = await unwrap(sb.from<Row>('learning_profiles').select('*').maybeSingle());
    const videos = me?.level?.id ? await unwrap(sb.from<Row[]>('video_lessons').select('*').eq('level_id', me.level.id).eq('status', 'published').order('sort_order')) : [];
    const progress = videos.length ? await unwrap(sb.from<Row[]>('video_progress').select('video_id,completed').in('video_id', videos.map(v => v.id))) : [];
    const path = await unwrap(sb.from<Row>('learning_paths').select('*').eq('status', 'active').maybeSingle());
    const items = path ? await unwrap(sb.from<Row[]>('learning_path_items').select('*').eq('path_id', path.id).order('scheduled_for').order('position').limit(6)) : [];
    const today = new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dushanbe'});
    const daily = await unwrap(sb.from<Row[]>('daily_login_claims').select('local_day,streak_day,reward_xp').eq('local_day',today).limit(1)).catch(()=>[] as Row[]);
    return { profile, videos, progress, path, items, daily };
  });
  if (!me) return null;
  if (q.loading) return <Loading />;
  if (q.error) return <ErrorBox message={q.error} />;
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
        <p className="mt-3 text-sm text-slate-500">Хуш омадед, {me.profile.display_name}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#102344] sm:text-4xl">{placed ? 'Роҳи омӯзиши чинии шумо' : 'Аз сатҳи худ оғоз кунед'}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{placed ? 'Нақшаи шумо аз натиҷаи санҷиш сохта шудааст. Видеоҳо ва машқҳоро бо ҳамин тартиб иҷро кунед.' : 'Аввал сатҳи забони чинии худро муайян кунед. Система натиҷаро месанҷад ва нақшаи омӯзиши шахсиро месозад.'}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {!placed ? <LinkButton to="/app/placement" size="lg">Муайян кардани сатҳи хитойии ман →</LinkButton> : <LinkButton to={nextVideo ? '/app/videos/'+nextVideo.id : '/app/path'} size="lg">{nextVideo ? 'Идомаи омӯзиш →' : 'Дидани нақша →'}</LinkButton>}
          {placed && <LinkButton to="/app/path" variant="secondary" size="lg">Нақшаи пурра</LinkButton>}
        </div>
      </div>
    </section>
    {q.data?.daily?.[0] && <Card className="flex flex-wrap items-center justify-between gap-3 border border-amber-200 bg-amber-50"><div><b className="text-amber-900">🎁 Бонуси ҳаррӯза гирифта шуд!</b><p className="text-sm text-amber-800">Рӯзи {q.data.daily[0].streak_day} аз 7 · +{q.data.daily[0].reward_xp} XP</p></div><LinkButton size="sm" variant="secondary" to="/app/badges">Мағозаи нишонаҳо</LinkButton></Card>}
    {placed ? <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-xs text-slate-500">Сатҳи муайяншуда</p><p className="mt-1 text-2xl font-semibold text-royal">HSK {q.data?.profile?.estimated_level ?? me.level?.level ?? '—'}</p></Card>
        <Card><p className="text-xs text-slate-500">Видеоҳои нақша</p><p className="mt-1 text-2xl font-semibold text-royal">{done}/{total}</p><ProgressBar value={total ? done*100/total : 0}/></Card>
        <Card><p className="text-xs text-slate-500">Ҳолати обуна</p><p className="mt-1 text-lg font-semibold text-royal">{isPremium ? 'Premium фаъол' : 'Free'}</p></Card>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#1769ff]">Learning path</p><h2 className="text-xl font-semibold text-[#102344]">Видеоҳои омӯзишӣ</h2></div><Link to="/app/videos" className="text-sm font-semibold text-royal">Ҳама →</Link></div>
        {!q.data?.videos.length ? <Empty>Ҳоло барои ин сатҳ видео нашр нашудааст. Admin метавонад видеоҳоро илова кунад.</Empty> :
          <div className="space-y-2">{q.data.videos.map((v,i)=><Link key={v.id} to={'/app/videos/'+v.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-[#1769ff]/40">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#edf4ff] text-[#1769ff]">{completed.has(v.id) ? '✓' : String(i+1).padStart(2,'0')}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-sm text-royal">{tr(v.title_i18n)}</b><span className="text-xs text-slate-500">{tr(v.description_i18n)}</span></span>
            {completed.has(v.id) ? <Badge tone="green">Анҷом</Badge> : i===0 ? <Badge tone="blue">Оғоз</Badge> : <Badge>Дар нақша</Badge>}
          </Link>)}</div>}
      </section>
      {q.data?.items.length ? <Card><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-royal">Қадамҳои наздик</h2><Link to="/app/path" className="text-sm text-royal">Нақша →</Link></div>{q.data.items.map((item,i)=><div key={item.id} className="flex items-center gap-3 border-t border-slate-100 py-2.5"><span className="text-xs font-semibold text-slate-400">{i+1}</span><span className="flex-1 text-sm">{item.label}</span>{item.item_type==='video'&&item.item_id?<Link to={'/app/videos/'+item.item_id} className="text-xs font-semibold text-royal">Оғоз →</Link>:(item.item_type==='lesson'||item.item_type==='revision')&&item.item_id?<Link to={'/app/courses/lesson/'+item.item_id} className="text-xs font-semibold text-royal">Кушодан →</Link>:<Badge>{item.item_type}</Badge>}</div>)}</Card> : null}
    </> : <Card className="border-dashed"><h2 className="font-semibold text-royal">Чӣ гуна оғоз кардан лозим?</h2><ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-slate-600"><li>Санҷиши сатҳи забони чиниро супоред.</li><li>Система сатҳи HSK 1–6-ро муайян мекунад.</li><li>Нақшаи омӯзишӣ аз рӯи натиҷа сохта мешавад.</li><li>Видеоҳо, луғат ва машқҳоро бо тартиб омӯзед.</li></ol></Card>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[['/app/vocabulary','Луғат','字'],['/app/library','Китобхона','书'],['/app/listening','Listening','听'],['/app/leaderboard','Рейтинг','🏆']].map(([to,label,icon])=><Link key={to} to={to} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#1769ff]/40"><span className="hanzi text-2xl text-royal">{icon}</span><b className="text-sm text-royal">{label}</b></Link>)}
    </div>
    <div className="flex flex-wrap gap-2"><LinkButton to="/app/profile" variant="secondary">Профил</LinkButton><LinkButton to="/app/leaderboard" variant="secondary">Рейтинг</LinkButton></div>
  </div>;
}
