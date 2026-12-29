import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import './style.css';
import { remindersSupported, allowReminders, syncReminders } from './reminders.js';
import { QUESTIONS, WEEKDAYS, key, daysSinceDose, pickTip, tipById, whyThisTip, tipResults, compareWeeks, calendarFile, addDays, streak, lastWeek, insight, newState, demoState, editState, fromV2, doseDay, realEntries, MAX_WEEK, treatmentWeek, greeting } from './logic.js';
import { G, hills, pic, ART, ICON, glyph } from './art.js';

/* ---------- Saved on this phone only ---------- */
const STORE = 'moment';
const now = () => new Date();
const DEMO = 'demo' in document.documentElement.dataset || new URLSearchParams(location.search).has('demo'); // sample data, kept in memory only
let oldLog = {};
function load() {
  if (DEMO) return demoState(now());
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s?.v === 3) return s;
    if (s?.v === 2) return fromV2(s);
    if (s?.v === 1) oldLog = realEntries(s.log);
  } catch { /* start fresh */ }
  return null; // not set up yet
}
function save(s) { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* keep working from memory */ } }

let state = load();
let form = { name:'', doseWeekday:null, week:1, moved:true, reminder:null };
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let screen = 'today', step = 0, answers = {}, shownDay = key(now());
const entry = () => state.log[key(now())];
const yesterday = () => state.log[key(addDays(now(), -1))];
// check-ins saved before version 1.3 have no tip id
const tipOf = e => tipById(e.tip) ?? tipById(pickTip(e, now(), state.schedule));
let latest = null; // the check-in just made, for the tip screen

/* ---------- Name, dose day, week: shared by first launch and Edit ---------- */
const details = () => `
    <div class="ask"><label class="plain" for="name">What should we call you? <span class="grey">(optional)</span></label><input class="field" id="name" type="text" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" value="${esc(form.name)}"></div>
    <fieldset class="ask"><legend>Which day do you take your dose?</legend><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(d =>
      `<label class="day"><input type="radio" name="dose" id="dose-${d}" value="${d}" aria-label="${WEEKDAYS[d]}" ${form.doseWeekday === d ? 'checked' : ''}>${WEEKDAYS[d].slice(0, 3)}</label>`).join('')}</div></fieldset>
    <fieldset class="ask" id="why-new" hidden><legend>What changed?</legend><div class="reasons">
      <label class="day"><input type="radio" name="moved" id="moved-yes" value="1" checked>My dose day moved</label>
      <label class="day"><input type="radio" name="moved" id="moved-no" value="0">I picked the wrong day before</label></div></fieldset>
    <div class="ask" role="group" aria-labelledby="week-q"><p id="week-q" class="q">Which week of treatment are you in?</p><div class="stepper"><button id="week-less" aria-label="One week less" ${form.week <= 1 ? 'disabled' : ''}>−</button><output id="week-no" aria-live="polite">Week ${form.week}</output><button id="week-more" aria-label="One week more" ${form.week >= MAX_WEEK ? 'disabled' : ''}>+</button></div></div>`;
const reminder = () => `
    <div class="ask" id="reminder">${remindersSupported ? `<label class="switch" for="remind-on"><span>One gentle reminder a day</span><input type="checkbox" role="switch" id="remind-on" ${form.reminder ? 'checked' : ''}></label>`
      : '<p class="q">One gentle reminder a day</p>'}
      <div id="remind-time" class="ask" ${remindersSupported && !form.reminder ? 'hidden' : ''}><label class="plain" for="time">What time suits you?</label><input class="field" id="time" type="time" value="${form.reminder ?? '09:00'}" required>
      ${remindersSupported ? '<p class="note">Skipped on days you have checked in. Stops by itself if you leave the app for two weeks.</p>'
        : `<button class="btn second" id="calendar" ${DEMO ? 'disabled' : ''}>Add to my calendar</button><p class="note">A browser cannot remind you by itself, so your calendar does it, for four weeks.</p>`}</div>
      <p class="note strong" id="remind-off" hidden>Notifications are off for Moment. You can turn them on in your phone settings.</p></div>`;

