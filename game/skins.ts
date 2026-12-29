import type { Concept, Element } from '../lib/types.ts';
import { letter } from './anime.ts';
import { clock, hole, wave } from './attacks.ts';
import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, hypot, lerp, line, max, min, mix, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';
import { add, body, burst, type Draw, type Env, flames, flow, rock, trail } from './flight.ts';
import { BODIES } from './bodies.ts';
import { MOVES } from './moves.ts';
import { POWERS } from './powers.ts';

/**
 * Ideas with a picture of their own. Without one, an idea uses the drawing of its effect (attacks.ts),
 * so a new idea always works and only gets a skin when it would look like something else.
 */

/* ---------------- shared pieces ---------------- */

const star = (g: Ctx, c: string, x: number, y: number, r: number, turn = 0) => { const p: number[] = []; for (let i = 0; i < 8; i++) { const a = turn + (i / 8) * TAU, d = i % 2 ? r * 0.22 : r; p.push(x + cos(a) * d, y + sin(a) * d); } poly(g, c, ...p); };
const planet = (g: Ctx, x: number, y: number, r: number, c: Palette, rings = false) => {
  if (rings) ring(g, c[2], r * 0.22, x, y, r * 1.9, r * 0.5, PI, TAU, -0.35);
  oval(g, c[0], x, y, r); oval(g, c[1], x - r * 0.1, y - r * 0.1, r * 0.86);
  for (let k = -1; k < 2; k++) oval(g, alpha(c[2], 0.6), x - r * 0.12, y + k * r * 0.36, r * 0.66, r * 0.09, -0.2);
  if (rings) ring(g, c[2], r * 0.22, x, y, r * 1.9, r * 0.5, 0, PI, -0.35);
};
const PLANETS: Palette[] = [['#8a4a20', '#e0a050', '#ffe0a0', '#ffffff'], ['#7a2010', '#e05a30', '#ffa070', '#ffffff'], ['#1040a0', '#3090ff', '#70f0a0', '#ffffff'], ['#402090', '#9060ff', '#ffa0f0', '#ffffff']];
/** A cloud that something falls out of. */
const cloudAt = (g: Ctx, x: number, y: number, s: number, c: [string, string, string]) => { for (let i = 0; i < 24; i++) oval(g, c[floor(i / 8)], x + (rnd(i, 1) - 0.5) * 300 * s, y + (rnd(i, 2) - 0.5) * 60 * s - floor(i / 8) * 16 * s, 58 * s, 36 * s); };
/** Ideas that rain down: the cloud first forms, then drifts over the target. */
const rainCloud = (e: Env) => { const p = ease(e.strike * 2.2); return [lerp(e.x, e.tx, p), lerp(e.y - 70, -430, p)] as const; };

/* ---------------- space ---------------- */

