import test from 'node:test';
import assert from 'node:assert/strict';
import { TIPS } from '../src/tips.js';
import { addDays, key, daysSinceDose, pickTip, tipState, tipById, whyThisTip, tipResults, compareWeeks, passedOn, upcomingReminders, calendarFile, streak, lastWeek, insight, newState, editState, fromV2, doseDay, realEntries, treatmentWeek, demoState } from '../src/logic.js';
const on = doseWeekday => [{ from:'2026-01-01', doseWeekday }];
const WED = new Date(2026, 11, 23, 9);
// The prototype's week: dose on Sunday, today is Wednesday
const PAST = [[1, 2], [1, 3], [0, 3], [1, 3], [4, 0], [3, 1]];
const sampleWeek = () => ({ log:Object.fromEntries(PAST.map(([nausea, energy], i) => [key(addDays(WED, i - 6)), { nausea, energy }])) });

test('every answer set on every day gets a tip that fits', () => {
  for (let i = 0; i < 625; i++) for (let d = 0; d < 13; d++) {
    const a = { nausea:i % 5, appetite:(i / 5 | 0) % 5, energy:(i / 25 | 0) % 5, water:i / 125 | 0 };
    const want = a.nausea >= 3 ? 'nausea' : a.appetite === 0 ? 'appetite' : a.energy <= 1 ? 'energy' : 'good';
    const day = addDays(WED, d), since = daysSinceDose(day, on(0)), t = tipById(pickTip(a, day, on(0)));
    assert.equal(tipState(a), want); assert.equal(t.state, want); assert.ok(since >= t.days[0] && since <= t.days[1]);
    assert.match(whyThisTip(a, t.id, day, on(0)), /^You noted [^]* nausea|appetite|energy/); assert.ok(!whyThisTip(a, t.id, day, on(0)).includes('undefined'));
  }
  assert.equal(new Set(TIPS.map(t => t.id)).size, TIPS.length);
});
test('day 1 and day 5 get different tips, and each has a choice', () => {
  const at = (s, d) => TIPS.filter(t => t.state === s && d >= t.days[0] && d <= t.days[1]).map(t => t.id);
  for (const s of ['nausea', 'appetite', 'energy', 'good']) {
    for (let d = 0; d < 7; d++) assert.ok(at(s, d).length >= 2, `${s} ${d}`);
    assert.notDeepEqual(at(s, 1), at(s, 5));
  }
});
test('tips rotate, and one that did not help steps back', () => {
  const a = { nausea:4, appetite:2, energy:2, water:1 }, sch = on(0), mon = addDays(WED, -2), log = {};
  const first = pickTip(a, mon, sch, log); log[key(mon)] = { ...a, tip:first };
  const second = pickTip(a, addDays(mon, 1), sch, log); assert.notEqual(second, first);
  const next = addDays(mon, 7), group = TIPS.filter(t => t.state === 'nausea' && t.days[0] <= 1);
  const old = {}; group.forEach((t, i) => { old[key(addDays(mon, -10 - i))] = { ...a, tip:t.id, helped:i === 2 ? 'yes' : 'no' }; });
  assert.equal(pickTip(a, next, sch, old), group[2].id);
  group.forEach((t, i) => { old[key(addDays(mon, -10 - i))].helped = 'no'; }); assert.ok(pickTip(a, next, sch, old));
  assert.deepEqual(tipResults({ a:{ tip:'walk', helped:'yes' }, b:{ tip:'walk', helped:'no' }, c:{ tip:'sit-up', helped:'skip' }, d:{} }), { tried:2, helped:1, titles:[tipById('walk').title] });
});
test('weeks are compared only when the check-ins can tell', () => {
  assert.equal(passedOn([1, 4, 3, 1]), 3); assert.equal(passedOn([1, 4, 3]), null); assert.equal(passedOn([1, 4, undefined, 1]), null);
  assert.equal(passedOn([1, 1]), null); assert.equal(passedOn([1, 4, 1, 3, 0]), 4);
  // rows start on dose Sundays 6, 13 and 20 December; WED is day 3
  const say = (w0, w1, w2) => { const log = {}; [w0, w1, w2].forEach((w, k) => w.forEach((n, i) => { if (n !== null) log[key(new Date(2026, 11, 6 + 7 * k + i))] = { nausea:n }; })); return compareWeeks(log, WED, on(0))?.text; };
  assert.equal(say([], [1, 4, 4, 2, 1], [1, 4, 3, 1]), 'This week your nausea passed on day 3, a day earlier than last week.');
  assert.equal(say([], [1, 4, 4, 2, 2, 1], [1, 4, 1, 1]), 'This week your nausea passed on day 2, 3 days earlier than last week.');
  assert.equal(say([], [1, 4, 3, 1], [1, 4, 3, 1]), 'This week your nausea passed on day 3, the same as last week.');
  assert.equal(say([], [1, 4, 1], [1, 4, 3, 1]), 'This week your nausea passed on day 3. It was day 2 last week.');
  assert.equal(say([], [1, 4, 1], [1, 1, 0, 1]), 'This week you noted little or no nausea. It passed on day 2 last week.');
  assert.equal(say([], [1, 4, 1], [1, 4, 3, 2]), 'Last week your nausea passed on day 2.');
  assert.equal(say([1, 4, 4, 1], [1, 4, 1], [1]), 'Last week your nausea passed on day 2, a day earlier than the week before.');
  for (const none of [say([], [], [1, 4, 1]), say([], [1, 4], [1, 4, 1]), say([], [], []), say([], [1, 1, 1], [1, 4, 1])]) assert.ok(!none);
});
test('reminders: one a day, skipping past times and finished days', () => {
  const r = upcomingReminders('09:30', { [key(addDays(WED, 1))]:{} }, WED);
  assert.equal(r.length, 13); assert.equal(r[0].getHours(), 9); assert.equal(r[0].getMinutes(), 30); assert.equal(key(r[0]), key(WED)); assert.equal(key(r[1]), key(addDays(WED, 2)));
  assert.equal(new Set(r.map(key)).size, 13);
  assert.equal(key(upcomingReminders('08:00', {}, WED)[0]), key(addDays(WED, 1)));
  assert.deepEqual(upcomingReminders(null, {}, WED), []);
  const ics = calendarFile('08:05', WED, 'https://x.test/');
  assert.match(ics, /DTSTART:20261224T080500\r\n/); assert.match(ics, /DTSTAMP:\d{8}T\d{6}Z\r\n/); assert.match(ics, /COUNT=28/);
});
test('setup: chosen week holds for every dose day and moves on at the next dose', () => {
  for (let day = 0; day < 7; day++) for (const week of [1, 6, 200]) {
    const s = newState(WED, { name:' Anna ', doseWeekday:day, week });
    assert.equal(s.name, 'Anna'); assert.deepEqual(s.log, {});
    assert.equal(doseDay(s), day);
    assert.equal(treatmentWeek(s, WED), week);
    const next = addDays(WED, 7 - daysSinceDose(WED, on(day)));
    assert.equal(treatmentWeek(s, addDays(next, -1)), week); assert.equal(treatmentWeek(s, next), week + 1);
  }
});
test('updating from the demo keeps real check-ins and drops invented ones', () => {
  assert.deepEqual(realEntries({ a:{ nausea:1, sample:true }, b:{ nausea:2 } }), { b:{ nausea:2 } });
  assert.deepEqual(realEntries(undefined), {});
});
test('streak counts today, survives an open today, stops at a gap', () => {
  const log = {}; assert.equal(streak(log, WED), 0);
  log[key(addDays(WED, -1))] = 1; assert.equal(streak(log, WED), 1);
  log[key(WED)] = 1; assert.equal(streak(log, WED), 2);
  assert.equal(streak(log, addDays(WED, 2)), 0);
});
test('insight never contradicts the data', () => {
  const s = sampleWeek(), say = n => { s.log[key(WED)] = { nausea:n, energy:2 }; return insight(lastWeek(s.log, WED, on(0))); };
  assert.equal(insight(lastWeek(s.log, WED, on(0))), 'Nausea was highest the day after your dose.');
  for (const n of [0, 1, 2]) assert.match(say(n), /eases by day 3/);
  for (const n of [3, 4]) assert.match(say(n), /still with you today/);
  assert.match(insight(lastWeek({}, WED, on(0))), /few more days/);
});

