export const MUSIC: number = require('../assets/sounds/music.wav');
export const LADDER: number[] = [
  require('../assets/sounds/pull1.m4a'), require('../assets/sounds/pull2.m4a'), require('../assets/sounds/pull3.m4a'), require('../assets/sounds/pull4.m4a'),
  require('../assets/sounds/pull5.m4a'), require('../assets/sounds/pull6.m4a'), require('../assets/sounds/pull7.m4a'), require('../assets/sounds/pull8.m4a'),
];
export type Effect = 'tap' | 'back' | 'snip' | 'wrong' | 'paint' | 'star' | 'hmph' | 'hint' | 'buy' | 'start' | 'day';
export const EFFECTS: Record<Effect, number[]> = {
  tap: [require('../assets/sounds/tap.m4a')], back: [require('../assets/sounds/back.m4a')], snip: [require('../assets/sounds/snip.m4a')], wrong: [require('../assets/sounds/wrong1.m4a'), require('../assets/sounds/wrong2.m4a')],
  paint: [require('../assets/sounds/paint.m4a')], star: [require('../assets/sounds/star.m4a')], hmph: [require('../assets/sounds/hmph1.m4a'), require('../assets/sounds/hmph2.m4a')],
  hint: [require('../assets/sounds/hint.m4a')], buy: [require('../assets/sounds/buy.m4a')], start: [require('../assets/sounds/start.m4a')], day: [require('../assets/sounds/day.m4a')],
};
