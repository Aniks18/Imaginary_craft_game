import type { Concept, Effect, Verdict } from '../lib/types.ts';
import { meansOf } from '../lib/sense.ts';
import { alpha, at, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, lerp, line, max, min, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';
import { add, rock } from './flight.ts';

/**
 * How a clash is told, in story seconds:
 * the guard goes up, the attacker winds up, the attack flies, both grind against each other, and one of them gives way.
 */
export type Plan = { meet: boolean; ready: number; go: number; touch: number; burst: number; end: number; result: 'open' | 'broken' | 'dented' | 'held'; thrown: boolean; slow: [at: number, real: number, speed: number][] };

const FLIES = new Set<Effect>(['beam', 'energy', 'spiral', 'spirit', 'nova', 'flame', 'wave', 'whirl', 'ice', 'meteor', 'bolt', 'blades', 'dragon', 'bird', 'jaws', 'slash', 'rush', 'twister', 'swarm', 'rings']);
/** Ways to defend that are attacks themselves: these fly out and meet the other one halfway. */
const FORCES = new Set(['push', 'parry', 'fire', 'water', 'ice', 'wind', 'bolt', 'beast', 'swarm', 'sound']);
export const collides = (attack: Concept, defense: Concept) => FLIES.has(attack.effect) && FLIES.has(defense.effect) && FORCES.has(meansOf(defense)[0]);

export function planOf(v: Verdict, attack: Concept, defense: Concept | null, bold: boolean): Plan {
  const means = defense && meansOf(defense)[0];
  const result = !defense ? 'open' : v.blocked < 35 ? 'broken' : v.blocked < 65 ? 'dented' : 'held';
  /* there is nothing to push against in smoke, words or somebody who steps aside; a mirror answers at once */
  const meet = !!defense && collides(attack, defense);
  const hold = !defense ? 0 : meet ? 1.15 : ['dodge', 'haze', 'words', 'mind', 'healing'].includes(means!) ? 0.14 : v.reaction === 'reflect' ? 0.4 : result === 'broken' ? 0.6 : 0.95;
  const ready = defense ? 1.1 : 0, go = ready + 0.42, touch = go + 0.78, burst = touch + hold;
  const thrown = (result === 'open' || result === 'broken') && v.damage >= 18;
  return {
    meet, ready, go, touch, burst, result, thrown, end: burst + (/Third Eye/.test(attack.base || attack.name) ? 3.4 : thrown ? 2.7 : 2.4), // the end of a universe takes a moment longer
    /* the last step before contact, a breath at contact, and the moment something breaks */
    slow: [[touch - 0.09, 0.3, 0.3], ...(hold ? [[touch + 0.01, 0.07, 0.04] as [number, number, number]] : []), [burst + 0.02, bold ? 0.17 : 0.1, 0.02], [burst + 0.03, 0.4, 0.3]],
  };
}

/** Story time for a real time: runs evenly except where the plan holds it back. */
export function storyTime(real: number, slow: Plan['slow']): number {
  let [r, s] = [0, 0];
  for (const [from, length, speed] of slow) {
    const before = max(0, from - s);
    if (real - r <= before) return s + real - r;
    r += before; s += before;
    if (real - r <= length) return s + (real - r) * speed;
    r += length; s += length * speed;
  }
  return s + real - r;
}

/** Power pulled into the caster before letting go, `p` from 0 to 1. */
export function drawWindUp(g: Ctx, x: number, y: number, p: number, pal: Palette, t: number) {
  if (p <= 0 || p >= 1) return;
  add(g, () => {
    glow(g, pal[1], x, y, 60 + 190 * p, 0.8 * p);
    for (let i = 0; i < 34; i++) { const a = rnd(i, 1) * TAU, q = 1 - frac(rnd(i, 2) + p * 1.8), d = 30 + q * 330, l = 30 + 70 * (1 - q); line(g, alpha(pal[1 + (i % 3)], (1 - q) * 0.9), 5, x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d + l), y + sin(a) * (d + l)); }
    ring(g, alpha('#ffffff', p), 7, x, y, 210 * (1 - p) + 14);
  });
  for (let i = 0; i < 12; i++) { const q = frac(rnd(i, 3) + t * 1.6); rock(g, x + (rnd(i, 4) - 0.5) * 260, -q * 120 * p, 5 + rnd(i, 5) * 8, t * 3 + i); }
}

