import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { useT, useTr, useLang } from '../lib/i18n';
import { useAuth } from '../lib/auth';
import { useParams } from '../lib/router';
import { qrSvg } from '../lib/qr';
import { Badge, Button, Card, Empty, ErrorBox, Input, Loading, LinkButton, PageHeader } from '../components/ui';
import { useLevels } from './learn';
import { useState } from 'react';
import { Logo } from '../app/chrome';
import type { Row } from '../types';

const notice = (lang: string) => lang === 'tg' ? 'Сертификати курси Xue Hanyu. Ин сертификати расмии HSK нест.' : lang === 'zh' ? 'Xue Hanyu 课程结业证书。本证书不是官方 HSK 证书。' : 'Сертификат курса Xue Hanyu. Это не официальный сертификат HSK.';

export function CertificatesPage() {
  const t = useT(); const tr_ = useTr(); const lang = useLang(); const levels = useLevels(); const { me } = useAuth();
  const q = useQuery(['certs'], () => unwrap(sb.from<Row[]>('certificates').select('*').eq('user_id', me!.profile.id).order('issued_at', { ascending: false })));
  return <div><PageHeader title={t('nav.certificates')} sub={notice(lang)} />
    {q.loading ? <Loading /> : !q.data?.length ? <Empty>{lang === 'tg' ? 'Ҳоло сертификат надоред. Пас аз супоридани имтиҳони ниҳоии сатҳ сертификат дода мешавад.' : lang === 'ru' ? 'Сертификатов пока нет. Сертификат выдаётся после успешной сдачи итогового экзамена уровня.' : '暂时没有证书。通过该级别的期末考试后将颁发证书。'}</Empty> : <div className="grid gap-3 sm:grid-cols-2">{q.data.map((c) => <Card key={c.id}><div className="flex justify-between"><b className="text-royal">{tr_(levels.data?.find((l) => l.id === c.level_id)?.name_i18n)}</b>{c.revoked_at && <Badge tone="red">{lang === 'tg' ? 'Бекоршуда' : lang === 'zh' ? '已撤销' : 'Аннулирован'}</Badge>}</div><p className="text-sm text-slate-600">{new Date(c.issued_at).toLocaleDateString()} · {c.certificate_code}</p><LinkButton className="mt-2" size="sm" to={`/app/certificates/${c.certificate_code}`}>{t('common.open')}</LinkButton></Card>)}</div>}</div>;
}

export function CertificateView() {
  const tr_ = useTr(); const lang = useLang(); const { code = '' } = useParams(); const levels = useLevels();
  const q = useQuery([code], () => unwrap(sb.from<Row>('certificates').select('*').eq('certificate_code', code).maybeSingle()));
  if (q.loading) return <Loading />;
  if (!q.data) return <ErrorBox message={lang === 'tg' ? 'Сертификат ёфт нашуд.' : lang === 'zh' ? '未找到证书。' : 'Сертификат не найден.'} />;
  const c = q.data; const url = `${location.origin}/verify/${c.certificate_code}`;
  const svg = 'data:image/svg+xml;utf8,' + encodeURIComponent(qrSvg(url, 3));
  const labels = { tg: { save: 'Сабт ҳамчун PDF / Чоп', back: 'Бозгашт', issued: 'Санаи додан', completed: 'курсро хатм карда, имтиҳони ниҳоии сатҳро супоридааст', title: 'Сертификати хатм', certifies: 'Бо ин тасдиқ мешавад, ки', passed: 'курсро хатм карда, имтиҳони ниҳоии сатҳро супоридааст', scan: 'Барои санҷиш скан кунед' }, ru: { save: 'Сохранить как PDF / Печать', back: 'Назад', issued: 'Выдан', completed: 'завершил(а) курс и успешно сдал(а) итоговый экзамен уровня', title: 'Сертификат об окончании', certifies: 'Настоящим подтверждается, что', passed: 'завершил(а) курс и успешно сдал(а) итоговый экзамен уровня', scan: 'Отсканируйте для проверки' }, zh: { save: '保存为 PDF / 打印', back: '返回', issued: '颁发日期', completed: '已完成课程并通过该级别的期末考试', title: '结业证书', certifies: '兹证明', passed: '已完成课程并通过该级别的期末考试', scan: '扫码验证' } }[lang === 'tg' || lang === 'zh' ? lang : 'ru'];
  return <div><div className="no-print mb-4 flex gap-2"><Button onClick={() => window.print()}>⬇ {labels.save}</Button><LinkButton variant="secondary" to="/app/certificates">{labels.back}</LinkButton></div>
    <div data-testid="certificate" className="mx-auto max-w-3xl rounded-3xl border-[10px] border-double border-royal bg-white p-8 text-center sm:p-12" style={{ aspectRatio: '1.414' }}>
      <div className="flex justify-center"><Logo /></div>
      <p className="mt-6 text-sm uppercase tracking-[.3em] text-cred">{labels.title}</p>
      <p className="mt-6 text-slate-600">{labels.certifies}</p><h1 className="my-2 text-4xl font-semibold text-royal">{c.student_name}</h1>
      <p className="text-slate-600">{labels.passed}</p><h2 className="my-2 text-3xl font-semibold text-royal">{tr_(levels.data?.find((l) => l.id === c.level_id)?.name_i18n)}</h2>
      <div className="mt-8 flex items-end justify-between text-left text-sm"><div><div>{labels.issued}: {new Date(c.issued_at).toLocaleDateString()}</div><div className="font-mono">ID: {c.certificate_code}</div><div className="mt-2 max-w-xs text-xs text-slate-500">{notice(lang)}</div></div>
        <div className="text-center"><img src={svg} alt="Verification QR code" className="h-28 w-28" /><div className="text-[10px] text-slate-500">{labels.scan}</div></div></div></div></div>;
}

