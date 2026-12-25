import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BLUE, Icon, INK, pairOf, PINK, RED, YELL, type Mood } from './src/art';
import { dayOf } from './src/days';
import { buzz, NATIVE } from './src/feel';
import { freeTry } from './src/deal';
import { buyTape, GOODS, grant, hasGood, hasTape, lend, nextTape, TAPES, untried } from './src/goods';
import { Badges, Count } from './src/Badges';
import { BADGES, prizeOf } from './src/badges';
import { claim, closest, stepOf, waiting, type Badge } from './src/climb';
import { useKeep } from './src/keep';
import { Offer } from './src/Offer';
import { Play, Versus } from './src/Play';
import { askNudges, setNudges } from './src/remind';
import type { Room } from './src/rules';
import { doneToday, fightOf, finish, listOf, newSave, nextIn, plan, readSave, roomOf, TOUGH, type Place, type Save, type Took } from './src/save';
import { Daily, Mates, Page, Points, Rooms, Shop, Tapes } from './src/Screens';
import { play } from './src/sound';
import { Bits, Btn, Halves, Note, Pop, Rock, Round, Strip, T, FONT } from './src/ui';
import { useTill } from './src/useTill';
import { More } from './src/More';
import { goodMoment } from './src/review';

type Phase = 'load' | 'home' | 'play' | 'rooms' | 'daily' | 'tape' | 'mates' | 'shop' | 'badges';
type Game = { id: number; place: Place; room: Room; lesson: number };
const FONTS: Record<string, number> = Platform.OS === 'web' ? { GochiHand_400Regular: require('@expo-google-fonts/gochi-hand/400Regular/GochiHand_400Regular.ttf') } : {};

