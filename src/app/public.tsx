import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, navigate } from '../lib/router';
import { useT } from '../lib/i18n';
import { sb } from '../lib/supabase';
import { config } from '../lib/config';
import { useAuth } from '../lib/auth';
import { Button, Card, ErrorBox, Field, Input, LinkButton, TelegramLink } from '../components/ui';
import { LangSwitch, Logo } from './chrome';

export function Landing() {
  const t = useT(); const { session } = useAuth();
  const feats = [1, 2, 3, 4, 5, 6];
  const icons = ['🧭', '📝', '🤖', '🎬', '🔁', '🎯'];
  return (
    <div className="min-h-screen overflow-hidden bg-[#F6F9FE]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-royal/10 bg-white/90 px-4 py-3 backdrop-blur-2xl sm:px-8 lg:px-12">
        <Logo />
        <nav className="flex items-center gap-2"><TelegramLink /><LangSwitch />
          {session ? <LinkButton to="/app" size="sm">{t('nav.dashboard')}</LinkButton> : <>
            <LinkButton to="/auth/login" variant="ghost" size="sm">{t('nav.login')}</LinkButton>
            <LinkButton to="/auth/register" size="sm">{t('nav.register')}</LinkButton></>}</nav>
      </header>
      <main>
        <section className="relative isolate overflow-hidden">
          <div className="pointer-events-none absolute -right-48 -top-40 h-[38rem] w-[38rem] rounded-full bg-[#DCEBFC] blur-3xl" />
          <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[#FCE8E8] blur-3xl" />
          <div className="relative mx-auto grid max-w-[1380px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-28">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-royal/10 bg-white px-4 py-2 text-xs font-semibold tracking-wide text-royal shadow-sm">
                <span className="h-2 w-2 rounded-full bg-cred" /> HSK 3.0 · HSK 1–6 · SMART LEARNING
              </div>
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.045em] text-[#102E54] sm:text-6xl lg:text-[4.35rem]">{t('hero.title')}</h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">{t('hero.sub')}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <LinkButton to="/auth/register" variant="red" size="lg" className="rounded-2xl shadow-lg shadow-cred/15">{t('hero.cta')} <span aria-hidden="true">→</span></LinkButton>
                <LinkButton to="/auth/login" variant="secondary" size="lg" className="rounded-2xl border border-royal/10 bg-white">{t('hero.cta2')}</LinkButton>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span className="mr-1 font-medium text-slate-600">Your learning path</span>
                {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className="grid h-9 w-9 place-items-center rounded-xl border border-royal/10 bg-white font-semibold text-royal shadow-sm">{n}</span>)}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[560px]">
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-[30px] bg-[#F6DADA] blur-2xl" />
              <div className="relative rounded-[34px] border border-white bg-white p-3 shadow-[0_35px_90px_-45px_rgba(18,59,114,.38)] sm:p-5">
                <div className="flex items-center justify-between px-2 pb-4">
                  <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-slate-400">Сюэ Ханьюй learning space</p><p className="mt-1 text-lg font-semibold text-royal">Today’s progress</p></div>
                  <span className="hanzi grid h-12 w-12 place-items-center rounded-2xl bg-[#FCEEEE] text-2xl text-cred">汉</span>
                </div>
                <div className="rounded-[26px] bg-gradient-to-br from-[#123B72] via-[#174B87] to-[#2869A9] p-6 text-white sm:p-8">
                  <div className="flex items-start justify-between"><div><p className="text-sm text-white/65">Mandarin · HSK 1</p><p className="mt-3 text-4xl font-semibold tracking-tight">你好</p><p className="mt-1 text-sm text-white/75">Nǐ hǎo · Hello</p></div><span className="rounded-full bg-white/12 px-3 py-1 text-xs">Lesson 01</span></div>
                  <div className="mt-8 flex items-center justify-between text-xs text-white/70"><span>Learning progress</span><span>68%</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full w-[68%] rounded-full bg-white" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3 p-2 pt-4">
                  <div className="rounded-2xl bg-[#F2F6FC] p-4"><span className="text-xl">🎧</span><p className="mt-2 text-sm font-semibold text-royal">Listening</p><p className="mt-1 text-xs text-slate-500">Train your ear</p></div>
                  <div className="rounded-2xl bg-[#FFF5F3] p-4"><span className="text-xl">✍️</span><p className="mt-2 text-sm font-semibold text-royal">Writing</p><p className="mt-1 text-xs text-slate-500">Build sentences</p></div>
                </div>
              </div>
              <div className="absolute -bottom-7 -left-7 hidden rounded-2xl border border-white bg-white px-5 py-3 shadow-xl sm:block"><p className="text-xs text-slate-500">Personal learning path</p><p className="mt-1 text-sm font-semibold text-royal">Built around your progress ✦</p></div>
            </div>
          </div>
        </section>
        <section className="relative bg-white px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-[1280px]">
            <div className="mb-9 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-cred">One platform · all skills</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-royal sm:text-4xl">A clearer way to learn Chinese.</h2><p className="mt-3 leading-7 text-slate-500">Build a strong foundation with a structured HSK path and tools that support every step.</p></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{feats.map((n) =>
              <Card key={n} className="group rounded-[26px] border border-royal/5 p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-royal/10">
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#EDF3FB] text-2xl transition group-hover:bg-[#E2ECFA]">{icons[n - 1]}</div>
                <h3 className="text-lg font-semibold text-royal">{t(`home.f${n}`)}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{t(`home.f${n}d`)}</p>
              </Card>)}</div>
          </div>
        </section>
        <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-8 overflow-hidden rounded-[32px] bg-[#102F58] px-7 py-10 text-center text-white shadow-2xl shadow-royal/15 sm:px-12 lg:flex-row lg:text-left">
            <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#F0B7B7]">Keep moving forward</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t('home.premium')} <span className="text-[#F2BABA]">·</span> 49 TJS</h2><p className="mt-3 leading-7 text-white/70">{t('home.premiumd')}</p></div>
            <LinkButton to={session ? '/app/premium' : '/auth/register'} variant="red" size="lg" className="shrink-0 rounded-2xl">{t('common.getpremium')} <span aria-hidden="true">→</span></LinkButton>
          </div>
        </section>
      </main>
      <footer className="border-t border-royal/8 bg-white px-5 py-8 text-center text-sm text-slate-500"><p>{t('home.notice')}</p><div className="mt-3 flex items-center justify-center gap-2"><span>© Сюэ Ханьюй 汉语</span><TelegramLink /></div></footer>
    </div>
  );
}

