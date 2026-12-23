/** A room is a grid of cells; the tape runs over the grid points from the top wall to the bottom wall. */
export type Room = { w: number; h: number; cells: string; best: number[] };
export type Verdict = { ok: true; stars: 1 | 2 | 3 } | { ok: false; wrong: number[]; left: number; right: number };

export const isPink = (c: string) => c >= 'a' && c <= 'h', isBlue = (c: string) => c >= 'A' && c <= 'H', worth = (c: string) => (c >= '1' && c <= '3' ? +c : 0);
export const node = (r: { w: number }, x: number, y: number) => y * (r.w + 1) + x;
export const spot = (r: { w: number }, n: number): [number, number] => [n % (r.w + 1), Math.floor(n / (r.w + 1))];

/** Points on the side walls are never allowed; the top and bottom walls only take the two ends. */
export function canStep(r: { w: number; h: number }, path: readonly number[], to: number) {
  const [x, y] = spot(r, to), [px, py] = spot(r, path[path.length - 1]), y0 = spot(r, path[0])[1];
  if (Math.abs(x - px) + Math.abs(y - py) !== 1 || x < 1 || x > r.w - 1 || y < 0 || y > r.h || path.includes(to)) return false;
  if (path.length > 1 && (py === 0 || py === r.h)) return false;
  if (path.length === 1 && y === py) return false;
  return y !== y0 || (y0 > 0 && y0 < r.h);
}
export const isDone = (r: { w: number; h: number }, path: readonly number[]) => path.length > 1 && [0, r.h].includes(spot(r, path[path.length - 1])[1]);

/** Moves the end of the tape toward a point; a point already on the tape rolls it back up to there. */
export function pull(r: { w: number; h: number }, path: readonly number[], to: number): number[] {
  let out = [...path];
  for (let guard = 0; guard < 24; guard++) {
    const at = out.indexOf(to);
    if (at >= 0) return out.slice(0, at + 1);
    const [x, y] = spot(r, to), [px, py] = spot(r, out[out.length - 1]), dx = Math.sign(x - px), dy = Math.sign(y - py);
    const ways = Math.abs(x - px) > Math.abs(y - py) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]], go = ways.filter(([a, b]) => a || b).map(([a, b]) => node(r, px + a, py + b));
    const back = go.find((n) => out.length > 1 && n === out[out.length - 2]), next = go.find((n) => canStep(r, out, n));
    if (next !== undefined) out.push(next); else if (back !== undefined) out.pop(); else return out;
  }
  return out;
}

/** True for every cell on the pink side: an even number of tape pieces between it and the left wall. */
export function pinkSide(r: { w: number; h: number }, path: readonly number[]): boolean[] {
  const cut = new Set<number>();
  for (let i = 1; i < path.length; i++) { const [x, y] = spot(r, path[i - 1]), [x2, y2] = spot(r, path[i]); if (x === x2) cut.add(Math.min(y, y2) * (r.w + 1) + x); }
  return Array.from({ length: r.w * r.h }, (_, i) => { const cx = i % r.w, cy = Math.floor(i / r.w); let n = 0; for (let x = 0; x <= cx; x++) if (cut.has(cy * (r.w + 1) + x)) n++; return n % 2 === 0; });
}
export function check(r: Room, path: readonly number[]): Verdict {
  const side = pinkSide(r, path), wrong: number[] = [];
  let left = 0, right = 0;
  [...r.cells].forEach((c, i) => { if ((isPink(c) && !side[i]) || (isBlue(c) && side[i])) wrong.push(i); if (side[i]) left += worth(c); else right += worth(c); });
  if (wrong.length || left !== right) return { ok: false, wrong, left, right };
  const over = path.length - r.best.length;
  return { ok: true, stars: over <= 0 ? 3 : over <= 2 ? 2 : 1 };
}

export type Way = { path: number[]; mask: number };
const known = new Map<string, Way[]>();
/** Every legal tape of a room size, from the top wall down. */
export function allWays(w: number, h: number): Way[] {
  const key = `${w}x${h}`, had = known.get(key);
  if (had) return had;
  const r = { w, h }, out: Way[] = [];
  const walk = (path: number[]) => {
    const [x, y] = spot(r, path[path.length - 1]);
    if (y === h) { out.push({ path: [...path], mask: pinkSide(r, path).reduce((m, on, i) => (on ? m | (1 << i) : m), 0) }); return; }
    for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const to = node(r, x + a, y + b); if (canStep(r, path, to)) { path.push(to); walk(path); path.pop(); } }
  };
  for (let x = 1; x < w; x++) walk([x]);
  known.set(key, out);
  return out;
}

