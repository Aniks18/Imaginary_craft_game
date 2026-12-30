import type { Effect, Reaction } from '../lib/types.ts';
import { ANIME_GUARDS } from './anime.ts';
import type { Look } from './fighters.ts';
import { ATTACKS, clock, eye, jaws } from './attacks.ts';
import type { Env } from './flight.ts';
import { skinOf } from './skins.ts';
import { alpha, at, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, lerp, line, max, mix, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';

/** A defense stands in front of the defender, who is at x with feet on the ground. */
export type Guard = {
  t: number;
  up: number; // 0..1 being raised
  hit: number; // 0 before impact, then 0..1
  x: number;
  face: number; // 1 when the attack comes from the right
  size: number;
  cost: number;
  pal: Palette;
  name: string;
  blocked: number;
  look?: Look;
  roof?: number;
};
type Draw = (g: Ctx, s: Guard) => void;
const MID = -120;
const FRONT = 92;

const add = (g: Ctx, draw: () => void) => {
  g.globalCompositeOperation = 'lighter';
  draw();
  g.globalCompositeOperation = 'source-over';
};
/** How brightly the struck side answers. */
const flash = (s: Guard) => (s.hit ? 1 - s.hit : 0);
const env = (s: Guard, size: number, up = 0): Env => ({ t: s.t, grow: s.up, strike: 0, hit: 0, x: s.x + s.face * (FRONT + 8), y: MID - up, hx: s.x, hy: MID, tx: s.x, ty: MID, dir: s.face, size: s.size * size, cost: 4, pal: s.pal, name: s.name });

const dome: Draw = (g, s) => {
  const r = 158 * ease(s.up);
  add(g, () => {
    glow(g, s.pal[1], s.x, MID, r * 1.5, 0.4 + flash(s) * 0.5);
    for (let row = -5; row <= 5; row++) for (let c = -5; c <= 5; c++) {
      const [x, y] = [(c + (row % 2 ? 0.5 : 0)) * 32, row * 28], d = Math.hypot(x, y);
      if (d > r - 12) continue;
      const near = x * s.face > r * 0.35 ? flash(s) : 0;
      const a = 0.12 + 0.55 * (d / 158) ** 3 + 0.25 * max(0, sin(s.t * 3 - d * 0.05)) + near;
      at(g, s.x + x, MID + y, 0, 1, 1, () => { g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo(sin((k / 6) * TAU) * 17, cos((k / 6) * TAU) * 17); g.strokeStyle = alpha(near > 0.2 ? '#ffffff' : s.pal[1 + ((row + c + 20) % 2)], Math.min(1, a)); g.lineWidth = 4; g.stroke(); });
    }
    ring(g, s.pal[2], 7, s.x, MID, r); ring(g, alpha('#ffffff', 0.8), 5, s.x, MID, r * 0.95, r * 0.95, 3.6, 5);
  });
};
const hollow: Draw = (g, s) => {
  const x = s.x + s.face * FRONT, r = 96 * s.size * ease(s.up) * (1 + flash(s) * 0.25);
  add(g, () => { glow(g, s.pal[1], x, MID, r * 2.3, 0.7); });
  oval(g, '#02000a', x, MID, r * 0.62, r);
  add(g, () => {
    for (let i = 0; i < 64; i++) { const p = 1 - frac(rnd(i, 1) + s.t * 0.7), a = rnd(i, 2) * TAU + s.t * 2 + p * 4, d = r * (0.4 + p * 1.5); line(g, alpha(s.pal[1 + (i % 3)], 0.9), 4, x + cos(a) * d * 0.64, MID + sin(a) * d, x + cos(a + 0.22) * d * 0.59, MID + sin(a + 0.22) * d * 0.94); }
    ring(g, s.pal[3], 5, x, MID, r * 0.64, r * 1.02); ring(g, s.pal[2], 8, x, MID, r * 0.7, r * 1.1);
    for (let i = 0; i < 16; i++) oval(g, '#ffffff', x + (rnd(i, 5) - 0.5) * r * 0.9, MID + (rnd(i, 6) - 0.5) * r * 1.5, 2.6);
  });
};
const veil: Draw = (g, s) => {
  const fire = s.pal[1] === '#ff4a1c' || s.pal[1] === '#ff7a2b', big = 0.4 + Math.min(s.cost, 7) * 0.09, h = 300 * big * ease(s.up);
  const paint = () => { for (let i = 0; i < 150 * big; i++) {
    const p = frac(rnd(i, 1) + s.t * (0.8 + rnd(i, 2) * 0.7)), q = fire ? p : 1 - p, bow = cos((q - 0.4) * 2) * 26;
    const x = s.x + s.face * (FRONT - 20 + bow + (rnd(i, 3) - 0.5) * 84 * big + flash(s) * -26 * sin(q * PI));
    oval(g, alpha(s.pal[fire ? 3 - floor(0.6 + p * 3.39) : i % 4], fire ? 0.8 * (1 - p * 0.7) : 0.8), x, 4 - q * h, fire ? 17 * (1.2 - p) : 9, fire ? 24 * (1.2 - p) : 27);
  } };
  if (fire) add(g, () => { glow(g, s.pal[1], s.x + s.face * FRONT, MID * big, 210 * big, 0.5 * s.up); paint(); }); else paint();
  for (let i = 0; i < 24; i++) oval(g, alpha(s.pal[3], 0.7), s.x + s.face * (FRONT + (rnd(i, 7) - 0.5) * 130), -4 - rnd(i, 8) * 20 - Math.abs(sin(s.t * 6 + i)) * 12, 11, 6);
};
const blocks = (crystal: boolean): Draw => (g, s) => {
  const broken = s.hit && s.blocked < 35;
  for (let i = 0; i < 24; i++) {
    const [c, r] = [i % 3, floor(i / 3)], up = easeOut(s.up * 1.7 - r * 0.09);
    if (up <= 0) continue;
    const fly = broken ? easeOut(s.hit) * (60 + rnd(i, 1) * 170) : flash(s) * 7 * rnd(i, 1);
    const x = s.x + s.face * (FRONT - 34 + c * 33 + (r % 2) * 15 - fly), y = 4 - r * 33 * up - 17 + (broken ? s.hit * s.hit * 130 - rnd(i, 2) * 60 * s.hit : 0);
    at(g, x, y, broken ? s.hit * 5 * (rnd(i, 3) - 0.5) : 0, 1, 1, () => {
      if (crystal) { const h = 32 + rnd(i, 4) * 26; poly(g, s.pal[1], -17, 17, -12, -h * 0.5, 2, -h, 15, -h * 0.4, 18, 17); poly(g, s.pal[3], -17, 17, -12, -h * 0.5, 2, -h, -1, 14); poly(g, s.pal[0], 2, -h, 15, -h * 0.4, 18, 17, 8, 17); }
      else { g.fillStyle = mix(s.pal[0], '#000000', 0.45); g.fillRect(-17, -17, 34, 34); g.fillStyle = mix(s.pal[1], s.pal[0], rnd(i, 5) * 0.8); g.fillRect(-15, -15, 30, 29); line(g, s.pal[2], 3.5, -14, -13, 14, -13); line(g, alpha('#000000', 0.5), 2.5, -4, -6, 4, 2, 0, 10); }
    });
  }
  if (flash(s) && !broken) add(g, () => glow(g, s.pal[3], s.x + s.face * (FRONT + 50), MID, 150, flash(s)));
};
const spin: Draw = (g, s) => {
  for (let i = 0; i < 26; i++) { const p = i / 25, a = s.t * 10 + i * 2.1, w = (86 + sin(p * PI) * 66) * ease(s.up); ring(g, alpha(s.pal[(i + floor(s.t * 8)) % 4], 0.85), 7, s.x + sin(s.t * 3 + p * 4) * 9, 6 - p * 290, w, w * 0.2, a, a + 3.6); }
  for (let i = 0; i < 24; i++) { const a = s.t * 6 + i, p = rnd(i, 1); at(g, s.x + cos(a) * 165 * s.up, -p * 270 + sin(a) * 30, a, 9, 9, () => poly(g, s.pal[2], -1, 0, 0, -0.6, 1, 0, 0, 0.6)); }
};
const cage: Draw = (g, s) => {
  const r = 128 * ease(s.up), beat = floor(s.t * 14);
  for (let i = 0; i < 9; i++) { const a = (i / 8) * PI, x = s.x - cos(a) * r; curve(g, s.pal[i % 2 ? 1 : 2], 7, x, 4, x, -240 * s.up, s.x, -292 * s.up); }
  for (const y of [-8, -96, -184]) ring(g, s.pal[2], 6, s.x, y * s.up, r * (y < -150 ? 0.86 : 1), 20);
  add(g, () => { for (let i = 0; i < 4 + flash(s) * 9; i++) zap(g, i % 2 ? '#ffe84d' : '#c0e8ff', 4, s.x + s.face * r, -40 - rnd(i, beat) * 190, s.x - s.face * r * rnd(i, beat + 1), 6, beat + i, 0.25, 1); });
};
const shield: Draw = (g, s) => {
  const x = s.x + s.face * (FRONT - 8 - flash(s) * 22), k = 118 * s.size * ease(s.up), brolly = s.name === 'Umbrella', shell = s.name === 'Turtle';
  add(g, () => glow(g, s.pal[1], x, MID, k * 1.9, 0.4 + flash(s)));
  at(g, x, MID, s.face * (sin(s.t * 1.8) * 0.03 + flash(s) * -0.12), s.face * k * 0.78, k, () => {
    if (brolly) { line(g, '#d0a060', 0.07, 0, -0.9, 0, 1); for (let i = 0; i < 6; i++) { const a = -PI + (i * PI) / 6; g.fillStyle = i % 2 ? '#ff5f8f' : '#fff0c0'; g.beginPath(); g.moveTo(0, 0.1); g.ellipse(0, 0.1, 1.35, 1.1, 0, a, a + PI / 6); g.fill(); } return; }
    const outline = (z: number) => { g.beginPath(); g.moveTo(-0.8 * z, -0.9 * z); g.quadraticCurveTo(0, -1.12 * z, 0.8 * z, -0.9 * z); g.bezierCurveTo(0.92 * z, 0.1 * z, 0.5 * z, 0.75 * z, 0, 1.12 * z); g.bezierCurveTo(-0.5 * z, 0.75 * z, -0.92 * z, 0.1 * z, -0.8 * z, -0.9 * z); g.fill(); };
    g.fillStyle = s.pal[2]; outline(1); g.fillStyle = s.pal[0]; outline(0.88); g.fillStyle = s.pal[1]; outline(0.78);
    poly(g, mix(s.pal[1], '#ffffff', 0.4), -0.6, -0.74, 0, -0.84, 0, 0.84, -0.3, 0.56, -0.58, 0.05);
    if (shell) for (let i = 0; i < 7; i++) ring(g, s.pal[0], 0.08, i ? cos(i * 1.047) * 0.42 : 0, i ? sin(i * 1.047) * 0.5 - 0.05 : -0.05, 0.22, 0.26);
    else { poly(g, s.pal[3], 0, -0.62, 0.13, -0.16, 0.5, -0.12, 0.18, 0.1, 0.28, 0.55, 0, 0.28, -0.28, 0.55, -0.18, 0.1, -0.5, -0.12, -0.13, -0.16); oval(g, '#ff5050', 0, 0, 0.12); }
    for (let i = 0; i < 9; i++) oval(g, s.pal[3], -0.72 + i * 0.18, -0.93 - 0.05 * cos((i - 4) * 0.4), 0.035);
  });
};
const hum: Draw = (g, s) => add(g, () => {
  glow(g, s.pal[1], s.x, MID, 190, 0.35 * s.up);
  for (let i = 0; i < 10; i++) { const p = frac(i / 10 + s.t * 0.6); ring(g, alpha(s.pal[1 + (i % 3)], (1 - p * 0.6) * s.up), 9 + flash(s) * 9, s.x, MID, 60 + p * 120, 80 + p * 100, s.face > 0 ? -1.2 : PI - 1.2, s.face > 0 ? 1.2 : PI + 1.2); }
  for (let i = 0; i < 17; i++) { const h = Math.abs(sin(s.t * 10 + i)) * 60 * s.up; line(g, s.pal[2], 6, s.x + s.face * (FRONT + 14), MID + (i - 8) * 15 - 1, s.x + s.face * (FRONT + 14 + h), MID + (i - 8) * 15); }
});
const cloud: Draw = (g, s) => {
  const puff = s.pal[1] !== '#46cc50';
  for (let i = 0; i < (puff ? 60 : 150); i++) {
    const a = s.t * (1.4 + rnd(i, 1) * 1.6) * (i % 2 ? 1 : -1) + i * 2.4, d = (110 + rnd(i, 2) * 62) * ease(s.up), [x, y] = [s.x + cos(a) * d, MID + 8 + sin(a * 1.1 + rnd(i, 3)) * d * 0.95];
    if (puff) oval(g, alpha(mix(s.pal[i % 3], '#000000', 0.15), 0.55), x, y, 32 + rnd(i, 4) * 22); else { oval(g, alpha('#ffffff', 0.6), x - 3, y - 4 - sin(s.t * 40 + i) * 3, 4, 3); oval(g, s.pal[1 + (i % 2)], x, y, 6, 4); }
  }
};
const thorns: Draw = (g, s) => {
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const h = (150 + (i % 4) * 46) * ease(s.up), x = s.x + s.face * (FRONT - 46 + i * 11), sway = sin(s.t * 1.8 + i) * 14 - flash(s) * s.face * 24, lean = (i % 2 ? 46 : -46);
    curve(g, mix(s.pal[0], '#000000', 0.25), 18, x, 6, x + lean, -h * 0.5, x - lean * 0.6 + sway, -h);
    curve(g, s.pal[1], 9, x + 2, 6, x + lean + 2, -h * 0.5, x - lean * 0.6 + sway, -h);
    for (let k = 1; k < 8; k++) { const q = k / 8, px = lerp(lerp(x, x + lean, q), lerp(x + lean, x - lean * 0.6 + sway, q), q), py = lerp(lerp(6, -h * 0.5, q), lerp(-h * 0.5, -h, q), q), d = k % 2 ? 1 : -1; if (k % 3) oval(g, s.pal[1 + (k % 2)], px + d * 13, py, 14, 7, -d * 0.6); else poly(g, s.pal[3], px, py - 5, px, py + 5, px + d * 20, py - 8); }
    oval(g, '#ff6fb0', x - lean * 0.6 + sway, -h, 12 * s.up); oval(g, s.pal[3], x - lean * 0.6 + sway, -h, 5 * s.up);
  }
};
const pane: Draw = (g, s) => {
  const x = s.x + s.face * FRONT, h = 280 * ease(s.up), w = 46, broken = s.hit && s.blocked < 35;
  if (broken) { for (let i = 0; i < 26; i++) at(g, x - s.face * easeOut(s.hit) * rnd(i, 1) * 230, -rnd(i, 2) * h + s.hit * s.hit * 160, i + s.hit * 6, 24, 24, () => { poly(g, s.pal[1], -0.6, -0.4, 0.7, -0.2, 0, 0.8); poly(g, '#ffffff', -0.6, -0.4, 0.7, -0.2, 0, 0.1); }); return; }
  at(g, x, 0, 0, s.face, 1, () => {
    poly(g, s.pal[0], -w - 8, 8, -w + 2, -h - 9, w + 10, -h - 26, w + 8, 14);
    poly(g, mix(s.pal[1], '#1f8fe0', 0.8), -w, 0, -w + 9, -h, w, -h - 14, w, 4);
    for (let i = 0; i < 6; i++) { const y = -((frac(i / 6 + s.t * 0.12)) * h); poly(g, alpha('#ffffff', 0.75), -w + 6, y, w, y - 46, w, y - 28 - (i % 2) * 14, -w + 6, y + 14); }
    line(g, s.pal[3], 5, -w, 0, -w + 9, -h, w, -h - 14, w, 4, -w, 0);
  });
  add(g, () => glow(g, '#ffffff', x + s.face * 30, MID, 190, 0.2 * s.up + flash(s)));
};
const guardian: Draw = (g, s) => { add(g, () => ring(g, alpha(s.pal[1], 0.8), 7, s.x, MID, 150 * s.up)); jaws(g, env(s, 0.92, 10 + flash(s) * 14)); };
/** The summoned creature itself, smaller and wrapped around its master. */
const familiar = (effect: 'dragon' | 'tentacles' | 'bird', size: number, ahead: number, up: number): Draw => (g, s) => {
  add(g, () => ring(g, alpha(s.pal[1], 0.8), 7, s.x, MID, 150 * s.up));
  ATTACKS[effect](g, { ...env(s, size, up + flash(s) * 16), x: s.x + s.face * ahead });
};
const stare: Draw = (g, s) => { hum(g, s); eye(g, env(s, 0.62, 20)); };
const dial: Draw = (g, s) => { clock(g, env(s, 0.86)); };