export default function App() {
  return <SafeAreaProvider><StatusBar style="dark" /><Game /></SafeAreaProvider>;
}
function Game() {
  const [font] = useFonts(FONTS), win = useWindowDimensions(), edge = useSafeAreaInsets(), width = Math.min(win.width, 480), height = win.height;
  const [phase, setPhase] = useState<Phase>('load'), at = useRef<Phase>('load'), from = useRef<Phase>('home');
  const [game, setGame] = useState<Game | null>(null), [took, setTook] = useState<Took | null>(null), [won, setWon] = useState(''), [lent, setLent] = useState<string | null>(null);
  const roll = useRef(new Animated.Value(0)).current, busy = useRef(false), games = useRef(0);
  const { save, now, keep, sure, ready, sound, flipSound } = useKeep<Save>(newSave, readSave, () => go('home'));
  const till = useTill(ready, async (sku, asked) => {
    const next = grant(now.current, sku);
    if (next !== now.current) keep(asked ? lend(next, sku) : next);
    await sure();
    if (asked) { play('buy'); buzz('good'); setWon(GOODS.find((g) => g.sku === sku)?.name ?? ''); }
  });

  const go = (p: Phase) => { at.current = p; setPhase(p); };
  /** A wide strip of tape is pulled over the screen and ripped off the other side. */
  const cut = (run: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const move = (toValue: number, easing: (n: number) => number) => Animated.timing(roll, { toValue, duration: 170, easing, useNativeDriver: NATIVE });
    move(1, Easing.in(Easing.quad)).start(() => { run(); requestAnimationFrame(() => { busy.current = false; move(2, Easing.out(Easing.quad)).start(({ finished }) => { if (finished) roll.setValue(0); }); }); });
  };
  const open = (p: Phase) => { play('tap'); from.current = 'home'; cut(() => go(p)); };
  const shop = () => { play('tap'); from.current = at.current; cut(() => go('shop')); };
  const close = () => { play('tap'); const to = at.current === 'shop' ? from.current : 'home'; cut(() => go(to)); };

  function start(place: Place, sku: string | null = null) {
    if (sku) keep({ ...now.current, tried: [...now.current.tried, sku] });
    setLent(sku); setTook(null);
    setGame({ id: ++games.current, place, room: roomOf(place), lesson: place.is === 'flat' ? place.n : 9 });
    go('play');
  }
  const enter = (place: Place) => { play('start'); cut(() => start(place)); };
  const tryOut = (sku: string) => { play('start'); cut(() => start(sku === 'petty_mansion' ? { is: 'mansion', n: nextIn(now.current, 'mansion') } : onward(now.current), sku)); };
  const today = dayOf(new Date()), flat = nextIn(save, 'flat'), manor = nextIn(save, 'mansion'), mansion = save.packs.includes('mansion');
  /** What PLAY does: the next room, then the mansion if it is open, then endless extra rooms. */
  const onward = (s: Save): Place => { const f = nextIn(s, 'flat'), m = nextIn(s, 'mansion'); return f < listOf('flat').length ? { is: 'flat', n: f } : s.packs.includes('mansion') && m < listOf('mansion').length ? { is: 'mansion', n: m } : { is: 'extra', n: s.clean }; };
  const after = (p: Place, s: Save): Place | null => p.is === 'daily' ? (p.n < 2 ? { ...p, n: p.n + 1 } : null) : p.is === 'extra' ? { is: 'extra', n: s.clean } : p.n + 1 < listOf(p.is).length && (p.is === 'flat' || s.packs.includes('mansion')) ? { is: p.is, n: p.n + 1 } : onward(s);
  const named = (p: Place) => (p.is === 'flat' ? `Room ${p.n + 1}` : p.is === 'mansion' ? `Mansion ${p.n + 1}` : p.is === 'daily' ? `${p.day === today ? 'Today' : `Day ${p.day + 1}`}: ${TOUGH[p.n]}` : 'Extra room');
  const near = closest(save, BADGES);
  const useIt = (id: string) => {
    const t = TAPES.find((x) => x.id === id)!;
    let s = now.current;
    if (!hasTape(s, t)) { const b = buyTape(s, t); if (!b) { play('wrong', 0.6); buzz('bad'); return; } s = b; play('buy'); buzz('good'); } else play('start');
    keep({ ...s, tape: id });
  };
  const take = (b: Badge<Save>) => {
    const was = now.current, s = claim(was, b);
    if (s === was) { play('wrong', 0.5); return; }
    keep({ ...s, points: s.points + prizeOf(stepOf(was, b).tier) });
    play('buy'); buzz('good');
  };

  useEffect(() => {
    if (!ready) return;
    const tell = () => { setNudges(plan(now.current, new Date())).catch(() => {}); };
    tell();
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') tell(); });
    return () => sub.remove();
  }, [ready, save.nudge, save.daily]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (at.current === 'home' || at.current === 'load') return false; close(); return true; });
    return () => sub.remove();
  });
  if (Platform.OS === 'web') Object.assign((globalThis as any).__tape ??= {}, { now, keep, go, start, at, game });

  if (!ready || (!font && Platform.OS === 'web')) return <View style={{ flex: 1, backgroundColor: PINK }} />;
  const box = { top: edge.top, bottom: edge.bottom }, inner = height - edge.top - edge.bottom - 70, shown = lent ? lend(save, lent) : save, pair = pairOf(shown.pair);
  const deal = !took || (took.save.solved < 5 && !lent) ? undefined : GOODS.find((g) => g.sku === (lent && !hasGood(save, g) ? lent : lent ? '' : freeTry(save.solved, untried(save))));
  const tape = nextTape(save), gap = tape ? tape.price - save.points : 0, next = game && took ? after(game.place, save) : null;
  return (
    <View style={{ flex: 1, backgroundColor: INK, alignItems: 'center' }}>
      <View style={{ width, flex: 1, overflow: 'hidden' }}>
        {phase === 'home' && <Home save={save} width={width} height={height} {...box} today={today} sound={sound} flip={flipSound} to={onward(save)} label={named(onward(save))} onPlay={() => enter(onward(save))} onExtra={() => enter({ is: 'extra', n: save.clean })} open={open} />}
        {phase === 'play' && game && <Play key={game.id} room={game.room} title={named(game.place)} pair={pair} fight={fightOf(game.place)} tape={shown.tape} lesson={game.lesson} width={width} height={height} {...box}
          streak={game.place.is === 'extra' && save.clean > 0 ? `x${save.clean}` : undefined}
          onDone={(d) => { const t = finish(now.current, game.place, d.stars, d.checks, today); keep(t.save); setTook(t); if (t.bonus) play('day'); const id = games.current; if (d.stars === 3) goodMoment(() => at.current === 'play' && games.current === id); }}
          reward={took && { points: took.points, bonus: took.bonus, total: !tape ? `${save.points} stars` : gap <= 0 ? `${tape.name} tape is ready!` : save.solved < 2 ? 'stars buy tape' : near && near.step.part > 0.6 ? `${near.badge.name} ${near.step.have}/${near.step.need}` : `${gap} to ${tape.name} tape` }}
          extra={took && waiting(save, BADGES) ? { label: 'Badge!', go: () => open('badges') } : took && tape && gap <= 0 && save.solved > 2 ? { label: 'Tape!', go: () => open('tape') } : null}
          offer={deal && <Offer good={deal} keep={!!lent} till={till} onTry={() => tryOut(deal.sku)} />}
          next={next ? 'NEXT FIGHT' : 'ALL DONE'} onNext={() => (next ? enter(next) : open('daily'))} onRedo={() => { play('tap'); setTook(null); setGame({ ...game, id: ++games.current }); }} onQuit={close} />}
        {phase === 'rooms' && <Page title="Rooms" color="#7B3FE4" {...box} right={<Points n={save.points} />} onClose={close}><Rooms save={save} onPick={enter} onShop={shop} /></Page>}
        {phase === 'daily' && <Page title="Daily fights" color="#0FA38C" {...box} right={<Points n={save.points} />} onClose={close}><Daily save={save} today={today} onPick={enter} onNudge={() => { askNudges().then((ok) => keep({ ...now.current, nudge: ok ? 'on' : 'off' })).catch(() => keep({ ...now.current, nudge: 'off' })); }} /></Page>}
        {phase === 'tape' && <Page title="Tape" color="#E8431F" {...box} right={<Points n={save.points} />} onClose={close}><Tapes save={save} width={width} height={inner} onPick={useIt} onShop={shop} /></Page>}
        {phase === 'mates' && <Page title="Roommates" color="#7B3FE4" {...box} onClose={close}><Mates save={save} onPick={(id) => { play('start'); keep({ ...now.current, pair: id }); }} onShop={shop} /></Page>}
        {phase === 'badges' && <Page title="Badges" color="#E0367F" {...box} right={<Points n={save.points} />} onClose={close}><Badges save={save} onTake={take} /></Page>}
        {phase === 'shop' && <Page title="Shop" color="#1467D6" {...box} onClose={close}><Shop save={save} till={till} /></Page>}
        {!!won && <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setWon('')} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(45,48,71,0.75)', alignItems: 'center', justifyContent: 'center' }]}><Pop tilt={-3}><Note color={YELL} style={{ padding: 26, alignItems: 'center' }}><T size={36}>{won}</T><T size={22}>is yours forever</T></Note></Pop><Bits /></Pressable>}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -width * 0.35, top: -height * 0.15, width: width * 1.7, height: height * 1.3, backgroundColor: YELL, borderLeftWidth: 26, borderRightWidth: 26, borderColor: INK, transform: [{ translateX: roll.interpolate({ inputRange: [0, 1, 2], outputRange: [-width * 2.1, 0, width * 2.1] }) }, { rotate: '-6deg' }] }} />
      </View>
    </View>
  );
}

