import { useSyncExternalStore } from 'react';

export type Lang = 'tg' | 'ru' | 'zh';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'ru', label: 'Русский' }, { code: 'tg', label: 'Тоҷикӣ' }, { code: 'zh', label: '中文' },
];
type Dict = Record<string, string>;

// UI strings. Tajik/Russian/Chinese were drafted by the developer and should be reviewed by native speakers.
const ru: Dict = {
  'gate.title': 'Этот модуль входит в Premium',
  'gate.body': 'Практика письма и говорения доступна студентам Premium, пока подписка активна.',
  'premium.alif': 'Оплата на номер Alif Mobi',
  'premium.step1': 'Нажмите кнопку — откроется WhatsApp с вашим кодом заявки.',
  'premium.step2': 'Оплатите 49 TJS на Alif Mobi: 757543300.',
  'premium.step3': 'Отправьте чек об оплате в WhatsApp.',
  'premium.step4': 'Администратор проверит чек и активирует Premium на 30 дней с момента активации.',
  
  'recommended.note': 'Рекомендуемый уровень — не подтверждённый. Пройдите уроки и сдайте итоговый экзамен каждого уровня, чтобы открыть следующий.',
  'nav.notifications': 'Уведомления', 'nav.experiencePoints': 'Очки опыта', 'nav.mainNavigation': 'Главная навигация', 'nav.mobileTabs': 'Мобильная навигация',
  'vocab.spaced': 'Интервальное повторение: слова возвращаются к повторению перед тем, как вы их забудете.', 'vocab.review': 'Повторение', 'vocab.browse': 'Все слова', 'vocab.lists': 'Мои списки', 'vocab.favorites': 'Избранное', 'vocab.scheduled': 'слов запланировано', 'vocab.mastered': 'выучено', 'vocab.reviewedSession': 'повторено за занятие', 'vocab.nothingDue': '🎉 Сейчас нет слов для повторения. Добавьте слова из уроков или откройте раздел «Все слова».', 'vocab.relearning': 'повторное изучение', 'vocab.again': 'Снова', 'vocab.hard': 'Сложно', 'vocab.good': 'Хорошо', 'vocab.easy': 'Легко', 'vocab.showAnswer': 'Показать ответ', 'vocab.nextReview': 'Следующее повторение', 'vocab.addCard': 'Добавить в карточки', 'vocab.writeCharacter': 'Прописывание иероглифа', 'vocab.noStrokes': 'Порядок написания черт пока не добавлен.', 'vocab.writeHint': 'Пишите пальцем или мышью:', 'vocab.filter': 'Поиск слов…', 'vocab.noWords': 'Для этого уровня пока нет опубликованных слов.', 'vocab.addedList': 'Добавлено в список', 'vocab.addToList': 'Добавить в список', 'vocab.newList': 'Название нового списка', 'vocab.createList': 'Создать список', 'vocab.noLists': 'Личных списков пока нет.', 'vocab.selectList': 'Выберите список.', 'vocab.noFavorites': 'Избранных слов пока нет.',
  'nav.group.navigation': 'Навигация', 'nav.group.learning': 'Обучение', 'nav.group.rewards': 'Награды', 'nav.group.pro': 'Возможности Pro', 'nav.proPractice': 'Дополнительные тесты Pro', 'nav.group.practice': 'Практика', 'nav.group.culture': 'Китайская культура', 'nav.group.personal': 'Личное', 'nav.group.workspace': 'Учебное пространство', 'nav.group.all': 'Все разделы',
  'nav.home': 'Главная', 'nav.login': 'Войти', 'nav.register': 'Регистрация', 'nav.logout': 'Выйти', 'nav.admin': 'Админ',
  'library.subtitle': 'Книги, адаптированные тексты и учебные PDF по уровням HSK.', 'library.search': 'Поиск книг…', 'library.empty': 'В библиотеке пока нет опубликованных материалов.', 'nav.library': 'Библиотека', 'nav.dashboard': 'Панель', 'nav.path': 'Путь обучения', 'nav.courses': 'Курсы', 'nav.vocabulary': 'Словарный запас', 'nav.grammar': 'Грамматика',
  'nav.listening': 'Аудирование', 'nav.speaking': 'Говорение', 'nav.reading': 'Чтение', 'nav.writing': 'Письмо', 'nav.exams': 'Практика и экзамены',
  'dict.searchHint': 'Поиск по китайскому слову, Pinyin или значению.', 'dict.searchPlaceholder': '你好 / nihao / привет', 'dict.allLevels': 'Все уровни', 'dict.notFound': 'Слово не найдено.',
  'nav.homework': 'Домашние задания', 'nav.adminChat': 'Чат с администратором', 'nav.badgeShop': 'Магазин значков', 'nav.weeklyPlan': 'План на неделю', 'nav.achievements': 'Достижения', 'nav.progress': 'Прогресс', 'nav.mistakes': 'Журнал ошибок', 'nav.dailyChallenge': 'Ежедневное задание', 'nav.dictionary': 'Словарь', 'nav.characters': 'Иероглифы 汉字', 'nav.videos': 'Видеоуроки', 'nav.rewards': 'Магазин наград',
  'nav.culture': 'Китайская культура', 'nav.goals': 'Личные цели', 'nav.calendar': 'Календарь', 'nav.reminders': 'Умные напоминания',
  'nav.stats': 'Статистика', 'nav.profile': 'Профиль', 'nav.community': 'Сообщество', 'nav.certificates': 'Сертификаты', 'nav.settings': 'Настройки',
  'nav.completed': 'Пройденные уровни', 'nav.premium': 'Premium', 'nav.leaderboard': 'Рейтинг', 'nav.more': 'Ещё',
  'hero.title': 'Учите китайский по системе HSK', 'hero.sub': 'Понятный путь от HSK 1 до HSK 6: уроки, презентации, экзамены и учебное сообщество — на таджикском, русском, английском и китайском.',
  'hero.cta': 'Начать обучение', 'hero.cta2': 'У меня есть аккаунт',
  'home.f1': 'Последовательный путь HSK 1–6', 'home.f1d': 'Пройдите уроки, сдайте итоговый экзамен (70%) и откройте следующий уровень.',
  'home.f2': 'Входной тест', 'home.f2d': '40 вопросов по аудированию, чтению, письму и лексике — чтобы определить стартовый уровень.',
  'home.f3': 'Путь обучения', 'home.f3d': 'Структурированный учебный план по вашему уровню и прогрессу.',
  'home.f4': 'Слайды и видео', 'home.f4d': 'Презентации к каждой теме и видеоуроки.',
  'home.f5': 'Интервальные повторения', 'home.f5d': 'Слова возвращаются, когда вы вот-вот их забудете.',
  'home.f6': 'Цели и серии', 'home.f6d': 'XP, серии дней, значки и рейтинги мотивируют учиться.',
  'home.premium': 'Premium', 'home.premiumd': '49 TJS / 30 дней — все видеоуроки и домашние задания. Оплата вручную через WhatsApp.',
  'home.notice': 'Тесты и сертификаты Сюэ Ханьюй внутренние и не являются официальными экзаменами или сертификатами HSK.',
  'auth.email': 'Эл. почта', 'auth.password': 'Пароль', 'auth.name': 'Ваше имя', 'auth.login': 'Войти', 'auth.register': 'Создать аккаунт',
  'auth.forgot': 'Забыли пароль?', 'auth.reset': 'Отправить ссылку', 'auth.newpass': 'Новый пароль', 'auth.save': 'Сохранить пароль',
  'auth.noacc': 'Нет аккаунта?', 'auth.haveacc': 'Уже есть аккаунт?', 'auth.check': 'Проверьте почту, подтвердите аккаунт и войдите.',
  'auth.sent': 'Если адрес существует, ссылка отправлена.', 'auth.minpass': 'Минимум 10 символов.',
  'auth.loadError': 'Не удалось загрузить профиль.', 'auth.loadHelp': 'Проверьте подключение и попробуйте снова. Если ошибка повторяется, обратитесь к администратору.', 'auth.tryAgain': 'Повторить загрузку', 'auth.signOut': 'Выйти из аккаунта',
  'common.loading': 'Загрузка…', 'common.save': 'Сохранить', 'common.cancel': 'Отмена', 'common.delete': 'Удалить', 'common.edit': 'Изменить', 'common.add': 'Добавить',
  'common.back': 'Назад', 'common.next': 'Далее', 'common.prev': 'Назад', 'common.search': 'Поиск', 'common.empty': 'Пока пусто.',
  'common.locked': 'Premium', 'common.getpremium': 'Получить Premium', 'common.open': 'Открыть', 'common.start': 'Начать', 'common.submit': 'Отправить',
  'common.level': 'Уровень', 'common.free': 'Бесплатно', 'common.demo': 'ДЕМО', 'common.error': 'Что-то пошло не так.', 'common.fullscreen': 'Во весь экран',
  'common.download': 'Скачать', 'common.close': 'Закрыть', 'common.yes': 'Да', 'common.no': 'Нет',
  'homeDash.welcome': 'Добро пожаловать', 'homeDash.titlePath': 'Ваш путь изучения китайского', 'homeDash.titleStart': 'Начните со своего уровня', 'homeDash.pathDescription': 'Ваш план составлен по результатам теста. Изучайте материалы и выполняйте упражнения по порядку.', 'homeDash.startDescription': 'Сначала определите свой уровень китайского языка. Система проверит результат и составит индивидуальный план обучения.', 'homeDash.determine': 'Определить мой уровень китайского →', 'homeDash.continue': 'Продолжить обучение →', 'homeDash.viewPath': 'Посмотреть план →', 'homeDash.fullPath': 'Полный план', 'homeDash.level': 'Определённый уровень', 'homeDash.videoPlan': 'Видео в плане', 'homeDash.subscription': 'Статус подписки', 'homeDash.premiumActive': 'Premium активен', 'homeDash.learningPath': 'Путь обучения', 'homeDash.learningVideos': 'Учебные видео', 'homeDash.all': 'Все →', 'homeDash.noVideos': 'Для этого уровня пока не опубликованы видео. Администратор сможет добавить их позже.', 'homeDash.completed': 'Завершено', 'homeDash.begin': 'Начать', 'homeDash.inPlan': 'В плане', 'homeDash.howStart': 'Как начать обучение?', 'homeDash.step1': 'Пройдите тест на определение уровня китайского языка.', 'homeDash.step2': 'Система определит ваш уровень HSK 1–6.', 'homeDash.step3': 'На основе результата будет создан индивидуальный план обучения.', 'homeDash.step4': 'Последовательно изучайте видео, словарь и упражнения.', 'homeDash.vocabulary': 'Словарь', 'homeDash.listening': 'Аудирование', 'homeDash.ranking': 'Рейтинг', 'homeDash.profile': 'Профиль', 'homeDash.retry': 'Повторить попытку',
  'dash.dailyChinese': 'Делайте шаг к китайскому каждый день.', 'dash.continue': 'Продолжайте обучение отсюда.', 'dash.days': 'дней', 'dash.record': 'Рекорд:', 'dash.reviewWords': 'Повторение слов', 'dash.activeGoals': 'Активные цели', 'dash.yourPlan': 'ВАШ ПЛАН', 'dash.allPlan': 'Весь план', 'dash.revision': 'Повторение и закрепление', 'dash.lesson': 'Учебный урок', 'dash.membership': 'ПОДПИСКА', 'dash.premiumBenefit1': 'Письменная и устная практика с проверкой преподавателя', 'dash.premiumBenefit2': 'Расширенная практика и видеоуроки', 'dash.premiumBenefit3': 'Больше возможностей обучения', 'dash.wordDesc': 'Изучайте и повторяйте новые слова.', 'dash.grammarDesc': 'Понимайте правила на примерах.', 'dash.listenDesc': 'Слушайте и проверяйте понимание.', 'dash.pathDesc': 'Следуйте своему учебному плану.',
  'dash.welcome': 'С возвращением', 'dash.due': 'слов к повторению', 'dash.streak': 'дней подряд', 'dash.xp': 'XP', 'dash.today': 'План на сегодня',
  'dash.noplan': 'Плана пока нет. Пройдите входной тест или создайте путь обучения.', 'dash.placement': 'Пройти входной тест',
  'exam.internal': 'Внутренняя оценка Сюэ Ханьюй — не официальный экзамен HSK.',
  'premium.title': 'Сюэ Ханьюй Premium', 'premium.price': '49 TJS на 30 дней', 'premium.how': 'Нажмите кнопку, отправьте чек в WhatsApp — администратор проверит оплату и активирует Premium.',
  'premium.active': 'Premium активен до', 'premium.pending': 'Ожидающие заявки', 'premium.whatsapp': 'Открыть WhatsApp',
  'lock.text': 'Этот материал входит в Premium.',
  'home.banner': "Китайский язык — ключ к новым возможностям!",
  'home.determine': "Определить уровень",
  'home.startLesson': "Начать урок",
  'home.library': "Библиотека",
  'home.progress': "Ваш прогресс",
  'home.details': "Подробнее →",
  'home.advancement': "Прогресс",
  'home.collected': "Набрано",
  'home.level': "Уровень",
  'home.activity': "Активность",
  'home.functions': "Основные разделы",
  'home.allSections': "Все разделы →",
  'home.libraryDesc': "Учебные материалы",
  'home.videos': "Видеоуроки",
  'home.videoDesc': "Интерактивное обучение",
  'home.listening': "Аудирование",
  'home.audioDesc': "Тексты и аудио",
  'home.reading': "Чтение",
  'home.readingDesc': "Тексты по уровню",
  'home.writing': "Письмо",
  'home.writingDesc': "Упражнения и задания",
  'home.tests': "Тесты",
  'home.testsDesc': "Проверка вашего уровня",
  'home.rating': "Рейтинг",
  'home.ratingDesc': "Соревнуйтесь с другими",
  'home.calendar': "Календарь",
  'home.calendarDesc': "План обучения",
  'home.todayGoal': "Ваша цель на сегодня:",
  'home.learnWords': "Выучите 10 новых китайских слов!",
  'home.start': "Начать →",
  'home.premiumActive': "Premium активен",
  'home.premiumDesc': "Дополнительные возможности для обучения",
  'home.manage': "Управление",
  'home.studentRating': "Рейтинг студентов",
  'home.seeAll': "Все участники →",
  'home.yourPlace': "Ваше место:",
  'home.knowledgeLibrary': "Библиотека знаний",
  'home.knowledgeDesc': "Учебные материалы для расширения знаний",
  'home.days': "дн.",
  'home.rank': "Место",
};
const tg: Dict = {
  'gate.title': 'Ин модул ба Premium дохил мешавад',
  'gate.body': 'Машқҳои Навиштан ва Гуфтан барои донишҷӯёни Premium то замони фаъол будани обуна дастрасанд. Шумо метавонед имкониятҳои Premium-ро дар ин ҷо бинед.',
  'premium.alif': 'Пардохт ба рақами Alif Mobi',
  'premium.step1': 'Тугмаро пахш кунед — WhatsApp бо рамзи дархости шумо мекушояд.',
  'premium.step2': '49 TJS-ро ба Alif Mobi пардохт кунед: 757543300.',
  'premium.step3': 'Квитансияи пардохтро дар WhatsApp фиристед.',
  'premium.step4': 'Администратор квитансияро месанҷад ва Premium-ро барои 30 рӯз аз лаҳзаи фаъолкунӣ фаъол мекунад.',
  
  'recommended.note': 'Сатҳи тавсияшуда — тасдиқнашуда. Барои кушодани сатҳи навбатӣ дарсҳоро хонед ва имтиҳони ниҳоии ҳар сатҳро супоред.',
  'nav.notifications': 'Огоҳиномаҳо', 'nav.experiencePoints': 'Холҳои таҷриба', 'nav.mainNavigation': 'Паймоиши асосӣ', 'nav.mobileTabs': 'Паймоиши мобилӣ',
  'vocab.spaced': 'Такрори фосилавӣ: калимаҳо пеш аз фаромӯш шуданатон боз барои такрор пайдо мешаванд.', 'vocab.review': 'Такрор', 'vocab.browse': 'Ҳамаи калимаҳо', 'vocab.lists': 'Рӯйхатҳо', 'vocab.favorites': 'Дӯстдоштаҳо', 'vocab.scheduled': 'калима барои такрор', 'vocab.mastered': 'азхудшуда', 'vocab.reviewedSession': 'такроршуда дар ин машғулият', 'vocab.nothingDue': '🎉 Ҳоло калимае барои такрор нест. Аз дарсҳо калима илова кунед ё ҳамаи калимаҳоро бинед.', 'vocab.relearning': 'такрори дубора', 'vocab.again': 'Боз', 'vocab.hard': 'Душвор', 'vocab.good': 'Хуб', 'vocab.easy': 'Осон', 'vocab.showAnswer': 'Нишон додани ҷавоб', 'vocab.nextReview': 'Такрори навбатӣ', 'vocab.addCard': 'Ба карточка илова кардан', 'vocab.writeCharacter': 'Навиштани иероглиф', 'vocab.noStrokes': 'Тартиби хатҳои иероглиф ҳоло илова нашудааст.', 'vocab.writeHint': 'Бо ангушт ё муш нависед:', 'vocab.filter': 'Ҷустуҷӯи калимаҳо…', 'vocab.noWords': 'Барои ин сатҳ ҳоло калима нашр нашудааст.', 'vocab.addedList': 'Ба рӯйхат илова шуд', 'vocab.addToList': 'Илова ба рӯйхат', 'vocab.newList': 'Номи рӯйхати нав', 'vocab.createList': 'Сохтани рӯйхат', 'vocab.noLists': 'Ҳоло рӯйхати шахсӣ нест.', 'vocab.selectList': 'Рӯйхатро интихоб кунед.', 'vocab.noFavorites': 'Ҳоло калимаи дӯстдошта нест.',
  'nav.group.navigation': 'Паймоиш', 'nav.group.learning': 'Омӯзиш', 'nav.group.rewards': 'Мукофотҳо', 'nav.group.pro': 'Имкониятҳои Pro', 'nav.proPractice': 'Тестҳои иловагии Pro', 'nav.group.practice': 'Машқ', 'nav.group.culture': 'Фарҳанги чинӣ', 'nav.group.personal': 'Шахсӣ', 'nav.group.workspace': 'Муҳити омӯзиш', 'nav.group.all': 'Ҳамаи бахшҳо',
  'nav.home': 'Асосӣ', 'nav.login': 'Ворид шудан', 'nav.register': 'Сабти ном', 'nav.logout': 'Баромадан', 'nav.admin': 'Админ',
  'library.subtitle': 'Китобҳо, матнҳои мутобиқшуда ва PDF-и омӯзишӣ аз рӯйи сатҳи HSK.', 'library.search': 'Ҷустуҷӯи китоб…', 'library.empty': 'Ҳоло дар китобхона маводи нашршуда нест.', 'nav.library': 'Китобхона', 'nav.dashboard': 'Панел', 'nav.path': 'Роҳи омӯзиш', 'nav.courses': 'Курсҳо', 'nav.vocabulary': 'Луғат', 'nav.grammar': 'Грамматика',
  'nav.listening': 'Шунидан', 'nav.speaking': 'Гуфтан', 'nav.reading': 'Хондан', 'nav.writing': 'Навиштан', 'nav.exams': 'Машқ ва имтиҳонҳо',
  'dict.searchHint': 'Ҷустуҷӯ аз рӯи калимаи чинӣ, Pinyin ё маъно.', 'dict.searchPlaceholder': '你好 / nihao / салом / привет', 'dict.allLevels': 'Ҳамаи сатҳҳо', 'dict.notFound': 'Калима ёфт нашуд.',
  'nav.homework': 'Вазифаи хонагӣ', 'nav.adminChat': 'Чат бо администратор', 'nav.badgeShop': 'Мағозаи нишонаҳо', 'nav.weeklyPlan': 'Нақшаи ҳафтаина', 'nav.achievements': 'Дастовардҳо', 'nav.progress': 'Пешрафт', 'nav.mistakes': 'Дафтари хатогиҳо', 'nav.dailyChallenge': 'Санҷиши ҳаррӯза', 'nav.dictionary': 'Фарҳанг', 'nav.characters': 'Иероглифҳо 汉字', 'nav.videos': 'Дарсҳои видеоӣ', 'nav.rewards': 'Мағозаи мукофотҳо',
  'nav.culture': 'Фарҳанги Чин', 'nav.goals': 'Ҳадафҳои шахсӣ', 'nav.calendar': 'Тақвим', 'nav.reminders': 'Ёдраскунакҳо',
  'nav.stats': 'Омори шахсӣ', 'nav.profile': 'Профил', 'nav.community': 'Ҷомеа', 'nav.certificates': 'Сертификатҳо', 'nav.settings': 'Танзимот',
  'nav.completed': 'Сатҳҳои гузашта', 'nav.premium': 'Premium', 'nav.leaderboard': 'Рейтинг', 'nav.more': 'Бештар',
  'hero.title': 'Забони чиниро бо низоми HSK омӯзед', 'hero.sub': 'Роҳи возеҳ аз HSK 1 то HSK 6: дарсҳо, презентатсияҳо, имтиҳонҳо ва ҷомеаи омӯзишӣ — бо забонҳои тоҷикӣ, русӣ, англисӣ ва чинӣ.',
  'hero.cta': 'Оғози омӯзиш', 'hero.cta2': 'Ман аккаунт дорам',
  'home.f1': 'Роҳи пай дар пайи HSK 1–6', 'home.f1d': 'Дарсҳоро хонед, имтиҳони ниҳоиро (70%) супоред ва сатҳи навбатиро кушоед.',
  'home.f2': 'Санҷиши аввалия', 'home.f2d': '40 савол оид ба шунидан, хондан, навиштан ва луғат барои муайян кардани сатҳи оғоз.',
  'home.f3': 'Роҳи омӯзиш', 'home.f3d': 'Нақшаи омӯзиши сохторӣ аз рӯйи сатҳ ва пешрафти шумо.',
  'home.f4': 'Слайдҳо ва видео', 'home.f4d': 'Презентатсияҳо барои ҳар мавзӯъ ва дарсҳои видеоӣ.',
  'home.f5': 'Такрори фосилавӣ', 'home.f5d': 'Калимаҳо ҳамон вақт бармегарданд, ки наздик аст фаромӯш кунед.',
  'home.f6': 'Ҳадафҳо ва силсила', 'home.f6d': 'XP, силсилаи рӯзҳо, нишонҳо ва рейтинг шуморо ҳавасманд мекунанд.',
  'home.premium': 'Premium', 'home.premiumd': '49 TJS / 30 рӯз — ҳамаи видео-дарсҳо ва вазифаи хонагӣ. Пардохт дастӣ тавассути WhatsApp.',
  'home.notice': 'Санҷишҳо ва сертификатҳои Сюэ Ханьюй дохилӣ ҳастанд ва имтиҳон ё сертификати расмии HSK нестанд.',
  'auth.email': 'Почтаи электронӣ', 'auth.password': 'Рамз', 'auth.name': 'Номи шумо', 'auth.login': 'Ворид шудан', 'auth.register': 'Сохтани аккаунт',
  'auth.forgot': 'Рамзро фаромӯш кардед?', 'auth.reset': 'Фиристодани истинод', 'auth.newpass': 'Рамзи нав', 'auth.save': 'Захира кардани рамз',
  'auth.noacc': 'Аккаунт надоред?', 'auth.haveacc': 'Аллакай аккаунт доред?', 'auth.check': 'Почтаро санҷед, аккаунтро тасдиқ кунед ва ворид шавед.',
  'auth.sent': 'Агар суроға вуҷуд дошта бошад, истинод фиристода шуд.', 'auth.minpass': 'Ақаллан 10 аломат.',
  'auth.loadError': 'Профили шумо бор нашуд.', 'auth.loadHelp': 'Пайвасти интернетро санҷида, дубора кӯшиш кунед. Агар хато такрор шавад, ба администратор муроҷиат кунед.', 'auth.tryAgain': 'Аз нав бор кардан', 'auth.signOut': 'Баромадан аз аккаунт',
  'common.loading': 'Боргирӣ…', 'common.save': 'Захира', 'common.cancel': 'Бекор', 'common.delete': 'Нест кардан', 'common.edit': 'Таҳрир', 'common.add': 'Илова',
  'common.back': 'Бозгашт', 'common.next': 'Баъдӣ', 'common.prev': 'Қаблӣ', 'common.search': 'Ҷустуҷӯ', 'common.empty': 'Ҳоло холӣ аст.',
  'common.locked': 'Premium', 'common.getpremium': 'Гирифтани Premium', 'common.open': 'Кушодан', 'common.start': 'Оғоз', 'common.submit': 'Фиристодан',
  'common.level': 'Сатҳ', 'common.free': 'Ройгон', 'common.demo': 'ДЕМО', 'common.error': 'Хатогӣ рух дод.', 'common.fullscreen': 'Экрани пурра',
  'common.download': 'Боргирӣ', 'common.close': 'Пӯшидан', 'common.yes': 'Ҳа', 'common.no': 'Не',
  'homeDash.welcome': 'Хуш омадед', 'homeDash.titlePath': 'Роҳи омӯзиши забони чинии шумо', 'homeDash.titleStart': 'Аз сатҳи худ оғоз кунед', 'homeDash.pathDescription': 'Нақшаи шумо аз рӯйи натиҷаи санҷиш сохта шудааст. Мавод ва машқҳоро бо ҳамин тартиб омӯзед.', 'homeDash.startDescription': 'Аввал сатҳи забони чинии худро муайян кунед. Система натиҷаро месанҷад ва нақшаи омӯзиши шахсиро месозад.', 'homeDash.determine': 'Муайян кардани сатҳи забони чинии ман →', 'homeDash.continue': 'Идомаи омӯзиш →', 'homeDash.viewPath': 'Дидани нақша →', 'homeDash.fullPath': 'Нақшаи пурра', 'homeDash.level': 'Сатҳи муайяншуда', 'homeDash.videoPlan': 'Видеоҳои нақша', 'homeDash.subscription': 'Ҳолати обуна', 'homeDash.premiumActive': 'Premium фаъол', 'homeDash.learningPath': 'Роҳи омӯзиш', 'homeDash.learningVideos': 'Видеоҳои омӯзишӣ', 'homeDash.all': 'Ҳама →', 'homeDash.noVideos': 'Ҳоло барои ин сатҳ видео нашр нашудааст. Администратор метавонад баъдтар видео илова кунад.', 'homeDash.completed': 'Анҷом', 'homeDash.begin': 'Оғоз', 'homeDash.inPlan': 'Дар нақша', 'homeDash.howStart': 'Чӣ гуна омӯзишро оғоз кардан лозим?', 'homeDash.step1': 'Санҷиши муайян кардани сатҳи забони чиниро супоред.', 'homeDash.step2': 'Система сатҳи HSK 1–6-и шуморо муайян мекунад.', 'homeDash.step3': 'Аз рӯйи натиҷа нақшаи омӯзиши шахсӣ сохта мешавад.', 'homeDash.step4': 'Видеоҳо, луғат ва машқҳоро пайдарпай омӯзед.', 'homeDash.vocabulary': 'Луғат', 'homeDash.listening': 'Шунидан', 'homeDash.ranking': 'Рейтинг', 'homeDash.profile': 'Профил', 'homeDash.retry': 'Аз нав кӯшиш кардан',
  'dash.dailyChinese': 'Ҳар рӯз як қадам ба сӯи забони чинӣ.', 'dash.continue': 'Омӯзишро аз ҳамин ҷо идома диҳед.', 'dash.days': 'рӯз', 'dash.record': 'Рекорд:', 'dash.reviewWords': 'Такрори калимаҳо', 'dash.activeGoals': 'Ҳадафҳои фаъол', 'dash.yourPlan': 'НАҚШАИ ШУМО', 'dash.allPlan': 'Ҳамаи нақша', 'dash.revision': 'Такрор ва мустаҳкамкунӣ', 'dash.lesson': 'Дарси омӯзишӣ', 'dash.membership': 'УЗВИЯТ', 'dash.premiumBenefit1': 'Машқҳои Навиштан ва Гуфтан бо санҷиши омӯзгор', 'dash.premiumBenefit2': 'Машқҳои васеъ ва дарсҳои видеоӣ', 'dash.premiumBenefit3': 'Имкониятҳои бештари омӯзиш', 'dash.wordDesc': 'Калимаҳои навро омӯзед ва такрор кунед.', 'dash.grammarDesc': 'Қоидаҳоро бо мисолҳо фаҳмед.', 'dash.listenDesc': 'Гӯш кунед ва фаҳмиши худро бисанҷед.', 'dash.pathDesc': 'Аз рӯйи нақшаи омӯзиши шахсии худ пеш равед.',
  'dash.welcome': 'Хуш омадед', 'dash.due': 'калима барои такрор', 'dash.streak': 'рӯз пай дар пай', 'dash.xp': 'XP', 'dash.today': 'Нақшаи имрӯз',
  'dash.noplan': 'Ҳоло нақша нест. Санҷиши аввалияро супоред ё роҳи омӯзишро созед.', 'dash.placement': 'Супоридани санҷиши аввалия',
  'exam.internal': 'Баҳодиҳии дохилии Сюэ Ханьюй — имтиҳони расмии HSK нест.',
  'premium.title': 'Сюэ Ханьюй Premium', 'premium.price': '49 TJS барои 30 рӯз', 'premium.how': 'Тугмаро пахш кунед, квитансияи пардохтро тавассути WhatsApp фиристед; администратор пас аз санҷиш Premium-ро фаъол мекунад.',
  'premium.active': 'Premium фаъол то', 'premium.pending': 'Дархостҳои интизор', 'premium.whatsapp': 'Кушодани WhatsApp',
  'lock.text': 'Ин мавод ба Premium дохил мешавад.',
  'home.banner': "Забони чинӣ — калиди имкониятҳои нав!",
  'home.determine': "Муайян кардани сатҳ",
  'home.startLesson': "Оғози дарс",
  'home.library': "Китобхона",
  'home.progress': "Пешрафти шумо",
  'home.details': "Бинед тафсилот →",
  'home.advancement': "Пешравӣ",
  'home.collected': "Ҷамъшуда",
  'home.level': "Сатҳ",
  'home.activity': "Фаъолият",
  'home.functions': "Функсияҳои асосӣ",
  'home.allSections': "Ҳамаи бахшҳо →",
  'home.libraryDesc': "Маводҳои омӯзишӣ",
  'home.videos': "Видео дарсҳо",
  'home.videoDesc': "Омӯзиши интерактивӣ",
  'home.listening': "Гӯшкунӣ",
  'home.audioDesc': "Матнҳо ва аудио",
  'home.reading': "Хондан",
  'home.readingDesc': "Матнҳои мувофиқи сатҳ",
  'home.writing': "Навиштан",
  'home.writingDesc': "Машқҳо ва вазифаҳо",
  'home.tests': "Санҷишҳо",
  'home.testsDesc': "Санҷиши сатҳи шумо",
  'home.rating': "Рейтинг",
  'home.ratingDesc': "Оли шудан бо дигарон",
  'home.calendar': "Тақвим",
  'home.calendarDesc': "Нақшаи омӯзиш",
  'home.todayGoal': "Ҳадафи имрӯзи шумо:",
  'home.learnWords': "10 калимаи нави чиниро омӯзед!",
  'home.start': "Оғоз кардан →",
  'home.premiumActive': "Premium фаъол",
  'home.premiumDesc': "Имкониятҳои иловагӣ барои омӯзиш",
  'home.manage': "Идора кардан",
  'home.studentRating': "Рейтинги донишҷӯён",
  'home.seeAll': "Бинед ҳама →",
  'home.yourPlace': "Ҷойи шумо:",
  'home.knowledgeLibrary': "Китобхонаи донишӣ",
  'home.knowledgeDesc': "Маводҳои омӯзишӣ барои такмили дониш",
  'home.days': "рӯз",
  'home.rank': "Ҷой",
};
const zh: Dict = {
  'gate.title': '此模块属于高级会员',
  'gate.body': '写作和口语练习仅向有效高级会员开放。你可以在这里了解高级会员权益。',
  'premium.alif': '付款至 Alif Mobi 号码',
  'premium.step1': '点击按钮——WhatsApp 会带着你的申请码打开。',
  'premium.step2': '向 Alif Mobi 支付 49 TJS：757543300。',
  'premium.step3': '在 WhatsApp 中发送付款凭证。',
  'premium.step4': '管理员核实凭证后，从开通之日起为你开通 30 天高级会员。',
  
  'recommended.note': '推荐等级——并非已验证等级。完成课程并通过每一级的结业考试才能解锁下一级。',
  'nav.notifications': '通知', 'nav.experiencePoints': '经验值', 'nav.mainNavigation': '主导航', 'nav.mobileTabs': '移动导航',
  'vocab.spaced': '间隔重复：在你快要忘记单词时，系统会安排再次复习。', 'vocab.review': '复习', 'vocab.browse': '浏览词汇', 'vocab.lists': '我的词单', 'vocab.favorites': '收藏', 'vocab.scheduled': '个待复习词语', 'vocab.mastered': '已掌握', 'vocab.reviewedSession': '本次已复习', 'vocab.nothingDue': '🎉 现在没有需要复习的词语。请从课程中添加词语或浏览词汇。', 'vocab.relearning': '重新学习', 'vocab.again': '再来一次', 'vocab.hard': '困难', 'vocab.good': '良好', 'vocab.easy': '简单', 'vocab.showAnswer': '显示答案', 'vocab.nextReview': '下次复习', 'vocab.addCard': '添加到复习卡片', 'vocab.writeCharacter': '汉字书写练习', 'vocab.noStrokes': '暂未添加汉字笔顺。', 'vocab.writeHint': '用手指或鼠标书写：', 'vocab.filter': '搜索词汇…', 'vocab.noWords': '该等级暂时没有已发布的词汇。', 'vocab.addedList': '已添加到词单', 'vocab.addToList': '添加到词单', 'vocab.newList': '新词单名称', 'vocab.createList': '创建词单', 'vocab.noLists': '还没有个人词单。', 'vocab.selectList': '请选择词单。', 'vocab.noFavorites': '还没有收藏的词语。',
  'nav.group.navigation': '导航', 'nav.group.learning': '学习', 'nav.group.rewards': '奖励', 'nav.group.pro': 'Pro 功能', 'nav.proPractice': 'Pro 额外测试', 'nav.group.practice': '练习', 'nav.group.culture': '中国文化', 'nav.group.personal': '个人', 'nav.group.workspace': '学习空间', 'nav.group.all': '全部栏目',
  'nav.home': '首页', 'nav.login': '登录', 'nav.register': '注册', 'nav.logout': '退出', 'nav.admin': '管理',
  'library.subtitle': '按 HSK 等级整理的书籍、分级读物和学习 PDF。', 'library.search': '搜索书籍…', 'library.empty': '图书馆暂时没有已发布的资料。', 'nav.library': '图书馆', 'nav.dashboard': '学习面板', 'nav.path': '学习路径', 'nav.courses': '课程', 'nav.vocabulary': '词汇', 'nav.grammar': '语法',
  'nav.listening': '听力', 'nav.speaking': '口语', 'nav.reading': '阅读', 'nav.writing': '写作', 'nav.exams': '练习与考试',
  'dict.searchHint': '按中文词语、拼音或释义搜索。', 'dict.searchPlaceholder': '你好 / nihao / 中文释义', 'dict.allLevels': '全部等级', 'dict.notFound': '未找到词条。',
  'nav.homework': '作业', 'nav.adminChat': '管理员聊天', 'nav.weeklyPlan': '每周学习计划', 'nav.achievements': '成就', 'nav.progress': '进度', 'nav.mistakes': '错题本', 'nav.dailyChallenge': '每日挑战', 'nav.dictionary': '词典', 'nav.characters': '汉字', 'nav.videos': '视频课程', 'nav.rewards': '奖励商店',
  'nav.culture': '中国文化', 'nav.goals': '个人目标', 'nav.calendar': '日历', 'nav.reminders': '智能提醒',
  'nav.stats': '学习统计', 'nav.profile': '个人资料', 'nav.community': '社区', 'nav.certificates': '证书', 'nav.settings': '设置',
  'nav.completed': '已完成等级', 'nav.premium': '高级会员', 'nav.leaderboard': '排行榜', 'nav.more': '更多',
  'hero.title': '按 HSK 体系学中文', 'hero.sub': '从 HSK 1 到 HSK 6 的清晰路径：课程、演示文稿、考试和学习社区，支持塔吉克语、俄语、英语和中文。',
  'hero.cta': '开始学习', 'hero.cta2': '我已有账号',
  'home.f1': 'HSK 1–6 循序渐进', 'home.f1d': '学完课程，通过结业考试（70%），解锁下一级。',
  'home.f2': '分级测试', 'home.f2d': '听力、阅读、写作、词汇语法共 40 题，确定起始等级。',
  'home.f3': '学习路径', 'home.f3d': '根据你的水平和进度制定结构化学习计划。',
  'home.f4': '课件与视频', 'home.f4d': '每个主题都有演示文稿和视频课程。',
  'home.f5': '间隔复习', 'home.f5d': '在你快要忘记时让单词回来。',
  'home.f6': '目标与连续学习', 'home.f6d': '经验值、连续天数、徽章和排行榜让你坚持下去。',
  'home.premium': '高级会员', 'home.premiumd': '49 TJS / 30 天：全部视频课程和作业。通过 WhatsApp 手动付款。',
  'home.notice': 'Сюэ Ханьюй 的测试和证书为内部性质，不是官方 HSK 考试或证书。',
  'auth.email': '邮箱', 'auth.password': '密码', 'auth.name': '你的名字', 'auth.login': '登录', 'auth.register': '创建账号',
  'auth.forgot': '忘记密码？', 'auth.reset': '发送重置链接', 'auth.newpass': '新密码', 'auth.save': '保存密码',
  'auth.noacc': '没有账号？', 'auth.haveacc': '已有账号？', 'auth.check': '请查收邮件确认账号后再登录。',
  'auth.sent': '如果该地址存在，重置链接已发送。', 'auth.minpass': '至少 10 个字符。',
  'auth.loadError': '无法加载个人资料。', 'auth.loadHelp': '请检查网络连接并重试。如果问题仍然存在，请联系管理员。', 'auth.tryAgain': '重新加载', 'auth.signOut': '退出账号',
  'common.loading': '加载中…', 'common.save': '保存', 'common.cancel': '取消', 'common.delete': '删除', 'common.edit': '编辑', 'common.add': '添加',
  'common.back': '返回', 'common.next': '下一个', 'common.prev': '上一个', 'common.search': '搜索', 'common.empty': '暂无内容。',
  'common.locked': '高级', 'common.getpremium': '获取高级会员', 'common.open': '打开', 'common.start': '开始', 'common.submit': '提交',
  'common.level': '等级', 'common.free': '免费', 'common.demo': '演示', 'common.error': '出错了。', 'common.fullscreen': '全屏',
  'common.download': '下载', 'common.close': '关闭', 'common.yes': '是', 'common.no': '否',
  'homeDash.welcome': '欢迎', 'homeDash.titlePath': '你的中文学习路径', 'homeDash.titleStart': '从你的水平开始', 'homeDash.pathDescription': '系统已根据测试结果制定学习计划。请按顺序学习材料并完成练习。', 'homeDash.startDescription': '首先确定你的中文水平。系统会评估测试结果并制定个性化学习计划。', 'homeDash.determine': '确定我的中文水平 →', 'homeDash.continue': '继续学习 →', 'homeDash.viewPath': '查看学习计划 →', 'homeDash.fullPath': '完整计划', 'homeDash.level': '已确定等级', 'homeDash.videoPlan': '计划中的视频', 'homeDash.subscription': '会员状态', 'homeDash.premiumActive': 'Premium 已激活', 'homeDash.learningPath': '学习路径', 'homeDash.learningVideos': '学习视频', 'homeDash.all': '全部 →', 'homeDash.noVideos': '该等级暂未发布视频。管理员之后可以添加视频。', 'homeDash.completed': '已完成', 'homeDash.begin': '开始', 'homeDash.inPlan': '计划中', 'homeDash.howStart': '如何开始学习？', 'homeDash.step1': '参加中文水平测试。', 'homeDash.step2': '系统将确定你的 HSK 1–6 等级。', 'homeDash.step3': '系统将根据测试结果制定个人学习计划。', 'homeDash.step4': '按顺序学习视频、词汇和练习。', 'homeDash.vocabulary': '词汇', 'homeDash.listening': '听力', 'homeDash.ranking': '排行榜', 'homeDash.profile': '个人资料', 'homeDash.retry': '重试',
  'dash.dailyChinese': '每天向中文迈进一步。', 'dash.continue': '从这里继续学习。', 'dash.days': '天', 'dash.record': '纪录：', 'dash.reviewWords': '词汇复习', 'dash.activeGoals': '进行中的目标', 'dash.yourPlan': '你的学习计划', 'dash.allPlan': '全部计划', 'dash.revision': '复习与巩固', 'dash.lesson': '学习课程', 'dash.membership': '会员', 'dash.premiumBenefit1': '教师审核的写作和口语练习', 'dash.premiumBenefit2': '更多练习与视频课程', 'dash.premiumBenefit3': '更多学习功能', 'dash.wordDesc': '学习并复习新词。', 'dash.grammarDesc': '通过例句理解语法规则。', 'dash.listenDesc': '听力练习并检查理解。', 'dash.pathDesc': '按照个人学习计划继续学习。',
  'dash.welcome': '欢迎回来', 'dash.due': '个单词待复习', 'dash.streak': '天连续学习', 'dash.xp': '经验值', 'dash.today': '今日计划',
  'dash.noplan': '还没有计划。请先做分级测试或生成学习路径。', 'dash.placement': '参加分级测试',
  'exam.internal': 'Сюэ Ханьюй 内部评估，不是官方 HSK 考试。',
  'premium.title': 'Сюэ Ханьюй 高级会员', 'premium.price': '30 天 49 TJS', 'premium.how': '点击按钮，通过 WhatsApp 发送付款凭证，管理员核实后开通高级会员。',
  'premium.active': '高级会员有效期至', 'premium.pending': '待处理申请', 'premium.whatsapp': '打开 WhatsApp',
  'lock.text': '此内容属于高级会员。',
  'home.banner': "中文是通往新机遇的钥匙！",
  'home.determine': "测定等级",
  'home.startLesson': "开始课程",
  'home.library': "图书馆",
  'home.progress': "你的学习进度",
  'home.details': "查看详情 →",
  'home.advancement': "进度",
  'home.collected': "已获得",
  'home.level': "等级",
  'home.activity': "活跃天数",
  'home.functions': "主要功能",
  'home.allSections': "全部栏目 →",
  'home.libraryDesc': "学习资料",
  'home.videos': "视频课程",
  'home.videoDesc': "互动学习",
  'home.listening': "听力",
  'home.audioDesc': "文本与音频",
  'home.reading': "阅读",
  'home.readingDesc': "适合当前等级的文章",
  'home.writing': "写作",
  'home.writingDesc': "练习与作业",
  'home.tests': "测试",
  'home.testsDesc': "检查你的中文水平",
  'home.rating': "排行榜",
  'home.ratingDesc': "与其他学员一起进步",
  'home.calendar': "日历",
  'home.calendarDesc': "学习计划",
  'home.todayGoal': "今日目标：",
  'home.learnWords': "学习 10 个新的中文词语！",
  'home.start': "开始 →",
  'home.premiumActive': "高级会员已激活",
  'home.premiumDesc': "更多学习功能",
  'home.manage': "管理",
  'home.studentRating': "学员排行榜",
  'home.seeAll': "查看全部 →",
  'home.yourPlace': "你的排名：",
  'home.knowledgeLibrary': "知识图书馆",
  'home.knowledgeDesc': "提升知识水平的学习资料",
  'home.days': "天",
  'home.rank': "排名",
};
const DICTS: Record<Lang, Dict> = { ru, tg, zh };