/** The kick when an attack leaves: a ring at the hand and dust behind the feet. */
export function drawRelease(g: Ctx, x: number, y: number, dir: number, p: number, pal: Palette) {
  if (p <= 0 || p >= 1) return;
  const out = easeOut(p);
  add(g, () => { for (const k of [1, 0.6]) ring(g, alpha(k === 1 ? pal[2] : '#ffffff', 1 - p), 16 * (1 - p) + 2, x, y, 45 * k * (1 + out), 190 * out * k); });
  dust(g, x - dir * 90, -dir, p, 0.8);
}
function dust(g: Ctx, x: number, dir: number, p: number, size: number, both = false) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 24; i++) { const d = (both ? (i % 2 ? 1 : -1) : dir) * easeOut(p) * (40 + rnd(i, 1) * 280) * size, r = (12 + rnd(i, 2) * 30) * size * (0.5 + p); oval(g, alpha(i % 3 ? '#cfc4dc' : '#8d82a8', 0.55 * (1 - p)), x + d, -r * 0.4 - rnd(i, 3) * 60 * p * size, r, r * 0.8); }
}

/**
 * Attack and guard pressing against each other at x,y. `p` runs from 0 to 1;
 * `lose` is how far the attacker is ahead, from 0 to 1.
 */
export function drawStruggle(g: Ctx, x: number, y: number, dir: number, p: number, lose: number, power: number, a: Palette, d: Palette, t: number) {
  const beat = floor(t * 22), force = power * (0.6 + 0.6 * p), pulse = 1 + sin(t * 46) * 0.12;
  add(g, () => {
    glow(g, a[1], x - dir * 50, y, 210 * force, 0.35); glow(g, d[1], x + dir * 50, y, 190 * force, 0.3);
    /* the attack splits and streams past above and below */
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, w = 90 + rnd(i, 1) * 190, q = frac(t * 2.6 + rnd(i, 2)); g.setLineDash([90, 260]); g.lineDashOffset = -q * 350; curve(g, alpha(a[1 + (i % 3)], 0.75), 4 + rnd(i, 3) * 7 * force, x - dir * 150, y + s * 16, x + dir * 10, y + s * w * 1.15, x + dir * 420, y + s * w * 0.75 - 30); }
    g.setLineDash([]);
    /* a flat front that bulges toward whoever is losing */
    const lean = dir * (lose - 0.5) * 90 * p;
    for (const [c, w] of [[a[1], 22], [d[2], 12], ['#ffffff', 6]] as const) { g.lineCap = 'round'; curve(g, alpha(c, 0.9), w * force * pulse, x - lean * 0.5, y - 165 * force, x + lean * 1.6, y, x - lean * 0.5, y + 118 * force); }
    glow(g, '#ffffff', x + lean * 0.5, y, 64 * force * pulse, 0.9);
    for (let i = 0; i < 6; i++) { const u = rnd(i, beat) * TAU; zap(g, i % 2 ? a[2] : d[2], 5, x, y, x + cos(u) * 190 * force, y + sin(u) * 170 * force, beat + i, 0.3, 1); }
    for (let i = 0; i < 70; i++) {
      const q = frac(rnd(i, 4) + t * (1.4 + rnd(i, 5))), side = i % 4 ? -dir : dir, u = (rnd(i, 6) - 0.5) * 2.5, l = q * (150 + rnd(i, 7) * 330) * force, X = x + side * cos(u) * l, Y = y + sin(u) * l + q * q * 150, k = 26 * (1 - q);
      line(g, alpha(i % 4 ? a[1 + (i % 3)] : d[1 + (i % 3)], 1 - q), 6 * (1 - q) + 1, X, Y, X - side * cos(u) * k, Y - sin(u) * k - q * 9);
    }
  });
  /* heels dig in */
  for (let i = 0; i < 16; i++) { const q = frac(rnd(i, 8) + t * 1.8), r = 9 + q * 26; oval(g, alpha('#cfc4dc', 0.45 * (1 - q) * p), x + dir * (120 + q * (70 + rnd(i, 9) * 130)), -r * 0.5 - q * 26, r, r * 0.7); }
}