const FACES: [Mood, Mood][] = [['yell', 'mad'], ['mad', 'yell'], ['yell', 'yell'], ['huff', 'mad'], ['hurt', 'yell']];
function Home({ save, width, height, top, bottom, today, sound, flip, to, label, onPlay, onExtra, open }: { save: Save; width: number; height: number; top: number; bottom: number; today: number; sound: boolean; flip: () => void; to: Place; label: string; onPlay: () => void; onExtra: () => void; open: (p: Phase) => void }) {
  const [beat, setBeat] = useState(0), done = doneToday(save, today), t = nextTape(save), line = fightOf({ is: 'flat', n: (save.solved + (beat >> 2)) % 40 }), big = Math.min(width * 0.44, height * 0.24);
  useEffect(() => { const id = setInterval(() => setBeat((n) => n + 1), 900); return () => clearInterval(id); }, []);
  const tabs: [Phase, string, 'rooms' | 'tape' | 'mates' | 'shop' | 'badges'][] = [['rooms', 'Rooms', 'rooms'], ['tape', t && save.points >= t.price ? 'New!' : 'Tape', 'tape'], ['badges', 'Badges', 'badges'], ['mates', 'Mates', 'mates'], ['shop', 'Shop', 'shop']];
  return (
    <View style={{ flex: 1, paddingTop: top + 8, paddingBottom: bottom + 10, paddingHorizontal: 14, justifyContent: 'space-between' }}>
      <Halves w={width} h={height} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flexDirection: 'row', gap: 8 }}><Round is={sound ? 'sound' : 'mute'} label="Sound" onPress={flip} /><More font={{ fontFamily: FONT }} look={{ width: 44, height: 44, borderRadius: 8, borderWidth: 3, borderColor: INK, backgroundColor: RED }} onTap={() => play('tap')} /></View>{save.streak.days > 0 && <Strip color="#fff" h={34} tilt={2} style={{ width: 118 }}><T size={18}>{`Streak: ${save.streak.days}`}</T></Strip>}<Points n={save.points} /></View>
      <View><Pop tilt={-4}><Strip color={YELL} h={70} style={{ marginHorizontal: 18 }}><T size={56} style={{ lineHeight: 62 }}>TAPE TRUCE</T></Strip></Pop><Pop wait={140} tilt={2}><Strip color="#fff" h={32} style={{ marginHorizontal: 34, marginTop: -4 }}><T size={19}>One line. Two bad roommates.</T></Strip></Pop></View>
      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>{line.map((x, i) => <Pop key={x} wait={i * 700} tilt={i ? 2 : -2} style={{ width: '48%' }}><Note style={{ paddingHorizontal: 6, height: 46, justifyContent: 'center' }}><T size={16} lines={2} style={{ textAlign: 'center' }}>{x}</T></Note></Pop>)}</View>
        <View style={{ alignItems: 'center' }}><Versus pair={pairOf(save.pair)} size={big} moods={FACES[beat % FACES.length]} /></View>
      </View>
      <Rock by={0.8} ms={500}><Btn label={`Play, ${label}`} h={78} onPress={onPlay}><View style={{ alignItems: 'center' }}><T size={38} style={{ lineHeight: 40 }}>PLAY</T><T size={18}>{label}</T></View></Btn></Rock>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn label="Daily fights" color={RED} h={56} style={{ flex: 1 }} onPress={() => open('daily')}><Icon is="day" size={28} /><T size={20} color="#fff">{done === 3 ? 'All split!' : `Daily ${done}/3`}</T></Btn>
        {to.is !== 'extra' && <Btn label="Extra room" color="#8AF0C5" h={56} style={{ flex: 1 }} onPress={onExtra}><T size={20}>{save.bestClean > 1 ? `Extra, best ${save.bestClean}` : 'Extra room'}</T></Btn>}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>{tabs.map(([p, text, is]) => <Pressable key={p} accessibilityRole="button" accessibilityLabel={p === 'mates' ? 'Roommates' : is[0].toUpperCase() + is.slice(1)} onPress={() => open(p)} style={{ flex: 1, height: 64, borderRadius: 4, borderWidth: 3, borderColor: INK, backgroundColor: text === 'New!' ? YELL : '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon is={is} size={30} /><T size={16}>{text}</T>{p === 'badges' && <Count save={save} />}</Pressable>)}</View>
    </View>
  );
}
