import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Pressable, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { BLUE, Head, INK, PINK, RED, Star, TapeLine, Thing, YELL, type Mood, type Pair } from './art';
import { buzz, NATIVE } from './feel';
import { brag, ShareMark } from './More';
import { tapeOf } from './goods';
import { check, isDone, node, pinkSide, pull, spot, type Room, type Verdict } from './rules';
import { play, playStep } from './sound';
import { Bits, Btn, Halves, Note, Pop, Rock, Round, Strip, T } from './ui';

const Floor = memo(({ room, cell }: { room: Room; cell: number }) => (
  <G>{[...room.cells].map((_, i) => { const x = i % room.w, y = Math.floor(i / room.w); return <Rect key={i} x={x * cell} y={y * cell} width={cell + 0.5} height={cell + 0.5} fill={(x + y) % 2 ? '#E9E4FF' : '#F8F6FF'} />; })}</G>
));
const Dots = memo(({ room, cell }: { room: Room; cell: number }) => (
  <G>{Array.from({ length: (room.w + 1) * (room.h + 1) }, (_, i) => { const [x, y] = spot(room, i); return x > 0 && x < room.w && y > 0 && y < room.h ? <Circle key={i} cx={x * cell} cy={y * cell} r={cell * 0.055} fill="#A9A2D6" /> : null; })}</G>
));
const Things = memo(({ room, cell, wrong }: { room: Room; cell: number; wrong: number[] }) => (
  <G>{[...room.cells].map((c, i) => (c === '.' || wrong.includes(i) ? null : <Thing key={i} c={c} x={((i % room.w) + 0.5) * cell} y={(Math.floor(i / room.w) + 0.5) * cell} s={cell / 50} />))}</G>
));

export type Done = { stars: 1 | 2 | 3; checks: number };
type Props = {
  room: Room; title: string; pair: Pair; fight: [string, string]; tape: string; lesson: number; width: number; height: number; top: number; bottom: number;
  streak?: string; onDone: (d: Done) => void; onNext: () => void; onRedo: () => void; onQuit: () => void; next: string; reward: { points: number; bonus: number; total: string } | null; extra?: { label: string; go: () => void } | null; offer?: ReactNode;
};
const RULES = ['Drag from the top wall to the bottom wall', 'Pink things left of the tape, blue things right', 'Both sides need the same number of pizza slices'];

