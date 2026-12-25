import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Linking, Pressable, Share, StyleSheet, View } from 'react-native';
import { BLUE, Head, INK, PAIRS, pairOf, PINK, RED, Star, Swatch, YELL } from './art';
import { GOODS, hasGood, hasTape, SITE, TAPES } from './goods';
import { doneToday, listOf, nextIn, shareText, starsOf, TOUGH, type Place, type Save } from './save';
import { play } from './sound';
import { Btn, Note, Pop, Rock, Round, Strip, T } from './ui';
import type { Till } from './useTill';

const stripes = (color: string): object => ({ backgroundColor: color, experimental_backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 16px, rgba(255,255,255,0) 16px, rgba(255,255,255,0) 32px)' });
export function Page({ title, color, top, bottom, right, onClose, children }: { title: string; color: string; top: number; bottom: number; right?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <View style={[{ flex: 1, paddingTop: top + 8, paddingBottom: bottom + 10, paddingHorizontal: 14, gap: 10 }, stripes(color)]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Round is="back" label="Back" onPress={onClose} /><Strip color={YELL} h={42} tilt={-1} style={{ flex: 1 }}><T size={26}>{title}</T></Strip><View style={{ minWidth: 60 }}>{right}</View></View>
      {children}
    </View>
  );
}
export const Points = ({ n }: { n: number }) => <View accessibilityLabel={`${n} stars to spend`} style={{ height: 38, paddingHorizontal: 8, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, borderRadius: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}><Star size={22} on /><T size={20}>{n}</T></View>;

const FLOORS = 5, PER = 40;
export function Rooms({ save, onPick, onShop }: { save: Save; onPick: (p: Place) => void; onShop: () => void }) {
  const own = save.packs.includes('mansion'), flatNext = nextIn(save, 'flat'), manNext = nextIn(save, 'mansion');
  const [tab, setTab] = useState(own && flatNext >= PER ? Math.min(FLOORS, 1 + Math.floor(manNext / PER)) : 0), is = tab ? 'mansion' as const : 'flat' as const, base = tab ? (tab - 1) * PER : 0, open = (tab ? manNext : flatNext) + 2, got = listOf(is).slice(base, base + PER).reduce((n, _, i) => n + starsOf(save, { is, n: base + i }), 0), shut = tab > 0 && !own;
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 6 }}>{Array.from({ length: FLOORS + 1 }, (_, i) => <Pressable key={i} accessibilityRole="tab" accessibilityLabel={i ? `Mansion floor ${i}` : 'Apartment'} accessibilityState={{ selected: tab === i }} onPress={() => { play('tap'); setTab(i); }} style={[s.tab, { flex: i ? 1 : 2.4 }, tab === i && { backgroundColor: YELL }]}><T size={17}>{i ? `M${i}` : 'Apartment'}</T></Pressable>)}</View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size={20} color="#fff">{tab ? `Petty Mansion, floor ${tab}` : 'The apartment'}</T><T size={20} color={YELL}>{`${got} of ${PER * 3} stars`}</T></View>
      <View style={{ flex: 1, gap: 6 }}>
        {Array.from({ length: 8 }, (_, y) => (
          <View key={y} style={{ flex: 1, flexDirection: 'row', gap: 6 }}>{Array.from({ length: 5 }, (_, x) => {
            const n = base + y * 5 + x, st = starsOf(save, { is, n }), can = !shut && n <= open, now = !shut && n === (tab ? manNext : flatNext);
            return <Pressable key={x} accessibilityRole="button" accessibilityLabel={`Room ${n + 1}`} accessibilityState={{ disabled: !can }} disabled={!can} onPress={() => onPick({ is, n })} style={[s.cell, { backgroundColor: st ? ((x + y) % 2 ? '#FFB3D2' : '#A8D5FF') : now ? YELL : can ? '#fff' : 'rgba(45,48,71,0.4)', borderColor: can ? INK : 'transparent' }]}><T size={can ? 22 : 18} color={can ? INK : 'rgba(255,255,255,0.65)'}>{n + 1}</T>{st > 0 && <View style={{ flexDirection: 'row', marginTop: -3 }}>{[1, 2, 3].map((k) => <Star key={k} size={14} on={k <= st} />)}</View>}</Pressable>;
          })}</View>
        ))}
      </View>
      {shut ? <Btn label="Open the mansion: 200 rooms" size={22} onPress={onShop} /> : <T size={17} color="#fff" style={{ textAlign: 'center' }}>Shorter tape earns more stars</T>}
    </>
  );
}

