import { useEffect, useState } from 'react';
import { sb, unwrap } from '../../lib/supabase';
import { toast, useQuery } from '../../lib/query';
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Loading, PageHeader } from '../../components/ui';
import type { Row } from '../../types';

const defaults = [20, 25, 30, 35, 40, 50, 100];
const keys = ['daily_login.enabled','daily_login.schedule','xp.video_unlock_cost','xp.video_unlock_hours','pro.extra_practice_tests_enabled','pro.study_calendar_enabled','pro.profile_customization_enabled'];

export function AdminRewards() {
  const [schedule, setSchedule] = useState<number[]>(defaults);
  const [busy, setBusy] = useState('');
  const q = useQuery(['admin-rewards-settings'], async () => {
    const settings = await unwrap(sb.from<Row[]>('app_settings').select('key,value,description').in('key', keys));
    const requests = await unwrap(sb.from<Row[]>('badge_purchase_requests').select('*').order('created_at', { ascending: false }).limit(100));
    const ids = [...new Set(requests.map(x => x.user_id))];
    const bids = [...new Set(requests.map(x => x.badge_id))];
    const [profiles,badges] = await Promise.all([
      ids.length ? unwrap(sb.from<Row[]>('profiles').select('id,display_name').in('id',ids)) : Promise.resolve([]),
      bids.length ? unwrap(sb.from<Row[]>('badges').select('id,code,name_i18n,icon').in('id',bids)) : Promise.resolve([]),
    ]);
    return { settings, requests: requests.map((x): Row => ({...x, student: profiles.find(p=>p.id===x.user_id)?.display_name, badge: badges.find(b=>b.id===x.badge_id)})) };
  });
  useEffect(() => {
    const row = q.data?.settings.find(x=>x.key==='daily_login.schedule');
    if (Array.isArray(row?.value) && row.value.length === 7) setSchedule(row.value.map(Number));
  }, [q.data]);
  const val = (key: string, fallback: any) => q.data?.settings.find(x=>x.key===key)?.value ?? fallback;
  async function save(key: string, value: any, description: string) {
    const r = await sb.from('app_settings').upsert({key,value,is_confirmed:true,description},{onConflict:'key'});
    if (r.error) toast(r.error.message,'err'); else { toast('Танзимот сабт шуд.'); q.reload(); }
  }
  async function resolve(r: Row, approve: boolean) {
    const note = prompt(approve ? 'Рақами чек ё шарҳ (ихтиёрӣ):' : 'Сабаби рад кардан:') ?? '';
    if (!approve && !note.trim()) return;
    setBusy(r.id);
    try { await unwrap(sb.rpc('admin_resolve_badge_purchase',{p_request:r.id,p_approve:approve,p_note:note || null})); toast(approve ? 'Нишона фаъол карда шуд.' : 'Дархост рад шуд.'); q.reload(); }
    catch(e) { toast((e as Error).message,'err'); }
    finally { setBusy(''); }
  }
  return <div className="space-y-4">
    <PageHeader title="Rewards & Pro settings" sub="Нархҳои видео, бонусҳои воридшавӣ ва имкониятҳои Pro-ро идора кунед." />
    {q.loading ? <Loading/> : q.error ? <ErrorBox message={q.error}/> : <>
      <Card className="space-y-3">
        <h2 className="font-semibold text-royal">Кушодани видео бо XP</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Нархи пешфарз барои як видео (XP)"><Input type="number" min="0" defaultValue={val('xp.video_unlock_cost',500)} onBlur={e=>save('xp.video_unlock_cost',Math.max(0,Number(e.target.value)||0),'Default XP price for video unlocks')}/></Field>
          <Field label="Давомнокии дастрасӣ (соат)"><Input type="number" min="1" max="168" defaultValue={val('xp.video_unlock_hours',24)} onBlur={e=>save('xp.video_unlock_hours',Math.min(168,Math.max(1,Number(e.target.value)||24)),'Duration of an XP video unlock in hours')}/></Field>
        </div>
        <p className="text-xs text-slate-500">Нархи инфиродии видеоро аз Admin → Video lessons → Edit тағйир диҳед. Агар майдон холӣ бошад, нархи пешфарз истифода мешавад.</p>
      </Card>
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold text-royal">Daily Login Bonus</h2><Badge tone={val('daily_login.enabled',true)?'green':'gray'}>{val('daily_login.enabled',true)?'Фаъол':'Хомӯш'}</Badge></div>
        <label className="flex items-center justify-between rounded-xl bg-mist/60 p-3 text-sm"><span>Фаъол кардани бонуси ҳаррӯза</span><input type="checkbox" checked={!!val('daily_login.enabled',true)} onChange={e=>save('daily_login.enabled',e.target.checked,'Enable daily login XP rewards')}/></label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{schedule.map((n,i)=><Field key={i} label={`Рӯзи ${i+1} (XP)`}><Input type="number" min="0" max="10000" value={n} onChange={e=>setSchedule(v=>v.map((x,j)=>j===i?Math.max(0,Math.min(10000,Number(e.target.value)||0)):x))}/></Field>)}</div>
        <Button onClick={()=>save('daily_login.schedule',schedule,'XP reward for streak days 1 through 7; a missed day resets the streak')}>Сабт кардани ҷадвали бонус</Button>
        <p className="text-xs text-slate-500">Агар донишҷӯ як рӯз ворид нашавад, силсила аз рӯзи 1 оғоз мешавад. Бонуси рӯзи 7-ум аз рӯи қимати ин ҷо дода мешавад.</p>
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold text-royal">Имкониятҳои Pro</h2>
        {[
          ['pro.extra_practice_tests_enabled','Тестҳои иловагии машқ'],
          ['pro.study_calendar_enabled','Тақвими шахсии омӯзиш'],
          ['pro.profile_customization_enabled','Ороиши махсуси профил'],
        ].map(([key,label])=><label key={key} className="flex items-center justify-between rounded-xl bg-mist/60 p-3 text-sm"><span>{label}</span><input type="checkbox" checked={!!val(key,true)} onChange={e=>save(key,e.target.checked,`Pro feature: ${label}`)}/></label>)}
        <p className="text-xs text-slate-500">Функсияҳои Pro аз рӯи обунаи фаъол дастрас мешаванд. Флешкортҳои бемаҳдуд ба Pro илова нашудаанд.</p>
      </Card>
      <Card>
        <h2 className="mb-3 font-semibold text-royal">Дархостҳои хариди нишона бо TJS</h2>
        {!q.data!.requests.length ? <Empty>Дархост ҳоло нест.</Empty> : <div className="space-y-2">{q.data!.requests.map(r=><div key={r.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0"><b className="text-sm text-royal">{r.badge?.icon ?? '🏅'} {r.badge?.name_i18n?.tg ?? r.badge?.name_i18n?.ru ?? r.badge?.code ?? 'Badge'}</b><p className="text-xs text-slate-500">{r.student ?? 'Student'} · {r.request_code} · {Number(r.amount).toFixed(2)} TJS</p><p className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString()}</p></div>
          <div className="flex items-center gap-2">{r.status==='pending'?<><Button size="sm" disabled={busy===r.id} onClick={()=>resolve(r,true)}>Тасдиқ</Button><Button size="sm" variant="danger" disabled={busy===r.id} onClick={()=>resolve(r,false)}>Рад кардан</Button></>:<Badge tone={r.status==='verified'?'green':'red'}>{r.status}</Badge>}</div>
        </div>)}</div>}
      </Card>
    </>}
  </div>;
}
