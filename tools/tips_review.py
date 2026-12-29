"""Builds docs/tips-review.docx, the sheet a doctor or dietitian fills in. Needs Node and python-docx."""
import json, subprocess, pathlib
from docx import Document
from docx.enum.section import WD_ORIENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
root = pathlib.Path(__file__).resolve().parent.parent
tips = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {TIPS} from './src/tips.js';console.log(JSON.stringify(TIPS.map(t=>({...t,cond:!!t.if}))))"], cwd=root))
RU = {
 'small-bland':'Ешьте понемногу простую пищу и пейте воду маленькими глотками весь день', 'cool-food':'Попробуйте сегодня прохладную еду или еду комнатной температуры', 'sit-up':'Посидите прямо некоторое время после еды',
 'dry-snack':'Держите рядом простые крекеры или тост', 'skip-greasy':'Отложите жареное и жирное на другой день', 'half-portion':'Начните с половины порции и сделайте паузу', 'water-sips':'Делайте несколько глотков воды каждые полчаса',
 'note-food':'Запишите, что вы ели перед началом тошноты', 'protein-first':'Начните с белка: подойдёт йогурт или яйцо', 'soup':'Если еда кажется слишком тяжёлой, попробуйте смузи или суп', 'by-the-clock':'Съешьте немного в привычное время еды',
 'protein-snack':'Добавьте один белковый перекус, например сыр или хумус', 'one-you-like':'Выберите одно блюдо, которое вам всё ещё нравится, и начните с него', 'one-real-meal':'Запланируйте сегодня один полноценный приём пищи в удобное время',
 'freezer':'Заморозьте два простых блюда на следующую неделю', 'short-rest':'Запланируйте один короткий отдых днём', 'one-thing':'Выберите одно важное дело на сегодня, остальное подождёт', 'walk':'Прогулка на 10 минут после обеда может прибавить сил',
 'small-bite':'Перекусите, если давно не ели', 'daylight':'Выйдите на десять минут на дневной свет', 'early-night':'Лягте сегодня на 30 минут раньше', 'stretch':'Сделайте лёгкую растяжку на пять минут',
 'light-meals':'Ешьте сегодня лёгкую пищу, даже если чувствуете себя хорошо', 'water-bottle':'Держите бутылку воды на виду', 'regular-meals':'У вас всё хорошо. Ешьте сегодня регулярно', 'add-veg':'Добавьте к одному приёму пищи овощ или цельнозерновой продукт',
 'longer-walk':'Прогуляйтесь сегодня чуть дольше', 'strength':'Попробуйте десять минут лёгких силовых упражнений', 'easy-shop':'Купите несколько простых продуктов до следующего укола'}
assert set(RU) == {t['id'] for t in tips}
STATES = [('nausea', 'Тошнота умеренная или сильная'), ('appetite', 'Аппетит очень низкий'), ('energy', 'Энергия низкая или очень низкая'), ('good', 'Ничего из перечисленного')]
def days(t):
    a, b = t['days']
    return 'любой' if [a, b] == [0, 99] else f'{a} и позже' if b == 99 else f'{a}–{b}'
doc = Document(); s = doc.sections[0]; s.orientation = WD_ORIENT.LANDSCAPE; s.page_width, s.page_height = Cm(29.7), Cm(21)
s.left_margin = s.right_margin = Cm(1.6); s.top_margin = s.bottom_margin = Cm(1.5)
doc.styles['Normal'].font.name = 'Calibri'; doc.styles['Normal'].font.size = Pt(10)
for h in ('Title', 'Heading 1'):
    f = doc.styles[h].font; f.color.rgb = RGBColor(0x0B, 0x4A, 0x35); fonts = doc.styles[h].element.rPr.rFonts; fonts.attrib.clear()
    for k in ('ascii', 'hAnsi', 'cs', 'eastAsia'): fonts.set(qn('w:' + k), 'Calibri')
doc.styles['Title'].font.size = Pt(22); doc.styles['Heading 1'].font.size = Pt(14)
doc.add_paragraph('Moment: проверка советов врачом или диетологом', style='Title')
doc.add_paragraph('Черновик, специалист его ещё не проверял. Moment задаёт четыре вопроса о самочувствии и показывает один общий совет на день. Приложение рассчитано на людей, которые раз в неделю делают укол препарата GLP-1.')
doc.add_paragraph('Как выбирается совет: сначала проверяется тошнота, затем аппетит, затем энергия. День 0 — день укола. Под каждым советом приложение пишет: «Общие советы, не медицинская рекомендация. Обратитесь к врачу, если симптомы тяжёлые».')
doc.add_heading('Общие вопросы', 1)
for q in ['Есть ли советы, которые могут навредить, например при диабете, болезнях почек или аллергии?', 'Верно ли разделение по дням: 0–2, 3–4, 5 и позже?', 'При сильной тошноте достаточно совета и строки о враче, или совет показывать не нужно?', 'При каких симптомах приложение должно сразу направлять к врачу?']:
    doc.add_paragraph(q, style='List Number')
W = [1.8, 5.8, 6.2, 5.2, 2.0, 5.5]
for state, name in STATES:
    doc.add_heading(name, 1); rows = [t for t in tips if t['state'] == state]
    tb = doc.add_table(rows=1, cols=6, style='Table Grid'); tb.autofit = False
    for c, x in zip(tb.rows[0].cells, ['Дни', 'Текст в приложении', 'Перевод', 'Почему этот совет (в приложении)', 'Подходит? да / нет', 'Как исправить']):
        c.text = ''; c.paragraphs[0].add_run(x).bold = True; sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:fill'), 'DDEBDD'); c._tc.get_or_add_tcPr().append(sh)
    h = OxmlElement('w:tblHeader'); tb.rows[0]._tr.get_or_add_trPr().append(h)
    for t in rows:
        r = tb.add_row(); cs = OxmlElement('w:cantSplit'); r._tr.get_or_add_trPr().append(cs)
        for c, x in zip(r.cells, [days(t), t['title'], RU[t['id']] + (' (если выпито не больше 1 литра)' if t['cond'] else ''), t['why'], '', '']): c.text = x
    for col, w in zip(tb.columns, W): col.width = Cm(w)
    for r in tb.rows:
        for c, w in zip(r.cells, W): c.width = Cm(w)
doc.add_heading('Кто проверил', 1); doc.add_paragraph('Имя, специальность: ______________________________     Дата: ____________')
(root / 'docs').mkdir(exist_ok=True); doc.save(root / 'docs/tips-review.docx'); print(len(tips), 'tips')