const GUARDS: Record<Effect, Draw> = {
  hole: hollow, nova: dome, beam: dome, flame: veil, wave: veil, whirl: veil, volcano: veil, ice: blocks(true), quake: blocks(false), meteor: blocks(false), wall: blocks(false),
  twister: spin, bolt: cage, cage, blades: shield, shield, rings: hum, swarm: cloud, smoke: cloud, vines: thorns, dragon: familiar('dragon', 0.72, 46, 30), tentacles: familiar('tentacles', 0.6, 78, 0), bird: familiar('bird', 0.95, 84, 10), jaws: guardian, eye: stare, clock: dial, mirror: pane,
  ...ANIME_GUARDS,
};

/** Moves that already have a stance of their own keep it; other ideas stand guard as themselves. */
const STANCE = new Set<Effect>(['shield', 'cage', 'mirror', 'aura', 'clones', 'domain', 'rush', 'slash', 'energy', 'spiral', 'seal', 'thing', 'word']);
const OWN = /Giant Mecha|Armoured|Almighty|Limitless|Mjolnir|Lightsaber|Ultra Instinct|Afterimage|Death Note|Sudarshana|Monkey King Staff|Life Drain|Binding Chains|Curse|Berserk/;
const itself = (g: Ctx, s: Guard, draw: NonNullable<ReturnType<typeof skinOf>>) => {
  add(g, () => { ring(g, alpha(s.pal[1], 0.8), 7 + flash(s) * 12, s.x, MID, 152 * s.up, 162 * s.up); glow(g, s.pal[1], s.x + s.face * FRONT, MID, 210, 0.3 * s.up + flash(s) * 0.6); });
  const e = env(s, 0.86, 20 + flash(s) * 10);
  draw(g, { ...e, tx: s.x + s.face * 620, hx: s.x + s.face * 74, hy: -150, x: s.x + s.face * (FRONT + 26 - flash(s) * 20), cost: s.cost, look: s.look, roof: s.roof });
};

