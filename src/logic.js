// Pure logic: no screen, no storage. Answer levels run 0-4.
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
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const daysSinceDose = (d, doseWeekday) => (d.getDay() - doseWeekday + 7) % 7;

/* First matching rule wins */
export function getTip(a) {
  const word = id => QUESTIONS.find(q => q.id === id).options[a[id]].toLowerCase();
  if (a.nausea >= 3) return { art:'bowl',
    title:'Eat small, bland meals and sip water slowly through the day',
    why:`You noted ${word('nausea')} nausea and ${word('water')} of water so far, and small amounts are often easier on your stomach.` };
  if (a.appetite === 0) return { art:'egg',
    title:'Aim for protein first: a yogurt or an egg counts',
    why:'You said your appetite is very low, so it helps to start with the food that gives you the most.' };
  if (a.energy <= 1) return { art:'path',
    title:'A 10-minute walk after lunch can lift your energy',
    why:`You said your energy is ${word('energy')}, and a short, easy walk can be a gentle boost.` };
  return { art:'sun',
    title:"You're doing great. Keep your meals regular today",
    why:`You noted ${a.nausea ? word('nausea') : 'no'} nausea and ${word('energy')} energy, so a steady routine is all you need today.` };
}

/* Days in a row up to today, or up to yesterday if today is still open */
export function streak(log, today) {
  let d = log[key(today)] ? today : addDays(today, -1), n = 0;
  while (log[key(d)]) { n++; d = addDays(d, -1); }
  return n;
}

export function lastWeek(log, today, doseWeekday) {
  return Array.from({ length:7 }, (_, i) => {
    const d = addDays(today, i - 6), e = log[key(d)], since = daysSinceDose(d, doseWeekday);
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

/* Invented history, by days since the dose: [nausea, energy] */
const SAMPLE = [[1, 3], [4, 0], [3, 1], [2, 2], [1, 2], [1, 3], [0, 3]];
export function firstState(today, profile) {
  const log = {};
  if (profile.sampleHistory) for (let i = 1; i <= 6; i++) {
    const d = addDays(today, -i), [nausea, energy] = SAMPLE[daysSinceDose(d, profile.doseWeekday)];
    log[key(d)] = { nausea, energy, sample:true };
  }
  const lastDose = addDays(today, -daysSinceDose(today, profile.doseWeekday));
  return { v:1, firstDose:key(addDays(lastDose, -7 * (profile.weekAtFirstOpen - 1))), log };
}
export const treatmentWeek = (state, today) => Math.floor(daysBetween(fromKey(state.firstDose), today) / 7) + 1;
export const greeting = h => h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
