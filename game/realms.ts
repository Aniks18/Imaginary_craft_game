import type { Concept } from '../lib/types.ts';
import { ATTACKS } from './attacks.ts';
import { alpha, at, type Ctx, cos, ease, easeOut, frac, glow, hypot, line, max, mix, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit } from './draw.ts';
import { add, burst, type Draw, type Env, rock } from './flight.ts';
import { realm } from './moves.ts';
import { skinOf } from './skins.ts';

/* Ideas so large that they replace the world behind the fighters, whether they attack or defend. */

const FIRE: Palette = ['#a81414', '#ff4a1c', '#ffb02e', '#fff2b0'];
type Planet = [x: number, y: number, r: number, dark: string, light: string, ringed: boolean];
const PLANETS: Planet[] = [
  [-600, -520, 92, '#8a3c1c', '#ffb070', true], [-270, -650, 50, '#1c5a8a', '#80e0ff', false], [250, -590, 116, '#5a2a8a', '#e0a0ff', true],
  [590, -400, 66, '#1c7a5a', '#a0ffc8', false], [-700, -230, 40, '#8a7a1c', '#fff0a0', false], [740, -650, 54, '#8a1c4a', '#ffa0c0', false],
];

/** Stars, a turning galaxy and planets. With `ruin` it all burns under the gaze and is swept away by the blow. */
const heavens = (ruin: boolean): Draw => (g, e) => {
  const fire = ruin ? unit((e.fire ?? 0) * 1.4) : 0, blow = ruin ? (e.blow ?? 0) : 0, span = max(0.42, e.span ?? 1);
  const reach = blow > 0 ? easeOut(blow / 1.5) * 2100 : 0, ended = (x: number, y: number) => hypot(x - e.tx, y - e.ty) < reach;
  const night = unit((blow - 0.45) / 0.9); // nothing is left to burn
  realm(g, e, [mix(mix('#03020c', '#2a0206', fire), '#010004', night), mix(mix('#24145a', '#a02408', fire), '#1c0508', night)], () => {
    for (let i = 0; i < 150; i++) {
      const [x, y] = [(rnd(i, 1) - 0.5) * 2300, 60 - rnd(i, 2) * 1300], s = 2 + rnd(i, 3) * 4;
      if (!ended(x, y)) oval(g, alpha(i % 5 ? '#ffffff' : '#ffd0a0', 0.45 + 0.5 * sin(e.t * 3 + i) ** 2), x, y, s);
    }
    const gone = unit((blow - 0.2) / 0.6);
    if (gone < 1) add(g, () => at(g, 0, -400, -0.25, span, span, () => {
      glow(g, mix('#b080ff', '#ff6a20', fire), 0, 0, 260, 0.9 * (1 - gone));
      for (let i = 0; i < 130; i++) { const q = i / 130, a = q * 7 + (i % 2) * PI + e.t * 0.35 + rnd(i, 4) * 0.4, d = (30 + q * 400) * (1 + gone * 2.4); oval(g, alpha(['#ffffff', '#c0a0ff', '#80c8ff', '#ff90d0'][i % 4], (1 - q * 0.6) * (1 - gone)), cos(a) * d, sin(a) * d * 0.42, 4 + (1 - q) * 8); }
    }));
    PLANETS.forEach(([px, y, r, dark, light, ringed], i) => {
      const x = px * span, size = r * max(0.6, span), late = blow > 0 ? blow - 1.5 * (1 - (1 - Math.min(1, hypot(x - e.tx, y - e.ty) / 2100)) ** (1 / 3)) : -1;
      if (late <= 0) {
        if (fire) add(g, () => glow(g, '#ff5a1c', x, y, size * 2.6, fire * 0.8));
        const shiver = fire * 5;
        at(g, x + (rnd(i, e.t * 40) - 0.5) * shiver, y, -0.3, size, size, () => {
          if (ringed) ring(g, alpha(light, 0.7), 0.16, 0, 0, 1.75, 0.42, PI, TAU);
          oval(g, dark, 0, 0, 1); oval(g, mix(dark, light, 0.6), -0.14, -0.12, 0.82); oval(g, light, -0.36, -0.36, 0.34, 0.24);
          line(g, alpha(dark, 0.5), 0.12, -0.8, 0.1, 0.75, 0.2);
          if (ringed) ring(g, light, 0.16, 0, 0, 1.75, 0.42, 0, PI);
          if (fire > 0.1) for (let k = 0; k < 6; k++) { const a = k * 1.05 + i, m = 0.25 + 0.7 * fire; line(g, '#ff7a1c', 0.13, 0, 0, cos(a) * m * 0.5, sin(a + 0.35) * m * 0.5, cos(a - 0.2) * m, sin(a) * m); line(g, '#fff2b0', 0.05, 0, 0, cos(a) * m * 0.5, sin(a + 0.35) * m * 0.5, cos(a - 0.2) * m, sin(a) * m); }
        });
      } else if (late < 1.4) {
        burst(g, FIRE, x, y, size * 3, late / 1.1, i);
        const out = easeOut(late / 1.4) * size * 5;
        for (let k = 0; k < 13; k++) { const a = rnd(k, i) * TAU, d = out * (0.4 + rnd(k, i + 9) * 0.6); rock(g, x + cos(a) * d, y + sin(a) * d + late * late * 40, size * (0.12 + rnd(k, 3) * 0.24) * (1 - late / 1.5), late * 5 + k, dark, light); }
      }
    });
    if (fire && blow < 1) flameWheel(g, e.x, e.y, 250 * max(0.6, span), fire * (1 - blow), e.t);
    if (blow > 0) {
      const fade = 1 - unit((blow - 1) / 0.9);
      add(g, () => {
        glow(g, '#ff3a10', e.tx, e.ty, 300 + reach * 0.6, 0.75 * fade); glow(g, '#fff2b0', e.tx, e.ty, 520 * fade, fade);
        for (const [k, c, w] of [[1, '#ffffff', 34], [0.93, '#ffb02e', 60], [0.8, '#ff4a1c', 44], [0.6, '#a81414', 26]] as const) ring(g, alpha(c, 0.85 * fade), w * (0.3 + fade), e.tx, e.ty, reach * k);
        /* space itself cracks */
        for (let i = 0; i < 11; i++) { const pts: number[] = [], turn = (i / 11) * TAU + 0.2; for (let k = 0; k < 9; k++) { const a = turn + (rnd(i, k) - 0.5) * 0.34, d = (k / 8) * reach * 0.85; pts.push(e.tx + cos(a) * d, e.ty + sin(a) * d); } line(g, alpha('#ff5a1c', 0.8 * fade), 15, ...pts); line(g, alpha('#ffffff', fade), 4, ...pts); }
      });
      /* only ash is left; then the first new stars, because an end is also a beginning */
      for (let i = 0; i < 110; i++) { const q = frac(rnd(i, 5) + blow * (0.14 + rnd(i, 6) * 0.2)), [x, y] = [(rnd(i, 7) - 0.5) * 2100 + sin(blow * 2 + i) * 30, 40 - q * 1100]; if (ended(x, y)) oval(g, alpha(i % 3 ? '#ff7a2c' : '#d8c0b0', 0.85 * sin(q * PI)), x, y, 3 + rnd(i, 8) * 6); }
      const born = unit((blow - 1.6) / 0.8);
      if (born) add(g, () => { for (let i = 0; i < 40; i++) { const k = unit(born * 2 - rnd(i, 3)); if (k) glow(g, '#ffe8a0', (rnd(i, 1) - 0.5) * 1700, -100 - rnd(i, 2) * 800, 26 * k, k); } });
    }
  });
};

