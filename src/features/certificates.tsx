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

const NOTICE = 'Xue Hanyu course certificate. This is not an official HSK certificate.';

export function CertificatesPage() {
  const t = useT(); const tr_ = useTr(); const lang = useLang(); const levels = useLevels(); const { me } = useAuth();
  const q = useQuery(['certs'], () => unwrap(sb.from<Row[]>('certificates').select('*').eq('user_id', me!.profile.id).order('issued_at', { ascending: false })));
  return <div><PageHeader title={t('nav.certificates')} sub={NOTICE} />
    {q.loading ? <Loading /> : !q.data?.length ? <Empty>{lang === 'tg' ? 'Ҳоло сертификат надоред. Пас аз супоридани имтиҳони ниҳоии сатҳ сертификат дода мешавад.' : lang === 'ru' ? 'Сертификатов пока нет. Сертификат выдаётся после успешной сдачи итогового экзамена уровня.' : '暂时没有证书。通过该级别的期末考试后将颁发证书。'}</Empty> : <div className="grid gap-3 sm:grid-cols-2">{q.data.map((c) => <Card key={c.id}><div className="flex justify-between"><b className="text-royal">{tr_(levels.data?.find((l) => l.id === c.level_id)?.name_i18n)}</b>{c.revoked_at && <Badge tone="red">revoked</Badge>}</div><p className="text-sm text-slate-600">{new Date(c.issued_at).toLocaleDateString()} · {c.certificate_code}</p><LinkButton className="mt-2" size="sm" to={`/app/certificates/${c.certificate_code}`}>{t('common.open')}</LinkButton></Card>)}</div>}</div>;
}

export function CertificateView() {
  const tr_ = useTr(); const lang = useLang(); const { code = '' } = useParams(); const levels = useLevels();
  const q = useQuery([code], () => unwrap(sb.from<Row>('certificates').select('*').eq('certificate_code', code).maybeSingle()));
  if (q.loading) return <Loading />;
  if (!q.data) return <ErrorBox message="Certificate not found" />;
  const c = q.data; const url = `${location.origin}/verify/${c.certificate_code}`;
  const svg = 'data:image/svg+xml;utf8,' + encodeURIComponent(qrSvg(url, 3));
  const labels = { tg: { save: 'Сабт ҳамчун PDF / Чоп', back: 'Бозгашт', issued: 'Санаи додан', completed: 'курсро хатм карда, имтиҳони ниҳоии сатҳро супоридааст', scan: 'Барои санҷиш скан кунед' }, ru: { save: 'Сохранить как PDF / Печать', back: 'Назад', issued: 'Выдан', completed: 'завершил(а) курс и успешно сдал(а) итоговый экзамен уровня', scan: 'Отсканируйте для проверки' }, zh: { save: '保存为 PDF / 打印', back: '返回', issued: '颁发日期', completed: '已完成课程并通过该级别的期末考试', scan: '扫码验证' } }[lang === 'tg' || lang === 'zh' ? lang : 'ru'];\n  return <div><div className="no-print mb-4 flex gap-2"><Button onClick={() => window.print()}>⬇ {labels.save}</Button><LinkButton variant="secondary" to="/app/certificates">{labels.back}</LinkButton></div>
    <div data-testid="certificate" className="mx-auto max-w-3xl rounded-3xl border-[10px] border-double border-royal bg-white p-8 text-center sm:p-12" style={{ aspectRatio: '1.414' }}>
      <div className="flex justify-center"><Logo /></div>
      <p className="mt-6 text-sm uppercase tracking-[.3em] text-cred">Certificate of completion</p>
      <p className="mt-6 text-slate-600">This certifies that</p><h1 className="my-2 text-4xl font-semibold text-royal">{c.student_name}</h1>
      <p className="text-slate-600">has completed and passed the final exam of</p><h2 className="my-2 text-3xl font-semibold text-royal">{tr_(levels.data?.find((l) => l.id === c.level_id)?.name_i18n)}</h2>
      <div className="mt-8 flex items-end justify-between text-left text-sm"><div><div>{labels.issued}: {new Date(c.issued_at).toLocaleDateString()}</div><div className="font-mono">ID: {c.certificate_code}</div><div className="mt-2 max-w-xs text-xs text-slate-500">{NOTICE}</div></div>
        <div className="text-center"><img src={svg} alt="Verification QR code" className="h-28 w-28" /><div className="text-[10px] text-slate-500">{labels.scan}</div></div></div></div></div>;
}

export function VerifyCertificate() {
  const { code: param } = useParams(); const lang = useLang(); const [code, setCode] = useState(param ?? ''); const [res, setRes] = useState<Row | null | 'none'>(null); const [busy, setBusy] = useState(false); const { session } = useAuth();
  const run = async (c: string) => { setBusy(true); const r = await sb.rpc<Row[]>('verify_certificate', { p_code: c }); setRes(r.data?.[0] ?? 'none'); setBusy(false); };
  useQuery([param], async () => { if (param) await run(param); return true; }, !!param);
  return <div className="grid min-h-screen place-items-center bg-mist px-4"><div className="w-full max-w-md"><div className="mb-5 flex justify-center"><Logo /></div>
    <Card><h1 className="mb-3 text-xl font-semibold text-royal">Verify a certificate</h1>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(code); }}><Input aria-label="Certificate ID" placeholder="HYA-XXXXXXXXXXXX" value={code} onChange={(e) => setCode(e.target.value)} /><Button disabled={busy || !code}>Verify</Button></form>
      {res === 'none' && <div role="status" className="mt-4"><ErrorBox message="No certificate with this ID was found." /></div>}
      {res && res !== 'none' && <div role="status" className={`mt-4 rounded-xl p-4 ${res.valid ? 'bg-emerald-50 text-emerald-800' : 'bg-cred/5 text-cred'}`}><b>{res.valid ? '✅ Valid certificate' : '⚠ This certificate has been revoked'}</b><p className="mt-1 text-sm">HSK level {res.level} · issued {new Date(res.issued_at).toLocaleDateString()}{res.student_name ? ` · ${res.student_name}` : ''}</p></div>}
      <p className="mt-4 text-xs text-slate-500">{NOTICE}</p>{session && <LinkButton className="mt-3" variant="ghost" size="sm" to="/app">Dashboard</LinkButton>}</Card></div></div>;
}
