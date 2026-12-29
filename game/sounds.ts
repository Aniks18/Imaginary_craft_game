import type { Concept, Effect, Element, Reaction } from '../lib/types.ts';
import { Kit } from './synth.ts';

/**
 * Every move has three moments: power gathers, it flies, it lands.
 * Only the famous moves have a sound of their own. All others share the sound of their kind
 * (a beam, a blade, a beast), and the element is heard when they land.
 */
type Moment = (k: Kit, len: number) => void;
type Voice = { charge?: Moment; strike?: Moment; hit?: Moment };

const times = (n: number, each: (i: number) => void) => { for (let i = 0; i < n; i++) each(i); };

/* ---------------- landing, by element ---------------- */
const LAND: Record<Element, Moment> = {
  void: (k) => { k.suck(0, 0.16, 0.5); k.boom(0.16, k.s * 1.2, 0.95); k.tone({ at: 0.16, f: [70, 24], dur: 1.5, g: 0.6 }); },
  star: (k) => { k.boom(0, k.s * 1.3); k.sparkle(0.12, 0.9, 12, 0.09, 1700); },
  fire: (k) => { k.boom(0, k.s); k.fire(0.04, 1.2, 0.55); },
  water: (k) => { k.thud(0, 0.6, 100); k.splash(0, 0.65); k.splash(0.18, 0.3); },
  ice: (k) => { k.thud(0, 0.55); k.glass(0, 13, 0.24); },
  earth: (k) => { k.boom(0, k.s * 0.9); times(8, (i) => k.thud(0.12 + i * k.r(0.05, 0.11), 0.4 - i * 0.035, k.r(80, 170))); },
  wind: (k) => { k.thud(0, 0.6, 110); k.whoosh(0, 0.7, 2600, 250, 0.7); },
  bolt: (k) => { k.boom(0, k.s * 0.7, 0.75); k.zaps(0, 0.7, 13, 0.42); },
  metal: (k) => { k.thud(0, 0.6); k.ding(0, 410, 1.1, 0.34); k.ding(0.015, 587, 0.8, 0.2); },
  life: (k) => { k.thud(0, 0.6, 105); k.air({ f: [900, 260], q: 4, dur: 0.26, g: 0.6 }); k.air({ at: 0.13, f: [500, 1300], q: 5, dur: 0.16, g: 0.35 }); },
  beast: (k) => { k.boom(0, k.s * 0.8); k.throat(0.03, [170, 75], 0.5, 0.42); },
  sound: (k) => { k.thud(0, 0.6); times(4, (i) => k.tone({ at: i * 0.13, type: 'square', f: 196, dur: 0.24, g: 0.28 / (i + 1), cut: [2200, 400, 2] })); },
  light: (k) => { k.boom(0, k.s * 0.65, 0.7); k.choir(0, [523, 659, 784], 0.8, 0.26, 2600); k.sparkle(0, 0.6, 9, 0.1); },
  mind: (k) => { k.thud(0, 0.5); k.tone({ f: [880, 110], dur: 0.95, g: 0.4, vib: [8, 260] }); k.tone({ f: [660, 92], dur: 1.05, g: 0.3, vib: [6.3, 300] }); },
  time: (k) => { k.thud(0, 0.5); k.ding(0, 330, 1.5, 0.36); times(5, (i) => k.tick(0.12 + i * 0.12 * (1 + i * 0.2), 0.32)); },
};

