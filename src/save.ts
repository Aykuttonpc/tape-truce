import { nag } from './badges.ts';
import { dayOf, noStreak, visit, type Streak } from './days.ts';
import { shuffled, seeded } from './days.ts';
import { makeRoom, unpack, type Room } from './rules.ts';
import { FLAT, MANSION } from './rooms.ts';

export type Pack = 'mansion' | 'drawer' | 'mates';
export type Mark = { stars: number; checks: number };
export type Save = {
  v: 1; points: number; stars: Record<string, number>; daily: Record<string, (Mark | null)[]>; tapes: string[]; tape: string; packs: Pack[]; tried: string[]; pair: string;
  streak: Streak; clean: number; bestClean: number; extra: number; solved: number; nudge: 'new' | 'on' | 'off';
  firsts: number; badges: Record<string, number>;
};
export const newSave = (): Save => ({ v: 1, points: 0, stars: {}, daily: {}, tapes: ['blue'], tape: 'blue', packs: [], tried: [], pair: 'pam', streak: noStreak(), clean: 0, bestClean: 0, extra: 0, solved: 0, nudge: 'new', firsts: 0, badges: {} });
export function readSave(text: string | null): Save {
  const s = newSave();
  try {
    const o = JSON.parse(text ?? '') as Save;
    if (o?.v !== 1) return s;
    const out = { ...s, ...o };
    return [out.points, out.clean, out.bestClean, out.extra, out.solved, out.firsts].every(Number.isFinite) && [out.tapes, out.packs, out.tried].every(Array.isArray) && !!out.stars && !!out.daily && !!out.streak && !!out.badges ? out : s;
  } catch { return s; }
}

export type Place = { is: 'flat' | 'mansion'; n: number } | { is: 'daily'; day: number; n: number } | { is: 'extra'; n: number };
export const TOUGH = ['Easy', 'Mean', 'Petty'];
export const listOf = (is: 'flat' | 'mansion') => (is === 'flat' ? FLAT : MANSION);
const DAILY = [{ w: 4, h: 4, own: 2, sum: 2, par: [5, 7], most: 6 }, { w: 4, h: 5, own: 3, sum: 3, par: [7, 10], most: 5 }, { w: 4, h: 5, own: 4, sum: 5, par: [9, 14], most: 3 }] as const;
export function roomOf(p: Place, rand: () => number = Math.random): Room {
  if (p.is === 'flat' || p.is === 'mansion') return unpack(listOf(p.is)[p.n]);
  if (p.is === 'daily') return makeRoom({ ...DAILY[p.n], par: [...DAILY[p.n].par] }, seeded(p.day * 7 + p.n + 4000));
  const hard = Math.min(1, p.n / 30);
  return makeRoom({ w: 4, h: 5, own: rand() < hard ? 4 : 3, sum: 2 + Math.floor(rand() * 4), par: [6 + Math.round(hard * 2), 13], most: hard > 0.5 ? 4 : 7 }, rand);
}
export const starsOf = (s: Save, p: Place) => (p.is === 'daily' ? s.daily[p.day]?.[p.n]?.stars ?? 0 : p.is === 'extra' ? 0 : s.stars[p.is + p.n] ?? 0);
/** The first room without a star; rooms open one after another. */
export const nextIn = (s: Save, is: 'flat' | 'mansion') => { const l = listOf(is), i = l.findIndex((_, n) => !s.stars[is + n]); return i < 0 ? l.length : i; };
export const doneToday = (s: Save, day: number) => (s.daily[day] ?? []).filter(Boolean).length;

