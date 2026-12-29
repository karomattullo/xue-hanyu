import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, navigate } from '../lib/router';
import { useT } from '../lib/i18n';
import { sb } from '../lib/supabase';
import { config } from '../lib/config';
import { useAuth } from '../lib/auth';
import { Button, Card, ErrorBox, Field, Input, LinkButton, TelegramLink } from '../components/ui';
import { LangSwitch, Logo } from './chrome';

export function Landing() {
  const { session } = useAuth();
  // Cumulative vocabulary targets from the HSK 3.0 (2025) exam syllabus.
  const levels = [
    { n: 1, title: 'Начальный', words: '300 слов', desc: 'Первые фразы и диалоги', sample: '你好', tone: 'from-[#eef5ff] to-white' },
    { n: 2, title: 'Базовый', words: '500 слов', desc: 'Повседневное общение', sample: '学习', tone: 'from-[#e7f0ff] to-white' },
    { n: 3, title: 'Средний', words: '1 000 слов', desc: 'Уверенное общение', sample: '朋友', tone: 'from-[#dceaff] to-white' },
    { n: 4, title: 'Уверенный', words: '2 000 слов', desc: 'Работа и учёба', sample: '学习', tone: 'from-[#d7e5ff] to-white' },
    { n: 5, title: 'Продвинутый', words: '3 600 слов', desc: 'Сложные темы и тексты', sample: '发展', tone: 'from-[#cbdcff] to-white' },
    { n: 6, title: 'Высокий', words: '5 400 слов', desc: 'Академический уровень', sample: '文化', tone: 'from-[#c1d6ff] to-white' },
  ];
  const lessons = [
    { tag: 'HSK 1 · 12 мин', title: 'Произношение и тоны', desc: 'Pinyin, тоны и базовые звуки', icon: '声调', kind: 'bg-[#eaf2ff]' },
    { tag: 'HSK 1 · 15 мин', title: 'Базовые диалоги', desc: 'Знакомство, покупки и кафе', icon: '对话', kind: 'bg-[#f4f0e8]' },
    { tag: 'HSK 2 · 18 мин', title: 'Грамматика: 了, 在, 和', desc: 'Конструкции и примеры из жизни', icon: '语法', kind: 'bg-[#eaf3f1]' },
  ];
  return (
    <div className="hy-landing hy-premium-refresh min-h-screen overflow-hidden bg-white text-[#102344]">
      <header className="hy-landing-nav sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#e8eef7] bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-8 lg:px-12">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-[#34445e] md:flex">
          <a href="#home" className="hover:text-[#1769ff]">Главная</a>
          <a href="#lessons" className="hover:text-[#1769ff]">Уроки</a>
          <a href="#levels" className="hover:text-[#1769ff]">Уровни HSK</a>
          <a href="#practice" className="hover:text-[#1769ff]">Практика</a>
          <a href="#about" className="hover:text-[#1769ff]">О платформе</a>
        </nav>
        <div className="flex items-center gap-2"><TelegramLink /><LangSwitch />
          {session ? <LinkButton to="/app" size="sm">Продолжить учёбу <span>→</span></LinkButton> : <>
            <LinkButton to="/auth/login" variant="ghost" size="sm">Войти</LinkButton>
            <LinkButton to="/auth/register" size="sm">Начать</LinkButton>
          </>}
        </div>
      </header>

      <main id="home">
        <section className="hy-hero relative isolate overflow-hidden">
          <div className="pointer-events-none absolute -right-36 -top-24 h-[36rem] w-[36rem] rounded-full bg-[#e7f0ff] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-48 left-[28%] h-[28rem] w-[42rem] rounded-full bg-[#f0f5ff] blur-3xl" />
          <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[.95fr_1.05fr] lg:px-12 lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce6f5] bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#526987] shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#1769ff]" /> Китайский язык · Онлайн
              </div>
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] text-[#102344] sm:text-6xl lg:text-[4.2rem]">Китайский язык — уверенно, <span className="text-[#1769ff]">шаг за шагом</span></h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-[#667891] sm:text-lg">Структурированные уроки, понятная практика и подготовка к HSK — от первых слов до уверенного общения.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton to={session ? "/app" : "/auth/register"} size="lg" className="rounded-xl px-7 shadow-lg shadow-[#1769ff]/20">Начать учиться <span>→</span></LinkButton>
                <LinkButton to="/auth/login" variant="secondary" size="lg" className="rounded-xl border border-[#dce5f2] bg-white text-[#203b61]">▷ Смотреть демо-урок</LinkButton>
              </div>
              <div className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-[#dce5f2]">
                <div className="pr-4"><p className="text-2xl font-bold tracking-tight text-[#102344]">HSK 1–6</p><p className="mt-1 text-xs leading-5 text-[#71819a]">Полная программа</p></div>
                <div className="px-4"><p className="text-2xl font-bold tracking-tight text-[#102344]">Pinyin</p><p className="mt-1 text-xs leading-5 text-[#71819a]">Произношение и тоны</p></div>
                <div className="pl-4"><p className="text-2xl font-bold tracking-tight text-[#102344]">24/7</p><p className="mt-1 text-xs leading-5 text-[#71819a]">Учитесь в своём темпе</p></div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[620px]">
              <div className="absolute -inset-8 rounded-[44px] bg-gradient-to-br from-[#dceaff] via-[#f8fbff] to-[#eaf1ff] blur-2xl" />
              <div className="hy-hero-board relative rounded-[30px] border border-white/90 bg-white/90 p-4 shadow-[0_30px_90px_-42px_rgba(16,48,92,.32)] sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8b9bb1]">HanYu Academy · 学习</p><h2 className="mt-1 text-lg font-semibold text-[#102344]">Ваш прогресс</h2></div><span className="rounded-full bg-[#eef5ff] px-3 py-1.5 text-xs font-semibold text-[#1769ff]">HSK 1–6</span></div>
                <div className="grid gap-4 sm:grid-cols-[.85fr_1.15fr]">
                  <div className="flex flex-col items-center justify-center rounded-[24px] bg-[#f3f7fd] p-5 text-center">
                    <div className="hy-progress-ring"><div><strong>68%</strong><span>общий прогресс</span></div></div>
                    <p className="mt-4 text-sm font-semibold text-[#203b61]">Продолжайте обучение</p><p className="mt-1 text-xs text-[#8190a6]">Каждый урок приближает к цели</p>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-[20px] border border-[#e8eef7] bg-white p-4">
                      <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf4ff] text-xl text-[#1769ff]">书</span><div><p className="text-xs text-[#8b9bb1]">Текущий уровень</p><p className="text-sm font-semibold text-[#203b61]">HSK 1 — Начальный</p></div></div>
                      <div className="mt-4 flex justify-between text-xs text-[#71819a]"><span>Пройдено уроков</span><b className="text-[#203b61]">8 из 24</b></div><div className="mt-2 h-2 rounded-full bg-[#e8eef7]"><div className="h-2 w-1/3 rounded-full bg-[#1769ff]" /></div>
                    </div>
                    <div className="rounded-[20px] bg-gradient-to-br from-[#102344] to-[#1769ff] p-4 text-white">
                      <div className="flex items-center justify-between"><span className="text-xs text-white/65">Урок дня</span><span className="text-xs text-white/65">12 мин</span></div>
                      <p className="hanzi mt-2 text-3xl">你好</p><p className="mt-1 text-sm font-semibold">Приветствие и знакомство</p><p className="mt-1 text-xs text-white/70">Nǐ hǎo · Здравствуйте</p>
                      <div className="mt-4 flex items-center justify-between"><span className="text-[11px] text-white/65">HSK 1 · Урок 4</span><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#1769ff]">▶</span></div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {['🎧 Listening','✍️ Writing','汉 Characters'].map(x=><div key={x} className="rounded-xl border border-[#e8eef7] bg-white px-2 py-3 text-center text-[11px] font-semibold text-[#536985]">{x}</div>)}
                </div>
              </div>
              <div className="absolute -right-3 top-10 hidden rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:block"><p className="text-[10px] text-[#8796ab]">Изучайте каждый день</p><p className="mt-1 text-sm font-semibold text-[#1769ff]">学中文 · Открывайте мир</p></div>
            </div>
          </div>
        </section>

        <section id="levels" className="bg-white px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="mx-auto max-w-[1280px]">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#1769ff]">Ваш путь обучения</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#102344]">Уровни HSK</h2><p className="mt-2 text-sm text-[#71819a]">От новичка до продвинутого — шаг за шагом. Количество слов указано суммарно: каждый следующий уровень включает предыдущие.</p></div><span className="text-sm font-semibold text-[#1769ff]">Стандарт HSK 3.0 →</span></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">{levels.map((l)=><div key={l.n} className={`relative overflow-hidden rounded-[20px] border border-[#e3ebf6] bg-gradient-to-br ${l.tone} p-4 shadow-[0_12px_30px_-26px_rgba(16,48,92,.4)] transition hover:-translate-y-1 hover:shadow-lg`}><span className="absolute -right-1 top-1 hanzi text-6xl text-[#1769ff]/[.08]">{l.sample}</span><p className="relative text-2xl font-bold text-[#173b70]">HSK {l.n}</p><p className="relative mt-1 text-xs font-semibold text-[#536985]">{l.title}</p><p className="relative mt-5 text-lg font-bold text-[#203b61]">{l.words}</p><p className="relative mt-1 min-h-8 text-[11px] leading-4 text-[#71819a]">{l.desc}</p><Link to={session ? "/app/placement" : "/auth/register"} className="relative mt-4 inline-flex text-xs font-bold text-[#1769ff]">{l.n===1?'Начать':'Подробнее'} →</Link></div>)}</div>
          </div>
        </section>

        <section id="lessons" className="bg-[#f5f8fd] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="mx-auto grid max-w-[1280px] gap-8 lg:grid-cols-[1fr_330px]">
            <div><div className="mb-7 flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#1769ff]">Учитесь на практике</p><h2 className="mt-2 text-3xl font-semibold text-[#102344]">Рекомендуемые уроки</h2></div><Link to={session?"/app/courses":"/auth/register"} className="text-sm font-semibold text-[#1769ff]">Все уроки →</Link></div>
              <div className="grid gap-4 md:grid-cols-3">{lessons.map((l)=><article key={l.title} className="overflow-hidden rounded-[22px] border border-[#e5ebf4] bg-white shadow-[0_12px_32px_-28px_rgba(16,48,92,.38)]"><div className={`relative grid h-36 place-items-center ${l.kind}`}><span className="hanzi text-6xl font-semibold text-[#1a4c8d]/30">{l.icon}</span><span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#536985]">{l.tag}</span></div><div className="p-4"><h3 className="font-semibold text-[#203b61]">{l.title}</h3><p className="mt-1 text-xs leading-5 text-[#8190a6]">{l.desc}</p><Link to={session?"/app/courses":"/auth/register"} className="mt-4 inline-flex text-xs font-bold text-[#1769ff]">Открыть урок →</Link></div></article>)}</div>
            </div>
            <aside id="practice" className="rounded-[24px] bg-gradient-to-br from-[#102344] to-[#174f9c] p-6 text-white shadow-xl shadow-[#102344]/15"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-white/55">HanYu Academy</p><h3 className="mt-2 text-xl font-semibold">Ваш план обучения</h3><p className="mt-2 text-sm leading-6 text-white/65">Регулярная практика помогает закрепить новые слова и грамматику.</p><div className="mt-6 space-y-4 text-sm"><div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/15">✓</span>Повторить новые слова</div><div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/15">2</span>Пройти урок по грамматике</div><div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/15">3</span>Выполнить Daily Challenge</div></div><LinkButton to={session?"/app":"/auth/register"} variant="secondary" size="lg" className="mt-7 w-full rounded-xl bg-white text-[#102344]">Продолжить обучение →</LinkButton></aside>
          </div>
        </section>

        <section id="about" className="px-5 py-14 sm:px-8 lg:px-12 lg:py-16"><div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-8 rounded-[28px] bg-gradient-to-r from-[#edf4ff] via-white to-[#e6efff] p-8 sm:p-12 md:flex-row"><div className="max-w-xl"><p className="text-[11px] font-bold uppercase tracking-[.18em] text-[#1769ff]">HanYu Academy · 汉语</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#102344]">Учите китайский. Открывайте мир.</h2><p className="mt-3 text-sm leading-6 text-[#71819a]">Понятная программа, последовательные уроки и инструменты для самостоятельного обучения.</p></div><div className="rounded-[22px] bg-[#102344] p-6 text-white shadow-xl"><span className="rounded-full bg-[#1769ff] px-3 py-1 text-xs font-semibold">Pro</span><p className="mt-4 text-4xl font-bold">50 <span className="text-lg">TJS</span></p><p className="mt-1 text-xs text-white/65">за 30 дней</p><LinkButton to={session?"/app/premium":"/auth/register"} size="lg" className="mt-5 w-full rounded-xl">Подробнее о Pro →</LinkButton></div></div></section>
      </main>
      <footer className="border-t border-[#e8eef7] bg-white px-5 py-8 text-center text-sm text-[#8190a6]"><div className="mb-3 flex items-center justify-center gap-2"><Logo compact/></div><p>Учите китайский. Открывайте мир.</p><div className="mt-3 flex items-center justify-center gap-3"><span>© HanYu Academy · 汉语</span><TelegramLink /></div></footer>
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
    try {
      const { error } = await sb.auth.signIn(email.trim(), password);
      if (error) setErr(error.message);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Не удалось связаться с сервером. Проверьте подключение и попробуйте снова.');
    } finally {
      setBusy(false);
    }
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
    try {
      const { data, error } = await sb.auth.signUp(email.trim(), password, name.trim());
      if (error) setErr(error.message);
      else if (data?.needsConfirmation) setInfo(t('auth.check'));
      else if (data) setInfo(t('auth.check'));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Не удалось связаться с сервером. Проверьте подключение и попробуйте снова.');
    } finally {
      setBusy(false);
    }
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
