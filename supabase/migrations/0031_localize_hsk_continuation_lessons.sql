-- 0031: Complete Russian and English localization for HSK 1-6 continuation lessons.
update public.lessons l
set
  title_i18n = coalesce(l.title_i18n,'{}'::jsonb) || jsonb_build_object('ru',x.ru_title,'en',x.en_title),
  summary_i18n = coalesce(l.summary_i18n,'{}'::jsonb) || jsonb_build_object('ru',x.ru_summary,'en',x.en_summary)
from (
  values
    (1,2,'Урок 2: Я изучаю китайский в школе','Lesson 2: I Study Chinese at School','Говорим о школе, преподавателе и изучении китайского языка.','Talk about school, teachers and learning Chinese.'),
    (2,1,'Урок 1: Моя повседневная жизнь','Lesson 1: My Daily Life','Учимся говорить о привычках, чувствах и простых планах.','Learn to talk about habits, feelings and everyday plans.'),
    (3,1,'Урок 1: Составляем учебный план','Lesson 1: Making a Study Plan','Изучаем лексику среднего уровня о планах, выборе и решении проблем.','Study intermediate vocabulary for planning, choosing and solving problems.'),
    (4,1,'Урок 1: Работа и опыт','Lesson 1: Work and Experience','Изучаем более формальную лексику для описания опыта и результатов.','Learn more formal vocabulary for describing experience and outcomes.'),
    (5,1,'Урок 1: Общество и развитие','Lesson 1: Society and Development','Изучаем абстрактные понятия, точки зрения и эффективность.','Study abstract concepts, viewpoints and efficiency.'),
    (6,1,'Урок 1: Общественные изменения и мышление','Lesson 1: Social Change and Critical Thinking','Изучаем лексику высокого уровня для анализа, оценки и обсуждения общественных вопросов.','Learn advanced vocabulary for analysing, evaluating and discussing social issues.')
) as x(level_no,lesson_no,ru_title,en_title,ru_summary,en_summary)
join public.hsk_levels hl on hl.level=x.level_no
join public.courses c on c.level_id=hl.id
join public.units u on u.course_id=c.id
where l.unit_id=u.id and l.sort_order=x.lesson_no
  and l.source='admin_authored';