export type Took = { save: Save; points: number; bonus: number; better: boolean };
/** A better result only pays the difference, so replaying an easy room earns nothing twice. */
export function finish(s: Save, p: Place, stars: number, checks: number, today: number): Took {
  const was = starsOf(s, p), more = Math.max(0, stars - was);
  const next: Save = { ...s, solved: s.solved + 1, firsts: s.firsts + (checks === 1 ? 1 : 0) };
  let points = more, bonus = 0;
  if (p.is === 'flat' || p.is === 'mansion') next.stars = { ...s.stars, [p.is + p.n]: Math.max(was, stars) };
  else if (p.is === 'daily') {
    const row = [...(s.daily[p.day] ?? [null, null, null])], full = row.every(Boolean);
    if (!row[p.n] || stars > was) row[p.n] = { stars, checks: row[p.n]?.checks ?? checks };
    next.daily = { ...s.daily, [p.day]: row };
    if (!full && row.every(Boolean)) { bonus = 5; if (p.day === today) next.streak = visit(s.streak, today); }
  } else {
    points = stars === 3 ? 1 : 0;
    next.extra = s.extra + 1;
    next.clean = checks === 1 ? s.clean + 1 : 0;
    next.bestClean = Math.max(s.bestClean, next.clean);
    if (next.clean > 0 && next.clean % 5 === 0) bonus = 3;
  }
  next.points = s.points + points + bonus;
  return { save: next, points, bonus, better: more > 0 };
}
export function shareText(s: Save, day: number): string {
  const row = s.daily[day] ?? [];
  return `Tape Truce, day ${day + 1}\n${TOUGH.map((t, i) => { const m = row[i]; return m ? `${t}: ${'★'.repeat(m.stars)}${'☆'.repeat(3 - m.stars)} ${m.checks === 1 ? 'first try' : `${m.checks} fights`}` : `${t}: still fighting`; }).join('\n')}\nCan you split it better?`;
}

const TEXT: [string, string][] = [
  ['Your roommates are fighting again', 'Three new rooms need a line of tape.'],
  ['Somebody touched the good mug', 'Bring tape. A lot of tape.'],
  ['The couch is now a legal matter', "Today's rooms are ready."],
  ['It is quiet. Too quiet.', 'They need you to split three new rooms.'],
];
/** Evenings of the next days without a finished daily; after a week it stays quiet. */
export function plan(s: Save, now: Date): { at: Date; title: string; body: string }[] {
  if (s.nudge !== 'on') return [];
  const today = dayOf(now);
  return [0, 1, 2, 4, 7].flatMap((d, i) => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 19, 0);
    if (at.getTime() <= now.getTime() + 36e5 || (d === 0 && doneToday(s, today) === 3)) return [];
    const [title, body] = (d === 2 && nag(s)) || TEXT[(today + d + i) % TEXT.length];
    return [{ at, title, body }];
  });
}
/** Lines the two of them throw at each other; every room keeps its own. */
export const FIGHT: [string, string][] = [
  ['You breathe loud.', 'You exist loud.'], ['I bought that lamp.', 'With my coupon!'], ['Your sock moved.', 'It lives here.'], ['Touch it and I call Mom.', 'Mine is scarier.'],
  ['I was here first.', 'By nine minutes.'], ['That is MY air.', 'Then hold it.'], ['You ate my leftovers.', 'You left them over.'], ['Who labels one egg?', 'Someone robbed of eggs.'],
  ['I hear you chewing.', 'I am drinking.'], ['Your plant judges me.', 'It has taste.'], ['We agreed: no kazoo.', 'It was a small kazoo.'], ['You vacuumed at 6.', 'PM!'],
  ['That is my wall.', 'Lean on your own.'], ['Say sorry.', 'Sorry you are wrong.'], ['Two shoes. ONE mat.', 'Buy a mat.'], ['The mug has my face.', 'I drew the mustache.'],
  ['Stop humming.', 'That is the fridge.'], ['You owe me a pizza.', 'I owe you a slice.'], ['I am calm.', 'You are taping the cat.'], ['Your half smells.', 'Of victory.'],
];
export const fightOf = (p: Place) => FIGHT[shuffled(FIGHT.map((_, i) => i), seeded(p.is === 'mansion' ? 2 : 1))[(p.n + (p.is === 'daily' ? p.day * 3 + 6000 : 0)) % FIGHT.length]];
