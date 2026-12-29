import { useSyncExternalStore } from 'react';

export type Lang = 'tg' | 'ru' | 'zh';
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'tg', label: 'Тоҷикӣ' }, { code: 'ru', label: 'Русский' }, { code: 'zh', label: '中文' },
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
};
const DICTS: Record<Lang, Dict> = { ru, tg, zh };

let lang: Lang = ((): Lang => {
  try { const s = localStorage.getItem('hy.lang'); if (s && s in DICTS) return s as Lang; } catch { /* ignore */ }
  return 'tg';
})();
const subs = new Set<() => void>();
export function setLang(l: Lang) {
  // Older accounts may still have the removed English locale saved in Supabase.
  // Normalize unsupported values before any component reads the dictionary.
  lang = Object.prototype.hasOwnProperty.call(DICTS, l) ? l : 'tg';
  try { localStorage.setItem('hy.lang', l); } catch { /* ignore */ }
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  subs.forEach((s) => s());
}
export const getLang = () => lang;

export function translate(l: Lang, key: string, vars?: Record<string, string | number>): string {
  const safeLang: Lang = Object.prototype.hasOwnProperty.call(DICTS, l) ? l : 'tg';
  let s = DICTS[safeLang][key] ?? tg[key] ?? ru[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

const ADMIN_RU: Record<string,string> = {
 'Dashboard':'Панель управления','Homepage banner':'Баннер главной страницы','Students':'Ученики','Direct chat':'Личный чат','Homework':'Домашние задания','Courses & HSK':'Курсы и HSK','Grammar':'Грамматика','Vocabulary':'Словарный запас','Dictionary & 汉字':'Словарь и иероглифы','Video lessons':'Видеоуроки','Library':'Библиотека','Culture':'Культура','Exercises & Exams':'Упражнения и экзамены','Presentations':'Презентации','Learning paths':'Учебные планы','Payments':'Платежи','Subscriptions':'Подписки','Community':'Сообщество','Analytics':'Аналитика','Content import':'Импорт материалов','Audit log':'Журнал действий','Rewards & Pro':'Награды и Pro','Settings':'Настройки',
 'Overview':'Обзор','Learning content':'Учебные материалы','Students & revenue':'Ученики и платежи','Reports & system':'Отчёты и система','Admin workspace':'Рабочая панель администратора','Super Admin':'Суперадминистратор','Student view':'Кабинет ученика','Administrator':'Администратор','Log out':'Выйти','Admin panel':'Панель администратора','CONTROL CENTER':'ЦЕНТР УПРАВЛЕНИЯ',
 'Students':'Ученики','Active Premium':'Активный Premium','Pending payments':'Ожидающие платежи','Published lessons':'Опубликованные уроки','Exam attempts (7d)':'Попытки экзамена (7 дней)','Open reports':'Открытые жалобы','Answers to grade':'Ответы на проверку',
 'Name':'Имя','Email':'Электронная почта','HSK':'HSK','XP':'XP','Premium until':'Premium до','Joined':'Дата регистрации','When':'Дата','Action':'Действие','Entity':'Объект','Detail':'Подробности',
 'Student':'Ученик','Status':'Статус','Generated by':'Создано','Created':'Дата создания','Estimated level':'Предполагаемый уровень',
 'Homepage banner':'Баннер главной страницы','Banner visibility':'Видимость баннера','Turn the homepage hero banner on or off.':'Включить или выключить главный баннер сайта.','Enabled':'Включён','Image URL':'Ссылка на изображение','Small heading':'Небольшой заголовок','Main title':'Основной заголовок','Button text':'Текст кнопки','Subtitle':'Подзаголовок','Button link':'Ссылка кнопки','Image preview':'Предпросмотр изображения','Save banner':'Сохранить баннер',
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
export function adminText(value: string, language: Lang = lang): string {
  if (language === 'ru') return ADMIN_RU[value] ?? value;
  if (language === 'tg') return ADMIN_TG[value] ?? value;
  return value;
}

export function useLang(): Lang { return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => lang); }
export function useT() { const l = useLang(); return (key: string, vars?: Record<string, string | number>) => translate(l, key, vars); }

export type I18nText = Partial<Record<Lang, string>> | null | undefined;
/** Pick a localized value; English is not a supported interface language. */
export function tr(v: I18nText, l: Lang = lang): string {
  if (!v) return '';
  return v[l] || v.ru || v.tg || v.zh || '';
}
export function useTr() { const l = useLang(); return (v: I18nText) => tr(v, l); }
/** Learning content is authored in Chinese and must not follow the UI language. */
export function learningText(v: I18nText): string { return v?.zh ?? ''; }
export function useLearningText() { return (v: I18nText) => learningText(v); }