/* ---------------- by effect ---------------- */
const VOICES: Record<Effect, Voice> = {
  hole: {
    charge: (k, l) => { k.tone({ f: [120, 38], dur: l, g: 0.6, a: l * 0.4, hold: 0.5, vib: [3, 60] }); k.suck(0, l * 0.9, 0.35); },
    strike: (k, l) => { k.suck(0, l, 0.6); k.tone({ f: [90, 28], dur: l, g: 0.65, a: 0.1, hold: 0.6 }); },
  },
  nova: {
    charge: (k, l) => { k.charge(0, l, 70, 420, 0.42, 'sawtooth', [14, 0.6]); k.fire(0, l, 0.3); },
    strike: (k, l) => { k.tone({ f: [900, 90], dur: l * 0.55, g: 0.35, a: 0.02 }); k.suck(l * 0.4, l * 0.6, 0.6); },
    hit: (k) => { k.boom(0, 1.6, 1); k.boom(0.12, 1.2, 0.7); },
  },
  flame: {
    charge: (k, l) => { k.fire(0, l, 0.6); k.whoosh(0, 0.35, 300, 1500, 0.5); },
    strike: (k, l) => { k.air({ type: 'lowpass', f: [700, 2600], dur: l, g: 0.8, a: 0.12, hold: 0.7, am: [17, 0.45] }); k.fire(0, l, 0.5); },
  },
  volcano: {
    charge: (k, l) => { k.rumble(0, l, 0.8); times(4, (i) => k.thud(l * (0.3 + i * 0.17), 0.5, 80)); },
    strike: (k, l) => { k.boom(0, 1.1, 0.9); k.rumble(0, l, 0.6); times(5, (i) => k.whoosh(0.1 + i * 0.16, 0.35, 1800, 300, 0.35)); },
  },
  wave: {
    charge: (k, l) => { k.air({ type: 'lowpass', f: [250, 1500], dur: l, g: 0.75, a: l * 0.8, am: [1.8, 0.4] }); times(6, (i) => { const f = k.r(300, 800); k.tone({ at: i * l * 0.14, f: [f, f * 1.7], dur: 0.09, g: 0.16 }); }); },
    strike: (k, l) => { k.air({ type: 'lowpass', f: [500, 3200], dur: l, g: 0.95, a: l * 0.75, hold: 0.6 }); k.rumble(0, l, 0.35); },
  },
  whirl: {
    charge: (k, l) => { k.air({ f: [350, 1100], q: 5, dur: l, g: 0.85, a: l * 0.5, am: [5, 0.8] }); times(9, (i) => { const f = k.r(350, 1200); k.tone({ at: (i / 9) * l, f: [f, f * 2], dur: 0.08, g: 0.2 }); }); },
    strike: (k, l) => k.air({ f: [500, 2200], q: 4, dur: l, g: 1, a: 0.2, hold: 0.6, am: [9, 0.8] }),
  },
  ice: {
    charge: (k, l) => { k.air({ type: 'highpass', f: [2500, 6500], dur: l, g: 0.24, a: l * 0.6 }); times(10, (i) => k.tone({ at: (i / 10) * l * 0.9, f: k.r(1800, 5200), dur: 0.3, g: 0.12, a: 0.001 })); times(5, (i) => k.air({ at: l * (0.2 + i * 0.15), type: 'highpass', f: 1800, dur: 0.04, g: 0.4, a: 0.001 })); },
    strike: (k, l) => { times(6, (i) => { k.whoosh(i * 0.13, 0.28, 1800, 5500, 0.32); k.tone({ at: i * 0.13, f: [2600, 4200], dur: 0.2, g: 0.1 }); }); void l; },
  },
  quake: {
    charge: (k, l) => k.rumble(0, l, 0.95),
    strike: (k, l) => { k.rumble(0, l, 0.9); times(7, (i) => k.thud(i * l * 0.14, 0.45 + i * 0.05, 75)); },
    hit: (k) => { k.boom(0, 1.5, 1); k.rumble(0.1, 1.2, 0.7); },
  },
  meteor: {
    charge: (k, l) => { k.tone({ f: [2200, 700], dur: l, g: 0.2, a: l * 0.5 }); k.air({ type: 'lowpass', f: [180, 800], dur: l, g: 0.65, a: l * 0.9 }); },
    strike: (k, l) => { k.tone({ f: [1700, 190], dur: l, g: 0.35, a: 0.1, hold: 0.8 }); k.air({ type: 'lowpass', f: [500, 2600], dur: l, g: 0.85, a: l * 0.9 }); },
    hit: (k) => k.boom(0, 1.5, 1),
  },
  twister: {
    charge: (k, l) => k.air({ f: [260, 900], q: 6, dur: l, g: 1, a: l * 0.6, am: [3.2, 0.7] }),
    strike: (k, l) => { k.air({ f: [500, 1500], q: 5, dur: l, g: 1.1, a: 0.2, hold: 0.7, am: [6.5, 0.7] }); k.air({ type: 'lowpass', f: 260, dur: l, g: 0.6, a: 0.2, hold: 0.6 }); },
  },
  bolt: {
    charge: (k, l) => { k.tone({ type: 'sawtooth', f: [55, 110], dur: l, g: 0.25, a: l * 0.7, am: [50, 0.9], cut: [900, 2500, 1] }); k.zaps(0.1, l * 0.9, 9, 0.24); },
    strike: (k, l) => { k.zaps(0, l * 0.8, 16, 0.42); k.air({ type: 'highpass', f: [6000, 1500], dur: 0.3, g: 0.6, a: 0.002 }); },
  },
  blades: {
    charge: (k, l) => times(3, (i) => k.shing(i * l * 0.24, 0.26 + i * 0.05)),
    strike: (k) => times(6, (i) => k.slice(i * 0.15, 0.42)),
  },
  beam: {
    charge: (k, l) => { k.charge(0, l, 330, 1320, 0.26, 'triangle', [18, 0.4]); k.sparkle(l * 0.4, l * 0.5, 7, 0.08, 2000); },
    strike: (k, l) => k.beam(0, l, 330 * 1.0, 0.36),
  },
  rings: {
    charge: (k, l) => times(4, (i) => k.tone({ at: (i * l) / 4.6, type: 'triangle', f: 220 * [1, 1.25, 1.5, 2][i], dur: 0.5, g: 0.34, vib: [7, 30] })),
    strike: (k) => times(7, (i) => k.tone({ at: i * 0.14, type: 'square', f: [520, 170], dur: 0.2, g: 0.3, cut: [2600, 500, 3] })),
  },
  swarm: {
    charge: (k, l) => times(5, (i) => k.tone({ type: 'sawtooth', f: 165 + i * 23, dur: l, g: 0.13, a: l * 0.6, hold: 0.5, vib: [k.r(4, 11), 130], am: [k.r(20, 34), 0.6], cut: [900, 2600, 2] })),
    strike: (k, l) => times(6, (i) => k.tone({ at: i * 0.03, type: 'sawtooth', f: [190 + i * 25, 290 + i * 31], dur: l, g: 0.15, a: 0.15, hold: 0.6, vib: [k.r(6, 14), 190], am: [k.r(24, 38), 0.6], cut: [1500, 3600, 2] })),
  },
  vines: {
    charge: (k, l) => { times(7, (i) => k.tone({ at: i * l * 0.12, type: 'sawtooth', f: [k.r(70, 120), k.r(130, 210)], dur: 0.24, g: 0.22, cut: [500, 1300, 9, 'bandpass'], am: [38, 0.9] })); k.air({ f: [1500, 3200], dur: l, g: 0.2, a: l * 0.5, am: [6, 0.8] }); },
    strike: (k) => times(5, (i) => { k.whoosh(i * 0.17, 0.22, 700, 3000, 0.45); k.air({ at: i * 0.17 + 0.17, type: 'highpass', f: 2200, dur: 0.05, g: 0.5, a: 0.001 }); }),
  },
  dragon: {
    charge: (k, l) => { times(3, (i) => k.air({ at: i * 0.26, type: 'lowpass', f: [700, 160], dur: 0.25, g: 0.75, a: 0.08 })); k.throat(l * 0.42, [95, 62], l * 0.58, 0.62, [600, 380], 21); },
    strike: (k, l) => { k.throat(0, [180, 80], l * 0.8, 0.75, [1100, 450], 24); k.fire(l * 0.25, l * 0.8, 0.6); },
  },
  tentacles: {
    charge: (k, l) => { k.tone({ f: [55, 90], dur: l, g: 0.45, a: l * 0.4, vib: [2.5, 200] }); times(8, (i) => { const f = k.r(180, 460); k.tone({ at: i * l * 0.11, f: [f, f * 2.1], dur: 0.12, g: 0.26 }); }); },
    strike: (k) => times(5, (i) => { k.whoosh(i * 0.18, 0.24, 280, 1100, 0.55); k.air({ at: i * 0.18 + 0.16, f: [1100, 300], q: 5, dur: 0.14, g: 0.6 }); }),
  },
  bird: {
    charge: (k, l) => { times(5, (i) => k.air({ at: i * l * 0.17, f: [900, 350], dur: 0.17, g: 0.5, a: 0.06 })); k.call(l * 0.55, [1250, 1900], 0.4, 0.36, [2400, 3600]); },
    strike: (k, l) => { k.call(0, [2300, 1150], 0.65, 0.46, [3500, 2200]); k.whoosh(0.1, l, 500, 3200, 0.6); },
  },
  jaws: {
    charge: (k, l) => k.throat(0, [85, 110], l * 0.95, 0.6, [380, 700], 17),
    strike: (k) => { k.throat(0, [230, 110], 0.7, 0.72, [1300, 600], 29); times(2, (i) => k.thud(0.78 + i * 0.15, 0.6, 190)); },
  },
  eye: {
    charge: (k, l) => { k.tone({ f: [220, 440], dur: l, g: 0.32, a: l * 0.6, vib: [4.4, 160] }); k.tone({ f: [233, 415], dur: l, g: 0.28, a: l * 0.6, vib: [3.1, 190] }); },
    strike: (k, l) => times(6, (i) => k.tone({ at: i * l * 0.13, f: [980 - i * 90, 330], dur: 0.32, g: 0.28, vib: [11, 210] })),
  },
  clock: {
    charge: (k, l) => { times(6, (i) => k.tick(l * (1 - 0.72 ** i) * 1.05, 0.5, i % 2 ? 1700 : 2300)); k.ding(0, 262, l, 0.22); },
    strike: (k, l) => { k.tone({ f: [700, 60], dur: l, g: 0.4, a: 0.05 }); times(9, (i) => k.tick(i * 0.1 * (1 + i * 0.06), 0.4)); },
  },
  mirror: {
    charge: (k, l) => { times(5, (i) => k.ding(i * l * 0.13, 880 * [1, 1.19, 1.5, 1.78, 2][i], 0.7, 0.16)); k.air({ type: 'highpass', f: [4000, 8000], dur: l, g: 0.13, a: l * 0.6 }); },
    strike: (k) => times(6, (i) => { k.tone({ at: i * 0.13, f: [2100, 3900], dur: 0.18, g: 0.16 }); k.whoosh(i * 0.13, 0.2, 2500, 6500, 0.3); }),
    hit: (k) => { k.thud(0, 0.5); k.glass(0, 18, 0.28); },
  },
  smoke: {
    charge: (k, l) => { k.air({ type: 'lowpass', f: [900, 300], dur: l, g: 0.65, a: l * 0.3, hold: 0.4 }); k.poof(0, 0.5); },
    strike: (k, l) => { k.air({ f: [500, 1400], q: 1.2, dur: l, g: 0.75, a: 0.3, hold: 0.4, am: [2.4, 0.5] }); k.tone({ f: [140, 95], dur: l, g: 0.25, a: 0.3, vib: [3, 90] }); },
  },
  wall: {
    charge: (k, l) => times(7, (i) => { k.thud(i * l * 0.12, 0.55, 95 + (i % 3) * 22); k.air({ at: i * l * 0.12, f: 700, q: 2, dur: 0.12, g: 0.35, a: 0.002 }); }),
    strike: (k) => times(6, (i) => k.whoosh(i * 0.13, 0.32, 900, 260, 0.5)),
    hit: (k) => { k.boom(0, 0.7); times(9, (i) => k.thud(0.06 + i * k.r(0.04, 0.09), 0.45, k.r(90, 220))); },
  },
  shield: {
    charge: (k, l) => { k.thud(0, 0.5); k.ding(0, 294, l * 0.9, 0.34); k.shing(0.2, 0.2); },
    strike: (k, l) => k.air({ f: [900, 1700], q: 6, dur: l, g: 0.9, a: 0.1, hold: 0.7, am: [15, 0.9] }),
  },
  cage: {
    charge: (k, l) => { times(6, (i) => k.ding(i * l * 0.12, 523 + i * 70, 0.35, 0.2)); k.tone({ type: 'sawtooth', f: 60, dur: l, g: 0.2, a: 0.2, hold: 0.5, am: [50, 0.9], cut: [700, 1500] }); },
    strike: (k) => times(6, (i) => { k.ding(i * 0.14, 700 - i * 40, 0.2, 0.2); k.whoosh(i * 0.14, 0.24, 600, 1900, 0.35); }),
  },
  energy: {
    charge: (k, l) => { k.charge(0, l, 110, 520, 0.44, 'sawtooth', [12, 0.7]); k.tone({ f: [55, 82], dur: l, g: 0.4, a: l * 0.8 }); },
    strike: (k, l) => { k.thud(0, 0.8, 160); k.beam(0, l, 146, 0.55); },
  },
  spiral: {
    charge: (k, l) => { k.air({ f: [700, 2600], q: 4, dur: l, g: 0.75, a: l * 0.6, am: [21, 0.85] }); k.tone({ type: 'triangle', f: [190, 620], dur: l, g: 0.32, a: l * 0.7, am: [21, 0.7] }); },
    strike: (k, l) => { k.whoosh(0, l, 500, 3400, 0.6); k.air({ f: [1700, 3600], q: 5, dur: l, g: 0.75, a: 0.1, hold: 0.7, am: [32, 0.85] }); },
    hit: (k) => { k.air({ f: [3400, 900], q: 4, dur: 0.6, g: 0.8, hold: 0.6, am: [38, 0.9] }); k.boom(0.3, k.s, 0.9); },
  },
  spirit: {
    charge: (k, l) => { k.choir(0, [131, 196, 262, 330], l, 0.42, 1300); k.sparkle(0, l, 16, 0.07, 900); k.tone({ f: [40, 62], dur: l, g: 0.45, a: l * 0.8 }); },
    strike: (k, l) => { k.choir(0, [131, 196, 311], l, 0.36, 1700); k.air({ type: 'lowpass', f: [200, 1100], dur: l, g: 0.8, a: l * 0.8 }); k.rumble(0, l, 0.4); },
    hit: (k) => { k.boom(0, 1.8, 1); k.boom(0.18, 1.5, 0.7); k.choir(0.1, [131, 196, 262], 1.4, 0.2, 1500); },
  },
  slash: {
    charge: (k, l) => { k.shing(0.06, 0.42); k.tone({ f: [90, 170], dur: l, g: 0.28, a: l * 0.8 }); },
    strike: (k) => { k.slice(0, 0.7); k.whoosh(0.05, 0.85, 1500, 4300, 0.6); k.slice(0.34, 0.4); },
    hit: (k) => { times(3, (i) => k.slice(i * 0.07, 0.7)); k.shing(0.1, 0.25); },
  },
  rush: {
    charge: (k, l) => { times(3, (i) => k.whoosh(i * l * 0.22, 0.2, 500, 1700, 0.5)); times(2, (i) => k.thud(l * (0.68 + i * 0.13), 0.55, 210)); },
    strike: (k, l) => times(14, (i) => { k.air({ at: (i / 14) * l, f: [2100, 700], dur: 0.07, g: 0.5, a: 0.01 }); k.thud((i / 14) * l + 0.03, 0.42, k.r(130, 230)); }),
    hit: (k) => { times(4, (i) => k.thud(i * 0.06, 0.75, 190)); k.boom(0.24, k.s, 0.95); },
  },
  clones: {
    charge: (k, l) => times(5, (i) => k.poof(0.06 + i * l * 0.17, 0.62)),
    strike: (k, l) => times(12, (i) => k.thud((i / 12) * l, 0.28 + i * 0.03, k.r(150, 260))),
    hit: (k) => { times(4, (i) => k.thud(i * 0.08, 0.65, 180)); times(5, (i) => k.poof(0.32 + i * 0.09, 0.45)); },
  },
  domain: {
    charge: (k, l) => { k.ding(0, 98, l * 1.1, 0.5); k.choir(0.1, [65, 98, 139], l * 0.95, 0.42, 700); k.suck(l * 0.5, l * 0.45, 0.3); },
    strike: (k, l) => { k.tone({ f: [200, 34], dur: l, g: 0.65, a: 0.03, hold: 0.4 }); k.choir(0, [65, 92, 131], l, 0.42, 1100); k.suck(0, l, 0.4); },
    hit: (k) => { k.ding(0, 73, 1.8, 0.5); k.boom(0.03, 1.5, 0.9); },
  },
  seal: {
    charge: (k, l) => { times(7, (i) => k.ding(i * l * 0.12, 440 * 2 ** ([0, 3, 5, 7, 10, 12, 15][i] / 12), 0.7, 0.17)); k.tone({ f: 110, dur: l, g: 0.25, a: l * 0.5, am: [6, 0.5] }); },
    strike: (k, l) => { times(5, (i) => k.tone({ at: i * l * 0.15, type: 'triangle', f: [330 * 1.19 ** i, 340 * 1.19 ** i], dur: 0.3, g: 0.26 })); k.suck(l * 0.4, l * 0.6, 0.45); },
    hit: (k) => { k.boom(0, 1.2, 0.95); k.beam(0, 0.8, 196, 0.32); },
  },
  aura: {
    charge: (k, l) => { k.charge(0, l, 75, 190, 0.5, 'sawtooth', [15, 0.8]); k.air({ type: 'lowpass', f: [350, 1500], dur: l, g: 0.75, a: l * 0.4, hold: 0.5, am: [15, 0.75] }); },
    strike: (k, l) => { k.air({ type: 'lowpass', f: [600, 2600], dur: l, g: 0.9, a: 0.1, hold: 0.7, am: [19, 0.6] }); k.tone({ type: 'sawtooth', f: [110, 320], dur: l, g: 0.35, a: 0.1, hold: 0.7, am: [19, 0.7], cut: [700, 2400, 2] }); },
    hit: (k) => { k.boom(0, 1.2, 1); k.whoosh(0.02, 0.8, 2800, 180, 0.6); },
  },
  thing: {
    charge: (k, l) => { k.tone({ f: [220, 660], dur: 0.2, g: 0.4 }); k.tone({ at: 0.1, f: [440, 990], dur: 0.25, g: 0.28 }); k.sparkle(0.2, l * 0.4, 5, 0.09); },
    strike: (k, l) => { k.whoosh(0, l * 0.9, 350, 1900, 0.6); k.tone({ f: [900, 260], dur: l * 0.9, g: 0.22, a: 0.1, vib: [9, 90] }); },
    hit: (k) => { k.thud(0, 0.9, 140); k.tone({ f: [170, 380], dur: 0.24, g: 0.45, vib: [21, 160] }); },
  },
  word: {}, // see WORD below
};

