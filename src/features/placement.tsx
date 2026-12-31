import { useEffect, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, useQuery, toast } from '../lib/query';
import { useT } from '../lib/i18n';
import { navigate } from '../lib/router';
import { Button, Card, ErrorBox, Loading, PageHeader } from '../components/ui';
import { useAuth } from '../lib/auth';

const REQUIRED_PER_LEVEL = 10;
const SKILLS = ['listening', 'reading', 'writing', 'vocab_grammar'] as const;
const LABELS: Record<string, string> = {
  listening: 'Шунидан (听力)', reading: 'Хондан (阅读)',
  writing: 'Навиштан (写作)', vocab_grammar: 'Луғат ва грамматика (词汇与语法)',
};

export function PlacementRedirect() {
  const t = useT(); const { me } = useAuth(); const [busy, setBusy] = useState(false);
  const q = useQuery(['placement-readiness'], async () => {
    const [rows, levels] = await Promise.all([
      unwrap(sb.from<{ skill: string; level_id: string | null }[]>('questions').select('skill,level_id').eq('pool', 'placement').eq('status', 'published')),
      unwrap(sb.from<{ id: string; level: number }[]>('hsk_levels').select('id,level').order('level')),
    ]);
    return levels.map((level) => ({ level: level.level, skills: SKILLS.map((skill) => ({ skill, count: rows.filter((x) => x.skill === skill && x.level_id === level.id).length })) }));
  });
  const ready = !!q.data && q.data.length === 6 && q.data.every((level) => level.skills.every((x) => x.count >= REQUIRED_PER_LEVEL));
  const alreadyPlaced = useQuery(['placement-completed', me?.profile.id], () => unwrap(sb.from<{ placement_attempt_id: string | null }>('learning_profiles').select('placement_attempt_id').maybeSingle()));
  const activeAttempt = useQuery(['placement-active', me?.profile.id], () => unwrap(sb.from<{ id: string }[]>('exam_attempts').select('id')
    .eq('user_id', me!.profile.id).eq('exam_type', 'placement').in('status', ['in_progress', 'grading'])
    .order('started_at', { ascending: false }).limit(1)), !!me?.profile.id);
  useEffect(() => {
    if (alreadyPlaced.data?.placement_attempt_id) navigate('/app/path', { replace: true });
    else if (activeAttempt.data?.[0]?.id) navigate('/app/exams/' + activeAttempt.data[0].id, { replace: true });
  }, [alreadyPlaced.data?.placement_attempt_id, activeAttempt.data?.[0]?.id]);
  async function start() {
    if (!me || !ready || alreadyPlaced.data?.placement_attempt_id) return;
    if (activeAttempt.data?.[0]?.id) { navigate('/app/exams/' + activeAttempt.data[0].id); return; }
    setBusy(true);
    try {
      const id = await unwrap(sb.rpc<string>('start_exam_attempt', { p_type: 'placement', p_level: null }));
      navigate('/app/exams/' + id);
    } catch (e) {
      const message = errText(e);
      if (message === 'You already have an exam in progress.' || message.includes('ATTEMPT_ACTIVE')) {
        try {
          const existing = await unwrap(sb.from<{ id: string }[]>('exam_attempts').select('id')
            .eq('user_id', me.profile.id).eq('exam_type', 'placement').in('status', ['in_progress', 'grading'])
            .order('started_at', { ascending: false }).limit(1));
          if (existing[0]?.id) { navigate('/app/exams/' + existing[0].id); return; }
        } catch (lookupError) { toast(errText(lookupError), 'err'); }
      } else toast(message, 'err');
    } finally { setBusy(false); }
  }
  if (alreadyPlaced.loading || activeAttempt.loading) return <Loading />;
  if (activeAttempt.data?.[0]?.id) return <Loading />;
  if (alreadyPlaced.data?.placement_attempt_id) return <Loading />;
  return <div className="mx-auto max-w-3xl">
    <PageHeader title="Санҷиши муайян кардани сатҳи HSK" sub="Placement Test · 汉语水平分级测试" />
    <Card className="mb-4 space-y-3">
      <div className="hanzi text-4xl text-royal">你好！</div>
      <h2 className="text-lg font-semibold text-royal">Сатҳи забони чиниатро муайян кун</h2>
      <p className="text-sm leading-6 text-slate-600">Санҷиш аз HSK 1 оғоз шуда, марҳила ба марҳила то HSK 6 мегузарад. Ҳар сатҳ 40 савол дорад: 10 савол аз шунидан, 10 аз хондан, 10 аз навиштан ва 10 аз луғат ва грамматика. Барои гузаштан аз ҳар марҳила бояд ҳадди ақал 60% хол гиред. Агар нагузаред, санҷиш қатъ мешавад ва сатҳи охирини гузаштаи шумо нишон дода мешавад.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {['Луғат ва грамматика', 'Шунидан', 'Хондан', 'Навиштан'].map((x) => <div key={x} className="rounded-xl bg-mist/70 p-3 text-sm font-medium text-royal">✓ {x}</div>)}
      </div>
      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-sm text-slate-700">
        <b>Pinyin фаъол аст.</b> Дар саволҳо иероглифҳо бо Pinyin нишон дода мешаванд. Барои ҷавоб додан тарҷумаи тоҷикӣ низ истифода мешавад, агар он дар савол илова шуда бошад.
      </div>
      <p className="text-xs text-slate-500">Ин санҷиши дохилии HanYu Academy аст, на имтиҳони расмии HSK. Натиҷа сатҳи ибтидоии омӯзишро муайян мекунад.</p>
    </Card>
    <Card className="space-y-3">
      <h3 className="font-semibold text-royal">Омодагии саволҳо</h3>
      {q.loading ? <Loading /> : q.error ? <ErrorBox message={q.error} /> : <>
        {q.data?.map((level) => <div key={level.level} className="rounded-xl border border-royal/10 p-3">
          <h4 className="mb-2 font-semibold text-royal">HSK {level.level}</h4>
          {level.skills.map((x) => <div key={x.skill} className="flex items-center justify-between gap-3 border-b border-royal/5 py-1.5 text-sm">
            <span>{LABELS[x.skill]}</span><b className={x.count >= REQUIRED_PER_LEVEL ? 'text-emerald-700' : 'text-cred'}>{x.count}/{REQUIRED_PER_LEVEL}</b>
          </div>)}
        </div>)}
        {!ready && <p className="text-sm text-cred">Барои оғоз бояд дар ҳар яке аз 6 сатҳ, дар ҳар 4 бахш 10 саволи гуногуни нашршуда бошад (ҳамагӣ 240 савол).</p>}
        <Button size="lg" className="w-full" onClick={start} disabled={!ready || busy || !!alreadyPlaced.data?.placement_attempt_id || !!activeAttempt.data?.[0]?.id}>{busy ? 'Оғоз шуда истодааст…' : 'Оғози Placement Test'}</Button>
      </>}
    </Card>
    <p className="mt-3 text-center text-xs text-slate-500">{t('exam.internal')} · Тест аз HSK 1 то HSK 6 марҳила ба марҳила мегузарад. Барои гузаштани ҳар марҳила ҳадди ақал 60% лозим аст.</p>
  </div>;
}
