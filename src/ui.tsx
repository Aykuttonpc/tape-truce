import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { BLUE, Icon, INK, PINK, RED, YELL } from './art';
import { NATIVE } from './feel';

export const FONT = 'GochiHand_400Regular';
export function T({ children, size = 18, color = INK, style, lines = 1 }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return <Text numberOfLines={lines} adjustsFontSizeToFit={lines === 1} allowFontScaling={false} style={[{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.15, color }, style]}>{children}</Text>;
}
const End = ({ color, h, right }: { color: string; h: number; right?: boolean }) => (
  <Svg width={9} height={h} viewBox="0 0 9 40" preserveAspectRatio="none" style={{ marginLeft: right ? -1 : 0, marginRight: right ? 0 : -1, transform: [{ scaleX: right ? -1 : 1 }] }}><Path d="M9 0 L3 0 L7 6 L1 12 L6 18 L0 24 L6 30 L2 36 L5 40 L9 40Z" fill={color} /></Svg>
);
/** A torn piece of tape; every sign and button is made of it. */
export function Strip({ color, h, children, style, tilt = 0 }: { color: string; h: number; children?: ReactNode; style?: StyleProp<ViewStyle>; tilt?: number }) {
  return (
    <View style={[{ height: h, flexDirection: 'row', transform: [{ rotate: `${tilt}deg` }] }, style]}>
      <End color={color} h={h} /><View style={{ flex: 1, height: h, backgroundColor: color, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, flexDirection: 'row', gap: 8 }}><View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: h * 0.1, height: h * 0.2, backgroundColor: 'rgba(255,255,255,0.28)' }} />{children}</View><End color={color} h={h} right />
    </View>
  );
}
/** Peels up a little while pressed. */
export function Btn({ label, onPress, color = YELL, text = INK, size = 24, h = size * 2.1, style, off, tilt = 0, children }: { label: string; onPress: () => void; color?: string; text?: string; size?: number; h?: number; style?: StyleProp<ViewStyle>; off?: boolean; tilt?: number; children?: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current, to = (toValue: number) => Animated.spring(v, { toValue, friction: 7, tension: 260, useNativeDriver: NATIVE }).start();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off }} disabled={off} onPressIn={() => to(1)} onPressOut={() => to(0)} onPress={onPress} style={[{ height: h }, style, off && { opacity: 0.55 }]}>
      <View style={{ position: 'absolute', left: 6, right: 6, top: 6, height: h, backgroundColor: 'rgba(20,20,45,0.32)', transform: [{ rotate: `${tilt}deg` }] }} />
      <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-1.5deg'] }) }] }}>
        <Strip color={color} h={h} tilt={tilt}>{children ?? <T size={size} color={text}>{label}</T>}</Strip>
      </Animated.View>
    </Pressable>
  );
}
/** A paper note with a hard shadow. */
export const Note = ({ children, style, color = '#fff' }: { children?: ReactNode; style?: StyleProp<ViewStyle>; color?: string }) => <View style={[{ backgroundColor: color, borderWidth: 3, borderColor: INK, borderRadius: 4, boxShadow: '4px 5px 0px rgba(20,20,45,0.35)' }, style]}>{children}</View>;

export function Pop({ children, wait = 0, tilt = 0, style }: { children: ReactNode; wait?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(wait), Animated.spring(v, { toValue: 1, friction: 5, tension: 130, useNativeDriver: NATIVE })]); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.7, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${tilt - 14}deg`, `${tilt}deg`] }) }] }]}>{children}</Animated.View>;
}
/** Rocks back and forth; `by` is degrees. */
export function Rock({ children, style, by = 3, ms = 420 }: { children: ReactNode; style?: StyleProp<ViewStyle>; by?: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, -1, 0].map((toValue) => Animated.timing(v, { toValue, duration: toValue ? ms : ms / 2, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, [ms]);
  return <Animated.View style={[style, { transform: [{ rotate: v.interpolate({ inputRange: [-1, 1], outputRange: [`${-by}deg`, `${by}deg`] }) }] }]}>{children}</Animated.View>;
}
export function Bits({ n = 26 }: { n?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, far = 120 + ((i * 47) % 130), x = Math.cos(a) * far, y = Math.sin(a) * far;
        return <Animated.View key={i} style={{ position: 'absolute', width: 22, height: 8, backgroundColor: [PINK, BLUE, YELL, RED, '#fff', '#3DDC97'][i % 6], opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, y, y + 140] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 500 : -400}deg`] }) }] }} />;
      })}
    </View>
  );
}
/** The pink half and the blue half, split by a crooked line that crosses at `lean`. */
export const Halves = ({ w, h, lean = 0.14, a = PINK, b = BLUE }: { w: number; h: number; lean?: number; a?: string; b?: string }) => {
  const l = w * (0.5 + lean), r = w * (0.5 - lean), dots = Array.from({ length: Math.ceil(h / 46) * 9 }, (_, i) => [(i % 9) * (w / 8) + (Math.floor(i / 9) % 2 ? w / 16 : 0), Math.floor(i / 9) * 46 + 14]);
  return <Svg pointerEvents="none" width={w} height={h} style={StyleSheet.absoluteFill}><Path d={`M0 0 H${w} V${h} H0Z`} fill={b} /><Path d={`M0 0 H${l} L${r} ${h} H0Z`} fill={a} />{dots.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3.4} fill="#fff" opacity={0.2} />)}<Path d={`M${l} -10 L${r} ${h + 10}`} stroke="#fff" strokeWidth={7} strokeDasharray="22 12" opacity={0.85} /></Svg>;
};
export const Round = ({ is, label, onPress, color = '#fff' }: { is: 'back' | 'sound' | 'mute'; label: string; onPress: () => void; color?: string }) => <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: color, borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center' }}><Icon is={is} size={24} /></Pressable>;
