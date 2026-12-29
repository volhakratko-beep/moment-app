// Builds site/: the app, plus the case study in English and Russian.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), at = p => new URL(p, root);

const LINKEDIN = 'https://www.linkedin.com/in/kratko';

const T = {
  en: {
    file:'index.html', other:['ru.html', 'Русская версия', 'ru'], title:'Moment case study by Olga Kratsko', name:'Olga Kratsko', by:'Case study by Olga Kratsko',
    h1:'A 30-second daily check-in for people on GLP-1 medication',
    lead:'Moment asks four quick questions and gives one practical tip for today. This is a working prototype, not yet tested with users.',
    open:'Open the live demo', frame:'Live demo of the Moment app',
    try:'The phone is live. Tap “Check in”.', sample:'All data shown is invented.',
    problemH:'The hard days come right after the dose',
    problem:'People taking weekly GLP-1 injections often feel nausea, low appetite or low energy, especially in the days after a dose. Those are the days when building a habit is hardest, and when a long form or a lecture is least welcome.',
    hypH:'Hypothesis', hyp:'If people can log how they feel in under 30 seconds and get one personal, practical tip, they will come back every day.',
    flowH:'Nine taps from opening the app to a tip',
    flow:[['today','Today','One question, one button. Week and day after the dose give context.'],['checkin','Check-in','One question per step, with five large answers.'],['tip','Tip','One tip, with the reason it was chosen.'],['trends','Trends','Nausea and energy for seven days, then this dose week next to the last.']],
    decH:'Product decisions', dec:[
      ['One tip, not a list','On a bad day, choosing is work. The app checks nausea, then appetite, then energy, and looks at the day after the dose: day one and day five need different advice.'],
      ['Let people judge the tips','One tap answers “Did yesterday’s tip help?” Tips that did not help step back.'],
      ['A reminder that knows when to stop','One a day, at a time people choose. It skips days with a check-in, and stops if the app is left unopened for two weeks.'],
      ['Value that grows','After two dose weeks, the app compares them: “This week your nausea passed on day 3, a day earlier than last week.”'],
      ['Always say why','“Why this tip” links the advice to the answers, so it reads as personal rather than random.'],
      ['No guilt','When a streak ends, the app says “Every check-in counts”. It never mentions a missed day.'],
      ['Data stays on the device','No account, server or analytics. It is health information, and the idea can be tested without collecting it.'],
      ['Wellbeing, not medicine','Tips are general, and every tip screen says to contact a doctor if symptoms are severe. A doctor or dietitian still has to review the texts before a real test.']],
    learnH:'What building it changed', learn:[
      ['The brief had four screens. Real use needed more.','Without a dose day, “day 3” means nothing. A first-launch screen now asks for name, dose day and treatment week.'],
      ['Dose days move.','Changing the day would have rewritten past charts. The app now asks whether the day moved or was entered wrongly.'],
      ['A fixed insight can be untrue.','“Nausea eases by day 3” is wrong for someone who still feels sick. The sentence now depends on the data.']],
    testH:'How I would test it', testLead:'Next step: five to eight people on weekly medication, for seven days.',
    test:[['Is it quick?','Time the check-in. The goal is under 30 seconds.'],['Do they return?','Count check-ins per person over the week. The app has no analytics, so participants show their Trends screen.'],['Does the tip help?','Ask each person which tip they acted on, and which felt wrong.']],
    limit:'A week with a few people can show problems and early signals. It cannot prove retention.',
    contact:'Contact me on LinkedIn', roleH:'My role', role:'I defined the problem, hypothesis, scenario, screens, rules, tone and constraints, and decided what went into each version. Claude Code, an AI coding tool, produced the interface and code from my brief, tested it in a browser and suggested options along the way.',
  },
  ru: {
    file:'ru.html', other:['index.html', 'English version', 'en'], title:'Кейс Moment, Ольга Кратько', name:'Ольга Кратько', by:'Кейс, автор: Ольга Кратько',
    h1:'Ежедневный чек‑ин за 30 секунд для людей на препаратах GLP-1',
    lead:'Moment задаёт четыре коротких вопроса и даёт один практичный совет на сегодня. Это рабочий прототип, с пользователями он ещё не проверен.',
    open:'Открыть живое демо', frame:'Живое демо приложения Moment',
    try:'Телефон работает: нажмите «Check in».', sample:'Все данные вымышлены.',
    problemH:'Труднее всего сразу после укола',
    problem:'Люди на еженедельных уколах GLP-1 часто чувствуют тошноту, слабость или теряют аппетит, особенно в первые дни после укола. В эти дни сложнее всего держать привычку и меньше всего хочется заполнять длинные анкеты и читать наставления.',
    hypH:'Гипотеза', hyp:'Если человек может отметить самочувствие меньше чем за 30 секунд и получить один личный практичный совет, он будет возвращаться каждый день.',
    flowH:'Девять нажатий от открытия до совета',
    flow:[['today','Сегодня','Один вопрос и одна кнопка. Неделя и день после укола дают контекст.'],['checkin','Чек-ин','Один вопрос на шаг и пять крупных ответов.'],['tip','Совет','Один совет и причина, по которой он выбран.'],['trends','Неделя','Тошнота и энергия за семь дней, ниже сравнение с прошлой неделей.']],
    decH:'Продуктовые решения', dec:[
      ['Один совет, а не список','В плохой день выбирать тяжело. Приложение смотрит на тошноту, затем на аппетит, затем на энергию и учитывает день после укола: в первый и в пятый день нужны разные советы.'],
      ['Советы оценивает сам человек','На вопрос «Помог вчерашний совет?» хватает одного нажатия. Советы, которые не помогли, отходят назад.'],
      ['Напоминание, которое умеет остановиться','Одно в день, время выбирает человек. Оно не приходит, если чек-ин уже сделан, и прекращается, если приложение не открывали две недели.'],
      ['Польза, которая растёт','После двух недель с уколами приложение сравнивает их: «На этой неделе тошнота прошла на третий день, на день раньше, чем на прошлой».'],
      ['Всегда объяснять причину','Блок «Why this tip» связывает совет с ответами, поэтому он выглядит личным, а не случайным.'],
      ['Без чувства вины','Когда серия прерывается, приложение пишет «Every check-in counts» и не напоминает о пропуске.'],
      ['Данные остаются на устройстве','Нет аккаунта, сервера и аналитики. Это данные о здоровье, а идею можно проверить и без их сбора.'],
      ['Самочувствие, а не медицина','Советы общие, и на каждом экране с советом сказано обратиться к врачу при тяжёлых симптомах. До теста с людьми тексты ещё должен проверить врач или диетолог.']],
    learnH:'Что изменилось в процессе', learn:[
      ['В задании было четыре экрана. Для реальной жизни их не хватило.','Без дня укола «день 3» ничего не значит. Теперь при первом запуске приложение спрашивает имя, день укола и неделю лечения.'],
      ['День укола переносят.','Смена дня исказила бы прошлые графики. Теперь приложение уточняет: день перенесли или указали неверно.'],
      ['Готовый вывод может оказаться неправдой.','«Тошнота проходит к третьему дню» неверно для того, кому всё ещё плохо. Теперь фраза зависит от данных.']],
    testH:'Как проверить гипотезу', testLead:'Следующий шаг: пять–восемь человек на еженедельных уколах, семь дней.',
    test:[['Это быстро?','Засечь время чек-ина. Цель: меньше 30 секунд.'],['Люди возвращаются?','Посчитать чек-ины каждого за неделю. Аналитики в приложении нет, поэтому участники показывают экран с графиком.'],['Совет помогает?','Спросить, какому совету человек последовал и какой показался неуместным.']],
    limit:'Неделя с несколькими людьми покажет проблемы и первые сигналы, но не докажет удержание.',
    contact:'Написать мне в LinkedIn', roleH:'Моя роль', role:'На мне были проблема, гипотеза, сценарий, экраны, правила, тон и ограничения, а также решения о том, что войдёт в каждую версию. Интерфейс и код по моему заданию сделал Claude Code, ИИ-инструмент для разработки. Он же проверял приложение в браузере и предлагал варианты.',
  },
};