export function Daily({ save, today, onPick, onNudge }: { save: Save; today: number; onPick: (p: Place) => void; onNudge: () => void }) {
  const [day, setDay] = useState(today), row = save.daily[day] ?? [], done = row.filter(Boolean).length, date = (d: number) => new Date(Date.now() - (today - d) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), first = Math.max(0, today - 6);
  const tell = () => { play('tap'); Share.share({ message: `${shareText(save, day)}\n${SITE}` }).catch(() => {}); };
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 6 }}>{Array.from({ length: today - first + 1 }, (_, i) => first + i).map((d) => { const n = doneToday(save, d); return <Pressable key={d} accessibilityRole="tab" accessibilityLabel={date(d)} accessibilityState={{ selected: d === day }} onPress={() => { play('tap'); setDay(d); }} style={[s.tab, { flex: 1, height: 56, maxWidth: 90 }, d === day && { backgroundColor: YELL }]}><T size={15}>{d === today ? 'Today' : date(d)}</T><View style={{ flexDirection: 'row', gap: 3 }}>{[0, 1, 2].map((k) => <View key={k} style={{ width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: INK, backgroundColor: k < n ? RED : '#fff' }} />)}</View></Pressable>; })}</View>
      <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
        {TOUGH.map((t, n) => { const m = row[n], shut = n > 0 && !row[n - 1] && !m; return (
          <Pressable key={`${day}-${t}`} accessibilityRole="button" accessibilityLabel={`${t} room`} accessibilityState={{ disabled: shut }} disabled={shut} onPress={() => onPick({ is: 'daily', day, n })} style={{ opacity: shut ? 0.6 : 1 }}>
            <Note color={['#B9F3D8', '#FFE08A', '#FFB0A0'][n]} style={{ flexDirection: 'row', alignItems: 'center', height: 92, paddingHorizontal: 10, transform: [{ rotate: `${[-1, 0.8, -0.6][n]}deg` }] }}>
              <Rock by={4} ms={[620, 400, 240][n]}><Head id={(n % 2 ? pairOf(save.pair).two : pairOf(save.pair).one).id} mood={m ? 'calm' : (['huff', 'mad', 'yell'] as const)[n]} size={68} /></Rock>
              <View style={{ flex: 1, paddingLeft: 10 }}><T size={28}>{t}</T><T size={16}>{m ? (m.checks === 1 ? 'Split on the first try' : `Split after ${m.checks} fights`) : shut ? `Finish ${TOUGH[n - 1]} first` : 'They are waiting'}</T></View>
              <View style={{ flexDirection: 'row' }}>{[1, 2, 3].map((k) => <Star key={k} size={26} on={!!m && k <= m.stars} />)}</View>
            </Note>
          </Pressable>
        ); })}
      </View>
      <Note style={{ height: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}><T size={19}>{save.streak.days ? `Peace streak: ${save.streak.days} ${save.streak.days === 1 ? 'day' : 'days'}. One day off is fine.` : 'Finish all three to start a streak'}</T></Note>
      <View style={{ flexDirection: 'row', gap: 10 }}>{save.nudge === 'new' && save.solved >= 3 && <Btn label="Remind me" color="#fff" size={21} style={{ flex: 1 }} onPress={onNudge} />}<Btn label={done ? 'Share' : 'Play'} size={21} style={{ flex: 1 }} onPress={done ? tell : () => onPick({ is: 'daily', day, n: 0 })} /></View>
    </>
  );
}

export function Tapes({ save, width, height, onPick, onShop }: { save: Save; width: number; height: number; onPick: (id: string) => void; onShop: () => void }) {
  const cols = 4, rows = 5, w = (width - 28 - 6 * (cols - 1)) / cols, h = Math.min(118, (height - 40 - 6 * (rows - 1)) / rows);
  return (
    <>
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignContent: 'center' }}>
        {TAPES.map((t) => { const have = hasTape(save, t), on = save.tape === t.id; return (
          <Pressable key={t.id} accessibilityRole="button" accessibilityLabel={have ? `Use ${t.name} tape` : t.price < 0 ? `${t.name} tape, in the Tape Drawer` : `Buy ${t.name} tape for ${t.price} stars`} accessibilityState={{ selected: on }} onPress={() => (t.price < 0 && !have ? onShop() : onPick(t.id))} style={[s.tile, { width: w, height: h, backgroundColor: on ? YELL : have ? '#fff' : t.price < 0 ? '#D9C6FF' : '#FFE3C9' }]}>
            <Swatch t={t} w={w - 8} h={h * 0.52} /><T size={15}>{t.name}</T>
            {have ? <T size={14} color="#0B7A5A">{on ? 'In hand' : 'Use'}</T> : t.price < 0 ? <T size={14} color="#5A2CA0">Drawer</T> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Star size={15} on /><T size={16} color={save.points >= t.price ? '#0B7A5A' : INK}>{t.price}</T></View>}
          </Pressable>
        ); })}
      </View>
      <T size={17} color="#fff" style={{ textAlign: 'center' }}>Every new star in a room is a star to spend</T>
    </>
  );
}

