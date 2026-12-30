import { alpha, at, type Ctx, cos, ease, easeOut, frac, glow, lerp, min, mix, oval, type Palette, PI, poly, rnd, sin, TAU } from './draw.ts';
import type { Look } from './fighters.ts';

/** Everything an attack needs to draw itself at one moment. */
export type Env = {
  t: number;
  grow: number; // 0..1 taking shape beside the attacker
  strike: number; // 0..1 travelling to the target
  hit: number; // 0..1 after it lands
  x: number; y: number; // where it forms
  tx: number; ty: number; // where it lands
  hx: number; hy: number; // the caster's hand
  dir: number; // 1 flies right, -1 flies left
  size: number; // 1 is an average spell
  cost: number;
  pal: Palette;
  name: string;
  look?: Look; // the caster, for clones
  roof?: number; // how tall a giant may be and still fit in the picture
  /* for worlds behind the fighters */
  behind?: boolean; // belongs to the defender
  span?: number; // visible width, 1 on a wide screen
  fire?: number; // how far the attack itself has come
  blow?: number; // seconds since it landed
};
export type Draw = (g: Ctx, e: Env) => void;

export const add = (g: Ctx, draw: () => void) => {
  g.globalCompositeOperation = 'lighter';
  draw();
  g.globalCompositeOperation = 'source-over';
};
/** Position of the spell's body: hovers, then flies on a slight arc. */
export const body = (e: Env, share = 1) => {
  const p = ease(e.strike) * share;
  return [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p) - sin(p * PI) * 40 + sin(e.t * 2) * 6 * (1 - p)] as const;
};
/** Calls draw for particles that flow from the source to the target. */
export const flow = (e: Env, n: number, speed: number, draw: (x: number, y: number, p: number, i: number) => void, wide = 26) => {
  if (e.strike <= 0) return;
  const reach = min(1, e.strike * 1.15);
  for (let i = 0; i < n; i++) {
    const p = frac(rnd(i, 1) + e.t * speed * (0.7 + rnd(i, 2) * 0.6)) * reach;
    draw(lerp(e.x, e.tx, p), lerp(e.y, e.ty, p) + sin(p * 9 - e.t * 9 + i) * wide * sin(p * PI) * rnd(i, 3), p, i);
  }
};
export const flames = (g: Ctx, e: Env, x: number, y: number, r: number, n: number, seed = 0) => {
  for (let i = 0; i < n; i++) {
    const p = frac(rnd(i, seed) + e.t * (0.9 + rnd(i, seed + 1)));
    const a = (rnd(i, seed + 2) - 0.5) * 2;
    oval(g, alpha(e.pal[p < 0.25 ? 3 : p < 0.5 ? 2 : p < 0.8 ? 1 : 0], 0.85 * (1 - p)), x + a * r * (1 - p * 0.7) + sin(e.t * 8 + i) * r * 0.12, y + r * 0.4 - p * r * 2, r * 0.42 * (1 - p * 0.7), r * 0.52 * (1 - p * 0.6));
  }
};

/** A cartoon explosion: a jagged star in four colours. */
export const burst = (g: Ctx, pal: Palette, x: number, y: number, r: number, p: number, seed = 0) => {
  if (p <= 0 || p >= 1) return;
  const big = r * easeOut(p * 1.6), a = 1 - p * p;
  add(g, () => glow(g, pal[1], x, y, big * 1.9, 0.8 * a));
  for (let k = 0; k < 4; k++) {
    const pts: number[] = [], s = big * (1 - k * 0.22);
    for (let i = 0; i < 26; i++) { const t = (i / 26) * TAU, d = s * (i % 2 ? 0.62 : 1 + rnd(i, seed + k) * 0.35); pts.push(x + cos(t) * d, y + sin(t) * d); }
    poly(g, alpha([pal[0], pal[1], pal[2], '#ffffff'][k], a), ...pts);
  }
};
/** Everything left behind by something falling or flying. */
export const trail = (g: Ctx, e: Env, x: number, y: number, r: number, long: number, turn: number, n = 50) => add(g, () => {
  for (let i = 0; i < n; i++) { const q = frac(rnd(i, 2) + e.t * 1.5), d = q * long, s = (rnd(i, 3) - 0.5) * r * 1.6 * (1 - q * 0.6); oval(g, alpha(e.pal[q < 0.25 ? 3 : q < 0.55 ? 2 : 1], 0.75 * (1 - q)), x + cos(turn) * d - sin(turn) * s, y + sin(turn) * d + cos(turn) * s, r * 0.42 * (1 - q * 0.7)); }
});
export const rock = (g: Ctx, x: number, y: number, s: number, turn: number, dark = '#4a3a40', light = '#9a8078') => at(g, x, y, turn, s, s, () => { poly(g, dark, -1, -0.1, -0.7, -0.75, 0, -1, 0.75, -0.7, 1, 0.1, 0.6, 0.8, -0.1, 1, -0.8, 0.6); poly(g, light, -0.7, -0.75, 0, -1, 0.75, -0.7, 0.4, -0.1, -0.4, -0.05); poly(g, mix(dark, light, 0.4), -1, -0.1, -0.7, -0.75, -0.4, -0.05, -0.8, 0.6); });