const css = `:root{color-scheme:light;--g:#0B4A35;--soft:#DDEBDD;--cream:#F7F3EE;--ink:#2E3431}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--cream);color:var(--ink);font:17px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}
h1,h2,h3,p,figure,ol,ul{margin:0;padding:0}h1{font-size:clamp(32px,4.4vw,52px);line-height:1.08;letter-spacing:-.025em;text-wrap:balance}h2{font-size:clamp(27px,3.2vw,38px);line-height:1.12;letter-spacing:-.02em;text-wrap:balance;max-width:22em}h3{font-size:19px;line-height:1.3}
.in{max-width:1160px;margin:auto;padding:clamp(48px,7vw,88px) clamp(20px,5vw,48px)}p{max-width:62ch}img{display:block;width:100%;height:auto}
header{background:var(--g);color:#fff}header .in{padding-top:28px;padding-bottom:56px}nav{display:flex;justify-content:space-between;align-items:center;margin-bottom:clamp(28px,4vw,48px);font-weight:600}nav .in-link{margin-left:auto;margin-right:24px}.contact{margin-top:14px}.name{margin-top:28px}.by{font-weight:600;color:#F2B661;margin-bottom:-8px}nav a{color:#fff;font-weight:500;padding:10px 0}
.hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:clamp(32px,7vw,96px);align-items:center}.hero>div:first-child{display:grid;gap:24px;justify-items:start}.lead{font-size:20px;color:#DDEBDD}
.btn{display:inline-block;background:#F2B661;color:#24302a;font-weight:650;padding:15px 24px;border-radius:16px;text-decoration:none}.btn:hover{background:#f6c680}a:focus-visible{outline:3px solid #F2B661;outline-offset:3px}.small{font-size:15px;color:#DDEBDD}
.phone{width:340px;height:718px;border:10px solid #1D2421;border-radius:46px;overflow:hidden;background:var(--cream)}.phone iframe{border:0;width:390px;height:851px;transform:scale(.8205);transform-origin:0 0}.still{display:none;border:8px solid #1D2421;border-radius:36px;overflow:hidden;width:min(280px,100%);margin:auto}
.two{display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}.two>div{display:grid;gap:18px}.hyp{background:#fff;border-radius:16px;padding:28px}.hyp p{font-size:20px;line-height:1.45;font-weight:550;color:var(--g)}
.soft{background:var(--soft)}.shots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-top:36px}.shots img{border-radius:22px;box-shadow:0 12px 32px -14px #0b4a3580}.shots h3{margin:18px 0 4px}.shots p{font-size:16px}
.rows{list-style:none;margin-top:28px}.rows li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:8px 40px;padding:20px 0;border-top:1px solid #d9d1c5}
.dark{background:var(--g);color:#fff}.dark .rows li{border-color:#ffffff33}.cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin:28px 0}.cols div{background:#fff;border-radius:16px;padding:24px;display:grid;gap:8px;align-content:start}
@media(max-width:820px){.hero,.two{grid-template-columns:minmax(0,1fr)}.phone{display:none}.still{display:block}.live{display:none}.shots{grid-template-columns:1fr 1fr;gap:28px 18px}.cols,.rows li{grid-template-columns:minmax(0,1fr)}}`;