const galaxy: Draw = (g, e) => {
  const [x, y] = body(e, 0.9), r = 165 * e.size * e.grow * (1 + 0.45 * ease(e.strike));
  add(g, () => {
    glow(g, '#5a3aff', x, y, r * 1.7, 0.55);
    at(g, x, y, -0.38 * e.dir, 1, 0.5, () => at(g, 0, 0, e.t * (0.6 + e.strike * 3) * e.dir, 1, 1, () => {
      for (let i = 0; i < 300; i++) {
        const q = 0.12 + 0.88 * Math.sqrt(rnd(i, 1)), a = (i % 3) * (TAU / 3) - q * 5.4 * e.dir + (rnd(i, 2) - 0.5) * (0.9 - q * 0.45), d = r * (0.1 + q);
        oval(g, alpha(q < 0.25 ? '#fff4c0' : q < 0.55 ? '#ff9ae0' : i % 4 ? '#8a7aff' : '#70e8ff', 0.5 + q * 0.4), cos(a) * d, sin(a) * d, i % 9 ? 3.6 : 7);
      }
      glow(g, '#ffc870', 0, 0, r * 0.5, 0.8); oval(g, '#ffffff', 0, 0, r * 0.09);
    }));
    flow(e, 70, 1.1, (px, py, p, i) => star(g, ['#ffffff', '#ffd84d', '#ff9ae0', '#70e8ff'][i % 4], px, py, 9 + p * 13, e.t * 4 + i), 130);
  });
};
const universe: Draw = (g, e) => {
  const p = ease(e.strike), x = lerp(e.x, e.tx, p), y = lerp(e.y, -170, p), r = lerp(120 * e.size, 330, p) * e.grow;
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  g.fillStyle = '#070320'; g.fillRect(x - r, y - r, r * 2, r * 2);
  add(g, () => {
    for (let i = 0; i < 3; i++) glow(g, ['#8a20c0', '#1060d0', '#d04080'][i], x + cos(e.t * 0.5 + i * 2.1) * r * 0.55, y + sin(e.t * 0.4 + i * 2.1) * r * 0.5, r * 0.8, 0.55);
    for (let i = 0; i < 90; i++) { const q = frac(rnd(i, 1) + e.t * 0.06); oval(g, alpha('#ffffff', 0.5 + 0.5 * sin(e.t * 6 + i)), x + cos(i * 2.4) * r * q, y + sin(i * 2.4) * r * q, 1.5 + rnd(i, 3) * 3); }
    for (let k = 0; k < 4; k++) at(g, x + cos(k * 1.7 + e.t * 0.2) * r * 0.6, y + sin(k * 1.7 + e.t * 0.2) * r * 0.55, k, r * 0.17, r * 0.09, () => { for (let i = 0; i < 34; i++) { const q = i / 34, a = (i % 2) * PI + q * 5 + e.t * 2; oval(g, ['#ffb0f0', '#fff0b0', '#90c0ff', '#a0ffd0'][k], cos(a) * q, sin(a) * q, 0.09); } });
  });
  planet(g, x - r * 0.12, y + r * 0.1, r * 0.17, PLANETS[0], true); planet(g, x + r * 0.42, y - r * 0.35, r * 0.08, PLANETS[2]);
  g.restore();
  add(g, () => { ring(g, '#b0a0ff', 7, x, y, r); ring(g, alpha('#ffffff', 0.7), 4, x, y, r * 0.96, r * 0.96, 3.5, 5); });
};
const space: Draw = (g, e) => {
  const s = e.size * e.grow;
  add(g, () => { glow(g, '#2a50ff', e.x, e.y, 230 * s, 0.45); for (let i = 0; i < 40; i++) star(g, alpha('#ffffff', 0.5 + 0.5 * sin(e.t * 5 + i)), e.x + (rnd(i, 1) - 0.5) * 420 * s, e.y + (rnd(i, 2) - 0.5) * 260 * s, 7); });
  for (let k = 3; k >= 0; k--) {
    const a = e.t * 0.8 + k * 1.57, p = ease(unit(e.strike * 1.9 - k * 0.28)), r = [46, 26, 32, 22][k] * s;
    if (p >= 1) continue;
    ring(g, alpha('#8aa0ff', 0.4 * (1 - p)), 3, e.x, e.y, (90 + k * 34) * s, (34 + k * 12) * s);
    const [x, y] = [lerp(e.x + (k ? cos(a) * (90 + k * 34) * s : 0), e.tx, p), lerp(e.y + (k ? sin(a) * (34 + k * 12) * s : 0), e.ty + (k - 1.5) * 24, p) - sin(p * PI) * 60];
    if (p > 0.02) trail(g, e, x, y, r, r * 5, atan2(e.y - e.ty, e.x - e.tx), 24);
    planet(g, x, y, r * (1 + p * 0.5), PLANETS[k], k === 0);
  }
};
const portal: Draw = (g, e) => {
  const door = (x: number, y: number, r: number, pal: string[], turn: number) => { if (r < 2) return; at(g, x, y, 0, 0.5, 1, () => { oval(g, '#05020f', 0, 0, r); add(g, () => { glow(g, pal[0], 0, 0, r * 1.7, 0.6); for (let i = 0; i < 34; i++) { const q = i / 34; ring(g, alpha(pal[i % 3], 0.9 - q * 0.5), 7, 0, 0, r * (1.04 - q * 0.9), r * (1.04 - q * 0.9), turn * 7 + q * 8, turn * 7 + q * 8 + 1.5); } for (let i = 0; i < 26; i++) { const a = turn * 5 + rnd(i, 1) * TAU, d = r * (1 + rnd(i, 2) * 0.2); line(g, pal[2], 5, cos(a) * d, sin(a) * d, cos(a + 0.2) * d * 1.13, sin(a + 0.2) * d * 1.13); } }); }); };
  const r = 112 * e.size * e.grow, bx = e.tx + e.dir * 190, by = -230, open = ease(e.strike * 4) * (1 - e.hit);
  door(e.x, e.y, r, ['#ff7a1f', '#ffb040', '#ffe8a0'], e.t);
  door(bx, by, r * 0.95 * open, ['#1f6aff', '#40b8ff', '#c0f4ff'], -e.t);
  /* what goes in on one side comes out behind the target */
  for (let i = 0; i < 9; i++) {
    const p = unit(e.strike * 1.8 - 0.15 - i * 0.075);
    if (p <= 0 || p >= 1) continue;
    const inn = p < 0.45, q = inn ? p / 0.45 : (p - 0.45) / 0.55, [x, y] = inn ? [lerp(e.hx, e.x, q), lerp(e.hy, e.y, q)] : [lerp(bx, e.tx, q * q), lerp(by, e.ty + (rnd(i, 1) - 0.5) * 90, q * q)];
    add(g, () => line(g, alpha(inn ? '#ffb040' : '#40b8ff', 0.8), 15, x, y, inn ? lerp(x, e.hx, 0.35) : lerp(x, bx, 0.35), inn ? lerp(y, e.hy, 0.35) : lerp(y, by, 0.35)));
    rock(g, x, y, (inn ? 13 : 24) * e.size, e.t * 6 + i);
  }
};
const web: Draw = (g, e) => {
  const push = /energy/i.test(e.name), p = ease(e.strike), x = lerp(e.x, e.tx, p), y = lerp(e.y, e.ty, p), r = 170 * e.size * e.grow * (1 + p * 0.3);
  oval(g, alpha('#05010f', 0.7), x, y, r * 0.95);
  const at2 = (i: number) => { const a = i * 2.4 + e.t * 0.25 * (i % 2 ? 1 : -1), d = r * Math.sqrt(push ? frac(rnd(i, 1) + e.t * 0.35) : rnd(i, 1)) * (1 + 0.06 * sin(e.t * 3 + i)); return [x + cos(a) * d, y + sin(a) * d] as const; };
  add(g, () => {
    for (let i = 0; i < 44; i++) for (const k of [1, 5, 13]) { const [a, b] = [at2(i), at2((i + k) % 44)]; if (hypot(a[0] - b[0], a[1] - b[1]) < r * 0.75) line(g, alpha(e.pal[k === 5 ? 2 : 1], 0.42), 3, ...a, ...b); }
    for (let i = 0; i < 44; i++) { const [a, b] = at2(i); glow(g, e.pal[1], a, b, 22, 0.8); oval(g, e.pal[3], a, b, i % 5 ? 3.5 : 7); }
    if (push) for (let k = 0; k < 5; k++) { const q = frac(k / 5 + e.t * 0.7); ring(g, alpha(e.pal[2], 1 - q), 8, x, y, r * (0.3 + q * 1.5)); }
  });
};
const gravity: Draw = (g, e) => {
  const s = e.size * e.grow, p = ease(e.strike * 1.4 - 0.2), X = e.tx + e.dir * 40;
  add(g, () => glow(g, e.pal[1], e.x, e.y, 170 * s, 0.6));
  oval(g, '#0a0418', e.x, e.y, 40 * s); ring(g, e.pal[2], 5, e.x, e.y, 42 * s);
  for (let i = 0; i < 13; i++) { /* stones lose their weight, then get far too much of it */
    const lift = sin(e.t * 1.7 + i) * 16, [x0, y0] = [e.x + cos(i * 2.4) * (90 + rnd(i, 1) * 90) * s, e.y + sin(i * 2.4) * 100 * s + lift], q = unit(e.strike * 2 - rnd(i, 2) * 0.5), fall = max(0, q * 2 - 1);
    const [x, y] = [lerp(x0, X + (rnd(i, 3) - 0.5) * 260, ease(min(1, q * 2))), q < 0.5 ? lerp(y0, -430, ease(q * 2)) : lerp(-430, -14, fall ** 3)];
    if (fall > 0 && fall < 1) add(g, () => line(g, alpha(e.pal[1], 0.6), 9, x, y, x, y - 130));
    rock(g, x, y, (14 + rnd(i, 4) * 20) * s, e.t * (1 - fall) + i);
  }
  if (p > 0) add(g, () => {
    const w = 170 * e.size;
    g.fillStyle = alpha(e.pal[1], 0.2 * p); g.fillRect(X - w, -900, w * 2, 905);
    for (let i = 0; i < 26; i++) { const q = frac(rnd(i, 5) + e.t * 2.6), x = X + (rnd(i, 6) - 0.5) * w * 2; line(g, alpha(e.pal[2], 0.8 * p), 5, x, -820 * (1 - q) - 90, x, -820 * (1 - q)); poly(g, alpha(e.pal[3], p), x - 12, -820 * (1 - q) - 12, x + 12, -820 * (1 - q) - 12, x, -820 * (1 - q) + 10); }
    for (let k = 0; k < 6; k++) { const q = frac(k / 6 + e.t * 1.4); ring(g, alpha(e.pal[1 + (k % 3)], p), 8, X, -300 * (1 - q) - 4, w * (0.8 + q * 0.3), 24); }
    for (let k = -3; k <= 3; k++) curve(g, alpha(e.pal[2], 0.8 * p), 4, X + k * 90, 4, X + k * 60, 26 * p, X + k * 26, 40 * p);
  });
};
const vacuum: Draw = (g, e) => {
  const [x, y] = body(e, 1), r = 105 * e.size * e.grow * (1 + 0.3 * e.strike);
  oval(g, 'rgba(6,8,24,.72)', x, y, r);
  for (let i = 0; i < 60; i++) { const q = 1 - frac(rnd(i, 1) + e.t * 1.1), a = rnd(i, 2) * TAU, d = r * (1 + q * 1.7); line(g, alpha('#dfeaff', 1 - q), 4, x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d + 34 * q + 8), y + sin(a) * (d + 34 * q + 8)); }
  ring(g, alpha('#dfeaff', 0.85), 5, x, y, r); ring(g, '#ffffff', 7, x, y, r * 0.88, r * 0.88, 3.5, 4.6); ring(g, alpha('#ffffff', 0.6), 5, x, y, r * 0.88, r * 0.88, 0.5, 1.1);
};
const eclipse: Draw = (g, e) => {
  const [x, y] = [e.x, e.y - 40], r = 92 * e.size * e.grow, p = ease(e.strike * 1.5);
  add(g, () => { glow(g, '#ffd890', x, y, r * 3.6, 0.7); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, l = r * (1.4 + rnd(i, 1) * 0.9 + 0.15 * sin(e.t * 4 + i)); poly(g, alpha(i % 2 ? '#fff4d0' : '#ffb060', 0.5), x + cos(a - 0.07) * r, y + sin(a - 0.07) * r, x + cos(a) * l, y + sin(a) * l, x + cos(a + 0.07) * r, y + sin(a + 0.07) * r); } });
  if (p) poly(g, alpha('#020008', 0.85), x - e.dir * r * 0.2, y - r * 0.9, x + e.dir * r * 0.2, y + r * 0.9, lerp(x, e.tx - e.dir * 120, p), lerp(y + r, 8, p), lerp(x, e.tx + e.dir * 170, p), lerp(y - r, -40, p), lerp(x, e.tx + e.dir * 120, p), lerp(y - r, -290, p));
  oval(g, '#05010a', x, y, r); ring(g, '#fff4d0', 4, x, y, r);
  add(g, () => { const d = 0.6 + 0.4 * sin(e.t * 5); glow(g, '#ffffff', x + r * 0.72, y - r * 0.7, 60 * d, 1); star(g, '#ffffff', x + r * 0.72, y - r * 0.7, 42 * d); });
};
const jets = (g: Ctx, e: Env, x: number, y: number, a: number, r: number, l: number) => { for (const k of [0, PI]) at(g, x, y, a + k, 1, 1, () => { poly(g, alpha(e.pal[1], 0.7), 0, -r * 0.16, l, -r * 0.55, l, r * 0.55, 0, r * 0.16); poly(g, '#ffffff', 0, -r * 0.07, l, -r * 0.2, l, r * 0.2, 0, r * 0.07); for (let i = 0; i < 8; i++) { const q = frac(i / 8 + e.t * 1.6); ring(g, alpha(e.pal[2], 1 - q), 5, q * l, 0, r * 0.1, r * 0.55 * q + 6); } }); };
const supermassive: Draw = (g, e) => { const [x, y] = body(e, 0.55); add(g, () => jets(g, e, x, y, PI / 2 - 0.16, 60 * e.size, 340 * e.size * e.grow)); hole(g, { ...e, size: e.size * 1.3 }); };
const quasar: Draw = (g, e) => {
  const a = atan2(e.ty - e.y, e.tx - e.x), r = 80 * e.size * e.grow, far = hypot(e.tx - e.x, e.ty - e.y);
  add(g, () => { glow(g, e.pal[1], e.x, e.y, r * 3, 0.7); jets(g, e, e.x, e.y, a, r, lerp(150 * e.size, far, ease(e.strike * 1.6)) * e.grow); at(g, e.x, e.y, a, 0.34, 1, () => { for (let k = 0; k < 11; k++) ring(g, e.pal[1 + (k % 3)], 9, 0, 0, r * (0.5 + k * 0.13), r * (0.5 + k * 0.13), e.t * 6 + k, e.t * 6 + k + 4.4); }); oval(g, '#ffffff', e.x, e.y, r * 0.3); });
};
/** A dead star with two sweeping beams; one of them stops on the target. */
const pulsar: Draw = (g, e) => {
  const lock = atan2(e.ty - e.y, e.tx - e.x), a = e.strike > 0.3 ? lock : lock + (0.3 - e.strike) * 16 + e.t * 5 * (e.strike ? 0 : 1), r = 40 * e.size * e.grow, far = hypot(e.tx - e.x, e.ty - e.y), magnet = /Magnetar/.test(e.name);
  add(g, () => {
    glow(g, e.pal[1], e.x, e.y, r * 5, 0.8);
    if (!magnet || e.strike > 0.3) jets(g, e, e.x, e.y, a, r * 1.3, e.strike > 0.3 ? far * unit((e.strike - 0.3) * 3) : 210 * e.size * e.grow);
    if (magnet) for (let k = 1; k < 6; k++) for (const s of [-1, 1]) ring(g, alpha(e.pal[1 + (k % 3)], 0.85), 5, e.x + s * r * k * 0.52, e.y, r * k * 0.52, r * k * 0.74 + sin(e.t * 7 + k) * 5);
    if (magnet) for (let k = 0; k < 5; k++) { const b = floor(e.t * 14); zap(g, '#ffffff', 4, e.x, e.y, e.x + cos(rnd(k, b) * TAU) * r * 4.4, e.y + sin(rnd(k, b) * TAU) * r * 3, b + k, 0.3, 1); }
  });
  oval(g, e.pal[1], e.x, e.y, r); oval(g, '#ffffff', e.x - r * 0.1, e.y - r * 0.1, r * 0.76);
  for (let k = 0; k < 4; k++) ring(g, alpha(e.pal[1], 0.6), 3, e.x, e.y, r * 0.9, r * (0.2 + k * 0.2), e.t * 9 + k, e.t * 9 + k + 2);
};
const sun: Draw = (g, e) => {
  const [x, y] = body(e, 1), r = 105 * e.size * e.grow * (1 + 0.25 * e.strike);
  add(g, () => {
    glow(g, '#ff7a1c', x, y, r * 3.2, 0.8);
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + e.t * 0.25, h = 0.32 + 0.16 * sin(e.t * 2 + k * 2); at(g, x + cos(a) * r * 0.95, y + sin(a) * r * 0.95, a + PI / 2, 1, 1, () => { ring(g, '#ff8a2a', 9, 0, 0, r * 0.26, r * h, PI, TAU); ring(g, '#ffe080', 4, 0, 0, r * 0.26, r * h, PI, TAU); }); }
  });
  oval(g, '#ff8a1c', x, y, r); oval(g, '#ffb52e', x, y, r * 0.93); oval(g, '#ffd84d', x - r * 0.08, y - r * 0.08, r * 0.76);
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + e.t * 0.5, d = r * 0.88 * Math.sqrt(rnd(i, 1)); oval(g, i % 3 ? '#fff0a0' : '#ff9a2a', x + cos(a) * d, y + sin(a) * d, r * 0.09, r * 0.05, i); }
};
const shine: Draw = (g, e) => {
  for (let i = 8; i >= 0; i--) { const p = ease(unit(e.strike * 1.7 - i * 0.08)), a = e.t + i * 0.8, d = i ? 150 * e.size * e.grow : 0, [x, y] = [lerp(e.x + cos(a) * d, e.tx, p), lerp(e.y + sin(a) * d * 0.6, e.ty + (rnd(i, 1) - 0.5) * 120, p) - sin(p * PI) * 90], r = (i ? 34 : 120) * e.size * e.grow; if (p >= 1) continue; add(g, () => { glow(g, e.pal[1], x, y, r * 1.5, 0.8); star(g, e.pal[2], x, y, r, e.t + p * 9); star(g, '#ffffff', x, y, r * 0.66, e.t + p * 9 + 0.785); }); if (p > 0.02) trail(g, e, x, y, r * 0.4, r * 3, atan2(e.y - e.ty, e.x - e.tx), 14); }
};
const bigBang: Draw = (g, e) => {
  const p = ease(e.strike * 1.25 - 0.15), far = hypot(e.tx - e.x, e.ty - e.y) * 1.25 * p, dot = (12 + 5 * sin(e.t * 30)) * e.grow;
  add(g, () => {
    if (!p) for (let i = 0; i < 60; i++) { const q = 1 - frac(rnd(i, 1) + e.t), a = i * 2.4; line(g, alpha(PLANETS[i % 4][1], 1 - q), 4, e.x + cos(a) * q * 240, e.y + sin(a) * q * 240, e.x + cos(a) * q * 210, e.y + sin(a) * q * 210); }
    glow(g, '#ffffff', e.x, e.y, 120 * e.grow + far * 0.7, 0.9);
    for (let i = 0; i < 150 * min(1, p * 3); i++) { const a = i * 2.4, d = far * (0.15 + 0.85 * rnd(i, 2)); line(g, alpha(['#ff5aa0', '#ffd84d', '#50e0ff', '#a070ff', '#ffffff'][i % 5], 0.85), 6, e.x + cos(a) * d, e.y + sin(a) * d * 0.8, e.x + cos(a) * d * 1.12, e.y + sin(a) * d * 0.9); if (i % 12 === 0) star(g, '#ffffff', e.x + cos(a) * d, e.y + sin(a) * d * 0.8, 24, e.t + i); }
    for (let k = 0; k < 3; k++) ring(g, alpha(['#ffffff', '#ffb0f0', '#80c0ff'][k], 0.9), 16 - k * 3, e.x, e.y, far * (1 - k * 0.09), far * (1 - k * 0.09) * 0.8);
  });
  oval(g, '#ffffff', e.x, e.y, dot + far * 0.12);
};
const antimatter: Draw = (g, e) => {
  const [x, y] = body(e, 1), r = 66 * e.size * e.grow;
  add(g, () => glow(g, '#ffffff', x, y, r * 3, 0.6));
  oval(g, '#ffffff', x, y, r * 1.2); oval(g, '#000000', x, y, r);
  for (let k = 0; k < 3; k++) at(g, x, y, k * 1.05 + e.t * 0.6, 1, 0.34, () => { ring(g, '#ffffff', 6, 0, 0, r * 1.9); for (const s of [0, PI]) { const a = e.t * 6 + k * 2 + s; oval(g, s ? '#ff3a5a' : '#3a9aff', cos(a) * r * 1.9, sin(a) * r * 1.9, 12, 30); } });
  add(g, () => { for (let i = 0; i < 7; i++) { const b = floor(e.t * 12), a = rnd(i, b) * TAU, d = r * (1.2 + rnd(i, b + 1) * 1.8); star(g, '#ffffff', x + cos(a) * d, y + sin(a) * d, 30, b); } });
};
const moon: Draw = (g, e) => {
  const p = e.strike ** 1.8, r = 130 * e.size * e.grow * (1 + 0.2 * p), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y - 40, e.ty - r * 0.4, p)];
  add(g, () => glow(g, e.pal[2], x, y, r * 2.1, 0.6));
  if (p > 0.02) trail(g, e, x, y, r, r * 2.6, atan2(-1, -e.dir), 34);
  oval(g, e.pal[0], x, y, r); oval(g, e.pal[1], x - r * 0.06, y - r * 0.05, r * 0.92); oval(g, e.pal[2], x - r * 0.16, y - r * 0.14, r * 0.74);
  for (const [a, b, s] of [[-0.4, -0.3, 0.2], [0.25, -0.5, 0.12], [0.3, 0.2, 0.25], [-0.25, 0.4, 0.16], [-0.05, -0.02, 0.09], [0.62, -0.1, 0.1], [-0.68, 0.12, 0.1]]) { oval(g, e.pal[0], x + a * r, y + b * r, s * r, s * r * 0.85); oval(g, e.pal[1], x + a * r + s * r * 0.15, y + b * r + s * r * 0.15, s * r * 0.8, s * r * 0.65); }
};
const comet: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y - 60, e.ty, p * p)], r = 40 * e.size * e.grow, back = atan2(e.y - 160 - e.ty, e.x - e.tx);
  add(g, () => { for (const [w, l, c] of [[2.6, 9, e.pal[0]], [1.7, 11, e.pal[1]], [0.8, 8, e.pal[2]]] as const) at(g, x, y, back + 0.05 * sin(e.t * 5 + w), 1, 1, () => poly(g, alpha(c, 0.55), 0, -r, r * l * 0.6, -r * w, r * l, 0, r * l * 0.6, r * w, 0, r)); glow(g, e.pal[2], x, y, r * 3, 0.9); });
  trail(g, e, x, y, r * 1.6, r * 9, back, 40);
  for (let k = 0; k < 7; k++) at(g, x, y, e.t * 2 + k * 0.9, r, r, () => poly(g, e.pal[1 + (k % 3)], -0.6, -0.5, 1.25, 0, -0.5, 0.6));
};
const missile: Draw = (g, e) => {
  const nuke = /Nuclear/.test(e.name), p = nuke ? unit(e.strike * 1.5) : e.strike ** 1.5, s = 74 * e.size * e.grow;
  const here = (q: number) => [lerp(e.x, e.tx, q), lerp(e.y, nuke ? -8 : e.ty, q ** (nuke ? 2.2 : 1)) - sin(q * PI) * (nuke ? 190 : 50)] as const, [x, y] = here(p), [x2, y2] = here(min(1, p + 0.02));
  if (!nuke) burst(g, ['#a81414', '#ff7a1c', '#ffd040', '#ffffff'], e.tx, e.ty, 230 * e.size, e.hit * 1.3, 8);
  const boom = nuke ? unit((e.strike - 0.66) * 2 + e.hit * 0.8) : 0;
  if (p < 1) {
    for (let i = 16; i > 0; i--) { const q = p - i * 0.02; if (q > 0) { const [a, b] = here(q); oval(g, alpha(i < 5 ? '#ffb040' : '#d0d0e0', 0.75 - i * 0.03), a, b, s * (0.12 + i * 0.022)); } }
    at(g, x, y, p ? atan2(y2 - y, x2 - x) : e.dir > 0 ? -0.2 : PI + 0.2, s, s, () => { add(g, () => poly(g, '#ffd060', -0.95, -0.16, -1.6 - 0.3 * sin(e.t * 50), 0, -0.95, 0.16)); poly(g, '#c03040', -1, -0.5, -0.55, -0.2, -0.55, 0.2, -1, 0.5); poly(g, nuke ? '#5a6a4a' : '#d8e0f0', -1, -0.22, 0.5, -0.25, 0.5, 0.25, -1, 0.22); poly(g, nuke ? '#8aa06a' : '#ffffff', -1, -0.22, 0.5, -0.25, 0.5, -0.05, -1, -0.03); g.fillStyle = nuke ? '#ffd020' : '#e03040'; g.beginPath(); g.moveTo(0.5, -0.25); g.quadraticCurveTo(1.05, -0.12, 1.15, 0); g.quadraticCurveTo(1.05, 0.12, 0.5, 0.25); g.fill(); if (nuke) { oval(g, '#ffd020', -0.2, 0, 0.17); for (let k = 0; k < 3; k++) poly(g, '#20240a', -0.2, 0, -0.2 + cos(k * 2.09) * 0.16, sin(k * 2.09) * 0.16, -0.2 + cos(k * 2.09 + 1) * 0.16, sin(k * 2.09 + 1) * 0.16); } });
  }
  if (boom) { /* the mushroom */
    const h = 470 * easeOut(boom), w = 190 * easeOut(boom);
    add(g, () => { glow(g, '#ff8a2a', e.tx, -h * 0.6, 520 * boom, 0.8); ring(g, alpha('#fff0c0', 1 - boom), 20, e.tx, 0, 900 * boom, 120 * boom); });
    for (let i = 0; i < 90; i++) { const stem = i % 3 === 0, q = rnd(i, 1), a = rnd(i, 2) * TAU, roll = e.t * 2 + i; const [cx, cy] = stem ? [e.tx + (rnd(i, 3) - 0.5) * w * (0.5 + (1 - q) * 0.7), -q * h] : [e.tx + cos(a) * w * (0.4 + rnd(i, 3) * 0.7), -h + sin(a) * w * 0.42 + sin(roll) * 6]; oval(g, ['#6a2018', '#c8481c', '#ff9a30', '#ffe08a'][floor(rnd(i, 4) * 4 * (stem ? 0.8 : 1))], cx, cy, (stem ? 30 : 50) * easeOut(boom) + 4); }
  }
};
const dynamite: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 62 * e.size * e.grow;
  if (e.strike < 1) at(g, x, y, sin(e.t * 2) * 0.15 + e.strike * 11 * e.dir, s, s, () => { for (const k of [1, -1, 0]) { g.fillStyle = k ? '#b01c24' : '#f03a3a'; g.fillRect(k * 0.46 - 0.27, -1, 0.54, 2); g.fillStyle = '#ffb0a0'; g.fillRect(k * 0.46 - 0.18, -0.94, 0.1, 1.86); } g.fillStyle = '#3a3040'; g.fillRect(-0.78, -0.4, 1.56, 0.2); g.fillRect(-0.78, 0.3, 1.56, 0.2); curve(g, '#e8d8b0', 0.09, 0, -1, 0.1, -1.6, 0.6, -1.5); add(g, () => { glow(g, '#ffd84d', 0.6, -1.5, 1, 1); for (let i = 0; i < 9; i++) { const a = rnd(i, floor(e.t * 20)) * TAU; line(g, '#fff0a0', 0.07, 0.6, -1.5, 0.6 + cos(a) * 0.6, -1.5 + sin(a) * 0.6); } }); });
  burst(g, e.pal, e.tx, e.ty, 250 * e.size, e.hit * 1.3, 2);
};
const explosion: Draw = (g, e) => {
  add(g, () => glow(g, e.pal[1], e.x, e.y, 150 * e.size * e.grow, 0.8));
  if (e.strike < 0.1) for (let k = 0; k < 3; k++) burst(g, e.pal, e.x + cos(k * 2.1) * 40, e.y + sin(k * 2.1) * 34, 84 * e.size * e.grow, frac(e.t * 1.4 + k / 3), floor(e.t * 1.4 + k / 3) + k);
  for (let k = 0; k < 7; k++) burst(g, e.pal, lerp(e.x, e.tx, (k + 1) / 7), lerp(e.y, e.ty, (k + 1) / 7) + (rnd(k, 1) - 0.5) * 60, (90 + k * 22) * e.size, k === 6 ? (e.strike - 0.86) * 2 + e.hit : (e.strike - k * 0.12) * 2.6, k);
};
const fireworks: Draw = (g, e) => add(g, () => {
  const C = ['#ff4f80', '#ffd23f', '#40e0ff', '#7dff8a', '#c080ff'];
  const bloom = (x: number, y: number, r: number, p: number, i: number) => { if (p <= 0 || p >= 1) return; for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU, d = r * easeOut(p) * (k % 2 ? 1 : 0.66); line(g, alpha(k % 2 ? C[i % 5] : '#ffffff', 1 - p), 6, x + cos(a) * d * 0.75, y + sin(a) * d * 0.75 + p * p * 50, x + cos(a) * d, y + sin(a) * d + p * p * 60); } glow(g, C[i % 5], x, y, r * 0.8 * (1 - p), 0.8); };
  for (let i = 0; i < 4; i++) { const q = frac(e.t * 0.8 + i * 0.27); bloom(e.x + (rnd(i, floor(e.t * 0.8 + i * 0.27)) - 0.5) * 260, e.y - 30 + (i % 2) * 60, 95 * e.size * e.grow, q, i + floor(e.t)); }
  for (let i = 0; i < 9; i++) { const p = unit(e.strike * 1.8 - i * 0.085), [x, y] = [lerp(e.hx, e.tx + (rnd(i, 1) - 0.5) * 150, p), lerp(e.hy, e.ty + (rnd(i, 2) - 0.5) * 190, p) - sin(p * PI) * 170]; if (p > 0 && p < 1) { line(g, C[i % 5], 8, x, y, lerp(x, e.hx, 0.12), lerp(y, e.hy, 0.12) + 14); star(g, '#ffffff', x, y, 20, e.t * 9); } bloom(x, y, 130 * e.size, unit((e.strike * 1.8 - i * 0.085 - 1) * 1.6 + e.hit), i); }
});