/** The ring of fire in which the cosmic dance ends one age and begins the next. */
function flameWheel(g: Ctx, x: number, y: number, r: number, k: number, t: number) {
  if (k <= 0.02) return;
  add(g, () => {
    glow(g, '#ff5a1c', x, y, r * 1.7, 0.5 * k); ring(g, alpha('#ff7a1c', 0.9 * k), 13, x, y, r); ring(g, alpha('#fff2b0', k), 4, x, y, r);
    for (let i = 0; i < 30; i++) at(g, x + cos((i / 30) * TAU + t * 0.5) * r, y + sin((i / 30) * TAU + t * 0.5) * r, (i / 30) * TAU + t * 0.5 + PI / 2, 1, 1, () => { const h = (54 + sin(t * 11 + i * 2) * 16) * k; poly(g, alpha('#ff4a1c', 0.8), -15, 0, -9, -h * 0.5, 5, -h, 10, -h * 0.4, 15, 0); poly(g, '#ffd060', -7, 0, 2, -h * 0.6, 8, 0); });
  });
}

/** Endless space where everything arrives at once and nothing ever gets there. */
const endless: Draw = (g, e) => realm(g, e, ['#010008', '#16246a'], () => {
  const [x, y, r] = [0, -430, 128];
  add(g, () => {
    for (let i = 0; i < 130; i++) { const q = frac(rnd(i, 1) + e.t * (0.05 + rnd(i, 2) * 0.09)), a = rnd(i, 3) * TAU, d = r * 1.3 + q * q * 1500, l = 1.03 + q * 0.09; line(g, alpha(['#ffffff', '#80c0ff', '#c0a0ff'][i % 3], sin(q * PI) * 0.85), 2 + q * 5, x + cos(a) * d, y + sin(a) * d * 0.8, x + cos(a) * d * l, y + sin(a) * d * 0.8 * l); }
    glow(g, '#3a7aff', x, y, r * 4, 0.55); glow(g, '#ffffff', x, y, r * 1.7, 0.7);
    for (let k = 0; k < 3; k++) ring(g, alpha(k ? '#80c8ff' : '#ffffff', 0.7 - k * 0.2), 16 - k * 5, x, y, r * (1.9 + k * 0.6), r * (0.32 + k * 0.12));
  });
  oval(g, '#000004', x, y, r); add(g, () => { ring(g, '#ffffff', 7, x, y, r * 1.02); ring(g, alpha('#ffffff', 0.9), 13, x, y, r * 1.9, r * 0.32, 0, PI); });
});

