import { useEffect, useRef, useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { errText, toast, useQuery } from '../lib/query';
import { useT } from '../lib/i18n';
import { useAuth, useCapabilities } from '../lib/auth';
import { Button, Card, Empty, Loading, NotConfigured, PageHeader, ProgressBar, Select, TextArea, cn } from '../components/ui';
import type { Row } from '../types';

type ResponseLanguage = 'zh' | 'tg' | 'ru';
interface Msg { role: 'user' | 'assistant'; content: string }

export function AITeacher() {
  const t = useT(); const { me, isPremium } = useAuth(); const caps = useCapabilities();
  const [conv, setConv] = useState<string | null>(null); const [msgs, setMsgs] = useState<Msg[]>([]); const [text, setText] = useState(''); const [busy, setBusy] = useState(false);
  const [responseLanguage, setResponseLanguage] = useState<ResponseLanguage>(me?.settings.ai_response_language ?? 'tg');
  const end = useRef<HTMLDivElement>(null);
  const convs = useQuery(['convs', me?.profile.id], () => unwrap(sb.from<Row[]>('ai_conversations').select('*').order('updated_at', { ascending: false }).limit(30)));
  const limits = useQuery(['limits'], async () => {
    const rows = await unwrap(sb.from<Row[]>('app_settings').select('key,value').in('key', ['ai.limit.free', 'ai.limit.premium']));
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dushanbe' }); // app timezone (T-08)
    const used = await unwrap(sb.from<Row>('ai_usage').select('messages_used').eq('usage_date', day).maybeSingle());
    return { free: Number(rows.find((r) => r.key === 'ai.limit.free')?.value ?? 5), premium: Number(rows.find((r) => r.key === 'ai.limit.premium')?.value ?? 50), used: used?.messages_used ?? 0 };
  });
  const limit = isPremium ? limits.data?.premium : limits.data?.free;
  useEffect(() => { if (me?.settings.ai_response_language) setResponseLanguage(me.settings.ai_response_language); }, [me?.settings.ai_response_language]);
  async function saveResponseLanguage(next: ResponseLanguage) {
    const previous = responseLanguage;
    setResponseLanguage(next);
    const { error } = await sb.from('user_settings').upsert({ user_id: me!.profile.id, ai_response_language: next }, { onConflict: 'user_id' });
    if (error) { setResponseLanguage(previous); toast(error.message, 'err'); }
  }
  async function open(id: string) {
    setConv(id); setMsgs(await unwrap(sb.from<Row[]>('ai_messages').select('role,content').eq('conversation_id', id).order('id')) as Msg[]);
  }
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);
  async function send() {
    const m = text.trim(); if (!m || busy) return;
    setBusy(true); setText(''); setMsgs((x) => [...x, { role: 'user', content: m }]);
    const { data, error } = await sb.functions.invoke<{ conversation_id: string; reply: string; used: number }>('ai', { task: 'chat', message: m, conversation_id: conv ?? undefined, response_language: responseLanguage });
    if (error) { toast(errText(new Error(error.code ?? error.message)), 'err'); setMsgs((x) => x.slice(0, -1)); setText(m); }
    else { setConv(data!.conversation_id); setMsgs((x) => [...x, { role: 'assistant', content: data!.reply }]); limits.reload(); convs.reload(); }
    setBusy(false);
  }
  return <div><PageHeader title={t('nav.ai')} sub="Answers use approved HanYu Academy materials first. AI can make mistakes; it is not an official HSK source." />
    {!caps.ai && <div className="mb-4"><NotConfigured what="AI provider (set AI_CHAT_PROVIDER, CF_ACCOUNT_ID, CF_API_TOKEN and AI_CHAT_MODEL as Supabase Edge Function secrets)" /></div>}
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-royal/10 bg-white px-4 py-3">
      <label htmlFor="ai-response-language" className="text-sm font-medium text-ink">AI response language</label>
      <Select id="ai-response-language" aria-label="AI response language" value={responseLanguage} disabled={busy} onChange={(e) => saveResponseLanguage(e.target.value as ResponseLanguage)} className="max-w-48">
        <option value="zh">中文 — Chinese</option>
        <option value="tg">Тоҷикӣ — Tajik</option>
        <option value="ru">Русский — Russian</option>
      </Select>
      <span className="text-xs text-slate-500">Chinese learning content stays in Chinese.</span>
    </div>
    <div className="grid gap-4 lg:grid-cols-4">
      <Card className="lg:col-span-1"><div className="mb-3"><div className="mb-1 flex justify-between text-xs text-slate-500"><span>Today</span><span>{limits.data?.used ?? 0} / {limit ?? '…'}</span></div><ProgressBar value={limit ? ((limits.data?.used ?? 0) * 100) / limit : 0} /></div>
        <Button size="sm" variant="secondary" className="mb-2 w-full" onClick={() => { setConv(null); setMsgs([]); }}>+ New chat</Button>
        <div className="max-h-64 space-y-1 overflow-y-auto">{convs.loading ? <Loading /> : convs.data?.map((c) => <button key={c.id} onClick={() => open(c.id)} className={cn('block w-full truncate rounded-lg px-2 py-1.5 text-left text-sm hover:bg-mist', conv === c.id && 'bg-mist')}>{c.title}</button>)}</div></Card>
      <Card className="flex min-h-[26rem] flex-col lg:col-span-3"><div className="flex-1 space-y-3 overflow-y-auto" aria-live="polite">
        {!msgs.length ? <Empty>Ask about grammar, vocabulary or an exercise. Example: “What is the difference between 了 and 过?”</Empty> : msgs.map((m, i) => <div key={i} className={cn('max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[15px]', m.role === 'user' ? 'ml-auto bg-royal text-white' : 'bg-mist text-ink')}>{m.content}</div>)}
        {busy && <div className="text-sm text-slate-500">…</div>}<div ref={end} /></div>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}><TextArea aria-label="Message" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} className="!min-h-12" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} /><Button disabled={busy || !caps.ai}>{t('common.submit')}</Button></form></Card></div></div>;
}
