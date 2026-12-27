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
    <div>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-royal/10 bg-white/85 px-4 py-3 backdrop-blur-xl sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2"><TelegramLink /><LangSwitch />
          {session ? <LinkButton to="/app" size="sm">{t('nav.dashboard')}</LinkButton> : <>
            <LinkButton to="/auth/login" variant="ghost" size="sm">{t('nav.login')}</LinkButton>
            <LinkButton to="/auth/register" size="sm">{t('nav.register')}</LinkButton></>}</nav>
      </header>
      <section className="relative overflow-hidden bg-royal text-white">
        <div className="hanzi pointer-events-none absolute -right-6 -top-10 select-none text-[16rem] font-bold leading-none text-white/5 sm:text-[26rem]">汉语</div>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:py-28">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{t('hero.title')}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">{t('hero.sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/auth/register" variant="red" size="lg">{t('hero.cta')}</LinkButton>
            <LinkButton to="/auth/login" variant="secondary" size="lg">{t('hero.cta2')}</LinkButton></div>
          <div className="mt-12 flex gap-2 text-sm text-white/70">{[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className="rounded-full bg-white/10 px-3 py-1">HSK {n}</span>)}</div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{feats.map((n) =>
          <Card key={n} className="transition hover:-translate-y-0.5"><div className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-mist text-xl">{icons[n - 1]}</div>
            <h3 className="font-semibold text-royal">{t(`home.f${n}`)}</h3><p className="mt-1 text-sm text-slate-600">{t(`home.f${n}d`)}</p></Card>)}</div>
      </section>
      <section className="bg-mist"><div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-5 py-14 text-center">
        <h2 className="text-3xl font-semibold text-royal">{t('home.premium')} <span className="text-cred">·</span> 49 TJS</h2>
        <p className="max-w-xl text-slate-700">{t('home.premiumd')}</p>
        <LinkButton to={session ? '/app/premium' : '/auth/register'} variant="red">{t('common.getpremium')}</LinkButton></div></section>
      <footer className="px-5 py-8 text-center text-sm text-slate-500"><p>{t('home.notice')}</p><div className="mt-2 flex items-center justify-center gap-2"><span>© HanYu Academy 汉语</span><TelegramLink /></div></footer>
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
