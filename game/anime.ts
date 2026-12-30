import type { Effect } from '../lib/types.ts';
import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, hypot, lerp, line, max, min, oval, PI, poly, ring, rnd, sin, TAU, TYPE, unit, zap } from './draw.ts';
import type { Env } from './flight.ts';
import type { Guard } from './guards.ts';
import { drawFighter, shade, tint } from './fighters.ts';

/** Signature moves in the style of anime fights, plus spells for anything else a player can type. */
export type AnimeEffect = Extract<Effect, 'energy' | 'spiral' | 'spirit' | 'slash' | 'rush' | 'clones' | 'domain' | 'seal' | 'aura' | 'thing' | 'word'>;
export const SIGNATURE = new Set<Effect>(['energy', 'spiral', 'spirit', 'slash', 'rush', 'clones', 'domain', 'seal', 'aura']);

const MID = -120;
const add = (g: Ctx, draw: () => void) => {
  g.globalCompositeOperation = 'lighter';
  draw();
  g.globalCompositeOperation = 'source-over';
};

/* ---------------- shapes ---------------- */

/** Specks of power rushing into a point. */
export const gather = (g: Ctx, e: { t: number; pal: Env['pal'] }, x: number, y: number, r: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const p = 1 - frac(rnd(i, 1) + e.t * 1.3), a = rnd(i, 2) * TAU, d = r * (1 + p * 3);
    line(g, alpha(e.pal[1 + (i % 3)], 1 - p), 4, x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d + 24 * p + 6), y + sin(a) * (d + 24 * p + 6));
  }
};
/** A curved blade of light, bulging toward +x. */
export const crescent = (g: Ctx, fill: string, h: number, w: number, thick: number) => {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(0, -h);
  g.quadraticCurveTo(w * 2, 0, 0, h);
  g.quadraticCurveTo(w * 2 - thick * 2, 0, 0, -h);
  g.fill();
};
export const fist = (g: Ctx, e: { pal: Env['pal']; look?: { skin: string } }, x: number, y: number, s: number, dir: number, trail: number) => {
  const skin = e.look?.skin ?? '#ffd8b4';
  if (trail > 2) { g.lineCap = 'round'; line(g, alpha(e.pal[1], 0.35), s * 1.5, x - dir * trail, y, x, y); line(g, alpha(e.pal[2], 0.6), s * 0.7, x - dir * trail * 0.7, y, x, y); }
  at(g, x, y, 0, dir * s, s, () => {
    poly(g, e.pal[0], -1.7, -0.55, -0.5, -0.75, -0.5, 0.75, -1.7, 0.55);
    oval(g, '#2a1030', 0, 0, 1.02, 0.92);
    oval(g, skin, 0, 0, 0.9, 0.8);
    for (let k = 0; k < 4; k++) oval(g, k % 2 ? tint(skin, 0.3) : shade(skin, 0.12), 0.62, -0.54 + k * 0.36, 0.3, 0.2);
    line(g, shade(skin, 0.45), 0.12, -0.2, 0.3, 0.45, 0.34);
  });
};
/** Rings, a turning star and small runes; `squash` tilts it in space. */
export const circle = (g: Ctx, pal: Env['pal'], x: number, y: number, r: number, t: number, squash = 1, upright = false) => {
  if (r < 2) return;
  at(g, x, y, 0, upright ? squash : 1, upright ? 1 : squash, () => {
    ring(g, pal[1], r * 0.05, 0, 0, r); ring(g, pal[2], r * 0.025, 0, 0, r * 0.86); ring(g, pal[1], r * 0.03, 0, 0, r * 0.5);
    for (const [n, turn] of [[3, t * 0.7], [3, t * 0.7 + PI / 3]] as const) line(g, pal[2], r * 0.03, ...Array.from({ length: n + 1 }, (_, k) => [cos(turn + (k / n) * TAU) * r * 0.86, sin(turn + (k / n) * TAU) * r * 0.86]).flat());
    for (let k = 0; k < 18; k++) at(g, cos((k / 18) * TAU - t * 0.5) * r * 0.93, sin((k / 18) * TAU - t * 0.5) * r * 0.93, (k / 18) * TAU - t * 0.5, r * 0.045, r * 0.045, () => { line(g, pal[3], 0.4, -0.7, -0.8, 0.7, -0.8, 0, 0.9); if (k % 2) line(g, pal[3], 0.4, -0.7, 0.4, 0.8, 0.2); });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + t * 0.7; ring(g, pal[3], r * 0.02, cos(a) * r * 0.5, sin(a) * r * 0.5, r * 0.11); }
  });
};
/** Tall flames of willpower around a body whose feet are at x,0. */
const fury = (g: Ctx, e: { t: number; pal: Env['pal'] }, x: number, h: number, w: number, strength: number) => {
  glow(g, e.pal[1], x, -h * 0.45, h * 0.95, 0.5 * strength);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) {
    const p = (i + 0.5) / 9 - 0.5, tall = h * (1 - abs(p) * 1.15) * (1 - k * 0.2) * (0.82 + 0.25 * sin(e.t * 17 + i * 2.1 + k)), b = w * (1 - k * 0.24);
    poly(g, alpha(e.pal[1 + k], 0.32 * strength), x + (p * 2 - 0.19) * b, 6, x + (p * 2 - 0.13) * b * 1.15, -tall * 0.45, x + p * b * 1.1 + sin(e.t * 9 + i) * 8, -tall, x + (p * 2 + 0.13) * b * 1.15, -tall * 0.45, x + (p * 2 + 0.19) * b, 6);
  }
  for (let i = 0; i < 26; i++) { const p = frac(rnd(i, 4) + e.t * (0.5 + rnd(i, 5))); oval(g, alpha(e.pal[2 + (i % 2)], (1 - p) * strength), x + (rnd(i, 6) - 0.5) * w * 2.7, -p * h * 1.15, 4.5 * (1 - p) + 1); }
};
const abs = Math.abs;