const redMoon: Draw = (g, e) => realm(g, e, ['#0c0004', '#c0141c'], () => {
  const [x, y] = [150, -470];
  add(g, () => glow(g, '#ff2030', x, y, 480, 0.8));
  oval(g, '#14020a', x, y, 176); oval(g, '#d81c28', x, y, 166); for (const r of [52, 104]) ring(g, '#5a0610', 7, x, y, r);
  for (let ringNo = 1; ringNo < 3; ringNo++) for (let k = 0; k < 3; k++) { const a = e.t * 0.6 * (ringNo % 2 ? 1 : -1) + (k / 3) * TAU + ringNo; oval(g, '#14020a', x + cos(a) * 52 * ringNo, y + sin(a) * 52 * ringNo, 15); }
  oval(g, '#14020a', x, y, 17);
  for (let i = 0; i < 16; i++) { const cx = ((rnd(i, 1) * 2600 + e.t * (16 + rnd(i, 2) * 26)) % 2600) - 1300, cy = -170 - rnd(i, 3) * 660, w = 130 + rnd(i, 4) * 200; oval(g, alpha('#1c0208', 0.8), cx, cy, w, 15); oval(g, alpha('#1c0208', 0.8), cx + w * 0.3, cy - 13, w * 0.5, 13); }
  for (let i = 0; i < 14; i++) { const a = e.t * 0.5 + i * 1.7, [cx, cy, f] = [cos(a) * (270 + i * 34), -430 + sin(a * 1.3) * 210, sin(e.t * 9 + i) * 13]; poly(g, '#14020a', cx - 30, cy - 10 - f, cx - 8, cy - 4, cx, cy + 6, cx + 8, cy - 4, cx + 30, cy - 10 - f, cx, cy + 13); }
  oval(g, '#2a0208', 0, 80, 1700, 120);
});