export function drawGuard(g: Ctx, effect: Effect, s: Guard) {
  if (s.up <= 0.02) return;
  g.save();
  g.lineJoin = 'round';
  if (s.hit) g.globalAlpha = 1 - ease(s.hit * 1.5 - 0.6) * (s.blocked < 35 ? 1 : 0.35);
  const skin = STANCE.has(effect) && !OWN.test(s.name) ? undefined : skinOf(s.name);
  if (skin) itself(g, s, skin); else GUARDS[effect](g, s);
  g.restore();
}

/** The moment of contact, different for each way two ideas can meet. */
export function drawImpact(g: Ctx, kind: Reaction, p: number, x: number, y: number, dir: number, a: Palette, d: Palette, force: number) {
  if (p <= 0 || p >= 1) return;
  const out = easeOut(p), fade = unit(1.3 - p * 1.3), all = [...a, ...d];
  add(g, () => {
    glow(g, a[2], x, y, 260 * (1 - p) * force, 0.8 * (1 - p));
    glow(g, '#ffffff', x, y, 110 * (1 - p) * force, 1 - p);
    for (let k = 0; k < 3; k++) ring(g, alpha(k % 2 ? d[2] : a[2], fade), 15 * (1 - p) + 2, x, y, out * (190 + k * 90) * force, out * (170 + k * 80) * force);
    for (let i = 0; i < 90; i++) {
      const c = alpha(all[i % 8], fade), r1 = rnd(i, 1), r2 = rnd(i, 2);
      if (kind === 'absorb') { const s = 1 - p, t = r1 * TAU + p * 9; line(g, c, 5, x + cos(t) * s * 270 * r2, y + sin(t) * s * 270 * r2, x + cos(t + 0.24) * s * 250 * r2, y + sin(t + 0.24) * s * 250 * r2); continue; }
      const spread = kind === 'reflect' ? PI * 0.9 : kind === 'pierce' ? 0.8 : TAU;
      const t = (kind === 'pierce' ? (dir > 0 ? 0 : PI) : dir > 0 ? PI : 0) + (r1 - 0.5) * spread - (kind === 'reflect' ? dir * -0.5 : 0);
      const l = out * (110 + r2 * 390) * force, drop = kind === 'shatter' ? p * p * 230 : 0;
      line(g, c, 7 * (1 - p) + 2, x + cos(t) * l, y + sin(t) * l + drop, x + cos(t) * l * 0.82, y + sin(t) * l * 0.82 + drop);
    }
  });
  if (kind === 'steam') for (let i = 0; i < 60; i++) oval(g, alpha('#e8f4ff', 0.5 * fade), x + (rnd(i, 3) - 0.5) * 380 * out, y + 60 - out * 340 * rnd(i, 4), 24 + out * 46 * rnd(i, 5));
  if (kind === 'shatter') for (let i = 0; i < 34; i++) at(g, x + dir * out * rnd(i, 6) * 270 - dir * 40, y + (rnd(i, 7) - 0.5) * 230 + p * p * 190, i + p * 8, 21, 21, () => poly(g, alpha(d[1 + (i % 3)], fade), -0.7, -0.3, 0.6, -0.6, 0.3, 0.8));
}
