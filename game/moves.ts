import { circle, crescent, fist, gather, letter, orb, puff } from './anime.ts';
import { ATTACKS, clock } from './attacks.ts';
import { giant, STATURE } from './bodies.ts';
import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, lerp, line, max, min, mix, oval, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';
import { drawFighter, type Look } from './fighters.ts';
import { add, burst, type Draw, type Env, flames, rock, trail } from './flight.ts';

/* Signature moves that look the way they do in their shows and games. */

const hand = (e: Env) => [e.hx + e.dir * 26, e.hy] as const;
const RED = ['#a81414', '#ff4a1c', '#ffb02e', '#fff2b0'] as const;

/* ---------------- punches and kicks ---------------- */

/** A calm face, one ordinary fist, and the sky opens behind it. */
const serious: Draw = (g, e) => {
  const [hx, hy] = hand(e), p = unit((e.strike - 0.3) / 0.7) ** 2.2, x = lerp(hx, e.tx, p), y = lerp(hy, e.ty, p), s = lerp(20, 150 * e.size, ease(p * 1.2)) * e.grow;
  if (e.strike > 0.3) {
    add(g, () => { for (const [w, c] of [[2.3, '#ff3a2a'], [1.5, '#ffd84d'], [0.75, '#ffffff']] as const) poly(g, alpha(c, 0.6), hx - e.dir * 30, hy - 8, x, y - s * w, x, y + s * w, hx - e.dir * 30, hy + 8); });
    for (let i = 0; i < 44; i++) { const q = rnd(i, 1), up = i % 2 ? 1 : -1, open = s * (1.7 + rnd(i, 2) * 1.6) * unit(p * 3); oval(g, alpha(i % 3 ? '#ffffff' : '#c8d8f0', 0.8), lerp(hx - e.dir * 120, x + e.dir * 90, q), lerp(hy, y, q) + up * open * (0.35 + q * 0.75), 48 * (0.5 + rnd(i, 3)), 24); }
    add(g, () => { for (let k = 0; k < 6; k++) ring(g, alpha(k % 2 ? '#ffffff' : '#ffd84d', 0.8), 11, x - e.dir * k * 74 * p, y, s * 0.35, s * (1.25 + k * 0.2)); });
  } else add(g, () => ring(g, alpha('#ffffff', 0.6), 4, hx, hy, 26 + 8 * sin(e.t * 5)));
  if (e.hit) { /* it does not stop at the target */
    add(g, () => { const l = 1500 * easeOut(e.hit * 2.5), f = 1 - e.hit; poly(g, alpha('#ffffff', 0.9 * f), e.tx, e.ty - 95 * f, e.tx + e.dir * l, e.ty - 330, e.tx + e.dir * l, e.ty + 230, e.tx, e.ty + 95 * f); });
    for (let i = 0; i < 26; i++) rock(g, e.tx + e.dir * easeOut(e.hit) * rnd(i, 4) * 760, lerp(0, -330 * rnd(i, 5), sin(min(1, e.hit * 1.5) * PI)), 15 + rnd(i, 6) * 26, i + e.t * 5);
  }
  fist(g, e, x, y, s, e.dir, 200 * p);
};
const smash: Draw = (g, e) => {
  const hulk = /Hulk/.test(e.name), [hx, hy] = hand(e), p = e.strike ** 1.7, [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p) - (hulk ? sin(p * PI) * 230 : 0)], s = lerp(26, 100 * e.size, ease(p * 1.4)) * e.grow, beat = floor(e.t * 17);
  if (e.strike > 0.05) for (let i = 0; i < 26; i++) { const q = i / 25, w = s * (0.7 + q * 2.4); ring(g, alpha(hulk ? ['#1a7a34', '#46cc50', '#b8f04f'][i % 3] : ['#ff5a5a', '#ffd84d', '#5fd8ff', '#ffffff'][i % 4], 0.75), 9, lerp(x, hx, q * 0.95), lerp(y, hy, q * 0.95), w * 0.32, w, e.t * 15 + i, e.t * 15 + i + 3.9); }
  add(g, () => { glow(g, e.pal[1], x, y, s * 2.6, 0.8); if (!e.strike) gather(g, e, hx, hy, 30, 34); for (let k = 0; k < 7; k++) zap(g, k % 2 ? '#80ff90' : '#ffffff', 4, x, y, x + cos(rnd(k, beat) * TAU) * s * 2.3, y + sin(rnd(k, beat) * TAU) * s * 2, beat + k, 0.35, 1); });
  fist(g, hulk ? { pal: ['#3a1a5a', '#46cc50', '#b8f04f', '#ffffff'], look: { skin: '#5ac040' } } : e, x, y, s, e.dir, 170 * p);
  if (e.hit) for (let i = 0; i < 40; i++) { const q = easeOut(e.hit), a = -PI * rnd(i, 1); if (hulk) rock(g, e.tx + cos(a) * q * 330, -8 + sin(a) * q * 250 + e.hit * e.hit * 180, 18, i + e.t * 5); else line(g, alpha('#dff8ff', 1 - e.hit), 6, e.tx + (rnd(i, 2) - 0.5) * 420, -q * 620 * rnd(i, 3), e.tx + (rnd(i, 2) - 0.5) * 420, -q * 620 * rnd(i, 3) - 60); }
};
const blackFlash: Draw = (g, e) => {
  const [hx, hy] = hand(e), p = e.strike ** 1.9, [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)], beat = floor(e.t * 20), s = lerp(24, 74 * e.size, p) * e.grow;
  const crackle = (r: number, n: number) => { for (let k = 0; k < n; k++) { const a = rnd(k, beat) * TAU, b = a + (rnd(k, beat + 1) - 0.5); zap(g, '#ff1a38', 17, x, y, x + cos(b) * r, y + sin(b) * r, beat + k, 0.35, 2); zap(g, '#0a0006', 9, x, y, x + cos(b) * r, y + sin(b) * r, beat + k, 0.35, 2); } };
  add(g, () => glow(g, '#ff1a38', x, y, s * 3, 0.7)); crackle(s * (1.7 + p), 5); fist(g, e, x, y, s, e.dir, 210 * p); if (e.hit) crackle(330 * easeOut(e.hit * 3), 15);
};
const uppercut: Draw = (g, e) => {
  const [hx, hy] = hand(e), run = ease(e.strike * 1.8), rise = ease(unit(e.strike * 2 - 1)), x = lerp(hx, e.tx, run), y = lerp(lerp(hy, -40, run), -330, rise), s = 52 * e.size * e.grow;
  add(g, () => { for (let i = 0; i < 46 * unit(e.strike * 4); i++) { const q = i / 46, h = lerp(0, y, q), a = q * 11 - e.t * 9; oval(g, alpha(RED[1 + (i % 3)], 0.8), x + cos(a) * (62 - q * 26), h + sin(a) * 13, 21 * (1.2 - q * 0.5)); } glow(g, '#ff7a1c', x, y, s * 3, 0.8); });
  at(g, x, y, e.dir * lerp(0, -PI / 2, ease(e.strike * 2.4 - 0.5)), 1, 1, () => fist(g, e, 0, 0, s, e.dir, 90)); flames(g, { ...e, pal: RED }, x, y, s * 0.6, 20);
};
/** An arm of rubber: it stretches from the shoulder to the target. */
const stretch: Draw = (g, e) => {
  const gear = /Fifth/.test(e.name), [hx, hy] = hand(e), p = ease(unit((e.strike - 0.18) * 1.3)), back = e.strike && e.strike < 0.18 ? ease(e.strike / 0.18) : 0, home = hx - e.dir * 80, [x, y] = [p ? lerp(hx, e.tx, p) : hx - e.dir * back * 190, lerp(hy, e.ty, p) - (gear ? sin(p * PI) * 110 : 0)], s = (gear ? lerp(30, 170, ease(p * 1.2)) : lerp(26, 58, p)) * e.size * e.grow, skin = gear ? '#ffffff' : '#ffd0a8';
  if (gear) for (let i = 0; i < 20; i++) { const a = PI * 0.7 + (i / 19) * PI * 1.7; oval(g, i % 2 ? '#ffffff' : '#e8dcff', home + cos(a) * 92 * e.grow, -190 + sin(a) * 78 * e.grow + sin(e.t * 3 + i) * 4, 21); }
  g.lineCap = 'round'; for (const [w, c] of [[1, '#2a1030'], [0.8, skin], [0.28, '#ffffff']] as const) curve(g, c, (gear ? 40 : 26) * w * e.size, home, hy - 4, (home + x) / 2, (hy + y) / 2 + sin(e.t * 16) * 26 * (1 - p), x, y);
  if (!gear) { add(g, () => glow(g, '#ff7a1c', x, y, s * 2.7, 0.9)); trail(g, { ...e, pal: RED }, x, y, s * 1.4, 170, e.dir > 0 ? PI : 0, 40); } else if (p) add(g, () => { for (let k = 0; k < 5; k++) ring(g, alpha(k % 2 ? '#ffffff' : '#ffd84d', 0.7), 9, x - e.dir * k * 50, y, s * 0.3, s * (1.1 + k * 0.12)); });
  fist(g, gear ? { pal: ['#e8dcff', '#ffffff', '#ffd84d', '#ffffff'] } : { pal: RED }, x, y, s, e.dir, 0); if (!gear) flames(g, { ...e, pal: RED }, x, y, s * 0.8, 26);
  if (e.hit) burst(g, gear ? ['#b868ff', '#ffd84d', '#ffffff', '#ffffff'] : RED, e.tx + e.dir * (gear ? 0 : 110), e.ty, (gear ? 330 : 230) * e.size, e.hit * 1.3, 5);
};
const gates: Draw = (g, e) => { const x = e.hx - e.dir * 74; for (let i = 0; i < 40; i++) { const q = frac(rnd(i, 1) + e.t * 1.2); oval(g, alpha(i % 2 ? '#ff5a4a' : '#ffd0c0', 0.5 * (1 - q)), x + (rnd(i, 2) - 0.5) * 130, -q * 370, 15 + q * 30); } ATTACKS.dragon(g, { ...e, pal: ['#8a0c14', '#ff2a2a', '#ff9a50', '#fff0c0'], size: e.size * 1.15 }); };
const ghostly = (c: string): Look => ({ name: '', moves: ['', '', ''], hair: 'long', tint: '#1c1030', skin: mix(c, '#ffffff', 0.35), eye: '#ffffff', coat: c, trim: '#ffd84d', legs: mix(c, '#1c1030', 0.4), boots: '#ffd84d' });
/** A guardian spirit leaps out of its user and punches too fast to count. */
const stand: Draw = (g, e) => {
  const p = ease(e.strike * 2.4), x = lerp(e.hx - e.dir * 10, e.tx - e.dir * 150, p);
  add(g, () => glow(g, '#a050ff', x, -140, 250 * e.grow, 0.7));
  g.save(); g.globalAlpha *= 0.9 * e.grow; at(g, x, -26 + sin(e.t * 3) * 6, 0, e.dir * 1.12, 1.12, () => drawFighter(g, ghostly('#7a4ae0'), e.t, { cast: 0.6 + 0.4 * (e.strike ? Math.abs(sin(e.t * 26)) : 0), light: '#b868ff' })); g.restore();
  if (e.strike > 0.36 && !e.hit) for (let i = 0; i < 18; i++) { const q = frac(rnd(i, 1) + e.t * 3.4); fist(g, { pal: ['#3a1a90', '#9a60ff', '#d8b8ff', '#ffffff'] }, lerp(x + e.dir * 60, e.tx, q), e.ty + (rnd(i, floor(e.t * 3.4 + rnd(i, 1))) - 0.5) * 210, 19 + rnd(i, 3) * 15, e.dir, 90 * q); }
  if (e.strike > 0.4 && e.hit < 0.6) letter(g, 'ORA', e.tx + (rnd(1, floor(e.t * 8)) - 0.5) * 230, e.ty - 150 - rnd(2, floor(e.t * 8)) * 90, 52, (rnd(3, floor(e.t * 8)) - 0.5) * 0.6, '#ffd84d', '#3a1a90');
};
const rushBy: Draw = (g, e) => { /* the caster is suddenly behind the target */
  if (!e.look) return;
  const lightning = /Thunder/.test(e.name), home = e.hx - e.dir * 74, p = unit((e.strike - 0.35) * 3.4), x = lerp(home, e.tx + e.dir * 150, p), beat = floor(e.t * 16), c = lightning ? '#ffe84d' : '#dff8ff', n = lightning ? 4 : 7;
  for (let i = n; i > 0; i--) { const q = p - i * 0.13, a = e.t * 5 + i * 2.1; if (e.strike < 0.35 ? !lightning : q > 0 && !e.hit) { g.save(); g.globalAlpha *= 0.42; at(g, e.strike < 0.35 ? home + e.dir * (46 + sin(a) * 90 + i * 11) : lerp(home, e.tx + e.dir * 150, q), 0, 0, e.dir * 0.9, 0.9, () => drawFighter(g, e.look!, e.t + i, { cast: 1, light: c })); g.restore(); } }
  if (p && e.hit < 0.8) at(g, x, 0, 0, e.dir * 0.92, 0.92, () => drawFighter(g, e.look!, e.t, { cast: 1, light: c }));
  add(g, () => {
    if (e.strike < 0.35) { glow(g, c, e.hx, e.hy, 110 * e.grow, 0.7); if (lightning) for (let k = 0; k < 6; k++) zap(g, k % 2 ? '#ffffff' : c, 4, home, -110, home + (rnd(k, beat) - 0.5) * 240, -rnd(k, beat + 1) * 270, beat + k, 0.3, 1); }
    else { const pts = [home, -130]; for (let k = 1; k < 7; k++) pts.push(lerp(home, x, k / 6), -130 + (lightning ? (k % 2 ? -72 : 60) * (k < 6 ? 1 : 0) : 0)); g.lineJoin = 'miter'; for (const [w, col] of [[30, c], [11, '#ffffff']] as const) line(g, alpha(col, 1 - e.hit), w * (1 - e.hit * 0.7), ...pts); if (p > 0.6) for (let k = 0; k < (lightning ? 1 : 5); k++) line(g, alpha('#ffffff', 1 - e.hit), 15 * (1 - e.hit), e.tx - 130, e.ty - 90 + k * 40, e.tx + 130, e.ty + 60 - k * 46); }
  });
};

