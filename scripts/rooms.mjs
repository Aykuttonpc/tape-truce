/** Writes src/rooms.ts. Every room is checked by brute force. Usage: node scripts/rooms.mjs */
import { writeFileSync } from 'node:fs';
import { seeded } from '../src/days.ts';
import { makeRoom, pack } from '../src/rules.ts';

const wish = (i) => {
  if (i === 0) return { w: 3, h: 3, own: 1, sum: 0, par: [3, 3], most: 99 };
  if (i < 3) return { w: 3, h: 3, own: 1 + i, sum: 0, par: [4, 5], most: 6 };
  if (i < 5) return { w: 3, h: 3, own: 1, sum: i - 1, par: [3, 5], most: 6 };
  if (i < 9) return { w: 3, h: 4, own: 2, sum: 2, par: [5, 7], most: 6 };
  if (i < 15) return { w: 4, h: 4, own: 2 + (i % 2), sum: 2 + (i % 2), par: [5, 7], most: 8 };
  if (i < 25) return { w: 4, h: 5, own: 3, sum: 3, par: [6, 9], most: 7 };
  return { w: 4, h: 5, own: 3 + (i % 2), sum: 3 + (i % 3), par: [7, 13], most: 4 };
};
const big = (i) => ({ w: 5, h: i < 40 ? 5 : 6, own: 3 + (i % 3), sum: 3 + (i % 4), par: i < 40 ? [7, 12] : i < 120 ? [9, 15] : [11, 20], most: i < 40 ? 12 : i < 120 ? 12 : 6 });
const seen = new Set(), list = (n, how, seed) => Array.from({ length: n }, (_, i) => { for (let k = 0; ; k++) { const t = pack(makeRoom(how(i), seeded(seed + i * 100 + k))); if (!seen.has(t)) { seen.add(t); return t; } } });
const text = (name, l) => `export const ${name} = \`${l.join('\n')}\`.split('\\n');\n`;
writeFileSync(new URL('../src/rooms.ts', import.meta.url), `/** Written by scripts/rooms.mjs; do not edit by hand. */\n${text('FLAT', list(40, wish, 100))}${text('MANSION', list(200, big, 50000))}`);
