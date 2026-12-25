import { memo, type ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { Tape } from './goods';
import type { Pack } from './save';

export const INK = '#2D3047', PINK = '#FF5D9E', BLUE = '#2F9BFF', YELL = '#FFE14D', RED = '#FF4B2B', SKY = '#CFE8FF', ROSE = '#FFD0E2';
const pen = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Eight things everybody owns twice. `c` is the owner's color, `k` its darker shade. */
const THINGS: ((c: string, k: string) => ReactNode)[] = [
  (c, k) => <><Path d="M-6 -12 H4 V2 Q12 4 11 9 Q9 13 0 12 Q-6 11 -6 4Z" fill={c} /><Path d="M-6 -7 H4" /><Path d="M4 3 Q3 8 8 11" fill="none" stroke={k} /></>,
  (c, k) => <><Path d="M7 -5 Q14 -5 13 1 Q12 6 6 6" fill="none" /><Path d="M-9 -9 H7 V8 Q7 11 4 11 H-6 Q-9 11 -9 8Z" fill={c} /><Path d="M-5 0 Q-1 5 3 0" fill="none" stroke={k} /><Path d="M-4 -14 Q-2 -12 -4 -11 M1 -14 Q3 -12 1 -11" fill="none" strokeWidth={1.8} /></>,
  (c, k) => <G rotation={38}><Rect x={-2} y={-17} width={4} height={16} fill={k} /><Path d="M-6 -3 Q-9 0 -6 3 Q-11 8 -5 13 Q0 15 5 13 Q11 8 6 3 Q9 0 6 -3 Q0 -5 -6 -3Z" fill={c} /><Circle cy={5} r={3} fill={INK} /></G>,
  (c, k) => <><Path d="M0 2 Q-3 -12 -11 -9 Q-10 0 0 2 Q-1 -15 4 -15 Q8 -8 0 2 Q5 -8 12 -6 Q10 2 0 2Z" fill="#4CD37B" /><Path d="M-8 2 H8 L6 13 H-6Z" fill={c} /><Path d="M-7 6 H7" stroke={k} /></>,
  (c, k) => <><Path d="M0 -2 V10 M-7 12 H7" strokeWidth={3} /><Path d="M-6 -14 H6 L11 -1 H-11Z" fill={c} /><Path d="M-4 -10 L-6 -4" stroke={k} fill="none" /></>,
  (c, k) => <><Path d="M-8 -7 H8 Q14 -7 14 4 Q14 10 9 9 L5 4 H-5 L-9 9 Q-14 10 -14 4 Q-14 -7 -8 -7Z" fill={c} /><Path d="M-8 -3 V3 M-11 0 H-5" /><Circle cx={6} cy={-2} r={1.8} fill={k} strokeWidth={1.4} /><Circle cx={9.5} cy={1.5} r={1.8} fill={k} strokeWidth={1.4} /></>,
  (c, k) => <><Path d="M-10 3 Q-12 -13 0 -13 Q12 -13 10 3" fill="none" strokeWidth={3.4} /><Rect x={-14} y={0} width={8} height={12} rx={3.5} fill={c} /><Rect x={6} y={0} width={8} height={12} rx={3.5} fill={c} /><Path d="M-10 4 V8 M10 4 V8" stroke={k} /></>,
  (c, k) => <><Path d="M-14 -4 Q-12 0 -8 0 H8 Q12 0 14 -4" fill="none" strokeWidth={5.6} /><Path d="M-14 -4 Q-12 0 -8 0 H8 Q12 0 14 -4" fill="none" stroke={c} strokeWidth={2.6} /><Circle cx={-7} cy={6} r={3.6} fill={k} /><Circle cx={7} cy={6} r={3.6} fill={k} /></>,
];
const Slice = ({ x, y, r }: { x: number; y: number; r: number }) => <G x={x} y={y} rotation={r}><Path d="M-7 -6 Q0 -9.5 7 -6 L0 9Z" fill="#FFC23C" /><Path d="M-7.6 -5.4 Q0 -9.4 7.6 -5.4" fill="none" stroke="#C96A1B" strokeWidth={3.4} /><Circle cx={-1.6} cy={-1.8} r={1.7} fill={RED} strokeWidth={1} /><Circle cx={2} cy={0.8} r={1.5} fill={RED} strokeWidth={1} /></G>;
const STACK: [number, number, number][][] = [[[0, 0, 0]], [[-7, 1, -14], [7, 1, 14]], [[-8, 5, -12], [8, 5, 12], [0, -7, 0]]];

/** Pink things sit on a round sticker, blue ones on a square one, so the owner reads without color too. */
export const Thing = memo(({ c, x = 0, y = 0, s = 1 }: { c: string; x?: number; y?: number; s?: number }) => {
  const n = '123'.indexOf(c), pink = c >= 'a' && c <= 'h', i = c.toLowerCase().charCodeAt(0) - 97;
  return (
    <G x={x} y={y} scale={s}>
      {n >= 0 ? <><Ellipse rx={18.5} ry={17.5} cy={1} fill="#fff" stroke={INK} strokeWidth={2.4} strokeDasharray="3 3.6" /><G {...pen} strokeWidth={1.8}>{STACK[n].map(([a, b, r], j) => <Slice key={j} x={a} y={b} r={r} />)}</G></>
        : <>{pink ? <Circle r={19} fill={ROSE} stroke={PINK} strokeWidth={3} /> : <Rect x={-18} y={-18} width={36} height={36} rx={6} fill={SKY} stroke={BLUE} strokeWidth={3} />}<G {...pen}>{THINGS[i]?.(pink ? PINK : BLUE, pink ? '#A3195B' : '#0B4F9E')}</G></>}
    </G>
  );
});

export type Mood = 'mad' | 'yell' | 'huff' | 'calm' | 'hurt';
export type Mate = { id: string; name: string };
export type Pair = { id: string; pack: Pack | null; one: Mate; two: Mate };
export const PAIRS: Pair[] = [
  { id: 'pam', pack: null, one: { id: 'pam', name: 'Pam' }, two: { id: 'bo', name: 'Bo' } },
  { id: 'pets', pack: 'mates', one: { id: 'cat', name: 'Duchess' }, two: { id: 'dog', name: 'Kevin' } },
  { id: 'boo', pack: 'mates', one: { id: 'ghost', name: 'Boo' }, two: { id: 'hunter', name: 'Rick' } },
  { id: 'bite', pack: 'mates', one: { id: 'vamp', name: 'Vlad' }, two: { id: 'garlic', name: 'Cloverson' } },
  { id: 'loud', pack: 'mates', one: { id: 'nana', name: 'Nana' }, two: { id: 'metal', name: 'Skull Dave' } },
  { id: 'show', pack: 'mates', one: { id: 'clown', name: 'Bonko' }, two: { id: 'mime', name: 'Marcel' } },
  { id: 'bolt', pack: 'mates', one: { id: 'robot', name: 'Unit 7' }, two: { id: 'toast', name: 'Toasty' } },
];
export const pairOf = (id: string) => PAIRS.find((p) => p.id === id) ?? PAIRS[0];

type Look = { skin: string; back?: ReactNode; front?: ReactNode; shape?: ReactNode };
const round = (fill: string) => <Path d="M-24 -4 Q-25 -27 0 -27 Q25 -27 24 -4 Q23 24 0 25 Q-23 24 -24 -4Z" fill={fill} />;
const LOOKS: Record<string, Look> = {
  pam: { skin: '#FFC9A3', back: <><Circle cx={0} cy={-37} r={11} fill="#8B2FC9" /><Path d="M-28 6 Q-34 -34 0 -34 Q34 -34 28 6 Q24 12 20 4 H-20 Q-24 12 -28 6Z" fill="#8B2FC9" /></>, front: <><Path d="M-24 -8 Q-20 -28 4 -27 Q22 -26 24 -8 Q8 -10 2 -19 Q-8 -8 -24 -8Z" fill="#8B2FC9" /><Circle cx={-25} cy={9} r={3.5} fill={YELL} /><Circle cx={25} cy={9} r={3.5} fill={YELL} /></> },
  bo: { skin: '#C98452', back: <Circle cx={0} cy={-34} r={7} fill="#fff" />, front: <><Path d="M-26 -9 Q-26 -34 0 -34 Q26 -34 26 -9Z" fill="#1FC7A6" /><Rect x={-28} y={-14} width={56} height={9} rx={4.5} fill="#fff" /><Path d="M-23 10 Q-20 27 0 28 Q20 27 23 10 Q14 15 9 13 Q0 9 -9 13 Q-14 15 -23 10Z" fill="#4A2410" /></> },
  cat: { skin: '#FFF3E8', back: <><Path d="M-24 -10 L-23 -38 L-6 -24Z M24 -10 L23 -38 L6 -24Z" fill="#FFF3E8" /></>, front: <><Path d="M-34 6 L-20 8 M-33 14 L-20 12 M34 6 L20 8 M33 14 L20 12" fill="none" strokeWidth={1.8} /><Path d="M-10 -30 L-10 -40 L-4 -34 L0 -42 L4 -34 L10 -40 L10 -30Z" fill={YELL} /></> },
  dog: { skin: '#D99A5B', back: null, front: <><Path d="M-22 -18 Q-38 -20 -34 12 Q-28 18 -22 4Z M22 -18 Q38 -20 34 12 Q28 18 22 4Z" fill="#7A4524" /><Ellipse cx={0} cy={4} rx={5.5} ry={4} fill={INK} /></> },
  ghost: { skin: '#fff', shape: <Path d="M-25 26 Q-28 -30 0 -30 Q28 -30 25 26 L16 18 L8 27 L0 18 L-8 27 L-16 18Z" fill="#fff" />, front: <><Ellipse cx={-17} cy={7} rx={4} ry={2.6} fill="#FF9CC7" strokeWidth={0} /><Ellipse cx={17} cy={7} rx={4} ry={2.6} fill="#FF9CC7" strokeWidth={0} /><Path d="M2 -29 L12 -38 L13 -26 L23 -32 L18 -20Z" fill={PINK} /></> },
  hunter: { skin: '#F2B58A', back: <Path d="M-26 0 Q-32 -34 0 -33 Q32 -34 26 0Z" fill="#E08A1E" />, front: <><Path d="M-25 -14 H25" strokeWidth={6} /><Circle cx={-9} cy={-20} r={8} fill="#7CF0C0" /><Circle cx={9} cy={-20} r={8} fill="#7CF0C0" /><Path d="M-8 12 Q0 6 8 12" fill="none" strokeWidth={5} stroke="#E08A1E" /></> },
  vamp: { skin: '#D9D6F5', back: <Path d="M-40 28 L-34 -4 L-18 14 H18 L34 -4 L40 28Z" fill="#C1121F" />, front: <Path d="M-25 0 Q-28 -30 0 -30 Q28 -30 25 0 Q20 -14 12 -17 Q6 -18 0 -6 Q-6 -18 -12 -17 Q-20 -14 -25 0Z" fill={INK} /> },
  garlic: { skin: '#FFF6DE', shape: <Path d="M0 -40 Q4 -30 12 -24 Q28 -14 27 6 Q25 26 0 26 Q-25 26 -27 6 Q-28 -14 -12 -24 Q-4 -30 0 -40Z" fill="#FFF6DE" />, front: <><Path d="M-13 -20 Q-20 0 -15 22 M13 -20 Q20 0 15 22" fill="none" stroke="#D9BFE8" /><Path d="M-4 -36 Q-14 -44 -16 -36 Q-10 -32 -3 -33 M4 -36 Q14 -44 16 -36 Q10 -32 3 -33" fill="#4CD37B" /></> },
  nana: { skin: '#FFD9C2', back: <>{[-24, -14, 0, 14, 24].map((x, i) => <Circle key={x} cx={x} cy={[-14, -28, -33, -28, -14][i]} r={11} fill="#C9B6FF" />)}</>, front: <><Circle cx={-10} cy={-4} r={9.5} fill="none" stroke={RED} strokeWidth={3} /><Circle cx={10} cy={-4} r={9.5} fill="none" stroke={RED} strokeWidth={3} /></> },
  metal: { skin: '#F1D7C4', back: <Path d="M-24 -10 Q-40 30 -30 32 L-12 26 H12 L30 32 Q40 30 24 -10Z" fill={INK} />, front: <><Path d="M-24 -4 Q-26 -28 -6 -27 L0 -44 L6 -27 Q26 -28 24 -4 Q14 -16 0 -16 Q-14 -16 -24 -4Z" fill="#8AFF3C" /><Path d="M-14 -1 L-10 6 L-6 -1 M14 -1 L10 6 L6 -1" fill={INK} strokeWidth={1} /></> },
  clown: { skin: '#fff', back: <><Circle cx={-25} cy={-10} r={13} fill="#FF8A00" /><Circle cx={25} cy={-10} r={13} fill="#FF8A00" /></>, front: <><Circle cx={0} cy={3} r={6} fill={RED} /><Path d="M-10 -27 L4 -46 L12 -25Z" fill="#8E5BFF" /><Circle cx={4} cy={-46} r={4} fill={YELL} /></> },
  mime: { skin: '#fff', back: null, front: <><Path d="M-25 -10 Q-28 -34 0 -36 Q30 -34 26 -12 Q0 -22 -25 -10Z" fill={INK} /><Path d="M2 -36 L4 -41" /><Path d="M-10 3 V11 M10 3 V11" stroke={INK} strokeWidth={2.4} /></> },
  robot: { skin: '#B8C6DB', shape: <Rect x={-26} y={-25} width={52} height={49} rx={8} fill="#B8C6DB" />, back: <><Path d="M0 -25 V-37" /><Circle cx={0} cy={-39} r={5} fill={RED} /><Rect x={-32} y={-8} width={8} height={14} rx={2} fill="#7C8DB0" /><Rect x={24} y={-8} width={8} height={14} rx={2} fill="#7C8DB0" /></>, front: <Path d="M-21 -20 H-15 M21 20 H15 M-21 20 H-15 M21 -20 H15" stroke="#7C8DB0" strokeWidth={3} /> },
  toast: { skin: '#F4F4FF', shape: <Rect x={-28} y={-20} width={56} height={45} rx={13} fill="#FF7B54" />, back: <><Path d="M-15 -14 V-32 Q-15 -39 -4 -38 Q4 -39 3 -32 V-14Z" fill="#E8A84C" /><Path d="M-1 -14 V-28 Q-1 -35 9 -34 Q17 -35 16 -28 V-14Z" fill="#FFCF87" /></>, front: <Path d="M28 -2 H34 V6" fill="none" strokeWidth={4} /> },
};
const EYE = '#fff';
function Mug({ mood }: { mood: Mood }) {
  if (mood === 'huff') return <><Path d="M-15 -4 Q-9 0 -4 -4 M4 -4 Q9 0 15 -4" fill="none" strokeWidth={3} /><Path d="M-16 -13 L-4 -9 M16 -13 L4 -9" strokeWidth={3} /><Path d="M-6 15 Q0 9 6 15" fill="none" strokeWidth={3} /></>;
  const wide = mood === 'hurt' ? 7.5 : 6, dot = mood === 'hurt' ? 2 : 3;
  return (
    <>
      {[-1, 1].map((k) => <G key={k}><Circle cx={k * 9} cy={-4} r={wide} fill={EYE} /><Circle cx={k * 9 + (mood === 'calm' ? 1.5 : -k * 1.5)} cy={-3} r={dot} fill={INK} stroke="none" /></G>)}
      {mood === 'calm' ? <><Path d="M-15 -14 Q-9 -17 -4 -14 M4 -14 Q9 -17 15 -14" fill="none" strokeWidth={3} /><Path d="M-8 11 Q0 19 8 11" fill="none" strokeWidth={3} /></>
        : mood === 'hurt' ? <><Path d="M-16 -14 L-5 -17 M16 -14 L5 -17" strokeWidth={3} /><Ellipse cx={0} cy={15} rx={4.5} ry={5.5} fill="#8C1C3B" /></>
        : <><Path d="M-17 -15 L-3 -9 M17 -15 L3 -9" strokeWidth={3.6} />{mood === 'yell' ? <><Path d="M-11 9 Q0 5 11 9 Q12 23 0 23 Q-12 23 -11 9Z" fill="#8C1C3B" /><Path d="M-9 10 Q0 7 9 10 L8 13 H-8Z" fill="#fff" strokeWidth={1.2} /></> : <><Rect x={-9} y={10} width={18} height={8} rx={3} fill="#fff" /><Path d="M-4 10 V18 M0 10 V18 M4 10 V18" strokeWidth={1.4} /></>}</>}
    </>
  );
}
export const Head = memo(({ id, mood, size }: { id: string; mood: Mood; size: number }) => {
  const l = LOOKS[id] ?? LOOKS.pam;
  return <Svg width={size} height={size} viewBox="-42 -50 84 84"><G {...pen}>{l.back}{l.shape ?? round(l.skin)}{l.front}<Mug mood={mood} /></G></Svg>;
});

const jag = (x: number, y: number, a: number, w: number) => { const c = Math.cos(a), n = Math.sin(a), p = (u: number, v: number) => `${x + u * c - v * n} ${y + u * n + v * c}`; return `M${p(0, -w / 2)} L${p(w * 0.32, -w * 0.3)} L${p(w * 0.05, -w * 0.12)} L${p(w * 0.36, w * 0.08)} L${p(w * 0.05, w * 0.26)} L${p(w * 0.26, w / 2)} L${p(-w * 0.3, w / 2)} L${p(-w * 0.3, -w / 2)}Z`; };
/** Tape along points, with a torn start and an optional roll at its end. */
export function TapeLine({ t, pts, w, roll = 0, torn }: { t: Tape; pts: [number, number][]; w: number; roll?: number; torn?: boolean }) {
  if (!pts.length) return null;
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '), a = pts[0], b = pts[1] ?? a, e = pts[pts.length - 1], f = pts[pts.length - 2] ?? e, wide = (t.wide ?? 0.5) * w, join = { strokeLinejoin: 'miter', strokeLinecap: 'butt', fill: 'none' } as const;
  return (
    <G>
      {pts.length > 1 && <><Path d={d} {...join} stroke="rgba(20,20,45,0.28)" strokeWidth={w} y={w * 0.18} /><Path d={d} {...join} stroke={INK} strokeWidth={w + 3} />
        <Path d={jag(a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), w)} fill={t.base} stroke={INK} strokeWidth={1.5} />{torn && <Path d={jag(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), w)} fill={t.base} stroke={INK} strokeWidth={1.5} />}
        <Path d={d} {...join} stroke={t.base} strokeWidth={w} />
        {t.core && <Path d={d} {...join} stroke={t.core} strokeWidth={w * 0.62} />}
        {t.over && t.dash && <Path d={d} {...join} strokeLinecap={t.dash[0] < 0.05 ? 'round' : 'butt'} stroke={t.over} strokeWidth={wide} strokeDasharray={`${t.dash[0] * w} ${t.dash[1] * w + (t.dash[0] < 0.05 ? wide * 0.5 : 0)}`} />}</>}
      {roll > 0 && <G x={e[0]} y={e[1]}><Circle r={roll} cy={roll * 0.14} fill="rgba(20,20,45,0.3)" /><Circle r={roll} fill={t.base} stroke={INK} strokeWidth={3} /><Circle r={roll * 0.76} fill="none" stroke={t.over ?? '#fff'} strokeWidth={roll * 0.12} opacity={0.8} /><Circle r={roll * 0.5} fill="#E9C39B" stroke={INK} strokeWidth={2.4} /><Circle r={roll * 0.3} fill={INK} /></G>}
    </G>
  );
}
export const Star = ({ size, on }: { size: number; on: boolean }) => <Svg width={size} height={size} viewBox="-20 -20 40 40"><Path d="M0 -16 L4.8 -5.6 L16 -4.6 L7.6 3 L10 14 L0 8.2 L-10 14 L-7.6 3 L-16 -4.6 L-4.8 -5.6Z" fill={on ? YELL : 'rgba(255,255,255,0.45)'} stroke={INK} strokeWidth={3} strokeLinejoin="round" /></Svg>;
export const Swatch = ({ t, w, h }: { t: Tape; w: number; h: number }) => <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}><TapeLine t={t} pts={[[w * 0.14, h * 0.62], [w * 0.68, h * 0.46]]} w={h * 0.3} roll={h * 0.33} /></Svg>;
export const Icon = ({ is, size = 28 }: { is: 'rooms' | 'tape' | 'mates' | 'shop' | 'back' | 'sound' | 'mute' | 'day' | 'badges'; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><G stroke={INK} strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" fill="none">
    {is === 'rooms' ? <><Path d="M6 18 L20 6 L34 18 V35 H6Z" fill={PINK} /><Rect x={16} y={22} width={9} height={13} fill={YELL} /></>
      : is === 'tape' ? <><Circle cx={19} cy={19} r={14} fill={YELL} /><Circle cx={19} cy={19} r={5.5} fill="#fff" /><Path d="M19 33 H36" strokeWidth={5} /></>
      : is === 'mates' ? <><Circle cx={13} cy={17} r={9} fill={PINK} /><Circle cx={27} cy={21} r={9} fill={BLUE} /></>
      : is === 'shop' ? <><Path d="M6 14 H34 L31 35 H9Z" fill={BLUE} /><Path d="M13 18 V11 Q13 5 20 5 Q27 5 27 11 V18" /></>
      : is === 'badges' ? <><Path d="M10 4 L18 22 M30 4 L22 22" stroke={PINK} strokeWidth={8} /><Circle cx={20} cy={25} r={11} fill={YELL} /><Path d="M20 19 l1.9 4 l4.3 .5 l-3.2 2.9 l.9 4.3 l-3.9 -2.2 l-3.9 2.2 l.9 -4.3 l-3.2 -2.9 l4.3 -.5Z" fill="#fff" strokeWidth={1.5} /></>
      : is === 'back' ? <Path d="M25 7 L11 20 L25 33" strokeWidth={6} />
      : is === 'day' ? <><Rect x={5} y={8} width={30} height={27} rx={4} fill="#fff" /><Path d="M5 17 H35 M13 4 V11 M27 4 V11" /></>
      : <><Path d="M6 15 H13 L23 7 V33 L13 25 H6Z" fill={INK} />{is === 'sound' ? <Path d="M28 14 Q33 20 28 26 M32 9 Q40 20 32 31" /> : <Path d="M28 15 L37 25 M37 15 L28 25" />}</>}
    <Line x1={0} y1={0} x2={0} y2={0} />
  </G></Svg>
);
