import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, navigate } from '../lib/router';
import { useT } from '../lib/i18n';
import { sb } from '../lib/supabase';
import { config } from '../lib/config';
import { useAuth } from '../lib/auth';
import { Button, Card, ErrorBox, Field, Input, LinkButton, TelegramLink } from '../components/ui';
import { LangSwitch, Logo } from './chrome';

type PublicBanner = { enabled?: boolean; image_url?: string; title?: string; subtitle?: string; button_label?: string; button_url?: string; eyebrow?: string };
export function Landing() {
  const { session } = useAuth();
  const [banner,setBanner] = useState<PublicBanner | null>(null);
  useEffect(() => { let live=true; sb.from('app_settings').select('value').eq('key','site.banner').maybeSingle().then(({data})=>{if(live&&data?.value) setBanner(data.value as PublicBanner);}); return ()=>{live=false}; }, []);
  const levels = [
    { n: 1, words: '300', title: 'Начальный', desc: 'Первые слова и фразы' },
    { n: 2, words: '500', title: 'Базовый', desc: 'Общение каждый день' },
    { n: 3, words: '1 000', title: 'Средний', desc: 'Уверенная речь' },
    { n: 4, words: '2 000', title: 'Выше среднего', desc: 'Учёба и работа' },
    { n: 5, words: '3 600', title: 'Продвинутый', desc: 'Сложные темы' },
    { n: 6, words: '5 400', title: 'Высокий', desc: 'Академический уровень' },
  ];
  const lessons = [
    { tag: 'HSK 1 · 12 мин', title: 'Произношение и тоны', desc: 'Освойте Pinyin и четыре тона китайского языка', hanzi: '声调', number: '01' },
    { tag: 'HSK 1 · 15 мин', title: 'Первые диалоги', desc: 'Знакомство, приветствия и простые вопросы', hanzi: '你好', number: '02' },
    { tag: 'HSK 2 · 18 мин', title: 'Грамматика в контексте', desc: 'Понятные конструкции и примеры из жизни', hanzi: '语法', number: '03' },
  ];
  return (
    <div className="hy-landing hy-premium-refresh hy-home-v4 min-h-screen overflow-hidden">
      <header className="hy-home-nav sticky top-0 z-40">
        <div className="hy-home-nav-inner">
          <Logo />
          <nav className="hy-home-links" aria-label="Навигация">
            <a href="#method">Метод обучения</a><a href="#levels">Уровни HSK</a><a href="#lessons">Уроки</a>
          </nav>
          <div className="hy-home-actions"><LangSwitch />
            {session ? <LinkButton to="/app" size="sm">Продолжить <span>→</span></LinkButton> : <>
              <LinkButton to="/auth/login" variant="ghost" size="sm">Войти</LinkButton>
              <LinkButton to="/auth/register" size="sm">Начать учиться <span>→</span></LinkButton>
            </>}
          </div>
        </div>
      </header>
      <main>
        {banner?.enabled !== false && <section className="hy-home-hero" id="home" style={banner?.image_url ? { backgroundImage: `linear-gradient(90deg,rgba(226,241,255,.96) 0%,rgba(226,241,255,.82) 48%,rgba(226,241,255,.18) 100%),url("${banner.image_url}")`, backgroundSize:'cover', backgroundPosition:'center' } : undefined}>
          <div className="hy-home-orb hy-home-orb-one" /><div className="hy-home-orb hy-home-orb-two" />
          <div className="hy-home-hero-inner">
            <div className="hy-home-copy">
              <div className="hy-home-eyebrow"><span /> {banner?.eyebrow || 'HAN YU ACADEMY · 学汉语'}</div>
              <h1>{banner?.title || <>Китайский язык.<br/><em>Новый уровень</em> каждый день.</>}</h1>
              <p className="hy-home-lead">{banner?.subtitle || 'Продуманная программа, живые примеры и регулярная практика — от первого иероглифа до уверенного общения.'}</p>
              <div className="hy-home-cta">
                <LinkButton to={session ? "/app" : (banner?.button_url || "/auth/register")} size="lg">{banner?.button_label || 'Начать обучение'} <span>→</span></LinkButton>
                <a className="hy-home-secondary" href="#lessons"><span className="hy-play-mark">▷</span> Посмотреть программу</a>
              </div>
              <div className="hy-home-proof"><span><b>01</b> Пошаговая система</span><span><b>02</b> HSK 1–6</span><span><b>03</b> Учитесь в своём темпе</span></div>
            </div>
            <div className="hy-home-visual" aria-label="Пример учебного интерфейса">
              <div className="hy-study-card">
                <div className="hy-study-card-top"><div><small>ВАШ УЧЕБНЫЙ ПУТЬ</small><strong>今天开始 · Начните сегодня</strong></div><span className="hy-live-dot">● ONLINE</span></div>
                <div className="hy-study-character"><span>学</span><div><small>СЛОВО ДНЯ</small><strong>学习</strong><p>xué xí · учиться</p></div></div>
                <div className="hy-study-divider" />
                <div className="hy-study-progress-head"><span>Ваш прогресс</span><b>HSK 1</b></div>
                <div className="hy-study-progress"><span /></div>
                <div className="hy-study-foot"><span>Уроки и практика</span><strong>Шаг за шагом <i>↗</i></strong></div>
              </div>
              <div className="hy-float-note"><span>文</span><div><b>Слова в контексте</b><small>Запоминайте с пониманием</small></div></div>
            </div>
          </div>
          <div className="hy-home-scroll">ПРОДОЛЖИТЬ ЗНАКОМСТВО <span>↓</span></div>
        </section>}
        <section className="hy-home-method" id="method">
          <div className="hy-home-section-intro"><span className="hy-section-kicker">СИСТЕМА ОБУЧЕНИЯ</span><h2>Не просто учить слова.<br/><em>Начать понимать язык.</em></h2><p>Все необходимые инструменты собраны в одном учебном пространстве.</p></div>
          <div className="hy-method-grid">
            <article className="hy-method-card hy-method-feature"><span className="hy-method-index">01 / ОСНОВА</span><div className="hy-method-glyph">拼</div><h3>Pinyin и произношение</h3><p>Разбирайте звуки, тоны и произношение с понятными примерами.</p><span className="hy-method-arrow">↗</span></article>
            <article className="hy-method-card"><span className="hy-method-index">02 / ПРАКТИКА</span><div className="hy-method-glyph">语</div><h3>Грамматика в контексте</h3><p>Осваивайте конструкции на примерах, а не на сухих правилах.</p><span className="hy-method-arrow">↗</span></article>
            <article className="hy-method-card"><span className="hy-method-index">03 / РЕЗУЛЬТАТ</span><div className="hy-method-glyph">听</div><h3>Чтение и аудирование</h3><p>Развивайте навыки постепенно и отслеживайте свой прогресс.</p><span className="hy-method-arrow">↗</span></article>
          </div>
        </section>
        <section className="hy-home-levels" id="levels">
          <div className="hy-home-section-row"><div><span className="hy-section-kicker">МЕЖДУНАРОДНАЯ СИСТЕМА</span><h2>Ваш маршрут по <em>HSK 3.0</em></h2></div><p>Шесть последовательных уровней — от основ до продвинутого владения китайским.</p></div>
          <div className="hy-level-grid">{levels.map((l)=><Link key={l.n} to={session ? "/app/placement" : "/auth/register"} className="hy-level-card"><span className="hy-level-number">0{l.n}</span><strong>HSK {l.n}</strong><span className="hy-level-title">{l.title}</span><b>{l.words} <small>слов</small></b><span className="hy-level-desc">{l.desc}</span><i>Открыть уровень ↗</i></Link>)}</div>
        </section>
        <section className="hy-home-lessons" id="lessons">
          <div className="hy-home-section-row"><div><span className="hy-section-kicker">ПЕРВЫЕ ШАГИ</span><h2>Учитесь на <em>практике</em></h2></div><Link to={session ? "/app/courses" : "/auth/register"} className="hy-home-all-link">Все уроки ↗</Link></div>
          <div className="hy-lesson-grid">{lessons.map((lesson)=><article className="hy-lesson-card" key={lesson.number}><div className="hy-lesson-art"><span>{lesson.hanzi}</span><small>{lesson.number}</small></div><div className="hy-lesson-body"><span>{lesson.tag}</span><h3>{lesson.title}</h3><p>{lesson.desc}</p><Link to={session ? "/app/courses" : "/auth/register"}>Перейти к урокам <b>→</b></Link></div></article>)}</div>
        </section>
        <section className="hy-home-final"><div><span className="hy-section-kicker">HAN YU ACADEMY · 学汉语</span><h2>Ваш китайский начинается<br/><em>с одного шага.</em></h2><p>Создайте учебный ритм, занимайтесь последовательно и отмечайте свой прогресс.</p></div><LinkButton to={session ? "/app" : "/auth/register"} size="lg">Начать обучение <span>→</span></LinkButton></section>
      </main>
      <footer className="hy-home-footer"><Logo compact/><span>© HanYu Academy · 学汉语</span><a href="#home">Наверх ↑</a></footer>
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