export type Wish = { w: number; h: number; own: number; sum: number; par: [number, number]; most: number };
/** Builds a room around a hidden tape and keeps it only when the shortest answer is the only one of its length. */
export function makeRoom(wish: Wish, rand: () => number): Room {
  const { w, h } = wish, ways = allWays(w, h);
  let spare: Room | null = null;
  for (let turn = 0; turn < 4000; turn++) {
    const way = ways[Math.floor(rand() * ways.length)], len = way.path.length - 1;
    if (len < wish.par[0] || len > wish.par[1]) continue;
    const cells = Array(w * h).fill('.') as string[], free: [number[], number[]] = [[], []];
    for (let i = 0; i < w * h; i++) free[way.mask & (1 << i) ? 0 : 1].push(i);
    /** Things next to the tape decide the room, so those cells are mostly taken first. */
    const near = (i: number, side: 0 | 1) => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w < w * h ? i + w : -1].some((n) => n >= 0 && !!(way.mask & (1 << n)) === (side === 1));
    const take = (side: 0 | 1) => { const edge = rand() < 0.75 ? free[side].filter((i) => near(i, side)) : []; if (edge.length) { const at = edge[Math.floor(rand() * edge.length)]; free[side].splice(free[side].indexOf(at), 1); return at; } const l = free[side]; return l.length ? l.splice(Math.floor(rand() * l.length), 1)[0] : -1; };
    let ok = true;
    for (const side of [0, 1] as const) {
      const kinds = [...'abcdefgh'], own = Math.max(1, wish.own - (side && rand() < 0.3 && wish.own > 2 ? 1 : 0));
      for (let k = 0; k < own; k++) { const at = take(side); if (at < 0) { ok = false; break; } const c = kinds.splice(Math.floor(rand() * kinds.length), 1)[0]; cells[at] = side ? c.toUpperCase() : c; }
      for (let rest = wish.sum; rest > 0 && ok;) { const v = Math.min(rest, 1 + Math.floor(rand() * 3)), at = take(side); if (at < 0) { ok = false; break; } cells[at] = String(v); rest -= v; }
    }
    if (!ok) continue;
    const room: Room = { w, h, cells: cells.join(''), best: way.path }, all = solve(room), short = Math.min(...all.map((a) => a.path.length));
    const first = all.filter((a) => a.path.length === short);
    if (first.length !== 1) continue;
    room.best = first[0].path;
    if (short - 1 < wish.par[0]) continue;
    if (all.length <= wish.most) return room;
    spare ??= room;
  }
  if (!spare) throw new Error('no room');
  return spare;
}
export function solve(r: { w: number; h: number; cells: string }): Way[] {
  let pink = 0, blue = 0, all = 0;
  const shared: [number, number][] = [];
  [...r.cells].forEach((c, i) => { if (isPink(c)) pink |= 1 << i; else if (isBlue(c)) blue |= 1 << i; else if (worth(c)) { shared.push([1 << i, worth(c)]); all += worth(c); } });
  return allWays(r.w, r.h).filter((a) => (pink & ~a.mask) === 0 && (blue & a.mask) === 0 && shared.reduce((n, [bit, v]) => n + (a.mask & bit ? v : 0), 0) * 2 === all);
}

/** One line per room: size, cells, then where the best tape starts and how it turns. */
export function pack(r: Room): string {
  const turns = r.best.slice(1).map((n, i) => { const [x, y] = spot(r, n), [px, py] = spot(r, r.best[i]); return x > px ? 'R' : x < px ? 'L' : y > py ? 'D' : 'U'; }).join('');
  return `${r.w}${r.h}${r.cells}${r.best[0]}${turns}`;
}
export function unpack(t: string): Room {
  const w = +t[0], h = +t[1], end = 2 + w * h, best = [+t[end]];
  for (const c of t.slice(end + 1)) best.push(best[best.length - 1] + { R: 1, L: -1, D: w + 1, U: -w - 1 }[c as 'R']);
  return { w, h, cells: t.slice(2, end), best };
}
