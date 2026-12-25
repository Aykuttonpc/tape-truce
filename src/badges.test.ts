import assert from 'node:assert/strict';
import test from 'node:test';
import { BADGES, prizeOf } from './badges.ts';
import { claim, closest, stepOf, waiting } from './climb.ts';
import { finish, newSave, plan, readSave } from './save.ts';

test('an old save gets the new counters and keeps what it had', () => {
  const { firsts, badges, ...old } = { ...newSave(), points: 31, solved: 12 };
  const s = readSave(JSON.stringify(old));
  assert.equal(s.points, 31); assert.equal(s.firsts, 0); assert.deepEqual(s.badges, {}); assert.equal(waiting(s, BADGES), 1);
});
test('only a room split at the first check counts as first try', () => {
  let s = finish(newSave(), { is: 'flat', n: 0 }, 3, 1, 3).save; s = finish(s, { is: 'flat', n: 1 }, 2, 2, 3).save;
  assert.equal(s.firsts, 1); assert.equal(stepOf(s, BADGES[1]).have, 5); assert.equal(stepOf(s, BADGES[2]).have, 1);
});
test('steps are collected one at a time and only once', () => {
  const b = BADGES[0]; let s = { ...newSave(), solved: 45 };
  s = claim(s, b); s = claim(s, b); assert.equal(stepOf(s, b).tier, 2); assert.equal(claim(s, b), s);
});
test('every badge climbs and every text fits', () => {
  for (const b of BADGES) { assert.ok(b.at[0] < b.at[1] && b.at[1] < b.at[2]); for (const n of b.at) assert.ok(b.what(n).length <= 26, b.what(n)); }
  assert.ok(prizeOf(0) < prizeOf(1) && prizeOf(1) < prizeOf(2)); assert.equal(closest(newSave(), BADGES), null);
});
test('the third reminder names the nearest badge', () => {
  const at = new Date(2027, 0, 5, 12), list = plan({ ...newSave(), nudge: 'on', solved: 4 }, at);
  assert.equal(list.length, 5); assert.ok(list[2].title.includes('Peacekeeper'));
});
