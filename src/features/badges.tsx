import { useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useAuth } from '../lib/auth';
import { useLang } from '../lib/i18n';
import { Badge, Button, Card, Empty, ErrorBox, Loading, PageHeader } from '../components/ui';
import type { Row } from '../types';

const styleClass: Record<string, string> = {
  classic: 'border-slate-300 bg-slate-50 text-slate-700',
  verified: 'border-sky-300 bg-sky-50 text-sky-700 ring-2 ring-sky-100',
  royal: 'border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-800',
  gradient: 'border-violet-300 bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-800',
  minimal: 'border-slate-200 bg-white text-slate-600',
};

export function BadgeShopPage() {
  const { me } = useAuth(); const lang = useLang();
  const ui = (tg: string, ru: string, zh: string) => lang === 'tg' ? tg : lang === 'ru' ? ru : zh;
  const [busy, setBusy] = useState('');
  const q = useQuery([me?.profile.id, 'badge-shop'], async () => {
    const [badges, owned, balance, requests, settings] = await Promise.all([
      unwrap(sb.from<Row[]>('badges').select('*').eq('shop_enabled', true).order('code')),
      unwrap(sb.from<Row[]>('user_badges').select('badge_id,awarded_at').eq('user_id', me!.profile.id)),
      unwrap(sb.rpc<number>('my_xp_balance')),
      unwrap(sb.from<Row[]>('badge_purchase_requests').select('id,badge_id,request_code,amount,status,created_at').eq('user_id', me!.profile.id).order('created_at', { ascending: false }).limit(30)),
      unwrap(sb.from<Row[]>('app_settings').select('key,value').in('key', ['premium.whatsapp_url','premium.alif_number'])),
    ]);
    return { badges, owned, balance, requests, wa: settings.find(x => x.key === 'premium.whatsapp_url')?.value ?? 'https://wa.me/992757543300', alif: settings.find(x => x.key === 'premium.alif_number')?.value ?? '757543300' };
  });
  async function buyXp(b: Row) {
    setBusy(b.id);
    try { await unwrap(sb.rpc('purchase_badge_with_xp', { p_badge: b.id })); toast(ui('Нишона бо XP харидорӣ шуд.','Значок куплен за XP.','已使用 XP 购买徽章。')); q.reload(); }
    catch (e) { const m = errText(e); toast(m.includes('INSUFFICIENT_XP') ? ui('XP-и кофӣ нест.','Недостаточно XP.','XP 不足。') : m, 'err'); }
    finally { setBusy(''); }
  }
  async function buyTjs(b: Row) {
    setBusy(b.id);
    try {
      const r = await unwrap(sb.rpc<Row>('request_badge_purchase_tjs', { p_badge: b.id }));
      const text = `${ui('Салом! Барои харидани нишонаи','Здравствуйте! Оплачиваю покупку значка','您好！我正在购买徽章')} «${tr(b.name_i18n) || b.code}». ${ui('Рамзи дархост','Код заявки','申请编号')}: ${r.request_code}. ${ui('Маблағ','Сумма','金额')}: ${r.amount} TJS. Alif Mobi: ${q.data?.alif ?? '757543300'}.`;
      window.open(`${q.data?.wa ?? 'https://wa.me/992757543300'}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      toast(ui('Дархости пардохт сохта шуд. Чекро ба WhatsApp фиристед.','Заявка создана. Отправьте чек в WhatsApp.','付款申请已创建，请将收据发送至 WhatsApp。')); q.reload();
    } catch (e) { toast(errText(e), 'err'); }
    finally { setBusy(''); }
  }
  const owned = new Set((q.data?.owned ?? []).map(x => x.badge_id));
  const tr = (v: any) => v?.[lang] ?? v?.tg ?? v?.ru ?? v?.zh ?? '';
  return <div className="space-y-4">
    <PageHeader title={ui('Мағозаи нишонаҳо','Магазин значков','徽章商店')} sub={ui('Нишонаҳои профилро бо XP ё TJS харед.','Покупайте значки профиля за XP или TJS.','使用 XP 或 TJS 购买个人徽章。')} />
    {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <>
      <Card className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-slate-500">{ui('XP-и дастрас','Доступно XP','可用 XP')}</p><p className="text-3xl font-semibold text-royal">{Number(q.data!.balance ?? 0).toLocaleString()} XP</p></div><p className="text-sm text-slate-500">{ui('Харидҳои XP фавран фаъол мешаванд. Хариди TJS баъди тасдиқи админ фаъол мегардад.','Покупки за XP активируются сразу. Покупки за TJS — после подтверждения администратора.','XP 购买后立即生效；TJS 购买需管理员确认。')}</p></Card>
      {!q.data!.badges.length ? <Empty>{ui('Ҳоло админ нишонаеро барои фурӯш нагузоштааст.','Администратор пока не добавил значки для продажи.','管理员暂未上架徽章。')}</Empty> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{q.data!.badges.map(b => <Card key={b.id} className="group relative flex flex-col gap-3 overflow-hidden border border-royal/10 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex items-center gap-3"><span className={`grid h-20 w-20 place-items-center rounded-3xl border-2 text-4xl shadow-lg ring-4 ring-white transition-transform group-hover:scale-105 ${styleClass[b.badge_style] ?? styleClass.classic}`}>{b.icon ?? '🏅'}</span><div className="min-w-0"><h3 className="font-semibold text-royal">{tr(b.name_i18n) || b.code}</h3><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-amber-600">{ui('Нишонаи профил','Значок профиля','个人徽章')}</p><p className="text-xs text-slate-500">{tr(b.description_i18n)}</p></div></div>
        {owned.has(b.id) ? <Badge tone="green">{ui('Харида шудааст','Куплено','已拥有')}</Badge> : <div className="mt-auto flex flex-wrap gap-2">
          {Number(b.price_xp) > 0 && <Button size="sm" disabled={busy === b.id || q.data!.balance < Number(b.price_xp)} onClick={() => buyXp(b)}>{ui('✧ Харидан','✧ Купить','✧ 购买')} · {Number(b.price_xp).toLocaleString()} XP</Button>}
          {Number(b.price_tjs) > 0 && <Button size="sm" variant="secondary" disabled={busy === b.id} onClick={() => buyTjs(b)}>{Number(b.price_tjs).toFixed(2)} TJS</Button>}
        </div>}
      </Card>)}</div>}
      <Card><h2 className="mb-2 font-semibold text-royal">{ui('Дархостҳои пардохт','Запросы на оплату','付款申请')}</h2>{!q.data!.requests.length ? <Empty /> : <div className="space-y-2">{q.data!.requests.map(r => <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-mist/60 p-3 text-sm"><span><b>{r.request_code}</b> · {Number(r.amount).toFixed(2)} TJS</span><Badge tone={r.status === 'verified' ? 'green' : r.status === 'pending' ? 'blue' : 'red'}>{r.status === 'verified' ? ui('Тасдиқ шуд','Подтверждено','已确认') : r.status === 'pending' ? ui('Интизор','Ожидает','待处理') : ui('Рад шуд','Отклонено','已拒绝')}</Badge></div>)}</div>}</Card>
    </>}
  </div>;
}