/* ---------------- energy ---------------- */

const waveBall: Draw = (g, e) => {
  const [hx, hy] = hand(e), p = ease(e.strike), [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)], r = 50 * e.size * e.grow;
  if (!e.strike) add(g, () => gather(g, e, x, y, r, 34)); else for (let i = 0; i < 40; i++) { const q = rnd(i, 1); line(g, alpha(e.pal[1 + (i % 3)], 0.8 * (1 - q)), 11 * (1 - q) + 2, x - e.dir * q * 260 * min(1, p * 4), y + (rnd(i, 2) - 0.5) * r * 2 * (1 - q * 0.4) + sin(e.t * 18 + i) * 7, x - e.dir * (q * 260 + 44) * min(1, p * 4), y + (rnd(i, 2) - 0.5) * r * 2 * (1 - q)); }
  add(g, () => glow(g, e.pal[1], x, y, r * 3, 0.9)); oval(g, e.pal[1], x, y, r * 1.1, r); oval(g, e.pal[2], x + e.dir * r * 0.15, y, r * 0.8); oval(g, '#ffffff', x + e.dir * r * 0.25, y, r * 0.5);
  for (let k = 0; k < 3; k++) ring(g, '#ffffff', 5, x, y, r * (0.6 + k * 0.2), r * 0.98, e.t * 12 + k * 2, e.t * 12 + k * 2 + 2);
};
const volley: Draw = (g, e) => { const [hx, hy] = hand(e), n = 6 + e.cost; add(g, () => { glow(g, e.pal[1], hx, hy, 100 * e.grow, 0.9); oval(g, '#ffffff', hx, hy, 19 * e.grow); for (let i = 0; i < n; i++) { const p = unit(e.strike * 2 - (i / n)); if (p <= 0 || p >= 1) continue; const [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty + (rnd(i, 1) - 0.5) * 150, p) + sin(p * PI) * (rnd(i, 2) - 0.5) * 210]; line(g, alpha(e.pal[1], 0.7), 24, x - e.dir * 90 * p, y, x, y); glow(g, e.pal[2], x, y, 60, 0.9); oval(g, '#ffffff', x, y, 17 * e.size); } }); for (let i = 0; i < n; i++) burst(g, e.pal, e.tx + (rnd(i, 3) - 0.5) * 130, e.ty + (rnd(i, 1) - 0.5) * 150, 72, unit((e.strike * 2 - i / n - 1) * 2 + e.hit * 0.7), i); };
/** Red pushes, blue pulls; together they erase. */
const purple: Draw = (g, e) => {
  const [hx, hy] = hand(e), m = e.strike ? 1 : ease(e.grow * 1.25 - 0.25) * (0.5 + 0.5 * cos(e.t * 1.6)), p = e.strike ** 1.5, r = 56 * e.size * e.grow, a = e.t * 5, d = lerp(120, 0, m) * e.size;
  const [x, y] = [lerp(hx + e.dir * 40, e.tx, p), lerp(hy - 20, e.ty, p)], R = r * (1.35 + p * 1.1);
  if (p > 0) { poly(g, '#05000c', hx, hy - 26, x, y - R, x, y + R, hx, hy + 26); add(g, () => { for (const k of [-1, 1]) line(g, '#c060ff', 9, hx, hy + k * 26, x, y + k * R); for (let i = 0; i < 26; i++) { const q = rnd(i, 1); line(g, alpha('#e0a0ff', 0.8), 3, lerp(hx, x, q), lerp(hy, y, q) + (rnd(i, 2) - 0.5) * R * 1.8 * q, lerp(hx, x, q) + e.dir * 60, lerp(hy, y, q) + (rnd(i, 2) - 0.5) * R * 1.8 * q); } }); }
  if (m < 0.96) for (const [c, k] of [['#ff2a3a', 1], ['#2a6aff', -1]] as const) { const [bx, by] = [x + cos(a) * d * k, y + sin(a) * d * 0.5 * k]; add(g, () => { glow(g, c, bx, by, r * 2.4, 0.9); for (let i = 0; i < 9; i++) { const b = i * 0.7 + e.t * 3 * k, q = frac(rnd(i, 3) + e.t * 1.5), w = r * (k > 0 ? 1 + q * 1.4 : 2.4 - q * 1.4); line(g, alpha(c, k > 0 ? 1 - q : q), 4, bx + cos(b) * w, by + sin(b) * w, bx + cos(b + 0.2) * w * 1.1, by + sin(b + 0.2) * w * 1.1); } }); oval(g, c, bx, by, r * 0.62); oval(g, '#ffffff', bx, by, r * 0.27); }
  else { const beat = floor(e.t * 16); add(g, () => { glow(g, '#a040ff', x, y, R * 2.6, 0.9); for (let k = 0; k < 7; k++) zap(g, '#f0c0ff', 5, x, y, x + cos(rnd(k, beat) * TAU) * R * 1.8, y + sin(rnd(k, beat) * TAU) * R * 1.8, beat + k, 0.35, 1); }); oval(g, '#5a10c0', x, y, R); oval(g, '#a040ff', x - R * 0.08, y - R * 0.08, R * 0.8); oval(g, '#f0c8ff', x - R * 0.14, y - R * 0.14, R * 0.42); }
};
const killRay: Draw = (g, e) => { const [hx, hy] = hand(e), n = 5; for (let i = 0; i < n; i++) { const born = unit(e.grow * 1.6 - i * 0.12), x = hx + e.dir * (20 + (i % 2) * 34), y = hy + (i - 2) * 54, p = unit(e.strike * 3 - 0.5 - i * 0.24); circle(g, e.pal, x, y, 34 * born * e.size, e.t * (i % 2 ? -1 : 1), 0.4, true); if (p) add(g, () => { const [tx, ty] = [lerp(x, e.tx + e.dir * 90, p), lerp(y, e.ty + (i - 2) * 9, p)]; line(g, alpha('#6a6aff', 0.9 * (1 - e.hit)), 19, x, y, tx, ty); line(g, alpha('#ffffff', 1 - e.hit), 7, x, y, tx, ty); }); } };
const heatRay: Draw = (g, e) => { const x0 = e.hx - e.dir * 58, p = unit(e.strike * 2.6 - 0.3); add(g, () => { for (const k of [-5, 7]) { const [x, y] = [x0 + k, -186], [tx, ty] = [lerp(x, e.tx, p), lerp(y, e.ty + k, p)]; glow(g, '#ff2010', x, y, 60 * e.grow + 26 * p, 1); oval(g, '#ffffff', x, y, 7 * e.grow); if (p) { line(g, alpha('#ff1a10', 0.7), 23 + sin(e.t * 50) * 4, x, y, tx, ty); line(g, '#ff8a50', 11, x, y, tx, ty); line(g, '#ffffff', 4.5, x, y, tx, ty); glow(g, '#ff6a30', tx, ty, 100, 0.9); } } if (p >= 1) for (let i = 0; i < 26; i++) { const a = rnd(i, floor(e.t * 20)) * TAU; line(g, '#ffd060', 4, e.tx + cos(a) * 24, e.ty + sin(a) * 24, e.tx + cos(a) * 110, e.ty + sin(a) * 110); } }); };
const saw: Draw = (g, e) => {
  const tiara = /Tiara/.test(e.name), p = ease(e.strike), [x, y] = [lerp(e.hx + e.dir * 10, e.tx + e.dir * 60, p), lerp(e.hy - 90, e.ty - 40, p) - sin(p * PI) * 40], r = 78 * e.size * e.grow, C = tiara ? ['#c08a10', '#ffd84d', '#fff4b0'] : e.pal;
  add(g, () => { glow(g, C[1], x, y, r * 2, 0.8); if (e.strike) for (let k = 1; k < 7; k++) ring(g, alpha(C[1], 0.6 - k * 0.08), 7, x - e.dir * k * 32 * p, y, r, r * 0.25); });
  at(g, x, y, -0.12 * e.dir, r, r * 0.3, () => at(g, 0, 0, e.t * 24, 1, 1, () => { for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU; poly(g, C[2], cos(a) * 0.92, sin(a) * 0.92, cos(a + 0.22) * 1.2, sin(a + 0.22) * 1.2, cos(a + 0.3) * 0.92, sin(a + 0.3) * 0.92); } oval(g, C[1], 0, 0, 1); oval(g, '#ffffff', 0, 0, 0.74); if (tiara) { oval(g, '#ffd84d', 0, 0, 0.62); oval(g, '#ff3060', 0.72, 0, 0.17, 0.3); } else for (let k = 0; k < 3; k++) line(g, C[1], 0.07, 0, 0, cos(k * 2.09) * 0.8, sin(k * 2.09) * 0.8); }));
  if (tiara) for (let i = 0; i < 26; i++) { const q = rnd(i, 1); at(g, lerp(e.hx, x, q), lerp(e.hy, y, q) + (rnd(i, 2) - 0.5) * 80, e.t * 4 + i, 11, 11, () => poly(g, i % 2 ? '#fff4b0' : '#ff9fd8', 0, -1, 0.25, -0.25, 1, 0, 0.25, 0.25, 0, 1, -0.25, 0.25, -1, 0, -0.25, -0.25)); }
};