/* ---------------- the famous moves ---------------- */
export const NAMED: [RegExp, Voice][] = [
  [/Kamehameha/, {
    charge: (k, l) => { times(4, (i) => k.charge(i * l * 0.23, l * 0.25, 130 + i * 48, 190 + i * 70, 0.46, 'sawtooth', [16, 0.5])); k.tone({ f: [49, 98], dur: l, g: 0.45, a: l * 0.9 }); },
    strike: (k, l) => { k.boom(0, 0.9, 0.8); k.beam(0, l, 123, 0.7); k.tone({ type: 'triangle', f: [500, 980], dur: l, g: 0.24, a: 0.05, hold: 0.7, vib: [26, 90] }); },
    hit: (k) => { k.boom(0, 1.7, 1); k.beam(0, 0.9, 110, 0.35); },
  }],
  [/Hadouken/, { charge: (k, l) => { k.suck(l * 0.25, l * 0.5, 0.6); k.tone({ f: [160, 320], dur: l * 0.7, g: 0.35, a: l * 0.6, am: [22, 0.6] }); }, strike: (k, l) => { k.air({ type: 'lowpass', f: [3600, 500], dur: 0.45, g: 0.9 }); k.tone({ type: 'triangle', f: [640, 240], dur: l, g: 0.42, hold: 0.5, vib: [24, 130] }); k.splash(0.1, 0.25); } }],
  [/Hollow Purple/, {
    charge: (k, l) => { k.tone({ f: [73, 220], dur: l * 0.75, g: 0.6, a: l * 0.6, vib: [5, 30] }); k.tone({ type: 'triangle', f: [1760, 224], dur: l * 0.75, g: 0.34, a: l * 0.6, vib: [7, 40] }); k.ding(l * 0.77, 110, 0.6, 0.5); },
    strike: (k, l) => { k.tone({ f: [58, 31], dur: l, g: 0.95, hold: 0.7, drive: 3 }); k.air({ f: [240, 900], q: 3, dur: l, g: 0.8, a: 0.05, hold: 0.7, am: [27, 0.9] }); k.tone({ type: 'sawtooth', f: [220, 233], dur: l, g: 0.26, hold: 0.7, vib: [41, 300], cut: [900, 2300, 4] }); },
    hit: (k) => { k.suck(0, 0.3, 0.7); k.boom(0.32, 2, 1); },
  }],
  [/Rasenshuriken/, { strike: (k, l) => { k.air({ f: [2600, 4800], q: 9, dur: l, g: 1.3, a: 0.04, hold: 0.8, am: [44, 0.8] }); k.tone({ type: 'sawtooth', f: [1175, 1760], dur: l, g: 0.24, hold: 0.7, am: [44, 0.8], cut: [2500, 5000, 3] }); }, hit: (k) => { times(12, (i) => k.slice(i * 0.05, 0.42)); k.boom(0.55, 1.4, 1); } }],
  [/Chidori/, {
    charge: (k, l) => { times(30, (i) => { const f = k.r(2300, 4300); k.tone({ at: (i / 30) * l, f: [f, f * 1.45], dur: 0.05, g: 0.17, a: 0.003 }); }); k.zaps(0, l, 12, 0.26); },
    strike: (k, l) => { times(24, (i) => { const f = k.r(2600, 5200); k.tone({ at: (i / 24) * l, f: [f, f * 1.4], dur: 0.045, g: 0.19, a: 0.002 }); }); k.zaps(0, l, 12, 0.32); times(8, (i) => k.thud(i * l * 0.12, 0.32, 210)); },
  }],
  [/Bankai/, { charge: (k, l) => { k.ding(0, 185, l, 0.5); k.shing(l * 0.28, 0.45); k.tone({ at: l * 0.3, f: [36, 58], dur: l * 0.7, g: 0.8, a: 0.2, hold: 0.5, drive: 2 }); k.whoosh(l * 0.3, l * 0.7, 250, 1500, 0.6); }, strike: (k) => { times(9, (i) => k.slice(i * 0.085, 0.5)); k.tone({ f: [80, 34], dur: 1, g: 0.6 }); } }],
  [/Getsuga/, { strike: (k, l) => { k.slice(0, 0.8); k.throat(0.03, [125, 70], l, 0.5, [1700, 500], 37); k.whoosh(0, l, 700, 3600, 0.6); } }],
  [/Serious Punch/, { charge: (k, l) => { k.tone({ f: 48, dur: l * 0.55, g: 0.4, a: 0.3 }); k.thud(l * 0.62, 0.45, 90); k.thud(l * 0.75, 0.45, 90); }, strike: (k, l) => k.suck(0, l, 0.85), hit: (k) => { k.boom(0, 2.2, 1); k.boom(0.08, 2, 0.9); k.whoosh(0.1, 1.5, 3800, 120, 0.9); } }],
  [/Detroit Smash/, { charge: (k, l) => { k.charge(0, l, 98, 294, 0.4); k.zaps(l * 0.3, l * 0.6, 8, 0.26); }, strike: (k, l) => { k.whoosh(0, l, 300, 4200, 1); k.zaps(0, l * 0.6, 7, 0.24); }, hit: (k) => { k.boom(0, 1.8, 1); k.air({ f: [500, 1600], q: 2, dur: 1.4, g: 0.8, a: 0.1, am: [5, 0.6] }); } }],
  [/Malevolent/, { charge: (k, l) => { k.ding(0, 82, l * 1.1, 0.55); k.ding(l * 0.4, 87, l * 0.7, 0.4); k.fire(l * 0.2, l * 0.8, 0.45); k.choir(0, [82, 87, 123], l, 0.38, 600); }, strike: (k, l) => { times(15, (i) => k.slice(i * l * 0.062, 0.45)); k.fire(0, l, 0.5); } }],
  [/Limitless/, { charge: (k, l) => { times(9, (i) => k.ding(l * (1 - 0.74 ** i), 1320 * 0.94 ** i, 0.6, 0.15)); k.tone({ f: [440, 220], dur: l, g: 0.26, a: 0.3, hold: 0.5 }); }, strike: (k, l) => k.tone({ f: [1700, 44], dur: l, g: 0.5, a: 0.02, hold: 0.3 }) }],
  [/Explosion Magic/, { charge: (k, l) => { times(12, (i) => k.ding(i * l * 0.075, 262 * 2 ** ([0, 4, 7, 11, 12, 16, 19, 23, 24, 28, 31, 35][i] / 12), 0.6, 0.15)); k.choir(0, [131, 165, 196, 247], l, 0.36, 1500); }, strike: (k, l) => { k.suck(0, l * 0.9, 0.8); k.choir(0, [262, 330, 392], l * 0.9, 0.3, 2400); }, hit: (k) => { k.boom(0, 2.2, 1); k.boom(0.2, 2, 0.9); k.fire(0.2, 1.6, 0.7); } }],
  [/Super Saiyan/, {
    charge: (k, l) => { k.air({ type: 'lowpass', f: [500, 2300], dur: l, g: 0.95, a: l * 0.25, hold: 0.65, am: [13.5, 0.9] }); for (const f of [98, 147]) k.tone({ type: 'sawtooth', f: [f, f * 2.6], dur: l, g: 0.32, a: l * 0.6, hold: 0.7, am: [13.5, 0.75], cut: [500, 3200, 2] }); k.tone({ type: 'triangle', f: [660, 1980], dur: l, g: 0.17, a: l * 0.8, vib: [13.5, 80] }); k.zaps(l * 0.45, l * 0.5, 7, 0.24); k.boom(l * 0.46, 0.9, 0.7); },
    strike: (k, l) => { k.air({ type: 'lowpass', f: [900, 3800], dur: l, g: 1, a: 0.08, hold: 0.75, am: [15, 0.8] }); k.tone({ type: 'sawtooth', f: [196, 590], dur: l, g: 0.38, a: 0.1, hold: 0.7, am: [15, 0.6], cut: [900, 4200, 2] }); },
    hit: (k) => { k.boom(0, 1.7, 1); k.zaps(0.05, 0.6, 9, 0.35); k.air({ type: 'lowpass', f: [2500, 300], dur: 1.2, g: 0.6, am: [13.5, 0.8] }); },
  }],
  [/Ultra Instinct/, { charge: (k, l) => { k.choir(0, [440, 554, 659, 831], l, 0.24, 3200); k.tone({ f: [880, 1320], dur: l, g: 0.16, a: l * 0.7, vib: [3, 14] }); times(3, (i) => { k.thud(i * l * 0.3, 0.5, 70); k.thud(i * l * 0.3 + 0.14, 0.34, 62); }); }, strike: (k, l) => { times(7, (i) => k.whoosh(i * 0.14, 0.13, 2600, 7000, 0.42)); k.tone({ f: [1320, 1760], dur: l, g: 0.18, hold: 0.6 }); } }],
  [/Haki/, {
    charge: (k, l) => { k.suck(0, l * 0.3, 0.4); k.tone({ at: l * 0.3, f: [110, 25], dur: l * 0.7, g: 1, a: 0.004, hold: 0.25, drive: 4 }); times(3, (i) => k.air({ at: l * (0.3 + i * 0.17), type: 'lowpass', f: [950, 80], dur: 0.45, g: 0.8 - i * 0.2, a: 0.01 })); k.zaps(l * 0.4, l * 0.5, 10, 0.24); k.tone({ at: l * 0.3, f: [2400, 1900], dur: l * 0.7, g: 0.07, a: 0.1 }); },
    strike: (k, l) => { times(4, (i) => k.tone({ at: i * l * 0.22, f: [130, 32], dur: 0.42, g: 0.8, a: 0.004, drive: 3 })); k.zaps(0, l, 13, 0.3); k.air({ type: 'lowpass', f: [200, 900], dur: l, g: 0.7, a: l * 0.8 }); },
    hit: (k) => { k.tone({ f: [160, 22], dur: 1.8, g: 1, a: 0.002, drive: 4 }); k.boom(0, 1.8, 0.95); k.zaps(0.05, 0.9, 16, 0.36); },
  }],
  [/Amaterasu/, { charge: (k, l) => { k.tone({ f: [92, 87], dur: l, g: 0.4, a: l * 0.4, hold: 0.5 }); k.tone({ f: [98, 104], dur: l, g: 0.4, a: l * 0.4, hold: 0.5 }); k.fire(l * 0.3, l * 0.7, 0.6); }, strike: (k, l) => { k.fire(0, l, 0.8); k.choir(0, [92, 98, 139], l, 0.36, 700); } }],
  [/Sharingan/, { charge: (k, l) => { times(3, (i) => k.tick(l * (0.12 + i * 0.16), 0.6, 1100 + i * 260)); k.tone({ at: l * 0.5, f: [240, 1250], dur: l * 0.5, g: 0.36, a: 0.05, vib: [16, 160] }); k.suck(l * 0.4, l * 0.45, 0.3); } }],
  [/The World/, {
    charge: (k, l) => { times(3, (i) => k.tick(i * 0.17, 0.6)); k.tone({ at: 0.45, type: 'sawtooth', f: [980, 34], dur: l * 0.45, g: 0.5, cut: [4200, 160, 3] }); k.boom(0.45, 0.8, 0.6); times(2, (i) => k.tick(l * 0.8 + i * 0.22, 0.32, 800)); },
    strike: (k, l) => { times(8, (i) => k.whoosh(0.05 + i * 0.03, 0.12, 2500, 6500, 0.3)); k.tone({ at: 0.35, f: 41, dur: l * 0.5, g: 0.4, a: 0.1, hold: 0.5 }); times(7, (i) => k.slice(l * 0.8 + i * 0.03, 0.4)); },
    hit: (k) => { times(8, (i) => k.thud(i * 0.035, 0.6, 230)); k.boom(0.25, 1.1, 0.9); k.tick(0.6, 0.5); },
  }],
  [/Rumbling/, { charge: (k, l) => { times(5, (i) => k.boom(i * l * 0.2, 0.55, 0.85)); k.rumble(0, l, 0.7); }, strike: (k, l) => { times(6, (i) => k.boom(i * l * 0.165, 0.45, 0.75)); k.rumble(0, l, 1); } }],
  [/Death Note/, {
    charge: (k, l) => { k.choir(0, [55, 58, 82], l, 0.3, 500); times(14, (i) => k.air({ at: i * l * 0.066, type: 'highpass', f: i % 3 ? [2600, 4300] : [4300, 2300], dur: 0.075, g: 0.5, a: 0.01 })); },
    strike: (k, l) => { [0, 0.24, 0.52, 0.86].filter((p) => p < l).forEach((p, i) => { k.thud(p, 0.95 - i * 0.14, 68); k.thud(p + 0.11, 0.6 - i * 0.1, 60); }); },
    hit: (k) => { k.thud(0, 1, 62); k.ding(0.3, 98, 2, 0.6); k.tone({ at: 0.3, f: 988, dur: 1.3, g: 0.12, hold: 0.8 }); },
  }],
  [/Almighty Push/, { charge: (k, l) => { k.suck(0, l * 0.8, 0.8); k.choir(0, [73, 110], l * 0.85, 0.35, 500); }, strike: (k, l) => { k.tone({ f: [150, 24], dur: l, g: 1, a: 0.003, hold: 0.4, drive: 4 }); k.air({ type: 'lowpass', f: [3800, 160], dur: l, g: 1, a: 0.01 }); k.rumble(l * 0.2, l * 0.8, 0.9); } }],
  [/Gear Fifth/, {
    charge: (k, l) => times(3, (r) => [0, 0.14, 0.21].forEach((d, i) => k.thud(l * (r * 0.32 + d), i ? 0.7 : 1, i === 2 ? 150 : 95))),
    strike: (k, l) => { k.tone({ type: 'triangle', f: [120, 900], dur: l * 0.8, g: 0.5, vib: [14, 180] }); k.whoosh(0, l, 300, 3200, 0.8); },
    hit: (k) => { k.boom(0, 1.8, 1); times(5, (i) => k.tone({ at: 0.15 + i * 0.13, type: 'triangle', f: [260 + i * 40, 520 + i * 60], dur: 0.12, g: 0.34 })); },
  }],
  [/Eight Gates/, { charge: (k, l) => { times(8, (i) => k.thud(i * l * 0.115, 0.5 + i * 0.06, 80 + i * 14)); k.fire(0, l, 0.6); k.charge(0, l, 82, 330, 0.36); }, strike: (k, l) => { k.throat(0, [180, 70], l, 0.8, [1500, 500], 27); k.fire(0, l, 0.7); } }],
  [/Lightsaber/, {
    charge: (k, l) => { k.tone({ type: 'sawtooth', f: [40, 92], dur: 0.35, g: 0.5, cut: [300, 2600, 2] }); k.tone({ at: 0.3, type: 'sawtooth', f: 92, dur: l - 0.3, g: 0.34, hold: 0.9, vib: [5, 24], cut: [700, 700, 2] }); },
    strike: (k, l) => { k.tone({ type: 'sawtooth', f: [92, 185], dur: l * 0.5, g: 0.5, cut: [500, 2200, 3] }); k.tone({ at: l * 0.45, type: 'sawtooth', f: [185, 82], dur: l * 0.55, g: 0.5, cut: [2200, 400, 3] }); },
    hit: (k) => { k.zaps(0, 0.5, 12, 0.5); k.air({ f: [1800, 500], q: 2, dur: 0.5, g: 0.8, a: 0.004 }); },
  }],
  [/Mjolnir/, { charge: (k, l) => { k.rumble(0, l, 0.9); k.zaps(l * 0.3, l * 0.6, 9, 0.34); k.ding(l * 0.1, 131, l, 0.4); }, strike: (k, l) => times(6, (i) => k.whoosh(i * l * 0.15, l * 0.18, 260, 900, 0.7)), hit: (k) => { k.ding(0, 165, 1.4, 0.6); k.boom(0, 1.6, 1); k.zaps(0.05, 0.6, 14, 0.45); } }],
];

