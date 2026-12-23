import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buyTape, GOODS, grant, SKUS, TAPES } from './goods.ts';
import { FLAT, MANSION } from './rooms.ts';
import { canStep, check, isDone, pack, pull, solve, unpack } from './rules.ts';
import { finish, newSave, nextIn, plan, readSave, roomOf, shareText } from './save.ts';

test('every room has one shortest answer, and it is the stored one', () => {
  assert.equal(FLAT.length, 40); assert.equal(MANSION.length, 200); assert.equal(new Set([...FLAT, ...MANSION]).size, 240);
  for (const t of [...FLAT, ...MANSION]) {
    const r = unpack(t), all = solve(r), short = Math.min(...all.map((a) => a.path.length));
    assert.equal(pack(r), t); assert.equal(all.filter((a) => a.path.length === short).length, 1);
    assert.deepEqual(check(r, r.best), { ok: true, stars: 3 });
  }
});
test('a longer answer gets fewer stars and a wrong one names the thing', () => {
  const r = unpack('33.e...A...2DDD');
  assert.deepEqual(check(r, [2, 6, 10, 14]), { ok: true, stars: 3 });
  const bad = check(r, [1, 5, 9, 13]);
  assert.ok(!bad.ok && bad.wrong.length === 1 && bad.wrong[0] === 1);
});
test('the tape never crosses itself, a side wall or the wall it came from', () => {
  const r = { w: 3, h: 3 };
  assert.ok(!canStep(r, [1], 0)); assert.ok(!canStep(r, [1], 2)); assert.ok(canStep(r, [1], 5));
  assert.ok(!canStep(r, [1, 5], 4)); assert.ok(!canStep(r, [1, 5, 6], 2));
  assert.deepEqual(pull(r, [1], 13), [1, 5, 9, 13]);
  assert.deepEqual(pull(r, [1, 5, 9, 13], 5), [1, 5]);
  assert.ok(isDone(r, [1, 5, 9, 13]) && !isDone(r, [1, 5, 9]) && !isDone(r, [1]));
  assert.ok(isDone(r, pull(r, [13], 1)));
});
test('the daily rooms are the same for everybody and get harder', () => {
  for (let day = 0; day < 40; day++) {
    const [a, b, c] = [0, 1, 2].map((n) => roomOf({ is: 'daily', day, n }));
    assert.equal(pack(a), pack(roomOf({ is: 'daily', day, n: 0 })));
    assert.ok(a.best.length < c.best.length && b.best.length >= 8);
  }
});
test('stars pay once, a full day pays a bonus and grows the streak', () => {
  let s = newSave();
  s = finish(s, { is: 'flat', n: 0 }, 2, 1, 0).save; assert.equal(s.points, 2); assert.equal(nextIn(s, 'flat'), 1);
  s = finish(s, { is: 'flat', n: 0 }, 3, 1, 0).save; assert.equal(s.points, 3);
  s = finish(s, { is: 'flat', n: 0 }, 1, 1, 0).save; assert.equal(s.points, 3); assert.equal(s.stars.flat0, 3);
  for (const n of [0, 1, 2]) s = finish(s, { is: 'daily', day: 5, n }, 3, n + 1, 5).save;
  assert.equal(s.points, 3 + 9 + 5); assert.equal(s.streak.days, 1);
  assert.match(shareText(s, 5), /Easy: ★★★ first try/);
  s = finish(s, { is: 'daily', day: 5, n: 0 }, 3, 1, 5).save; assert.equal(s.points, 17);
});
test('an old day fills the calendar but not the streak', () => {
  let s = newSave();
  for (const n of [0, 1, 2]) s = finish(s, { is: 'daily', day: 2, n }, 1, 1, 9).save;
  assert.equal(s.streak.days, 0); assert.equal(s.points, 8);
});
test('tape is bought once with points and paid things are granted once', () => {
  const duct = TAPES[1], s = { ...newSave(), points: 20 }, b = buyTape(s, duct)!;
  assert.equal(b.points, 5); assert.equal(buyTape(b, duct), null); assert.equal(buyTape({ ...s, points: 999 }, TAPES.at(-1)!), null);
  const g = grant(s, 'petty_everything');
  assert.deepEqual([...g.packs].sort(), ['drawer', 'mansion', 'mates']); assert.equal(grant(g, 'petty_everything'), g); assert.equal(grant(s, 'nothing'), s);
  assert.equal(SKUS.length, GOODS.length);
});
test('a broken save starts fresh and reminders wait for a yes', () => {
  assert.deepEqual(readSave('{"v":1,"points":"x"}'), newSave()); assert.deepEqual(readSave(null), newSave());
  assert.equal(plan(newSave(), new Date(2026, 11, 24, 9)).length, 0);
  assert.equal(plan({ ...newSave(), nudge: 'on' }, new Date(2026, 11, 24, 9)).length, 5);
});