export function VerifyCertificate() {
  const { code: param } = useParams(); const lang = useLang(); const [code, setCode] = useState(param ?? ''); const [res, setRes] = useState<Row | null | 'none'>(null); const [busy, setBusy] = useState(false); const { session } = useAuth();
  const run = async (c: string) => { setBusy(true); const r = await sb.rpc<Row[]>('verify_certificate', { p_code: c }); setRes(r.data?.[0] ?? 'none'); setBusy(false); };
  useQuery([param], async () => { if (param) await run(param); return true; }, !!param);
  return <div className="grid min-h-screen place-items-center bg-mist px-4"><div className="w-full max-w-md"><div className="mb-5 flex justify-center"><Logo /></div>
    <Card><h1 className="mb-3 text-xl font-semibold text-royal">{lang === 'tg' ? 'Санҷиши сертификат' : lang === 'zh' ? '验证证书' : 'Проверка сертификата'}</h1>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(code); }}><Input aria-label={lang === 'tg' ? 'Рақами сертификат' : lang === 'zh' ? '证书编号' : 'Номер сертификата'} placeholder="HYA-XXXXXXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} /><Button disabled={busy || !code}>{lang === 'tg' ? 'Санҷидан' : lang === 'zh' ? '验证' : 'Проверить'}</Button></form>
      {res === 'none' && <div role="status" className="mt-4"><ErrorBox message={lang === 'tg' ? 'Бо ин рақам сертификат ёфт нашуд.' : lang === 'zh' ? '未找到此编号的证书。' : 'Сертификат с таким номером не найден.'} /></div>}
      {res && res !== 'none' && <div role="status" className={`mt-4 rounded-xl p-4 ${res.valid ? 'bg-emerald-50 text-emerald-800' : 'bg-cred/5 text-cred'}`}><b>{res.valid ? (lang === 'tg' ? 'Сертификати ҳақиқӣ' : lang === 'zh' ? '证书有效' : 'Сертификат действителен') : (lang === 'tg' ? 'Сертификат бекор шудааст' : lang === 'zh' ? '证书已撤销' : 'Сертификат аннулирован')}</b><p className="mt-1 text-sm">{lang === 'tg' ? 'Сатҳи HSK' : lang === 'zh' ? 'HSK 级别' : 'Уровень HSK'} {res.level} · {lang === 'tg' ? 'санаи додан' : lang === 'zh' ? '颁发日期' : 'выдан'} {new Date(res.issued_at).toLocaleDateString()}{res.student_name ? ` · ${res.student_name}` : ''}</p></div>}
      <p className="mt-4 text-xs text-slate-500">{notice(lang)}</p>{session && <LinkButton className="mt-3" variant="ghost" size="sm" to="/app">{lang === 'tg' ? 'Панели хонанда' : lang === 'zh' ? '学习面板' : 'Панель ученика'}</LinkButton>}</Card></div></div>;
}