/** The instant two forces touch: a flat ring standing between them, a flare, and splinters of both colours. */
export function drawContact(g: Ctx, x: number, y: number, p: number, size: number, a: Palette, d: Palette, dir: number) {
  if (p <= 0 || p >= 1) return;
  const out = easeOut(p), off = 1 - p;
  add(g, () => {
    glow(g, '#ffffff', x, y, 230 * size * off, off);
    for (const [k, c] of [[1, a[2]], [0.8, '#ffffff'], [0.6, d[2]]] as const) ring(g, alpha(c, off), 20 * off * size + 2, x, y, 70 * out * k * size, 380 * out * k * size);
    for (const s of [-1, 1]) poly(g, alpha('#ffffff', off), x - 16 * off * size, y, x, y + s * 430 * size * (0.5 + out * 0.5), x + 16 * off * size, y);
    for (let i = 0; i < 44; i++) { const side = i % 2 ? 1 : -1, u = (rnd(i, 1) - 0.5) * 2.7, l = out * (120 + rnd(i, 2) * 360) * size, X = x + side * cos(u) * l * 0.8, Y = y + sin(u) * l + p * p * 90; line(g, alpha((side === dir ? d : a)[1 + (i % 3)], off), 8 * off + 1, X, Y, X - side * cos(u) * 60 * off, Y - sin(u) * 60 * off); }
  });
}

/** Two attacks locked together: each pushes a dome of its own colour, and the ground breaks under the seam. */
export function drawLock(g: Ctx, x: number, y: number, dir: number, p: number, power: number, a: Palette, d: Palette, t: number) {
  const r = (120 + 70 * p) * power, shiver = 1 + sin(t * 52) * 0.05;
  add(g, () => {
    for (const [side, c] of [[-dir, a], [dir, d]] as const) {
      const from = side > 0 ? -PI / 2 : PI / 2;
      for (let k = 0; k < 4; k++) { const q = frac(t * 2.2 + k / 4); ring(g, alpha(c[1 + (k % 3)], (1 - q) * 0.9), 13 * (1 - q) + 3, x + side * 8, y, r * (0.45 + q) * shiver, r * (0.7 + q * 0.9) * shiver, from, from + PI); }
      glow(g, c[1], x + side * r * 0.9, y, r * 1.2, 0.22);
    }
    for (let k = 0; k < 2; k++) { const q = frac(t * 1.7 + k / 2); ring(g, alpha('#ffffff', (1 - q) * 0.7), 6 * (1 - q) + 1, x, 0, q * 470 * power, q * 62 * power); }
  });
  for (let i = 0; i < 20; i++) { const q = frac(rnd(i, 1) + t * (0.7 + rnd(i, 2) * 0.6)); rock(g, x + (rnd(i, 3) - 0.5) * 430 * power, -q * (170 + rnd(i, 4) * 210) * (0.4 + p), (5 + rnd(i, 5) * 12) * (1 - q * 0.6), t * 4 + i); }
}

/** Cracks running over a guard that will not last. */
export function drawCracks(g: Ctx, x: number, y: number, p: number, light: string) {
  if (p <= 0) return;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rnd(i, 1) * 0.5, n = 5, reach = (70 + rnd(i, 2) * 95) * easeOut(p * 1.3 - rnd(i, 3) * 0.3), pts: number[] = [];
    for (let k = 0; k <= n; k++) { const l = (k / n) * reach, b = a + (rnd(i * 7 + k, 4) - 0.5) * 0.75; pts.push(x + cos(b) * l * 0.55, y + sin(b) * l); }
    line(g, '#0a0618', 10, ...pts); line(g, light, 4, ...pts);
  }
}