/* ---------------- swords ---------------- */

const moonFang: Draw = (g, e) => {
  const [hx, hy] = hand(e), p = ease(unit(e.strike * 1.25 - 0.18)), [x, y] = [lerp(hx, e.tx, p), lerp(hy - 40, e.ty - 30, p)], big = lerp(80, 235, p) * e.size;
  if (e.strike < 0.5) at(g, hx - e.dir * 14, hy + 8, e.dir * (-1.4 + ease(e.strike * 5) * 2.1), e.dir * e.grow, e.grow, () => { poly(g, '#0c0610', 0, -9, 145, -15, 172, 2, 140, 13, 0, 9); poly(g, e.pal[1], 0, 9, 140, 13, 172, 2, 140, 6, 0, 4); poly(g, '#e8e0f0', -10, -6, 0, -6, 0, 6, -10, 6); line(g, '#ffffff', 9, -44, 0, -8, 0); });
  if (e.strike > 0.14 && p < 1) { for (let k = 4; k >= 0; k--) at(g, x - e.dir * k * 38 * p, y, -0.12 * e.dir, e.dir, 1, () => { crescent(g, alpha(e.pal[1], k ? 0.35 : 1), big * (1 - k * 0.07), big * 0.46, big * 0.42); if (!k) { crescent(g, '#08020c', big * 0.9, big * 0.45, big * 0.27); crescent(g, e.pal[3], big * 0.98, big * 0.47, big * 0.05); } }); for (let i = 0; i < 26; i++) { const q = rnd(i, 1); line(g, alpha(i % 2 ? e.pal[1] : '#08020c', 0.8), 6, x - e.dir * q * 210, y + (rnd(i, 2) - 0.5) * big * 1.5, x - e.dir * (q * 210 + 70), y + (rnd(i, 2) - 0.5) * big * 1.5); } }
  if (e.hit) { const l = 420 * easeOut(e.hit * 4), w = 34 * (1 - e.hit); for (const [c, z] of [[e.pal[1], 1.7], ['#08020c', 1]] as const) line(g, c, w * z, e.tx - 60 * e.dir, e.ty - l, e.tx + 50 * e.dir, e.ty + l * 0.7); }
};
/** A style of the sword in which the blade paints water, fire or the sun. */
const breathing = (kind: 'water' | 'flame' | 'sun'): Draw => (g, e) => {
  const [hx, hy] = hand(e), C = kind === 'water' ? ['#0a2a80', '#1f86ff', '#a0ecff', '#ffffff'] : RED, p = ease(e.strike * 1.1);
  if (e.strike < 0.7) at(g, hx - e.dir * 14, hy + 8, e.dir * (-0.9 + ease(e.strike * 5) * 1.6), e.dir * e.grow, e.grow, () => { poly(g, kind === 'water' ? '#5aa0e0' : '#e04030', 0, -5, 128, -8, 150, 0, 128, 5, 0, 5); poly(g, '#ffffff', 0, -5, 128, -8, 150, 0, 0, 0); poly(g, '#ffc53d', -5, -15, 3, -15, 3, 15, -5, 15); });
  const n = 40, loops = kind === 'sun' ? 3 : 1.6, path = (q: number) => { const a = q * TAU * loops + (kind === 'sun' ? e.t * 3 : 0), w = kind === 'sun' ? 120 : 92; return [lerp(hx, e.tx, q) + cos(a) * w * 0.5 * sin(q * PI), lerp(hy, e.ty, q) + sin(a) * w * sin(q * PI) - (kind === 'flame' ? sin(q * PI) * 60 : 0)] as const; };
  if (!e.strike) { const paint = () => { for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + e.t * 3, r = 92 * e.size * e.grow; oval(g, alpha(C[1 + (i % 3)], 0.8), hx + e.dir * 30 + cos(a) * r, hy - 20 + sin(a) * r * 0.8, 12 + (i % 4) * 5); } }; if (kind === 'water') paint(); else add(g, paint); return; }
  const from = max(0, p - 0.75), stroke = () => { for (let k = 0; k < 4; k++) { const pts: number[] = []; for (let i = 0; i <= n; i++) { const [a, b] = path(lerp(from, p, i / n)); pts.push(a, b + (k - 1.5) * 9 + sin(i * 0.8 - e.t * 13 + k) * 5); } g.lineCap = g.lineJoin = 'round'; line(g, alpha(C[k], kind === 'water' ? 1 : 0.8), [58, 40, 21, 7][k] * e.size, ...pts); } };
  if (kind === 'water') stroke(); else add(g, stroke);
  const [x, y] = path(p), [x2, y2] = path(max(0, p - 0.03)), a = atan2(y - y2, x - x2);
  if (kind === 'water') { for (let i = 0; i < 26; i++) { const [sx, sy] = path(lerp(from, p, rnd(i, 1))); oval(g, '#ffffff', sx + (rnd(i, 2) - 0.5) * 80, sy - rnd(i, 3) * 60, 4 + rnd(i, 4) * 8); } at(g, x, y, a, 48 * e.size, 48 * e.size * (cos(a) < 0 ? -1 : 1), () => { poly(g, '#0a2a80', -0.7, -0.6, 0.2, -0.75, 1.3, -0.3, 1.35, 0, 0.3, 0.1, 1.05, 0.35, 0.8, 0.6, -0.5, 0.6); poly(g, '#5fd8ff', -0.6, -0.45, 0.2, -0.6, 1.2, -0.25, 0.3, -0.05, -0.5, 0.3); poly(g, '#ffffff', 0.1, -0.5, 0.45, -0.38, 0.2, -0.3); for (const k of [0, 0.35]) line(g, '#ffffff', 0.11, -0.3 - k, -0.6, -1 - k, -1.05); for (let k = 0; k < 4; k++) poly(g, '#ffffff', 0.4 + k * 0.2, 0, 0.5 + k * 0.2, 0.22, 0.58 + k * 0.2, 0); }); }
  else { flames(g, { ...e, pal: RED }, x, y, (kind === 'sun' ? 74 : 92) * e.size, 40); if (kind === 'sun') add(g, () => { for (let k = 0; k < 16; k++) { const b = (k / 16) * TAU + e.t * 4; poly(g, alpha('#ffb02e', 0.7), x + cos(b - 0.12) * 62, y + sin(b - 0.12) * 62, x + cos(b) * 132, y + sin(b) * 132, x + cos(b + 0.12) * 62, y + sin(b + 0.12) * 62); } ring(g, '#fff2b0', 11, x, y, 62); }); }
};
const cuts = (g: Ctx, e: Env, x: number, y: number, w: number, h: number, n: number, from: number, c: string) => add(g, () => { for (let i = 0; i < n; i++) { const p = unit((e.strike + e.hit * 0.6 - from - (i / n) * (1 - from)) * 9); if (!p) continue; const a = [0.7, -0.6, 0.12, 1.35, -0.2][i % 5] + (rnd(i, 1) - 0.5) * 0.4, [cx, cy] = [x + (rnd(i, 2) - 0.5) * w, y + (rnd(i, 3) - 0.5) * h], l = 230 * p, f = 1 - e.hit; line(g, alpha(c, 0.7 * f), 13, cx - cos(a) * l, cy - sin(a) * l, cx + cos(a) * l, cy + sin(a) * l); line(g, alpha('#ffffff', f), 5, cx - cos(a) * l, cy - sin(a) * l, cx + cos(a) * l, cy + sin(a) * l); } });
const dismantle: Draw = (g, e) => { const [hx, hy] = hand(e); add(g, () => { for (let k = 0; k < 5; k++) { const a = e.t * 2 + k * 1.26, r = 42 * e.grow; line(g, alpha('#ffffff', 0.9), 3, hx + cos(a) * r, hy + sin(a) * r, hx - cos(a + 0.7) * r, hy - sin(a + 0.7) * r); } glow(g, e.pal[1], hx, hy, 80 * e.grow, 0.6); }); cuts(g, e, e.tx + e.dir * 30, e.ty, 150, 190, 17, 0.3, '#ff4060'); };
const threeSwords: Draw = (g, e) => { for (const k of [-1, 0, 1]) { const p = ease(e.strike), [x, y] = [lerp(e.hx - e.dir * 20, e.tx, p), lerp(e.hy + k * 34, e.ty + k * 40 * (1 - p), p)]; add(g, () => { if (e.strike) for (let i = 0; i < 9; i++) ring(g, alpha(['#46cc50', '#b8f04f', '#ffffff'][k + 1], 0.55), 7, x - e.dir * i * 26 * p, y, 20, 66, e.t * 14 + i * 0.7 + k * 2, e.t * 14 + i * 0.7 + k * 2 + 2.5); }); at(g, x, y, e.dir * (k * 0.5 + sin(e.t * 2) * 0.06), e.dir * 78 * e.size * e.grow, 78 * e.size * e.grow, () => { poly(g, '#94aed0', -0.3, -0.07, 1.4, -0.09, 1.6, 0.05, 1.35, 0.1, -0.3, 0.08); poly(g, '#ffffff', -0.3, -0.07, 1.4, -0.09, 1.6, 0.05, -0.3, 0.01); poly(g, '#ffc53d', -0.4, -0.2, -0.28, -0.2, -0.28, 0.2, -0.4, 0.2); line(g, ['#ffffff', '#1a1a24', '#a01c2c'][k + 1], 0.15, -0.4, 0, -0.95, 0); }); } cuts(g, e, e.tx, e.ty, 20, 30, 3, 0.8, '#46cc50'); };
const saber: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.hx, e.tx - e.dir * 50, p), lerp(e.hy - 10, e.ty, p)], a = e.dir * (-1.1 + (e.strike ? p * 15.4 : sin(e.t * 2) * 0.12)), c = e.pal[1];
  add(g, () => { if (e.strike > 0.02 && e.strike < 1) for (let k = 1; k < 9; k++) { const b = a - e.dir * k * 0.17; line(g, alpha(c, 0.5 - k * 0.05), 19, x, y, x + cos(b) * 190 * e.size * e.dir, y + sin(b) * 190 * e.size * e.dir); } const l = 190 * e.size * e.grow, [bx, by] = [x + cos(a) * l * e.dir, y + sin(a) * l * e.dir]; g.lineCap = 'round'; line(g, alpha(c, 0.45), 40, x, y, bx, by); line(g, c, 21, x, y, bx, by); line(g, '#ffffff', 11, x, y, bx, by); glow(g, c, (x + bx) / 2, (y + by) / 2, 170, 0.6); });
  line(g, '#5a6070', 13, x, y, x - cos(a) * 44 * e.dir, y - sin(a) * 44 * e.dir); if (e.hit) cuts(g, { ...e, strike: 1 }, e.tx, e.ty, 10, 10, 2, 0.2, c);
};

