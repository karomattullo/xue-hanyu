import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, navigate } from '../lib/router';
import { useT, useLang } from '../lib/i18n';
import { sb } from '../lib/supabase';
import { config } from '../lib/config';
import { useAuth } from '../lib/auth';
import { Button, Card, ErrorBox, Field, Input, LinkButton, TelegramLink } from '../components/ui';
import { LangSwitch, Logo } from './chrome';

type PublicBanner = { enabled?: boolean; image_url?: string; title?: string; subtitle?: string; button_label?: string; button_url?: string; eyebrow?: string };

const LANDING_TEXT = {
 ru: {
  navMethod:{x.navMethod}, navLevels:{x.navLevels}, navLessons:{x.navLessons}, continue:'Продолжить', login:'Войти', start:'Начать учиться',
  heroTitle:'Китайский язык.', heroEm:'Новый уровень', heroTail:' каждый день.', heroSub:{x.heroSub},
  startLearning:{x.startLearning}, viewProgram:{x.viewProgram}, proof1:{x.proof1}, proof2:{x.proof2},
  path:'ВАШ УЧЕБНЫЙ ПУТЬ', today:'Начните сегодня', online:'● ONLINE', word:'СЛОВО ДНЯ', learn:'учиться', progress:'Ваш прогресс', practice:'Уроки и практика', stepByStep:'Шаг за шагом',
  contextWords:'Слова в контексте', remember:'Запоминайте с пониманием', scroll:'ПРОДОЛЖИТЬ ЗНАКОМСТВО',
  method:'СИСТЕМА ОБУЧЕНИЯ', methodTitle:'Не просто учить слова.', methodEm:'Начать понимать язык.', methodSub:'Все необходимые инструменты собраны в одном учебном пространстве.',
  base:'{x.base}', practiceTag:'{x.practiceTag}', result:'{x.result}', pinyin:'Pinyin и произношение', pinyinDesc:'Разбирайте звуки, тоны и произношение с понятными примерами.',
  grammar:'Грамматика в контексте', grammarDesc:'Осваивайте конструкции на примерах, а не на сухих правилах.', readingListening:'Чтение и аудирование', readingDesc:'Развивайте навыки постепенно и отслеживайте свой прогресс.',
  international:'МЕЖДУНАРОДНАЯ СИСТЕМА', route:'Ваш маршрут по', levelsSub:'Шесть последовательных уровней — от основ до продвинутого владения китайским.',
  beginner:'Начальный', basic:'Базовый', intermediate:'Средний', upper:'Выше среднего', advanced:'Продвинутый', high:'Высокий',
  firstWords:'Первые слова и фразы', dailyTalk:'Общение каждый день', confident:'Уверенная речь', studyWork:'Учёба и работа', complex:'Сложные темы', academic:'Академический уровень', words:'слов', openLevel:'Открыть уровень',
  firstSteps:'ПЕРВЫЕ ШАГИ', learnPractice:'Учитесь на', practiceEm:'практике', allLessons:'Все уроки', tones:'Произношение и тоны', tonesDesc:'Освойте Pinyin и четыре тона китайского языка',
  dialogs:'Первые диалоги', dialogsDesc:'Знакомство, приветствия и простые вопросы', grammarLesson:'Грамматика в контексте', grammarLessonDesc:'Понятные конструкции и примеры из жизни', goLessons:'Перейти к урокам',
  finalTitle:'Ваш китайский начинается', finalEm:'с одного шага.', finalDesc:'Создайте учебный ритм, занимайтесь последовательно и отмечайте свой прогресс.', footerTop:'Наверх ↑'
 },
 tg: {
  navMethod:'Усули омӯзиш', navLevels:'Сатҳҳои HSK', navLessons:'Дарсҳо', continue:'Идома додан', login:'Ворид шудан', start:'Оғози омӯзиш',
  heroTitle:'Забони чинӣ.', heroEm:'Сатҳи нав', heroTail:' ҳар рӯз.', heroSub:'Барномаи мукаммал, мисолҳои зинда ва машқҳои мунтазам — аз аввалин иероглиф то муоширати озод.',
  startLearning:'Оғози омӯзиш', viewProgram:'Дидани барнома', proof1:'Системаи қадам ба қадам', proof2:'Бо суръати худ омӯзед',
  path:'МАСИРИ ОМӮЗИШИ ШУМО', today:'Имрӯз оғоз кунед', online:'● ОНЛАЙН', word:'КАЛИМАИ РӮЗ', learn:'омӯхтан', progress:'Пешрафти шумо', practice:'Дарсҳо ва машқҳо', stepByStep:'Қадам ба қадам',
  contextWords:'Калимаҳо дар матн', remember:'Бо фаҳмиш аз худ кунед', scroll:'ШИНОСОИРО ИДОМА ДИҲЕД',
  method:'СИСТЕМАИ ОМӮЗИШ', methodTitle:'На танҳо калимаҳоро аз ёд кунед.', methodEm:'Забонро фаҳмиданро оғоз кунед.', methodSub:'Ҳамаи воситаҳои зарурӣ дар як муҳити омӯзишӣ ҷамъ оварда шудаанд.',
  base:'01 / АСОС', practiceTag:'02 / МАШҚ', result:'03 / НАТИҶА', pinyin:'Pinyin ва талаффуз', pinyinDesc:'Овозҳо, тонҳо ва талаффузро бо мисолҳои фаҳмо омӯзед.',
  grammar:'Грамматика дар матн', grammarDesc:'Сохторҳои забонро бо мисолҳо омӯзед, на танҳо қоидаҳои хушк.', readingListening:'Хониш ва шунавоӣ', readingDesc:'Малакаҳоро тадриҷан инкишоф диҳед ва пешрафти худро пайгирӣ кунед.',
  international:'СИСТЕМАИ БАЙНАЛМИЛАЛӢ', route:'Масири шумо аз рӯйи', levelsSub:'Шаш сатҳи пайдарпай — аз асосҳо то дониши пешрафтаи забони чинӣ.',
  beginner:'Оғозӣ', basic:'Асосӣ', intermediate:'Миёна', upper:'Аз миёна боло', advanced:'Пешрафта', high:'Баланд',
  firstWords:'Калимаҳо ва ибораҳои аввал', dailyTalk:'Муоширати ҳаррӯза', confident:'Гуфтори озод', studyWork:'Таҳсил ва кор', complex:'Мавзӯъҳои мураккаб', academic:'Сатҳи академӣ', words:'калима', openLevel:'Кушодани сатҳ',
  firstSteps:'ҚАДАМҲОИ АВВАЛ', learnPractice:'Бо амалия', practiceEm:'омӯзед', allLessons:'Ҳамаи дарсҳо', tones:'Талаффуз ва тонҳо', tonesDesc:'Pinyin ва чор тони забони чиниро омӯзед',
  dialogs:'Муколамаҳои аввал', dialogsDesc:'Шиносоӣ, салом ва саволҳои одӣ', grammarLesson:'Грамматика дар матн', grammarLessonDesc:'Сохторҳои фаҳмо ва мисолҳои ҳаётӣ', goLessons:'Гузаштан ба дарсҳо',
  finalTitle:'Омӯзиши забони чинии шумо', finalEm:'аз як қадам оғоз мешавад.', finalDesc:'Реҷаи омӯзиш созед, пайдарпай машқ кунед ва пешрафти худро пайгирӣ намоед.', footerTop:'Ба боло ↑'
 },
 zh: {
  navMethod:'学习方法', navLevels:'HSK 等级', navLessons:'课程', continue:'继续学习', login:'登录', start:'开始学习',
  heroTitle:'中文学习。', heroEm:'每天进步', heroTail:' 一点点。', heroSub:'系统化课程、生动例句与持续练习——从第一个汉字到自信交流。',
  startLearning:'开始学习', viewProgram:'查看课程', proof1:'循序渐进的体系', proof2:'按照自己的节奏学习',
  path:'你的学习路径', today:'今天开始', online:'● 在线', word:'每日词语', learn:'学习', progress:'你的学习进度', practice:'课程与练习', stepByStep:'循序渐进',
  contextWords:'语境中的词语', remember:'理解后再记忆', scroll:'继续了解',
  method:'学习体系', methodTitle:'不只是记单词。', methodEm:'开始真正理解中文。', methodSub:'所有必要的学习工具都集中在一个学习空间。',
  base:'01 / 基础', practiceTag:'02 / 练习', result:'03 / 成果', pinyin:'拼音与发音', pinyinDesc:'通过清晰的例子学习发音、声调和拼音。',
  grammar:'语境中的语法', grammarDesc:'通过例句掌握语法结构，而不只是记规则。', readingListening:'阅读与听力', readingDesc:'逐步提升语言技能，并跟踪学习进度。',
  international:'国际标准', route:'你的 HSK 3.0', levelsSub:'六个循序渐进的等级，从入门基础到高级中文能力。',
  beginner:'入门', basic:'基础', intermediate:'中级', upper:'中高级', advanced:'高级', high:'高等', firstWords:'基础词语和短句', dailyTalk:'日常交流', confident:'自信表达', studyWork:'学习与工作', complex:'复杂话题', academic:'学术水平', words:'词', openLevel:'进入等级',
  firstSteps:'起步学习', learnPractice:'通过', practiceEm:'实践学习', allLessons:'全部课程', tones:'发音与声调', tonesDesc:'掌握拼音和汉语四声',
  dialogs:'初级对话', dialogsDesc:'自我介绍、问候和简单提问', grammarLesson:'语境中的语法', grammarLessonDesc:'易懂的语法结构和生活实例', goLessons:'进入课程',
  finalTitle:'你的中文学习', finalEm:'从这一步开始。', finalDesc:'建立学习节奏，坚持练习，并记录自己的进步。', footerTop:'返回顶部 ↑'
 }
} as const;