export function Play({ room, title, pair, fight, tape, lesson, width, height, top, bottom, streak, onDone, onNext, onRedo, onQuit, next, reward, extra, offer }: Props) {
  const cell = Math.floor(Math.min((width - 40) / room.w, (height - top - bottom - 330) / room.h, 92)), rw = cell * room.w, rh = cell * room.h, pad = 18, t = tapeOf(tape), wide = Math.max(10, cell * 0.2);
  const [path, setPath] = useState<number[]>([]), [tip, setTip] = useState<[number, number] | null>(null), [bad, setBad] = useState<Extract<Verdict, { ok: false }> | null>(null), [checks, setChecks] = useState(0), [stars, setStars] = useState<0 | 1 | 2 | 3>(0), [wave, setWave] = useState(-1), [hints, setHints] = useState(0);
  const line = useRef<number[]>([]), live = useRef(true), hold = useRef(false), tries = useRef(0), shake = useRef(new Animated.Value(0)).current, hand = useRef(new Animated.Value(0)).current, begin = useRef<[number, number]>([0, 0]), help = useRef(0), alive = useRef(true);
  const side = useMemo(() => (stars ? pinkSide(room, line.current) : null), [stars]);
  useEffect(() => () => { alive.current = false; }, []);

  const put = (p: number[]) => {
    const was = line.current;
    if (p.length === was.length && p[p.length - 1] === was[was.length - 1]) return;
    line.current = p; setPath(p);
    if (p.length > was.length) { playStep((p.length - 2) % 8, 0.7); buzz('light'); } else if (was.length) play('back', 0.6);
  };
  const judge = () => {
    const v = check(room, line.current), n = ++tries.current;
    setChecks(n);
    if (!v.ok) {
      setBad(v); play('wrong'); buzz('bad'); shake.setValue(0);
      Animated.timing(shake, { toValue: 1, duration: 230, easing: Easing.linear, useNativeDriver: NATIVE }).start();
      return;
    }
    live.current = false;
    const got = (help.current ? Math.min(2, v.stars) : v.stars) as 1 | 2 | 3;
    play('snip'); buzz('heavy'); setStars(got);
    setTimeout(() => alive.current && play('paint'), 90);
    let k = 0;
    const id = setInterval(() => { if (!alive.current) { clearInterval(id); return; } setWave(k++); if (k > room.w + room.h) { clearInterval(id); onDone({ stars: got, checks: n }); buzz('good'); for (let i = 0; i < got; i++) setTimeout(() => alive.current && play('star'), 120 + i * 170); } }, 45);
  };
  const at = (x: number, y: number) => { hold.current = true; const gx = Math.max(1, Math.min(room.w - 1, Math.round((x - pad) / cell))), gy = Math.max(0, Math.min(room.h, Math.round((y - pad) / cell))); return { n: node(room, gx, gy), gx, gy, near: Math.hypot((x - pad) / cell - gx, (y - pad) / cell - gy) }; };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => live.current, onMoveShouldSetPanResponder: () => live.current, onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      const { locationX: x, locationY: y } = e.nativeEvent, a = at(x, y), now = line.current;
      begin.current = [x, y]; setBad(null);
      const on = now.indexOf(a.n), wall = (y - pad) / cell < 0.55 || (y - pad) / cell > room.h - 0.55;
      if (on > 0 && a.near < 0.6) put(now.slice(0, on + 1));
      else if (wall && (a.gy === 0 || a.gy === room.h)) { line.current = []; put([a.n]); }
      else if (now.length && !isDone(room, now)) put(pull(room, now, a.n));
      setTip([x - pad, y - pad]);
    },
    onPanResponderMove: (_, g) => {
      const x = begin.current[0] + g.dx, y = begin.current[1] + g.dy, a = at(x, y);
      if (!line.current.length) { if (a.gy === 0 || a.gy === room.h) put([a.n]); else return; }
      if (a.near < 0.42) put(pull(room, line.current, a.n));
      setTip([x - pad, y - pad]);
    },
    onPanResponderRelease: () => { hold.current = false; setTip(null); if (live.current && isDone(room, line.current)) judge(); },
    onPanResponderTerminate: () => { hold.current = false; setTip(null); },
  })).current;

  const idle = !path.length && !stars, ghost = lesson < 2 ? room.best : null;
  useEffect(() => {
    if (!idle || lesson > 1) return;
    hand.setValue(0);
    const a = Animated.loop(Animated.sequence([Animated.timing(hand, { toValue: 1, duration: 1500, delay: 350, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }), Animated.delay(350), Animated.timing(hand, { toValue: 0, duration: 1, useNativeDriver: NATIVE })]));
    a.start(); return () => a.stop();
  }, [idle, lesson]);
  const xy = (n: number): [number, number] => { const [x, y] = spot(room, n); return [x * cell, y * cell]; };
  const pts = path.map(xy), done = isDone(room, path);
  if (pts.length === 1 && !tip) pts.push([pts[0][0], pts[0][1] + (pts[0][1] ? -1 : 1) * cell * 0.3]);
  if (tip && pts.length && !done) { const e = pts[pts.length - 1], dx = tip[0] - e[0], dy = tip[1] - e[1], far = Math.min(cell * 0.5, Math.max(Math.abs(dx), Math.abs(dy))); if (far > 3) pts.push(Math.abs(dx) > Math.abs(dy) ? [e[0] + Math.sign(dx) * far, e[1]] : [e[0], e[1] + Math.sign(dy) * far]); }
  const uneven = !!bad && !bad.wrong.length, hurt = bad?.wrong.map((i) => room.cells[i]) ?? [], mood = (pink: boolean): Mood => stars ? (wave < 3 ? 'hurt' : stars === 3 ? 'calm' : 'huff') : bad ? (uneven ? ((bad.left < bad.right) === pink ? 'yell' : 'calm') : hurt.some((c) => (c < 'a') === pink) ? 'calm' : 'yell') : path.length ? 'mad' : 'yell';
  const say = (pink: boolean) => stars ? (stars === 3 ? (pink ? 'Fine.' : 'Fine.') : pink ? 'Too much tape.' : 'Way too much.') : uneven ? `${pink ? bad!.left : bad!.right} ${(pink ? bad!.left : bad!.right) === 1 ? 'slice' : 'slices'}?` : bad ? (hurt.some((c) => (c >= 'a') === pink) ? 'MINE!' : 'Finders keepers.') : fight[pink ? 0 : 1];
  const head = Math.min(74, height * 0.1), hintAt = checks >= 2 + hints * 2 && hints < 2 && !stars;
  const reveal = hints ? room.best.slice(0, Math.max(2, Math.ceil(room.best.length * hints * 0.4))).map(xy) : [];
  return (
    <View style={{ flex: 1, paddingTop: top + 8, paddingBottom: bottom + 10, justifyContent: 'space-between' }}>
      <Halves w={width} h={height} lean={0} />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }}>
        <Round is="back" label="Back" onPress={onQuit} />
        <Strip color="#fff" h={38} tilt={-1} style={{ flex: 1 }}><T size={22}>{title}</T></Strip>
        <View style={{ width: 62, height: 44, alignItems: 'center', justifyContent: 'center' }}>{streak ? <Strip color={YELL} h={32} tilt={3} style={{ alignSelf: 'stretch' }}><T size={17}>{streak}</T></Strip> : null}</View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 }}>
        {[true, false].map((pink) => (
          <View key={String(pink)} style={{ width: '49%', flexDirection: pink ? 'row' : 'row-reverse', alignItems: 'center' }}>
            <Rock by={stars ? 1.5 : 5} ms={stars ? 900 : pink ? 260 : 310}><View style={{ transform: [{ scaleX: stars && stars < 3 ? (pink ? -1 : 1) : 1 }] }}><Head id={(pink ? pair.one : pair.two).id} mood={mood(pink)} size={head} /></View></Rock>
            <Pop key={say(pink)} wait={pink ? 0 : 260} style={{ flex: 1 }}><Note style={{ paddingHorizontal: 6, paddingVertical: 4, minHeight: 34, justifyContent: 'center' }}><T size={15} lines={2} style={{ textAlign: 'center' }}>{say(pink)}</T></Note></Pop>
          </View>
        ))}
      </View>
      <Animated.View style={{ alignSelf: 'center', transform: [{ translateX: shake.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -7, 7, -5, 4, 0] }) }] }}>
        <View {...pan.panHandlers} accessibilityLabel="Room" style={{ width: rw + pad * 2, height: rh + pad * 2 }}>
          <Svg pointerEvents="none" width={rw + pad * 2} height={rh + pad * 2}>
            <G x={pad} y={pad}>
              <Rect x={-9} y={-5} width={rw + 24} height={rh + 22} rx={5} fill="rgba(20,20,45,0.35)" /><Rect x={-9} y={-9} width={rw + 18} height={rh + 18} rx={5} fill={INK} />
              <Floor room={room} cell={cell} />
              {side?.map((on, i) => { const x = i % room.w, y = Math.floor(i / room.w); return x + y <= wave ? <Rect key={i} x={x * cell} y={y * cell} width={cell + 0.5} height={cell + 0.5} fill={on ? ((x + y) % 2 ? '#FF9CC4' : '#FFB3D2') : (x + y) % 2 ? '#7CC0FF' : '#97CEFF'} /> : null; })}
              {!stars && <Dots room={room} cell={cell} />}
              {Array.from({ length: room.w - 1 }, (_, i) => [0, room.h].map((y) => <Rect key={`${i}-${y}`} x={(i + 1) * cell - cell * 0.16} y={y ? rh - 1 : -9} width={cell * 0.32} height={10} fill={YELL} />))}
              {bad?.wrong.map((i) => <Rect key={i} x={(i % room.w) * cell + 2} y={Math.floor(i / room.w) * cell + 2} width={cell - 4} height={cell - 4} fill="#FF9A8A" />)}
              {ghost && idle && <Path d={ghost.map((n, i) => `${i ? 'L' : 'M'}${xy(n).join(' ')}`).join(' ')} stroke={RED} strokeWidth={5} strokeDasharray="3 11" strokeLinecap="round" fill="none" />}
              {reveal.length > 1 && !stars && <Path d={reveal.map((p, i) => `${i ? 'L' : 'M'}${p.join(' ')}`).join(' ')} stroke={RED} strokeWidth={5} strokeDasharray="3 11" strokeLinecap="round" fill="none" />}
              <Things room={room} cell={cell} wrong={bad?.wrong ?? []} />
              {bad?.wrong.map((i) => <G key={i} x={((i % room.w) + 0.5) * cell} y={(Math.floor(i / room.w) + 0.5) * cell}><Thing c={room.cells[i]} s={cell / 44} /><Path d={`M${cell * 0.16} ${-cell * 0.42} l${cell * 0.24} ${cell * 0.24} m0 ${-cell * 0.24} l${-cell * 0.24} ${cell * 0.24}`} stroke={RED} strokeWidth={5} strokeLinecap="round" /></G>)}
              <TapeLine t={t} pts={pts} w={wide} roll={stars ? 0 : cell * 0.24} torn={!!stars} />
            </G>
          </Svg>
          {idle && lesson < 2 && <Hand v={hand} pts={room.best.map(xy)} pad={pad} />}
        </View>
      </Animated.View>
      <View style={{ height: 118, paddingHorizontal: 16, justifyContent: 'flex-end' }}>
        {reward ? (
          <>
            {offer && <Pop wait={900} style={{ position: 'absolute', left: 14, right: 14, bottom: 114 }}>{offer}</Pop>}
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 50, gap: 2 }}>{[1, 2, 3].map((n) => <Pop key={n} wait={n * 170 - 50}><Star size={48} on={n <= stars} /></Pop>)}<Pop wait={620} style={{ marginLeft: 8 }}><T size={18} color="#fff" lines={2}>{`${reward.points || reward.bonus ? `+${reward.points + reward.bonus}` : 'Split!'}${reward.bonus ? ' bonus!' : ''}\n${reward.total}`}</T></Pop></View>
            <View style={{ flexDirection: 'row', gap: 10 }}>{(extra || stars < 3) && <Btn label={extra?.label ?? 'Redo'} size={20} h={58} color="#fff" style={{ width: 104 }} onPress={extra?.go ?? onRedo} />}{!extra && stars === 3 && <Btn label="Share" h={58} color="#fff" style={{ width: 70 }} onPress={() => { play('tap'); brag(`🍕📏 ${title}: I split the room fairly with one line of tape in Tape Truce. ⭐⭐⭐ Can you?`); }}><ShareMark /></Btn>}<Btn label={next} size={27} h={58} tilt={-1} style={{ flex: 1 }} onPress={onNext} /></View>
          </>
        ) : (
          <>
            <T size={18} color="#fff" lines={2} style={{ textAlign: 'center', marginBottom: 10 }}>{uneven ? `Pizza is ${bad!.left} to ${bad!.right}. Make it even.` : bad ? 'Somebody lost their stuff. Move the tape.' : lesson < 3 ? RULES[lesson] : checks ? `Shortest tape: ${room.best.length - 1} pieces` : /[1-3]/.test(room.cells) ? 'Split the stuff. Share the pizza evenly.' : 'Give everyone their own stuff.'}</T>
            <View style={{ flexDirection: 'row', gap: 10, height: 50 }}>
              <Btn label={`Rip it off`} size={20} h={48} color="#fff" style={{ flex: 1 }} off={!path.length} onPress={() => { play('back'); line.current = []; setPath([]); setBad(null); }} />
              <Btn label={hintAt ? 'Show me a bit' : `Tape: ${Math.max(0, path.length - 1)}`} size={20} h={48} color={hintAt ? YELL : '#CFE8FF'} style={{ flex: 1 }} off={!hintAt} onPress={() => { play('hint'); help.current = hints + 1; setHints(hints + 1); line.current = []; setPath([]); setBad(null); }} />
            </View>
          </>
        )}
      </View>
      {stars === 3 && reward && <Bits />}
    </View>
  );
}
/** One ghost finger shows the first tape; no words needed. */
function Hand({ v, pts, pad }: { v: Animated.Value; pts: [number, number][]; pad: number }) {
  const steps = pts.map((_, i) => i / (pts.length - 1));
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: pad - 8, top: pad - 4, transform: [{ translateX: v.interpolate({ inputRange: steps, outputRange: pts.map((p) => p[0]) }) }, { translateY: v.interpolate({ inputRange: steps, outputRange: pts.map((p) => p[1]) }) }] }}>
      <Svg width={44} height={52} viewBox="0 0 44 52"><Path d="M8 6 Q8 1 12 1 Q16 1 16 6 V20 L31 24 Q36 26 35 32 L32 46 H15 L4 30 Q3 25 8 27Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></Svg>
    </Animated.View>
  );
}
export const Versus = ({ pair, size, moods }: { pair: Pair; size: number; moods: [Mood, Mood] }) => <View style={{ flexDirection: 'row' }}><Rock by={6} ms={240}><Head id={pair.one.id} mood={moods[0]} size={size} /></Rock><Rock by={6} ms={290}><Head id={pair.two.id} mood={moods[1]} size={size} /></Rock></View>;
export const Dot = ({ on }: { on: boolean }) => <Pressable disabled style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: INK, backgroundColor: on ? PINK : BLUE }} />;