function AuthFrame({ title, children }: { title: string; children: ReactNode }) {
  return <div className="grid min-h-screen place-items-center bg-mist px-4 py-8"><div className="w-full max-w-md">
    <div className="mb-6 flex justify-center"><Logo /></div>
    <Card className="!p-6"><h1 className="mb-4 text-xl font-semibold text-royal">{title}</h1>{!config.isConfigured && <div className="mb-4"><ErrorBox message="Backend is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README)." /></div>}{children}</Card>
    <div className="mt-4 flex justify-center"><LangSwitch /></div></div></div>;
}

export function Login() {
  const t = useT(); const { session } = useAuth();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (session) navigate('/app', { replace: true }); }, [session]);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await sb.auth.signIn(email.trim(), password);
    setBusy(false);
    if (error) setErr(error.message);
  }
  return <AuthFrame title={t('auth.login')}><form onSubmit={submit} className="space-y-4">
    <Field label={t('auth.email')}><Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    <Field label={t('auth.password')}><Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
    {err && <ErrorBox message={err} />}
    <Button className="w-full" disabled={busy}>{t('auth.login')}</Button></form>
    <div className="mt-4 flex justify-between text-sm"><Link to="/auth/forgot" className="text-royal underline">{t('auth.forgot')}</Link><span>{t('auth.noacc')} <Link to="/auth/register" className="text-royal underline">{t('nav.register')}</Link></span></div></AuthFrame>;
}

export function Register() {
  const t = useT(); const { session } = useAuth();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (session) navigate('/app', { replace: true }); }, [session]);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    if (password.length < 10) { setErr(t('auth.minpass')); return; }
    setBusy(true);
    const { data, error } = await sb.auth.signUp(email.trim(), password, name.trim());
    setBusy(false);
    if (error) setErr(error.message); else if (data?.needsConfirmation) setInfo(t('auth.check'));
  }
  return <AuthFrame title={t('auth.register')}>{info ? <p role="status" className="rounded-xl bg-mist p-4 text-royal">{info}</p> : <form onSubmit={submit} className="space-y-4">
    <Field label={t('auth.name')}><Input required minLength={2} maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
    <Field label={t('auth.email')}><Input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    <Field label={t('auth.password')} hint={t('auth.minpass')}><Input type="password" required minLength={10} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
    {err && <ErrorBox message={err} />}
    <Button className="w-full" disabled={busy}>{t('auth.register')}</Button></form>}
    <p className="mt-4 text-center text-sm">{t('auth.haveacc')} <Link to="/auth/login" className="text-royal underline">{t('nav.login')}</Link></p></AuthFrame>;
}

export function Forgot() {
  const t = useT(); const [email, setEmail] = useState(''); const [done, setDone] = useState(false); const [err, setErr] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    const { error } = await sb.auth.resetPassword(email.trim(), location.origin + '/auth/reset');
    if (error && error.status !== 429) setErr(error.message); else setDone(true);
  }
  return <AuthFrame title={t('auth.forgot')}>{done ? <p role="status" className="rounded-xl bg-mist p-4 text-royal">{t('auth.sent')}</p> : <form onSubmit={submit} className="space-y-4">
    <Field label={t('auth.email')}><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
    {err && <ErrorBox message={err} />}<Button className="w-full">{t('auth.reset')}</Button></form>}
    <p className="mt-4 text-center text-sm"><Link to="/auth/login" className="text-royal underline">{t('nav.login')}</Link></p></AuthFrame>;
}

export function ResetPassword() {
  const t = useT(); const { session, ready } = useAuth(); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [ok, setOk] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    if (pw.length < 10) { setErr(t('auth.minpass')); return; }
    const { error } = await sb.auth.updatePassword(pw);
    if (error) setErr(error.message); else { setOk(true); setTimeout(() => navigate('/app'), 1200); }
  }
  return <AuthFrame title={t('auth.newpass')}>{ready && !session ? <ErrorBox message="This reset link is invalid or expired. Request a new one." /> : ok ? <p role="status" className="rounded-xl bg-mist p-4 text-royal">✓</p> :
    <form onSubmit={submit} className="space-y-4"><Field label={t('auth.newpass')}><Input type="password" required minLength={10} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
      {err && <ErrorBox message={err} />}<Button className="w-full">{t('auth.save')}</Button></form>}</AuthFrame>;
}