/* ---------------- pressure, spirits, worlds ---------------- */

const conqueror: Draw = (g, e) => {
  const home = e.hx - e.dir * 74, far = Math.abs(e.tx - home) + 130, beat = floor(e.t * 15), r = lerp(110 * e.grow, far, ease(e.strike));
  for (let k = 0; k < 4; k++) { const q = frac(k / 4 + e.t * 0.9); ring(g, alpha(k % 2 ? '#0a0208' : '#c01030', (1 - q) * 0.9), 17, home, -110, r * (0.4 + q * 0.7), r * (0.4 + q * 0.7) * 0.62); }
  for (let k = 0; k < 9; k++) { const a = -PI * rnd(k, beat), [bx, by] = [home + cos(a) * r, -110 + sin(a) * r * 0.75], c = e.strike ? 1 : 0.6; zap(g, alpha('#ff1a38', c), 15, home, -130, bx, by, beat + k, 0.3, 2); zap(g, '#12000a', 7, home, -130, bx, by, beat + k, 0.3, 2); }
  if (e.strike > 0.5) for (let i = 0; i < 9; i++) line(g, alpha('#12000a', 0.7), 6, e.tx + (i - 4) * 38, -330, e.tx + (i - 4) * 38, -330 + 300 * unit(e.strike * 3 - 1.6)); /* a weight on the shoulders */
};
const warrior: Draw = (g, e) => {
  const home = e.hx - e.dir * 74, p = ease(e.strike * 1.15), x = lerp(home, e.tx - e.dir * 240, p), s = 1.75 * e.size * easeOut(e.grow), cut = ease(unit(e.strike * 3 - 1.8)), C = ['#3a1a90', '#7a4aff', '#c8a0ff', '#ffffff'];
  if (s < 0.05) return;
  add(g, () => { glow(g, C[1], x, -210, 370 * s * 0.6, 0.55); flames(g, { ...e, pal: ['#3a1a90', '#5a30d0', '#8a60ff', '#c8a0ff'] }, x, -90, 130 * s, 34); });
  g.save(); g.globalAlpha *= 0.86;
  at(g, x, 0, 0, e.dir * s, s, () => { g.lineCap = 'round'; for (const [w, c] of [[17, C[0]], [9, C[1]], [3, C[2]]] as const) { line(g, c, w, 0, -30, 0, -178); for (let k = 0; k < 5; k++) for (const d of [-1, 1]) curve(g, c, w * 0.8, 0, -160 + k * 24, d * (70 - k * 5), -168 + k * 24, d * (44 - k * 5), -130 + k * 25); line(g, c, w * 1.4, -50, -178, 50, -178); line(g, c, w * 1.3, 50, -178, lerp(74, 108, cut), lerp(-230, -132, cut)); line(g, c, w * 1.3, -50, -178, -78, -128, -52, -92); } poly(g, C[0], -31, -196, -40, -256, 0, -278, 40, -256, 31, -196, 0, -180); poly(g, C[1], -24, -200, -32, -250, 0, -268, 32, -250, 24, -200, 0, -188); for (const d of [-1, 1]) poly(g, C[1], d * 28, -250, d * 58, -306, d * 12, -266); for (const d of [-9, 15]) oval(g, '#ffe84d', d, -232, 7, 5); for (let k = 0; k < 5; k++) line(g, '#ffffff', 2.5, -12 + k * 7, -210, -12 + k * 7, -198);
    at(g, lerp(74, 108, cut), lerp(-230, -132, cut), lerp(-1.1, 0.75, cut), 1, 1, () => { poly(g, C[1], 0, -9, 180, -20, 222, 0, 180, 9, 0, 9); poly(g, '#ffffff', 0, -4, 180, -11, 222, 0, 0, 0); }); });
  g.restore(); if (cut) add(g, () => ring(g, alpha('#c8a0ff', cut * (1 - e.hit)), 30, x, -190, 330 * e.size, 330 * e.size, e.dir > 0 ? -1 : PI - 0.8, e.dir > 0 ? 0.8 : PI + 1));
};
const foxTails: Draw = (g, e) => {
  const s = 1.15 * e.size * easeOut(e.grow), x = e.x - e.dir * 60, charge = unit(e.strike * 3), p = ease(unit(e.strike * 1.7 - 0.6)), C = ['#8a2408', '#f0681c', '#ffb050', '#1a0608'];
  if (s < 0.05) return;
  add(g, () => glow(g, '#ff5a1c', x, -150 * s, 330 * s, 0.6));
  at(g, x, 0, 0, e.dir * s, s, () => { g.lineCap = 'round'; for (const [w, c] of [[34, C[0]], [25, C[1]]] as const) for (let k = 0; k < 9; k++) { const a = -2.75 + k * 0.19, l = 235 + (k % 3) * 22, w2 = sin(e.t * 2.4 + k) * 18; curve(g, c, w, -46, -70, -46 + cos(a) * l * 0.6 - 26, -70 + sin(a) * l * 0.5 + w2, -46 + cos(a) * l, -70 + sin(a) * l + w2); if (c === C[1]) oval(g, C[2], -46 + cos(a) * l, -70 + sin(a) * l + w2, 13); }
    oval(g, C[0], -10, -66, 72, 58); oval(g, C[1], -8, -70, 66, 52); for (const k of [10, 46]) { line(g, C[1], 25, k, -44, k + 7, -8); for (let f = 0; f < 3; f++) poly(g, '#fff0d8', k + 4 + f * 8, -10, k + 14 + f * 8, 3, k - 1 + f * 8, 0); }
    const open = 0.15 + charge * 0.4; at(g, 60, -132, open, 1, 1, () => { poly(g, C[0], -10, 0, 74, 0, 66, 18, 0, 24); for (let k = 0; k < 6; k++) poly(g, '#ffffff', 22 + k * 8, 1, 26 + k * 8, -10, 30 + k * 8, 1); });
    for (const k of [0, 24]) poly(g, k ? C[1] : C[0], 6 + k, -176, -28 + k, -262, 40 + k, -192); poly(g, C[1], 2, -120, 4, -178, 44, -196, 82, -172, 142, -146, 140, -130, 62, -126); poly(g, C[2], 44, -190, 82, -170, 138, -146, 70, -148); poly(g, C[3], 50, -172, 96, -156, 84, -148, 58, -154); oval(g, '#ff2020', 74, -159, 9, 7); line(g, '#ffffff', 2.5, 74, -165, 74, -153); for (let k = 0; k < 7; k++) poly(g, '#ffffff', 72 + k * 9, -130, 77 + k * 9, -116, 81 + k * 9, -130); oval(g, C[3], 141, -146, 6); });
  const [mx, my] = [x + e.dir * 190 * s, -140 * s], [bx, by] = [lerp(mx, e.tx, p), lerp(my, e.ty, p)], r = 62 * e.size * charge; if (r > 2) { add(g, () => { glow(g, '#d020ff', bx, by, r * 2.4, 0.9); if (!p) gather(g, { t: e.t, pal: ['#3a0a5a', '#ff3a4a', '#4a6aff', '#ffffff'] }, bx, by, r, 34); else line(g, alpha('#d060ff', 0.8), r * 1.3, mx, my, bx, by); }); oval(g, '#1a0428', bx, by, r); ring(g, '#f0a0ff', 6, bx, by, r); }
};
const falling: Draw = (g, e) => {
  const p = e.strike ** 1.7, r = 150 * e.size * e.grow * (1 + p * 0.15), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y - 60, e.ty - r * 0.3, p)];
  add(g, () => glow(g, '#6a30c0', x, y, r * 2, 0.6)); oval(g, '#0a0412', x, y, r * 0.8);
  for (let i = 0; i < 46; i++) { const a = i * 2.4 + e.t * 0.3, d = r * 0.82 * Math.sqrt((i + 1) / 46), come = unit(e.grow * 1.5 - rnd(i, 1) * 0.5); rock(g, lerp(x + (rnd(i, 2) - 0.5) * 700, x + cos(a) * d, come), lerp(0, y + sin(a) * d, come), r * (0.17 + rnd(i, 3) * 0.12), a, '#4a3020', i % 3 ? '#a87a50' : '#5a8a3c'); }
  for (let i = 0; i < 20; i++) { const q = frac(rnd(i, 4) + e.t * 0.7); if (p < 0.4) rock(g, lerp(x + (rnd(i, 5) - 0.5) * 760, x, q), lerp(4, y + r * 0.6, q), 13, e.t * 3 + i); } if (p > 0.05) trail(g, { ...e, pal: ['#4a3020', '#ff7a2c', '#ffc060', '#fff0c0'] }, x, y - r * 0.4, r, r * 1.5, -PI / 2 - e.dir * 0.5, 30);
};
const push: Draw = (g, e) => {
  const home = e.hx - e.dir * 30, far = Math.abs(e.tx - home) * 1.35, p = ease(e.strike * 1.2), r = lerp(46 * e.grow, far, p), y = -110;
  if (p) { g.fillStyle = 'rgba(214,190,255,.24)'; g.beginPath(); g.ellipse(home, y, r, r * 0.72, 0, 0, TAU); g.fill(); poly(g, '#3a2418', home - r, 2, home + r, 2, home + r * 0.8, 30 * p, home - r * 0.8, 30 * p); }
  add(g, () => { for (let k = 0; k < 4; k++) ring(g, alpha(k % 2 ? '#ffffff' : '#c890ff', 0.9 - k * 0.2), 15 - k * 3, home, y, r * (1 - k * 0.05), r * (1 - k * 0.05) * 0.72); if (!p) gather(g, e, home, y, 40, 40); });
  for (let i = 0; i < 40 * unit(p * 4); i++) { const a = -PI * rnd(i, 1), d = r * (0.95 + rnd(i, 2) * 0.35); rock(g, home + cos(a) * d, y + sin(a) * d * 0.72 + 60, 12 + rnd(i, 3) * 22, e.t * 5 + i); line(g, alpha('#ffffff', 0.5), 4, home + cos(a) * d * 0.86, y + sin(a) * d * 0.62 + 50, home + cos(a) * d * 0.7, y + sin(a) * d * 0.5 + 40); }
};
const march: Draw = (g, e) => {
  const p = ease(e.strike), titan = (k: number, x: number, h: number) => giant(g, { kind: 'titan', dark: ['#7a3028', '#8a4a3a', '#6a2c28'][k % 3], main: ['#d06a58', '#e0a080', '#c05a50'][k % 3], light: '#ffc0a8', eye: '#ffffff' }, x, h, e.dir, e.t * 0.8 + k * 0.7, 1, k === 0 ? ease(unit(e.strike * 4 - 3)) : 0);
  for (let k = 5; k >= 0; k--) titan(k, lerp(e.x - e.dir * (170 + k * 150), e.tx - e.dir * (150 + k * 165), p), min(e.roof ?? 900, STATURE.march * e.size) * (k % 2 ? 0.86 : 1) * easeOut(e.grow * 1.5 - k * 0.09));
  for (let i = 0; i < 60; i++) { const q = frac(rnd(i, 1) + e.t * 0.5), x = lerp(e.x - e.dir * 760, lerp(e.x + e.dir * 30, e.tx + e.dir * 30, p), rnd(i, 2)); oval(g, alpha(i % 2 ? '#ffe8e0' : '#d8b8a8', 0.45 * (1 - q) * e.grow), x, -q * 260, 24 + q * 46); }
};
/* domains cover the arena behind the fighters */
export const realm = (g: Ctx, e: Env, sky: [string, string], draw: (p: number) => void) => { const p = ease(e.strike * 1.3), r = lerp(150 * e.size * e.grow, 1500, p), [x, y] = [lerp(e.x, 0, p), lerp(e.y + 60, -260, p)]; g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); const f = g.createLinearGradient(0, -900, 0, 40); f.addColorStop(0, sky[0]); f.addColorStop(1, sky[1]); g.fillStyle = f; g.fillRect(-1800, -1500, 3600, 2400); at(g, lerp(x, e.behind ? e.x * 0.5 : 0, p), p < 1 ? (y + 130) * (1 - p) : 0, 0, lerp(0.5, 1, p), lerp(0.5, 1, p), () => draw(p)); g.restore(); add(g, () => ring(g, e.pal[2], 10, x, y, r)); };
const shrine: Draw = (g, e) => { realm(g, e, ['#1a0208', '#8a0c14'], () => { oval(g, '#50060e', 0, 60, 1500, 110); for (let i = 0; i < 40; i++) oval(g, '#d8c8b8', (i - 20) * 40 + rnd(i, 1) * 26, 4 + rnd(i, 2) * 40, 15, 13); for (const [w, y, h] of [[330, -430, 34], [270, -300, 26]] as const) { poly(g, '#0c0206', -w, y + h, -w * 1.12, y - 6, -w * 0.6, y - h * 1.6, w * 0.6, y - h * 1.6, w * 1.12, y - 6, w, y + h); poly(g, '#c02028', -w * 0.94, y + h * 0.6, -w, y, w, y, w * 0.94, y + h * 0.6); } for (const k of [-190, -80, 80, 190]) { g.fillStyle = '#0c0206'; g.fillRect(k - 20, -290, 40, 300); g.fillStyle = '#7a1018'; g.fillRect(k - 12, -290, 14, 300); } poly(g, '#0c0206', -66, 0, -66, -170, 0, -215, 66, -170, 66, 0); for (let k = 0; k < 7; k++) { poly(g, '#ffffff', -60 + k * 17, -168 - (3 - Math.abs(k - 3)) * 12, -52 + k * 17, -120, -44 + k * 17, -168 - (3 - Math.abs(k - 3)) * 12); poly(g, '#ffffff', -60 + k * 17, 0, -52 + k * 17, -44, -44 + k * 17, 0); } add(g, () => flames(g, { ...e, pal: RED }, 0, -40, 70, 40)); }); if (e.strike && !e.behind) cuts(g, e, e.tx, e.ty, 330, 260, 26, 0.25, '#ff4030'); };
const swordWorld: Draw = (g, e) => { realm(g, e, ['#2a0a18', '#e0601c'], () => { for (const [x, y, r, k] of [[-430, -520, 170, 1], [330, -600, 230, -1], [640, -330, 120, 1]] as const) at(g, x, y, e.t * 0.3 * k, r, r, () => { g.fillStyle = '#5a2418'; for (let i = 0; i < 14; i++) at(g, 0, 0, (i / 14) * TAU, 1, 1, () => g.fillRect(0.84, -0.09, 0.24, 0.18)); ring(g, '#5a2418', 0.3, 0, 0, 0.75); for (let i = 0; i < 4; i++) line(g, '#5a2418', 0.13, 0, 0, cos(i * 1.57) * 0.7, sin(i * 1.57) * 0.7); }); oval(g, '#7a3014', 0, 90, 1700, 130); for (let i = 0; i < 40; i++) at(g, -960 + i * 49, 14 + (i % 3) * 15, (rnd(i, 1) - 0.5) * 0.5, 1, 1, () => { line(g, '#c8d4e8', 10, 0, 0, 0, -90); line(g, '#ffffff', 3, -2, 0, -2, -90); line(g, '#ffc53d', 9, -19, -92, 19, -92); line(g, '#5a1c2a', 8, 0, -92, 0, -122); }); }); if (!e.behind) for (let i = 0; i < 26; i++) { const p = unit(e.strike * 2.1 - 0.35 - rnd(i, 1) * 0.75), [x0, y0] = [e.tx - e.dir * (560 - i * 14), -470 - rnd(i, 2) * 250]; if (p > 0 && p < 1) at(g, lerp(x0, e.tx + (rnd(i, 3) - 0.5) * 170, p), lerp(y0, e.ty + (rnd(i, 4) - 0.3) * 170, p), atan2(e.ty - y0, e.tx - x0), 52, 52, () => { poly(g, '#dbe8f8', -0.8, -0.1, 0.9, -0.1, 1.2, 0, 0.9, 0.1, -0.8, 0.1); poly(g, '#ffc53d', -0.95, -0.35, -0.8, -0.35, -0.8, 0.35, -0.95, 0.35); line(g, '#5a1c2a', 0.14, -0.95, 0, -1.4, 0); line(g, alpha('#ffffff', 0.5), 0.05, -1.5, 0, -4, 0); }); } };
const boundless: Draw = (g, e) => {
  const p = ease(e.strike), home = e.hx - e.dir * 74, x = lerp(e.hx, e.tx, p);
  add(g, () => { glow(g, '#30a0ff', x, e.hy, 230 * e.grow, 0.6); for (let k = 0; k < 15; k++) { const q = 0.72 ** k, r = (330 * (1 - q) + 20) * e.size * e.grow; ring(g, alpha(k % 2 ? '#a0f0ff' : '#30a0ff', 0.4 + q * 0.6), 2 + q * 9, home + (x - home) * 0.9, -130, r, r, e.t * (1 + q * 3) + k, e.t * (1 + q * 3) + k + 5); } for (let i = 0; i < 60; i++) { const a = i * 2.4 + e.t * 0.2, d = 60 + 300 * rnd(i, 1) ** 2 * e.grow; oval(g, alpha('#ffffff', 0.8), x + cos(a) * d, -130 + sin(a) * d * 0.8, 3); } });
};