/* A picture is drawn once at full size, then only copied. */
const pictures = new Map<string, HTMLCanvasElement>();
function picture(sign: string) {
  let c = pictures.get(sign);
  if (!c) {
    if (pictures.size > 40) pictures.clear();
    c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.font = '196px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(sign, 128, 138);
    pictures.set(sign, c);
  }
  return c;
}
const stamp = (g: Ctx, sign: string, x: number, y: number, size: number, turn: number, face = 1) => at(g, x, y, turn, face, 1, () => g.drawImage(picture(sign), -size / 2, -size / 2, size, size));

const cutter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter() : null;
const letters = (text: string) => (cutter ? [...cutter.segment(text)].map((s) => s.segment) : [...text]).slice(0, 40);
export const letter = (g: Ctx, c: string, x: number, y: number, size: number, turn: number, fill: string, edge: string) => at(g, x, y, turn, 1, 1, () => {
  g.font = `${size}px ${TYPE.display}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = edge;
  g.lineWidth = size * 0.2;
  g.strokeText(c, 0, 0);
  g.fillStyle = fill;
  g.fillText(c, 0, 0);
});

/* ---------------- attacks ---------------- */

type Draw = (g: Ctx, e: Env) => void;
const hands = (e: Env) => [e.hx + e.dir * 26, e.hy] as const;

const energy: Draw = (g, e) => add(g, () => {
  const [x, y] = hands(e), r = (34 + sin(e.t * 30) * 4) * e.size * e.grow;
  glow(g, e.pal[1], x, y, r * 5, 0.8);
  gather(g, e, x, y, r, 40);
  if (e.strike > 0.1) {
    const p = unit((e.strike - 0.1) * 2.2), w = (44 + sin(e.t * 44) * 6) * e.size * (1 - e.hit) * ease(p * 3), [tx, ty] = [lerp(x, e.tx, p), lerp(y, e.ty, p)];
    g.lineCap = 'round';
    line(g, alpha(e.pal[0], 0.7), w * 2.7, x, y, tx, ty);
    line(g, alpha(e.pal[1], 0.9), w * 1.9, x, y, tx, ty);
    line(g, e.pal[2], w * 1.2, x, y, tx, ty);
    line(g, '#ffffff', w * 0.7, x, y, tx, ty);
    const far = hypot(tx - x, ty - y), a = atan2(ty - y, tx - x);
    at(g, x, y, a, 1, 1, () => {
      for (const k of [0, PI]) { const pts: number[] = []; for (let d = 0; d <= far; d += 16) pts.push(d, sin(d * 0.032 - e.t * 26 + k) * w * 1.7); if (pts.length > 2) line(g, e.pal[3], 5, ...pts); }
      for (let i = 0; i < 9; i++) ring(g, alpha(e.pal[2], 0.8), 5, frac(i / 9 + e.t * 1.8) * far, 0, w * 0.4, w * 1.9);
    });
    glow(g, '#ffffff', tx, ty, w * 5, 0.9);
    oval(g, '#ffffff', tx, ty, w * 1.25);
  }
  oval(g, e.pal[2], x, y, r * 1.25);
  oval(g, '#ffffff', x, y, r);
});

export const orb = (g: Ctx, e: { t: number; pal: Env['pal'] }, x: number, y: number, r: number, shock: boolean, bladed: boolean) => {
  if (r < 2) return;
  add(g, () => glow(g, e.pal[1], x, y, r * 2.8, 0.85));
  if (bladed) for (let k = 0; k < 4; k++) at(g, x, y, e.t * 14 + (k * PI) / 2, r, r, () => { poly(g, alpha(e.pal[2], 0.85), 0.5, -0.35, 2.5, 0.1, 0.5, 0.4); poly(g, '#ffffff', 0.5, -0.1, 2.5, 0.1, 0.5, 0.2); });
  oval(g, e.pal[1], x, y, r);
  oval(g, alpha(e.pal[2], 0.8), x - r * 0.12, y - r * 0.12, r * 0.78);
  for (let k = 0; k < 9; k++) ring(g, k % 3 ? '#ffffff' : e.pal[0], r * 0.07, x, y, r * (0.2 + k * 0.09), r * (0.2 + k * 0.09) * (0.55 + 0.4 * abs(sin(k + e.t * 3))), e.t * 16 + k, e.t * 16 + k + 2.1, k * 0.7 + e.t * 2);
  oval(g, '#ffffff', x, y, r * 0.3);
  if (shock) add(g, () => { for (let k = 0; k < 8; k++) { const b = floor(e.t * 18), a = rnd(k, b) * TAU; zap(g, k % 2 ? '#ffffff' : e.pal[2], 5, x, y, x + cos(a) * r * 3.4, y + abs(sin(a)) * r * 3, b + k, 0.4, 1); } });
};
const spiral: Draw = (g, e) => {
  const p = ease(e.strike), [hx, hy] = hands(e), [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)], r = 44 * e.size * e.grow * (1 + p * 0.35);
  if (e.strike > 0.05) add(g, () => { for (let i = 0; i < 16; i++) line(g, alpha(e.pal[1 + (i % 3)], 0.6), 6, x, y + (rnd(i, 1) - 0.5) * r * 2, x - e.dir * (60 + rnd(i, floor(e.t * 20)) * 260) * p, y + (rnd(i, 1) - 0.5) * r * 2.6); });
  else add(g, () => gather(g, e, x, y, r, 30));
  orb(g, e, x, y, r, e.pal[1] === '#8f7dff', /Rasenshuriken/.test(e.name));
};

const spirit: Draw = (g, e) => {
  const p = e.strike ** 1.4, r = 112 * e.size * e.grow, dark = /Death/.test(e.name), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y - r * 0.35, e.ty - r * 0.3, p)];
  add(g, () => {
    glow(g, e.pal[1], x, y, r * 2.5, 0.75);
    if (p < 0.3) for (let i = 0; i < 46; i++) { const q = frac(rnd(i, 1) + e.t * 0.55), sx = e.x + (rnd(i, 2) - 0.5) * 1500, [cx, cy] = [lerp(sx, x, q * q), lerp(10, y, q)]; line(g, alpha(e.pal[2], 0.85), 4, cx, cy, lerp(sx, x, max(0, q - 0.05) ** 2), lerp(10, y, max(0, q - 0.05))); }
  });
  oval(g, dark ? '#1a0530' : e.pal[1], x, y, r);
  oval(g, dark ? '#3d1270' : e.pal[2], x - r * 0.1, y - r * 0.1, r * 0.84);
  add(g, () => {
    for (let k = 0; k < 14; k++) ring(g, alpha(dark ? '#ff5ac8' : '#ffffff', 0.45), 5, x, y, r * (0.3 + 0.6 * rnd(k, 1)), r * (0.25 + 0.5 * rnd(k, 2)), e.t * (1 + rnd(k, 3)) + k, e.t * (1 + rnd(k, 3)) + k + 1.3, k);
    oval(g, alpha('#ffffff', dark ? 0.12 : 0.65), x - r * 0.18, y - r * 0.2, r * 0.48);
    ring(g, e.pal[3], 6, x, y, r * (1.02 + 0.02 * sin(e.t * 20)));
  });
};

const slash: Draw = (g, e) => {
  const n = 1 + floor(e.cost / 2), [hx, hy] = hands(e);
  /* the drawn blade */
  if (e.strike < 0.6) at(g, hx - e.dir * 14, hy + 8, e.dir * (-0.9 + ease(e.strike * 6) * 1.5), e.dir * e.grow, e.grow, () => { poly(g, e.pal[1], 0, -5, 128, -8, 150, 0, 128, 5, 0, 5); poly(g, '#ffffff', 0, -5, 128, -8, 150, 0, 0, 0); poly(g, '#ffc53d', -5, -15, 3, -15, 3, 15, -5, 15); line(g, '#5a2440', 10, -34, 0, -5, 0); });
  add(g, () => {
    glow(g, e.pal[1], hx + e.dir * 80, hy - 50, 150 * e.grow, 0.6);
    for (let i = 0; i < n; i++) {
      const p = unit(e.strike * 1.7 - (i / n) * 0.7), big = (74 + i * 9) * e.size;
      if (e.strike < 0.02 || p <= 0 || p >= 1) continue;
      for (let k = 3; k >= 0; k--) { const q = max(0, p - k * 0.035); at(g, lerp(hx, e.tx, q), lerp(hy, e.ty + (i % 3 - 1) * 34, q), (i % 2 ? 0.5 : -0.4) * e.dir + (i % 3 - 1) * 0.3, e.dir, 1, () => { crescent(g, alpha(e.pal[1], 0.75 - k * 0.18), big * (0.7 + q * 0.7), big * 0.5, big * 0.4); if (!k) crescent(g, '#ffffff', big * (0.62 + q * 0.62), big * 0.5, big * 0.15); }); }
    }
    if (e.hit) for (let i = 0; i < 6; i++) { const a = -1 + i * 0.42, l = 330 * easeOut(e.hit * 4); line(g, i % 2 ? '#ffffff' : e.pal[2], 14 * (1 - e.hit), e.tx - cos(a) * l, e.ty - sin(a) * l, e.tx + cos(a) * l, e.ty + sin(a) * l); }
  });
};

const rush: Draw = (g, e) => {
  const [hx, hy] = hands(e), n = 8 + e.cost * 2, one = /Serious|Smash|Shoryuken|Black Flash/.test(e.name);
  add(g, () => { glow(g, e.pal[1], hx, hy, 130 * e.size * e.grow, 0.8); gather(g, e, hx, hy, 30, 24); });
  if (one) {
    const p = e.strike ** 1.8, s = lerp(24, 92 * e.size, ease(p * 1.3)) * e.grow, [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)];
    if (e.strike > 0.05) add(g, () => { for (let k = 0; k < 6; k++) ring(g, alpha(e.pal[1 + (k % 3)], 0.7), 9, x - e.dir * k * 58 * p, y, s * 0.4, s * (1.1 + k * 0.17)); if (/Flash/.test(e.name)) for (let k = 0; k < 6; k++) zap(g, k % 2 ? '#ff2040' : '#ffffff', 7, x, y, x - e.dir * 260 * p, y + (rnd(k, floor(e.t * 16)) - 0.5) * 300, floor(e.t * 16) + k, 0.3, 2); });
    fist(g, e, x, y, s, e.dir, 280 * p);
    return;
  }
  for (let i = 0; i < n; i++) {
    if (e.strike < 0.04) { if (i < 5) { const a = e.t * 3 + (i / 5) * TAU; fist(g, e, hx + cos(a) * 60 * e.size, hy + sin(a) * 60 * e.size, 17 * e.grow, e.dir, 0); } continue; }
    const p = frac(rnd(i, 1) + e.t * 2.6), reach = min(1, e.strike * 1.3);
    fist(g, e, lerp(hx, e.tx, p * reach), lerp(hy, e.ty + (rnd(i, 2) - 0.5) * 190, p), (17 + rnd(i, 3) * 17) * e.size, e.dir, 130 * p);
  }
};

export const puff = (g: Ctx, x: number, y: number, p: number) => { for (let i = 0; i < 12; i++) { const a = i * 2.4; oval(g, alpha(i % 3 ? '#ffffff' : '#c8d4f0', (1 - p) * 0.9), x + cos(a) * 80 * p, y + sin(a) * 90 * p, 42 * (1 - p * 0.5)); } };
const clones: Draw = (g, e) => {
  if (!e.look) return;
  const n = 3 + floor(e.cost / 3);
  for (let i = n - 1; i >= 0; i--) {
    const born = unit(e.grow * (n + 1) - i), p = ease(unit(e.strike * 1.6 - (i / n) * 0.6)), side = i % 2 ? 1 : -1;
    const home = e.hx - e.dir * (74 + side * 64 * (1 + floor(i / 2)) + 20), x = lerp(home, e.tx - e.dir * 20, p), y = -sin(p * PI) * (60 + i * 46) - (i % 2) * 6;
    if (born < 1) puff(g, home, MID, born);
    if (born > 0.4 && p < 1) at(g, x, y, sin(p * PI) * 0.35 * e.dir, e.dir * 0.86, 0.86, () => drawFighter(g, e.look!, e.t + i * 0.7, { cast: 0.5 + p * 0.5, light: e.pal[1] }));
    if (e.hit && p >= 1) puff(g, e.tx + (rnd(i, 1) - 0.5) * 160, e.ty + (rnd(i, 2) - 0.5) * 120, unit(e.hit * 1.4));
  }
};

/** Opens behind the fighters: another world swallows the arena. */
const domain: Draw = (g, e) => {
  const p = ease(e.strike * 1.3), r = lerp(150 * e.size * e.grow, 1300, p), [x, y] = [lerp(e.x, e.tx * 0.4, p), lerp(e.y + 60, -260, p)];
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  g.fillStyle = '#04010e'; g.fillRect(x - r, y - r, r * 2, r * 2);
  add(g, () => {
    const s = 0.5 + p * 1.1;
    for (let i = 0; i < 120; i++) { const q = frac(rnd(i, 1) + e.t * 0.35), a = rnd(i, 2) * TAU, d = q * q * 950 * s; line(g, alpha(e.pal[1 + (i % 3)], q), 3 + q * 4, x + cos(a) * d, y + sin(a) * d, x + cos(a) * d * 1.12, y + sin(a) * d * 1.12); }
    glow(g, e.pal[1], x, y, 330 * s, 0.9);
    circle(g, e.pal, x, y, 210 * s, e.t, 1);
  });
  oval(g, '#000000', x, y, 84 * (0.5 + p * 1.1));
  add(g, () => ring(g, e.pal[3], 9, x, y, 86 * (0.5 + p * 1.1)));
  if (/Marble|Shrine/.test(e.name)) for (let i = 0; i < 26; i++) at(g, -900 + i * 74, 4 + (i % 3) * 16, (rnd(i, 1) - 0.5) * 0.6, 1, 1, () => { line(g, '#c8d4e8', 9, 0, 0, 0, -110); line(g, '#ffc53d', 8, -18, -112, 18, -112); line(g, '#7a3a4a', 8, 0, -112, 0, -142); });
  g.restore();
  add(g, () => ring(g, e.pal[2], 10, x, y, r));
};

const seal: Draw = (g, e) => add(g, () => {
  const r = 105 * e.size * e.grow, blast = unit(e.strike * 2 - 1), stack = 1 + floor(e.cost / 3), [hx, hy] = hands(e);
  circle(g, e.pal, hx + e.dir * 40, hy, r * 0.72, e.t, 0.42, true);
  glow(g, e.pal[1], hx + e.dir * 40, hy, r * 1.4, 0.45);
  const under = ease(e.strike * 2.2);
  if (under) for (let k = 0; k < stack; k++) circle(g, e.pal, e.tx + e.dir * 96, 2 - k * 125, 150 * e.size * under * (1 - k * 0.1), e.t * (k % 2 ? -1 : 1), 0.27);
  if (blast) { const x = e.tx + e.dir * 96, w = 105 * e.size * easeOut(blast) * (1 - e.hit); for (const [k, c] of [[1.35, alpha(e.pal[0], 0.7)], [1, alpha(e.pal[1], 0.8)], [0.66, e.pal[2]], [0.34, '#ffffff']] as const) { g.fillStyle = c; g.fillRect(x - w * k, -1000, w * k * 2, 1010); } for (let i = 0; i < 40; i++) oval(g, alpha(e.pal[2 + (i % 2)], 0.9), x + (rnd(i, 1) - 0.5) * w * 3.4, -frac(rnd(i, 2) + e.t * 1.7) * 640, 6); }
});

const aura: Draw = (g, e) => add(g, () => {
  const home = e.hx - e.dir * 74;
  for (let i = 0; i < 12; i++) { const p = frac(rnd(i, 1) + e.t * 0.6); poly(g, alpha('#c8a890', 1 - p), home + (rnd(i, 2) - 0.5) * 340, -p * 190, home + (rnd(i, 2) - 0.5) * 340 + 13, -p * 190 - 9, home + (rnd(i, 2) - 0.5) * 340 + 18, -p * 190 + 8); }
  if (e.strike > 0.08) {
    const p = e.strike ** 1.5, [x, y] = [lerp(e.hx, e.tx, p), lerp(e.hy, e.ty, p)], r = 62 * e.size;
    for (let i = 0; i < 60; i++) { const q = rnd(i, 3), l = q * 420 * p; oval(g, alpha(e.pal[q < 0.12 ? 2 : q < 0.5 ? 1 : 0], 0.34 * (1 - q)), x - e.dir * l, y + (rnd(i, 4) - 0.5) * r * 2 * (1 - q * 0.6) + sin(e.t * 30 + i) * 6, r * (1 - q * 0.7) * 0.8, r * (1 - q) * 0.6); }
    oval(g, alpha('#ffffff', 0.85), x, y, r * 0.5);
    for (let k = 0; k < 3; k++) ring(g, alpha(e.pal[2], 0.8), 8, x - e.dir * k * 60, y, r * 0.4, r * (1.5 + k * 0.4));
  }
});

const thing: Draw = (g, e) => {
  const n = 1 + floor(e.cost / 2), flip = e.dir;
  add(g, () => glow(g, e.pal[1], e.x, e.y, 230 * e.size * e.grow, 0.55 * (1 - e.strike)));
  for (let i = n - 1; i >= 0; i--) {
    const a = e.t * 0.9 + (i / max(1, n - 1)) * TAU, main = i === 0, p = main ? e.strike ** 1.7 : ease(unit(e.strike * 1.8 - (i / n) * 0.8));
    const [sx, sy] = main ? [e.x, e.y + sin(e.t * 2) * 8] : [e.x + cos(a) * 215 * e.size, e.y + sin(a) * 105 * e.size];
    const [x, y] = [lerp(sx, e.tx, p), lerp(sy, e.ty + (main ? 0 : (rnd(i, 1) - 0.5) * 130), p) - sin(p * PI) * (main ? 60 : 150)];
    const s = (main ? 250 : 104) * e.size * e.grow * (main ? 1 + p * 0.25 : 1);
    if (p >= 1 && !main) continue;
    if (p > 0.03 && p < 1) add(g, () => { for (let k = 1; k < 7; k++) line(g, alpha(e.pal[1 + (k % 3)], 0.55), 8, x - flip * s * 0.3, y + (k - 3.5) * s * 0.12, x - flip * (s * 0.4 + k * 34 * p + 60), y + (k - 3.5) * s * 0.15 - p * 20); });
    stamp(g, e.name, x, y, s, main ? sin(e.t * 2.4) * 0.12 * (1 - p) + p * p * TAU * flip : p * 9 + sin(e.t * 3 + i) * 0.2);
  }
};

const word: Draw = (g, e) => {
  const list = letters(e.name), n = list.length, size = min(150, 640 / max(4, n)) * (0.75 + e.size * 0.35), step = size * 0.86;
  add(g, () => glow(g, e.pal[1], e.x, e.y, 300 * e.grow, 0.5 * (1 - e.strike)));
  list.forEach((c, i) => {
    const o = (i - (n - 1) / 2) * step, order = e.dir > 0 ? n - 1 - i : i, p = ease(unit(e.strike * 1.9 - (order / n) * 0.9));
    if (p >= 1 || !c.trim()) return;
    const [x, y] = [lerp(e.x + o, e.tx, p), lerp(e.y + (o / 300) ** 2 * 22 + sin(e.t * 3 + i * 0.7) * 9, e.ty + (rnd(i, 1) - 0.5) * 110, p) - sin(p * PI) * 90];
    if (p > 0.03) add(g, () => line(g, alpha(e.pal[1], 0.55), size * 0.35, x, y, x - e.dir * 120 * p, y - 20));
    letter(g, c, x, y, size * max(0.05, e.grow) * (1 + p * 0.3), sin(e.t * 2 + i) * 0.05 + p * 7 * e.dir, i % 2 ? e.pal[2] : e.pal[3], e.pal[0]);
  });
};

export const ANIME: Record<AnimeEffect, Draw> = { energy, spiral, spirit, slash, rush, clones, domain, seal, aura, thing, word };

/** Flames of willpower rise behind the body, so the fighter stays clear. */
export const drawFury = (g: Ctx, e: { t: number; pal: Env['pal'] }, x: number, size: number, strength: number) => {
  if (strength > 0.02) add(g, () => fury(g, e, x, 390 * size, 96 * size, 1.25 * strength));
};

/* ---------------- defences ---------------- */

type Hold = (g: Ctx, s: Guard) => void;
const front = (s: Guard, d = 96) => s.x + s.face * d;
const hitGlow = (s: Guard) => (s.hit ? 1 - s.hit : 0);

const blaze: Hold = (g, s) => add(g, () => { ring(g, alpha(s.pal[2], 0.8), 7 + hitGlow(s) * 14, s.x, MID, 145 * s.up, 165 * s.up); });
const push: Hold = (g, s) => add(g, () => { const x = front(s), h = 128 * s.size * ease(s.up); for (let k = 0; k < 4; k++) { g.lineCap = 'round'; ring(g, [alpha(s.pal[0], 0.7), s.pal[1], s.pal[2], '#ffffff'][k], [46, 32, 18, 8][k] * (1 + hitGlow(s) * 0.5), x - s.face * 60, MID, h * 0.62, h, s.face > 0 ? -1.3 : PI - 1.3, s.face > 0 ? 1.3 : PI + 1.3); } gather(g, s, x, MID, 40, 30); });

export const ANIME_GUARDS: Record<AnimeEffect, Hold> = {
  aura: blaze,
  spirit: blaze,
  energy: push,
  spiral: (g, s) => orb(g, s, front(s, 104), MID, 88 * s.size * ease(s.up) * (1 + hitGlow(s) * 0.2), s.pal[1] === '#8f7dff', /Rasenshuriken/.test(s.name)),
  slash: (g, s) => add(g, () => {
    for (let k = 0; k < 5; k++) { const swing = sin(s.t * 9 + k * 1.3) * 0.7; at(g, front(s, 30), MID, swing, s.face, 1, () => { crescent(g, alpha(s.pal[1 + (k % 2)], 0.6), 150 * s.up * s.size, 58, 26); crescent(g, '#ffffff', 138 * s.up * s.size, 58, 7); }); }
    if (s.hit) for (let i = 0; i < 20; i++) line(g, s.pal[3], 5 * (1 - s.hit), front(s), MID, front(s) + cos(i) * 260 * s.hit, MID + sin(i) * 260 * s.hit);
  }),
  rush: (g, s) => { for (let i = 0; i < 18; i++) { const p = frac(rnd(i, 1) + s.t * 3), a = (rnd(i, 2) - 0.5) * 2.1; fist(g, s, s.x + s.face * (50 + cos(a) * 96 * p), MID + sin(a) * 135 * p, (15 + rnd(i, 3) * 13) * s.up, s.face, 60 * p); } },
  clones: (g, s) => {
    if (!s.look) return;
    for (let i = 0; i < 4; i++) { const born = unit(s.up * 5 - i), x = s.x + s.face * (46 + (i % 2) * 54), y = i < 2 ? 0 : -112 - hitGlow(s) * 12; if (born < 1) puff(g, x, MID + y, born); if (born > 0.4) at(g, x - s.face * hitGlow(s) * 16, y, 0, s.face * 0.74, 0.74, () => drawFighter(g, s.look!, s.t + i, { guard: 1, light: s.pal[1] })); }
  },
  domain: (g, s) => {
    if (/Malevolent/.test(s.name)) { /* whatever comes near is cut, again and again */
      add(g, () => {
        glow(g, '#ff2030', front(s), MID, 230, 0.45 * s.up + hitGlow(s) * 0.5);
        for (let i = 0; i < 13; i++) { const q = frac(s.t * 2.6 + rnd(i, 1)), n = floor(s.t * 2.6 + rnd(i, 1)), a = [0.7, -0.6, 0.12, 1.35, -0.2][i % 5] + (rnd(i, n) - 0.5) * 0.5, [x, y] = [front(s, 70 + rnd(i, n + 1) * 110), MID + (rnd(i, n + 2) - 0.5) * 250], l = 125 * s.size * s.up * easeOut(q * 3); line(g, alpha('#ff3040', 0.8 * (1 - q)), 13, x - cos(a) * l, y - sin(a) * l, x + cos(a) * l, y + sin(a) * l); line(g, alpha('#ffffff', 1 - q), 5, x - cos(a) * l, y - sin(a) * l, x + cos(a) * l, y + sin(a) * l); }
      });
      return;
    }
    if (/Marble/.test(s.name)) { /* the nearest swords leave the ground and close ranks */
      add(g, () => glow(g, '#ff9a40', front(s), MID, 220, 0.4 * s.up + hitGlow(s) * 0.6));
      for (let i = 0; i < 11; i++) { const up = easeOut(s.up * 1.7 - i * 0.06), k = i % 2, x = front(s, 34 + i * 13) - s.face * hitGlow(s) * 18; at(g, x, lerp(60, k ? -34 : 6, up), s.face * (k ? 0.1 : -0.12) + sin(s.t * 3 + i) * 0.03, 1, 1, () => { poly(g, '#8a9ab8', -11, 0, -11, -196, 0, -226, 11, -196, 11, 0); poly(g, '#ffffff', -4, 0, -4, -196, 0, -216, 1, -196, 1, 0); line(g, '#ffc53d', 9, -24, -40, 24, -40); line(g, '#5a1c2a', 9, 0, -38, 0, -4); }); }
      return;
    }
    const r = 172 * s.size * ease(s.up);
    g.fillStyle = alpha('#04010e', 0.4); g.beginPath(); g.arc(s.x, MID, r, 0, TAU); g.fill();
    add(g, () => { circle(g, s.pal, s.x, MID, r, s.t, 1); ring(g, s.pal[2], 8 + hitGlow(s) * 16, s.x, MID, r); for (let i = 0; i < 30; i++) { const a = rnd(i, 1) * TAU + s.t * 0.3, d = r * (0.55 + rnd(i, 2) * 0.42); oval(g, s.pal[3], s.x + cos(a) * d, MID + sin(a) * d, 3); } });
  },
  seal: (g, s) => add(g, () => { for (let k = 0; k < 3; k++) circle(g, s.pal, front(s, 74 + k * 30), MID, (150 - k * 26) * s.size * ease(s.up * 1.6 - k * 0.25) * (1 + hitGlow(s) * 0.1), s.t * (k % 2 ? -1.4 : 1), 0.36, true); glow(g, s.pal[1], front(s), MID, 200, 0.35 + hitGlow(s) * 0.6); }),
  thing: (g, s) => {
    add(g, () => { glow(g, s.pal[1], front(s, 80), MID, 210, 0.5 * s.up + hitGlow(s) * 0.5); ring(g, alpha(s.pal[2], 0.8), 7, s.x, MID, 155 * s.up, 165 * s.up); });
    const bump = sin(hitGlow(s) * PI) * 0.2;
    for (let i = 0; i < 3; i++) stamp(g, s.name, front(s, 62), -300 * s.up + i * 92 + sin(s.t * 3 + i) * 6, 98 * s.up, sin(s.t * 2 + i) * 0.15);
    stamp(g, s.name, front(s, 118) - s.face * bump * 90, MID + 14, 210 * s.size * s.up * (1 + bump), 0);
  },
  word: (g, s) => {
    const list = letters(s.name), rows = max(1, Math.round(Math.sqrt(list.length / 3.6))), per = Math.ceil(list.length / rows), size = min(92, 270 / rows, 330 / per);
    add(g, () => glow(g, s.pal[1], front(s, 90), MID, 220, 0.5 * s.up + hitGlow(s) * 0.5));
    list.forEach((c, i) => { if (!c.trim()) return; const [cx, cy] = [(i % per) - (per - 1) / 2, floor(i / per) - (rows - 1) / 2], drop = 1 - easeOut(s.up * 1.6 - i * 0.03), fly = s.hit && s.blocked < 35 ? s.hit * s.hit * 420 * rnd(i, 1) : hitGlow(s) * 10; letter(g, c, front(s, 90) + cx * size * 0.9 - s.face * fly, MID + cy * size - drop * 400, size, sin(s.t * 2 + i) * 0.04 + (s.blocked < 35 ? s.hit * 4 * (rnd(i, 2) - 0.5) : 0), i % 2 ? s.pal[2] : s.pal[3], s.pal[0]); });
  },
};