const rows = a => `<ul class="rows">${a.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>`;
const page = (l, t) => `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><title>${t.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="author" content="${t.name}"><meta name="description" content="${t.lead}">
<link rel="icon" type="image/png" href="../icon-192.png"><style>${css}</style></head><body>
<header><div class="in"><nav><span>Moment</span><a class="in-link" href="${LINKEDIN}">LinkedIn</a><a href="${t.other[0]}" lang="${t.other[2]}">${t.other[1]}</a></nav>
<div class="hero"><div><p class="by">${t.by}</p><h1>${t.h1}</h1><p class="lead">${t.lead}</p><a class="btn" href="../?demo">${t.open}</a><p class="small"><span class="live">${t.try} </span>${t.sample}</p></div>
<div><div class="phone"><iframe src="../?demo" title="${t.frame}" loading="lazy"></iframe></div><div class="still"><img src="img/today.png" alt="${t.flow[0][1]}" width="780" height="1688"></div></div></div></div></header>
<main>
<section><div class="in two"><div><h2>${t.problemH}</h2><p>${t.problem}</p></div><div class="hyp"><h3>${t.hypH}</h3><p>${t.hyp}</p></div></div></section>
<section class="soft"><div class="in"><h2>${t.flowH}</h2><div class="shots">${t.flow.map(([i, h, p]) => `<div><img src="img/${i}.png" alt="${h}" width="780" height="1688" loading="lazy"><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
<section><div class="in"><h2>${t.decH}</h2>${rows(t.dec)}</div></section>
<section class="dark"><div class="in"><h2>${t.learnH}</h2>${rows(t.learn)}</div></section>
<section class="soft"><div class="in"><h2>${t.testH}</h2><p style="margin-top:14px">${t.testLead}</p><div class="cols">${t.test.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div><p>${t.limit}</p></div></section>
<section><div class="in two" style="align-items:start"><h2>${t.roleH}</h2><div style="gap:0;justify-items:start"><p>${t.role}</p><h3 class="name">${t.name}</h3><a class="btn contact" href="${LINKEDIN}">${t.contact}</a></div></div></section>
</main></body></html>
`;

rmSync(at('site'), { recursive:true, force:true });
cpSync(at('dist'), at('site'), { recursive:true });
mkdirSync(at('site/case'), { recursive:true });
cpSync(at('portfolio/img'), at('site/case/img'), { recursive:true });
for (const [l, t] of Object.entries(T)) writeFileSync(at(`site/case/${t.file}`), page(l, t));