/* ---------------- mind ---------------- */

const machine: Draw = (g, e) => {
  const [x, y] = [e.x, e.y + sin(e.t * 2) * 6], s = 84 * e.size * e.grow;
  add(g, () => glow(g, e.pal[1], x, y, s * 2.6, 0.5));
  at(g, x, y, 0, s, s, () => {
    for (let k = 0; k < 6; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = (k - 2.5) * 0.28; const p = [a * 1 + b * o, b * 1 + a * o, a * 1.35 + b * o, b * 1.35 + a * o, a * 1.6 + b * o * 1.7, b * 1.6 + a * o * 1.7]; line(g, e.pal[1], 0.07, ...p); oval(g, frac(e.t * 2 + k * 0.3) < 0.5 ? '#ffffff' : e.pal[2], p[4], p[5], 0.09); }
    g.fillStyle = '#0a2030'; g.fillRect(-1, -1, 2, 2); g.fillStyle = e.pal[0]; g.fillRect(-0.88, -0.88, 1.76, 1.76); g.fillStyle = '#062028'; g.fillRect(-0.72, -0.72, 1.44, 1.44);
    const wink = frac(e.t * 0.4) < 0.06 ? 0.03 : 0.19;
    for (const k of [-0.34, 0.34]) oval(g, e.pal[2], k + e.dir * 0.08, -0.15, 0.13, wink);
    for (let k = 0; k < 9; k++) { const h = 0.04 + 0.13 * Math.abs(sin(e.t * 9 + k)); g.fillStyle = e.pal[1]; g.fillRect(-0.46 + k * 0.105, 0.36 - h, 0.06, h * 2); }
  });
  for (let i = 0; i < 40 * unit(e.strike * 6); i++) { const p = frac(rnd(i, 1) + e.t * 0.9) * min(1, e.strike * 1.2), lane = (i % 8) - 3.5; letter(g, rnd(i, floor(e.t * 6)) > 0.5 ? '1' : '0', lerp(x, e.tx, p), lerp(y + lane * 12, e.ty + lane * 28, p), 25 + p * 9, 0, i % 3 ? e.pal[2] : '#ffffff', '#04202c'); }
};
const nightmare: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.x, e.tx, p * 0.85), lerp(e.y, e.ty - 60, p)], s = 118 * e.size * e.grow * (1 + p * 0.5);
  for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * TAU + e.t * 0.4, d = s * (0.5 + rnd(i, 2) * 0.75); oval(g, alpha(i % 3 ? '#0a0418' : '#2a0e44', 0.75), x + cos(a) * d, y + sin(a) * d, s * 0.34); }
  for (const k of [-1, 1]) for (let f = 0; f < 4; f++) curve(g, '#0a0418', 15 - f * 2, x + k * s * 0.7, y + s * 0.4, x + k * s * (1.5 + f * 0.1), y + s * (0.1 + f * 0.3), x + k * s * (1.05 + f * 0.05) + e.dir * s * 0.7 * p, y + s * (0.5 + f * 0.28) + sin(e.t * 6 + f) * 8);
  const hot = '#ff3050';
  for (const k of [-1, 1]) { poly(g, hot, x + k * s * 0.13, y - s * 0.06, x + k * s * 0.62, y - s * 0.42, x + k * s * 0.5, y + s * 0.03); oval(g, '#fff0a0', x + k * s * 0.38 + e.dir * 4, y - s * 0.13, s * 0.045, s * 0.09); }
  const pts: number[] = [], low: number[] = [];
  for (let i = 0; i <= 14; i++) { const q = i / 14 - 0.5; pts.push(x + q * s * 1.5, y + s * (0.52 - q * q * 1.3 + (i % 2 ? 0.17 : 0))); low.unshift(x + q * s * 1.5, y + s * (0.6 - q * q * 1.5 + (0.2 + p * 0.25) * (1 - 4 * q * q) - (i % 2 ? 0.13 : 0) * (1 - 4 * q * q))); }
  poly(g, hot, ...pts, ...low);
};
const dream: Draw = (g, e) => {
  const s = 92 * e.size * e.grow, y = e.y + sin(e.t * 1.6) * 9;
  add(g, () => { glow(g, e.pal[1], e.x, y, s * 2.7, 0.55); for (let i = 0; i < 26; i++) star(g, alpha(e.pal[2 + (i % 2)], 0.5 + 0.5 * sin(e.t * 4 + i)), e.x + (rnd(i, 1) - 0.5) * s * 4, y + (rnd(i, 2) - 0.5) * s * 2.7, 13); });
  g.fillStyle = '#ffe890'; g.beginPath(); g.arc(e.x, y, s, 0.6, TAU - 0.6 + 0.02); g.arc(e.x + s * 0.55, y, s * 0.72, TAU - 0.95, 0.95, true); g.fill();
  curve(g, '#a07820', 5, e.x - s * 0.62, y - s * 0.1, e.x - s * 0.48, y + s * 0.06, e.x - s * 0.34, y - s * 0.1);
  for (let k = 0; k < 7; k++) oval(g, alpha(k % 2 ? '#ffffff' : '#e0d0ff', 0.92), e.x + (k - 3) * s * 0.42, y + s * 0.95 + (k % 2) * 9, s * 0.42, s * 0.27);
  for (let i = 0; i < 9; i++) { const p = e.strike ? ease(unit(e.strike * 1.7 - i * 0.08)) : 0; if (p >= 1) continue; const a = frac(i / 9 + e.t * 0.3), [hx, hy] = [e.x + s * (0.5 + a * 1.4) * e.dir, y - s * (0.2 + a * 1.4)]; letter(g, 'z', lerp(hx, e.tx, p), lerp(hy, e.ty - 60 + (i % 3) * 30, p) + sin(e.t * 3 + i) * 12, (22 + a * 34 + p * 26) * e.grow, sin(e.t * 2 + i) * 0.3, i % 2 ? '#ffffff' : e.pal[2], e.pal[0]); }
};
const hypnosis: Draw = (g, e) => {
  const disc = (x: number, y: number, r: number) => { oval(g, e.pal[0], x, y, r * 1.07); oval(g, '#ffffff', x, y, r); at(g, x, y, e.t * 4 * e.dir, r, r, () => { for (let arm = 0; arm < 3; arm++) { const a: number[] = [], b: number[] = []; for (let i = 0; i <= 26; i++) { const q = i / 26, t = arm * 2.094 + q * 7.4; a.push(cos(t) * q * 0.97, sin(t) * q * 0.97); b.unshift(cos(t + 0.95) * q * 0.97, sin(t + 0.95) * q * 0.97); } poly(g, arm === 1 ? '#5a26b8' : '#1c0a48', ...a, ...b); } }); };
  const r = 104 * e.size * e.grow;
  add(g, () => glow(g, e.pal[1], e.x, e.y, r * 2.4, 0.6));
  for (let i = 6; i > 0; i--) { const p = unit(e.strike * 1.5 - i * 0.09); if (p > 0 && p < 1) disc(lerp(e.x, e.tx, p), lerp(e.y, e.ty, p), r * (0.3 + p * 0.55)); }
  disc(e.x, e.y, r);
};
const brain: Draw = (g, e) => {
  const s = 90 * e.size * e.grow * (1 + 0.04 * sin(e.t * 7)), [x, y] = [e.x, e.y];
  add(g, () => { glow(g, e.pal[1], x, y, s * 2.6, 0.7); for (let k = 0; k < 5; k++) { const p = frac(k / 5 + e.t * 0.6); ring(g, alpha(e.pal[2], 1 - p), 6, x, y, s * (1 + p * 1.2), s * (0.8 + p)); } });
  at(g, x, y, 0, e.dir * s, s, () => {
    poly(g, '#c05090', -0.42, 0.45, -0.1, 0.4, -0.2, 1.05, -0.45, 1);
    for (const [a, b, r] of [[-0.62, 0, 0.4], [-0.4, -0.38, 0.4], [0, -0.52, 0.42], [0.42, -0.38, 0.4], [0.66, 0, 0.36], [0.3, 0.2, 0.42], [-0.25, 0.22, 0.44]]) { oval(g, '#b84a88', a, b, r + 0.05); oval(g, '#ff9fd0', a - 0.03, b - 0.04, r * 0.92); }
    for (const [a, b, c, d, f, h] of [[-0.8, -0.05, -0.5, -0.35, -0.3, 0], [-0.55, -0.5, -0.2, -0.2, 0, -0.6], [-0.1, -0.3, 0.2, 0.1, 0.35, -0.35], [0.3, -0.62, 0.45, -0.2, 0.75, -0.25], [0.1, 0.35, 0.4, -0.05, 0.75, 0.1], [-0.5, 0.35, -0.1, 0.05, 0.15, 0.35]]) curve(g, '#a83a78', 0.08, a, b, c, d, f, h);
  });
  if (e.strike) add(g, () => { for (let i = 0; i < 4; i++) { const pts: number[] = [], reach = min(1, e.strike * 1.3); for (let k = 0; k <= 40; k++) { const q = (k / 40) * reach; pts.push(lerp(x, e.tx, q), lerp(y, e.ty, q) + sin(q * 24 - e.t * 14 + i * 1.6) * (14 + 34 * sin(q * PI))); } line(g, alpha(e.pal[1 + (i % 3)], 0.9), 6, ...pts); } glow(g, e.pal[2], e.tx, e.ty - 70, 120 * unit(e.strike * 1.3 - 0.4), 0.9); });
};
const lift: Draw = (g, e) => {
  for (let i = 0; i < 9; i++) {
    const p = ease(unit(e.strike * 1.9 - i * 0.1)), a = e.t * 0.9 + i * 0.7, d = (i ? 130 : 0) * e.size, x = lerp(e.x + cos(a) * d * 1.3, e.tx, p), y = lerp(lerp(0, e.y + sin(a) * d * 0.7, easeOut(e.grow)), e.ty + (rnd(i, 1) - 0.5) * 130, p), s = (i ? 24 + rnd(i, 2) * 14 : 56) * e.size * max(0.2, e.grow);
    if (p >= 1) continue;
    add(g, () => { glow(g, e.pal[1], x, y, s * 2.1, 0.8); if (p > 0.02) line(g, alpha(e.pal[1], 0.5), s, x, y, lerp(x, e.x, 0.25), lerp(y, e.y, 0.25)); });
    rock(g, x, y, s * 1.16, a + p * 6, e.pal[2], e.pal[2]); rock(g, x, y, s, a + p * 6);
  }
  add(g, () => { for (let k = 0; k < 4; k++) { const p = frac(k / 4 + e.t); ring(g, alpha(e.pal[2], (1 - p) * (1 - e.strike)), 6, e.hx - e.dir * 74, -205, 30 + p * 60, 24 + p * 50); } });
};
const paradox: Draw = (g, e) => {
  const tri = (x: number, y: number, r: number, turn: number) => at(g, x, y, turn, r, r, () => { const P = (k: number, d: number) => [cos(-PI / 2 + k * 2.0944) * d, sin(-PI / 2 + k * 2.0944) * d]; const mixp = (a: number[], b: number[], q: number) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; for (let k = 0; k < 3; k++) { const [A, B, a, b] = [P(k, 1.1), P(k + 1, 1.1), P(k, 0.36), P(k + 1, 0.36)]; const c = P(k + 1, 0.36), out = mixp(B, P(k + 2, 1.1), 0.19), o2 = mixp(A, B, 0.0); poly(g, [e.pal[1], e.pal[2], e.pal[0]][k], ...o2, ...B, ...out, ...mixp(a, b, 1.55), ...c, ...a); } });
  const [x, y] = body(e, 1), r = 112 * e.size * e.grow;
  add(g, () => { glow(g, e.pal[1], x, y, r * 2.2, 0.6); for (let k = 1; k < 7; k++) { const q = max(0, e.strike - k * 0.06); if (e.strike) ring(g, alpha(e.pal[2], 0.7 - k * 0.1), 5, lerp(e.x, e.tx, ease(q)), lerp(e.y, e.ty, ease(q)), r * (1 - k * 0.08)); } });
  tri(x, y, r, e.t * 0.8 + e.strike * 5);
};
const lotus: Draw = (g, e) => {
  const s = 96 * e.size * e.grow, y = e.y + 20 + sin(e.t * 1.4) * 8;
  add(g, () => { glow(g, e.pal[1], e.x, y - 20, s * 2.6, 0.55); for (let k = 0; k < 4; k++) { const p = frac(k / 4 + e.t * 0.3); ring(g, alpha(e.pal[2], 1 - p), 5, e.x, y - 20, s * (0.8 + p * 1.5)); } });
  for (const [n, l, c, w] of [[7, 1.3, '#d85aa8', 1.25], [6, 1.1, '#ff8fd0', 0.95], [5, 0.85, '#ffc8ec', 0.65]] as const) for (let k = 0; k < n; k++) { const a = -PI / 2 + ((k + 0.5) / n - 0.5) * 2 * w * e.grow; at(g, e.x, y + s * 0.4, a, s * l, s * l, () => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.5, -0.32, 1, 0); g.quadraticCurveTo(0.5, 0.32, 0, 0); g.fill(); line(g, alpha('#ffffff', 0.5), 0.025, 0.15, 0, 0.85, 0); }); }
  add(g, () => { glow(g, '#ffe890', e.x, y, s * 0.7, 0.9); flow(e, 40, 0.8, (px, py, p, i) => at(g, px, py, e.t * 3 + i, 15, 15, () => poly(g, i % 2 ? '#ff8fd0' : '#ffffff', -1, 0, 0, -0.5, 1, 0, 0, 0.5)), 80); });
};
const question: Draw = (g, e) => { for (let i = 0; i < 13; i++) { const p = ease(unit(e.strike * 1.8 - i * 0.065)), a = e.t * 0.8 + i * 1.3, d = (i ? 60 + (i % 3) * 52 : 0) * e.size * e.grow, fade = 1 - p; if (p < 1) letter(g, i % 4 === 3 ? '…' : '?', lerp(e.x + cos(a) * d * 1.3, e.tx, p), lerp(e.y + sin(a) * d * 0.75, e.ty - 50, p) - sin(p * PI) * 60, (i ? 44 : 128) * e.size * max(0.1, e.grow) * (0.5 + fade * 0.5), sin(e.t * 2 + i) * 0.35 + p * 3, i % 2 ? e.pal[2] : '#ffffff', e.pal[0]); } };