/* ---------------- eyes, time, books ---------------- */

const redEye = (moon: boolean): Draw => (g, e) => {
  const drift = moon ? 0 : ease(e.strike) * 0.3, [x, y] = [lerp(e.x, e.tx, drift), moon ? e.y - 60 - 40 * ease(e.strike) : e.y], r = (moon ? 130 : 96) * e.size * e.grow * (1 + (moon ? 0.35 : 0.1) * e.strike), spin = e.t * 1.4 + e.strike * 9;
  add(g, () => glow(g, '#ff1a2a', x, y, r * 2.6, 0.75));
  if (moon && e.strike) { g.fillStyle = alpha('#50000a', 0.45 * unit(e.strike * 3) * (1 - e.hit)); g.fillRect(-1600, -1500, 3200, 2000); for (let i = 0; i < 13; i++) { const k = i - 6, up = easeOut(e.strike * 2 - Math.abs(k) * 0.08); if (up > 0) curve(g, '#14020a', 15 - Math.abs(k), e.tx + k * 34, 6, e.tx + k * 52, -120 * up, e.tx + k * (19 + 9 * sin(i)), -290 * up); } }
  oval(g, '#14020a', x, y, r * 1.08); oval(g, moon ? '#c0101c' : '#e0182a', x, y, r); if (moon) for (let k = 1; k < 4; k++) ring(g, '#5a0610', r * 0.045, x, y, r * k * 0.27); else ring(g, '#14020a', r * 0.05, x, y, r * 0.6);
  oval(g, '#14020a', x, y, r * (moon ? 0.1 : 0.2));
  for (let ringNo = 0; ringNo < (moon ? 3 : 1); ringNo++) for (let k = 0; k < 3; k++) { const a = spin * (ringNo % 2 ? -1 : 1) + (k / 3) * TAU + ringNo, d = r * (moon ? 0.27 * (ringNo + 1) : 0.6); at(g, x + cos(a) * d, y + sin(a) * d, a, r * (moon ? 0.09 : 0.15), r * (moon ? 0.09 : 0.15), () => { oval(g, '#14020a', 0, 0, 1); g.fillStyle = '#14020a'; g.beginPath(); g.moveTo(-1, 0.1); g.quadraticCurveTo(-1, 2.1, 0.9, 2.4); g.quadraticCurveTo(0, 1.6, 0.6, 0.7); g.fill(); }); }
  if (e.strike) add(g, () => { for (let i = 0; i < 12; i++) { const q = frac(i / 12 + e.t * 0.9); if (q < e.strike * 1.1) ring(g, alpha('#ff4050', 0.9), 7, lerp(x, e.tx, q), lerp(y, e.ty - 60, q), 15 + q * 34, 24 + q * 66, e.t * 6 + i, e.t * 6 + i + 4.6); } });
};
const sigil: Draw = (g, e) => {
  const s = 116 * e.size * e.grow, bird = (x: number, y: number, r: number, c: string) => at(g, x, y, 0, r, r, () => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0.55); g.quadraticCurveTo(-0.15, 0.05, -1, -0.65); g.quadraticCurveTo(-0.4, -0.5, 0, -0.05); g.quadraticCurveTo(0.4, -0.5, 1, -0.65); g.quadraticCurveTo(0.15, 0.05, 0, 0.55); g.fill(); });
  add(g, () => glow(g, '#e0206a', e.x, e.y, s * 2.5, 0.7)); g.save(); g.beginPath(); g.moveTo(e.x - s * 1.3, e.y); g.quadraticCurveTo(e.x, e.y - s * 1.25, e.x + s * 1.3, e.y); g.quadraticCurveTo(e.x, e.y + s * 1.25, e.x - s * 1.3, e.y); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(e.x - s * 1.4, e.y - s, s * 2.8, s * 2); oval(g, '#6a0a50', e.x, e.y, s * 0.6); oval(g, '#b01080', e.x, e.y, s * 0.52); bird(e.x, e.y, s * 0.42, '#ff5a6a'); g.restore(); for (const k of [-1, 1]) curve(g, '#2a0a30', 11, e.x - s * 1.3, e.y, e.x, e.y + k * s * 1.25, e.x + s * 1.3, e.y);
  for (let i = 0; i < 9; i++) { const p = ease(unit(e.strike * 1.7 - i * 0.08)); if (p > 0 && p < 1) add(g, () => bird(lerp(e.x, e.tx, p), lerp(e.y, e.ty - 70, p) + sin(p * 8 + i) * 30, 24 + p * 34, i % 2 ? '#ff5a8a' : '#ffffff')); }
};
const stopTime: Draw = (g, e) => {
  const held = e.strike > 0.12 && e.strike < 0.8, go = ease(unit((e.strike - 0.8) * 5));
  if (e.strike > 0.1 && !e.hit) { g.fillStyle = alpha('#30307a', 0.42 * (1 - go)); g.fillRect(-1600, -1500, 3200, 2000); }
  clock(g, { ...e, strike: 0, t: held ? 1.2 : e.t, size: e.size * 1.05 });
  if (e.strike) for (let i = 0; i < 22; i++) { const a = -PI * (0.02 + (i / 21) * 0.96), born = unit(e.strike * 9 - 1.2 - i * 0.16), d = lerp(230 + (i % 3) * 34, 0, go), [x, y] = [e.tx + cos(a) * d * 1.15, e.ty + 20 + sin(a) * d]; if (born && go < 1) { if (go) add(g, () => line(g, alpha('#ffffff', 0.7), 5, x, y, x + cos(a) * 90, y + sin(a) * 90)); at(g, x, y, a + PI, 33 * born, 33 * born, () => { poly(g, '#dbe8f8', -0.2, -0.24, 1, -0.18, 1.35, 0.05, -0.2, 0.2); poly(g, '#ffffff', -0.2, -0.24, 1, -0.18, 1.35, 0.05, -0.2, -0.02); line(g, '#5a2a18', 0.27, -0.2, 0, -1, 0); }); } }
};
/** A name is written down, then forty seconds pass very quickly. */
const notebook: Draw = (g, e) => {
  const s = 120 * e.size * e.grow, [x, y] = [e.x, e.y + 10], w = unit(e.strike * 1.7), beat = max(0, sin(e.t * 13)) ** 4;
  add(g, () => glow(g, '#a01030', x, y, s * 2.1, 0.55)); for (let i = 0; i < 26; i++) oval(g, alpha('#08020c', 0.5), x + (rnd(i, 1) - 0.5) * s * 3, y + (rnd(i, 2) - 0.5) * s * 2.3 + sin(e.t * 2 + i) * 9, s * 0.25);
  at(g, x, y, -0.1 * e.dir, s, s, () => { poly(g, '#050308', -1.3, -0.82, -0.02, -0.72, 1.26, -0.82, 1.26, 0.88, 0, 0.98, -1.3, 0.88); poly(g, '#f4ecd8', -1.2, -0.76, -0.03, -0.64, -0.03, 0.88, -1.2, 0.78); poly(g, '#fffaf0', 0.03, -0.64, 1.18, -0.76, 1.18, 0.78, 0.03, 0.88); for (let k = 0; k < 8; k++) for (const d of [-1, 1]) line(g, '#b8b0c8', 0.018, d * 0.1, -0.44 + k * 0.17, d * 1.1, -0.53 + k * 0.17); for (let r = 0; r < 4; r++) { const n = unit((e.strike ? 1 : 0.5 + 0.5 * sin(e.t * 0.8)) * 4 - r), pts: number[] = []; for (let k = 0; k <= 24 * n; k++) pts.push(0.16 + k * 0.037, -0.42 + r * 0.3 + sin(k * 1.9 + r) * 0.07); if (pts.length > 2) line(g, r === 3 ? '#c01030' : '#1a1024', 0.045, ...pts); } const [px, py] = [0.2 + frac(e.t * 1.3) * 0.85, -0.42 + (floor(e.t * 1.3) % 4) * 0.3 + sin(e.t * 34) * 0.05]; line(g, '#1a1024', 0.1, px, py, px + 0.5, py - 0.75); line(g, '#e03050', 0.05, px + 0.12, py - 0.18, px + 0.5, py - 0.75); });
  for (let i = 0; i < 9; i++) { const p = ease(unit(e.strike * 2.2 - i * 0.11)); if (p > 0 && p < 1) letter(g, 'DEATHNOTE'[i], lerp(x, e.tx, p), lerp(y, e.ty, p) - sin(p * PI) * 90, 46, p * 4, '#ffffff', '#08020c'); }
  if (w > 0.5) { const q = unit(w * 2 - 1), hx = e.tx + e.dir * 90, r = 46 * q * (1 + beat * 0.25) * (1 - e.hit * 0.5); add(g, () => glow(g, '#ff1030', hx, -150, r * 3, 0.9)); at(g, hx, -150, 0, r, r, () => { g.fillStyle = '#e01038'; g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.42); g.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.95); g.fill(); if (e.hit) line(g, '#08020c', 0.17, 0.1, -0.5, -0.2, -0.1, 0.2, 0.2, -0.05, 0.9); }); for (let k = 0; k < 6; k++) { const a = -PI / 2 + (k - 2.5) * 0.5, d = 120 * (1 - q * 0.5); line(g, '#08020c', 17, hx + cos(a) * d * 1.7, -150 + sin(a) * d * 1.7, hx + cos(a) * d * 0.62, -150 + sin(a) * d * 0.62); } }
};
const evidence: Draw = (g, e) => {
  const s = 96 * e.size * e.grow, p = ease(e.strike), [x, y] = [lerp(e.x, e.tx - e.dir * 20, p), lerp(e.y, e.ty - 70, p) + sin(e.t * 2) * 6], pins = Array.from({ length: 9 }, (_, i) => [lerp(e.x - e.dir * 120, e.tx + e.dir * 60, i / 8), e.y + (rnd(i, 1) - 0.4) * 190] as const);
  pins.forEach(([a, b], i) => { const on = i < 3 ? e.grow : unit(e.strike * 10 - i); if (!on) return; if (i) line(g, alpha('#ff3a4a', on), 4, ...pins[i - 1], a, b); at(g, a, b + 26, (rnd(i, 2) - 0.5) * 0.5, 34 * on, 34 * on, () => { g.fillStyle = '#ffffff'; g.fillRect(-0.9, -0.8, 1.8, 1.9); g.fillStyle = ['#5a6a9a', '#9a5a6a', '#5a9a7a'][i % 3]; g.fillRect(-0.75, -0.65, 1.5, 1.25); oval(g, '#1c1430', 0, -0.15, 0.3, 0.36); oval(g, '#1c1430', 0, 0.55, 0.55, 0.3); }); oval(g, '#ff3a4a', a, b, 6); });
  add(g, () => glow(g, '#c0f0ff', x, y, s * 1.4, 0.5)); line(g, '#4a2a18', 21 * e.size, x + s * 0.62, y + s * 0.62, x + s * 1.35, y + s * 1.35); oval(g, 'rgba(190,240,255,.4)', x, y, s * 0.84); ring(g, '#1a1a28', 17, x, y, s * 0.86); ring(g, '#d8e0f0', 7, x, y, s * 0.86); ring(g, '#ffffff', 6, x, y, s * 0.66, s * 0.66, 3.6, 4.7); letter(g, 'L', x, y + 4, s * 0.95, 0, '#1a1024', '#ffffff');
  if (e.hit) letter(g, '!', e.tx, e.ty - 200, 130 * (1 - e.hit * 0.3), 0, '#ff3a4a', '#ffffff');
};

