import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, key, daysSinceDose, getTip, streak, lastWeek, insight, newState, realEntries, treatmentWeek, fromKey } from '../src/logic.js';
const WED = new Date(2026, 11, 23, 9);
// The prototype's week: dose on Sunday, today is Wednesday
const PAST = [[1, 2], [1, 3], [0, 3], [1, 3], [4, 0], [3, 1]];
const sampleWeek = () => ({ log:Object.fromEntries(PAST.map(([nausea, energy], i) => [key(addDays(WED, i - 6)), { nausea, energy }])) });

test('tip rules hold for all 625 answer sets', () => {
  for (let i = 0; i < 625; i++) {
    const a = { nausea:i % 5, appetite:(i / 5 | 0) % 5, energy:(i / 25 | 0) % 5, water:i / 125 | 0 };
    const want = a.nausea >= 3 ? 'bowl' : a.appetite === 0 ? 'egg' : a.energy <= 1 ? 'path' : 'sun', t = getTip(a);
    assert.equal(t.art, want); assert.ok(!t.why.includes('undefined'));
  }
});
test('setup: chosen week holds for every dose day and moves on at the next dose', () => {
  for (let day = 0; day < 7; day++) for (const week of [1, 6, 200]) {
    const s = newState(WED, { name:' Anna ', doseWeekday:day, week });
    assert.equal(s.name, 'Anna'); assert.deepEqual(s.log, {});
    assert.equal(fromKey(s.firstDose).getDay(), day);
    assert.equal(treatmentWeek(s, WED), week);
    const next = addDays(WED, 7 - daysSinceDose(WED, day));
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
  const s = sampleWeek(), say = n => { s.log[key(WED)] = { nausea:n, energy:2 }; return insight(lastWeek(s.log, WED, 0)); };
  assert.equal(insight(lastWeek(s.log, WED, 0)), 'Nausea was highest the day after your dose.');
  for (const n of [0, 1, 2]) assert.match(say(n), /eases by day 3/);
  for (const n of [3, 4]) assert.match(say(n), /still with you today/);
  assert.match(insight(lastWeek({}, WED, 0)), /few more days/);
});
