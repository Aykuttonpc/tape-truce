import { View } from 'react-native';
import { INK, RED } from './art';
import { Btn, Note, T } from './ui';
import type { Good } from './goods';
import type { Till } from './useTill';

/** One line on the result card: a free round with something new, or a way to keep what was just tried. */
export function Offer({ good, keep, till, onTry }: { good: Good; keep: boolean; till: Till; onTry: () => void }) {
  return (
    <Note color="#D9C6FF" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 56, paddingLeft: 10, paddingRight: 8 }}>
      <View style={{ flex: 1 }}><T size={20}>{keep ? `Keep ${good.name}?` : good.name}</T><T size={15}>{till.note || (keep ? good.line : 'Yours for one round, free')}</T></View>
      <Btn label={keep ? (till.busy === good.sku ? '...' : till.price(good.sku, good.usd)) : 'Try it'} color={keep ? RED : '#8AF0C5'} text={keep ? '#fff' : INK} size={20} style={{ width: 104, height: 40 }} h={40} off={!!till.busy} onPress={() => (keep ? till.pay(good.sku) : onTry())} />
    </Note>
  );
}
