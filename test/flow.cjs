// Browser walk-through of the built app. Needs Playwright: node test/flow.cjs
const { chromium } = require('playwright'), A = require('node:assert/strict'), { spawn } = require('node:child_process');
(async () => {
  const srv = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort', '--base', '/moment-app/'], { cwd:__dirname + '/..', detached:true, stdio:'ignore' });
  const b = await chromium.launch(), errs = [];
  try {
    for (let i = 0; i < 50; i++) { try { await fetch('http://localhost:4179'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    const size = async (w, h, shots) => {
      const c = await b.newContext({ viewport:{ width:w, height:h }, reducedMotion:'reduce' }), p = await c.newPage();
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
      await p.clock.install({ time:new Date(2026, 11, 23, 9) });
      const T = () => p.innerText('#app'), snap = n => shots && p.screenshot({ path:`${shots}/${n}.png` });
      const small = async p => A.equal(await p.$$eval('button,label:not(.plain),.field', e => e.filter(x => x.offsetParent && (x.offsetHeight < 44 || x.offsetWidth < 44)).length), 0);
      const url = 'http://localhost:4179/moment-app/';
      await p.goto(url);
      A.match(await T(), /Welcome to Moment/); A(await p.isDisabled('#begin')); A(await p.isDisabled('#week-less')); await snap('0');
      await p.fill('#name', 'Anna'); await p.click('label:has(#dose-0)');
      for (let i = 0; i < 6; i++) await p.click('#week-more');
      await p.click('#week-less'); A.equal(await p.innerText('#week-no'), 'Week 6'); A.equal(await p.inputValue('#name'), 'Anna'); await snap('0b');
      await small(p);
      A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click('#begin'); A.match(await T(), /Every check-in counts/); await p.click('#tab-trends'); A.match(await T(), /few more days/); await snap('0c'); await p.click('#totoday');
      // six earlier check-ins, as in the prototype
      await p.evaluate(() => { const s = JSON.parse(localStorage.moment); [[1, 2], [1, 3], [0, 3], [1, 3], [4, 0], [3, 1]].forEach(([nausea, energy], i) => { s.log[`2026-12-${17 + i}`] = { nausea, energy }; }); localStorage.moment = JSON.stringify(s); });
      await p.reload(); A.match(await T(), /Good morning, Anna[^]*Week 6 · Day 3 after your dose[^]*Next dose: Sunday/); await snap('1');
      await p.click('#start');
      for (const [i, id] of ['nausea', 'appetite', 'energy', 'water'].entries()) {
        A.match(await T(), new RegExp(`${i + 1} of 4`)); A(await p.isDisabled('#next'));
        await p.click(`label:has(#${id}-1)`); if (!i) await snap('2');
        if (i === 1) { await p.click('#back'); A(await p.isChecked('#nausea-1')); await p.click('#next'); }
        await p.click('#next');
      }
      A.match(await T(), /10-minute walk/); await snap('3');
      await p.click('#week'); A.equal(await p.getAttribute('#chart', 'data-points'), '7'); await snap('4');
      A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click('#totoday'); A.match(await T(), /Checked in ✓[^]*10-minute[^]*7-day/); await snap('5');
      await p.reload(); A.match(await T(), /Checked in ✓/);                                 // saved
      await p.clock.setFixedTime(new Date(2026, 11, 24, 14)); await p.reload();
      A.match(await T(), /Good afternoon[^]*Day 4[^]*How are you feeling[^]*7-day/);        // next day
      A.match(await T(), /Did yesterday's tip help[^]*10-minute/); await snap('9'); await small(p); await p.click('[data-helped=yes]'); A.match(await T(), /Thanks, noted/);
      await p.reload(); A.match(await T(), /Thanks, noted/); await p.click('#tab-trends'); A.match(await T(), /Tips that helped: 1 of 1[^]*10-minute/); await p.click('#tab-today');
      await p.clock.setFixedTime(new Date(2026, 11, 27, 14)); await p.reload();
      A.match(await T(), /Week 7 · Dose day[^]*Every check-in counts[^]*Next dose: today/);
      await p.click('#tab-trends'); A.equal(await p.getAttribute('#chart', 'data-points'), '3'); await snap('6');
      // edit: back discards, save keeps check-ins
      await p.click('#totoday'); await p.click('#edit'); A.equal(await p.inputValue('#name'), 'Anna'); A(await p.isChecked('#dose-0')); A.equal(await p.innerText('#week-no'), 'Week 7'); A(!await p.isVisible('#why-new'));
      await p.fill('#name', 'Zed'); await p.click('#back'); A.match(await T(), /Good afternoon, Anna/);
      await p.click('#edit');
      const dl = p.waitForEvent('download'); await p.fill('#time', '08:15'); await p.click('#calendar'); A.equal((await dl).suggestedFilename(), 'moment-reminder.ics');
      A.match(require('node:fs').readFileSync(await (await dl).path(), 'utf8'), /DTSTART:20261228T081500/); await p.locator('#reminder').scrollIntoViewIfNeeded(); await snap('10');
      await p.fill('#name', 'Maria'); await p.click('label:has(#dose-2)'); A(await p.isVisible('#why-new')); await p.click('#week-more'); await snap('7');
      A.equal(await p.$$eval('button,label:not(.plain),.field', e => e.filter(x => x.offsetParent && (x.offsetHeight < 44 || x.offsetWidth < 44)).length), 0);
      A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click('#save'); A.match(await T(), /Good afternoon, Maria[^]*Week 8 · Day 7 after your dose[^]*Next dose: Tuesday/); await snap('8');
      await p.reload(); A.match(await T(), /Maria/); await p.click('#tab-trends'); A.equal(await p.getAttribute('#chart', 'data-points'), '3'); await p.click('#tab-today');
      await p.click('#edit'); await p.click('label:has(#dose-5)'); await p.click('label:has(#moved-no)'); await p.click('#save'); A.match(await T(), /Day 2 after your dose[^]*Next dose: Friday/);
      // demo: sample week, and the saved data stays untouched
      const kept = await p.evaluate(() => localStorage.moment);
      await p.goto(url + '?demo'); A.match(await T(), /Good afternoon, Anna[^]*Week 6 · Day 3[^]*Did yesterday's tip help[^]*10-day/); A(await p.isVisible('.sample'));
      await p.click('#start'); for (const id of ['nausea-1', 'appetite-2', 'energy-1', 'water-2']) { await p.click(`label:has(#${id})`); await p.click('#next'); }
      await p.click('#week'); A.match(await T(), /eases by day 3[^]*a day earlier than last week[^]*Tips that helped/); await snap('11'); A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      A.equal(await p.evaluate(() => localStorage.moment), kept); await p.goto(url);
      // no name, markup in the name, and an update from the demo version
      await p.evaluate(() => { localStorage.moment = JSON.stringify({ v:1, firstDose:'2026-11-15', log:{ '2026-12-26':{ nausea:1, appetite:4, energy:3, water:2 }, '2026-12-25':{ nausea:1, energy:3, sample:true } } }); });
      await p.reload(); A.match(await T(), /Welcome/); await p.click('label:has(#dose-3)'); await p.click('#begin');
      A.match(await T(), /Good afternoon\n[^]*Week 1 · Day 4[^]*1-day check-in streak[^]*Next dose: Wednesday/);
      await p.evaluate(() => { localStorage.clear(); }); await p.reload();
      await p.fill('#name', '<b>x</b>'); await p.click('label:has(#dose-3)'); await p.click('#begin'); A.match(await T(), /Good afternoon, <b>x<\/b>/);
      await c.close();
    };
    await Promise.all([size(390, 844, process.env.SHOTS), size(320, 568), size(412, 915), size(800, 1280)]);
    A.deepEqual(errs, []); console.log('flow PASS');
  } finally { await b.close(); process.kill(-srv.pid); }
})().catch(e => { console.error(e); process.exit(1); });
