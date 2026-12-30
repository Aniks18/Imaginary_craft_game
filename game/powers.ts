import { crescent, letter } from './anime.ts';
import { clock } from './attacks.ts';
import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, lerp, line, max, mix, oval, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';
import { add, body, burst, type Draw, type Env, flames, flow, rock } from './flight.ts';

/* The weapons of gods, and powers that change the rules. */

/* ---------------- gods ---------------- */

const BOLT = [-0.12, -1.5, 0.42, -1.5, 0.16, -0.5, 0.5, -0.5, -0.2, 1.6, 0.02, 0.1, -0.34, 0.1];
const thunderbolt: Draw = (g, e) => {
  const p = ease(unit(e.strike * 1.5)), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y - 30, e.ty, p)], s = 100 * e.size * e.grow, beat = floor(e.t * 18), aim = e.strike ? atan2(e.ty - e.y, e.tx - e.x) - PI / 2 : 0.25 * e.dir;
  add(g, () => {
    glow(g, '#5a7aff', x, y, s * 3, 0.8); glow(g, '#ffe84d', x, y, s * 1.5, 0.7);
    for (let k = 0; k < 7; k++) { const a = rnd(k, beat) * TAU; zap(g, k % 2 ? '#a0b8ff' : '#fff4a0', 5, x, y, x + cos(a) * s * 2.3, y + sin(a) * s * 2, beat + k, 0.3, 1); }
    if (e.strike > 0.55) for (let k = 0; k < 5; k++) { const x1 = e.tx + (k - 2) * 95; zap(g, '#5a7aff', 24, x1 * 0.6, -1000, x1, 0, beat + k, 0.1, 3); zap(g, '#ffffff', 9, x1 * 0.6, -1000, x1, 0, beat + k, 0.1, 3); }
  });
  at(g, x, y, aim, s, s, () => { g.scale(1.22, 1.12); poly(g, '#c07a10', ...BOLT); g.scale(0.84, 0.9); poly(g, '#ffe23a', ...BOLT); g.scale(0.6, 0.78); poly(g, '#ffffff', ...BOLT); });
  if (e.hit) burst(g, ['#3a3ad0', '#8f9dff', '#ffe84d', '#ffffff'], e.tx, e.ty, 270 * e.size, e.hit, 3);
};
const trident: Draw = (g, e) => {
  const p = e.strike ** 1.5, [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)], s = 96 * e.size * e.grow, aim = e.strike ? atan2(e.ty - e.y, e.tx - e.x) : -PI / 2;
  add(g, () => glow(g, e.pal[1], x, y, s * 2, 0.7));
  if (e.strike) for (let i = 0; i < 60; i++) { const q = rnd(i, 1), a = e.t * 12 - q * 9 + (i % 2) * PI, d = q * 330 * p; oval(g, alpha(e.pal[1 + (i % 3)], 0.9 * (1 - q)), x - cos(aim) * d - sin(aim) * cos(a) * 62 * q, y - sin(aim) * d + cos(aim) * cos(a) * 62 * q, 19 * (1 - q * 0.6)); }
  at(g, x, y, aim, s, s, () => {
    line(g, '#6a4a10', 0.17, -1.9, 0, 0.7, 0); line(g, '#ffd84d', 0.08, -1.9, -0.03, 0.7, -0.03);
    for (const k of [-1, 0, 1]) { if (k) curve(g, '#ffc53d', 0.15, 0.5, 0, 0.55, k * 0.5, 1.05, k * 0.46); const x0 = k ? 0.95 : 0.6; poly(g, '#ffd84d', x0, k * 0.46 - 0.16, x0 + 0.75, k * 0.46, x0, k * 0.46 + 0.16); poly(g, '#ffffff', x0 + 0.05, k * 0.46 - 0.07, x0 + 0.65, k * 0.46, x0 + 0.05, k * 0.46); }
    oval(g, e.pal[1], 0.5, 0, 0.17); oval(g, '#ffffff', 0.46, -0.05, 0.06);
  });
  if (e.hit) for (let i = 0; i < 46; i++) { const q = easeOut(e.hit), a = -PI * rnd(i, 4), d = 300 * rnd(i, 5) * q; oval(g, alpha(e.pal[1 + (i % 3)], 1 - e.hit), e.tx + cos(a) * d, e.ty + 60 + sin(a) * d * 1.3 + e.hit * e.hit * 200, 16); }
};
const thirdEye: Draw = (g, e) => {
  const s = 92 * e.size * e.grow * (1 + 0.45 * ease(e.strike * 2)), open = (0.35 + 0.65 * unit(e.strike * 5)) * (1 - 0.8 * ease(e.hit * 1.6)), p = unit(e.strike * 2.6 - 0.45), { x, y } = e, [tx, ty] = [lerp(x, e.tx, p), lerp(y, e.ty, p)];
  add(g, () => {
    glow(g, '#ff5a1c', x, y, s * 3.2, 0.8);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + e.t * 0.5; line(g, alpha('#ffb040', 0.35), 9, x + cos(a) * s * 1.3, y + sin(a) * s * 1.5, x + cos(a) * s * (1.9 + (i % 2) * 0.5), y + sin(a) * s * (2 + (i % 2) * 0.5)); }
    if (p) for (const [c, w] of [['#d02008', 150], ['#ff7a1c', 96], ['#ffd060', 54], ['#ffffff', 24]] as const) line(g, alpha(c, 0.85), w * e.size * (1 - 0.7 * e.hit) * (1 + sin(e.t * 40) * 0.08), x, y, tx, ty);
  });
  if (p) { flow(e, 46, 1.6, (u, v, _, i) => oval(g, alpha(['#ff4a1c', '#ffb02e'][i % 2], 0.8), u, v, 13), 90); flames(g, { ...e, pal: ['#a81414', '#ff4a1c', '#ffb02e', '#fff2b0'] }, tx, ty, 90 * p, 44); }
  if (e.hit) { /* everything it looked at becomes light, then ash */
    const out = easeOut(e.hit), fade = 1 - e.hit;
    burst(g, ['#a81414', '#ff4a1c', '#ffb02e', '#fff2b0'], e.tx, e.ty, 430 * e.size, e.hit, 6);
    add(g, () => { glow(g, '#ffffff', e.tx, e.ty, 420 * fade, fade); for (let k = 0; k < 4; k++) ring(g, alpha(['#ffffff', '#ffd060', '#ff7a1c', '#d02008'][k], fade), 24 * fade + 3, e.tx, e.ty, out * (620 - k * 110), out * (520 - k * 100)); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.1; line(g, alpha(i % 2 ? '#ffb02e' : '#fff2b0', fade), 15 * fade, e.tx + cos(a) * out * 160, e.ty + sin(a) * out * 160, e.tx + cos(a) * out * (420 + (i % 3) * 130), e.ty + sin(a) * out * (420 + (i % 3) * 130)); } });
  }
  /* an upright eye: two curves around a burning iris */
  const lid = (k: number) => { g.beginPath(); g.moveTo(x, y - s * k); g.quadraticCurveTo(x + s * 1.25 * open * k, y, x, y + s * k); g.quadraticCurveTo(x - s * 1.25 * open * k, y, x, y - s * k); };
  lid(1.42); g.fillStyle = '#7a1c08'; g.fill(); lid(1.28); g.fillStyle = '#ffd84d'; g.fill(); lid(1.12); g.fillStyle = '#fff8e0'; g.fill();
  g.save(); lid(1.12); g.clip(); oval(g, '#d02008', x, y, s * 0.5); oval(g, '#ff9a20', x, y, s * 0.38); oval(g, '#2a0804', x, y, s * 0.13, s * 0.33); oval(g, '#ffffff', x - s * 0.13, y - s * 0.18, s * 0.09); g.restore();
};
const chakra: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.hx + e.dir * 20, e.tx, p), lerp(e.hy - 130, e.ty, p) - sin(p * PI) * 110], r = 84 * e.size * e.grow;
  if (e.strike) add(g, () => { for (let k = 1; k < 9; k++) { const q = max(0, p - k * 0.035); ring(g, alpha(k % 2 ? '#ff9a20' : '#ffe070', 0.55 - k * 0.055), 12, lerp(e.hx, e.tx, q), lerp(e.hy - 130, e.ty, q) - sin(q * PI) * 110, r * (1 - k * 0.04)); } });
  add(g, () => { glow(g, '#ffb020', x, y, r * 2.8, 0.9); for (let i = 0; i < 40; i++) { const q = frac(rnd(i, 1) + e.t * 1.4), a = rnd(i, 2) * TAU + e.t * 6; oval(g, alpha(q < 0.4 ? '#ffe070' : '#ff6a1c', 1 - q), x + cos(a) * r * (1.05 + q * 0.6), y + sin(a) * r * (1.05 + q * 0.6), 13 * (1 - q)); } });
  at(g, x, y, e.t * 13 * e.dir, r, r, () => {
    for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; poly(g, k % 2 ? '#ffffff' : '#ffe890', cos(a) * 0.9, sin(a) * 0.9, cos(a + 0.2) * 1.3, sin(a + 0.2) * 1.3, cos(a + 0.26) * 0.9, sin(a + 0.26) * 0.9); }
    ring(g, '#8a4a08', 0.26, 0, 0, 0.84); ring(g, '#ffc53d', 0.17, 0, 0, 0.84); for (let k = 0; k < 8; k++) line(g, '#ffd84d', 0.09, 0, 0, cos(k * PI / 4) * 0.8, sin(k * PI / 4) * 0.8); oval(g, '#e03a20', 0, 0, 0.24); oval(g, '#ffe890', 0, 0, 0.13);
  });
  if (e.hit) add(g, () => { for (let i = 0; i < 12; i++) { const a = i * 0.52; line(g, alpha('#ffe890', 1 - e.hit), 8, e.tx, e.ty, e.tx + cos(a) * 280 * easeOut(e.hit), e.ty + sin(a) * 280 * easeOut(e.hit)); } });
};
const heartShape = (g: Ctx, c: string, x: number, y: number, s: number) => at(g, x, y, 0, s, s, () => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0.9); g.bezierCurveTo(-1.5, -0.1, -0.8, -1.1, 0, -0.4); g.bezierCurveTo(0.8, -1.1, 1.5, -0.1, 0, 0.9); g.fill(); });
/** A heart against a feather; the heart is always heavier. */
const scales: Draw = (g, e) => {
  const s = 118 * e.size * e.grow, { x } = e, y = e.y - 10, tip = (0.1 * sin(e.t * 2) * (1 - unit(e.strike * 4)) + 0.42 * ease(e.strike * 1.6)) * e.dir, [ex, ey] = [cos(tip) * s, sin(tip) * s], q = ease(unit(e.strike * 1.8 - 0.5));
  add(g, () => { glow(g, '#ffc53d', x, y, s * 2.4, 0.5); if (q) { for (let k = 0; k < 7; k++) line(g, alpha('#ffd84d', 0.16 * q), 60 - k * 7, e.tx + (k - 3) * 22, -900, e.tx + (k - 3) * 14, 0); } });
  line(g, '#5a3a08', 20, x, y - s * 0.3, x, y + s * 1.35); line(g, '#ffc53d', 11, x, y - s * 0.3, x, y + s * 1.35); poly(g, '#c08a20', x - s * 0.5, y + s * 1.45, x - s * 0.22, y + s * 1.25, x + s * 0.22, y + s * 1.25, x + s * 0.5, y + s * 1.45);
  line(g, '#5a3a08', 17, x - ex, y - ey, x + ex, y + ey); line(g, '#ffe070', 9, x - ex, y - ey, x + ex, y + ey); oval(g, '#40c0c0', x, y - s * 0.3, s * 0.13); ring(g, '#ffd84d', 5, x, y - s * 0.3, s * 0.13);
  for (const k of [-1, 1]) {
    const [u, v] = [x + ex * k, y + ey * k], low = v + s * 0.72;
    for (const m of [-1, 1]) line(g, '#ffd84d', 4, u, v, u + m * s * 0.42, low); g.fillStyle = '#c08a20'; g.beginPath(); g.ellipse(u, low, s * 0.47, s * 0.24, 0, 0, PI); g.fill(); oval(g, '#ffd84d', u, low, s * 0.47, s * 0.07);
    if (k * e.dir > 0) heartShape(g, '#e02848', u, low - s * 0.24 + sin(e.t * 9) * 2, s * 0.23);
    else at(g, u, low - s * 0.3, 0.35, s * 0.42, s * 0.42, () => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 0.22, 0.85, 0, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) line(g, '#9ab8d8', 0.05, 0, -0.5 + i * 0.22, (i % 2 ? 1 : -1) * 0.2, -0.64 + i * 0.22); line(g, '#6a88a8', 0.07, 0, -0.8, 0, 1.1); });
  }
  if (q) { heartShape(g, alpha('#ff3050', q * (1 - e.hit * 0.7)), lerp(e.tx, x + ex * e.dir, q * 0.25), e.ty - q * 60, 42 * q); add(g, () => ring(g, alpha('#ffd84d', q), 7, e.tx, e.ty, 150 - q * 30)); }
};
const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᛉᛏ';
const gungnir: Draw = (g, e) => {
  /* whatever happens, it turns around and finds its target */
  const p = ease(e.strike), loop = sin(p * TAU) * 180 * (1 - p), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p) - loop], n = max(0, p - 0.03), aim = e.strike > 0.02 && !e.hit ? atan2(y - (lerp(e.y, e.ty, n) - sin(n * TAU) * 180 * (1 - n)), x - lerp(e.x, e.tx, n) + e.dir * 0.01) : atan2(e.ty - e.y, e.tx - e.x), s = 96 * e.size * e.grow;
  add(g, () => { glow(g, '#50a0ff', x, y, s * 1.9, 0.7); if (e.strike) for (let k = 24; k > 0; k--) { const b = max(0, p - k * 0.016); oval(g, alpha(k % 2 ? '#50a0ff' : '#c0f0ff', 0.7 * (1 - k / 25)), lerp(e.x, e.tx, b), lerp(e.y, e.ty, b) - sin(b * TAU) * 180 * (1 - b), 20 * (1 - k / 28)); } });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + e.t * 1.6; letter(g, runes[i], x + cos(a) * s * 1.35, y + sin(a) * s * 1.05, 34 * e.grow, 0, '#d8f4ff', '#1c4aa0'); }
  at(g, x, y, aim, s, s, () => { line(g, '#1c2c50', 0.17, -1.9, 0, 0.7, 0); line(g, '#a8c0e8', 0.08, -1.9, -0.02, 0.7, -0.02); for (let k = 0; k < 6; k++) line(g, '#60e0ff', 0.05, -1.6 + k * 0.36, -0.08, -1.45 + k * 0.36, 0.08); poly(g, '#ffc53d', 0.55, -0.3, 0.75, 0, 0.55, 0.3, 0.95, 0.12, 0.95, -0.12); poly(g, '#c8dcf8', 0.72, 0, 1.05, -0.3, 1.95, 0, 1.05, 0.3); poly(g, '#ffffff', 0.72, 0, 1.05, -0.3, 1.95, 0); });
};
const staff: Draw = (g, e) => {
  /* it grows across the arena and comes down on the target */
  const long = lerp(210, 900, ease(unit(e.strike * 1.7))) * (0.5 + e.size * 0.5) * e.grow, a0 = -PI / 2 - 0.35 * e.dir, goal = atan2(e.ty - e.hy, e.tx - e.hx), fall = ease(unit(e.strike * 2.1 - 1.05)), spin = e.strike ? 0 : e.t * 7 * e.dir, wrap = e.dir > 0 || goal < 0 ? goal : goal - TAU, turn = (e.strike ? lerp(a0, wrap, fall) : a0) + spin, w = lerp(17, 44, ease(e.strike * 1.6)) * e.size, home = e.strike ? 0 : -long / 2;
  if (!e.strike) add(g, () => { for (let k = 1; k < 6; k++) at(g, e.x, e.y, turn - k * 0.22 * e.dir, 1, 1, () => line(g, alpha('#ffb030', 0.4 - k * 0.06), w * 1.6, -long / 2, 0, long / 2, 0)); });
  else if (fall > 0 && fall < 1) add(g, () => { for (let k = 1; k < 7; k++) at(g, e.hx, e.hy, turn - k * 0.09 * e.dir, 1, 1, () => line(g, alpha('#ffb030', 0.45 - k * 0.06), w * 1.7, 60, 0, long, 0)); });
  at(g, e.strike ? e.hx : e.x, e.strike ? e.hy : e.y, turn, 1, 1, () => { line(g, '#3a0c08', w * 2 + 10, home, 0, home + long, 0); line(g, '#c02820', w * 2, home, 0, home + long, 0); line(g, '#ff7a50', w * 0.6, home, -w * 0.45, home + long, -w * 0.45); for (const [a, b] of [[0, 0.13], [0.87, 1]]) { line(g, '#c08a10', w * 2.3, home + long * a, 0, home + long * b, 0); line(g, '#ffe070', w * 0.8, home + long * a, -w * 0.4, home + long * b, -w * 0.4); } });
  if (e.hit) for (let i = 0; i < 26; i++) { const a = -PI * rnd(i, 1), d = easeOut(e.hit) * 300 * rnd(i, 2); rock(g, e.tx + cos(a) * d, -10 + sin(a) * d + e.hit * e.hit * 160, 17, i + e.t * 6); }
};
const army: Draw = (g, e) => {
  const p = ease(e.strike);
  const soldier = (x: number, h: number, k: number, rise: number) => { const stab = unit(sin(e.t * 9 + k) * 1.4) * unit(e.strike * 3 - 1.6); g.save(); g.beginPath(); g.rect(x - h, -h * 2, h * 2, h * 2); g.clip(); at(g, x, h * (1 - rise), 0, e.dir * h, h, () => {
    for (let i = 0; i < 5; i++) { const q = frac(e.t * 0.8 + i / 5 + k * 0.3); oval(g, alpha('#5a30e0', 0.6 * (1 - q)), -0.12 + sin(i * 3 + e.t * 3) * 0.16, -0.5 - q * 0.75, 0.16 * (1 - q * 0.5)); }
    poly(g, '#0a0618', -0.26, 0, -0.22, -0.72, 0.18, -0.74, 0.26, 0, 0.08, 0, 0, -0.3, -0.08, 0); poly(g, '#2a1a5a', -0.32, -0.62, -0.2, -0.8, 0.2, -0.8, 0.3, -0.6, 0.1, -0.68, -0.1, -0.68); oval(g, '#0a0618', 0.02, -0.9, 0.13, 0.15); poly(g, '#2a1a5a', -0.12, -0.92, 0, -1.2, 0.05, -1.02); line(g, '#c0a0ff', 0.045, 0.02, -0.9, 0.12, -0.89);
    line(g, '#0a0618', 0.1, 0.12, -0.65, 0.34 + stab * 0.3, -0.52); poly(g, '#8a60ff', 0.32 + stab * 0.3, -0.46, 0.36 + stab * 0.3, -0.58, 1 + stab * 0.3, -0.66); }); g.restore(); };
  oval(g, alpha('#1a0a4a', 0.8 * e.grow), lerp(e.x, e.tx - e.dir * 120, p), 4, 250 * e.grow, 26); add(g, () => glow(g, '#5a30e0', lerp(e.x, e.tx - e.dir * 100, p), -80, 300 * e.grow, 0.6));
  for (let i = 12; i >= 0; i--) { const q = ease(unit(e.strike * 1.25 - rnd(i, 1) * 0.22)); soldier(lerp(e.x + (rnd(i, 2) - 0.5) * 330, e.tx - e.dir * (40 + rnd(i, 3) * 230), q), (92 + rnd(i, 4) * 46 + (i === 6 ? 70 : 0)) * (0.7 + e.size * 0.3), i, easeOut(unit(e.grow * 1.7 - rnd(i, 5) * 0.6))); }
};

