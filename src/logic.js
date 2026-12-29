// Pure logic: no screen, no storage. Answer levels run 0-4.
import { TIPS } from './tips.js';
export const QUESTIONS = [
  { id:'nausea',   text:'Any nausea today?',             options:['None','Slight','Mild','Moderate','Severe'] },
  { id:'appetite', text:'How is your appetite?',         options:['Very low','Low','Some','Almost normal','Normal'] },
  { id:'energy',   text:'How is your energy?',           options:['Very low','Low','Okay','Good','High'] },
  { id:'water',    text:'How much water so far today?',  options:['0 litres','0.5 litres','1 litre','1.5 litres','2+ litres'] },
];
export const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

/* Dates are local calendar days, stored as YYYY-MM-DD */
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

/* Dose schedule: [{ from, doseWeekday }], oldest first; weekday 0 = Sunday ... 6 = Saturday.
   A moved dose day adds an entry, so earlier days keep the day that was true then. */
const weekdayOn = (d, schedule) => (schedule.findLast(s => s.from <= key(d)) ?? schedule[0]).doseWeekday;
export function daysSinceDose(d, schedule) {
  let n = 0;
  while (addDays(d, -n).getDay() !== weekdayOn(addDays(d, -n), schedule)) n++;
  return n;
}

/* First matching rule wins */
export const tipState = a => a.nausea >= 3 ? 'nausea' : a.appetite === 0 ? 'appetite' : a.energy <= 1 ? 'energy' : 'good';
const inDays = (t, since) => since >= t.days[0] && since <= t.days[1];

/* Among tips that fit the answers and the day: new ones first, then those that helped,
   then the ones seen longest ago. A tip marked "Not really" comes back only if nothing else fits. */
export function pickTip(a, today, schedule, log = {}) {
  const since = daysSinceDose(today, schedule), state = tipState(a), seen = {};
  for (const k of Object.keys(log).sort()) if (k < key(today) && log[k].tip) seen[log[k].tip] = { ago:daysBetween(fromKey(k), today), helped:log[k].helped };
  const rank = t => { const s = seen[t.id]; return s ? [+(s.helped === 'no'), +(s.ago <= 3), 1, +(s.helped !== 'yes'), -s.ago] : [0, 0, 0, 0, 0]; };
  return TIPS.filter(t => t.state === state && inDays(t, since) && (!t.if || t.if(a)))
    .map(t => ({ t, r:rank(t) }))
    .sort((x, y) => { const i = x.r.findIndex((v, n) => v !== y.r[n]); return i < 0 ? 0 : x.r[i] - y.r[i]; })[0].t.id;
}
export const tipById = id => TIPS.find(t => t.id === id);

export function whyThisTip(a, id, day, schedule) {
  const word = q => QUESTIONS.find(x => x.id === q).options[a[q]].toLowerCase(), since = daysSinceDose(day, schedule);
  const noted = { nausea:`${word('nausea')} nausea`, appetite:'a very low appetite', energy:`${word('energy')} energy`,
    good:`${a.nausea ? word('nausea') : 'no'} nausea and ${word('energy')} energy` }[tipState(a)];
  return `You noted ${noted} on ${since ? `day ${since} after your dose` : 'your dose day'}, and ${tipById(id).why}.`;
}

/* Answers to "Did yesterday's tip help?" */
export function tipResults(log) {
  const rated = Object.keys(log).sort().reverse().map(k => log[k]).filter(e => tipById(e.tip) && (e.helped === 'yes' || e.helped === 'no'));
  const yes = rated.filter(e => e.helped === 'yes');
  return { tried:rated.length, helped:yes.length, titles:[...new Set(yes.map(e => tipById(e.tip).title))].slice(0, 3) };
}

/* ---------- Comparing dose weeks ---------- */
const doseWeek = (log, end, schedule) => {
  const since = daysSinceDose(end, schedule), start = addDays(end, -since);
  return { start, days:Array.from({ length:since + 1 }, (_, i) => log[key(addDays(start, i))]?.nausea) };
};
/* The day nausea came down to slight or none and stayed there; null if the check-ins cannot tell */
export function passedOn(days) {
  const last = days.findLastIndex(n => n >= 2);
  return last < 0 || days[last + 1] === undefined ? null : last + 1;
}
const calm = days => days[1] !== undefined && days[2] !== undefined && days.every(n => n === undefined || n <= 1);
export function compareWeeks(log, today, schedule) {
  const cur = doseWeek(log, today, schedule), prev = doseWeek(log, addDays(cur.start, -1), schedule), older = doseWeek(log, addDays(prev.start, -1), schedule);
  const compare = (a, b, now, then) => {
    const x = passedOn(a.days), y = passedOn(b.days), days = n => n === 1 ? 'a day' : `${n} days`;
    if (!y) return null;
    if (x) return x < y ? `${now} your nausea passed on day ${x}, ${days(y - x)} earlier than ${then}.`
      : x === y ? `${now} your nausea passed on day ${x}, the same as ${then}.`
      : `${now} your nausea passed on day ${x}. It was day ${y} ${then}.`;
    return calm(a.days) ? `${now} you noted little or no nausea. It passed on day ${y} ${then}.` : null;
  };
  let text = compare(cur, prev, 'This week', 'last week');
  if (text) return { text, rows:[['This week', cur.days], ['Last week', prev.days]] };
  const y = passedOn(prev.days);
  if (y && cur.days.length > 1 && cur.days.some(n => n >= 2)) return { text:`Last week your nausea passed on day ${y}.`, rows:[['This week', cur.days], ['Last week', prev.days]] };
  text = compare(prev, older, 'Last week', 'the week before');
  return text && { text, rows:[['Last week', prev.days], ['Week before', older.days]] };
}

