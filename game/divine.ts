import { alpha, at, type Ctx, cos, ease, easeOut, frac, glow, line, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit } from './draw.ts';
import { add, rock } from './flight.ts';

/* How a god is shown: heaven opens, light stands behind them, and their blow is a pillar from the sky. */

const GOLD: Palette = ['#8a4a00', '#ffb020', '#ffe08a', '#ffffff'];

/** A great wheel of light behind the figure at x, under an open sky. `k` is how strong, 0 to 1. */
export function drawGlory(g: Ctx, x: number, k: number, size: number, pal: Palette, t: number) {
  if (k <= 0.01) return;
  const y = -185 * size, grow = easeOut(k);
  add(g, () => {
    for (const [w, a] of [[250, 0.1], [165, 0.14], [85, 0.2]]) poly(g, alpha(GOLD[2], a * k), x - w * 0.35 * size, -1500, x + w * 0.35 * size, -1500, x + w * size, 0, x - w * size, 0);
    glow(g, GOLD[1], x, y, 430 * size * grow, 0.55 * k); glow(g, pal[1], x, y, 290 * size * grow, 0.5 * k);
    at(g, x, y, t * 0.22, size * grow, size * grow, () => {
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, long = i % 2 ? 330 : 430 + sin(t * 3 + i) * 22, w = i % 2 ? 0.03 : 0.05; poly(g, alpha(i % 2 ? pal[2] : GOLD[2], 0.42 * k), cos(a - w) * 178, sin(a - w) * 178, cos(a) * long, sin(a) * long, cos(a + w) * 178, sin(a + w) * 178); }
      ring(g, alpha(GOLD[1], 0.9 * k), 9, 0, 0, 168); ring(g, alpha('#ffffff', 0.8 * k), 3, 0, 0, 168);
    });
    at(g, x, y, -t * 0.4, size * grow, size * grow, () => {
      ring(g, alpha(pal[2], 0.6 * k), 3, 0, 0, 214);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; oval(g, alpha(i % 2 ? GOLD[2] : pal[2], 0.9 * k), cos(a) * 191, sin(a) * 191, i % 2 ? 5 : 9); }
    });
    for (let i = 0; i < 40; i++) { const q = frac(rnd(i, 1) + t * (0.14 + rnd(i, 2) * 0.2)), s = 3 + rnd(i, 3) * 6; oval(g, alpha(GOLD[2], sin(q * PI) * 0.9 * k), x + (rnd(i, 4) - 0.5) * 480 * size + sin(t * 2 + i) * 14, -q * 620 * size, s, s); }
    for (const r of [1, 0.66]) ring(g, alpha(GOLD[1], 0.7 * k), 5, x, 0, 245 * r * size * grow, 32 * r * size * grow);
  });
}

/** The first moment: a line of light falls from the sky, opens, and lifts the dust. `p` runs from 0 to 1. */
export function drawDescent(g: Ctx, x: number, p: number, pal: Palette, t: number) {
  if (p <= 0 || p >= 1) return;
  const fall = ease(p / 0.28), open = easeOut((p - 0.24) / 0.4), off = 1 - ease((p - 0.72) / 0.28), top = -1500, foot = top + fall * 1500;
  add(g, () => {
    for (const [c, w] of [[GOLD[1], 150], [pal[2], 92], ['#ffffff', 44]] as const) { const h = 7 + w * open; poly(g, alpha(c, 0.55 * off), x - h * 0.7, top, x + h * 0.7, top, x + h, foot, x - h, foot); }
    glow(g, '#ffffff', x, foot, 130 + 170 * open, off);
    if (fall >= 1) for (let k = 0; k < 3; k++) { const q = unit(open * 1.5 - k * 0.25), r = easeOut(q) * 620; ring(g, alpha(k % 2 ? '#ffffff' : GOLD[2], (1 - q) * 0.9), 16 * (1 - q) + 2, x, 0, r, r * 0.13); }
  });
  if (open > 0) for (let i = 0; i < 22; i++) { const q = unit(open * 1.2 - rnd(i, 1) * 0.3); rock(g, x + (rnd(i, 2) - 0.5) * 520, -easeOut(q) * (60 + rnd(i, 3) * 240) * off, (5 + rnd(i, 4) * 12) * off, t * 2 + i); }
}

/** The blow of a god: a pillar comes down on x while wheels of light run outward. `blow` is seconds after contact. */
export function drawJudgement(g: Ctx, x: number, y: number, blow: number, size: number, pal: Palette, t: number) {
  const p = unit(blow / 1.25); if (p <= 0 || p >= 1) return;
  const wide = (1 - ease((p - 0.25) / 0.75)) * (0.6 + easeOut(p * 5) * 0.4) * size, out = easeOut(p);
  add(g, () => {
    for (const [c, w, a] of [[GOLD[1], 190, 0.5], [pal[1], 140, 0.5], [GOLD[2], 92, 0.7], ['#ffffff', 30, 0.8]] as const) { const h = w * wide * (1 + sin(t * 47 + w) * 0.05); poly(g, alpha(c, a), x - h * 0.8, -1600, x + h * 0.8, -1600, x + h, 8, x - h, 8); }
    for (let k = 0; k < 4; k++) { const q = unit(p * 1.5 - k * 0.13); if (q > 0 && q < 1) { const r = easeOut(q) * 760 * size; ring(g, alpha(k % 2 ? '#ffffff' : GOLD[2], 1 - q), 20 * (1 - q) + 2, x, 0, r, r * 0.14); } }
    at(g, x, y, t * 0.5, size, size, () => { for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, r = 130 + out * (i % 2 ? 420 : 620); line(g, alpha(i % 2 ? pal[2] : GOLD[2], (1 - p) * 0.85), 9 * (1 - p) + 1, cos(a) * r * 0.55, sin(a) * r * 0.55, cos(a) * r, sin(a) * r); } ring(g, alpha(GOLD[1], 1 - p), 14 * (1 - p) + 2, 0, 0, 120 + out * 330); });
  });
}