/* ---------------- sound ---------------- */

const magnet: Draw = (g, e) => {
  const s = 86 * e.size * e.grow, a = atan2(e.ty - e.y, e.tx - e.x) - PI / 2;
  add(g, () => { for (let k = 0; k < 6; k++) { const q = frac(k / 6 + e.t * 0.8); at(g, e.x, e.y, a, 1, 1, () => ring(g, alpha(k % 2 ? '#7ab8ff' : '#ff8a9a', 1 - q), 6, 0, s * 1.1 + q * 110, s * (0.7 + q * 0.6), 30 + q * 50, 0.2, PI - 0.2)); } });
  at(g, e.x, e.y, a, s, s, () => { ring(g, '#7a1020', 0.62, 0, 0, 0.72, 0.72, PI, TAU); ring(g, '#f03a48', 0.5, 0, 0, 0.72, 0.72, PI, TAU); for (const k of [-0.72, 0.72]) { g.fillStyle = '#f03a48'; g.fillRect(k - 0.25, 0, 0.5, 0.6); g.fillStyle = '#e8eef8'; g.fillRect(k - 0.27, 0.6, 0.54, 0.4); } ring(g, '#ff9aa4', 0.1, 0, 0, 0.86, 0.86, 3.6, 5.2); });
  /* loose metal is torn along */
  for (let i = 0; i < 16; i++) { const p = unit(e.strike * 1.8 - rnd(i, 1) * 0.7), [x, y] = [lerp(e.x + (rnd(i, 2) - 0.5) * 300 * e.grow, e.tx, ease(p)), lerp(e.y + 60 + rnd(i, 3) * 110, e.ty + (rnd(i, 4) - 0.5) * 120, ease(p))]; if (p < 1) at(g, x, y, e.t * 4 + i, 15, 15, () => { if (i % 2) { poly(g, '#dbe8f8', -1, -0.3, 1, -0.3, 1, 0.3, -1, 0.3); poly(g, '#94aed0', -1.2, -0.7, -0.8, -0.7, -0.8, 0.7, -1.2, 0.7); } else { ring(g, '#b8c8e0', 0.5, 0, 0, 0.8); } }); }
};
const bell: Draw = (g, e) => {
  const s = 96 * e.size * e.grow, swing = sin(e.t * 5) * 0.42, y = e.y - s * 0.8;
  add(g, () => { glow(g, '#ffc53d', e.x, e.y, s * 2.3, 0.5); if (e.strike) for (let i = 0; i < 9; i++) { const p = frac(i / 9 + e.t); if (p < e.strike * 1.15) ring(g, alpha(i % 2 ? '#ffe08a' : '#ffffff', 0.95), 10, lerp(e.x, e.tx, p), lerp(e.y, e.ty, p), 24 + p * 30, 50 + p * 90); } });
  at(g, e.x, y, swing, s, s, () => { oval(g, '#8a5a10', sin(e.t * 5 - 0.9) * 0.25, 1.75, 0.2); g.fillStyle = '#b07a18'; g.beginPath(); g.moveTo(-0.95, 1.6); g.bezierCurveTo(-0.55, 1.2, -0.65, 0.1, 0, 0.08); g.bezierCurveTo(0.65, 0.1, 0.55, 1.2, 0.95, 1.6); g.fill(); g.fillStyle = '#ffd050'; g.beginPath(); g.moveTo(-0.8, 1.52); g.bezierCurveTo(-0.45, 1.15, -0.55, 0.2, -0.08, 0.16); g.bezierCurveTo(0.2, 0.2, 0.2, 1.1, 0.4, 1.52); g.fill(); line(g, '#fff0b0', 0.08, -0.42, 1.2, -0.32, 0.5); g.fillStyle = '#8a5a10'; g.fillRect(-1, 1.5, 2, 0.16); ring(g, '#b07a18', 0.12, 0, 0, 0.16); });
};
const music: Draw = (g, e) => {
  const note = (x: number, y: number, s: number, turn: number, c: string, k: number) => at(g, x, y, turn, s, s, () => { for (const [col, w] of [[e.pal[0], 0.16], [c, 0]] as const) { oval(g, col, -0.35, 0.7, 0.36 + w, 0.27 + w, -0.3); if (k % 2) oval(g, col, 0.75, 0.5, 0.36 + w, 0.27 + w, -0.3); line(g, col, 0.13 + w, -0.05, 0.62, -0.05, -0.85); if (k % 2) { line(g, col, 0.13 + w, 1.05, 0.42, 1.05, -1.05); line(g, col, 0.26 + w, -0.08, -0.82, 1.08, -1.02); } else curve(g, col, 0.18 + w, -0.05, -0.85, 0.2, -0.4, 0.5, -0.25); } });
  add(g, () => { glow(g, e.pal[1], e.x, e.y, 230 * e.size * e.grow, 0.5); for (let k = 0; k < 5; k++) { const pts: number[] = []; for (let i = 0; i <= 40; i++) { const q = i / 40, reach = max(0.02, e.strike * 1.15), x = e.strike ? lerp(e.x, e.tx, min(1, q * reach)) : e.x + (q - 0.5) * 380 * e.size * e.grow; pts.push(x, (e.strike ? lerp(e.y, e.ty, min(1, q * reach)) : e.y) + (k - 2) * 19 + sin(q * 8 - e.t * 5) * 20); } line(g, alpha(e.pal[2], 0.75), 4, ...pts); } });
  for (let i = 0; i < 12; i++) { const p = ease(unit(e.strike * 1.8 - i * 0.07)), q = frac(i / 12 + e.t * 0.12) - 0.5; if (p < 1) note(lerp(e.x + q * 380 * e.size * e.grow, e.tx, p), lerp(e.y + sin((q + 0.5) * 8 - e.t * 5) * 20 + ((i * 7) % 5 - 2) * 17, e.ty + (rnd(i, 1) - 0.5) * 120, p) - sin(p * PI) * 60, (25 + p * 14) * e.size * e.grow, sin(e.t * 5 + i) * 0.25 + p * 5, ['#ffffff', '#ffd84d', '#70e8ff', '#ff9fd8'][i % 4], i); }
};
const silence: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty - 20, p)], r = 115 * e.size * e.grow * (1 + p * 0.4);
  for (let k = 0; k < 5; k++) { const q = 1 - frac(k / 5 + e.t * 0.5); ring(g, alpha('#d8d0e8', (1 - q) * 0.8), 5, x, y, r * (1 + q)); }
  oval(g, 'rgba(10,6,24,.86)', x, y, r); ring(g, '#ffffff', 6, x, y, r);
  at(g, x, y, 0, r / 100, r / 100, () => { poly(g, '#ffffff', -52, -17, -26, -17, 4, -44, 4, 44, -26, 17, -52, 17); line(g, '#ff4a6a', 13, 24, -24, 66, 24); line(g, '#ff4a6a', 13, 66, -24, 24, 24); });
};
const scream: Draw = (g, e) => {
  const s = 92 * e.size * e.grow, open = 0.55 + 0.12 * sin(e.t * 34), a = atan2(e.ty - e.y, e.tx - e.x);
  add(g, () => { glow(g, e.pal[1], e.x, e.y, s * 2.3, 0.6); if (e.strike) for (let i = 0; i < 26; i++) { const p = frac(rnd(i, 1) + e.t * 1.8) * min(1, e.strike * 1.3), off = (rnd(i, 2) - 0.5) * 0.7, far = hypot(e.tx - e.x, e.ty - e.y), pts: number[] = []; for (let k = 0; k < 6; k++) pts.push(e.x + cos(a + off) * (p * far + k * 17), e.y + sin(a + off) * (p * far + k * 17) + (k % 2 ? 13 : -13)); line(g, alpha(e.pal[1 + (i % 3)], 0.95), 7, ...pts); } });
  at(g, e.x, e.y, sin(e.t * 40) * 0.03, s, s, () => { g.fillStyle = e.pal[0]; g.beginPath(); g.ellipse(0, 0, 1.08, open * 1.5 + 0.2, 0, 0, TAU); g.fill(); g.fillStyle = '#ff5f78'; g.beginPath(); g.ellipse(0, 0, 0.98, open * 1.5 + 0.1, 0, 0, TAU); g.fill(); g.save(); g.beginPath(); g.ellipse(0, 0, 0.8, open * 1.4, 0, 0, TAU); g.clip(); g.fillStyle = '#3a0418'; g.fillRect(-1, -2, 2, 4); oval(g, '#ff7a90', 0, open * 1.3, 0.55, 0.4); g.fillStyle = '#ffffff'; for (let k = -4; k < 4; k++) { g.fillRect(k * 0.2 + 0.02, -open * 1.4, 0.17, 0.3); g.fillRect(k * 0.2 + 0.02, open * 1.4 - 0.2, 0.17, 0.3); } g.restore(); });
};
const pulse: Draw = (g, e) => {
  const far = hypot(e.tx - e.x, e.ty - e.y) * 1.1, beat = floor(e.t * 15), s = e.size * e.grow;
  add(g, () => {
    glow(g, e.pal[1], e.x, e.y, 170 * s, 0.8);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const r = (e.strike ? max(60, far * unit(e.strike * 1.15 - k * 0.2)) : 62) * (e.strike ? 1 : s), a = (i / 12) * TAU, b = a + TAU / 12; zap(g, k ? e.pal[1] : e.pal[2], 9 - k * 3, e.x + cos(a) * r, e.y + sin(a) * r * 0.75, e.x + cos(b) * r, e.y + sin(b) * r * 0.75, beat + i, 0.35, 1); }
    ring(g, alpha(e.pal[3], 0.5), 5, e.x, e.y, far * e.strike, far * e.strike * 0.75);
  });
  oval(g, '#ffffff', e.x, e.y, 24 * s);
  if (e.hit) for (let i = 0; i < 26; i++) { const c = rnd(i, beat); g.fillStyle = ['#ff3a6a', '#40e0ff', '#ffffff'][i % 3]; g.fillRect(e.tx - 100 + c * 160, -260 + rnd(i, beat + 1) * 250, 60 * c + 8, 7); }
};
const thunder: Draw = (g, e) => {
  const [x, y] = rainCloud(e), s = e.size * max(0.1, e.grow), beat = floor(e.t * 13), hot = e.strike > 0.45;
  cloudAt(g, x, y, s * 1.1, ['#1c1840', '#3a3470', '#6a62a8']);
  add(g, () => { if (rnd(beat, 1) > 0.4) glow(g, '#ffe84d', x + (rnd(beat, 2) - 0.5) * 180, y, 150 * s, 0.8); if (hot) for (let k = 0; k < 3; k++) { const X = e.tx + (k - 1) * 46; zap(g, alpha(e.pal[1], 0.9), 17, x + (k - 1) * 60, y + 20, X, 2, beat + k, 0.13, 3); zap(g, '#fff4a0', 7, x + (k - 1) * 60, y + 20, X, 2, beat + k, 0.13, 3); } for (let k = 0; k < 5; k++) { const p = frac(k / 5 + e.t * 0.9); ring(g, alpha(hot ? '#ffffff' : e.pal[1], (1 - p) * 0.9), 11, hot ? e.tx : x, hot ? -20 : y, (60 + p * 330) * s, (30 + p * 150) * s); } });
};
const sonic: Draw = (g, e) => {
  const p = e.strike ** 1.4, [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)], s = 80 * e.size * e.grow, a = e.strike ? atan2(e.ty - e.y, e.tx - e.x) : e.dir > 0 ? 0 : PI;
  add(g, () => at(g, x, y, a, s, s, () => { for (let k = 0; k < 8; k++) { const q = frac(k / 8 + e.t * 1.5); ring(g, alpha(k % 2 ? '#ffffff' : e.pal[2], 1 - q), 0.15, 0.9 - q * 3.4, 0, 0.22 + q * 0.3, 0.3 + q * 1.8); } for (const k of [-1, 1]) for (let j = 0; j < 4; j++) line(g, alpha('#ffffff', 0.9 - j * 0.2), 0.1, 1.2 - j * 0.35, 0, -2.8 - j * 0.35, k * (2.2 - j * 0.1)); glow(g, e.pal[1], 1, 0, 1.6, 1); }));
};
const halo: Draw = (g, e) => add(g, () => {
  const [x, y] = body(e, 1), r = 110 * e.size * e.grow;
  glow(g, '#fff4d0', x, y, r * 1.1, 0.9); oval(g, '#ffffff', x, y, r * 0.2);
  ['#ff6060', '#ffb050', '#fff070', '#80f090', '#70c0ff'].forEach((c, k) => ring(g, alpha(c, 0.8), 7, x, y, r * (1 + k * 0.07)));
  line(g, alpha('#ffffff', 0.7), 6, x - r * 1.7, y, x + r * 1.7, y); line(g, alpha('#ffffff', 0.5), 5, x, y - r * 1.4, x, y + r * 1.4);
  for (const k of [-1, 1]) { glow(g, '#ffffff', x + k * r * 1.14, y, 46, 1); star(g, '#ffffff', x + k * r * 1.14, y, 34); }
});