/* ---------- One reminder a day ---------- */
/* Two weeks ahead, never on a day that already has a check-in. Opening the app renews them,
   so someone who stops using the app stops hearing from it. */
export function upcomingReminders(time, log, now, count = 14) {
  if (!time) return [];
  const [h, m] = time.split(':').map(Number);
  return Array.from({ length:count }, (_, i) => { const d = addDays(now, i); d.setHours(h, m); return d; }).filter(d => d > now && !log[key(d)]);
}
/* For browsers, which cannot remind on their own: a calendar entry, daily for four weeks */
export function calendarFile(time, now, url) {
  const [first] = upcomingReminders(time, {}, now), p = n => String(n).padStart(2, '0');
  const at = d => `${key(d).replaceAll('-', '')}T${p(d.getHours())}${p(d.getMinutes())}00`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Moment//Check-in//EN', 'BEGIN:VEVENT', `UID:moment-${at(now)}@moment`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${at(first)}`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY;COUNT=28',
    'SUMMARY:Moment check-in', `DESCRIPTION:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Moment check-in', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

/* Days in a row up to today, or up to yesterday if today is still open */
export function streak(log, today) {
  let d = log[key(today)] ? today : addDays(today, -1), n = 0;
  while (log[key(d)]) { n++; d = addDays(d, -1); }
  return n;
}

export function lastWeek(log, today, schedule) {
  return Array.from({ length:7 }, (_, i) => {
    const d = addDays(today, i - 6), e = log[key(d)], since = daysSinceDose(d, schedule);
    return { label:i === 6 ? 'Today' : WEEKDAYS[d.getDay()].slice(0, 3), since, dose:since === 0, ...(e && { nausea:e.nausea, energy:e.energy }) };
  });
}

/* The sentence only claims what the week's check-ins show */
export function insight(week) {
  const days = week.filter(d => 'nausea' in d);
  if (days.length < 3) return 'Check in on a few more days and your pattern will show up here.';
  const max = Math.max(...days.map(d => d.nausea));
  if (max === 0) return 'No nausea noted this week.';
  const on = n => days.find(d => d.since === n)?.nausea, today = week[6];
  if (on(1) > 0 && today.since > 1 && today.nausea >= 3) return 'Nausea rose the day after your dose and is still with you today. Take it gently.';
  const peak = days.filter(d => d.nausea === max);
  if (peak.length === 1 && peak[0].since === 1)
    return on(3) < max && on(3) <= 2 ? 'Nausea is highest the day after your dose and eases by day 3.' : 'Nausea was highest the day after your dose.';
  return 'Your nausea changed from day to day this week.';
}

export const MAX_WEEK = 200;
export const doseDay = state => state.schedule.at(-1).doseWeekday;
export function newState(today, { name, doseWeekday, week }, log = {}) {
  return { v:3, name:name.trim(), schedule:[{ from:key(today), doseWeekday }], week:{ on:key(today), n:week }, log };
}
/* moved: true = the dose day changes from today; false = the old day was a mistake, so fix the past too */
export function editState(state, today, { name, doseWeekday, week, moved }) {
  const entry = { from:key(today), doseWeekday };
  const schedule = doseWeekday === doseDay(state) ? state.schedule
    : moved ? [...state.schedule.filter(s => s.from < entry.from), entry] : [entry];
  return { ...state, name:name.trim(), schedule, week:{ on:key(today), n:week } };
}
/* Version 2 had one fixed dose day, counted from the first dose */
export const fromV2 = s => ({ v:3, name:s.name, schedule:[{ from:s.firstDose, doseWeekday:s.doseWeekday }], week:{ on:s.firstDose, n:1 }, log:s.log });
/* Version 1 was a demo with invented days: keep only real check-ins */
export const realEntries = log => Object.fromEntries(Object.entries(log ?? {}).filter(([, e]) => !e.sample));
/* The week goes up by one on every dose day after the one it was set on */
export function treatmentWeek({ week, schedule }, today) {
  let n = week.n;
  for (let d = addDays(fromKey(week.on), 1); key(d) <= key(today); d = addDays(d, 1)) if (d.getDay() === weekdayOn(d, schedule)) n++;
  return n;
}
export const greeting = h => h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

/* Portfolio demo (?demo): two invented dose weeks, always opened on day 3 after the dose */
export function demoState(today) {
  const s = newState(addDays(today, -6), { name:'Anna', doseWeekday:addDays(today, -3).getDay(), week:5 });
  [[1, 3, 'regular-meals', 'yes'], [4, 0, 'small-bland', 'yes'], [4, 1, 'cool-food', 'no'], [2, 1, 'walk', 'yes'], [1, 2, 'add-veg'], [1, 3, 'strength', 'yes'], [0, 3, 'easy-shop'],
    [1, 3, 'light-meals'], [4, 0, 'sit-up', 'yes'], [3, 1, 'dry-snack']]
    .forEach(([nausea, energy, tip, helped], i) => { s.log[key(addDays(today, i - 10))] = { nausea, energy, tip, ...(helped && { helped }) }; });
  return s;
}