/** What no list knows: a pen, a chord and a stamp. */
const WORD: Required<Voice> = {
  charge: (k, l) => times(8, (i) => { const at = (i / 8) * l * 0.8; k.tick(at, 0.4, 1200); k.tone({ at, f: 330 * 2 ** ([0, 4, 7, 12][i % 4] / 12), dur: 0.3, g: 0.2 }); }),
  strike: (k, l) => { k.whoosh(0, l * 0.9, 500, 2400, 0.6); times(6, (i) => k.tick(i * l * 0.13, 0.35, 1500)); },
  hit: (k) => { for (const f of [165, 247, 330]) k.tone({ type: 'sawtooth', f, dur: 0.9, g: 0.17, cut: [3200, 300, 2] }); k.thud(0, 0.8); },
};

/** The famous move this idea is, or is built on. */
const famous = (c: Concept) => NAMED.find(([test]) => test.test(c.base || c.name))?.[1];

/** The three moments of a move. Ideas of the same kind and element sound the same. */
export function voiceOf(c: Concept): Required<Voice> {
  const own = famous(c), family = c.effect === 'word' ? WORD : VOICES[c.effect], land = LAND[c.element];
  return {
    charge: own?.charge ?? family.charge!,
    strike: own?.strike ?? family.strike!,
    hit: own?.hit ?? ((k, l) => { family.hit?.(k, l); if (!family.hit) land(k, l); else if (family !== WORD) quiet(land)(k, l); }),
  };
}
/** The element is still heard under an effect that has its own landing. */
const quiet = (m: Moment): Moment => (k, l) => {
  const g = k.ac.createGain();
  g.gain.value = 0.4;
  g.connect(k.out);
  m(new Kit(k.ac, g, k.t, k.s, Math.floor(k.r(1, 1e6))), l);
};