const frozenTime: Draw = (g, e) => realm(g, e, ['#0a0a20', '#8a86a8'], () => {
  const r = 340;
  at(g, 0, -380, 0, r, r, () => {
    oval(g, alpha('#e8e0ff', 0.13), 0, 0, 1); ring(g, '#e8b840', 0.05, 0, 0, 1); ring(g, '#fff4c0', 0.015, 0, 0, 0.9);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, '#e8b840', i % 3 ? 0.03 : 0.07, cos(a) * 0.74, sin(a) * 0.74, cos(a) * 0.88, sin(a) * 0.88); }
    const twitch = Math.floor(e.t * 3) % 2 ? 0.02 : 0; // the hand tries to move and cannot
    line(g, '#fff4c0', 0.055, 0, 0, cos(-2.1) * 0.45, sin(-2.1) * 0.45); line(g, '#fff4c0', 0.035, 0, 0, cos(-PI / 2 + twitch) * 0.72, sin(-PI / 2 + twitch) * 0.72); oval(g, '#e8b840', 0, 0, 0.06);
  });
  for (let i = 0; i < 46; i++) { const [x, y] = [(rnd(i, 1) - 0.5) * 2100, 10 - rnd(i, 2) * 800]; if (i % 3) rock(g, x, y, 6 + rnd(i, 3) * 19, i, '#3a3850', '#a8a4c8'); else line(g, alpha('#ffffff', 0.6), 3, x, y, x, y - 42); }
  oval(g, '#4a4668', 0, 80, 1700, 120);
});

const WORLDS: [RegExp, Draw][] = [[/Third Eye/, heavens(true)], [/Galaxy|universe|Outer space/i, heavens(false)], [/Tsukuyomi/, redMoon], [/The World/, frozenTime], [/Limitless/, endless]];
const baseOf = (c: Concept) => c.base || c.name;
/** The world an idea brings with it, if it is that large. A domain in attack is drawn by the attack itself. */
export const worldOf = (c: Concept, defends: boolean): Draw | undefined => WORLDS.find(([test]) => test.test(baseOf(c)))?.[1] ?? (defends && c.effect === 'domain' ? (skinOf(baseOf(c)) ?? ATTACKS.domain) : undefined);
export const endsWorlds = (c: Concept) => /Third Eye/.test(baseOf(c));

/** The line where two worlds press against each other. */
export function drawSeam(g: Ctx, x: number, t: number, a: Palette, b: Palette) {
  const edge = (w: number) => { const pts: number[] = []; for (let i = 0; i <= 26; i++) pts.push(x + (i % 2 ? w : -w) + sin(t * 9 + i) * 9, 130 - i * 62); return pts; };
  add(g, () => { line(g, alpha(a[1], 0.7), 46, ...edge(14)); line(g, alpha(b[2], 0.8), 24, ...edge(18)); line(g, '#ffffff', 8, ...edge(22)); });
}
export const seamEdge = (x: number, t: number) => Array.from({ length: 27 }, (_, i) => [x + (i % 2 ? 16 : -16) + sin(t * 9 + i) * 9, 130 - i * 62] as const);

/** A world that could not hold bursts like glass. `s` is seconds since the blow. */
export function drawShatter(g: Ctx, x: number, y: number, s: number, pal: Palette) {
  const p = s / 1.1;
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 44; i++) { const a = rnd(i, 1) * TAU, d = 90 + easeOut(p) * (240 + rnd(i, 2) * 820), k = (16 + rnd(i, 3) * 46) * (1 - p); at(g, x + cos(a) * d, y + sin(a) * d * 0.7 + p * p * 330, i + s * (3 + rnd(i, 4) * 5), k, k, () => { poly(g, alpha(pal[i % 2], 0.85), -0.8, -0.5, 0.9, -0.3, 0.1, 1); poly(g, alpha('#ffffff', 0.7), -0.8, -0.5, 0.9, -0.3, 0, 0); }); }
}
export const settle = (blow: number, broken: boolean, cosmic: boolean) => 1 - ease(broken ? blow / 0.35 : (blow - (cosmic ? 2.5 : 1.5)) / 0.7);