/* ---------------- powers ---------------- */

const drain: Draw = (g, e) => {
  const [x, y] = [e.hx + e.dir * 34, e.hy - 20], s = 62 * e.size * e.grow, p = unit(e.strike * 2), C = ['#7a0420', '#e01840', '#ff7090', '#ffe0e8'];
  add(g, () => { glow(g, C[1], x, y, s * 3, 0.8); if (p) glow(g, C[1], e.tx, e.ty, 170 * p, 0.6); });
  /* threads lie still, the drops on them run back to the hand */
  if (p) for (let k = 0; k < 7; k++) { const bend = (k - 3) * 62 + sin(e.t * 4 + k) * 22, at0 = (q: number) => [lerp(x, e.tx, q), lerp(y, e.ty + (k - 3) * 24, q) + sin(q * PI) * bend] as const; let last = at0(0); for (let i = 1; i <= 16; i++) { const next = at0((i / 16) * p); line(g, C[1], 6, ...last, ...next); last = next; } for (let i = 0; i < 5; i++) { const q = 1 - frac(e.t * 1.1 + i / 5 + k * 0.13); if (q < p) { const [u, v] = at0(q); add(g, () => { glow(g, C[2], u, v, 30, 0.8); }); oval(g, C[3], u, v, 8); } } }
  heartShape(g, C[0], x, y, s * (1.15 + 0.12 * sin(e.t * 9))); heartShape(g, C[1], x, y, s * (0.98 + 0.12 * sin(e.t * 9))); oval(g, C[3], x - s * 0.4, y - s * 0.38, s * 0.16, s * 0.1);
  if (e.strike) { const q = unit(e.strike * 1.3 - 0.3); g.fillStyle = alpha('#2a0a14', 0.4 * q); g.beginPath(); g.ellipse(e.tx + e.dir * 60, -130, 80, 140, 0, 0, TAU); g.fill(); }
};
const absolute: Draw = (g, e) => {
  /* one still breath, one line, and then the picture itself comes apart */
  const cut = unit(e.strike * 6 - 2.6), gap = ease(unit(e.strike * 3 - 1.7)) * 62 * (1 - e.hit * 0.5), [hx, hy] = [e.hx + e.dir * 26, e.hy], a = -0.3 * e.dir;
  if (!cut) { add(g, () => { glow(g, '#c0d0ff', hx, hy, 150 * e.grow, 0.6); ring(g, alpha('#ffffff', 0.7), 4, hx, hy, 170 * (1 - frac(e.t)) * e.grow); }); at(g, hx, hy, (e.strike ? 0.5 : -0.9) * e.dir, e.dir * 118 * e.grow, 118 * e.grow, () => { poly(g, '#05030c', -0.1, -0.07, 1.5, -0.03, 1.72, 0.02, -0.1, 0.07); line(g, '#ffffff', 0.025, 0, -0.06, 1.6, -0.02); line(g, '#c0a0ff', 0.12, -0.1, -0.17, -0.1, 0.17); line(g, '#3a2a5a', 0.1, -0.15, 0, -0.6, 0); }); return; }
  g.fillStyle = alpha('#04020c', 0.55 * (1 - e.hit)); g.fillRect(-1700, -1600, 3400, 2200);
  at(g, e.tx - e.dir * 40, e.ty, a, 1, 1, () => {
    const l = 1500 * cut; poly(g, '#000000', -l, -2, 0, -gap, l, 2, 0, gap);
    for (let i = 0; i < 40; i++) { const u = (rnd(i, 1) - 0.5) * 1100, v = (rnd(i, 2) - 0.5) * gap * 1.3 * (1 - abs(u) / 1500); oval(g, i % 3 ? '#ffffff' : '#b080ff', u, v, 2 + rnd(i, 3) * 3); }
    add(g, () => { for (const m of [-1, 1]) { line(g, alpha('#8060ff', 0.9), 15, -l, 0, 0, gap * m, l, 0); line(g, '#ffffff', 5, -l, 0, 0, gap * m, l, 0); } if (cut < 1) line(g, '#ffffff', 60 * (1 - cut), -l, 0, l, 0); });
    for (let i = 0; i < 22; i++) { const u = (rnd(i, 4) - 0.5) * 900, m = i % 2 ? 1 : -1; at(g, u, m * (gap + 14 + rnd(i, 5) * 90 * e.strike), rnd(i, 6) * 6 + e.t, 20, 20, () => { poly(g, alpha('#a0c0ff', 0.55), -0.8, -0.5, 0.7, -0.8, 0.5, 0.7); poly(g, alpha('#ffffff', 0.7), -0.8, -0.5, 0.7, -0.8, -0.2, -0.3); }); }
  });
};
const abs = Math.abs;
const soulSteal: Draw = (g, e) => {
  const p = ease(unit(e.strike * 2.1)), back = ease(unit(e.strike * 2 - 1)), s = 96 * e.size * e.grow, [x, y] = [lerp(lerp(e.x, e.tx, p), e.x, back * 0.55), lerp(lerp(e.y, e.ty, p), e.y - 30, back * 0.55)], C = ['#1c0a3a', '#6a3ae0', '#80ffe8', '#ffffff'];
  for (let i = 0; i < 30; i++) { const q = i / 30; oval(g, alpha(i % 2 ? C[0] : '#3a1c7a', 0.75 * (1 - q)), lerp(x, e.hx, q), lerp(y, e.hy, q) + sin(q * 7 + e.t * 6) * 30 * q, 38 * (1 - q * 0.4) * e.grow); }
  if (back) { add(g, () => { glow(g, C[2], x, y - 10, 170, 0.9); for (let i = 0; i < 14; i++) { const q = i / 14; oval(g, alpha(C[2], 0.6 * (1 - q)), lerp(x, e.tx, q), lerp(y, e.ty, q) + sin(q * 9 - e.t * 9) * 24, 20 * (1 - q) + 5); } }); oval(g, '#e8fffa', x, y - 14, 44, 50); poly(g, '#e8fffa', x - 40, y, x + 40, y, x + 60 * e.dir, y + 82); for (const k of [-1, 1]) oval(g, '#1c4a5a', x + k * 16, y - 18, 7, 12); oval(g, '#1c4a5a', x, y + 8, 8, 11); }
  /* a clawed hand that opens, closes and carries */
  add(g, () => glow(g, C[1], x, y, s * 1.9, 0.7));
  at(g, x, y, 0, e.dir * s, s, () => { const shut = back ? 0.75 : 0.15 + p * 0.2; oval(g, '#0c0620', -0.62, 0.05, 0.42, 0.5); for (let k = 0; k < 4; k++) { const a = (k - 1.5) * lerp(0.42, 0.62, shut); const [mx, my] = [-0.1 + cos(a) * 0.55, sin(a) * 0.85], [tx, ty] = [lerp(1.15, 0.55, shut), my * lerp(1.2, 0.35, shut) + (k - 1.5) * 0.18]; line(g, '#0c0620', 0.24, -0.5, (k - 1.5) * 0.22, mx, my); line(g, '#0c0620', 0.17, mx, my, tx, ty); poly(g, '#a080ff', tx - 0.02, ty - 0.1, tx + 0.32, ty + (k < 2 ? 0.1 : -0.1), tx - 0.02, ty + 0.1); } line(g, '#6a3ae0', 0.05, -0.9, -0.3, -0.4, -0.38, 0, -0.55); });
};
const curse: Draw = (g, e) => {
  const [x, y] = body(e), s = 78 * e.size * e.grow, skull = (u: number, v: number, r: number, c: string) => at(g, u, v, 0, r, r, () => { oval(g, c, 0, -0.15, 0.85, 0.8); poly(g, c, -0.5, 0.3, 0.5, 0.3, 0.4, 0.95, -0.4, 0.95); for (const k of [-1, 1]) { oval(g, '#12041c', k * 0.36, -0.08, 0.25, 0.28); oval(g, '#ff3a8a', k * 0.36, -0.06, 0.1); } poly(g, '#12041c', 0, 0.15, -0.12, 0.42, 0.12, 0.42); for (let k = -1; k < 2; k++) line(g, '#12041c', 0.07, k * 0.2, 0.62, k * 0.2, 0.95); });
  add(g, () => { glow(g, '#a01080', x, y, s * 2.4, 0.7); ring(g, '#ff3a8a', 5, x, y, s * 1.55); ring(g, '#a02bf0', 3, x, y, s * 1.8); for (let k = 0; k < 5; k++) { const a = e.t + (k * TAU * 2) / 5, b = e.t + ((k + 1) * TAU * 2) / 5; line(g, '#ff3a8a', 4, x + cos(a) * s * 1.55, y + sin(a) * s * 1.55, x + cos(b) * s * 1.55, y + sin(b) * s * 1.55); } });
  skull(x, y, s * 0.8, '#e8dcf0');
  const crawl = unit(e.strike * 1.6 - 0.6); for (let i = 0; i < 34 * crawl; i++) { const q = i / 34, a = q * 21, w = 66 + sin(q * PI) * 22; letter(g, runes[i % 10], e.tx + e.dir * 60 + cos(a + e.t) * w, -10 - q * 245, 44, sin(i) * 0.5, sin(a + e.t) > 0 ? '#ff8ac0' : '#d04090', '#3a0430'); }
};
const erase: Draw = (g, e) => {
  const p = ease(unit(e.strike * 2)), [hx, hy] = [e.hx + e.dir * 30, e.hy], s = 60 * e.size * e.grow, q = unit(e.strike * 1.6 - 0.55);
  add(g, () => { glow(g, '#c080ff', hx, hy, s * 2.6, 0.9); ring(g, '#ffffff', 5, hx, hy, s * (1.3 - 0.3 * frac(e.t * 2))); if (p) { const [tx, ty] = [lerp(hx, e.tx, p), lerp(hy, e.ty, p)], n = atan2(ty - hy, tx - hx) + PI / 2; for (const [c, w] of [['#6a2ab0', 130], ['#c080ff', 84], ['#fff0ff', 34]] as const) { poly(g, alpha(c, 0.6), hx - cos(n) * 12, hy - sin(n) * 12, tx - cos(n) * w, ty - sin(n) * w, tx + cos(n) * w, ty + sin(n) * w, hx + cos(n) * 12, hy + sin(n) * 12); } } });
  oval(g, '#ffffff', hx, hy, s * 0.34);
  /* the target leaves in small squares, from the top down */
  if (q) for (let i = 0; i < 150; i++) { const h = rnd(i, 1), own = unit(q * 2 + e.hit * 0.6 - (1 - h) * 0.9); if (!own) continue; const k = (17 + rnd(i, 2) * 17) * (1 - own * 0.7); g.fillStyle = alpha(['#ffffff', '#e0b0ff', '#9050e0', '#30104a'][i % 4], (1 - own) * 0.95 + 0.05); g.fillRect(e.tx + e.dir * 60 + (rnd(i, 3) - 0.5) * 140 + e.dir * own * own * 260 * rnd(i, 4), -h * 270 - own * 150 * rnd(i, 5), k, k); }
};
const manyCuts: Draw = (g, e) => {
  const n = 44, [hx, hy] = [e.hx + e.dir * 20, e.hy];
  if (!e.strike) { add(g, () => { for (let i = 0; i < 9; i++) { const a = e.t * 7 + i * 0.7; at(g, hx + e.dir * 40, hy - 30, a, 105 * e.grow, 105 * e.grow, () => crescent(g, alpha(i % 2 ? '#ffffff' : '#a0c8ff', 0.75), 0.9, 0.5, 0.14)); } }); return; }
  add(g, () => {
    for (let i = 0; i < n; i++) { const q = unit(e.strike * 1.25 * n * 0.9 - i) , old = unit((e.strike * 1.25 * n * 0.9 - i) / 16); if (!q) continue; const p = i / n, x = lerp(hx + e.dir * 120, e.tx + e.dir * 90, ease(min1(p * 1.7))) + (rnd(i, 1) - 0.5) * 170, y = -30 - rnd(i, 2) * 250, a = rnd(i, 3) * PI, l = 80 + rnd(i, 4) * 130, c = alpha(['#ffffff', '#c8e4ff', '#80b0ff'][i % 3], 1 - old * 0.85); poly(g, c, x - cos(a) * l, y - sin(a) * l, x - sin(a) * 7, y + cos(a) * 7, x + cos(a) * l, y + sin(a) * l, x + sin(a) * 7, y - cos(a) * 7); }
    if (e.strike > 0.8) for (let i = 0; i < 9; i++) { const a = (i / 9) * PI + 0.2, l = 260; line(g, alpha('#ffffff', 1 - e.hit), 7, e.tx - cos(a) * l, e.ty - sin(a) * l, e.tx + cos(a) * l, e.ty + sin(a) * l); }
  });
};
const min1 = (v: number) => (v > 1 ? 1 : v);
const oneSword = (g: Ctx, x: number, y: number, s: number, turn: number, gold: boolean) => at(g, x, y, turn, s, s, () => { poly(g, '#94aed0', -0.3, -0.13, 1, -0.1, 1.3, 0, 1, 0.1, -0.3, 0.13); poly(g, '#ffffff', -0.3, -0.13, 1, -0.1, 1.3, 0, -0.3, 0); line(g, gold ? '#ffc53d' : '#5a6a90', 0.13, -0.33, -0.34, -0.33, 0.34); line(g, '#6a3a20', 0.13, -0.38, 0, -0.85, 0); });
const shard = (g: Ctx, x: number, y: number, s: number, turn: number) => at(g, x, y, turn, s, s, () => { poly(g, '#3f9a8c', -1, -0.16, 0.5, -0.24, 1.1, 0, 0.5, 0.24, -1, 0.16); poly(g, '#8fe6d4', -1, -0.12, 0.5, -0.19, 1, 0, -0.9, 0.02); poly(g, '#e4fff8', -0.5, -0.1, 0.48, -0.14, 0.7, -0.05); });
const swordRain: Draw = (g, e) => {
  const gems = e.look?.name === 'Diamondhead', blade = (x: number, y: number, s: number, turn: number, big: boolean) => (gems ? shard(g, x, y, s, turn) : oneSword(g, x, y, s, turn, big)); // he throws himself
  const x0 = lerp(e.x, e.tx, ease(e.strike * 2)), y0 = -560;
  add(g, () => { glow(g, '#a0c8ff', x0, y0 + 90, 380 * e.grow, 0.6); for (let k = 0; k < 3; k++) ring(g, alpha('#c8e4ff', 0.8), 6, x0, y0 + 90, (120 + k * 75) * e.grow, (24 + k * 15) * e.grow, e.t * (k % 2 ? 2 : -2), e.t * (k % 2 ? 2 : -2) + 5); });
  for (let i = 0; i < 46; i++) {
    const wide = (rnd(i, 1) - 0.5) * 520, x = x0 + wide * e.grow * 0.8, q = (e.strike * 2.1 - 0.35 - rnd(i, 2) * 1.05) * 2.4, s = (52 + rnd(i, 3) * 26) * e.size * easeOut(e.grow * 2 - rnd(i, 4));
    if (q <= 0) { blade(x, y0 + 90 + sin(e.t * 3 + i) * 9 + rnd(i, 5) * 40, s, PI / 2, i % 3 === 0); continue; }
    const X = e.tx + wide * 0.75, y = lerp(y0 + 90, -s * 0.9 + rnd(i, 6) * 26, min1(q * q)); if (q < 1) add(g, () => line(g, alpha('#a0c8ff', 0.6), 7, X, y - 210, X, y)); blade(X, y, s, PI / 2 + (rnd(i, 7) - 0.5) * 0.3, i % 3 === 0);
  }
};
const chains: Draw = (g, e) => {
  const p = easeOut(e.strike * 1.5), C = ['#5a4a18', '#ffd84d', '#fff4b0'], pull = (x0: number, y0: number, x1: number, y1: number, q: number, seed: number) => { const d = Math.hypot(x1 - x0, y1 - y0), n = floor(d / 30), a = atan2(y1 - y0, x1 - x0); for (let i = 0; i < n * q; i++) { const k = i / n, w = sin(k * PI) * sin(e.t * 5 + seed) * 16 * (1 - e.strike * 0.7), [x, y] = [lerp(x0, x1, k) - sin(a) * w, lerp(y0, y1, k) + cos(a) * w]; if (i % 2) { ring(g, C[0], 11, x, y, 19, 11, 0, TAU, a); ring(g, C[1], 6, x, y, 19, 11, 0, TAU, a); } else { line(g, C[0], 13, x - cos(a) * 17, y - sin(a) * 17, x + cos(a) * 17, y + sin(a) * 17); line(g, C[2], 6, x - cos(a) * 15, y - sin(a) * 15, x + cos(a) * 15, y + sin(a) * 15); } } };
  if (!e.strike) { add(g, () => glow(g, C[1], e.x, e.y, 170 * e.grow, 0.6)); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + e.t; pull(e.x, e.y, e.x + cos(a) * 165 * e.grow, e.y + sin(a) * 135 * e.grow, 1, k); } return; }
  const x = e.tx + e.dir * 55; add(g, () => { glow(g, C[1], x, -120, 230 * p, 0.6); });
  for (const [k, [u, v, a, b]] of ([[-390, 0, -45, -200], [360, 0, 45, -190], [-300, 0, -40, -70], [290, 0, 40, -60], [-420, -520, -30, -230], [400, -540, 35, -235]] as const).entries()) { oval(g, alpha('#ffd84d', 0.6 * p), x + u, v, 42, v ? 42 : 13); pull(x + u, v, x + a, b, unit(p * 1.6 - k * 0.09), k); }
  if (p > 0.7) for (const y of [-205, -140, -75]) { ring(g, C[0], 17, x, y, 72 - (1 - p) * 60, 17); ring(g, C[1], 9, x, y, 72 - (1 - p) * 60, 17); }
};
const blood: Draw = (g, e) => {
  const C = ['#4a0410', '#c01028', '#ff4a5a'], s = 66 * e.size * e.grow, { x, y } = e;
  for (let k = 0; k < 7; k++) { const p = ease(unit(e.strike * 1.6 - k * 0.08)), bend = (k - 3) * 78 + sin(e.t * 3 + k) * 26, at0 = (q: number) => [lerp(x, e.tx, q), lerp(y, e.ty + (k - 3) * 30, q) + sin(q * PI) * bend] as const; if (p) { for (let i = 0; i < 26; i++) { const q = (i / 26) * p, [u, v] = at0(q); oval(g, C[0], u, v, 21 * (1 - i / 34)); } for (let i = 0; i < 26; i++) { const q = (i / 26) * p, [u, v] = at0(q); oval(g, C[1], u, v - 2, 15 * (1 - i / 34)); if (i % 4 === 0) oval(g, C[2], u, v - 7, 4); } const [u, v] = at0(p), [a, b] = at0(p - 0.03); at(g, u, v, atan2(v - b, u - a), 34, 34, () => { poly(g, C[0], -0.6, -0.62, 1.8, 0, -0.6, 0.62); poly(g, C[1], -0.6, -0.4, 1.45, 0, -0.6, 0.2); poly(g, C[2], -0.4, -0.3, 1, -0.06, -0.4, -0.1); }); } }
  add(g, () => glow(g, C[1], x, y, s * 2.4, 0.6)); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + e.t; oval(g, C[0], x + cos(a) * s * 0.62, y + sin(a * 1.3) * s * 0.55, s * 0.6); } for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + e.t; oval(g, C[1], x + cos(a) * s * 0.6, y + sin(a * 1.3) * s * 0.52, s * 0.5); } oval(g, C[2], x - s * 0.35, y - s * 0.4, s * 0.3, s * 0.17, -0.5);
  for (let i = 0; i < 12; i++) { const q = frac(e.t * 0.8 + rnd(i, 1)); oval(g, alpha(C[1], 1 - q), x + (rnd(i, 2) - 0.5) * s * 2, y + s * 0.6 + q * q * 150, 7, 11); }
};
const warp: Draw = (g, e) => {
  /* a chessboard tunnel with doors, stairs and clocks that fall sideways */
  const p = ease(e.strike * 1.3), r = lerp(150 * e.size * e.grow, 1600, p), [x, y] = [lerp(e.x, e.tx * 0.4, p), lerp(e.y, -230, p)], C = ['#ff5ac8', '#5ad8ff', '#ffe84d', '#8a5aff'];
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#1a0a3a'; g.fillRect(-1900, -1700, 3800, 2600);
  for (let k = 13; k >= 0; k--) { const z = (k + 1 - frac(e.t * 0.7)) / 14, d = 1500 * z * z + 4, turn = e.t * 0.3 + z * 2.4; for (let i = 0; i < 16; i++) if ((i + k + floor(e.t * 0.7)) % 2) { const a = turn + (i / 16) * TAU, b = a + TAU / 16, d2 = d * 0.76; poly(g, mix(C[(i >> 1) % 4], '#1a0a3a', 0.55 - z * 0.4), x + cos(a) * d, y + sin(a) * d, x + cos(b) * d, y + sin(b) * d, x + cos(b + 0.14) * d2, y + sin(b + 0.14) * d2, x + cos(a + 0.14) * d2, y + sin(a + 0.14) * d2); } }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + e.t * 0.4, d = 170 + i * 62, [u, v] = [x + cos(a) * d * 1.3, y + sin(a) * d * 0.8]; at(g, u, v, e.t * (i % 2 ? 1 : -1) + i, 44, 44, () => { if (i % 3 === 0) { poly(g, '#5a2a14', -0.6, -1, 0.6, -1, 0.6, 1, -0.6, 1); poly(g, '#ffe84d', -0.42, -0.82, 0.42, -0.82, 0.42, 1, -0.42, 1); poly(g, '#c86a30', -0.42, -0.82, 0.1, -0.6, 0.1, 1.15, -0.42, 1); } else if (i % 3 === 1) for (let k = 0; k < 5; k++) poly(g, k % 2 ? '#ffffff' : '#a0a8d0', -1 + k * 0.4, 1 - k * 0.4, 1, 1 - k * 0.4, 1, 0.6 - k * 0.4, -1 + k * 0.4, 0.6 - k * 0.4); else { oval(g, '#fff8e0', 0, 0, 0.9); ring(g, '#8a5aff', 0.16, 0, 0, 0.9); line(g, '#1a0a3a', 0.12, 0, -0.6, 0, 0, 0.4, 0.2); } }); }
  g.restore(); if (p < 1) { ring(g, '#ffffff', 9, x, y, r); ring(g, C[0], 5, x, y, r + 9); }
};
const rewind: Draw = (g, e) => {
  /* the clock runs backwards and drags pale copies of the last moment along */
  const [x, y] = body(e); clock(g, { ...e, t: -e.t * 2.4, x, y, strike: 0, hit: 0 }); const s = 104 * e.size * e.grow;
  add(g, () => { for (let k = 0; k < 3; k++) { const a = -e.t * (2 + k), r = s * (1.35 + k * 0.26); ring(g, alpha('#60e0ff', 0.85), 9 - k * 2, x, y, r, r, a, a + 4.3); at(g, x + cos(a) * r, y + sin(a) * r, a - PI / 2, 24, 24, () => poly(g, '#c0f4ff', -0.2, -0.9, 1.3, 0, -0.2, 0.9)); } });
  if (e.strike) for (let i = 0; i < 26; i++) { const q = 1 - frac(e.strike * 1.4 + rnd(i, 1)), a = rnd(i, 2) * TAU, d = 60 + q * 300; at(g, e.tx + cos(a) * d, e.ty + sin(a) * d * 0.8, a, 17, 17, () => poly(g, alpha(i % 2 ? '#60e0ff' : '#ffe8a0', q), -0.8, -0.8, 0.2, 0, -0.8, 0.8, 0.9, 0)); }
};
const nullify: Draw = (g, e) => {
  const p = easeOut(e.strike), [x, y] = [e.x, e.y], s = 80 * e.size * e.grow, r = lerp(s * 1.2, Math.hypot(e.tx - x, e.ty - y) + 70, p);
  if (e.strike) { g.fillStyle = alpha('#9098a8', 0.3 * (1 - e.hit)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); ring(g, '#ffffff', 10, x, y, r); ring(g, '#7a8498', 22, x, y, r - 20); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, d = r - rnd(i, 1) * 90; at(g, x + cos(a) * d, y + sin(a) * d, a + e.t, 17, 17, () => poly(g, alpha(['#a0a8b8', '#ffffff', '#505868'][i % 3], 0.85), -0.8, -0.4, 0.6, -0.7, 0.3, 0.8)); } }
  add(g, () => glow(g, '#c0c8d8', x, y, s * 2, 0.6)); oval(g, '#181c28', x, y, s); ring(g, '#e8ecf4', s * 0.17, x, y, s * 0.92); at(g, x, y, -PI / 4, s, s, () => line(g, '#e8ecf4', 0.17, -0.86, 0, 0.86, 0));
  at(g, x, y, sin(e.t * 2) * 0.15, s * 0.5, s * 0.5, () => { const star: number[] = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - PI / 2, d = i % 2 ? 0.42 : 1; star.push(cos(a) * d, sin(a) * d); } g.globalAlpha *= 0.55; poly(g, '#a070ff', ...star); g.globalAlpha /= 0.55; });
};
const smite: Draw = (g, e) => {
  const p = ease(unit(e.strike * 2.4 - 0.5)), x = lerp(e.x, e.tx, ease(e.strike * 2.4)), top = -720, w = 105 * e.size;
  for (let i = 0; i < 16; i++) oval(g, i % 3 ? '#fff4d8' : '#ffe0a0', x + (rnd(i, 1) - 0.5) * 520 * e.grow, top + 160 + sin(i + e.t) * 9 + rnd(i, 2) * 45, (62 + rnd(i, 3) * 44) * e.grow, 40 * e.grow);
  add(g, () => { glow(g, '#ffe890', x, top + 170, 340 * e.grow, 0.8); for (let k = 0; k < 9; k++) { const a = PI / 2 + (k - 4) * 0.13 + sin(e.t + k) * 0.03; line(g, alpha('#fff0b0', 0.22 * e.grow), 17, x, top + 170, x + cos(a) * 560, top + 170 + sin(a) * 560); } if (p) { const y1 = lerp(top + 170, 0, p); for (const [c, k] of [['#ff9a20', 1.5], ['#ffc850', 1], ['#fff4c0', 0.5]] as const) poly(g, alpha(c, 0.42), x - w * k * 0.7, top + 170, x + w * k * 0.7, top + 170, x + w * k, y1, x - w * k, y1); if (p === 1) { for (let k = 0; k < 3; k++) { const q = frac(e.t * 1.5 + k / 3); ring(g, alpha('#ffe890', 1 - q), 9, x, 0, w * (1 + q * 2.4), 24 * (1 + q * 2)); } } } });
  if (p) for (let i = 0; i < 16; i++) { const q = frac(e.t * 0.7 + rnd(i, 5)), u = x + (rnd(i, 6) - 0.5) * w * 2.6; at(g, u, top + 200 + q * 660, e.t * 2 + i, 21, 21, () => { g.fillStyle = alpha('#ffffff', 0.95 * (1 - q * 0.5)); g.beginPath(); g.ellipse(0, 0, 0.3, 1, 0, 0, TAU); g.fill(); }); }
};
const rage: Draw = (g, e) => {
  const x = e.hx - e.dir * 74, p = ease(e.strike), beat = floor(e.t * 14); add(g, () => { glow(g, '#ff1a1a', x, -130, 300 * e.grow, 0.7); });
  for (let i = 0; i < 46; i++) { const q = frac(rnd(i, 1) + e.t * 1.7), a = (rnd(i, 2) - 0.5) * 210 * e.grow; poly(g, alpha(['#5a0410', '#e01828', '#ff6a3a'][i % 3], 0.75 * (1 - q)), x + a - 13, -q * 270, x + a + 13, -q * 270, x + a * 0.7, -q * 270 - 95); }
  for (let i = 0; i < 6; i++) add(g, () => zap(g, '#ff3040', 5, x + (rnd(i, beat) - 0.5) * 170, -20, x + (rnd(i, beat + 1) - 0.5) * 230, -280, beat + i, 0.3, 1));
  /* three wild claw marks, again and again */
  if (p) for (let k = 0; k < 4; k++) { const q = unit(e.strike * 4.4 - k - 0.35), side = k % 2 ? -1 : 1, X = lerp(x + e.dir * 170, e.tx, min1((k + 1) / 3)); if (q) for (let c = -1; c < 2; c++) { const [x0, y0, x1, y1] = [X - side * 125 + c * 46, -280, X + side * 125 + c * 46, -20], m = easeOut(q), fade = 1 - e.hit * 0.8; poly(g, alpha('#4a0410', fade), x0, y0, lerp(x0, x1, m * 0.5) + 19, lerp(y0, y1, m * 0.5), lerp(x0, x1, m), lerp(y0, y1, m), lerp(x0, x1, m * 0.5) - 19, lerp(y0, y1, m * 0.5)); poly(g, alpha('#ff3a30', fade), x0, y0, lerp(x0, x1, m * 0.5) + 9, lerp(y0, y1, m * 0.5), lerp(x0, x1, m), lerp(y0, y1, m), lerp(x0, x1, m * 0.5) - 9, lerp(y0, y1, m * 0.5)); } }
};