/** Air, ground and stone at the moment something gives way. `m` is how hard it was, 0 to 1. */
export function drawBurst(g: Ctx, x: number, y: number, dir: number, blow: number, m: number, result: Plan['result'], a: Palette, d: Palette) {
  const p = unit(blow / 0.75), out = easeOut(p), size = 0.65 + m * 0.75, winner = result === 'held' ? d : a;
  /* the ground splits, glows and cools down */
  const scar = min(unit(blow / 0.12), unit((2.2 - blow) / 0.8));
  if (scar > 0 && m > 0.2) for (let i = 0; i < 9; i++) {
    /* each one a jagged sliver, wide at the middle and closing to a point */
    const u = (i / 9) * TAU + rnd(i, 1) * 0.5, reach = (110 + rnd(i, 2) * 190) * size * easeOut(blow / 0.25), top: number[] = [], low: number[] = [];
    for (let k = 0; k <= 5; k++) { const l = (k / 5) * reach, X = x + cos(u) * l, Y = 14 + sin(u) * l * 0.24 + (k % 2 ? 1 : -1) * (3 + rnd(i * 9 + k, 3) * 6), half = 5.5 * size * (1 - k / 5); top.push(X, Y - half); low.unshift(X, Y + half); }
    poly(g, alpha('#0a0618', 0.7 * scar), ...top, ...low);
    if (blow < 1.4) line(g, alpha(winner[2], scar * unit(1.4 - blow)), 2.5, ...top);
  }
  if (p < 1) {
    dust(g, x, dir, p, 1.1 * size, true);
    add(g, () => {
      for (const [k, w] of [[1, 34], [0.72, 16], [0.45, 8]] as const) ring(g, alpha(k === 1 ? winner[1] : '#ffffff', 1 - p), w * (1 - p) * size + 1, x, y, out * 560 * k * size);
      ring(g, alpha(winner[2], 1 - p), 20 * (1 - p) + 2, x, 0, out * 680 * size, out * 88 * size);
      /* a cross of light at the point of contact */
      const s = 1 - unit(blow / 0.3), star = (l: number, w: number, turn: number) => at(g, x, y, turn, 1, 1, () => poly(g, alpha('#ffffff', s), -l, 0, 0, -w, l, 0, 0, w));
      if (s > 0) { star(640 * size, 26 * s, dir * -0.35); star(330 * size, 18 * s, dir * -0.35 + PI / 2); glow(g, winner[2], x, y, (result === 'held' ? 130 : 270) * s * size, s * 0.8); }
    });
  }
  if (result === 'held' && blow < 1) add(g, () => { /* the guard throws the force back in waves */
    for (let k = 0; k < 4; k++) { const q = unit(blow / 0.8 - k * 0.12); if (q > 0 && q < 1) { const c = dir > 0 ? PI : 0; ring(g, alpha(k % 2 ? '#ffffff' : d[1 + (k % 3)], 1 - q), 20 * (1 - q) + 2, x + dir * 60, y, 90 + easeOut(q) * 520, 120 + easeOut(q) * 330, c - 0.95, c + 0.95); } }
  });
  if (m > 0.3 && blow < 1.5) for (let i = 0; i < 12 + m * 18; i++) { const u = -PI * (0.12 + rnd(i, 5) * 0.76), v = (330 + rnd(i, 6) * 620) * size, X = x + cos(u) * v * blow * 0.8, Y = sin(u) * v * blow + 760 * blow * blow; if (Y < 6) rock(g, X, Y, 6 + rnd(i, 7) * 17 * size, i + blow * 7); }
}

/** Where a body goes when it is hit: x and height in units, `down` from 0 (standing) to 1 (lying). */
export function flungBy(plan: Plan, blow: number, m: number, room: number, forever: boolean): { x: number; lift: number; down: number; land: number } {
  if (blow <= 0) return { x: 0, lift: 0, down: 0, land: 0 };
  const home = forever ? 0 : ease((blow - 1.75) / 0.6), hop = forever ? 0 : Math.abs(sin(home * TAU)) * 13;
  if (plan.thrown || forever) {
    const air = 0.5 + m * 0.18, q = unit(blow / air), bounce = unit((blow - air) / 0.24);
    return { x: min(room, 70 + m * 190) * (easeOut(q) * 0.88 + bounce * 0.12) * (1 - home), lift: sin(q * PI) * (55 + 115 * m) + sin(bounce * PI) * 20 * m + hop, down: ease(q * 1.25) * (forever ? 1 : 1 - ease((blow - 1.3) / 0.45)), land: blow > air ? blow - air : 0 };
  }
  const far = plan.result === 'held' ? 14 : 34 + m * 105;
  return { x: min(room, far) * easeOut(blow / 0.45) * (1 - home), lift: plan.result === 'held' ? 0 : hop, down: 0, land: 0 };
}
/** Two furrows and dust behind sliding heels. */
export function drawSkid(g: Ctx, from: number, to: number, blow: number) {
  const fade = unit((1.7 - blow) / 0.7), p = unit(blow / 0.6); if (Math.abs(to - from) < 6 || fade <= 0) return;
  for (const k of [-13, 13]) line(g, alpha('#0a0618', 0.65 * fade), 7, from + k, 3, to + k, 3);
  for (let i = 0; i < 16; i++) { const q = unit(p * 1.5 - rnd(i, 1) * 0.5), r = (12 + rnd(i, 2) * 22) * q; oval(g, alpha('#cfc4dc', 0.6 * (1 - q)), lerp(from, to, rnd(i, 3)), -r * 0.6 - q * 34, r, r * 0.8); }
}
export { dust as drawDust };