export function Landing() {
  const lang = useLang();
  const x = LANDING_TEXT[lang];
  const { session } = useAuth();
  const [banner,setBanner] = useState<PublicBanner | null>(null);
  useEffect(() => { let live=true; sb.from('app_settings').select('value').eq('key','site.banner').maybeSingle().then(({data})=>{if(live&&data?.value) setBanner(data.value as PublicBanner);}); return ()=>{live=false}; }, []);
  const levels = [
    { n: 1, words: '300', title: x.beginner, desc: x.firstWords },
    { n: 2, words: '500', title: x.basic, desc: x.dailyTalk },
    { n: 3, words: '1 000', title: x.intermediate, desc: x.confident },
    { n: 4, words: '2 000', title: x.upper, desc: x.studyWork },
    { n: 5, words: '3 600', title: x.advanced, desc: x.complex },
    { n: 6, words: '5 400', title: x.high, desc: x.academic },
  ];
  const lessons = [
    { tag: 'HSK 1 · 12 мин', title: x.tones, desc: x.tonesDesc, hanzi: '声调', number: '01' },
    { tag: 'HSK 1 · 15 мин', title: x.dialogs, desc: x.dialogsDesc, hanzi: '你好', number: '02' },
    { tag: 'HSK 2 · 18 мин', title: x.grammarLesson, desc: x.grammarLessonDesc, hanzi: '语法', number: '03' },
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
            {session ? <LinkButton to="/app" size="sm">{x.continue} <span>→</span></LinkButton> : <>
              <LinkButton to="/auth/login" variant="ghost" size="sm">{x.login}</LinkButton>
              <LinkButton to="/auth/register" size="sm">{x.start} <span>→</span></LinkButton>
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
              <p className="hy-home-lead">{banner?.subtitle || {x.heroSub}}</p>
              <div className="hy-home-cta">
                <LinkButton to={session ? "/app" : (banner?.button_url || "/auth/register")} size="lg">{banner?.button_label || {x.startLearning}} <span>→</span></LinkButton>
                <a className="hy-home-secondary" href="#lessons"><span className="hy-play-mark">▷</span> Посмотреть программу</a>
              </div>
              <div className="hy-home-proof"><span><b>01</b> Пошаговая система</span><span><b>02</b> HSK 1–6</span><span><b>03</b> Учитесь в своём темпе</span></div>
            </div>
            <div className="hy-home-visual" aria-label="Пример учебного интерфейса">
              <div className="hy-study-card">
                <div className="hy-study-card-top"><div><small>{x.path}</small><strong>今天开始 · {x.today}</strong></div><span className="hy-live-dot">{x.online}</span></div>
                <div className="hy-study-character"><span>学</span><div><small>{x.word}</small><strong>学习</strong><p>xué xí · {x.learn}</p></div></div>
                <div className="hy-study-divider" />
                <div className="hy-study-progress-head"><span>{x.progress}</span><b>HSK 1</b></div>
                <div className="hy-study-progress"><span /></div>
                <div className="hy-study-foot"><span>{x.practice}</span><strong>{x.stepByStep} <i>↗</i></strong></div>
              </div>
              <div className="hy-float-note"><span>文</span><div><b>{x.contextWords}</b><small>{x.remember}</small></div></div>
            </div>
          </div>
          <div className="hy-home-scroll">{x.scroll} <span>↓</span></div>
        </section>}
        <section className="hy-home-method" id="method">
          <div className="hy-home-section-intro"><span className="hy-section-kicker">{x.method}</span><h2>{x.methodTitle}<br/><em>{x.methodEm}</em></h2><p>{x.methodSub}</p></div>
          <div className="hy-method-grid">
            <article className="hy-method-card hy-method-feature"><span className="hy-method-index">{x.base}</span><div className="hy-method-glyph">拼</div><h3>{x.pinyin}</h3><p>{x.pinyinDesc}</p><span className="hy-method-arrow">↗</span></article>
            <article className="hy-method-card"><span className="hy-method-index">{x.practiceTag}</span><div className="hy-method-glyph">语</div><h3>{x.grammar}</h3><p>{x.grammarDesc}</p><span className="hy-method-arrow">↗</span></article>
            <article className="hy-method-card"><span className="hy-method-index">{x.result}</span><div className="hy-method-glyph">听</div><h3>{x.readingListening}</h3><p>{x.readingDesc}</p><span className="hy-method-arrow">↗</span></article>
          </div>
        </section>
        <section className="hy-home-levels" id="levels">
          <div className="hy-home-section-row"><div><span className="hy-section-kicker">{x.international}</span><h2>{x.route} <em>HSK 3.0</em></h2></div><p>{x.levelsSub}</p></div>
          <div className="hy-level-grid">{levels.map((l)=><Link key={l.n} to={session ? "/app/placement" : "/auth/register"} className="hy-level-card"><span className="hy-level-number">0{l.n}</span><strong>HSK {l.n}</strong><span className="hy-level-title">{l.title}</span><b>{l.words} <small>{x.words}</small></b><span className="hy-level-desc">{l.desc}</span><i>{x.openLevel} ↗</i></Link>)}</div>
        </section>
        <section className="hy-home-lessons" id="lessons">
          <div className="hy-home-section-row"><div><span className="hy-section-kicker">{x.firstSteps}</span><h2>{x.learnPractice} <em>{x.practiceEm}</em></h2></div><Link to={session ? "/app/courses" : "/auth/register"} className="hy-home-all-link">{x.allLessons} ↗</Link></div>
          <div className="hy-lesson-grid">{lessons.map((lesson)=><article className="hy-lesson-card" key={lesson.number}><div className="hy-lesson-art"><span>{lesson.hanzi}</span><small>{lesson.number}</small></div><div className="hy-lesson-body"><span>{lesson.tag}</span><h3>{lesson.title}</h3><p>{lesson.desc}</p><Link to={session ? "/app/courses" : "/auth/register"}>{x.goLessons} <b>→</b></Link></div></article>)}</div>
        </section>
        <section className="hy-home-final"><div><span className="hy-section-kicker">HAN YU ACADEMY · 学汉语</span><h2>{x.finalTitle}<br/><em>{x.finalEm}</em></h2><p>{x.finalDesc}</p></div><LinkButton to={session ? "/app" : "/auth/register"} size="lg">Начать обучение <span>→</span></LinkButton></section>
      </main>
      <footer className="hy-home-footer"><Logo compact/><span>© HanYu Academy · 学汉语</span><a href="#home">{x.footerTop}</a></footer>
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