export function Mates({ save, onPick, onShop }: { save: Save; onPick: (id: string) => void; onShop: () => void }) {
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      {PAIRS.map((p, i) => { const have = !p.pack || save.packs.includes(p.pack), on = save.pair === p.id; return (
        <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.one.name} and ${p.two.name}`} accessibilityState={{ selected: on }} onPress={() => (have ? onPick(p.id) : onShop())}>
          <Note color={on ? YELL : i % 2 ? '#FFD3E4' : '#CFE8FF'} style={{ flexDirection: 'row', alignItems: 'center', height: 68, paddingHorizontal: 8, gap: 6 }}>
            <Head id={p.one.id} mood={on ? 'yell' : 'mad'} size={60} /><View style={{ flex: 1, alignItems: 'center' }}><T size={20}>{`${p.one.name} vs ${p.two.name}`}</T><T size={15} color={on ? RED : have ? '#0B7A5A' : '#5A2CA0'}>{on ? 'Living here now' : have ? 'Move them in' : 'In the shop'}</T></View><Head id={p.two.id} mood={on ? 'yell' : 'huff'} size={60} />
          </Note>
        </Pressable>
      ); })}
    </View>
  );
}

const Art = ({ sku }: { sku: string }) => sku === 'tape_drawer' ? <View style={{ gap: 2 }}>{['zebra', 'disco', 'pickle'].map((id) => <Swatch key={id} t={TAPES.find((t) => t.id === id)!} w={88} h={28} />)}</View>
  : sku === 'new_roommates' ? <View style={{ flexDirection: 'row' }}><Head id="cat" mood="mad" size={48} /><Head id="toast" mood="yell" size={48} /></View>
  : sku === 'petty_mansion' ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 90, gap: 3 }}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 20, height: 24, borderWidth: 2.5, borderColor: INK, backgroundColor: [PINK, BLUE, YELL, '#fff'][(i * 3 + (i >> 2)) % 4] }} />)}</View>
  : <View style={{ flexDirection: 'row', alignItems: 'center' }}><Head id="vamp" mood="yell" size={54} /><View style={{ marginLeft: -8 }}><Swatch t={TAPES.find((t) => t.id === 'bacon')!} w={50} h={40} /></View></View>;
export function Shop({ save, till }: { save: Save; till: Till }) {
  useEffect(() => { till.look(); }, []);
  const off = till.off(GOODS[0], GOODS.slice(1).filter((g) => !hasGood(save, g)));
  const links: [string, () => void][] = [[till.busy === 'restore' ? 'Restoring...' : 'Restore purchases', till.bringBack], ['Privacy', () => { Linking.openURL(`${SITE}privacy.html`).catch(() => {}); }], ['Support', () => { Linking.openURL(SITE).catch(() => {}); }]];
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      {GOODS.map((g, i) => (
        <Pop key={g.sku} wait={i * 60}><Note color={['#FFE14D', '#D9C6FF', '#B9F3D8', '#CFE8FF'][i]} style={{ flexDirection: 'row', alignItems: 'center', height: 106, padding: 6, gap: 8 }}>
          <View style={{ width: 98, alignItems: 'center' }}><Art sku={g.sku} /></View>
          <View style={{ flex: 1 }}><T size={24}>{g.name}</T><T size={15}>{g.line}</T>
            {hasGood(save, g) ? <T size={20} color="#0B7A5A" style={{ marginTop: 8 }}>Yours forever</T> : <Btn label={till.busy === g.sku ? '...' : till.price(g.sku, g.usd)} color={RED} text="#fff" size={20} h={38} style={{ marginTop: 3, marginRight: 8 }} off={!!till.busy} onPress={() => till.pay(g.sku)} />}
          </View>
          {i === 0 && off > 0 && !hasGood(save, g) && <View style={{ position: 'absolute', right: 6, top: -12, transform: [{ rotate: '5deg' }], backgroundColor: RED, borderWidth: 3, borderColor: INK, paddingHorizontal: 9 }}><T size={18} color="#fff">{`SAVE ${off}%`}</T></View>}
        </Note></Pop>
      ))}
      <T size={17} color="#fff" style={{ textAlign: 'center' }}>One payment. No ads, no subscription.</T>
      {till.note ? <Pressable accessibilityRole="button" onPress={till.hush} hitSlop={8} style={s.links}><T size={17} color={YELL}>{till.note}</T></Pressable>
        : <View style={s.links}>{links.map(([name, go]) => <Pressable key={name} accessibilityRole="link" accessibilityLabel={name} onPress={go} hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}><T size={17} color="#fff" style={{ textDecorationLine: 'underline' }}>{name}</T></Pressable>)}</View>}
    </View>
  );
}
const s = StyleSheet.create({
  tab: { height: 42, borderWidth: 3, borderColor: INK, borderRadius: 4, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  cell: { flex: 1, borderRadius: 4, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  tile: { borderWidth: 3, borderColor: INK, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  links: { height: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 },
});
