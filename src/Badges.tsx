import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { BADGES, prizeOf } from './badges';
import { closest, stepOf, waiting, type Badge } from './climb';
import type { Save } from './save';
import { Icon, INK, RED, Star, YELL } from './art';
import { Pop, Rock, T } from './ui';

const METAL = ['#E6E1F5', '#E79A5B', '#D5DEEA', '#FFD83B'], n0 = (n: number) => n.toLocaleString('en-US'), WHITE = '#fff';
const PICS: Record<string, ReactNode> = {
  solved: <Icon is="rooms" size={28} />, stars: <Star size={28} on />, threes: <Star size={28} on />, firsts: <Icon is="mates" size={28} />, clean: <Icon is="day" size={26} />, extra: <Icon is="rooms" size={28} />,
  tapes: <Icon is="tape" size={28} />, full: <Icon is="day" size={26} />, days: <Icon is="mates" size={28} />,
};
function Bar({ part, text, h = 20, color = YELL }: { part: number; text: string; h?: number; color?: string }) {
  return <View style={{ height: h, borderRadius: 4, borderWidth: 3, borderColor: INK, backgroundColor: '#E8EAF4', overflow: 'hidden', justifyContent: 'center', paddingLeft: 8 }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${part * 100}%`, backgroundColor: color }} /><T size={h > 24 ? 19 : 16}>{text}</T></View>;
}
export function Badges({ save, onTake }: { save: Save; onTake: (b: Badge<Save>) => void }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      {BADGES.map((b, i) => {
        const n = stepOf(save, b);
        return (
          <Pop key={b.id} wait={i * 30} style={{ flex: 1, maxHeight: 86 }}><Pressable accessibilityRole="button" accessibilityLabel={`${b.name}, ${b.what(n.need)}, ${n.all ? 'finished' : n.ready ? 'collect' : `${n.have} of ${n.need}`}`} onPress={() => onTake(b)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderRadius: 4, borderWidth: 3, borderColor: INK, backgroundColor: n.ready ? YELL : WHITE }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: INK, backgroundColor: METAL[n.tier], alignItems: 'center', justifyContent: 'center' }}>{PICS[b.id]}</View>
            <View style={{ flex: 1, gap: 2 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T size={19} style={{ flexShrink: 1 }}>{b.name}</T>{b.at.map((_, j) => <View key={j} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: INK, backgroundColor: j < n.tier ? METAL[j + 1] : '#FFFFFF' }} />)}</View><Bar part={n.part} text={n.all ? 'All three collected' : n.ready ? b.what(n.need) : `${b.what(n.need)}: ${n0(n.have)}`} color={n.all ? '#8AF0C5' : n.ready ? WHITE : '#FFFFFF'} /></View>
            <View style={{ width: 72, alignItems: 'center' }}>{n.all ? <T size={18}>DONE</T> : n.ready ? <Rock by={4} ms={240}><View style={{ borderRadius: 4, borderWidth: 3, borderColor: INK, backgroundColor: RED, paddingHorizontal: 8, paddingVertical: 4 }}><T size={20} color={WHITE}>{`+${n0(prizeOf(n.tier))}`}</T></View></Rock> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Star size={18} on /><T size={13}>{`+${n0(prizeOf(n.tier))}`}</T></View>}</View>
          </Pressable></Pop>
        );
      })}
    </View>
  );
}
/** After a round: a badge to collect, or the one that is nearest. */
export function Near({ save, onPress }: { save: Save; onPress: () => void }) {
  const ready = waiting(save, BADGES), near = closest(save, BADGES);
  if (!ready && !near) return null;
  return <Pressable accessibilityRole="button" accessibilityLabel="Badges" onPress={onPress}>{ready ? <Bar h={30} part={1} text={ready > 1 ? `${ready} badges to collect` : 'A badge to collect'} /> : near && <Bar h={26} part={near.step.part} color="#FFFFFF" text={`${near.badge.name}: ${n0(near.step.have)}/${n0(near.step.need)}`} />}</Pressable>;
}
/** How many badges wait to be collected, on the corner of a button. */
export function Count({ save }: { save: Save }) {
  const n = waiting(save, BADGES);
  return n ? <View pointerEvents="none" style={{ position: 'absolute', right: -4, top: -12, minWidth: 25, height: 25, borderRadius: 13, borderWidth: 3, borderColor: INK, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' }}><T size={17} color={WHITE}>{`${n}`}</T></View> : null;
}