/* ---------------- time ---------------- */

const hourglass: Draw = (g, e) => {
  const [x, y] = body(e, 0.55), s = 104 * e.size * e.grow, q = frac(e.t * 0.35), flip = q > 0.86 ? ease((q - 0.86) / 0.14) * PI : 0, sand = min(1, q / 0.86);
  add(g, () => glow(g, e.pal[1], x, y, s * 2.1, 0.6));
  at(g, x, y, flip + e.strike * 6, s, s, () => {
    const bulb = (k: number) => { g.beginPath(); g.moveTo(-0.62, k * 0.92); g.bezierCurveTo(-0.62, k * 0.35, -0.08, k * 0.2, -0.06, 0); g.lineTo(0.06, 0); g.bezierCurveTo(0.08, k * 0.2, 0.62, k * 0.35, 0.62, k * 0.92); g.closePath(); };
    for (const k of [-1, 1]) { g.fillStyle = 'rgba(210,235,255,.35)'; bulb(k); g.fill(); g.save(); bulb(k); g.clip(); g.fillStyle = '#ffd050'; if (k < 0) g.fillRect(-1, -0.92 + sand * 0.86, 2, 0.95 - sand * 0.86); else poly(g, '#ffd050', -0.9, 0.95, 0, 0.95 - sand * 0.95, 0.9, 0.95); g.restore(); ring(g, '#ffffff', 0.05, 0, k * 0.5, 0.4, 0.34, 3.4, 4.4); g.fillStyle = '#a86a28'; g.fillRect(-0.8, k > 0 ? 0.9 : -1.08, 1.6, 0.18); g.fillStyle = '#ffd890'; g.fillRect(-0.8, k > 0 ? 0.9 : -1.08, 1.6, 0.05); }
    if (sand < 1) line(g, '#ffd050', 0.06, 0, 0, 0, 0.9); for (const k of [-0.7, 0.7]) line(g, '#a86a28', 0.08, k, -0.95, k, 0.95);
  });
  flow(e, 170, 1.1, (px, py, p, i) => oval(g, i % 3 ? '#ffd050' : '#fff0b0', px, py + sin(i) * 20, 6 + p * 5), 74);
};
const tunnel: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty - 20, p)], r = 130 * e.size * e.grow * (1 + 0.35 * p);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#100828'; g.fillRect(x - r, y - r, r * 2, r * 2);
  for (let k = 0; k < 9; k++) { const q = frac(k / 9 + e.t * 0.45) ** 2, d = r * 1.3 * q, turn = q * 3 + e.t; ring(g, k % 2 ? e.pal[1] : '#70d0ff', 3 + q * 9, x, y, d); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + turn; line(g, alpha('#ffffff', q + 0.2), 2 + q * 5, x + cos(a) * d * 0.84, y + sin(a) * d * 0.84, x + cos(a) * d * 0.96, y + sin(a) * d * 0.96); } }
  add(g, () => glow(g, '#ffffff', x, y, r * 0.35, 1)); g.restore(); ring(g, e.pal[2], 8, x, y, r);
};
const infinity: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 130 * e.size * e.grow * (1 + 0.3 * e.strike), at2 = (q: number) => { const a = q * TAU, d = 1 + sin(a) ** 2; return [x + (s * 1.25 * cos(a)) / d, y + (s * 1.15 * sin(a) * cos(a)) / d] as const; };
  add(g, () => { glow(g, e.pal[1], x, y, s * 2, 0.6); for (let i = 0; i < 90; i++) { const q = i / 90, w = frac(q - e.t * 0.5), [a, b] = [at2(q), at2(q + 0.02)]; line(g, alpha(w > 0.85 ? '#ffffff' : e.pal[1 + (i % 2)], 0.35 + w * 0.65), 8 + w * 17, ...a, ...b); } for (let i = 0; i < 26; i++) { const [a, b] = at2(rnd(i, 1) + e.t * 0.15); star(g, '#ffffff', a + (rnd(i, 2) - 0.5) * 60, b + (rnd(i, 3) - 0.5) * 60, 11, e.t * 3); } });
};
/** An ordered block that falls to pieces, and the pieces take the target with them. */
const decay: Draw = (g, e) => {
  const age = /Age/.test(e.name), s = 17 * e.size * e.grow;
  add(g, () => glow(g, e.pal[1], e.x, e.y, 180 * e.size * e.grow, 0.4));
  for (let i = 0; i < 100; i++) {
    const [c, r] = [i % 10, floor(i / 10)], lost = unit((c + rnd(i, 1) * 4) / 11 - 0.45 + 0.25 * sin(e.t * 0.9)), p = ease(unit(e.strike * 1.9 - rnd(i, 2) * 0.8)), a = i * 2.4 + e.t * 2;
    const [x, y] = [lerp(e.x + e.dir * ((c - 4.5) * s + lost * 90) + cos(a) * lost * 30, e.tx + cos(a) * 60, p), lerp(e.y + (r - 4.5) * s + sin(a) * lost * 60, e.ty + sin(a) * 100, p)];
    if (age) at(g, x, y, a * 0.6, s * 1.3, s * 1.3, () => { g.fillStyle = ['#a86a28', '#7a4a20', '#d8a050'][i % 3]; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(0, -0.8, 1, 0); g.quadraticCurveTo(0, 0.8, -1, 0); g.fill(); line(g, '#4a2a10', 0.1, -1, 0, 1, 0); });
    else at(g, x, y, lost * a + p * 5, 1, 1, () => { g.fillStyle = mix(e.pal[1 + ((c + r) % 2)], '#4a4458', lost * 0.8); const k = s * (1 - lost * 0.45 - p * 0.3); g.fillRect(-k / 2, -k / 2, k * 0.94, k * 0.94); });
  }
};
const dominoes: Draw = (g, e) => {
  const n = 11, x0 = e.x - e.dir * 70, run = e.strike * (n + 1.5);
  for (let i = 0; i < n; i++) { const x = lerp(x0, e.tx - e.dir * 30, i / (n - 1)), h = (74 + i * 15) * e.size * e.grow, fall = ease(unit(run - i)) * 1.15; at(g, x, 4, e.dir * fall, 1, 1, () => { g.fillStyle = '#1a1428'; g.fillRect(-13, -h - 3, 26, h + 3); g.fillStyle = i % 2 ? '#fff4e0' : e.pal[2]; g.fillRect(-10, -h, 20, h); line(g, '#1a1428', 3, -10, -h / 2, 10, -h / 2); for (let k = 0; k < 4; k++) oval(g, '#1a1428', k % 2 ? 4 : -4, -h * (0.18 + k * 0.21), 3.6); }); }
  add(g, () => { const i = min(n - 1, floor(run)); if (e.strike) glow(g, e.pal[1], lerp(x0, e.tx, i / (n - 1)), -80, 150, 0.8); });
};
const melted: Draw = (g, e) => { const [x, y] = [e.x, e.y]; g.save(); g.translate(x, y); g.transform(1, 0.22 * sin(e.t), 0.35 * sin(e.t * 0.8), 1.15 + 0.12 * sin(e.t * 1.3), 0, 0); g.translate(-x, -y); clock(g, e); g.restore(); };