/* ---------------- heroes' own tools ---------------- */

const batarang: Draw = (g, e) => { for (let i = 0; i < 6; i++) { const p = ease(unit(e.strike * 1.7 - i * 0.12)), curveUp = (i % 2 ? 1 : -1) * 150, [x, y] = [lerp(e.hx + e.dir * (20 + (e.strike ? 0 : i * 4)), e.tx, p), lerp(e.hy + (i - 2.5) * 16, e.ty + (i - 2.5) * 26, p) + sin(p * PI) * curveUp]; if (p >= 1) continue; if (p) add(g, () => line(g, alpha('#8aa0d0', 0.6), 7, x, y, x - e.dir * 90, y - curveUp * 0.2 * cos(p * PI))); at(g, x, y, e.strike ? e.t * 19 : (i - 2.5) * 0.24, 42 * e.size * e.grow, 42 * e.size * e.grow, () => { for (const [c, z] of [['#a8b8e0', 1.13], ['#14141f', 1]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -0.28 * z); g.lineTo(0.15 * z, -0.5 * z); g.lineTo(0.24 * z, -0.24 * z); g.quadraticCurveTo(0.9 * z, -0.62 * z, 1.35 * z, 0.2 * z); g.quadraticCurveTo(0.9 * z, -0.02, 0.6 * z, 0.32 * z); g.quadraticCurveTo(0.3 * z, 0.05, 0, 0.42 * z); g.quadraticCurveTo(-0.3 * z, 0.05, -0.6 * z, 0.32 * z); g.quadraticCurveTo(-0.9 * z, -0.02, -1.35 * z, 0.2 * z); g.quadraticCurveTo(-0.9 * z, -0.62 * z, -0.24 * z, -0.24 * z); g.lineTo(-0.15 * z, -0.5 * z); g.fill(); } }); } };
const hammer: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.hx, e.tx, p), lerp(e.hy - 40, e.ty, p) - sin(p * PI) * 90], s = 74 * e.size * e.grow, beat = floor(e.t * 16);
  add(g, () => { glow(g, '#80c0ff', x, y, s * 2.4, 0.8); zap(g, '#80b0ff', 15, x + 60, -900, x, y, beat, 0.12, 3); zap(g, '#ffffff', 6, x + 60, -900, x, y, beat, 0.12, 3); for (let k = 0; k < 6; k++) zap(g, '#c0e0ff', 4, x, y, x + cos(rnd(k, beat) * TAU) * s * 2, y + sin(rnd(k, beat) * TAU) * s * 2, beat + k, 0.3, 1); });
  at(g, x, y, e.strike ? e.t * 17 * e.dir : -0.5 * e.dir, s, s, () => { line(g, '#3a2014', 0.24, 0, 0.3, 0, 1.4); for (let k = 0; k < 5; k++) line(g, '#a87850', 0.05, -0.11, 0.5 + k * 0.18, 0.11, 0.6 + k * 0.18); poly(g, '#3a4460', -0.95, -0.42, -0.8, -0.58, 0.8, -0.58, 0.95, -0.42, 0.95, 0.24, 0.8, 0.4, -0.8, 0.4, -0.95, 0.24); poly(g, '#a8b8d8', -0.88, -0.38, -0.76, -0.5, 0.76, -0.5, 0.88, -0.38, 0.88, -0.08, -0.88, -0.08); ring(g, '#ffd84d', 0.06, 0, -0.08, 0.22); }); if (e.hit) burst(g, ['#2a4ab0', '#80c0ff', '#e0f4ff', '#ffffff'], e.tx, e.ty, 240 * e.size, e.hit * 1.3, 3);
};
const gauntlet: Draw = (g, e) => {
  const [x, y] = [e.x, e.y], s = 92 * e.size * e.grow, C = ['#a040ff', '#3080ff', '#ff3040', '#ff9020', '#40e060', '#ffe040'], snap = unit(e.strike * 8 - 1);
  add(g, () => { glow(g, '#ffb040', x, y, s * 2.6, 0.7); C.forEach((c, k) => { const a = -PI / 2 + (k - 2.5) * 0.42 + sin(e.t) * 0.1; line(g, alpha(c, 0.7), 7, x, y, x + cos(a) * s * (2 + 0.3 * sin(e.t * 6 + k)), y + sin(a) * s * 2); }); if (snap && snap < 1) glow(g, '#ffffff', x, y, 900 * snap, 1 - snap); });
  at(g, x, y, 0, e.dir * s, s, () => { poly(g, '#7a4a10', -0.62, 1.4, -0.72, 0.1, 0.72, 0.1, 0.62, 1.4); poly(g, '#e0a030', -0.52, 1.36, -0.62, 0.1, 0.4, 0.1, 0.34, 1.36); for (let k = 0; k < 4; k++) { const f = -0.55 + k * 0.36; poly(g, '#7a4a10', f - 0.19, 0.2, f - 0.19, -0.75 - (k % 3 ? 0.16 : 0), f + 0.19, -0.75 - (k % 3 ? 0.16 : 0), f + 0.19, 0.2); poly(g, '#ffc850', f - 0.13, 0.2, f - 0.13, -0.68 - (k % 3 ? 0.16 : 0), f + 0.06, -0.68 - (k % 3 ? 0.16 : 0), f + 0.06, 0.2); oval(g, C[k], f, -0.12, 0.12, 0.15); oval(g, '#ffffff', f - 0.03, -0.16, 0.04); } line(g, '#c88a20', 0.34, 0.75, 0.4, 0.95, -0.2); oval(g, C[4], 0.93, -0.1, 0.12); oval(g, '#7a4a10', 0, 0.55, 0.3); oval(g, C[5], 0, 0.55, 0.22); });
  if (e.strike > 0.15) for (let i = 0; i < 130; i++) { const q = unit(e.strike * 1.5 - 0.3 - rnd(i, 1) * 0.5 + e.hit * 0.5); g.fillStyle = alpha(['#5a3a2a', '#a87850', '#e0b080', '#3a2a28'][i % 4], q * (1 - e.hit * 0.6)); const k = 6 + rnd(i, 4) * 11; g.fillRect(e.tx + e.dir * 60 + (rnd(i, 2) - 0.5) * 130 + e.dir * q * q * 190 * rnd(i, 5), -rnd(i, 3) * 270 - q * q * 130 * rnd(i, 6), k, k); }
};
const spinDash: Draw = (g, e) => {
  const p = ease(unit(e.strike * 1.2 - 0.12)), home = e.hx + e.dir * 20, x = lerp(home, e.tx, p), y = -56 * e.size - Math.abs(sin(p * PI * 2)) * 90, r = 58 * e.size * e.grow;
  const shell = e.look?.name === 'Cannonbolt', c = shell ? '#f6b42c' : '#2a6aff'; // an armoured ball instead of a blue one
  add(g, () => { for (let k = 1; k < 10; k++) oval(g, alpha(c, 0.42 - k * 0.04), x - e.dir * k * 30 * unit(p * 5), y + k * 2, r * (1 - k * 0.05)); glow(g, shell ? c : '#3a8aff', x, y, r * 2.2, 0.7); }); at(g, x, y, e.t * 26 * e.dir, r, r, () => { if (shell) { oval(g, '#14161f', 0, 0, 1.12); oval(g, '#efe6d0', 0, 0, 1.04); for (let k = 0; k < 5; k++) { const a = k * 1.257; oval(g, '#14161f', cos(a) * 0.64, sin(a) * 0.64, 0.42); oval(g, c, cos(a) * 0.64, sin(a) * 0.64, 0.34); oval(g, '#ffe08a', cos(a) * 0.72, sin(a) * 0.72, 0.12); } oval(g, '#14161f', 0, 0, 0.26); oval(g, '#8cff3c', 0, 0, 0.18); return; } for (let k = 0; k < 7; k++) { const a = k * 0.9; poly(g, '#1030a0', cos(a - 0.3) * 0.8, sin(a - 0.3) * 0.8, cos(a - 0.5) * 1.45, sin(a - 0.5) * 1.45, cos(a + 0.3) * 0.8, sin(a + 0.3) * 0.8); } oval(g, '#2a6aff', 0, 0, 0.95); ring(g, '#80b8ff', 0.15, 0, 0, 0.62, 0.62, 0, 4); ring(g, '#ffffff', 0.1, 0, 0, 0.8, 0.8, 1, 3); oval(g, '#e02038', 0.45, 0.35, 0.24); });
  if (p < 0.05) for (let i = 0; i < 20; i++) { const q = frac(rnd(i, 1) + e.t * 2); oval(g, alpha('#d8d0c0', 0.7 * (1 - q)), home - e.dir * q * 150, -8 - rnd(i, 2) * 40, 10 + q * 20); } if (!shell) for (let i = 0; i < 5; i++) { const q = lerp(0.2, 0.9, i / 4); if (p < q) { const a = Math.abs(cos(e.t * 4 + i)); ring(g, '#a87008', 9, lerp(home, e.tx, q), -100, 19 * a + 2, 20); ring(g, '#ffd840', 5, lerp(home, e.tx, q), -100, 19 * a + 2, 20); } }
};
const copies: Draw = (g, e) => { if (e.grow < 1 && !e.strike) puff(g, e.hx, -120, e.grow); rushBy(g, e); };
const disarm: Draw = (g, e) => { const [hx, hy] = hand(e), beat = floor(e.t * 18), p = unit(e.strike * 1.8), [x, y] = [lerp(hx + e.dir * 40, e.tx, p), lerp(hy - 16, e.ty, p)]; line(g, '#5a3018', 8, hx - e.dir * 24, hy + 6, hx + e.dir * 40, hy - 16); add(g, () => { glow(g, '#ff3020', hx + e.dir * 40, hy - 16, 70 * e.grow, 1); if (p) { for (let k = 0; k < 3; k++) zap(g, ['#ff2a1a', '#ffb040', '#ffffff'][k], 17 - k * 6, hx + e.dir * 40, hy - 16, x, y, beat + k, 0.1, 2); glow(g, '#ff5030', x, y, 130, 1); } for (let i = 0; i < 20; i++) { const q = frac(rnd(i, 1) + e.t); at(g, hx + e.dir * 40 + cos(i) * q * 80, hy - 16 + sin(i) * q * 80, e.t * 3, 9 * (1 - q), 9 * (1 - q), () => poly(g, '#ffd84d', 0, -1, 0.25, -0.25, 1, 0, 0.25, 0.25, 0, 1, -0.25, 0.25, -1, 0, -0.25, -0.25)); } }); };
const bigOrb: Draw = (g, e) => { const p = ease(e.strike), [hx, hy] = hand(e), [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)]; add(g, () => { for (let k = 0; k < 7; k++) line(g, alpha(e.pal[1 + (k % 3)], 0.6), 9, x, y + (k - 3) * 15, x - e.dir * 260 * p, y + (k - 3) * 26); }); orb(g, e, x, y, lerp(44, 92, p) * e.size * e.grow, false, true); if (e.hit) { oval(g, alpha('#e0fff8', 0.6 * (1 - e.hit)), e.tx, e.ty, 250 * easeOut(e.hit)); add(g, () => { for (let i = 0; i < 60; i++) { const a = i * 2.4 + e.t * 9, d = 250 * easeOut(e.hit) * rnd(i, 1); line(g, alpha('#ffffff', 1 - e.hit), 3, e.tx + cos(a) * d, e.ty + sin(a) * d, e.tx + cos(a + 0.3) * d, e.ty + sin(a + 0.3) * d); } }); } };

