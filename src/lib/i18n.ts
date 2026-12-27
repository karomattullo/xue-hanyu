import { useSyncExternalStore } from 'react';

export type Lang = 'tg' | 'ru' | 'en' | 'zh';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'tg', label: 'Тоҷикӣ' }, { code: 'ru', label: 'Русский' }, { code: 'en', label: 'English' }, { code: 'zh', label: '中文' },
];
type Dict = Record<string, string>;

// UI strings. Tajik/Russian/Chinese were drafted by the developer and should be reviewed by native speakers.
const en: Dict = {
  'gate.title': 'This module is part of Premium',
  'gate.body': 'AI Teacher, Writing and Speaking are available to Premium students while their subscription is active. You can see what they offer here and upgrade at any time.',
  'premium.alif': 'Pay to Alif Mobi number',
  'premium.step1': 'Press the button — WhatsApp opens with your request code.',
  'premium.step2': 'Pay 49 TJS to Alif Mobi: 757543300.',
  'premium.step3': 'Send the payment receipt in WhatsApp.',
  'premium.step4': 'The administrator checks the receipt and activates Premium for 30 days from activation.',
  'ai.unavailable': 'This AI service is not available right now.',
  'recommended.note': 'Recommended level — not a verified level. Complete your lessons and pass each final exam to unlock the next level.',
  'nav.group.navigation': 'Navigation', 'nav.group.learning': 'Learning', 'nav.group.practice': 'Practice', 'nav.group.culture': 'Chinese culture', 'nav.group.personal': 'Personal', 'nav.group.workspace': 'Learning workspace', 'nav.group.all': 'All sections',
  'nav.home': 'Home', 'nav.login': 'Log in', 'nav.register': 'Sign up', 'nav.logout': 'Log out', 'nav.admin': 'Admin',
  'nav.dashboard': 'Dashboard', 'nav.path': 'Learning Path', 'nav.courses': 'Courses', 'nav.vocabulary': 'Vocabulary', 'nav.grammar': 'Grammar',
  'nav.listening': 'Listening', 'nav.speaking': 'Speaking', 'nav.reading': 'Reading', 'nav.writing': 'Writing', 'nav.exams': 'Practice & Exams',
  'dict.searchHint': 'Search by Chinese word, Pinyin or meaning.', 'dict.searchPlaceholder': '你好 / nihao / hello', 'dict.allLevels': 'All levels', 'dict.notFound': 'No word found.',
  'nav.ai': 'AI Teacher', 'nav.progress': 'Progress', 'nav.dictionary': 'Dictionary', 'nav.characters': 'Chinese Characters 汉字', 'nav.videos': 'Video Lessons',
  'nav.library': 'Chinese Library', 'nav.culture': 'Chinese Culture', 'nav.goals': 'Personal Goals', 'nav.calendar': 'Calendar', 'nav.reminders': 'Smart Reminders',
  'nav.stats': 'Personal Statistics', 'nav.profile': 'Student Profile', 'nav.community': 'Community', 'nav.certificates': 'Certificates', 'nav.settings': 'Settings',
  'nav.completed': 'Completed Levels', 'nav.premium': 'Premium', 'nav.leaderboard': 'Leaderboard', 'nav.more': 'More',
  'hero.title': 'Learn Chinese the HSK way', 'hero.sub': 'A clear path from HSK 1 to HSK 6 with lessons, presentations, exams, an AI teacher and a community — in Tajik, Russian, English and Chinese.',
  'hero.cta': 'Start learning', 'hero.cta2': 'I have an account',
  'home.f1': 'Sequential HSK 1–6 path', 'home.f1d': 'Finish the lessons, pass the final exam (70%), unlock the next level.',
  'home.f2': 'Placement test', 'home.f2d': '40 questions across listening, reading, writing and vocabulary to find your starting level.',
  'home.f3': 'AI Teacher', 'home.f3d': 'Ask questions about grammar and vocabulary, grounded in approved course materials.',
  'home.f4': 'Slides & videos', 'home.f4d': 'Presentations for every lesson topic, video lessons and a graded Chinese library.',
  'home.f5': 'Spaced repetition', 'home.f5d': 'Words come back exactly when you are about to forget them.',
  'home.f6': 'Goals & streaks', 'home.f6d': 'XP, streaks, badges and leaderboards keep you going.',
  'home.premium': 'Premium', 'home.premiumd': '49 TJS / 30 days — more AI messages, the Chinese Library and premium lessons. Paid manually via WhatsApp.',
  'home.notice': 'Сюэ Ханьюй tests and certificates are internal and are not official HSK exams or certificates.',
  'auth.email': 'Email', 'auth.password': 'Password', 'auth.name': 'Your name', 'auth.login': 'Log in', 'auth.register': 'Create account',
  'auth.forgot': 'Forgot password?', 'auth.reset': 'Send reset link', 'auth.newpass': 'New password', 'auth.save': 'Save password',
  'auth.noacc': "Don't have an account?", 'auth.haveacc': 'Already have an account?', 'auth.check': 'Check your email to confirm your account, then log in.',
  'auth.sent': 'If the address exists, a reset link has been sent.', 'auth.minpass': 'Use at least 10 characters.',
  'common.loading': 'Loading…', 'common.save': 'Save', 'common.cancel': 'Cancel', 'common.delete': 'Delete', 'common.edit': 'Edit', 'common.add': 'Add',
  'common.back': 'Back', 'common.next': 'Next', 'common.prev': 'Previous', 'common.search': 'Search', 'common.empty': 'Nothing here yet.',
  'common.locked': 'Premium', 'common.getpremium': 'Get Premium', 'common.open': 'Open', 'common.start': 'Start', 'common.submit': 'Submit',
  'common.level': 'Level', 'common.free': 'Free', 'common.demo': 'DEMO', 'common.error': 'Something went wrong.', 'common.fullscreen': 'Full screen',
  'common.download': 'Download', 'common.close': 'Close', 'common.yes': 'Yes', 'common.no': 'No',
  'dash.dailyChinese': 'Take one step toward Chinese every day.', 'dash.continue': 'Continue learning from here.', 'dash.days': 'days', 'dash.record': 'Record:', 'dash.reviewWords': 'Vocabulary review', 'dash.activeGoals': 'Active goals', 'dash.yourPlan': 'YOUR PLAN', 'dash.allPlan': 'All of your plan', 'dash.revision': 'Review and reinforcement', 'dash.lesson': 'Learning lesson', 'dash.membership': 'MEMBERSHIP', 'dash.premiumBenefit1': 'AI teacher and personal explanations', 'dash.premiumBenefit2': 'Extended practice and video lessons', 'dash.premiumBenefit3': 'More learning features', 'dash.wordDesc': 'Learn and review new words.', 'dash.grammarDesc': 'Understand rules with examples.', 'dash.listenDesc': 'Listen and test your comprehension.', 'dash.aiDesc': 'Ask your AI teacher a question.',
  'dash.welcome': 'Welcome back', 'dash.due': 'words to review', 'dash.streak': 'day streak', 'dash.xp': 'XP', 'dash.today': "Today's plan",
  'dash.noplan': 'No plan yet. Take the placement test or generate your learning path.', 'dash.placement': 'Take the placement test',
  'exam.internal': 'Internal Сюэ Ханьюй assessment — not an official HSK exam.',
  'premium.title': 'Сюэ Ханьюй Premium', 'premium.price': '49 TJS for 30 days', 'premium.how': 'Press the button, send your payment receipt on WhatsApp, and the administrator activates Premium after checking it.',
  'premium.active': 'Premium active until', 'premium.pending': 'Pending requests', 'premium.whatsapp': 'Open WhatsApp',
  'lock.text': 'This content is part of Premium.',
};
const ru: Dict = {
  'gate.title': 'Этот модуль входит в Premium',
  'gate.body': 'ИИ-учитель, Письмо и Говорение доступны студентам Premium, пока подписка активна. Вы можете посмотреть, что они дают, и оформить Premium в любой момент.',
  'premium.alif': 'Оплата на номер Alif Mobi',
  'premium.step1': 'Нажмите кнопку — откроется WhatsApp с вашим кодом заявки.',
  'premium.step2': 'Оплатите 49 TJS на Alif Mobi: 757543300.',
  'premium.step3': 'Отправьте чек об оплате в WhatsApp.',
  'premium.step4': 'Администратор проверит чек и активирует Premium на 30 дней с момента активации.',
  'ai.unavailable': 'Эта ИИ-служба сейчас недоступна.',
  'recommended.note': 'Рекомендуемый уровень — не подтверждённый. Пройдите уроки и сдайте итоговый экзамен каждого уровня, чтобы открыть следующий.',
  'nav.group.navigation': 'Навигация', 'nav.group.learning': 'Обучение', 'nav.group.practice': 'Практика', 'nav.group.culture': 'Китайская культура', 'nav.group.personal': 'Личное', 'nav.group.workspace': 'Учебное пространство', 'nav.group.all': 'Все разделы',
  'nav.home': 'Главная', 'nav.login': 'Войти', 'nav.register': 'Регистрация', 'nav.logout': 'Выйти', 'nav.admin': 'Админ',
  'nav.dashboard': 'Панель', 'nav.path': 'Путь обучения', 'nav.courses': 'Курсы', 'nav.vocabulary': 'Словарный запас', 'nav.grammar': 'Грамматика',
  'nav.listening': 'Аудирование', 'nav.speaking': 'Говорение', 'nav.reading': 'Чтение', 'nav.writing': 'Письмо', 'nav.exams': 'Практика и экзамены',
  'dict.searchHint': 'Поиск по китайскому слову, Pinyin или значению.', 'dict.searchPlaceholder': '你好 / nihao / привет', 'dict.allLevels': 'Все уровни', 'dict.notFound': 'Слово не найдено.',
  'nav.ai': 'ИИ-учитель', 'nav.progress': 'Прогресс', 'nav.dictionary': 'Словарь', 'nav.characters': 'Иероглифы 汉字', 'nav.videos': 'Видеоуроки',
  'nav.library': 'Китайская библиотека', 'nav.culture': 'Китайская культура', 'nav.goals': 'Личные цели', 'nav.calendar': 'Календарь', 'nav.reminders': 'Умные напоминания',
  'nav.stats': 'Статистика', 'nav.profile': 'Профиль', 'nav.community': 'Сообщество', 'nav.certificates': 'Сертификаты', 'nav.settings': 'Настройки',
  'nav.completed': 'Пройденные уровни', 'nav.premium': 'Premium', 'nav.leaderboard': 'Рейтинг', 'nav.more': 'Ещё',
  'hero.title': 'Учите китайский по системе HSK', 'hero.sub': 'Понятный путь от HSK 1 до HSK 6: уроки, презентации, экзамены, ИИ-учитель и сообщество — на таджикском, русском, английском и китайском.',
  'hero.cta': 'Начать обучение', 'hero.cta2': 'У меня есть аккаунт',
  'home.f1': 'Последовательный путь HSK 1–6', 'home.f1d': 'Пройдите уроки, сдайте итоговый экзамен (70%) и откройте следующий уровень.',
  'home.f2': 'Входной тест', 'home.f2d': '40 вопросов по аудированию, чтению, письму и лексике — чтобы определить стартовый уровень.',
  'home.f3': 'ИИ-учитель', 'home.f3d': 'Вопросы по грамматике и лексике с опорой на утверждённые материалы курса.',
  'home.f4': 'Слайды и видео', 'home.f4d': 'Презентации к каждой теме, видеоуроки и градуированная библиотека.',
  'home.f5': 'Интервальные повторения', 'home.f5d': 'Слова возвращаются, когда вы вот-вот их забудете.',
  'home.f6': 'Цели и серии', 'home.f6d': 'XP, серии дней, значки и рейтинги мотивируют учиться.',
  'home.premium': 'Premium', 'home.premiumd': '49 TJS / 30 дней — больше сообщений ИИ, библиотека и премиум-уроки. Оплата вручную через WhatsApp.',
  'home.notice': 'Тесты и сертификаты Сюэ Ханьюй внутренние и не являются официальными экзаменами или сертификатами HSK.',
  'auth.email': 'Эл. почта', 'auth.password': 'Пароль', 'auth.name': 'Ваше имя', 'auth.login': 'Войти', 'auth.register': 'Создать аккаунт',
  'auth.forgot': 'Забыли пароль?', 'auth.reset': 'Отправить ссылку', 'auth.newpass': 'Новый пароль', 'auth.save': 'Сохранить пароль',
  'auth.noacc': 'Нет аккаунта?', 'auth.haveacc': 'Уже есть аккаунт?', 'auth.check': 'Проверьте почту, подтвердите аккаунт и войдите.',
  'auth.sent': 'Если адрес существует, ссылка отправлена.', 'auth.minpass': 'Минимум 10 символов.',
  'common.loading': 'Загрузка…', 'common.save': 'Сохранить', 'common.cancel': 'Отмена', 'common.delete': 'Удалить', 'common.edit': 'Изменить', 'common.add': 'Добавить',
  'common.back': 'Назад', 'common.next': 'Далее', 'common.prev': 'Назад', 'common.search': 'Поиск', 'common.empty': 'Пока пусто.',
  'common.locked': 'Premium', 'common.getpremium': 'Получить Premium', 'common.open': 'Открыть', 'common.start': 'Начать', 'common.submit': 'Отправить',
  'common.level': 'Уровень', 'common.free': 'Бесплатно', 'common.demo': 'ДЕМО', 'common.error': 'Что-то пошло не так.', 'common.fullscreen': 'Во весь экран',
  'common.download': 'Скачать', 'common.close': 'Закрыть', 'common.yes': 'Да', 'common.no': 'Нет',
  'dash.dailyChinese': 'Делайте шаг к китайскому каждый день.', 'dash.continue': 'Продолжайте обучение отсюда.', 'dash.days': 'дней', 'dash.record': 'Рекорд:', 'dash.reviewWords': 'Повторение слов', 'dash.activeGoals': 'Активные цели', 'dash.yourPlan': 'ВАШ ПЛАН', 'dash.allPlan': 'Весь план', 'dash.revision': 'Повторение и закрепление', 'dash.lesson': 'Учебный урок', 'dash.membership': 'ПОДПИСКА', 'dash.premiumBenefit1': 'ИИ-учитель и персональные объяснения', 'dash.premiumBenefit2': 'Расширенная практика и видеоуроки', 'dash.premiumBenefit3': 'Больше возможностей обучения', 'dash.wordDesc': 'Изучайте и повторяйте новые слова.', 'dash.grammarDesc': 'Понимайте правила на примерах.', 'dash.listenDesc': 'Слушайте и проверяйте понимание.', 'dash.aiDesc': 'Задайте вопрос ИИ-учителю.',
  'dash.welcome': 'С возвращением', 'dash.due': 'слов к повторению', 'dash.streak': 'дней подряд', 'dash.xp': 'XP', 'dash.today': 'План на сегодня',
  'dash.noplan': 'Плана пока нет. Пройдите входной тест или создайте путь обучения.', 'dash.placement': 'Пройти входной тест',
  'exam.internal': 'Внутренняя оценка Сюэ Ханьюй — не официальный экзамен HSK.',
  'premium.title': 'Сюэ Ханьюй Premium', 'premium.price': '49 TJS на 30 дней', 'premium.how': 'Нажмите кнопку, отправьте чек в WhatsApp — администратор проверит оплату и активирует Premium.',
  'premium.active': 'Premium активен до', 'premium.pending': 'Ожидающие заявки', 'premium.whatsapp': 'Открыть WhatsApp',
  'lock.text': 'Этот материал входит в Premium.',
};
const tg: Dict = {
  'gate.title': 'Ин модул ба Premium дохил мешавад',
  'gate.body': 'Муаллими AI, Навиштан ва Гуфтан ба донишҷӯёни Premium то замони фаъол будани обуна дастрас аст. Шумо метавонед ин ҷо бубинед ва ҳар вақт Premium гиред.',
  'premium.alif': 'Пардохт ба рақами Alif Mobi',
  'premium.step1': 'Тугмаро пахш кунед — WhatsApp бо рамзи дархости шумо мекушояд.',
  'premium.step2': '49 TJS-ро ба Alif Mobi пардохт кунед: 757543300.',
  'premium.step3': 'Квитансияи пардохтро дар WhatsApp фиристед.',
  'premium.step4': 'Администратор квитансияро месанҷад ва Premium-ро барои 30 рӯз аз лаҳзаи фаъолкунӣ фаъол мекунад.',
  'ai.unavailable': 'Ин хидмати AI ҳоло дастнорас аст.',
  'recommended.note': 'Сатҳи тавсияшуда — тасдиқнашуда. Барои кушодани сатҳи навбатӣ дарсҳоро хонед ва имтиҳони ниҳоии ҳар сатҳро супоред.',
  'nav.group.navigation': 'Паймоиш', 'nav.group.learning': 'Омӯзиш', 'nav.group.practice': 'Машқ', 'nav.group.culture': 'Фарҳанги чинӣ', 'nav.group.personal': 'Шахсӣ', 'nav.group.workspace': 'Муҳити омӯзиш', 'nav.group.all': 'Ҳамаи бахшҳо',
  'nav.home': 'Асосӣ', 'nav.login': 'Ворид шудан', 'nav.register': 'Сабти ном', 'nav.logout': 'Баромадан', 'nav.admin': 'Админ',
  'nav.dashboard': 'Панел', 'nav.path': 'Роҳи омӯзиш', 'nav.courses': 'Курсҳо', 'nav.vocabulary': 'Луғат', 'nav.grammar': 'Грамматика',
  'nav.listening': 'Шунидан', 'nav.speaking': 'Гуфтан', 'nav.reading': 'Хондан', 'nav.writing': 'Навиштан', 'nav.exams': 'Машқ ва имтиҳонҳо',
  'dict.searchHint': 'Ҷустуҷӯ аз рӯи калимаи чинӣ, Pinyin ё маъно.', 'dict.searchPlaceholder': '你好 / nihao / салом / привет', 'dict.allLevels': 'Ҳамаи сатҳҳо', 'dict.notFound': 'Калима ёфт нашуд.',
  'nav.ai': 'Муаллими AI', 'nav.progress': 'Пешрафт', 'nav.dictionary': 'Фарҳанг', 'nav.characters': 'Иероглифҳо 汉字', 'nav.videos': 'Дарсҳои видеоӣ',
  'nav.library': 'Китобхонаи чинӣ', 'nav.culture': 'Фарҳанги Чин', 'nav.goals': 'Ҳадафҳои шахсӣ', 'nav.calendar': 'Тақвим', 'nav.reminders': 'Ёдраскунакҳо',
  'nav.stats': 'Омори шахсӣ', 'nav.profile': 'Профил', 'nav.community': 'Ҷомеа', 'nav.certificates': 'Сертификатҳо', 'nav.settings': 'Танзимот',
  'nav.completed': 'Сатҳҳои гузашта', 'nav.premium': 'Premium', 'nav.leaderboard': 'Рейтинг', 'nav.more': 'Бештар',
  'hero.title': 'Забони чиниро бо низоми HSK омӯзед', 'hero.sub': 'Роҳи возеҳ аз HSK 1 то HSK 6: дарсҳо, презентатсияҳо, имтиҳонҳо, муаллими AI ва ҷомеа — бо забонҳои тоҷикӣ, русӣ, англисӣ ва чинӣ.',
  'hero.cta': 'Оғози омӯзиш', 'hero.cta2': 'Ман аккаунт дорам',
  'home.f1': 'Роҳи пай дар пайи HSK 1–6', 'home.f1d': 'Дарсҳоро хонед, имтиҳони ниҳоиро (70%) супоред ва сатҳи навбатиро кушоед.',
  'home.f2': 'Санҷиши аввалия', 'home.f2d': '40 савол оид ба шунидан, хондан, навиштан ва луғат барои муайян кардани сатҳи оғоз.',
  'home.f3': 'Муаллими AI', 'home.f3d': 'Саволҳо оид ба грамматика ва луғат бо такя ба маводи тасдиқшудаи курс.',
  'home.f4': 'Слайдҳо ва видео', 'home.f4d': 'Презентатсия барои ҳар мавзӯи дарс, дарсҳои видеоӣ ва китобхонаи зинапоягӣ.',
  'home.f5': 'Такрори фосилавӣ', 'home.f5d': 'Калимаҳо ҳамон вақт бармегарданд, ки наздик аст фаромӯш кунед.',
  'home.f6': 'Ҳадафҳо ва силсила', 'home.f6d': 'XP, силсилаи рӯзҳо, нишонҳо ва рейтинг шуморо ҳавасманд мекунанд.',
  'home.premium': 'Premium', 'home.premiumd': '49 TJS / 30 рӯз — паёмҳои бештари AI, китобхона ва дарсҳои premium. Пардохт дастӣ тавассути WhatsApp.',
  'home.notice': 'Санҷишҳо ва сертификатҳои Сюэ Ханьюй дохилӣ ҳастанд ва имтиҳон ё сертификати расмии HSK нестанд.',
  'auth.email': 'Почтаи электронӣ', 'auth.password': 'Рамз', 'auth.name': 'Номи шумо', 'auth.login': 'Ворид шудан', 'auth.register': 'Сохтани аккаунт',
  'auth.forgot': 'Рамзро фаромӯш кардед?', 'auth.reset': 'Фиристодани истинод', 'auth.newpass': 'Рамзи нав', 'auth.save': 'Захира кардани рамз',
  'auth.noacc': 'Аккаунт надоред?', 'auth.haveacc': 'Аллакай аккаунт доред?', 'auth.check': 'Почтаро санҷед, аккаунтро тасдиқ кунед ва ворид шавед.',
  'auth.sent': 'Агар суроға вуҷуд дошта бошад, истинод фиристода шуд.', 'auth.minpass': 'Ақаллан 10 аломат.',
  'common.loading': 'Боргирӣ…', 'common.save': 'Захира', 'common.cancel': 'Бекор', 'common.delete': 'Нест кардан', 'common.edit': 'Таҳрир', 'common.add': 'Илова',
  'common.back': 'Бозгашт', 'common.next': 'Баъдӣ', 'common.prev': 'Қаблӣ', 'common.search': 'Ҷустуҷӯ', 'common.empty': 'Ҳоло холӣ аст.',
  'common.locked': 'Premium', 'common.getpremium': 'Гирифтани Premium', 'common.open': 'Кушодан', 'common.start': 'Оғоз', 'common.submit': 'Фиристодан',
  'common.level': 'Сатҳ', 'common.free': 'Ройгон', 'common.demo': 'ДЕМО', 'common.error': 'Хатогӣ рух дод.', 'common.fullscreen': 'Экрани пурра',
  'common.download': 'Боргирӣ', 'common.close': 'Пӯшидан', 'common.yes': 'Ҳа', 'common.no': 'Не',
  'dash.dailyChinese': 'Ҳар рӯз як қадам ба сӯи забони чинӣ.', 'dash.continue': 'Омӯзишро аз ҳамин ҷо идома диҳед.', 'dash.days': 'рӯз', 'dash.record': 'Рекорд:', 'dash.reviewWords': 'Такрори калимаҳо', 'dash.activeGoals': 'Ҳадафҳои фаъол', 'dash.yourPlan': 'НАҚШАИ ШУМО', 'dash.allPlan': 'Ҳамаи нақша', 'dash.revision': 'Такрор ва мустаҳкамкунӣ', 'dash.lesson': 'Дарси омӯзишӣ', 'dash.membership': 'УЗВИЯТ', 'dash.premiumBenefit1': 'Муаллими AI ва шарҳҳои шахсӣ', 'dash.premiumBenefit2': 'Машқҳои васеъ ва дарсҳои видеоӣ', 'dash.premiumBenefit3': 'Имкониятҳои бештари омӯзиш', 'dash.wordDesc': 'Калимаҳои навро омӯзед ва такрор кунед.', 'dash.grammarDesc': 'Қоидаҳоро бо мисолҳо фаҳмед.', 'dash.listenDesc': 'Гӯш кунед ва фаҳмиши худро бисанҷед.', 'dash.aiDesc': 'Ба муаллими AI савол диҳед.',
  'dash.welcome': 'Хуш омадед', 'dash.due': 'калима барои такрор', 'dash.streak': 'рӯз пай дар пай', 'dash.xp': 'XP', 'dash.today': 'Нақшаи имрӯз',
  'dash.noplan': 'Ҳоло нақша нест. Санҷиши аввалияро супоред ё роҳи омӯзишро созед.', 'dash.placement': 'Супоридани санҷиши аввалия',
  'exam.internal': 'Баҳодиҳии дохилии Сюэ Ханьюй — имтиҳони расмии HSK нест.',
  'premium.title': 'Сюэ Ханьюй Premium', 'premium.price': '49 TJS барои 30 рӯз', 'premium.how': 'Тугмаро пахш кунед, квитансияи пардохтро тавассути WhatsApp фиристед; администратор пас аз санҷиш Premium-ро фаъол мекунад.',
  'premium.active': 'Premium фаъол то', 'premium.pending': 'Дархостҳои интизор', 'premium.whatsapp': 'Кушодани WhatsApp',
  'lock.text': 'Ин мавод ба Premium дохил мешавад.',
};
const zh: Dict = {
  'gate.title': '此模块属于高级会员',
  'gate.body': 'AI 老师、写作和口语仅限订阅有效期内的高级会员使用。你可以在这里了解内容，并随时升级。',
  'premium.alif': '付款至 Alif Mobi 号码',
  'premium.step1': '点击按钮——WhatsApp 会带着你的申请码打开。',
  'premium.step2': '向 Alif Mobi 支付 49 TJS：757543300。',
  'premium.step3': '在 WhatsApp 中发送付款凭证。',
  'premium.step4': '管理员核实凭证后，从开通之日起为你开通 30 天高级会员。',
  'ai.unavailable': '此 AI 服务目前不可用。',
  'recommended.note': '推荐等级——并非已验证等级。完成课程并通过每一级的结业考试才能解锁下一级。',
  'nav.group.navigation': '导航', 'nav.group.learning': '学习', 'nav.group.practice': '练习', 'nav.group.culture': '中国文化', 'nav.group.personal': '个人', 'nav.group.workspace': '学习空间', 'nav.group.all': '全部栏目',
  'nav.home': '首页', 'nav.login': '登录', 'nav.register': '注册', 'nav.logout': '退出', 'nav.admin': '管理',
  'nav.dashboard': '学习面板', 'nav.path': '学习路径', 'nav.courses': '课程', 'nav.vocabulary': '词汇', 'nav.grammar': '语法',
  'nav.listening': '听力', 'nav.speaking': '口语', 'nav.reading': '阅读', 'nav.writing': '写作', 'nav.exams': '练习与考试',
  'dict.searchHint': '按中文词语、拼音或释义搜索。', 'dict.searchPlaceholder': '你好 / nihao / 中文释义', 'dict.allLevels': '全部等级', 'dict.notFound': '未找到词条。',
  'nav.ai': 'AI 老师', 'nav.progress': '进度', 'nav.dictionary': '词典', 'nav.characters': '汉字', 'nav.videos': '视频课程',
  'nav.library': '中文书库', 'nav.culture': '中国文化', 'nav.goals': '个人目标', 'nav.calendar': '日历', 'nav.reminders': '智能提醒',
  'nav.stats': '学习统计', 'nav.profile': '个人资料', 'nav.community': '社区', 'nav.certificates': '证书', 'nav.settings': '设置',
  'nav.completed': '已完成等级', 'nav.premium': '高级会员', 'nav.leaderboard': '排行榜', 'nav.more': '更多',
  'hero.title': '按 HSK 体系学中文', 'hero.sub': '从 HSK 1 到 HSK 6 的清晰路径：课程、演示文稿、考试、AI 老师和社区，支持塔吉克语、俄语、英语和中文。',
  'hero.cta': '开始学习', 'hero.cta2': '我已有账号',
  'home.f1': 'HSK 1–6 循序渐进', 'home.f1d': '学完课程，通过结业考试（70%），解锁下一级。',
  'home.f2': '分级测试', 'home.f2d': '听力、阅读、写作、词汇语法共 40 题，确定起始等级。',
  'home.f3': 'AI 老师', 'home.f3d': '基于认可的课程资料回答语法和词汇问题。',
  'home.f4': '课件与视频', 'home.f4d': '每个主题都有演示文稿，另有视频课程和分级书库。',
  'home.f5': '间隔复习', 'home.f5d': '在你快要忘记时让单词回来。',
  'home.f6': '目标与连续学习', 'home.f6d': '经验值、连续天数、徽章和排行榜让你坚持下去。',
  'home.premium': '高级会员', 'home.premiumd': '49 TJS / 30 天：更多 AI 消息、中文书库和高级课程。通过 WhatsApp 手动付款。',
  'home.notice': 'Сюэ Ханьюй 的测试和证书为内部性质，不是官方 HSK 考试或证书。',
  'auth.email': '邮箱', 'auth.password': '密码', 'auth.name': '你的名字', 'auth.login': '登录', 'auth.register': '创建账号',
  'auth.forgot': '忘记密码？', 'auth.reset': '发送重置链接', 'auth.newpass': '新密码', 'auth.save': '保存密码',
  'auth.noacc': '没有账号？', 'auth.haveacc': '已有账号？', 'auth.check': '请查收邮件确认账号后再登录。',
  'auth.sent': '如果该地址存在，重置链接已发送。', 'auth.minpass': '至少 10 个字符。',
  'common.loading': '加载中…', 'common.save': '保存', 'common.cancel': '取消', 'common.delete': '删除', 'common.edit': '编辑', 'common.add': '添加',
  'common.back': '返回', 'common.next': '下一个', 'common.prev': '上一个', 'common.search': '搜索', 'common.empty': '暂无内容。',
  'common.locked': '高级', 'common.getpremium': '获取高级会员', 'common.open': '打开', 'common.start': '开始', 'common.submit': '提交',
  'common.level': '等级', 'common.free': '免费', 'common.demo': '演示', 'common.error': '出错了。', 'common.fullscreen': '全屏',
  'common.download': '下载', 'common.close': '关闭', 'common.yes': '是', 'common.no': '否',
  'dash.dailyChinese': '每天向中文迈进一步。', 'dash.continue': '从这里继续学习。', 'dash.days': '天', 'dash.record': '纪录：', 'dash.reviewWords': '词汇复习', 'dash.activeGoals': '进行中的目标', 'dash.yourPlan': '你的学习计划', 'dash.allPlan': '全部计划', 'dash.revision': '复习与巩固', 'dash.lesson': '学习课程', 'dash.membership': '会员', 'dash.premiumBenefit1': 'AI 老师与个性化讲解', 'dash.premiumBenefit2': '更多练习与视频课程', 'dash.premiumBenefit3': '更多学习功能', 'dash.wordDesc': '学习并复习新词。', 'dash.grammarDesc': '通过例句理解语法规则。', 'dash.listenDesc': '听力练习并检查理解。', 'dash.aiDesc': '向 AI 老师提问。',
  'dash.welcome': '欢迎回来', 'dash.due': '个单词待复习', 'dash.streak': '天连续学习', 'dash.xp': '经验值', 'dash.today': '今日计划',
  'dash.noplan': '还没有计划。请先做分级测试或生成学习路径。', 'dash.placement': '参加分级测试',
  'exam.internal': 'Сюэ Ханьюй 内部评估，不是官方 HSK 考试。',
  'premium.title': 'Сюэ Ханьюй 高级会员', 'premium.price': '30 天 49 TJS', 'premium.how': '点击按钮，通过 WhatsApp 发送付款凭证，管理员核实后开通高级会员。',
  'premium.active': '高级会员有效期至', 'premium.pending': '待处理申请', 'premium.whatsapp': '打开 WhatsApp',
  'lock.text': '此内容属于高级会员。',
};
const DICTS: Record<Lang, Dict> = { en, ru, tg, zh };