/* ---------- Did yesterday's tip help? ---------- */
const feedback = () => { const e = yesterday(); if (!tipById(e?.tip)) return '';
  return `<section class="card ask" id="feedback">${e.helped ? '<p class="q" tabindex="-1">Thanks, noted.</p>'
    : `<div><h2 class="q" id="fb-q">Did yesterday's tip help?</h2><p class="grey" style="font-size:15px;margin-top:4px">${tipById(e.tip).title}</p></div><div class="three" role="group" aria-labelledby="fb-q">${[['yes', 'Yes'], ['no', 'Not really'], ['skip', "Didn't try"]].map(([v, t]) => `<button data-helped="${v}">${t}</button>`).join('')}</div>`}</section>`; };
const helped = () => { const r = tipResults(state.log); if (!r.tried) return '';
  return `<section class="card ask" id="helped"><h2 class="q">Tips that helped: ${r.helped} of ${r.tried} you tried</h2>${r.titles.length ? `<ul>${r.titles.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</section>`; };

/* ---------- This dose week next to the last one ---------- */
const NAUSEA = ['#FBF1EA', '#F3D9C8', '#E5AE8D', '#D4845A', '#B9541F'];
const weeks = () => { const c = compareWeeks(state.log, now(), state.schedule);
  if (!c) return '<p class="note" id="weeks">Keep checking in after your next dose, and you will see how your weeks compare.</p>';
  const cell = (n, i) => `<i style="${n === undefined ? '' : `background:${NAUSEA[n]};border-color:${n < 2 ? '#DDBBA6' : NAUSEA[n]}`}" class="${n === undefined ? 'none' : ''}"></i>`;
  const say = days => days.slice(0, 7).map((n, i) => `${i ? `day ${i}` : 'dose day'} ${n === undefined ? 'no check-in' : QUESTIONS[0].options[n].toLowerCase()}`).join(', ');
  return `<section class="card ask" id="weeks"><h2 class="q">${c.text}</h2><div class="grid" role="img" aria-label="Nausea by day. ${c.rows.map(([l, d]) => `${l}: ${say(d)}`).join('. ')}.">
    ${c.rows.map(([l, d]) => `<span>${l}</span>${Array.from({ length:7 }, (_, i) => cell(d[i], i)).join('')}`).join('')}
    <span></span>${['Dose', 1, 2, 3, 4, 5, 6].map(d => `<b>${d}</b>`).join('')}</div><p class="note">Darker means more nausea. Passed means slight or none.</p></section>`; };
const hasPast = () => Object.keys(state.log).some(k => k < key(now()));

/* ---------- Screens ---------- */
const tabs = () => `<nav aria-label="Main">${[['today','Today'],['trends','Trends']].map(([id, t]) =>
  `<button id="tab-${id}" data-go="${id}" ${screen === id ? 'aria-current="page"' : ''}>${ICON[id]}${t}</button>`).join('')}</nav>`;

const VIEWS = {
  setup: () => `<main>
    <div><h1 tabindex="-1">Welcome to Moment</h1><p class="grey" style="margin-top:6px">Three quick things, so your days line up with your dose.</p></div>
    ${details()}
    <p class="note">Your answers stay on this device. No account needed.</p></main>
    <div class="foot"><button class="btn primary" id="begin" disabled>Start</button></div>`,

  edit: () => `<header class="top"><button id="back" aria-label="Back">${ICON.back}</button><h1 tabindex="-1">Your details</h1></header>
    <main>${details()}${reminder()}</main>
    <div class="foot"><button class="btn primary" id="save">Save</button></div>`,

  today: () => {
    const d = now(), e = entry(), n = streak(state.log, d), since = daysSinceDose(d, state.schedule);
    return `<main>
    <div><h1 tabindex="-1">${greeting(d.getHours())}${state.name ? `, ${esc(state.name)}` : ''}</h1><div class="hello"><p class="grey">Week ${treatmentWeek(state, d)} · ${since ? `Day ${since} after your dose` : 'Dose day'}</p><button id="edit" aria-label="Edit your details">Edit</button></div></div>
    <section class="card pic">${pic(hills(e ? 38 : 66))}<div>${e
      ? `<h2 class="done">Checked in ✓</h2><div><p class="grey" style="font-size:15px">Today's tip</p><p id="tip-title" style="font-size:18px;line-height:1.4;font-weight:600;margin-top:4px">${tipOf(e).title}</p></div>`
      : `<h2>How are you feeling today?</h2><button class="btn primary" id="start">Check in (30 sec)</button>`}</div></section>
    ${feedback()}
    <div class="facts"><p>${ICON.leaf}<span id="streak">${n ? `${n}-day check-in streak` : 'Every check-in counts'}</span></p><p>${ICON.cal}<span>Next dose: ${since ? WEEKDAYS[doseDay(state)] : 'today'}</span></p></div>
    ${e && !state.reminder && !DEMO ? '<button class="link" id="remind">Set a daily reminder</button>' : ''}
  </main>${tabs()}`; },

  checkin: () => { const q = QUESTIONS[step]; return `
    <header class="top"><button id="back" aria-label="Back">${ICON.back}</button><h1>Quick check-in</h1><p>${step + 1} of 4</p></header>
    <div class="bar" aria-hidden="true">${QUESTIONS.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
    <main><fieldset><legend><h2 tabindex="-1" style="font-size:26px">${q.text}</h2></legend>${q.options.map((o, i) =>
      `<label><input type="radio" name="${q.id}" id="${q.id}-${i}" value="${i}" ${answers[q.id] === i ? 'checked' : ''}>${glyph(q.id, i)}${o}</label>`).join('')}</fieldset></main>
    <div class="foot"><button class="btn primary" id="next" ${q.id in answers ? '' : 'disabled'}>${step === 3 ? 'See my tip' : 'Next'}</button></div>`; },

  tip: () => { const t = tipOf(latest); return `<main>
    <h1 tabindex="-1">Your tip for today</h1>
    <section class="card pic">${pic(ART[t.art])}<div><h2>${t.title}</h2></div></section>
    <p class="why"><b>Why this tip</b>${whyThisTip(latest, t.id, now(), state.schedule)}</p>
    <p class="note${latest.nausea === 4 ? ' strong' : ''}">General wellbeing tips, not medical advice. Contact your doctor if symptoms are severe.</p></main>
    <div class="foot"><button class="btn primary" id="gotit" data-go="today">Got it</button><button class="btn second" id="week" data-go="trends">See my week</button></div>`; },

  trends: () => { const w = lastWeek(state.log, now(), state.schedule); return `<main>
    <h1 tabindex="-1">Your week</h1>
    <section class="card chart"><div class="key" aria-hidden="true">
      <span><svg width="22" height="12"><path d="M0 6h22" stroke="#C2602E" stroke-width="2.5"/><rect x="6.5" y="1.5" width="9" height="9" rx="1.5" fill="#C2602E"/></svg>Nausea</span>
      <span><svg width="22" height="12"><path d="M0 6h22" stroke="${G}" stroke-width="2.5"/><circle cx="11" cy="6" r="5" fill="${G}"/></svg>Energy</span></div>${chart(w)}</section>
    <p class="insight" id="insight">${insight(w)}</p>
    ${weeks()}${helped()}
    <button class="btn primary" id="totoday" data-go="today">Back to Today</button></main>${tabs()}`; },
};

function chart(week) {
  const x = i => 56 + i * 41, y = v => 196 - v * 42, has = d => d && 'nausea' in d;
  // equal values: nudge apart so both points stay visible
  const pos = (d, k) => y(d[k]) + (d.nausea === d.energy ? (k === 'nausea' ? -6 : 6) : 0);
  // a missed day leaves a gap in the line
  const line = (k, c) => `<path d="${week.map((d, i) => has(d) ? `${has(week[i - 1]) ? 'L' : 'M'}${x(i)} ${pos(d, k)}` : '').join('')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const dots = week.map((d, i) => { if (!has(d)) return ''; const r = i === 6 ? 7 : 5;
    return `<rect x="${x(i) - r}" y="${pos(d, 'nausea') - r}" width="${2 * r}" height="${2 * r}" rx="2" fill="#C2602E" stroke="#fff" stroke-width="2"/><circle cx="${x(i)}" cy="${pos(d, 'energy')}" r="${r + .5}" fill="${G}" stroke="#fff" stroke-width="2"/>`; }).join('');
  const words = week.map(d => `${d.label}${d.dose ? ' (dose day)' : ''}: ${has(d) ? `nausea ${QUESTIONS[0].options[d.nausea].toLowerCase()}, energy ${QUESTIONS[2].options[d.energy].toLowerCase()}` : 'no check-in'}`).join('; ');
  return `<svg viewBox="0 0 330 250" role="img" id="chart" data-points="${week.filter(has).length}" aria-label="Last 7 days. ${words}.">
    ${week.map((d, i) => d.dose ? `<rect x="${x(i) - 19}" y="0" width="38" height="242" rx="10" fill="#DDEBDD"/><text x="${x(i)}" y="17" text-anchor="middle" fill="${G}" font-weight="650">Dose</text>` : '').join('')}
    ${[0, 2, 4].map(v => `<path d="M40 ${y(v)}H322" stroke="#2E3431" stroke-opacity=".12"/><text x="0" y="${y(v) + 4}" fill="#626A65">${['Low', '', 'Mid', '', 'High'][v]}</text>`).join('')}
    ${line('nausea', '#C2602E')}${line('energy', G)}${dots}
    ${week.map((d, i) => `<text x="${x(i)}" y="232" text-anchor="middle" fill="${i === 6 ? '#2E3431' : '#626A65'}" ${i === 6 ? 'font-weight="700"' : ''}>${d.label}</text>`).join('')}</svg>`;
}

/* ---------- Navigation ---------- */
const app = document.getElementById('app');
function show(name, focus = true) {
  screen = name; shownDay = key(now());
  app.innerHTML = VIEWS[name]();
  if (focus) app.querySelector('[tabindex="-1"]').focus({ preventScroll:true });
}
function goBack() {
  if (screen === 'checkin' && step > 0) { step--; show('checkin'); }
  else if (screen !== 'today' && screen !== 'setup') show('today');
  else return false;
  return true;
}
const sync = () => { if (state && !DEMO) syncReminders(state.reminder, state.log, now()); };
function openEdit() {
  form = { name:state.name, doseWeekday:doseDay(state), week:Math.min(MAX_WEEK, treatmentWeek(state, now())), moved:true, reminder:state.reminder ?? null };
  show('edit');
}
async function saveEdit() {
  if (remindersSupported && !DEMO && form.reminder && !await allowReminders()) {
    form.reminder = null; document.getElementById('remind-on').checked = false; document.getElementById('remind-time').hidden = true;
    const off = document.getElementById('remind-off'); off.hidden = false; off.scrollIntoView({ block:'center' }); return;
  }
  state = { ...editState(state, now(), { ...form, moved:form.moved && hasPast() }), reminder:form.reminder };
  save(state); sync(); show('today');
}
function addToCalendar() {
  const time = document.getElementById('time').value; if (!time) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([calendarFile(time, now(), location.origin + location.pathname)], { type:'text/calendar' }));
  a.download = 'moment-reminder.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  form.reminder = time; state.reminder = time; save(state);
  document.getElementById('calendar').textContent = 'Open the file to finish';
}
function finish() {
  latest = { ...answers, tip:pickTip(answers, now(), state.schedule, state.log) };
  state.log[key(now())] = latest;
  save(state); sync();
  show('tip');
}
function setWeek(n) {
  form.week = Math.min(MAX_WEEK, Math.max(1, n));
  document.getElementById('week-no').textContent = `Week ${form.week}`;
  document.getElementById('week-less').disabled = form.week === 1;
  document.getElementById('week-more').disabled = form.week === MAX_WEEK;
}
app.addEventListener('input', e => { if (e.target.id === 'name') form.name = e.target.value; });
app.addEventListener('keydown', e => { if (e.target.id === 'name' && e.key === 'Enter') e.target.blur(); });
app.addEventListener('change', e => {
  if (e.target.name === 'dose') {
    form.doseWeekday = +e.target.value;
    if (screen === 'setup') document.getElementById('begin').disabled = false;
    else document.getElementById('why-new').hidden = form.doseWeekday === doseDay(state) || !hasPast();
  }
  if (e.target.id === 'remind-on') {
    form.reminder = e.target.checked ? document.getElementById('time').value || '09:00' : null;
    document.getElementById('remind-time').hidden = !e.target.checked; document.getElementById('remind-off').hidden = true;
  }
  if (e.target.id === 'time' && e.target.value && remindersSupported) form.reminder = e.target.value;
  if (e.target.name === 'moved') form.moved = e.target.value === '1';
  if (screen !== 'checkin') return;
  answers[QUESTIONS[step].id] = +e.target.value;
  document.getElementById('next').disabled = false;
});
app.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.go) return show(b.dataset.go);
  if (b.id === 'week-less') setWeek(form.week - 1);
  if (b.id === 'week-more') setWeek(form.week + 1);
  if (b.id === 'edit') openEdit();
  if (b.id === 'remind') { openEdit(); document.getElementById('reminder').scrollIntoView({ block:'center' }); }
  if (b.id === 'calendar') addToCalendar();
  if (b.id === 'save') saveEdit();
  if (b.dataset.helped && yesterday()) {
    yesterday().helped = b.dataset.helped; save(state);
    document.getElementById('feedback').outerHTML = feedback(); document.querySelector('#feedback .q').focus({ preventScroll:true });
  }
  if (b.id === 'begin') { state = newState(now(), form, oldLog); save(state); show('today'); }
  if (b.id === 'start') { step = 0; answers = {}; show('checkin'); }
  if (b.id === 'back') goBack();
  if (b.id === 'next') { if (step < 3) { step++; show('checkin'); } else finish(); }
});
/* Reopened on a new day: show that day. A check-in in progress is left alone. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sync();
  if (!document.hidden && !['checkin', 'setup', 'edit'].includes(screen) && shownDay !== key(now())) show('today');
});
if (Capacitor.isNativePlatform()) App.addListener('backButton', () => { if (!goBack()) App.minimizeApp(); });
document.body.classList.toggle('demo', DEMO);
if (DEMO) app.insertAdjacentHTML('beforebegin', '<p class="sample">Demo with sample data. Nothing is saved.</p>');
show(state ? 'today' : 'setup', false);
sync();
