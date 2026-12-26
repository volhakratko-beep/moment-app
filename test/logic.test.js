import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, key, daysSinceDose, getTip, streak, lastWeek, insight, firstState, treatmentWeek } from '../src/logic.js';
import { PROFILE } from '../src/profile.js';
const WED = new Date(2026, 11, 23, 9);

test('tip rules hold for all 625 answer sets', () => {
  for (let i = 0; i < 625; i++) {
    const a = { nausea:i % 5, appetite:(i / 5 | 0) % 5, energy:(i / 25 | 0) % 5, water:i / 125 | 0 };
    const want = a.nausea >= 3 ? 'bowl' : a.appetite === 0 ? 'egg' : a.energy <= 1 ? 'path' : 'sun', t = getTip(a);
    assert.equal(t.art, want); assert.ok(!t.why.includes('undefined'));
  }
});
test('first open matches the prototype', () => {
  const s = firstState(WED, PROFILE);
  assert.equal(treatmentWeek(s, WED), 6); assert.equal(daysSinceDose(WED, 0), 3); assert.equal(streak(s.log, WED), 6);
  assert.equal(treatmentWeek(s, addDays(WED, 4)), 7);
});
test('streak counts today, survives an open today, stops at a gap', () => {
  const log = {}; assert.equal(streak(log, WED), 0);
  log[key(addDays(WED, -1))] = 1; assert.equal(streak(log, WED), 1);
  log[key(WED)] = 1; assert.equal(streak(log, WED), 2);
  assert.equal(streak(log, addDays(WED, 2)), 0);
});
test('insight never contradicts the data', () => {
  const s = firstState(WED, PROFILE), say = n => { s.log[key(WED)] = { nausea:n, energy:2 }; return insight(lastWeek(s.log, WED, 0)); };
  assert.equal(insight(lastWeek(s.log, WED, 0)), 'Nausea was highest the day after your dose.');
  for (const n of [0, 1, 2]) assert.match(say(n), /eases by day 3/);
  for (const n of [3, 4]) assert.match(say(n), /still with you today/);
  assert.match(insight(lastWeek({}, WED, 0)), /few more days/);
});
