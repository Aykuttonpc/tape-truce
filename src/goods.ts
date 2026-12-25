import type { Pack, Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/tape-truce/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[]; color: string };
export const GOODS: Good[] = [
  { sku: 'petty_everything', name: 'Everything', line: 'All rooms, tape and roommates', usd: '$5.99', gives: ['mansion', 'drawer', 'mates'], color: '#E4572E' },
  { sku: 'petty_mansion', name: 'Petty Mansion', line: '200 big rooms, harder every floor', usd: '$3.99', gives: ['mansion'], color: '#6A4C93' },
  { sku: 'new_roommates', name: 'New Roommates', line: '6 pairs who cannot share', usd: '$1.99', gives: ['mates'], color: '#1B998B' },
  { sku: 'tape_drawer', name: 'Tape Drawer', line: '10 loud rolls of tape', usd: '$0.99', gives: ['drawer'], color: '#2F7BD9' },
];
export const SKUS = GOODS.map((g) => g.sku);
export const AGAIN: string[] = [];
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
/** Parts that can be tried for one round, best first. */
export const TRY = ['new_roommates', 'petty_mansion', 'tape_drawer'];
export const untried = (s: Save) => TRY.filter((sku) => !s.tried.includes(sku) && !hasGood(s, GOODS.find((g) => g.sku === sku)!));
/** What is on the table with this pack. It is shown for a free round and only kept after a payment. */
export const lend = (s: Save, sku: string): Save => (sku === 'new_roommates' ? { ...s, pair: 'boo' } : sku === 'tape_drawer' ? { ...s, tape: 'disco' } : s);

/** `base` is the tape, `over` the print on it; `dash` is measured in tape widths. A price of -1 is the paid drawer. */
export type Tape = { id: string; name: string; price: number; base: string; over?: string; dash?: [number, number]; wide?: number; core?: string };
export const TAPES: Tape[] = [
  { id: 'blue', name: 'Painter', price: 0, base: '#2F7BD9', over: '#6FB1FF', dash: [0.2, 0.5], wide: 0.5 },
  { id: 'duct', name: 'Duct', price: 15, base: '#8E9AAF', over: '#C9D3E3', dash: [0.12, 0.3], wide: 1 },
  { id: 'hazard', name: 'Hazard', price: 25, base: '#FFD100', over: '#1D1D2C', dash: [0.55, 0.55], wide: 1 },
  { id: 'candy', name: 'Candy', price: 35, base: '#FFFFFF', over: '#FF2E63', dash: [0.45, 0.45], wide: 1 },
  { id: 'washi', name: 'Washi', price: 50, base: '#FFB5E8', over: '#FFFFFF', dash: [0.01, 0.9], wide: 0.45 },
  { id: 'grass', name: 'Lawn', price: 65, base: '#2B9348', over: '#80ED99', dash: [0.16, 0.24], wide: 0.8 },
  { id: 'road', name: 'Road', price: 80, base: '#3A3A4A', over: '#FFFFFF', dash: [0.7, 0.6], wide: 0.16 },
  { id: 'lava', name: 'Lava', price: 100, base: '#D00000', over: '#FFBA08', dash: [0.01, 0.6], wide: 0.6, core: '#FF6A00' },
  { id: 'gold', name: 'Gold', price: 120, base: '#F6AE2D', over: '#FFF3B0', dash: [0.9, 0.25], wide: 0.35 },
  { id: 'bacon', name: 'Bacon', price: -1, base: '#B23A48', over: '#FFD5C2', dash: [1.2, 0.3], wide: 0.3 },
  { id: 'pickle', name: 'Pickle', price: -1, base: '#55A630', over: '#1B5E20', dash: [0.01, 0.55], wide: 0.3, core: '#80B918' },
  { id: 'zebra', name: 'Zebra', price: -1, base: '#FFFFFF', over: '#111111', dash: [0.22, 0.3], wide: 1 },
  { id: 'police', name: 'Keep Out', price: -1, base: '#FFE45E', over: '#111111', dash: [0.9, 0.3], wide: 0.3 },
  { id: 'neon', name: 'Neon', price: -1, base: '#39FF14', over: '#FFFFFF', dash: [50, 0.01], wide: 0.3 },
  { id: 'disco', name: 'Disco', price: -1, base: '#7209B7', over: '#4CC9F0', dash: [0.3, 0.3], wide: 0.7, core: '#F72585' },
  { id: 'bandage', name: 'Bandage', price: -1, base: '#E5B299', over: '#FCDEC0', dash: [0.6, 0.9], wide: 0.8 },
  { id: 'sushi', name: 'Sushi', price: -1, base: '#0B3D2E', over: '#FFFFFF', dash: [0.01, 0.8], wide: 0.66 },
  { id: 'cheese', name: 'Cheese', price: -1, base: '#FFC300', over: '#E09F00', dash: [0.01, 0.7], wide: 0.4 },
  { id: 'caution', name: 'Barrier', price: -1, base: '#FFFFFF', over: '#FF6B00', dash: [0.6, 0.6], wide: 1 },
];
export const tapeOf = (id: string) => TAPES.find((t) => t.id === id) ?? TAPES[0];
export const hasTape = (s: Save, t: Tape) => (t.price < 0 ? s.packs.includes('drawer') : s.tapes.includes(t.id));
export const buyTape = (s: Save, t: Tape): Save | null => (t.price <= 0 || hasTape(s, t) || s.points < t.price ? null : { ...s, points: s.points - t.price, tapes: [...s.tapes, t.id] });
export const nextTape = (s: Save) => TAPES.find((t) => t.price > 0 && !hasTape(s, t)) ?? null;