export const REACT: Record<Reaction, Moment> = {
  absorb: (k) => { k.suck(0, 0.75, 0.6); k.tone({ at: 0.7, f: [85, 34], dur: 0.6, g: 0.5 }); },
  reflect: (k) => { k.ding(0, 1320, 0.9, 0.34); k.tone({ f: [420, 2700], dur: 0.45, g: 0.3 }); k.whoosh(0.05, 0.6, 1400, 5200, 0.4); },
  steam: (k) => k.air({ type: 'highpass', f: [2300, 5200], dur: 1.5, g: 0.55, a: 0.04, hold: 0.25 }),
  shatter: (k) => { k.glass(0, 20, 0.3); times(5, (i) => k.thud(i * 0.07, 0.45, k.r(120, 260))); },
  pierce: (k) => { k.slice(0, 0.7); k.air({ f: [3200, 400], q: 1.4, dur: 0.4, g: 0.6 }); },
  clash: (k) => { k.ding(0, 494, 0.8, 0.32); k.ding(0.01, 659, 0.6, 0.2); k.thud(0, 0.6); },
};

export const SCENE = {
  enter: (k: Kit) => { k.whoosh(0, 0.45, 300, 2600, 0.6); k.thud(0.32, 0.8, 120); },
  round: (k: Kit) => { k.ding(0, 98, 2, 0.6); k.ding(0.01, 147, 1.6, 0.35); k.boom(0, 0.9, 0.7); times(3, (i) => k.thud(0.55 + i * 0.13, 0.6, 105)); },
  next: (k: Kit) => { k.ding(0, 196, 0.9, 0.34); k.thud(0, 0.6, 105); k.thud(0.16, 0.45, 105); },
  cutIn: (k: Kit) => { k.slice(0, 0.5); k.ding(0.05, 1245, 0.7, 0.18); k.whoosh(0, 0.7, 900, 5200, 0.42); },
  hurt: (k: Kit) => { k.thud(0, 1, 90); k.tone({ at: 0.08, type: 'triangle', f: [320, 120], dur: 0.35, g: 0.35 }); },
  /* the parts of a clash: breath in, contact, pushing, and how it ends */
  wind: (k: Kit) => { k.suck(0, 0.42, 0.7); k.tone({ f: [70, 240], dur: 0.42, g: 0.5, a: 0.36, am: [26, 0.5] }); },
  touch: (k: Kit) => { k.thud(0, 1, 82); k.ding(0, 247, 0.7, 0.4); k.air({ type: 'lowpass', f: [3000, 200], dur: 0.3, g: 0.7, a: 0.002 }); },
  /* all gods share these: heaven opening, and the blow that follows */
  heaven: (k: Kit) => { k.choir(0, [147, 220, 294, 370], 1.5, 0.6, 2600); k.ding(0.3, 98, 1.9, 0.6); k.ding(0.31, 294, 1.5, 0.28); k.rumble(0, 1.2, 0.5); k.sparkle(0.35, 1, 16, 0.12, 1700); },
  judgement: (k: Kit) => { k.boom(0, 2, 1); k.ding(0, 73, 2, 0.7); k.ding(0.012, 220, 1.7, 0.35); k.choir(0.04, [147, 220, 294, 440], 1.4, 0.55, 3000); k.zaps(0, 0.6, 12, 0.35); },
  collide: (k: Kit) => { k.boom(0, 1.5, 1); k.thud(0, 1, 58); k.ding(0, 185, 1.3, 0.4); k.ding(0.012, 277, 1, 0.28); k.air({ type: 'highpass', f: [6000, 900], dur: 0.5, g: 0.6, a: 0.002 }); k.zaps(0.05, 0.6, 12, 0.3); },
  grind: (k: Kit) => { k.air({ f: [500, 1500], q: 1.2, dur: 0.95, g: 0.9, a: 0.1, hold: 0.8, am: [31, 0.7] }); k.tone({ type: 'sawtooth', f: [62, 118], dur: 0.95, g: 0.5, a: 0.1, hold: 0.8, am: [23, 0.6], cut: [500, 1800, 2] }); k.zaps(0.05, 0.85, 10, 0.24); },
  held: (k: Kit) => { k.ding(0, 392, 1.5, 0.45); k.ding(0.02, 588, 1.2, 0.3); k.whoosh(0, 0.6, 2600, 300, 0.7); k.thud(0, 0.8, 90); },
  broken: (k: Kit) => { k.glass(0, 22, 0.32); k.boom(0, 1.2, 0.9); times(6, (i) => k.thud(0.05 + i * 0.06, 0.5, k.r(90, 210))); },
  land: (k: Kit) => { k.thud(0, 1, 62); k.thud(0.2, 0.55, 74); k.air({ type: 'lowpass', f: [900, 150], dur: 0.45, g: 0.6, a: 0.01 }); },
  heart: (k: Kit) => { k.thud(0, 0.7, 68); k.thud(0.17, 0.5, 60); },
  tick: (k: Kit) => k.tick(0, 0.14, 2100),
  late: (k: Kit) => { k.tick(0, 0.5, 2700); k.tone({ type: 'square', f: 880, dur: 0.07, g: 0.12 }); },
  slow: (k: Kit) => [311, 294, 277, 233].forEach((f, i) => k.tone({ at: i * 0.24, type: 'sawtooth', f: [f, f * (i === 3 ? 0.8 : 0.98)], dur: i === 3 ? 0.7 : 0.22, g: 0.32, hold: 0.6, vib: [6, 40], cut: [1300, 700, 2] })),
  win: (k: Kit) => { [[0, 392], [0.14, 392], [0.28, 392], [0.42, 523], [0.76, 466], [0.94, 523], [1.12, 659]].forEach(([at, f], i) => { for (const m of [1, 1.26, 0.5]) k.tone({ at, type: 'sawtooth', f: f * m, dur: i === 6 ? 1.3 : i === 3 ? 0.32 : 0.15, g: 0.2, a: 0.01, hold: 0.7, cut: [1500, 3200, 1.5] }); }); k.boom(1.12, 1, 0.6); k.sparkle(1.2, 1, 14, 0.09); },
  key: (k: Kit) => k.tick(0, 0.13, 1300),
};

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)!) % 2147483629; return h; };

