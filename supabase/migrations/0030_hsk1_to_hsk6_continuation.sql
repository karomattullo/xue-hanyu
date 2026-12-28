-- 0030: HSK 1-6 continuation learning packs.
-- Original educational content, aligned by level with HSK 3.0 progression.
-- Idempotent: creates one follow-up lesson for each HSK level; does not modify production.
do $$
declare
  p record;
  v_level uuid;
  v_course uuid;
  v_unit uuid;
  v_lesson uuid;
  v_exercise uuid;
  w jsonb;
  g jsonb;
  q jsonb;
  v_question uuid;
begin
  for p in
    select * from (values
      (1,2,'第二课：我在学校学习中文',
       'Дарси 2: Ман дар мактаб забони чиниро меомӯзам',
       'Ман дар бораи мактаб, омӯзгор ва омӯзиши забони чинӣ гап мезанам.',
       '[{"h":"学生","p":"xuésheng","tg":"хонанда; донишҷӯ","ru":"ученик; студент","en":"student","ex":"我是学生。","ep":"Wǒ shì xuésheng.","et":"Ман донишҷӯ ҳастам."},{"h":"老师","p":"lǎoshī","tg":"омӯзгор","ru":"учитель","en":"teacher","ex":"他是老师。","ep":"Tā shì lǎoshī.","et":"Ӯ омӯзгор аст."},{"h":"学校","p":"xuéxiào","tg":"мактаб","ru":"школа","en":"school","ex":"我在学校。","ep":"Wǒ zài xuéxiào.","et":"Ман дар мактаб ҳастам."},{"h":"学习","p":"xuéxí","tg":"омӯхтан","ru":"учиться; изучать","en":"to study","ex":"我学习中文。","ep":"Wǒ xuéxí Zhōngwén.","et":"Ман забони чиниро меомӯзам."},{"h":"中文","p":"Zhōngwén","tg":"забони чинӣ","ru":"китайский язык","en":"Chinese language","ex":"我喜欢中文。","ep":"Wǒ xǐhuan Zhōngwén.","et":"Ман забони чиниро дӯст медорам."},{"h":"哪儿","p":"nǎr","tg":"куҷо","ru":"где; куда","en":"where","ex":"学校在哪儿？","ep":"Xuéxiào zài nǎr?","et":"Мактаб куҷост?"},{"h":"在","p":"zài","tg":"дар; қарор доштан","ru":"находиться; в","en":"to be at; in","ex":"我在家。","ep":"Wǒ zài jiā.","et":"Ман дар хона ҳастам."},{"h":"吗","p":"ma","tg":"зарраи саволӣ","ru":"вопросительная частица","en":"yes/no question particle","ex":"你是学生吗？","ep":"Nǐ shì xuésheng ma?","et":"Ту донишҷӯ ҳастӣ?"}]'::jsonb,
       'Саволи ҳа/не бо 吗 ва ҷойгиршавӣ бо 在',
       'Барои сохтани саволи ҳа/не, 吗-ро дар охири ҷумлаи хабарӣ мегузорем. 在 пеш аз ҷой меояд: шахс + 在 + ҷой.',
       'Statement + 吗？ / Subject + 在 + Place',
       '[{"h":"你是学生吗？","p":"Nǐ shì xuésheng ma?","t":"Ту донишҷӯ ҳастӣ?"},{"h":"我在学校。","p":"Wǒ zài xuéxiào.","t":"Ман дар мактаб ҳастам."}]'::jsonb,
       '[{"prompt":"Дар ҷумлаи 你是学生吗？ зарраи 吗 чӣ вазифа дорад?","opts":["Саволи ҳа/не месозад","Замони гузаштаро нишон медиҳад","Ҷойро нишон медиҳад","Ҷамъро нишон медиҳад"],"a":0,"why":"吗 дар охири ҷумлаи хабарӣ саволи ҳа/не месозад."},{"prompt":"Pinyin-и 学校 кадом аст?","opts":["xuésheng","xuéxiào","xuéxí","xiǎng"],"a":1,"why":"学校 бо pinyin-и xuéxiào хонда мешавад."},{"prompt":"Тарҷумаи 我学习中文 кадом аст?","opts":["Ман дар мактаб ҳастам","Ман омӯзгор ҳастам","Ман забони чиниро меомӯзам","Ман куҷо меравам?"],"a":2,"why":"学习 маънои омӯхтан ва 中文 маънои забони чиниро дорад."},{"prompt":"Ҷумлаи дурустро интихоб кунед: «Ман дар хона ҳастам».","opts":["我家在。","在我家。","我吗家。","我在家。"],"a":3,"why":"Сохтори ҷойгиршавӣ: мубтадо + 在 + ҷой."}]'::jsonb),
      (2,1,'第一课：我的日常生活',
       'Дарси 1: Ҳаёти ҳаррӯзаи ман',
       'Дар бораи одатҳо, эҳсосот ва нақшаҳои оддӣ сухан мегӯем.',
       '[{"h":"觉得","p":"juéde","tg":"фикр кардан; ҳис кардан","ru":"считать; чувствовать","en":"to feel; to think","ex":"我觉得很好。","ep":"Wǒ juéde hěn hǎo.","et":"Ба фикрам, хеле хуб аст."},{"h":"希望","p":"xīwàng","tg":"умед доштан","ru":"надеяться","en":"to hope","ex":"我希望你来。","ep":"Wǒ xīwàng nǐ lái.","et":"Умедворам, ки ту меоӣ."},{"h":"可能","p":"kěnéng","tg":"эҳтимол; мумкин","ru":"возможно; может быть","en":"perhaps; possible","ex":"他可能很忙。","ep":"Tā kěnéng hěn máng.","et":"Эҳтимол, ӯ хеле банд аст."},{"h":"但是","p":"dànshì","tg":"аммо","ru":"но; однако","en":"but; however","ex":"我想去，但是没时间。","ep":"Wǒ xiǎng qù, dànshì méi shíjiān.","et":"Мехоҳам равам, аммо вақт надорам."},{"h":"因为","p":"yīnwèi","tg":"зеро; барои он ки","ru":"потому что","en":"because","ex":"因为下雨，我没去。","ep":"Yīnwèi xiàyǔ, wǒ méi qù.","et":"Зеро борон меборид, нарафтам."},{"h":"所以","p":"suǒyǐ","tg":"бинобар ин","ru":"поэтому","en":"therefore; so","ex":"下雨了，所以我在家。","ep":"Xiàyǔ le, suǒyǐ wǒ zài jiā.","et":"Борон борид, бинобар ин ман дар хонаам."},{"h":"以前","p":"yǐqián","tg":"пештар","ru":"раньше; прежде","en":"before; formerly","ex":"以前我住在这里。","ep":"Yǐqián wǒ zhù zài zhèlǐ.","et":"Пештар ман дар ин ҷо зиндагӣ мекардам."},{"h":"以后","p":"yǐhòu","tg":"баъдтар; минбаъд","ru":"потом; в будущем","en":"afterwards; in the future","ex":"以后再说。","ep":"Yǐhòu zài shuō.","et":"Баъдтар гап мезанем."}]'::jsonb,
       'Сохтори сабаб ва натиҷа: 因为…所以…',
       '因为 сабабро меорад ва 所以 натиҷаро. Дар гуфтори табиӣ баъзан яке аз онҳо кофист, аммо барои омӯзиш ҳар ду қисмро якҷо истифода мебарем.',
       '因为 + Reason， 所以 + Result。',
       '[{"h":"因为今天很忙，所以我不去。","p":"Yīnwèi jīntiān hěn máng, suǒyǐ wǒ bú qù.","t":"Азбаски имрӯз банд ҳастам, намеравам."},{"h":"我觉得这个办法很好。","p":"Wǒ juéde zhège bànfǎ hěn hǎo.","t":"Ба фикрам, ин роҳ хеле хуб аст."}]'::jsonb,
       '[{"prompt":"Кадом калима маънои «аммо»-ро дорад?","opts":["所以","但是","以前","希望"],"a":1,"why":"但是 барои муқобилгузорӣ, яъне «аммо», истифода мешавад."},{"prompt":"Ҷойи холиро пур кунед: 因为下雨，___ 我在家。","opts":["但是","以前","所以","可能"],"a":2,"why":"所以 натиҷаи сабабро нишон медиҳад."},{"prompt":"Тарҷумаи 希望 кадом аст?","opts":["умед доштан","фаромӯш кардан","интизор шудан","таълим додан"],"a":0,"why":"希望 маънои умед доштанро дорад."},{"prompt":"Кадом калима ба «пештар» мувофиқ аст?","opts":["以后","但是","可能","以前"],"a":3,"why":"以前 ба маънои пештар ё қаблан аст."}]'::jsonb),
      (3,1,'第一课：制定学习计划',
       'Дарси 1: Тартиб додани нақшаи омӯзиш',
       'Бо луғати сатҳи миёна нақша, интихоб ва ҳалли мушкилотро меомӯзем.',
       '[{"h":"终于","p":"zhōngyú","tg":"ниҳоят","ru":"наконец","en":"finally","ex":"我终于完成了。","ep":"Wǒ zhōngyú wánchéng le.","et":"Ман ниҳоят анҷом додам."},{"h":"选择","p":"xuǎnzé","tg":"интихоб кардан","ru":"выбирать; выбор","en":"to choose; choice","ex":"你可以选择一本书。","ep":"Nǐ kěyǐ xuǎnzé yì běn shū.","et":"Ту метавонӣ як китоб интихоб кунӣ."},{"h":"影响","p":"yǐngxiǎng","tg":"таъсир расондан","ru":"влиять; влияние","en":"to influence; effect","ex":"天气影响计划。","ep":"Tiānqì yǐngxiǎng jìhuà.","et":"Ҳаво ба нақша таъсир мерасонад."},{"h":"习惯","p":"xíguàn","tg":"одат","ru":"привычка; привыкнуть","en":"habit; to get used to","ex":"我有早起的习惯。","ep":"Wǒ yǒu zǎoqǐ de xíguàn.","et":"Ман одати барвақт хестан дорам."},{"h":"解决","p":"jiějué","tg":"ҳал кардан","ru":"решать; разрешать","en":"to solve","ex":"我们一起解决问题。","ep":"Wǒmen yìqǐ jiějué wèntí.","et":"Мо мушкилро якҷо ҳал мекунем."},{"h":"参加","p":"cānjiā","tg":"иштирок кардан","ru":"участвовать","en":"to participate","ex":"我参加考试。","ep":"Wǒ cānjiā kǎoshì.","et":"Ман дар имтиҳон иштирок мекунам."},{"h":"计划","p":"jìhuà","tg":"нақша; ба нақша гирифтан","ru":"план; планировать","en":"plan; to plan","ex":"这是我的计划。","ep":"Zhè shì wǒ de jìhuà.","et":"Ин нақшаи ман аст."},{"h":"重要","p":"zhòngyào","tg":"муҳим","ru":"важный","en":"important","ex":"练习很重要。","ep":"Liànxí hěn zhòngyào.","et":"Машқ кардан муҳим аст."}]'::jsonb,
       'Истифодаи 了 барои нишон додани анҷом ё тағйир',
       '了 пас аз феъл метавонад анҷом ёфтани амалро нишон диҳад. Маънои дақиқ аз контекст вобаста аст; 了 танҳо «замони гузашта» нест.',
       'Subject + Verb + 了 + Object',
       '[{"h":"我终于完成了计划。","p":"Wǒ zhōngyú wánchéng le jìhuà.","t":"Ман ниҳоят нақшаро анҷом додам."},{"h":"我们解决了这个问题。","p":"Wǒmen jiějué le zhège wèntí.","t":"Мо ин мушкилро ҳал кардем."}]'::jsonb,
       '[{"prompt":"终于 одатан кадом маъноро дорад?","opts":["дарҳол","ниҳоят","шояд","ҳамеша"],"a":1,"why":"终于 натиҷаи интизоршудаеро нишон медиҳад: ниҳоят."},{"prompt":"Кадом калима «иштирок кардан» аст?","opts":["参加","影响","选择","计划"],"a":0,"why":"参加 маънои иштирок карданро дорад."},{"prompt":"Дар ҷумлаи 我完成了，了 чӣ нишон медиҳад?","opts":["савол","инкор","анҷом ёфтани амал","ҷамъ"],"a":2,"why":"Дар ин ҷумла 了 анҷом ёфтани амалро нишон медиҳад."},{"prompt":"Тарҷумаи 重要 кадом аст?","opts":["оддӣ","муваққатӣ","дур","муҳим"],"a":3,"why":"重要 маънои муҳимро дорад."}]'::jsonb),
      (4,1,'第一课：工作与经验',
       'Дарси 1: Кор ва таҷриба',
       'Луғати расмитар ва сохторҳои тавсифи таҷриба ва натиҷаро меомӯзем.',
       '[{"h":"适合","p":"shìhé","tg":"мувофиқ будан","ru":"подходить","en":"to suit; to fit","ex":"这份工作适合我。","ep":"Zhè fèn gōngzuò shìhé wǒ.","et":"Ин кор ба ман мувофиқ аст."},{"h":"经验","p":"jīngyàn","tg":"таҷриба","ru":"опыт","en":"experience","ex":"他有丰富的经验。","ep":"Tā yǒu fēngfù de jīngyàn.","et":"Ӯ таҷрибаи зиёд дорад."},{"h":"负责","p":"fùzé","tg":"масъул будан","ru":"отвечать; быть ответственным","en":"to be responsible for","ex":"她负责这个项目。","ep":"Tā fùzé zhège xiàngmù.","et":"Ӯ барои ин лоиҳа масъул аст."},{"h":"及时","p":"jíshí","tg":"сари вақт","ru":"своевременно","en":"in time; timely","ex":"请及时回复。","ep":"Qǐng jíshí huífù.","et":"Лутфан сари вақт ҷавоб диҳед."},{"h":"复杂","p":"fùzá","tg":"мураккаб","ru":"сложный","en":"complicated","ex":"情况比较复杂。","ep":"Qíngkuàng bǐjiào fùzá.","et":"Вазъият нисбатан мураккаб аст."},{"h":"直接","p":"zhíjiē","tg":"мустақим","ru":"прямой; напрямую","en":"direct; directly","ex":"请直接告诉我。","ep":"Qǐng zhíjiē gàosu wǒ.","et":"Лутфан мустақиман ба ман бигӯед."},{"h":"发展","p":"fāzhǎn","tg":"рушд кардан; рушд","ru":"развиваться; развитие","en":"to develop; development","ex":"城市发展很快。","ep":"Chéngshì fāzhǎn hěn kuài.","et":"Шаҳр зуд рушд мекунад."},{"h":"结果","p":"jiéguǒ","tg":"натиҷа","ru":"результат; в итоге","en":"result; outcome","ex":"结果很满意。","ep":"Jiéguǒ hěn mǎnyì.","et":"Натиҷа хеле қаноатбахш аст."}]'::jsonb,
       'Сохтори 虽然…但是… барои муқобилгузорӣ',
       '虽然 қисми аввалро ҳамчун ҳолат ё далел меорад, аммо қисми дуюм натиҷаи ғайричашмдошт ё муқобилро нишон медиҳад.',
       '虽然 + Situation， 但是 + Contrast。',
       '[{"h":"虽然工作很复杂，但是他有经验。","p":"Suīrán gōngzuò hěn fùzá, dànshì tā yǒu jīngyàn.","t":"Ҳарчанд кор мураккаб аст, аммо ӯ таҷриба дорад."},{"h":"这个时间很适合我们。","p":"Zhège shíjiān hěn shìhé wǒmen.","t":"Ин вақт ба мо мувофиқ аст."}]'::jsonb,
       '[{"prompt":"适合 чӣ маъно дорад?","opts":["таъхир кардан","мувофиқ будан","масъул будан","рушд кардан"],"a":1,"why":"适合 маънои мувофиқ будан ё муносиб буданро дорад."},{"prompt":"Кадом калима «сари вақт»-ро ифода мекунад?","opts":["复杂","经验","及时","结果"],"a":2,"why":"及时 маънои сари вақт ва бетаъхирро дорад."},{"prompt":"虽然…但是… чӣ муносибатро нишон медиҳад?","opts":["сабаб ва натиҷа","шарт","пайдарпайӣ","муқобилгузорӣ"],"a":3,"why":"Ин сохтор маънои «ҳарчанд…, аммо…»-ро медиҳад."},{"prompt":"Кӣ барои лоиҳа масъул аст? 她负责这个项目。","opts":["Ӯ (зан)","Ман","Онҳо","Омӯзгор"],"a":0,"why":"她负责… маънои «ӯ масъули … аст»-ро дорад."}]'::jsonb),
      (5,1,'第一课：社会与发展',
       'Дарси 1: Ҷомеа ва рушд',
       'Мафҳумҳои абстрактӣ, нуқтаи назар ва самаранокиро меомӯзем.',
       '[{"h":"逐渐","p":"zhújiàn","tg":"тадриҷан","ru":"постепенно","en":"gradually","ex":"天气逐渐变暖。","ep":"Tiānqì zhújiàn biàn nuǎn.","et":"Ҳаво тадриҷан гарм мешавад."},{"h":"维持","p":"wéichí","tg":"нигоҳ доштан; ҳифз кардан","ru":"поддерживать; сохранять","en":"to maintain","ex":"维持秩序很重要。","ep":"Wéichí zhìxù hěn zhòngyào.","et":"Нигоҳ доштани тартибот муҳим аст."},{"h":"观点","p":"guāndiǎn","tg":"нуқтаи назар","ru":"точка зрения","en":"viewpoint; opinion","ex":"我同意这个观点。","ep":"Wǒ tóngyì zhège guāndiǎn.","et":"Ман бо ин нуқтаи назар розӣ ҳастам."},{"h":"现象","p":"xiànxiàng","tg":"падида","ru":"явление","en":"phenomenon","ex":"这是常见的现象。","ep":"Zhè shì chángjiàn de xiànxiàng.","et":"Ин падидаи маъмул аст."},{"h":"资源","p":"zīyuán","tg":"захира; манбаъ","ru":"ресурс","en":"resource","ex":"水是一种重要资源。","ep":"Shuǐ shì yì zhǒng zhòngyào zīyuán.","et":"Об як захираи муҳим аст."},{"h":"效率","p":"xiàolǜ","tg":"самаранокӣ","ru":"эффективность","en":"efficiency","ex":"提高工作效率。","ep":"Tígāo gōngzuò xiàolǜ.","et":"Самаранокии корро баланд бардоред."},{"h":"采取","p":"cǎiqǔ","tg":"андешидан; қабул кардан (чора)","ru":"предпринимать; принимать меры","en":"to adopt; to take (measures)","ex":"我们采取了新方法。","ep":"Wǒmen cǎiqǔ le xīn fāngfǎ.","et":"Мо усули навро қабул кардем."},{"h":"贡献","p":"gòngxiàn","tg":"саҳм; саҳм гузоштан","ru":"вклад; вносить вклад","en":"contribution; to contribute","ex":"每个人都能做出贡献。","ep":"Měi ge rén dōu néng zuòchū gòngxiàn.","et":"Ҳар кас метавонад саҳм гузорад."}]'::jsonb,
       'Истифодаи 不仅…而且… барои илова кардани далели қавитар',
       '不仅 қисми аввалро тасдиқ мекунад, 而且 маълумоти иловагӣ ва қавитарро меорад. Ҳар ду қисм бояд аз ҷиҳати маъно мувофиқ бошанд.',
       'Subject + 不仅 + A， 而且 + B。',
       '[{"h":"这个方法不仅简单，而且有效。","p":"Zhège fāngfǎ bùjǐn jiǎndān, érqiě yǒuxiào.","t":"Ин усул на танҳо осон, балки самаранок ҳам ҳаст."},{"h":"他不仅有经验，而且很负责。","p":"Tā bùjǐn yǒu jīngyàn, érqiě hěn fùzé.","t":"Ӯ на танҳо таҷриба дорад, балки масъулиятшинос ҳам ҳаст."}]'::jsonb,
       '[{"prompt":"逐渐 чӣ маъно дорад?","opts":["ногаҳон","тадриҷан","мустақиман","ҳатман"],"a":1,"why":"逐渐 тағйиреро нишон медиҳад, ки оҳиста-оҳиста рух медиҳад."},{"prompt":"Кадом калима «захира»-ро ифода мекунад?","opts":["观点","效率","资源","贡献"],"a":2,"why":"资源 ба маънои захира ё манбаъ аст."},{"prompt":"不仅…而且… барои чӣ истифода мешавад?","opts":["инкор","савол","шарт","илова кардани маълумоти қавитар"],"a":3,"why":"而且 қисми дуюмро илова мекунад ва фикрро тақвият медиҳад."},{"prompt":"采取措施 чӣ маъно дорад?","opts":["чора андешидан","фикрро рад кардан","захираро кам кардан","ба тадриҷ тағйир ёфтан"],"a":0,"why":"采取措施 ибораи маъмули «чора андешидан» аст."}]'::jsonb),
      (6,1,'第一课：社会变化与思考',
       'Дарси 1: Тағйироти ҷомеа ва тафаккур',
       'Луғати сатҳи баланд барои таҳлил, арзёбӣ ва баҳси масъалаҳои иҷтимоӣ.',
       '[{"h":"促进","p":"cùjìn","tg":"мусоидат кардан; пеш бурдан","ru":"способствовать; содействовать","en":"to promote; to facilitate","ex":"教育促进社会发展。","ep":"Jiàoyù cùjìn shèhuì fāzhǎn.","et":"Маориф ба рушди ҷомеа мусоидат мекунад."},{"h":"体现","p":"tǐxiàn","tg":"таҷассум кардан; нишон додан","ru":"воплощать; отражать","en":"to embody; to reflect","ex":"这个例子体现了团队精神。","ep":"Zhège lìzi tǐxiàn le tuánduì jīngshén.","et":"Ин мисол рӯҳияи дастаро нишон медиҳад."},{"h":"评估","p":"pínggū","tg":"арзёбӣ кардан","ru":"оценивать; оценка","en":"to assess; evaluation","ex":"我们需要评估风险。","ep":"Wǒmen xūyào pínggū fēngxiǎn.","et":"Мо бояд хавфро арзёбӣ кунем."},{"h":"趋势","p":"qūshì","tg":"тамоюл","ru":"тенденция; тенденция развития","en":"trend; tendency","ex":"这是一个明显的趋势。","ep":"Zhè shì yí ge míngxiǎn de qūshì.","et":"Ин як тамоюли равшан аст."},{"h":"逻辑","p":"luójí","tg":"мантиқ","ru":"логика","en":"logic","ex":"他的论证很有逻辑。","ep":"Tā de lùnzhèng hěn yǒu luójí.","et":"Далелҳои ӯ мантиқӣ ҳастанд."},{"h":"争议","p":"zhēngyì","tg":"баҳс; ихтилофи назар","ru":"спор; разногласие","en":"controversy; dispute","ex":"这个问题仍有争议。","ep":"Zhège wèntí réng yǒu zhēngyì.","et":"Дар ин масъала ҳанӯз баҳс вуҷуд дорад."},{"h":"机制","p":"jīzhì","tg":"механизм; низом","ru":"механизм","en":"mechanism","ex":"我们需要完善管理机制。","ep":"Wǒmen xūyào wánshàn guǎnlǐ jīzhì.","et":"Мо бояд механизми идоракуниро такмил диҳем."},{"h":"可持续","p":"kě chíxù","tg":"устувор; пойдор","ru":"устойчивый; долгосрочный","en":"sustainable","ex":"可持续发展需要合作。","ep":"Kě chíxù fāzhǎn xūyào hézuò.","et":"Рушди устувор ҳамкориро талаб мекунад."}]'::jsonb,
       'Сохтори 尽管…仍然… барои баён кардани муқобилият',
       '尽管 ҳолати душвор ё далели муқобилро меорад, 仍然 натиҷа ё амалеро нишон медиҳад, ки бо вуҷуди он идома меёбад.',
       '尽管 + Concession， Subject + 仍然 + Result。',
       '[{"h":"尽管任务很复杂，我们仍然按计划完成了。","p":"Jǐnguǎn rènwu hěn fùzá, wǒmen réngrán àn jìhuà wánchéng le.","t":"Ҳарчанд вазифа мураккаб буд, мо онро бо вуҷуди ин мувофиқи нақша анҷом додем."},{"h":"这个方案体现了可持续发展的理念。","p":"Zhège fāng’àn tǐxiàn le kě chíxù fāzhǎn de lǐniàn.","t":"Ин пешниҳод ғояи рушди устуворро таҷассум мекунад."}]'::jsonb,
       '[{"prompt":"促进 чӣ маъно дорад?","opts":["монеъ шудан","мусоидат кардан","баҳс кардан","арзёбӣ кардан"],"a":1,"why":"促进 маънои мусоидат кардан ё пеш бурданро дорад."},{"prompt":"Кадом калима «тамоюл» аст?","opts":["机制","逻辑","趋势","争议"],"a":2,"why":"趋势 маънои тамоюлро дорад."},{"prompt":"尽管…仍然… кадом муносибатро ифода мекунад?","opts":["сабаб ва натиҷа","мақсад","шарт","бо вуҷуди ҳолат идома ёфтан"],"a":3,"why":"尽管 ҳолати муқобилро меорад, 仍然 идомаи амалро нишон медиҳад."},{"prompt":"评估风险 чӣ маъно дорад?","opts":["хавфро арзёбӣ кардан","хавфро пинҳон кардан","тамоюлро тағйир додан","механизм сохтан"],"a":0,"why":"评估 — арзёбӣ кардан; 风险 — хавф."}]'::jsonb)
    ) as x(lvl,lesson_no,zh_title,tg_title,summary,words,grammar_title,grammar_explanation,grammar_structure,grammar_examples,questions)
  loop
    select id into v_level from public.hsk_levels where level=p.lvl;
    select id into v_course from public.courses where level_id=v_level order by sort_order limit 1;
    if v_course is null then
      insert into public.courses(level_id,title_i18n,description_i18n,status,access_level,sort_order,source)
      values(v_level,
        jsonb_build_object('tg','Курси HSK '||p.lvl,'ru','Курс HSK '||p.lvl,'en','HSK '||p.lvl||' course','zh','HSK '||p.lvl||' course'),
        jsonb_build_object('tg','Маводи омӯзишии сатҳи HSK '||p.lvl,'ru','Учебные материалы уровня HSK '||p.lvl,'en','Learning materials for HSK '||p.lvl,'zh','HSK '||p.lvl||'学习课程'),
        'published','free',1,'admin_authored') returning id into v_course;
    end if;
    select id into v_unit from public.units where course_id=v_course and sort_order=1;
    if v_unit is null then
      insert into public.units(course_id,title_i18n,status,sort_order)
      values(v_course,jsonb_build_object('tg','Бахши 1','ru','Раздел 1','en','Unit 1','zh','第一单元'),'published',1)
      returning id into v_unit;
    end if;
    select id into v_lesson from public.lessons where unit_id=v_unit and sort_order=p.lesson_no;
    if v_lesson is null then
      insert into public.lessons(unit_id,title_i18n,summary_i18n,estimated_minutes,status,access_level,sort_order,source,published_at)
      values(v_unit,
        jsonb_build_object('tg',p.tg_title,'ru',p.tg_title,'en',p.tg_title,'zh',p.zh_title),
        jsonb_build_object('tg',p.summary,'ru',p.summary,'en',p.summary,'zh',p.summary),
        25,'published','free',p.lesson_no,'admin_authored',now()) returning id into v_lesson;
    end if;
    for w in select * from jsonb_array_elements(p.words) loop
      insert into public.vocabulary_items(level_id,lesson_id,hanzi,pinyin,translations,examples,status,source)
      select v_level,v_lesson,w->>'h',w->>'p',
        jsonb_build_object('tg',w->>'tg','ru',w->>'ru','en',w->>'en','zh',w->>'h'),
        jsonb_build_array(jsonb_build_object('hanzi',w->>'ex','pinyin',w->>'ep','tg',w->>'et')),
        'published','admin_authored'
      where not exists(select 1 from public.vocabulary_items z where z.lesson_id=v_lesson and z.hanzi=w->>'h');
    end loop;
    insert into public.grammar_points(level_id,lesson_id,title_i18n,explanation_i18n,structure,examples,status,origin,source)
    select v_level,v_lesson,
      jsonb_build_object('tg',p.grammar_title,'ru',p.grammar_title,'en',p.grammar_title,'zh',p.grammar_title),
      jsonb_build_object('tg',p.grammar_explanation,'ru',p.grammar_explanation,'en',p.grammar_explanation,'zh',p.grammar_explanation),
      p.grammar_structure,p.grammar_examples,'published','admin','admin_authored'
    where not exists(select 1 from public.grammar_points z where z.lesson_id=v_lesson and z.structure=p.grammar_structure);
    select id into v_exercise from public.exercises where lesson_id=v_lesson order by created_at limit 1;
    if v_exercise is null then
      insert into public.exercises(lesson_id,level_id,skill,title_i18n,instructions_i18n,status,source)
      values(v_lesson,v_level,'vocab_grammar',
        jsonb_build_object('tg','Санҷиши луғат ва грамматика','ru','Проверка лексики и грамматики','en','Vocabulary and grammar check','zh','词汇与语法练习'),
        jsonb_build_object('tg','Ҷавоби дурустро интихоб кунед.','ru','Выберите правильный ответ.','en','Choose the correct answer.','zh','请选择正确答案。'),
        'published','admin_authored') returning id into v_exercise;
    end if;
    for q in select * from jsonb_array_elements(p.questions) loop
      if not exists(select 1 from public.questions z where z.exercise_id=v_exercise and z.sort_order=(q->>'a')::int+1 and z.prompt->>'text'=q->>'prompt') then
        insert into public.questions(exercise_id,lesson_id,skill,type,level_id,difficulty,pool,prompt,options,max_score,sort_order,status,source)
        values(v_exercise,v_lesson,'vocab_grammar','single_choice',v_level,p.lvl,'practice',
          jsonb_build_object('text_i18n',jsonb_build_object('tg',q->>'prompt','ru',q->>'prompt','en',q->>'prompt','zh',q->>'prompt')),
          jsonb_build_array(
            jsonb_build_object('id','A','text',q->'opts'->>0),
            jsonb_build_object('id','B','text',q->'opts'->>1),
            jsonb_build_object('id','C','text',q->'opts'->>2),
            jsonb_build_object('id','D','text',q->'opts'->>3)
          ),1,(select count(*)+1 from public.questions z where z.exercise_id=v_exercise),'published','admin_authored')
        returning id into v_question;
        insert into public.question_keys(question_id,correct,explanation_i18n)
        values(v_question,jsonb_build_object('answer',chr(65+(q->>'a')::int)),
          jsonb_build_object('tg',q->>'why','ru',q->>'why','en',q->>'why','zh',q->>'why'))
        on conflict(question_id) do nothing;
      end if;
    end loop;
  end loop;
end $$;
