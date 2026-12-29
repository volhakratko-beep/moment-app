// Runs the Android-only code in a browser with a stand-in for the phone's plugins. Needs Playwright.
const { chromium } = require('playwright'), A = require('node:assert/strict'), { spawn } = require('node:child_process');
(async () => {
  const srv = spawn('npx', ['vite', 'preview', '--port', '4184', '--strictPort'], { cwd:__dirname + '/..', detached:true, stdio:'ignore' });
  const b = await chromium.launch(), errs = [], url = 'http://localhost:4184';
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(url); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    const p = await b.newPage({ viewport:{ width:390, height:844 }, reducedMotion:'reduce' });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && errs.push(m.text()));
    await p.addInitScript(() => {
      window.phone = { allowed:localStorage.allowed !== 'no', pending:JSON.parse(localStorage.pending ?? '[]'), back:null, minimized:0 };
      const plugins = {
        LocalNotifications:{
          requestPermissions:() => ({ display:phone.allowed ? 'granted' : 'denied' }), checkPermissions:() => ({ display:phone.allowed ? 'granted' : 'denied' }),
          getPending:() => ({ notifications:phone.pending }),
          cancel:o => { phone.pending = phone.pending.filter(n => !o.notifications.some(x => x.id === n.id)); localStorage.pending = JSON.stringify(phone.pending); },
          schedule:o => { phone.pending.push(...JSON.parse(JSON.stringify(o.notifications))); localStorage.pending = JSON.stringify(phone.pending); return { notifications:[] }; } },
        App:{ minimizeApp:() => { phone.minimized++; } } };
      window.androidBridge = { postMessage() {} };
      window.Capacitor = { PluginHeaders:[
        { name:'LocalNotifications', methods:Object.keys(plugins.LocalNotifications).map(name => ({ name, rtype:'promise' })) },
        { name:'App', methods:[{ name:'addListener', rtype:'callback' }, { name:'removeListener', rtype:'promise' }, { name:'minimizeApp', rtype:'promise' }] }],
        nativePromise:async (n, m, o) => plugins[n][m]?.(o), nativeCallback:(n, m, o, cb) => { if (o.eventName === 'backButton') phone.back = cb; return 'id'; } };
    });
    await p.clock.install({ time:new Date(2026, 11, 23, 9) }); await p.goto(url);
    const pending = async n => { await p.waitForFunction(n => phone.pending.length === n, n); return p.evaluate(() => phone.pending); };
    const setUp = async () => { await p.click('label:has(#dose-0)'); await p.click('#begin'); await p.click('#edit'); };
    await setUp(); A(!await p.isVisible('#calendar')); A(!await p.isVisible('#time'));
    await p.click('label.switch'); await p.fill('#time', '19:30'); await p.locator('#reminder').scrollIntoViewIfNeeded(); if (process.env.SHOTS) await p.screenshot({ path:process.env.SHOTS + '/12.png' });
    await p.click('#save'); let q = await pending(14);
    A.equal(new Date(q[0].schedule.at).getTime(), new Date(2026, 11, 23, 19, 30).getTime()); A.equal(q[0].isExactNotification, false); A(!/nausea|dose|medic|GLP/i.test(JSON.stringify(q)));
    // checking in removes today's reminder
    await p.click('#start'); for (const id of ['nausea', 'appetite', 'energy', 'water']) { await p.click(`label:has(#${id}-2)`); await p.click('#next'); }
    q = await pending(13); A.equal(new Date(q[0].schedule.at).getDate(), 24);
    // phone back button: tip, Today, then out of the app
    await p.evaluate(() => phone.back({})); A.match(await p.innerText('#app'), /Checked in/); await p.evaluate(() => phone.back({})); A.equal(await p.evaluate(() => phone.minimized), 1);
    // reopening renews two weeks; switching off clears them
    await p.clock.setFixedTime(new Date(2026, 11, 26, 9)); await p.reload(); q = await pending(14); A.equal(new Date(q[13].schedule.at).getDate(), 8);
    await p.click('#edit'); A(await p.isChecked('#remind-on')); A.equal(await p.inputValue('#time'), '19:30'); await p.click('label.switch'); await p.click('#save'); await pending(0);
    // refused permission: say so, schedule nothing
    await p.evaluate(() => { localStorage.clear(); localStorage.allowed = 'no'; }); await p.reload(); await setUp();
    await p.click('label.switch'); await p.click('#save'); A(await p.isVisible('#remind-off')); A(!await p.isChecked('#remind-on')); await p.click('#save'); A.match(await p.innerText('#app'), /How are you feeling/); await pending(0);
    A.deepEqual(errs, []); console.log('native PASS');
  } finally { await b.close(); process.kill(-srv.pid); }
})().catch(e => { console.error(e); process.exit(1); });