/** A big cat that leaps: a mane for the lion, stripes for the tiger. It roars when it lands. */
const bigCat = (lion: boolean): Draw => (g, e) => {
  const [x, y] = body(e), s = 88 * e.size * e.grow, open = 0.12 + 0.88 * ease(unit((e.strike - 0.35) * 2)), fur = lion ? '#e8a83c' : '#ff9320', dark = lion ? '#8a4412' : '#2a1408', cream = '#fff0d4';
  add(g, () => glow(g, '#ff9a20', x, y, s * 2.7, 0.6));
  if (e.strike) add(g, () => { for (let i = 0; i < 22; i++) { const v = (rnd(i, 1) - 0.5) * s * 2.2, l = 90 + rnd(i, 2) * 240; line(g, alpha(i % 2 ? '#ffc53d' : '#ffffff', 0.6), 4, x - e.dir * (s + rnd(i, 3) * 60), y + v, x - e.dir * (s + l), y + v); } });
  at(g, x, y, sin(e.t * 5) * 0.04, s * e.dir, s, () => {
    if (lion) for (const [c, r] of [['#6a300c', 1.62], ['#a85a18', 1.4], ['#c87a24', 1.2]] as const) { const p: number[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, d = r * (i % 2 ? 0.84 : 1 + sin(e.t * 7 + i) * 0.04); p.push(cos(a) * d - 0.12, sin(a) * d); } poly(g, c, ...p); }
    for (const k of [-0.62, 0.5]) { oval(g, dark, k, -0.86, 0.34); oval(g, fur, k, -0.84, 0.27); oval(g, '#ffb8a0', k, -0.82, 0.15); }
    oval(g, dark, 0, 0, 1.06, 1); oval(g, fur, 0, 0, 1, 0.94);
    if (!lion) { for (const k of [-1, 0, 1]) poly(g, dark, k * 0.24 - 0.07, -0.93, k * 0.24 + 0.07, -0.93, k * 0.2, -0.46); for (const [sx, sy] of [[-1, -0.2], [-1, 0.12], [-0.9, 0.44], [1, -0.2], [1, 0.12]]) poly(g, dark, sx, sy - 0.09, sx, sy + 0.09, sx * 0.56, sy + 0.03); }
    /* mouth: closed while it waits, wide open in the leap */
    oval(g, dark, 0.2, 0.5, 0.52, 0.2 + open * 0.42); oval(g, '#8a1420', 0.2, 0.52, 0.45, 0.13 + open * 0.38); oval(g, '#ff7a8a', 0.2, 0.6 + open * 0.2, 0.26, 0.06 + open * 0.13);
    oval(g, cream, 0, 0.28, 0.36, 0.25); oval(g, cream, 0.42, 0.28, 0.36, 0.25);
    for (const k of [-0.12, 0.52]) { poly(g, '#ffffff', k - 0.08, 0.44, k + 0.08, 0.44, k, 0.5 + open * 0.3); if (open > 0.4) poly(g, '#ffffff', k - 0.07 + 0.02, 0.62 + open * 0.3, k + 0.07 + 0.02, 0.62 + open * 0.3, k + 0.02, 0.62 + open * 0.06); }
    poly(g, '#3a1410', 0.03, 0.05, 0.39, 0.05, 0.21, 0.24);
    for (const k of [-0.28, 0.6]) { oval(g, dark, k, -0.2, 0.2, 0.16); oval(g, '#ffe84d', k, -0.19, 0.16, 0.12); oval(g, '#14101c', k + 0.03, -0.19, 0.05, 0.11); }
    poly(g, dark, -0.52, -0.44, -0.06, -0.3, -0.08, -0.22, -0.52, -0.34); poly(g, dark, 0.82, -0.44, 0.4, -0.3, 0.42, -0.22, 0.82, -0.34);
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) line(g, '#ffffff', 0.025, 0.2 + k * 0.36, 0.26 + i * 0.07, 0.2 + k * 1.05, 0.16 + i * 0.13);
  });
  if (e.hit) { burst(g, ['#8a3a00', '#ff9320', '#ffe08a', '#ffffff'], e.tx, e.ty, 190 * e.size, e.hit, 4); add(g, () => { for (let i = 0; i < 4; i++) { const q = easeOut(e.hit * 2 - i * 0.1), o = (i - 1.5) * 44; line(g, alpha('#fff0c0', 1 - e.hit), 13 * (1 - e.hit) + 2, e.tx - 110 * e.dir + o, e.ty - 150, e.tx + (o - 110 * e.dir + 200 * e.dir * q), e.ty - 150 + 290 * q); } }); }
};

export const POWERS: [RegExp, Draw][] = [
  [/Divine Thunderbolt/, thunderbolt], [/^Trident/, trident], [/^Tiger$/, bigCat(false)], [/^Lion$/, bigCat(true)], [/Third Eye/, thirdEye], [/Sudarshana/, chakra], [/Weighing/, scales], [/Gungnir/, gungnir], [/Monkey King Staff/, staff], [/Shadow Army/, army],
  [/Life Drain/, drain], [/Absolute Cut/, absolute], [/Soul Steal/, soulSteal], [/^Curse$/, curse], [/Disintegration/, erase], [/Thousand Cuts/, manyCuts], [/Sword Rain/, swordRain], [/Binding Chains/, chains], [/Blood Magic/, blood],
  [/Reality Warp/, warp], [/Time Rewind/, rewind], [/Nullification/, nullify], [/Holy Smite/, smite], [/Berserk/, rage],
];