let lang: Lang = ((): Lang => {
  try { const s = localStorage.getItem('hy.lang'); if (s && s in DICTS) return s as Lang; } catch { /* ignore */ }
  return 'en';
})();
const subs = new Set<() => void>();
export function setLang(l: Lang) {
  lang = l;
  try { localStorage.setItem('hy.lang', l); } catch { /* ignore */ }
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  subs.forEach((s) => s());
}
export const getLang = () => lang;

export function translate(l: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = DICTS[l][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
export function useLang(): Lang { return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => lang); }
export function useT() { const l = useLang(); return (key: string, vars?: Record<string, string | number>) => translate(l, key, vars); }

export type I18nText = Partial<Record<Lang, string>> | null | undefined;
/** Pick a localized value from a jsonb {tg,ru,en,zh} field with fallbacks. */
export function tr(v: I18nText, l: Lang = lang): string {
  if (!v) return '';
  return v[l] || v.en || v.ru || v.tg || v.zh || Object.values(v)[0] || '';
}
export function useTr() { const l = useLang(); return (v: I18nText) => tr(v, l); }
/** Learning content is authored in Chinese and must not follow the UI language. */
export function learningText(v: I18nText): string { return v?.zh ?? ''; }
export function useLearningText() { return (v: I18nText) => learningText(v); }