/* ---------------- weather, water and fire ---------------- */

const butterfly: Draw = (g, e) => {
  const [x, y] = body(e, 0.45), s = 60 * e.size * e.grow, flap = Math.abs(cos(e.t * 9)) * 0.8 + 0.2, p = ease(e.strike * 1.5 - 0.3);
  if (p > 0) for (let i = 0; i < 40; i++) { const q = i / 39, w = (18 + q * q * 190) * e.size * p, a = e.t * 11 + i * 1.9; ring(g, alpha(['#8a641f', '#e8b840', '#c0ffe8', '#ffffff'][(i + floor(e.t * 10)) % 4], 0.8), 7, lerp(x, e.tx, p) + sin(e.t * 3 + q * 5) * 26 * q, -q * 430 * p, w, w * 0.24, a, a + 3.6); }
  add(g, () => glow(g, '#40a0ff', x, y, s * 3, 0.6));
  at(g, x, y, sin(e.t * 2) * 0.12, s, s, () => { for (const k of [-1, 1]) at(g, 0, 0, 0, k * flap, 1, () => { for (const [c, z] of [['#10143a', 1], ['#2a7aff', 0.84], ['#70d8ff', 0.5]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(0.05, 0); g.bezierCurveTo(0.5 * z, -1.7 * z, 2.1 * z, -1.5 * z, 1.7 * z, -0.3 * z); g.bezierCurveTo(1.5 * z, 0.1, 0.6, 0.15, 0.05, 0.1); g.fill(); g.beginPath(); g.moveTo(0.05, 0.05); g.bezierCurveTo(1.3 * z, 0, 1.6 * z, 0.9 * z, 0.9 * z, 1.3 * z); g.bezierCurveTo(0.5 * z, 1.4 * z, 0.2, 0.7, 0.05, 0.2); g.fill(); } }); oval(g, '#10143a', 0, 0.15, 0.09, 0.6); for (const k of [-1, 1]) curve(g, '#10143a', 0.05, 0, -0.35, k * 0.1, -0.9, k * 0.35, -1.05); });
};
const breeze: Draw = (g, e) => {
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const q = frac(rnd(i, 1) + e.t * (0.8 + rnd(i, 2) * 0.7)), p = e.strike ? min(1, e.strike * 1.3) : 0, [x, y] = [lerp(lerp(e.x - 190 * e.size, e.x + 190 * e.size, q), lerp(e.x, e.tx + e.dir * 120, q), p), e.y + (i % 9 - 4) * 26 * e.size + p * (e.ty - e.y) * q], l = (60 + rnd(i, 3) * 130) * e.size * e.grow * sin(q * PI);
    if (i % 5 === 0) { const r = 26 * e.size * sin(q * PI); line(g, e.pal[2], 8, x - e.dir * l, y, x, y); ring(g, e.pal[2], 8, x, y - r, r, r, e.dir > 0 ? -PI * 0.9 : -PI / 2 - 0.9 * PI + PI * 0.4, PI / 2); }
    else curve(g, alpha(e.pal[1 + (i % 3)], 0.8), 5 + rnd(i, 4) * 6, x - e.dir * l, y, x - e.dir * l * 0.5, y - 16, x, y);
  }
  for (let i = 0; i < 12; i++) { const q = frac(rnd(i, 5) + e.t * 0.9); at(g, lerp(e.x - 150, e.strike ? e.tx : e.x + 150, e.dir > 0 || e.strike ? q : 1 - q), e.y + sin(q * 9 + i) * 60 + (i % 5 - 2) * 30, e.t * 5 + i, 12, 12, () => poly(g, i % 2 ? '#7ad050' : '#f0b040', -1, 0, 0, -0.55, 1, 0, 0, 0.55)); }
};
const sandstorm: Draw = (g, e) => {
  const x = lerp(e.x, e.tx, ease(e.strike)), h = 380 * e.size * e.grow;
  for (let i = 0; i < 120; i++) { const q = rnd(i, 1), a = e.t * 2.4 + i, w = (110 + q * 90) * e.size; oval(g, alpha(['#6e3d16', '#a8682c', '#d89a50', '#f4cc88'][i % 4], 0.72), x + e.dir * (rnd(i, 2) - 0.5) * w * 2.1 + cos(a) * 26, -q * h + sin(a) * 22, (30 + rnd(i, 3) * 34) * e.size * e.grow); }
  for (let i = 0; i < 50; i++) { const q = frac(rnd(i, 4) + e.t * 2); line(g, alpha('#ffe8b8', 0.8), 4, x + e.dir * (q - 0.5) * 460, -rnd(i, 5) * h, x + e.dir * (q - 0.5) * 460 + e.dir * 46, -rnd(i, 5) * h); }
};
const rain: Draw = (g, e) => {
  const kind = /Hail/.test(e.name) ? 2 : /Snow|Blizzard/.test(e.name) ? 1 : 0, [x, y] = rainCloud(e), s = e.size * max(0.1, e.grow), wild = /Blizzard/.test(e.name);
  const n = 40 + e.cost * 9, p = unit(e.strike * 2 - 0.4), low = lerp(y + 150 * s, 0, p);
  for (let i = 0; i < n; i++) {
    const q = frac(rnd(i, 1) + e.t * (kind === 1 ? 0.6 : 1.7)), px = x + (rnd(i, 2) - 0.5) * (280 + p * 90) * s + (wild ? e.dir * q * 170 : 0), py = lerp(y, low, q);
    if (kind === 1) at(g, px + sin(e.t * 2 + i) * 14, py, e.t * 2 + i, 1, 1, () => { const r = 7 + rnd(i, 3) * 8; for (let k = 0; k < 3; k++) line(g, '#ffffff', 3, cos(k * 1.05) * r, sin(k * 1.05) * r, -cos(k * 1.05) * r, -sin(k * 1.05) * r); });
    else if (kind) { oval(g, e.pal[1], px, py, 10 + rnd(i, 3) * 8); oval(g, '#ffffff', px - 3, py - 3, 6 + rnd(i, 3) * 4); }
    else line(g, alpha(e.pal[1 + (i % 3)], 0.9), 5, px, py, px - e.dir * 3, py - 34);
    if (p > 0.6 && q > 0.86) ring(g, alpha('#ffffff', 0.8), 3, px, 2, (q - 0.86) * 190, 5);
  }
  if (wild) breeze(g, { ...e, pal: ['#6fc8ff', '#c8f4ff', '#ffffff', '#ffffff'], grow: e.grow * 0.8 });
  cloudAt(g, x, y, s, kind ? ['#7a94c0', '#b8cce8', '#f0f8ff'] : ['#2a3a6a', '#4a62a0', '#8aa8dc']);
};
const waterfall: Draw = (g, e) => {
  const p = ease(e.strike * 1.6), X = lerp(e.x, e.tx, p), w = 96 * e.size * e.grow, top = lerp(e.y - 90, -900, p), low = lerp(e.y + 110 * e.grow, 6, ease(e.strike * 2));
  g.fillStyle = e.pal[0]; g.fillRect(X - w, top, w * 2, low - top);
  for (let i = 0; i < 40; i++) { const x = X + (rnd(i, 1) - 0.5) * w * 1.9, q = frac(rnd(i, 2) + e.t * 1.6), y = lerp(top, low, q); line(g, e.pal[1 + (i % 3)], 7 + rnd(i, 3) * 9, x, max(top, y - 120), x, y); }
  for (let i = 0; i < 40; i++) { const a = rnd(i, 4) * PI, d = frac(rnd(i, 5) + e.t * 1.6) * 130 * e.size * e.grow; oval(g, alpha('#ffffff', 0.85), X + cos(a) * d * 1.4, low - sin(a) * d * 0.7, 19 * (1 - d / 220)); }
};
const river: Draw = (g, e) => {
  const x0 = e.x - e.dir * 190 * e.grow, x1 = lerp(x0 + e.dir * 330 * e.size * e.grow, e.tx + e.dir * 110, ease(e.strike));
  for (let k = 0; k < 5; k++) { const pts: number[] = []; for (let i = 0; i <= 24; i++) { const q = i / 24; pts.push(lerp(x0, x1, q), -12 - (4 - k) * 15 * e.size * e.grow * (0.6 + 0.8 * sin(q * PI)) + sin(q * 13 - e.t * 7 + k) * 9); } g.lineCap = 'round'; line(g, [mix(e.pal[0], '#000000', 0.2), e.pal[0], e.pal[1], e.pal[2], e.pal[1]][k], 30 * e.size, ...pts); }
  for (let i = 0; i < 34; i++) { const q = frac(rnd(i, 1) + e.t * 0.8); oval(g, alpha('#ffffff', 0.85), lerp(x0, x1, q), -20 - rnd(i, 2) * 74 * e.size * sin(q * PI), 15, 5); }
};
const acid: Draw = (g, e) => {
  const [x, y] = body(e, 1), r = 84 * e.size * e.grow;
  add(g, () => glow(g, '#8aff3a', x, y, r * 2.3, 0.5));
  for (let i = 0; i < 11; i++) { const a = i * 0.57, b = r * (0.82 + 0.16 * sin(e.t * 5 + i * 2)); oval(g, '#2f7a14', x + cos(a) * b * 0.45, y + sin(a) * b * 0.45, r * 0.62); }
  oval(g, '#7ae02a', x, y, r * 0.86); oval(g, '#c8ff5a', x - r * 0.2, y - r * 0.24, r * 0.5);
  for (let i = 0; i < 12; i++) { const q = frac(rnd(i, 1) + e.t * 0.9); ring(g, '#f4ffc0', 4, x + (rnd(i, 2) - 0.5) * r * 1.3, y + r * (0.5 - q), 5 + rnd(i, 3) * 11); const d = frac(rnd(i, 4) + e.t * 1.1); oval(g, alpha('#7ae02a', 1 - d), x + (rnd(i, 5) - 0.5) * r * 1.5 - e.dir * d * 60 * e.strike, y + r * 0.6 + d * d * 190, 7, 12); }
  if (e.hit) for (let i = 0; i < 34; i++) { const a = rnd(i, 6) * TAU, d = easeOut(e.hit) * (60 + rnd(i, 7) * 200); oval(g, i % 2 ? '#7ae02a' : '#c8ff5a', e.tx + cos(a) * d, e.ty + sin(a) * d + e.hit * e.hit * 130, 17 * (1 - e.hit) + 3); }
};
const candle: Draw = (g, e) => {
  const s = 96 * e.size * e.grow, [x, y] = [e.x, e.y + 30];
  g.fillStyle = '#d8c8b0'; g.fillRect(x - s * 0.3, y, s * 0.6, s * 1.2); g.fillStyle = '#fff4e0'; g.fillRect(x - s * 0.3, y, s * 0.34, s * 1.2); oval(g, '#fffaf0', x, y, s * 0.3, s * 0.1); oval(g, '#fff4e0', x - s * 0.24, y + s * 0.2, s * 0.09, s * 0.26); line(g, '#3a2a20', 5, x, y, x, y - s * 0.2);
  const fire = (a: number, b: number, k: number) => { const w = sin(e.t * 9 + a) * k * 0.12; add(g, () => glow(g, '#ffb02e', a, b, k * 2.6, 0.7)); for (const [c, z] of [['#ff7a1c', 1], ['#ffd040', 0.7], ['#ffffff', 0.38]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(a + w * 2, b - k * 1.25 * z); g.bezierCurveTo(a + k * 0.75 * z, b - k * 0.1, a + k * 0.35 * z, b + k * 0.5 * z, a, b + k * 0.5 * z); g.bezierCurveTo(a - k * 0.35 * z, b + k * 0.5 * z, a - k * 0.75 * z, b - k * 0.1, a + w * 2, b - k * 1.25 * z); g.fill(); } };
  for (let i = 0; i < 5; i++) { const p = unit(e.strike * 1.7 - i * 0.14); if (p > 0 && p < 1) fire(lerp(x, e.tx, p), lerp(y - s * 0.5, e.ty, p) + sin(p * 9 + i) * 24, s * 0.4); }
  fire(x, y - s * 0.55, s * 0.55);
};
const plasma: Draw = (g, e) => {
  const [x, y] = body(e, 1), r = 100 * e.size * e.grow, beat = floor(e.t * 11);
  oval(g, 'rgba(30,6,70,.8)', x, y, r);
  add(g, () => { glow(g, '#a040ff', x, y, r * 1.7, 0.7); for (let k = 0; k < 9; k++) { const a = k * 0.7 + e.t * 0.7 * (k % 2 ? 1 : -1); zap(g, '#b050ff', 11, x, y, x + cos(a) * r, y + sin(a) * r, beat + k, 0.2, 1); zap(g, '#ffc0f8', 4, x, y, x + cos(a) * r, y + sin(a) * r, beat + k, 0.2, 1); glow(g, '#ff80e0', x + cos(a) * r, y + sin(a) * r, 34, 0.9); } glow(g, '#ffffff', x, y, r * 0.4, 1); });
  ring(g, alpha('#e0c0ff', 0.9), 5, x, y, r); ring(g, '#ffffff', 6, x, y, r * 0.88, r * 0.88, 3.7, 4.7);
};
const flare: Draw = (g, e) => add(g, () => {
  const r = 78 * e.size * e.grow, p = ease(e.strike * 1.25);
  glow(g, '#ff7a2b', e.x, e.y, r * 3, 0.8); oval(g, '#ff9a2a', e.x, e.y, r); oval(g, '#ffe08a', e.x, e.y, r * 0.8);
  for (let k = 0; k < 5; k++) { const [x1, y1] = p ? [lerp(e.x + e.dir * r * 1.6, e.tx, p), lerp(e.y + 20, e.ty + (k - 2) * 20, p)] : [e.x + e.dir * r * 1.5, e.y + r * 0.7], up = (170 + k * 34) * e.size * (0.6 + p * 0.8) * e.grow; for (const [c, w] of [['#ff4a1c', 22], ['#ffb02e', 11], ['#fff2b0', 4]] as const) curve(g, alpha(c, 0.75), w * e.size, e.x + e.dir * r * 0.5, e.y - r * 0.6 + k * 8, (e.x + x1) / 2, e.y - up + sin(e.t * 5 + k) * 16, x1, y1); }
});
const groundFire: Draw = (g, e) => { const x0 = e.x - e.dir * 80, x1 = lerp(x0 + e.dir * 190 * e.grow, e.tx + e.dir * 60, ease(e.strike)), tall = /storm/.test(e.name) ? 1.5 : 1; add(g, () => { for (let k = 0; k < 7; k++) { const q = k / 6, x = lerp(x0, x1, q); glow(g, e.pal[1], x, -60, 170 * e.size * e.grow, 0.4); flames(g, e, x, -40 * e.size, (42 + q * 34 * e.strike + rnd(k, 1) * 16) * e.size * e.grow * tall, 20, k * 3); } }); };
const avalanche: Draw = (g, e) => {
  const x = lerp(e.x - e.dir * 90, e.tx, ease(e.strike)), h = 250 * e.size * e.grow;
  for (let i = 0; i < 80; i++) { const q = rnd(i, 1), a = e.t * 5 * e.dir + i * 2.4, d = h * 0.42 * Math.sqrt(q), back = rnd(i, 2) * 250 * e.size * e.grow; oval(g, ['#8ab0e0', '#c0dcf8', '#ffffff'][floor(rnd(i, 3) * 3)], x - e.dir * back + cos(a) * d, -h * 0.42 * (1 - back / (420 * e.size + 1)) + sin(a) * d * 0.8, (24 + rnd(i, 4) * 30) * e.size * e.grow); }
  for (let i = 0; i < 9; i++) { const a = e.t * 6 * e.dir + i; rock(g, x + cos(a) * h * 0.35, -h * 0.45 + sin(a) * h * 0.32, 20 * e.size * e.grow, a, '#5a6a88', '#a8bcd8'); }
  for (let i = 0; i < 40; i++) { const q = frac(rnd(i, 5) + e.t * 1.4); oval(g, alpha('#ffffff', 0.8 * (1 - q)), x + e.dir * (q * 90 - 20), -rnd(i, 6) * h - q * 40, 13 * (1 - q) + 3); }
};
const iceberg: Draw = (g, e) => {
  const x = lerp(e.x - e.dir * 30, e.tx - e.dir * 20, ease(e.strike)), s = 210 * e.size * e.grow, land = /Glacier/.test(e.name);
  at(g, x, 8, sin(e.t * 1.4) * 0.03, e.dir * s, s, () => { poly(g, e.pal[0], -1.2, 0, -0.95, -0.55, -0.6, -0.78, -0.3, -1.35, 0.1, -1.62, 0.3, -1.2, 0.66, -0.98, 0.92, -0.4, 1.15, 0); poly(g, e.pal[1], -0.95, -0.55, -0.6, -0.78, -0.3, -1.35, 0.1, -1.62, 0.05, -0.8, -0.35, -0.3); poly(g, e.pal[3], -0.3, -1.35, 0.1, -1.62, 0.3, -1.2, 0.05, -0.8); poly(g, e.pal[2], 0.3, -1.2, 0.66, -0.98, 0.92, -0.4, 0.42, -0.35, 0.05, -0.8); poly(g, mix(e.pal[0], e.pal[1], 0.5), -0.35, -0.3, 0.05, -0.8, 0.42, -0.35, 0.2, 0, -0.3, 0); });
  for (let i = 0; i < 20; i++) oval(g, alpha(land ? '#ffffff' : ['#1f86ff', '#5fd8ff', '#ffffff'][i % 3], 0.9), x + (i / 19 - 0.5) * s * 2.7, 6 + sin(e.t * 4 + i) * 6, 30 * e.size, 11);
};
const freeze: Draw = (g, e) => {
  const flake = (x: number, y: number, r: number, turn: number, c: string) => at(g, x, y, turn, r, r, () => { for (let k = 0; k < 6; k++) at(g, 0, 0, (k * PI) / 3, 1, 1, () => { line(g, c, 0.09, 0, 0, 1, 0); for (const d of [0.4, 0.68]) for (const s of [-1, 1]) line(g, c, 0.07, d, 0, d + 0.24, s * 0.24); }); ring(g, c, 0.06, 0, 0, 0.26); });
  const [x, y] = body(e, 0.3), r = 130 * e.size * e.grow, p = ease(e.strike * 1.2);
  add(g, () => { glow(g, e.pal[1], x, y, r * 2, 0.7); flake(x, y, r * 1.07, e.t * 0.4, e.pal[1]); }); flake(x, y, r, e.t * 0.4, '#ffffff');
  for (let i = 0; i < 26 * min(1, p * 2); i++) { const q = i / 26, d = lerp(e.x - e.dir * 60, e.tx + e.dir * 130, q), up = easeOut(unit(p * 2.4 - q * 1.4)) * (60 + rnd(i, 1) * 130 + q * 90) * e.size; if (up > 2) { poly(g, e.pal[1], d - 22, 6, d + (rnd(i, 2) - 0.5) * 40, -up, d + 22, 6); poly(g, '#ffffff', d - 22, 6, d + (rnd(i, 2) - 0.5) * 40, -up, d - 3, 6); } }
  if (p > 0.7) for (let i = 0; i < 6; i++) flake(e.tx + cos(i) * 110, e.ty + sin(i) * 110, 30, e.t + i, '#ffffff');
};

/** Which drawing belongs to which idea; the first match counts. */
const SKINS: [RegExp, Draw][] = [
  ...POWERS, ...MOVES, ...BODIES,
  [/Galaxy/, galaxy], [/universe/i, universe], [/Outer space/, space], [/Wormhole/, portal], [/^Dark (matter|energy)/, web], [/^Gravity/, gravity], [/Vacuum/, vacuum], [/Eclipse/, eclipse], [/Supermassive/, supermassive],
  [/Quasar|Hypernova/, quasar], [/Pulsar|Neutron|Magnetar/, pulsar], [/^Sun$/, sun], [/^Star$/, shine], [/Big Bang/, bigBang], [/Antimatter/, antimatter], [/^Moon$/, moon], [/^Comet/, comet], [/Missile|Nuclear/, missile],
  [/Dynamite/, dynamite], [/^Explosion$/, explosion], [/Fireworks/, fireworks],
  [/Artificial/, machine], [/Nightmare|^Fear/, nightmare], [/^Dream|sleep/i, dream], [/Hypnosis/, hypnosis], [/Telepathy|Consciousness/, brain], [/Psychokinesis/, lift], [/Paradox/, paradox], [/Meditation/, lotus], [/Amnesia/, question],
  [/^Magnet$/, magnet], [/^Bell/, bell], [/^Music/, music], [/Silence/, silence], [/scream|yell|shout/i, scream], [/Electromagnetic/, pulse], [/^Thunder(storm)?$/, thunder], [/Sonic|Shock wave/, sonic], [/^Halo/, halo],
  [/Hourglass/, hourglass], [/Time travel/, tunnel], [/^(Infinity|Eternity)/, infinity], [/Entropy|Ageing/, decay], [/Causality/, dominoes], [/Time dilation/, melted],
  [/Chaos/, butterfly], [/^Wind$|Jet stream/, breeze], [/Dust storm|Desert/, sandstorm], [/^(Rain|Snow|Hail|Blizzard)/, rain], [/Waterfall/, waterfall], [/River/, river], [/^Acid/, acid],
  [/Candle/, candle], [/Plasma/, plasma], [/Solar flare/, flare], [/Wildfire|Firestorm/, groundFire], [/Avalanche/, avalanche], [/Iceberg|Glacier/, iceberg], [/Absolute zero|Ice age|Permafrost/, freeze],
];
const found = new Map<string, Draw | undefined>();
export function skinOf(name: string): Draw | undefined {
  if (!found.has(name)) { if (found.size > 400) found.clear(); found.set(name, SKINS.find(([test]) => test.test(name))?.[1]); }
  return found.get(name);
}

/** Colours that differ from the element's own, as long as no other word has changed the element. */
const TINTS: [RegExp, Element, Palette][] = [
  [/^Raven/, 'beast', ['#0c0a18', '#2c2a4c', '#5c5c94', '#c8d0ff']],
  [/^Eagle/, 'beast', ['#3a2010', '#8a5428', '#e8d0a0', '#ffffff']],
  [/Life Drain|Blood Magic/, 'life', ['#7a0420', '#e01840', '#ff7090', '#ffe0e8']],
  [/Shadow Army/, 'void', ['#1a0a4a', '#5a30e0', '#a080ff', '#ffffff']],
  [/Weighing/, 'void', ['#6a4a08', '#ffc53d', '#ffe8a0', '#ffffff']],
  [/Nullification/, 'void', ['#30384a', '#9098a8', '#d8dce8', '#ffffff']],
  [/Absolute Cut/, 'void', ['#1a0a4a', '#8060ff', '#d0c8ff', '#ffffff']],
  [/^Curse$/, 'void', ['#3a0430', '#d01880', '#ff70b8', '#ffe0f0']],
  [/Disintegration/, 'star', ['#4a1c8a', '#a860f0', '#e0b8ff', '#ffffff']],
  [/Berserk/, 'beast', ['#5a0410', '#ff1a28', '#ff7a4a', '#ffe0b0']],
  [/Kamehameha/, 'light', ['#0f3fb0', '#1f86ff', '#5fd8ff', '#ffffff']],
  [/Amaterasu/, 'fire', ['#000000', '#3a0a2a', '#8a1030', '#ff6a4a']],
  [/^Acid/, 'water', ['#1a7a34', '#6ae030', '#c8ff5a', '#fbffd0']],
  [/^Moon$/, 'star', ['#5a5f78', '#a8aec8', '#dfe4f4', '#ffffff']],
  [/Cursed Energy/, 'void', ['#101a70', '#2a5aff', '#7ad0ff', '#ffffff']],
  [/Haki|Getsuga|Bankai/, 'void', ['#300010', '#c01030', '#ff4a5a', '#ffd8d0']],
  [/Barrier Field/, 'light', ['#a04010', '#ff8a2a', '#ffd060', '#ffffff']],
  [/Sharingan|Tsukuyomi/, 'mind', ['#500010', '#d01020', '#ff5a4a', '#ffffff']],
  [/Geass/, 'mind', ['#600030', '#e0206a', '#ff8ab0', '#ffffff']],
  [/Zoltraak/, 'void', ['#28285a', '#6a6aff', '#d0d0ff', '#ffffff']],
  [/Ultra Instinct/, 'star', ['#3a4a8a', '#a0b8ff', '#e8f0ff', '#ffffff']],
  [/Serious Punch/, 'earth', ['#a01818', '#ff3a2a', '#ffd84d', '#ffffff']],
  [/Black Flash/, 'void', ['#200008', '#d01030', '#ff4060', '#ffffff']],
  [/Artificial/, 'mind', ['#0a4a5a', '#10c8d8', '#80fff0', '#ffffff']],
  [/Ghost/, 'mind', ['#4a5a9a', '#a8b8f0', '#eef4ff', '#ffffff']],
  [/Magnetar|Neutron|Pulsar/, 'star', ['#2a2ac0', '#5a9aff', '#c0e0ff', '#ffffff']],
  [/Infinity|Limitless/, 'void', ['#1030a0', '#30a0ff', '#a0f0ff', '#ffffff']],
];
export const tintOf = (c: Concept): Palette | undefined => TINTS.find(([test, element]) => element === c.element && test.test(c.base || c.name))?.[2];