/* ---------------- making and playing ---------------- */
type Play = { len?: number; level?: number; from?: number; to?: number; solo?: string };
type Recipe = { key: string; draw: Moment; seed: number; size: number; len: number; loud: number };
const LOUD = { charge: 0.12, strike: 0.16, hit: 0.23 };

export const recipe = (moment: keyof Voice, c: Concept, len: number): Recipe => ({
  key: [moment, famous(c) ? c.base || c.name : '', c.effect, moment === 'hit' ? c.element : '', c.cost, len].join('|'),
  draw: voiceOf(c)[moment],
  seed: hash(famous(c) ? c.base || c.name : c.effect),
  size: 0.5 + c.cost * 0.07,
  len,
  loud: LOUD[moment] * (0.75 + c.cost * 0.05),
});

/** Draws a sound ahead of time on another thread and evens out its loudness, so no move whispers or screams. */
export async function render({ draw, seed, size, len, loud }: Recipe): Promise<AudioBuffer> {
  const rate = 32000;
  const ac = new OfflineAudioContext(1, Math.ceil(rate * (len + 1.9)), rate);
  draw(new Kit(ac, ac.destination, 0.005, size, seed), len);
  const buffer = await ac.startRendering();
  const d = buffer.getChannelData(0);
  const block = rate * 0.05;
  const power: number[] = [];
  let low = 0;
  let sum = 0;
  let all = 1e-7;
  let peak = 0.001;
  for (let i = 0; i < d.length; i++) {
    low += (d[i] - low) * 0.035; /* the ear, and small speakers, barely notice the deepest bass */
    const heard = d[i] - low * 0.8;
    sum += heard * heard;
    all += d[i] * d[i];
    peak = Math.max(peak, Math.abs(d[i]));
    if ((i + 1) % block === 0) { power.push(sum / block); sum = 0; }
  }
  /* loudest third of a second */
  let best = 1e-7;
  for (let i = 0; i + 6 <= power.length; i++) best = Math.max(best, (power[i] + power[i + 1] + power[i + 2] + power[i + 3] + power[i + 4] + power[i + 5]) / 6);
  const deep = Math.sqrt(all / (rate * len)); // all of it, bass included, so deep moves do not shake the desk
  const gain = Math.min(loud / Math.sqrt(best), (loud * 1.7) / deep, 1.1 / peak, 12);
  for (let i = 0; i < d.length; i++) d[i] *= gain;
  return buffer;
}