let lang: Lang = ((): Lang => {
  try {
    const s = localStorage.getItem('hy.lang');
    // Previous builds defaulted every new browser to Tajik. Migrate that old default once.
    if (s === 'tg') { localStorage.setItem('hy.lang', 'ru'); return 'ru'; }
    if (s && s in DICTS) return s as Lang;
  } catch { /* ignore */ }
  return 'ru';
})();
const subs = new Set<() => void>();
if (typeof document !== 'undefined') document.documentElement.lang = lang;
export function setLang(l: Lang) {
  // Older accounts may still have the removed English locale saved in Supabase.
  // Normalize unsupported values before any component reads the dictionary.
  lang = Object.prototype.hasOwnProperty.call(DICTS, l) ? l : 'ru';
  try { localStorage.setItem('hy.lang', lang); } catch { /* ignore */ }
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  subs.forEach((s) => s());
}
export const getLang = () => lang;

export function translate(l: Lang, key: string, vars?: Record<string, string | number>): string {
  const safeLang: Lang = Object.prototype.hasOwnProperty.call(DICTS, l) ? l : 'ru';
  // Never leak Tajik fallback text into the Russian UI. Chinese may fall back to Russian.
  let s = DICTS[safeLang][key] ?? (safeLang === 'zh' ? ru[key] : safeLang === 'tg' ? ru[key] : undefined) ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

const ADMIN_RU: Record<string,string> = {
 'Dashboard':'Панель управления','Homepage banner':'Баннер главной страницы','Students':'Ученики','Direct chat':'Личный чат','Homework':'Домашние задания','Courses & HSK':'Курсы и HSK','Grammar':'Грамматика','Vocabulary':'Словарный запас','Dictionary & 汉字':'Словарь и иероглифы','Video lessons':'Видеоуроки','Library':'Библиотека','Culture':'Культура','Exercises & Exams':'Упражнения и экзамены','Presentations':'Презентации','Learning paths':'Учебные планы','Payments':'Платежи','Subscriptions':'Подписки','Community':'Сообщество','Analytics':'Аналитика','Content import':'Импорт материалов','Audit log':'Журнал действий','Rewards & Pro':'Награды и Pro','Settings':'Настройки',
 'Overview':'Обзор','Learning content':'Учебные материалы','Students & revenue':'Ученики и платежи','Reports & system':'Отчёты и система','Admin workspace':'Рабочая панель администратора','Super Admin':'Суперадминистратор','Student view':'Кабинет ученика','Administrator':'Администратор','Log out':'Выйти','Admin panel':'Панель администратора','CONTROL CENTER':'ЦЕНТР УПРАВЛЕНИЯ',
 'Name':'Имя','Email':'Электронная почта','HSK':'HSK','XP':'XP','Premium until':'Premium до','Joined':'Дата регистрации','When':'Дата','Action':'Действие','Entity':'Объект','Detail':'Подробности',
 'Student':'Ученик','Status':'Статус','Generated by':'Создано','Created':'Дата создания','Estimated level':'Предполагаемый уровень',
 'Banner visibility':'Видимость баннера','Turn the homepage hero banner on or off.':'Включите или выключите главный баннер на главной странице.','Enabled':'Включён','Image URL':'Ссылка на изображение','Small heading':'Небольшой заголовок','Main title':'Основной заголовок','Button text':'Текст кнопки','Subtitle':'Подзаголовок','Button link':'Ссылка кнопки','Image preview':'Предпросмотр изображения','Save banner':'Сохранить баннер','Saving…':'Сохранение…',
 'Direct admin chat':'Чат с администратором','Messages from active Pro students.':'Сообщения от активных пользователей Pro.','No messages yet.':'Сообщений пока нет.','Reply to student…':'Ответить ученику…','Send reply':'Отправить ответ',
 'Assignments':'Задания','Student submissions':'Работы учеников','Blueprints':'Структура экзамена','Questions':'Вопросы','Exercises':'Упражнения','Grading':'Проверка','HSK levels':'Уровни HSK','Courses':'Курсы','Units':'Разделы','Lessons':'Уроки','Dictionary':'Словарь','Characters':'Иероглифы','Books & items':'Книги и материалы','PDF files':'PDF-файлы','Reading texts':'Тексты для чтения','Culture articles':'Статьи о культуре','Culture text':'Тексты о культуре',
 'Search name or email':'Поиск по имени или почте','No open reports.':'Нет открытых жалоб.','Keep (dismiss)':'Оставить','Hide':'Скрыть','Remove':'Удалить','Verify & activate':'Проверить и активировать','Reject':'Отклонить','Revoke':'Отозвать','Analytics (last 30 days)':'Аналитика (последние 30 дней)','New students per day':'Новые ученики за день','Lessons completed per day':'Завершённые уроки за день','Attempts:':'Попытки:','Final exams graded:':'Проверено итоговых экзаменов:','pass rate:':'Процент сдачи:'
};
const ADMIN_TG: Record<string,string> = {
 'Dashboard':'Панели идоракунӣ','Homepage banner':'Баннери саҳифаи асосӣ','Students':'Хонандагон','Direct chat':'Чати мустақим','Homework':'Вазифаи хонагӣ','Courses & HSK':'Курсҳо ва HSK','Grammar':'Грамматика','Vocabulary':'Луғат','Dictionary & 汉字':'Фарҳанг ва иероглифҳо','Video lessons':'Дарсҳои видеоӣ','Library':'Китобхона','Culture':'Фарҳанг','Exercises & Exams':'Машқҳо ва имтиҳонҳо','Presentations':'Презентатсияҳо','Learning paths':'Роҳҳои омӯзиш','Payments':'Пардохтҳо','Subscriptions':'Обунаҳо','Community':'Ҷомеа','Analytics':'Таҳлил','Content import':'Воридоти мавод','Audit log':'Сабти амалҳо','Rewards & Pro':'Мукофотҳо ва Pro','Settings':'Танзимот',
 'Overview':'Шарҳи умумӣ','Learning content':'Маводи омӯзишӣ','Students & revenue':'Хонандагон ва пардохтҳо','Reports & system':'Ҳисобот ва система','Admin workspace':'Муҳити администратор','Super Admin':'Супер админ','Student view':'Намуди хонанда','Administrator':'Администратор','Log out':'Баромадан','Admin panel':'Панели админ',
 'Active Premium':'Premium-и фаъол','Pending payments':'Пардохтҳои интизор','Published lessons':'Дарсҳои нашршуда','Exam attempts (7d)':'Кӯшишҳои имтиҳон (7 рӯз)','Open reports':'Шикоятҳои кушода','Answers to grade':'Ҷавобҳои интизори санҷиш',
 'Name':'Ном','Email':'Почтаи электронӣ','Premium until':'Premium то','Joined':'Санаи сабт','When':'Сана','Action':'Амал','Entity':'Объект','Detail':'Тафсилот','Student':'Хонанда','Status':'Ҳолат','Generated by':'Сохта шуд','Created':'Санаи сохт','Estimated level':'Сатҳи тахминӣ',
 'Banner visibility':'Намоиши баннер','Turn the homepage hero banner on or off.':'Баннери асосии сайтро фаъол ё хомӯш кунед.','Enabled':'Фаъол','Image URL':'Пайванди тасвир','Small heading':'Сарлавҳаи хурд','Main title':'Сарлавҳаи асосӣ','Button text':'Матни тугма','Subtitle':'Зерсарлавҳа','Button link':'Пайванди тугма','Image preview':'Намоиши пешакии тасвир','Save banner':'Захира кардани баннер',
 'Direct admin chat':'Чат бо администратор','Messages from active Pro students.':'Паёмҳои хонандагони фаъоли Pro.','No messages yet.':'Ҳоло паём нест.','Reply to student…':'Ба хонанда ҷавоб диҳед…','Send reply':'Фиристодани ҷавоб',
 'Assignments':'Супоришҳо','Student submissions':'Корҳои хонандагон','Blueprints':'Сохтори имтиҳон','Questions':'Саволҳо','Exercises':'Машқҳо','Grading':'Санҷиш','HSK levels':'Сатҳҳои HSK','Courses':'Курсҳо','Units':'Қисмҳо','Lessons':'Дарсҳо','Dictionary':'Фарҳанг','Characters':'Иероглифҳо','Books & items':'Китобҳо ва мавод','PDF files':'Файлҳои PDF','Reading texts':'Матнҳои хониш','Culture articles':'Мақолаҳои фарҳангӣ','Culture text':'Матнҳои фарҳангӣ',
 'Search name or email':'Ҷустуҷӯ аз рӯйи ном ё почта','No open reports.':'Шикояти кушода нест.','Keep (dismiss)':'Боқӣ мондан','Hide':'Пинҳон кардан','Remove':'Нест кардан','Verify & activate':'Санҷидан ва фаъол кардан','Reject':'Рад кардан','Revoke':'Бекор кардан','Analytics (last 30 days)':'Таҳлил (30 рӯзи охир)','New students per day':'Хонандагони нав дар як рӯз','Lessons completed per day':'Дарсҳои анҷомшуда дар як рӯз','Attempts:':'Кӯшишҳо:','Final exams graded:':'Имтиҳонҳои ниҳоии санҷидашуда:','pass rate:':'Фоизи гузариш:'
};

const EXTRA_RU: Record<string,string> = {
 'All video lessons are Premium-only. Free students may receive a temporary XP unlock through Rewards Shop.':'Все видеоуроки доступны только Premium-подписчикам. Ученики бесплатного тарифа могут временно открыть видео за XP в магазине наград.',
 'Final exam pass mark is the confirmed 70% (setting exam.final.pass_percent).':'Подтверждённый проходной балл итогового экзамена — 70% (настройка exam.final.pass_percent).',
 'Homework assignments':'Домашние задания','All homework is Pro-only. Students submit text or a notebook photo; the next lesson unlocks after approval.':'Все домашние задания доступны только Pro. Ученики отправляют текстовый ответ или фото тетради; следующий урок открывается после проверки.',
 '15 settings and 8 access-policy defaults are placeholders (not confirmed). Review them in Settings before':'15 параметров и 8 правил доступа пока являются шаблонами и не подтверждены. Проверьте их в разделе «Настройки» перед применением.',
 'Paths are generated per student from placement results and progress. Rules (XP, placement accuracy) are configured in Settings.':'Учебные планы формируются индивидуально по результатам входного теста и прогрессу ученика. Правила (XP и точность теста) настраиваются в разделе «Настройки».',
 'Attach PPTX/PDF slide decks to lesson topics. Students view them inside the site.':'Прикрепляйте презентации PPTX/PDF к темам уроков. Ученики просматривают их на сайте.',
 'Not configured: PPTX→PDF converter. PPTX files are stored, but slides are only viewable once you also upload a PDF export (or configure the converter service). The feature stays disabled until the administrator sets it up (see README).':'Не настроен конвертер PPTX→PDF. Файлы PPTX сохраняются, но слайды можно просматривать только после загрузки PDF-версии или настройки сервиса конвертации. До настройки функция отключена (см. README).',
 'Select a lesson…':'Выберите урок…','No files yet.':'Файлов пока нет.','current':'текущий','old':'старый','Replace / add file (PPTX or PDF)':'Заменить / добавить файл (PPTX или PDF)','Upload PPTX or PDF':'Загрузить PPTX или PDF',
 'Content import':'Импорт материалов','Add curriculum from JSON or CSV. Nothing is imported unless you provide it — the platform ships with no official HSK content.':'Добавляйте учебные материалы из JSON или CSV. Импорт выполняется только после загрузки файла — официальные материалы HSK не включены.',
 'Content type':'Тип материала','File (.json or .csv)':'Файл (.json или .csv)','Download sample':'Скачать образец','Mark imported rows as DEMO (labelled and removable)':'Пометить импортированные записи как ДЕМО (их можно удалить)','CSV columns use dot notation for translations (translations.en) and JSON text for lists (examples). Imported rows are created as drafts; publish them in the matching admin page.':'В CSV используйте точечную запись для переводов (translations.en), а для списков (examples) — текст JSON. Импортированные записи создаются как черновики; опубликуйте их в соответствующем разделе админ-панели.',
 'Remove DEMO content':'Удалить ДЕМО-материалы','Deletes every course, lesson, vocabulary, exercise, presentation… that is marked DEMO.':'Удаляются все курсы, уроки, слова, упражнения и презентации, помеченные как ДЕМО.','Remove all DEMO content':'Удалить все ДЕМО-материалы',
 'Analytics (last 30 days)':'Аналитика (последние 30 дней)','New students per day':'Новые ученики за день','Lessons completed per day':'Завершённые уроки за день','Exams':'Экзамены','Attempts:':'Попытки:','Final exams graded:':'Проверено итоговых экзаменов:','pass rate:':'Процент сдачи:',
 'Community moderation':'Модерация сообщества','No open reports.':'Нет открытых жалоб.','reported:':'Жалоба:','Keep (dismiss)':'Оставить (отклонить жалобу)','Hide':'Скрыть','Remove':'Удалить',
 'Culture — articles':'Культура — статьи','Library — books & PDF':'Библиотека — книги и PDF','Upload only original or licensed learning materials. PDF files are stored privately and shown inside the site.':'Загружайте только оригинальные учебные материалы или материалы с лицензией. PDF-файлы хранятся в закрытом хранилище и доступны на сайте.',
 'permission denied for function user_is_premium':'Недостаточно прав для проверки статуса Premium. Проверьте права доступа к функции user_is_premium в базе данных.',

 'Direct admin chat':'Чат с администратором','Messages from active Pro students.':'Сообщения от активных пользователей Pro.','No messages yet.':'Сообщений пока нет.','Reply to student…':'Ответить ученику…','Send reply':'Отправить ответ',
 'Assignments':'Задания','Student submissions':'Работы учеников','Dashboard':'Панель управления','Students':'Ученики','Active Premium':'Активный Premium','Pending payments':'Ожидающие платежи','Published lessons':'Опубликованные уроки','Exam attempts (7d)':'Попытки экзамена (7 дней)','Open reports':'Открытые жалобы','Answers to grade':'Ответы на проверку',
 'Search name or email':'Поиск по имени или почте','Payments':'Платежи','Students pay via WhatsApp. Verify the receipt, then activate.':'Ученики оплачивают через WhatsApp. Проверьте квитанцию и активируйте подписку.',
 'Code':'Код','Amount':'Сумма','Requested':'Дата запроса','Starts':'Начало','Ends':'Окончание','Done':'Готово','Audit log':'Журнал действий','Append-only record of privileged actions.':'Журнал действий администраторов.','When':'Когда','Action':'Действие','Entity':'Объект','Detail':'Подробности',
 'Homework review':'Проверка домашних заданий','Review Pro student submissions and approve or request a revision.':'Проверяйте работы учеников Pro, одобряйте их или запрашивайте исправления.',
 'Feedback for the student (optional)…':'Комментарий ученику (необязательно)…','Homework approved':'Домашнее задание одобрено','Revision requested':'Запрошено исправление','Move up':'Переместить выше','Move down':'Переместить ниже','Uploading…':'Загрузка…','Replace / add file (PPTX or PDF)':'Заменить / добавить файл (PPTX или PDF)','Upload PPTX or PDF':'Загрузить PPTX или PDF','Edit presentation':'Изменить презентацию','New presentation':'Новая презентация','Title (中文)':'Заголовок (中文)','Description (中文)':'Описание (中文)','Lesson topic':'Тема урока','Access':'Доступ','Status':'Статус','Writing & speaking grading':'Проверка письма и говорения','Feedback to the student':'Комментарий ученику',
 'Rewards & Pro settings':'Настройки наград и Pro','Default XP price for video unlocks':'Стоимость временного открытия видео в XP','Duration of an XP video unlock in hours':'Срок открытия видео за XP (часы)','Enable daily login XP rewards':'Включить ежедневные награды за вход','XP reward for streak days 1 through 7; a missed day resets the streak':'Награды XP за дни 1–7; пропуск дня сбрасывает серию',
 'Write an answer or attach a photo of your notebook.':'Напишите ответ или прикрепите фото тетради.','Attach a JPG, PNG or WebP image up to 10 MB.':'Прикрепите изображение JPG, PNG или WebP размером до 10 МБ.','Homework submitted. The administrator will review it.':'Работа отправлена. Администратор проверит её.','Needs revision':'Требуется исправление','Write your answer here…':'Напишите ответ здесь…','Submitting…':'Отправка…','Resubmit homework':'Отправить исправленную работу','Submit homework':'Отправить задание','Chat with administrator':'Чат с администратором','Direct support is available to active Pro students.':'Личная поддержка доступна активным пользователям Pro.','Start a conversation with the administrator.':'Начните диалог с администратором.','Write a message…':'Напишите сообщение…','Send message':'Отправить сообщение',
 'New goal':'Новая цель','Pass HSK 2 final exam':'Сдать итоговый экзамен HSK 2','Deadline':'Срок','Active':'Активные','History':'История','No deadline':'Без срока','Add a task':'Добавить задачу','Previous month':'Предыдущий месяц','Next month':'Следующий месяц','Delete event':'Удалить событие',
 'Microphone is not available or permission was denied.':'Микрофон недоступен или доступ запрещён.','Record again':'Записать снова','Record':'Записать','Choose one':'Выберите один вариант','True / False':'Верно / неверно','Fill in':'Заполнить пропуск','Arrange':'Расположить по порядку','Short answer':'Краткий ответ','Dictation':'Диктант','Writing':'Письмо','Speaking':'Говорение','True':'Верно','False':'Неверно','Answer':'Ответ','Your text':'Ваш текст','No voice available on this device':'На этом устройстве нет доступного голоса','This exercise was not found or is not available on your plan.':'Упражнение не найдено или недоступно в вашем тарифе.',
 'Date':'Дата','Type':'Тип','Score':'Баллы','Result':'Результат','Placement test':'Входное тестирование','Your HSK level — unlocked:':'Ваш уровень HSK — открыт:','Recommended level:':'Рекомендуемый уровень:','(provisional)':'(предварительно)',
 'Groups':'Группы','Find learners':'Найти учеников','New post':'Новая публикация','Title':'Заголовок','Text':'Текст','Comment':'Комментарий','Write an answer…':'Напишите ответ…','Write a comment…':'Напишите комментарий…','Why are you reporting this? (min 3 characters)':'Почему вы отправляете жалобу? (не менее 3 символов)','Reported. Thank you.':'Жалоба отправлена. Спасибо.','Delete?':'Удалить?',
 'Unlock with XP':'Открыть за XP','Rewards Shop':'Магазин наград','Use XP to temporarily unlock one video lesson.':'Используйте XP, чтобы временно открыть один видеоурок.','This video is already included in your access.':'Это видео уже доступно в вашем тарифе.','This video is already unlocked.':'Это видео уже открыто.','Video unlocked temporarily.':'Видео временно открыто.','Not enough XP for this reward.':'Недостаточно XP для этой награды.','You already have one active video unlock. Wait until it expires.':'У вас уже есть одно активное открытие видео. Дождитесь его окончания.','Video lesson':'Видеоурок','Video completed':'Видео завершено','Not found':'Не найдено'
};
const EXTRA_TG: Record<string,string> = {
 'All video lessons are Premium-only. Free students may receive a temporary XP unlock through Rewards Shop.':'Ҳамаи дарсҳои видеоӣ танҳо барои Premium дастрасанд. Хонандагони ройгон метавонанд видеоро бо XP аз Мағозаи мукофотҳо муваққатан кушоянд.',
 'Final exam pass mark is the confirmed 70% (setting exam.final.pass_percent).':'Холи гузариши имтиҳони ниҳоӣ 70% тасдиқ шудааст (танзими exam.final.pass_percent).',
 'Homework assignments':'Вазифаҳои хонагӣ','All homework is Pro-only. Students submit text or a notebook photo; the next lesson unlocks after approval.':'Ҳамаи вазифаҳои хонагӣ танҳо барои Pro дастрасанд. Хонандагон ҷавоби хаттӣ ё акси дафтарро мефиристанд; дарси навбатӣ баъди қабул кушода мешавад.',
 '15 settings and 8 access-policy defaults are placeholders (not confirmed). Review them in Settings before':'15 танзимот ва 8 қоидаи дастрасӣ ҳоло намунавӣ буда, тасдиқ нашудаанд. Пеш аз истифода онҳоро дар бахши Танзимот санҷед.',
 'Paths are generated per student from placement results and progress. Rules (XP, placement accuracy) are configured in Settings.':'Нақшаи омӯзиш барои ҳар хонанда аз рӯйи натиҷаи санҷиши сатҳ ва пешрафт сохта мешавад. Қоидаҳо (XP ва дақиқии санҷиши сатҳ) дар Танзимот муайян мешаванд.',
 'Attach PPTX/PDF slide decks to lesson topics. Students view them inside the site.':'Презентатсияҳои PPTX/PDF-ро ба мавзӯъҳои дарс замима кунед. Хонандагон онҳоро дар дохили сайт мебинанд.',
 'Not configured: PPTX→PDF converter. PPTX files are stored, but slides are only viewable once you also upload a PDF export (or configure the converter service). The feature stays disabled until the administrator sets it up (see README).':'Табдилдиҳандаи PPTX→PDF танзим нашудааст. Файлҳои PPTX нигоҳ дошта мешаванд, аммо слайдҳоро танҳо баъди бор кардани нусхаи PDF ё танзими хизматрасонии табдилдиҳӣ дидан мумкин аст. То танзим шудан ин функсия ғайрифаъол мемонад (README-ро бинед).',
 'Select a lesson…':'Дарсро интихоб кунед…','No files yet.':'Ҳоло файл нест.','current':'ҷорӣ','old':'кӯҳна','Replace / add file (PPTX or PDF)':'Иваз ё илова кардани файл (PPTX ё PDF)','Upload PPTX or PDF':'Бор кардани PPTX ё PDF',
 'Content import':'Воридоти мавод','Add curriculum from JSON or CSV. Nothing is imported unless you provide it — the platform ships with no official HSK content.':'Маводи таълимиро аз JSON ё CSV илова кунед. Бе бор кардани файл чизе ворид намешавад — дар платформа маводи расмии HSK пешакӣ ҷой дода нашудааст.',
 'Content type':'Навъи мавод','File (.json or .csv)':'Файл (.json ё .csv)','Download sample':'Боргирии намуна','Mark imported rows as DEMO (labelled and removable)':'Сабтҳои воридшударо ҳамчун ДЕМО қайд кунед (онҳоро нест кардан мумкин аст)','CSV columns use dot notation for translations (translations.en) and JSON text for lists (examples). Imported rows are created as drafts; publish them in the matching admin page.':'Дар CSV барои тарҷумаҳо шакли нуқтадор (translations.en) ва барои рӯйхатҳо (examples) матни JSON-ро истифода баред. Сабтҳои воридшуда ҳамчун лоиҳа сохта мешаванд; онҳоро дар бахши мувофиқи админ нашр кунед.',
 'Remove DEMO content':'Нест кардани маводи ДЕМО','Deletes every course, lesson, vocabulary, exercise, presentation… that is marked DEMO.':'Ҳамаи курсҳо, дарсҳо, калимаҳо, машқҳо ва презентатсияҳои бо нишони ДЕМО ҳазф мешаванд.','Remove all DEMO content':'Ҳамаи маводи ДЕМО-ро нест кардан',
 'Analytics (last 30 days)':'Таҳлил (30 рӯзи охир)','New students per day':'Хонандагони нав дар як рӯз','Lessons completed per day':'Дарсҳои анҷомшуда дар як рӯз','Exams':'Имтиҳонҳо','Attempts:':'Кӯшишҳо:','Final exams graded:':'Имтиҳонҳои ниҳоии санҷидашуда:','pass rate:':'Фоизи гузариш:',
 'Community moderation':'Назорати ҷомеа','No open reports.':'Шикояти кушода нест.','reported:':'Шикоят:','Keep (dismiss)':'Боқӣ мондан (рад кардани шикоят)','Hide':'Пинҳон кардан','Remove':'Нест кардан',
 'Culture — articles':'Фарҳанг — мақолаҳо','Library — books & PDF':'Китобхона — китобҳо ва PDF','Upload only original or licensed learning materials. PDF files are stored privately and shown inside the site.':'Танҳо маводи омӯзишии аслӣ ё дорои иҷозатномаро бор кунед. Файлҳои PDF дар анбори хусусӣ нигоҳ дошта шуда, дар дохили сайт нишон дода мешаванд.',
 'permission denied for function user_is_premium':'Барои санҷидани ҳолати Premium иҷозат кофӣ нест. Иҷозатҳои функсияи user_is_premium-ро дар база санҷед.',

 'Direct admin chat':'Чати мустақим бо администратор','Messages from active Pro students.':'Паёмҳои хонандагони фаъоли Pro.','No messages yet.':'Ҳоло паём нест.','Reply to student…':'Ба хонанда ҷавоб диҳед…','Send reply':'Фиристодани ҷавоб',
 'Assignments':'Супоришҳо','Student submissions':'Корҳои хонандагон','Dashboard':'Панели идоракунӣ','Students':'Хонандагон','Active Premium':'Premium-и фаъол','Pending payments':'Пардохтҳои интизор','Published lessons':'Дарсҳои нашршуда','Exam attempts (7d)':'Кӯшишҳои имтиҳон (7 рӯз)','Open reports':'Ҳисоботҳои кушода','Answers to grade':'Ҷавобҳои интизори санҷиш',
 'Search name or email':'Ҷустуҷӯ аз рӯйи ном ё почта','Payments':'Пардохтҳо','Students pay via WhatsApp. Verify the receipt, then activate.':'Хонандагон тавассути WhatsApp пардохт мекунанд. Расидро санҷида, обунаро фаъол кунед.',
 'Code':'Рамз','Amount':'Маблағ','Requested':'Санаи дархост','Starts':'Оғоз','Ends':'Анҷом','Done':'Тайёр','Audit log':'Сабти амалҳо','Append-only record of privileged actions.':'Сабти амалҳои администратор.','When':'Кай','Action':'Амал','Entity':'Объект','Detail':'Тафсилот',
 'Homework review':'Санҷиши вазифаи хонагӣ','Review Pro student submissions and approve or request a revision.':'Корҳои хонандагони Pro-ро санҷед, қабул кунед ё барои ислоҳ баргардонед.',
 'Feedback for the student (optional)…':'Шарҳ барои хонанда (ихтиёрӣ)…','Homework approved':'Вазифаи хонагӣ қабул шуд','Revision requested':'Ислоҳ талаб карда шуд','Move up':'Ба боло гузарондан','Move down':'Ба поён гузарондан','Uploading…':'Бор шуда истодааст…','Replace / add file (PPTX or PDF)':'Иваз ё илова кардани файл (PPTX ё PDF)','Upload PPTX or PDF':'Бор кардани PPTX ё PDF','Edit presentation':'Таҳрири презентатсия','New presentation':'Презентатсияи нав','Title (中文)':'Сарлавҳа (中文)','Description (中文)':'Тавсиф (中文)','Lesson topic':'Мавзӯи дарс','Access':'Дастрасӣ','Status':'Ҳолат','Writing & speaking grading':'Санҷиши навиштан ва гуфтор','Feedback to the student':'Шарҳ барои хонанда',
 'Rewards & Pro settings':'Танзимоти мукофотҳо ва Pro','Default XP price for video unlocks':'Нархи кушодани видео бо XP','Duration of an XP video unlock in hours':'Муҳлати кушодани видео бо XP (соат)','Enable daily login XP rewards':'Фаъол кардани мукофоти ҳаррӯзаи воридшавӣ','XP reward for streak days 1 through 7; a missed day resets the streak':'Мукофоти XP барои рӯзҳои 1 то 7; бо гузаштани як рӯз силсила аз нав оғоз мешавад',
 'Write an answer or attach a photo of your notebook.':'Ҷавоб нависед ё акси дафтарро замима кунед.','Attach a JPG, PNG or WebP image up to 10 MB.':'Акси JPG, PNG ё WebP то 10 МБ замима кунед.','Homework submitted. The administrator will review it.':'Вазифа фиристода шуд. Администратор онро месанҷад.','Needs revision':'Ислоҳ лозим аст','Write your answer here…':'Ҷавоби худро ин ҷо нависед…','Submitting…':'Фиристода шуда истодааст…','Resubmit homework':'Аз нав фиристодани вазифа','Submit homework':'Фиристодани вазифа','Chat with administrator':'Чат бо администратор','Direct support is available to active Pro students.':'Дастгирии мустақим барои хонандагони фаъоли Pro дастрас аст.','Start a conversation with the administrator.':'Суҳбатро бо администратор оғоз кунед.','Write a message…':'Паём нависед…','Send message':'Фиристодани паём',
 'New goal':'Ҳадафи нав','Pass HSK 2 final exam':'Супоридани имтиҳони ниҳоии HSK 2','Deadline':'Муҳлат','Active':'Фаъол','History':'Таърих','No deadline':'Бе муҳлат','Add a task':'Илова кардани вазифа','Previous month':'Моҳи гузашта','Next month':'Моҳи оянда','Delete event':'Нест кардани чорабинӣ',
 'Microphone is not available or permission was denied.':'Микрофон дастрас нест ё иҷозат дода нашуд.','Record again':'Аз нав сабт кардан','Record':'Сабт кардан','Choose one':'Як ҷавобро интихоб кунед','True / False':'Дуруст / нодуруст','Fill in':'Ҷойи холиро пур кунед','Arrange':'Ба тартиб гузоштан','Short answer':'Ҷавоби кӯтоҳ','Dictation':'Имло','Writing':'Навиштан','Speaking':'Гуфтор','True':'Дуруст','False':'Нодуруст','Answer':'Ҷавоб','Your text':'Матни шумо','No voice available on this device':'Дар ин дастгоҳ овоз дастрас нест','This exercise was not found or is not available on your plan.':'Машқ ёфт нашуд ё дар нақшаи шумо дастрас нест.',
 'Date':'Сана','Type':'Навъ','Score':'Хол','Result':'Натиҷа','Placement test':'Санҷиши муайян кардани сатҳ','Your HSK level — unlocked:':'Сатҳи HSK-и шумо — кушода шуд:','Recommended level:':'Сатҳи тавсияшуда:','(provisional)':'(пешакӣ)',
 'Groups':'Гурӯҳҳо','Find learners':'Ҷустуҷӯи хонандагон','New post':'Нашрияи нав','Title':'Сарлавҳа','Text':'Матн','Comment':'Шарҳ','Write an answer…':'Ҷавоб нависед…','Write a comment…':'Шарҳ нависед…','Why are you reporting this? (min 3 characters)':'Чаро шикоят мекунед? (на камтар аз 3 аломат)','Reported. Thank you.':'Шикоят фиристода шуд. Ташаккур.','Delete?':'Нест карда шавад?',
 'Unlock with XP':'Бо XP кушодан','Rewards Shop':'Мағозаи мукофотҳо','Use XP to temporarily unlock one video lesson.':'XP-ро истифода бурда, як дарси видеоро муваққатан кушоед.','This video is already included in your access.':'Ин видео аллакай барои шумо дастрас аст.','This video is already unlocked.':'Ин видео аллакай кушода шудааст.','Video unlocked temporarily.':'Видео муваққатан кушода шуд.','Not enough XP for this reward.':'Барои ин мукофот XP кофӣ нест.','You already have one active video unlock. Wait until it expires.':'Шумо аллакай як видеои кушода доред. То анҷоми муҳлати он интизор шавед.','Video lesson':'Дарси видеоӣ','Video completed':'Видео анҷом ёфт','Not found':'Ёфт нашуд'
};
const EXTRA_ZH: Record<string,string> = {
 'Direct admin chat':'管理员私信','Messages from active Pro students.':'来自有效 Pro 学员的消息。','No messages yet.':'暂无消息。','Reply to student…':'回复学员…','Send reply':'发送回复','Assignments':'作业','Student submissions':'学员提交','Dashboard':'管理面板','Students':'学员','Active Premium':'有效高级会员','Pending payments':'待处理付款','Published lessons':'已发布课程','Exam attempts (7d)':'考试次数（7天）','Open reports':'未处理举报','Answers to grade':'待批改答案','Search name or email':'按姓名或邮箱搜索','Payments':'付款','Code':'代码','Amount':'金额','Requested':'申请时间','Starts':'开始','Ends':'结束','Done':'完成','Audit log':'操作日志','When':'时间','Action':'操作','Entity':'对象','Detail':'详情','Homework review':'作业审核','Feedback for the student (optional)…':'给学员的反馈（可选）…','Homework approved':'作业已通过','Revision requested':'要求修改','Move up':'上移','Move down':'下移','Uploading…':'上传中…','Edit presentation':'编辑演示文稿','New presentation':'新建演示文稿','Title (中文)':'标题（中文）','Description (中文)':'说明（中文）','Lesson topic':'课程主题','Access':'访问权限','Status':'状态','Rewards & Pro settings':'奖励与 Pro 设置','Enable daily login XP rewards':'启用每日登录 XP 奖励','Write an answer or attach a photo of your notebook.':'请填写答案或上传笔记本照片。','Attach a JPG, PNG or WebP image up to 10 MB.':'请上传不超过 10 MB 的 JPG、PNG 或 WebP 图片。','Homework submitted. The administrator will review it.':'作业已提交，管理员将进行审核。','Needs revision':'需要修改','Write your answer here…':'在此填写答案…','Submitting…':'提交中…','Resubmit homework':'重新提交作业','Submit homework':'提交作业','Chat with administrator':'联系管理员','Write a message…':'输入消息…','Send message':'发送消息','New goal':'新目标','Deadline':'截止日期','Active':'进行中','History':'历史记录','No deadline':'无截止日期','Add a task':'添加任务','Previous month':'上个月','Next month':'下个月','Record again':'重新录音','Record':'录音','Choose one':'选择一项','True / False':'判断正误','Fill in':'填空','Arrange':'排序','Short answer':'简答','Dictation':'听写','Writing':'写作','Speaking':'口语','True':'正确','False':'错误','Answer':'答案','Your text':'你的文本','Date':'日期','Type':'类型','Score':'分数','Result':'结果','Placement test':'分级测试','Your HSK level — unlocked:':'你的 HSK 等级已解锁：','Recommended level:':'推荐等级：','Groups':'小组','Find learners':'查找学员','New post':'新帖子','Title':'标题','Text':'正文','Comment':'评论','Write an answer…':'写下回答…','Write a comment…':'写下评论…','Delete?':'确定删除？','Unlock with XP':'使用 XP 解锁','Rewards Shop':'奖励商店','Video lesson':'视频课程','Video completed':'视频已完成','Not found':'未找到'
};
Object.assign(ADMIN_RU, EXTRA_RU);
Object.assign(ADMIN_TG, EXTRA_TG);

const ADMIN_ZH = EXTRA_ZH;
export function adminText(value: string, language: Lang = lang): string {
  if (language === 'ru') return ADMIN_RU[value] ?? value;
  if (language === 'tg') return ADMIN_TG[value] ?? value;
  return ADMIN_ZH[value] ?? value;
}

export function useLang(): Lang { return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => lang); }
export function useT() { const l = useLang(); return (key: string, vars?: Record<string, string | number>) => translate(l, key, vars); }

export type I18nText = Partial<Record<Lang, string>> | null | undefined;
/** Pick a localized value; English is not a supported interface language. */
export function tr(v: I18nText, l: Lang = lang): string {
  if (!v) return '';
  if (l === 'ru') return v.ru || '';
  if (l === 'tg') return v.tg || v.ru || '';
  return v.zh || v.ru || '';
}
export function useTr() { const l = useLang(); return (v: I18nText) => tr(v, l); }
/** Learning content is authored in Chinese and must not follow the UI language. */
export function learningText(v: I18nText): string { return v?.zh ?? ''; }
export function useLearningText() { return (v: I18nText) => learningText(v); }