export const MOVES: [RegExp, Draw][] = [
  [/Serious Punch/, serious], [/Detroit Smash|Hulk Smash/, smash], [/Black Flash/, blackFlash], [/Shoryuken/, uppercut], [/Gear Fifth|Red Hawk/, stretch], [/Eight Gates/, gates], [/Star Platinum/, stand], [/Thunder Breathing/, rushBy], [/Afterimage|Ultra Instinct/, copies],
  [/Hadouken/, waveBall], [/Ki blast|Repulsor/, volley], [/Hollow Purple/, purple], [/Zoltraak/, killRay], [/Heat Vision/, heatRay], [/Destructo|Moon Tiara/, saw], [/Rasenshuriken/, bigOrb],
  [/Getsuga/, moonFang], [/Water Breathing/, breathing('water')], [/Flame Breathing/, breathing('flame')], [/Sun Breathing/, breathing('sun')], [/Dismantle/, dismantle], [/Three Sword/, threeSwords], [/Lightsaber/, saber],
  [/Haki/, conqueror], [/Armoured Spirit/, warrior], [/Nine-Tailed/, foxTails], [/Planetary Devastation/, falling], [/Almighty Push/, push], [/The Rumbling/, march], [/Malevolent/, shrine], [/Reality Marble/, swordWorld], [/Limitless/, boundless],
  [/Sharingan/, redEye(false)], [/Tsukuyomi/, redEye(true)], [/Geass/, sigil], [/The World/, stopTime], [/Death Note/, notebook], [/Deduction/, evidence],
  [/Batarang/, batarang], [/Mjolnir/, hammer], [/Infinity Gauntlet/, gauntlet], [/Spin Dash/, spinDash], [/Disarming/, disarm],
];
