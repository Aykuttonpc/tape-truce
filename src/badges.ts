import { closest, type Badge } from './climb.ts';
import type { Save } from './save.ts';

export const BADGES: readonly Badge<Save>[] = [
  { id: 'solved', name: 'Peacekeeper', what: (n) => `Split ${n} rooms`, at: [5, 40, 200], of: (s) => s.solved },
  { id: 'stars', name: 'Star Lawyer', what: (n) => `Win ${n} room stars`, at: [10, 50, 110], of: (s) => Object.values(s.stars).reduce((a, b) => a + b, 0) },
  { id: 'threes', name: 'Fair Is Fair', what: (n) => `3 stars in ${n} rooms`, at: [3, 15, 35], of: (s) => Object.values(s.stars).filter((n) => n === 3).length },
  { id: 'firsts', name: 'One-Take Tape', what: (n) => `Split ${n} rooms first try`, at: [5, 30, 150], of: (s) => s.firsts },
  { id: 'clean', name: 'Unshakable', what: (n) => `${n} clean extras in a row`, at: [3, 8, 20], of: (s) => s.bestClean },
  { id: 'extra', name: 'Overtime', what: (n) => `Split ${n} extra rooms`, at: [3, 25, 100], of: (s) => s.extra },
  { id: 'tapes', name: 'Tape Hoarder', what: (n) => (n === 1 ? 'Buy a new tape' : `Buy ${n} tapes`), at: [1, 3, 6], of: (s) => s.tapes.length - 1 },
  { id: 'full', name: 'Case Closed', what: (n) => (n === 1 ? 'Finish a full daily' : `Finish ${n} full dailies`), at: [1, 7, 30], of: (s) => Object.values(s.daily).filter((d) => d.length === 3 && d.every(Boolean)).length },
  { id: 'days', name: 'Good Neighbor', what: (n) => `${n} days in a row`, at: [2, 7, 30], of: (s) => s.streak.days },
];
export const prizeOf = (tier: number) => [3, 8, 20][tier];
/** The reminder after two quiet days is about the badge the player nearly has. */
export function nag(s: Save): [string, string] | null {
  const near = closest(s, BADGES);
  return near ? [`So close to the ${near.badge.name} badge`, `${near.badge.what(near.step.need)}. You are at ${near.step.have}.`] : null;
}