test('moving the dose day leaves the past alone', () => {
  let s = { ...newState(addDays(WED, -10), { name:'Anna', doseWeekday:0, week:5 }), log:sampleWeek().log };
  assert.equal(treatmentWeek(s, WED), 6);                                     // doses on 13 and 20 Dec: week 5 set on the 13th
  const before = lastWeek(s.log, WED, s.schedule);
  s = editState(s, WED, { name:'Ann', doseWeekday:5, week:6, moved:true });   // Sunday to Friday
  assert.deepEqual(lastWeek(s.log, WED, s.schedule), before);
  assert.equal(daysSinceDose(WED, s.schedule), 3);
  assert.equal(treatmentWeek(s, addDays(WED, 1)), 6); assert.equal(treatmentWeek(s, addDays(WED, 2)), 7);
  assert.equal(daysSinceDose(addDays(WED, 2), s.schedule), 0);
  assert.equal(treatmentWeek(s, addDays(WED, 4)), 7);                         // the old Sunday no longer counts
  const again = editState(s, WED, { name:'Ann', doseWeekday:4, week:6, moved:true });
  assert.equal(again.schedule.length, 2); assert.equal(doseDay(again), 4);
});
test('fixing a wrong dose day corrects the past too', () => {
  const s = editState({ ...newState(addDays(WED, -10), { name:'', doseWeekday:0, week:5 }), log:{} }, WED, { name:'', doseWeekday:1, week:6, moved:false });
  assert.equal(daysSinceDose(WED, s.schedule), 2); assert.equal(treatmentWeek(s, WED), 6);
  assert.deepEqual(lastWeek({}, WED, s.schedule).map(d => d.dose), [false, false, false, false, true, false, false]);
});
test('version 2 data gives the same week and days', () => {
  const s = fromV2({ v:2, name:'Anna', doseWeekday:0, firstDose:'2026-11-15', log:{ a:1 } });
  assert.equal(treatmentWeek(s, WED), 6); assert.equal(treatmentWeek(s, addDays(WED, 4)), 7);
  assert.equal(daysSinceDose(WED, s.schedule), 3); assert.deepEqual(s.log, { a:1 });
});

test('demo opens on week 6, day 3, whatever the weekday', () => {
  for (let i = 0; i < 7; i++) {
    const d = addDays(WED, i), s = demoState(d);
    assert.equal(treatmentWeek(s, d), 6); assert.equal(daysSinceDose(d, s.schedule), 3); assert.equal(streak(s.log, d), 10);
    s.log[key(d)] = { nausea:1, energy:1 }; assert.match(compareWeeks(s.log, d, s.schedule).text, /day 3, a day earlier/);
  }
});
