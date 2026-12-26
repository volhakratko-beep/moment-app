// Browser walk-through of the built app. Needs Playwright: node test/flow.cjs
const { chromium } = require('playwright'), A = require('node:assert/strict'), { spawn } = require('node:child_process');
(async () => {
  const srv = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], { cwd:__dirname + '/..', detached:true, stdio:'ignore' });
  const b = await chromium.launch(), errs = [];
  try {
    for (let i = 0; i < 50; i++) { try { await fetch('http://localhost:4179'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    const size = async (w, h, shots) => {
      const c = await b.newContext({ viewport:{ width:w, height:h }, reducedMotion:'reduce' }), p = await c.newPage();
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
      await p.clock.install({ time:new Date(2026, 11, 23, 9) });
      const T = () => p.innerText('#app'), snap = n => shots && p.screenshot({ path:`${shots}/${n}.png` });
      const url = 'http://localhost:4179';
      await p.goto(url); A.match(await T(), /Good morning, Anna[^]*Week 6 · Day 3 after your dose[^]*Next dose: Sunday/); await snap('1');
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
      await p.clock.setFixedTime(new Date(2026, 11, 27, 14)); await p.reload();
      A.match(await T(), /Week 7 · Dose day[^]*Every check-in counts[^]*Next dose: today/);
      await p.click('#tab-trends'); A.equal(await p.getAttribute('#chart', 'data-points'), '3'); await snap('6');
      await c.close();
    };
    await Promise.all([size(390, 844, process.env.SHOTS), size(320, 568), size(412, 915), size(800, 1280)]);
    A.deepEqual(errs, []); console.log('flow PASS');
  } finally { await b.close(); process.kill(-srv.pid); }
})().catch(e => { console.error(e); process.exit(1); });