/** Turns the film's cues into sound. Silent until the first click or key, as browsers require. */
export class Sound {
  private ac: AudioContext | null = null;
  private main: GainNode | null = null;
  private room: ConvolverNode | null = null;
  private made = new Map<string, Promise<AudioBuffer>>();
  private solo = new Map<string, { gain: GainNode | null }>();
  private off = false;

  get muted() { return this.off; }
  set muted(value: boolean) {
    this.off = value;
    if (this.ac && this.main) this.main.gain.setTargetAtTime(value ? 0 : 0.9, this.ac.currentTime, 0.02);
  }

  private held = false;
  /** Stops in the middle of a sound and goes on from there. */
  set paused(value: boolean) {
    if (value === this.held) return;
    this.held = value;
    if (this.ac) void (value ? this.ac.suspend() : this.ac.resume()).catch(() => {});
  }

  /** Call from a click or key press. */
  wake() {
    if (!this.ac) {
      this.ac = new AudioContext({ latencyHint: 'interactive' });
      const { input, room } = speakers(this.ac);
      this.main = input;
      this.room = room;
      this.muted = this.off;
      for (const name of Object.keys(SCENE) as (keyof typeof SCENE)[]) void this.make(sceneRecipe(name));
      for (const kind of Object.keys(REACT) as Reaction[]) void this.make(reactRecipe(kind));
    }
    if (this.ac.state === 'suspended' && !this.held) void this.ac.resume();
  }
  close() {
    void this.ac?.close();
    this.ac = this.main = this.room = null;
  }

  /** Get a move's flight and landing ready while its power still gathers. */
  prepare(c: Concept) {
    if (!this.ac || this.off) return;
    void this.make(recipe('strike', c, 1.15));
    void this.make(recipe('hit', c, 1.4));
  }
  move(moment: keyof Voice, c: Concept, play: Play = {}) { void this.emit(recipe(moment, c, play.len ?? 1), play); }
  react(kind: Reaction, play: Play = {}) { void this.emit(reactRecipe(kind), play); }
  scene(name: keyof typeof SCENE, level = 1) { void this.emit(sceneRecipe(name), { level }); }

  private make(r: Recipe) {
    let sound = this.made.get(r.key);
    if (!sound) {
      if (this.made.size > 90) for (const key of [...this.made.keys()].filter((k) => !k.startsWith('scene')).slice(0, 40)) this.made.delete(key);
      this.made.set(r.key, (sound = render(r)));
    }
    return sound;
  }

  private async emit(r: Recipe, { len = r.len, level = 1, from = 0, to = from, solo }: Play) {
    const { ac, main, room } = this;
    if (!ac || !main || !room || this.off || this.held) return;
    const asked = performance.now();
    const slot: { gain: GainNode | null } = { gain: null };
    if (solo) {
      this.solo.get(solo)?.gain?.gain.setTargetAtTime(0, ac.currentTime, 0.04);
      this.solo.set(solo, slot);
    }
    const buffer = await this.make(r);
    if (ac.state === 'suspended' && !this.held) await ac.resume().catch(() => {}); /* the very first click */
    const late = (performance.now() - asked) / 1000;
    if (this.ac !== ac || this.off || ac.state !== 'running' || late > 0.6 || (solo && this.solo.get(solo) !== slot)) return;
    const t = ac.currentTime;
    const source = ac.createBufferSource();
    const bus = (slot.gain = ac.createGain());
    const pan = ac.createStereoPanner();
    source.buffer = buffer;
    bus.gain.value = level;
    pan.pan.setValueAtTime(from, t);
    pan.pan.linearRampToValueAtTime(to, t + len);
    source.connect(bus).connect(pan).connect(main);
    pan.connect(room);
    source.onended = () => pan.disconnect();
    source.start(t, late > 0.05 ? late : 0); /* stay in step with the picture */
  }
}
const QUIET: Partial<Record<keyof typeof SCENE, number>> = { tick: 0.02, key: 0.018, late: 0.055, heart: 0.09, next: 0.12, enter: 0.12, cutIn: 0.12, wind: 0.1, touch: 0.15, collide: 0.21, heaven: 0.2, judgement: 0.23, grind: 0.1, held: 0.13, broken: 0.14, land: 0.13 };
const sceneRecipe = (name: keyof typeof SCENE): Recipe => ({ key: 'scene ' + name, draw: SCENE[name], seed: 5, size: 1, len: name === 'win' ? 1.5 : 1, loud: QUIET[name] ?? 0.18 });
const reactRecipe = (kind: Reaction): Recipe => ({ key: 'scene ' + kind, draw: REACT[kind], seed: 5, size: 1, len: 1, loud: 0.13 });

/** Master volume, a small room, and a limiter so stacked sounds never crack. */
export function speakers(ac: BaseAudioContext) {
  const input = ac.createGain();
  input.gain.value = 0.9;
  const limit = ac.createDynamicsCompressor();
  limit.threshold.value = -9;
  limit.ratio.value = 14;
  limit.attack.value = 0.003;
  limit.release.value = 0.16;
  const room = ac.createConvolver();
  const size = Math.floor(ac.sampleRate * 1.3);
  const echo = ac.createBuffer(2, size, ac.sampleRate);
  for (const side of [0, 1]) {
    const d = echo.getChannelData(side);
    for (let i = 0; i < size; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 3.2;
  }
  room.buffer = echo;
  const wet = ac.createGain();
  wet.gain.value = 0.2;
  room.connect(wet).connect(input);
  input.connect(limit).connect(ac.destination);
  return { input, room };
}
