import type { Effect } from '../lib/types.ts';
import { ANIME } from './anime.ts';
import { add, body, type Draw, type Env, flames, flow } from './flight.ts';
import { skinOf } from './skins.ts';
import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, hypot, lerp, line, max, min, mix, oval, type Palette, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';

export const hole: Draw = (g, e) => {
  const [x, y] = body(e, 0.55);
  const r = 62 * e.size * e.grow;
  const disk = (front: boolean) => add(g, () => {
    for (let i = 0; i < 170; i++) {
      const d = r * (1.35 + rnd(i, 1) * 1.9);
      const a = rnd(i, 2) * TAU + (e.t * 260) / (d + 30);
      if (sin(a) > 0 !== front) continue;
      const c = e.pal[d < r * 1.75 ? 3 : d < r * 2.2 ? 2 : d < r * 2.8 ? 1 : 0];
      ring(g, alpha(c, 0.85), 5 * e.size, x, y, d, d * 0.27, a, a + 0.34, -0.16);
    }
  });
  add(g, () => glow(g, e.pal[1], x, y, r * 4, 0.5));
  disk(false);
  oval(g, '#000000', x, y, r * 1.12);
  add(g, () => { ring(g, e.pal[3], 5, x, y, r * 1.14); ring(g, alpha(e.pal[2], 0.8), 9, x, y, r * 1.24); });
  disk(true);
  /* it does not shoot: it drags the target's side of the world in */
  if (e.strike) add(g, () => {
    for (let i = 0; i < 70; i++) {
      const p = 1 - frac(rnd(i, 5) + e.t * 0.9), q = max(0, p - 0.09);
      const bend = (v: number) => [lerp(x, e.tx + e.dir * 50, v), lerp(y, e.ty + (rnd(i, 6) - 0.5) * 230, v) + sin(v * PI) * (rnd(i, 7) - 0.5) * 130] as const;
      if (1 - p < e.strike) line(g, alpha(e.pal[1 + (i % 3)], 0.9), 3.5, ...bend(p), ...bend(q));
    }
  });
};

const nova: Draw = (g, e) => {
  const [x, y] = body(e, 0.6);
  const squeeze = e.strike ? 1 - 0.55 * ease(e.strike * 2.4) + 1.2 * ease(e.strike * 2 - 1) : 1;
  const r = 60 * e.size * e.grow * squeeze;
  add(g, () => {
    glow(g, e.pal[0], x, y, r * 5, 0.6);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + e.t * 0.35 * (i % 2 ? 1 : -1);
      const d = r * (1.7 + 0.9 * sin(e.t * 5 + i * 2.4) + (i % 3) * 0.5);
      poly(g, alpha(e.pal[1 + (i % 2)], 0.6), x + cos(a + 0.09) * r, y + sin(a + 0.09) * r, x + cos(a) * d, y + sin(a) * d, x + cos(a - 0.09) * r, y + sin(a - 0.09) * r);
    }
    glow(g, e.pal[2], x, y, r * 2.2, 0.9);
    oval(g, e.pal[1], x, y, r);
    for (let i = 0; i < 20; i++) curve(g, alpha(e.pal[2], 0.7), 5, x + cos(i * 2.4 + e.t) * r * 0.9, y + sin(i * 2.4 + e.t) * r * 0.9, x + sin(i + e.t * 2) * r * 0.4, y, x + cos(i * 3.1) * r * 0.7, y + sin(i * 3.1 - e.t) * r * 0.7);
    oval(g, e.pal[3], x, y, r * 0.5);
  });
  const blast = unit(e.strike * 2 - 1);
  if (blast) add(g, () => { const d = hypot(e.tx - x, e.ty - y) * blast; for (let k = 0; k < 4; k++) ring(g, alpha(e.pal[3 - k], 0.8), 22 - k * 4, x, y, max(1, d - k * 24), max(1, (d - k * 24) * 0.8)); });
};

const flame: Draw = (g, e) => {
  add(g, () => {
    const r = 58 * e.size * e.grow;
    glow(g, e.pal[1], e.x, e.y, r * 3.6, 0.55);
    flames(g, e, e.x, e.y, r, 54);
    flow(e, 130, 1.5, (x, y, p, i) => oval(g, alpha(e.pal[p < 0.3 ? 3 : p < 0.65 ? 2 : 1], 0.7), x, y - p * 10 * rnd(i, 4), (12 + p * 34) * e.size * (0.5 + rnd(i, 5) * 0.6)), 60);
  });
};

const volcano: Draw = (g, e) => {
  const x = e.x, h = 230 * e.size * e.grow, water = e.name === 'Geyser';
  if (!water) {
    poly(g, '#3a1a20', x - h * 0.95, 4, x - h * 0.2, -h, x + h * 0.2, -h, x + h * 0.95, 4);
    poly(g, '#6e342c', x + h * 0.05, -h, x + h * 0.2, -h, x + h * 0.95, 4, x + h * 0.25, 4);
    add(g, () => { for (let i = 0; i < 6; i++) { const k = (i - 2.5) * 0.3; line(g, e.pal[1 + (i % 2)], 7, x + k * h * 0.3, -h, x + k * h * 0.7 + 8 * sin(i * 5), -h * 0.6, x + k * h * 1.1, -h * 0.28, x + k * h * 1.6, 2); } });
  }
  add(g, () => {
    glow(g, e.pal[1], x, -h, h * 0.9, 0.8);
    for (let i = 0; i < 90; i++) {
      const p = frac(rnd(i, 1) + e.t * 0.7), v = (rnd(i, 2) - 0.5) * h * 1.3;
      oval(g, alpha(e.pal[p < 0.3 ? 3 : p < 0.6 ? 2 : 1], 1 - p), x + v * p, -h - h * 1.7 * p + h * 1.9 * p * p, 9 * e.size * (1.2 - p));
    }
    for (let i = 0; i < 9; i++) { /* lava bombs */
      const p = unit(e.strike * 1.7 - i * 0.08);
      if (p > 0 && p < 1) for (let k = 0; k < 7; k++) { const q = max(0, p - k * 0.025); oval(g, alpha(e.pal[k < 2 ? 3 : k < 4 ? 2 : 1], 1 - k * 0.13), lerp(x, e.tx + (rnd(i, 3) - 0.5) * 60, q), lerp(-h, e.ty, q) - sin(q * PI) * (150 + rnd(i, 4) * 170), (17 - k * 1.7) * e.size); }
    }
    if (!water && e.strike) for (let k = 0; k < 3; k++) line(g, e.pal[1 + (k % 2)], 13 - k * 4, x, 4 + k * 3, lerp(x, e.tx, e.strike), 6 + k * 3);
  });
};

export const wave: Draw = (g, e) => {
  const h = 270 * e.size * e.grow * (1 - e.hit * 0.4), w = 330 * e.size;
  const front = lerp(e.x - e.dir * 40, e.tx + e.dir * 40, ease(e.strike));
  const X = (v: number) => front + e.dir * v;
  for (let k = 0; k < 4; k++) {
    const y = h * (1 - k * 0.17), s = sin(e.t * 3 + k) * 8;
    g.fillStyle = [mix(e.pal[0], '#000000', 0.25), e.pal[0], e.pal[1], e.pal[2]][k];
    g.beginPath();
    g.moveTo(X(-w - 260), 8);
    g.bezierCurveTo(X(-w * 0.9), -y * 0.35 + s, X(-w * 0.55 + k * 22), -y * 0.95, X(-20 + k * 14), -y + s);
    g.bezierCurveTo(X(64 - k * 9), -y * 1.03, X(92 - k * 13), -y * 0.74, X(44 - k * 7), -y * 0.6);
    g.bezierCurveTo(X(18 - k * 8), -y * 0.72, X(-34), -y * 0.5, X(-10 + k * 9), 8);
    g.fill();
  }
  for (let i = 0; i < 26; i++) { const p = frac(i / 26 + e.t * 0.22); curve(g, alpha(e.pal[2 + (i % 2)], 0.6), 3.5, X(-w * 0.75 * (1 - p) - 40), -h * (0.1 + p * 0.55), X(-w * 0.3), -h * (0.4 + p * 0.4), X(-14 + p * 20), -h * (0.55 + p * 0.38)); }
  for (let i = 0; i < 80; i++) { const p = frac(rnd(i, 1) + e.t * 0.9); oval(g, alpha('#ffffff', 1 - p * 0.8), X(-40 + rnd(i, 2) * 112 + p * 34), -h * (0.98 - rnd(i, 3) * 0.3) - 18 * sin(p * PI) + p * 60, 7 * (1 - p) + 2); }
  for (let i = 0; i < 40; i++) oval(g, alpha('#ffffff', 0.7), X(24 - rnd(i, 5) * 300 + sin(e.t * 4 + i) * 6), 2 - rnd(i, 6) * 14, 9, 4);
};

const whirl: Draw = (g, e) => {
  const [x, y] = body(e, 0.35);
  const r = 120 * e.size * e.grow;
  add(g, () => glow(g, e.pal[0], x, y, r * 2, 0.7));
  for (let i = 0; i < 26; i++) { const p = i / 26; ring(g, e.pal[1 + ((i + floor(e.t * 9)) % 3)], 7 * (1.2 - p), x + sin(e.t * 2 + p * 5) * 7 * p, y + p * r * 0.7, r * (1 - p) * 1.25, r * (1 - p) * 0.42, e.t * 5 + p * 9, e.t * 5 + p * 9 + 4.4); }
  flow(e, 120, 1.2, (px, py, p, i) => { const a = p * 26 - e.t * 14 + i; oval(g, e.pal[1 + (i % 3)], px, py + sin(a) * 34 * e.size * (1 - p * 0.4), 8, 5); }, 0);
};

function shard(g: Ctx, e: Env, x: number, y: number, len: number, turn: number) {
  at(g, x, y, turn, len, len, () => {
    poly(g, e.pal[1], -0.6, 0, -0.25, -0.2, 0.75, 0, -0.25, 0.2);
    poly(g, e.pal[3], -0.6, 0, -0.25, -0.2, 0.75, 0);
    poly(g, e.pal[0], -0.6, 0, -0.25, 0.2, 0.1, 0.09);
  });
}
const ice: Draw = (g, e) => {
  const n = 8 + e.cost * 2;
  add(g, () => glow(g, e.pal[1], e.x, e.y, 230 * e.size * e.grow, 0.55));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + e.t * 0.5, d = (50 + (i % 3) * 42) * e.size * e.grow;
    const [hx, hy] = [e.x + cos(a) * d * 1.3, e.y + sin(a) * d * 0.8];
    const p = ease(unit(e.strike * 1.8 - rnd(i, 2) * 0.8));
    const [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty + (rnd(i, 3) - 0.5) * 120, p)];
    if (p < 1) shard(g, e, x, y, (52 + rnd(i, 4) * 44) * e.size * e.grow, lerp(a, atan2(e.ty - hy, e.tx - hx), min(1, e.strike * 5)));
    if (p > 0.05 && p < 1) line(g, alpha(e.pal[2], 0.5), 4, x, y, lerp(hx, x, 0.75), lerp(hy, y, 0.75));
  }
  for (let i = 0; i < 13; i++) { /* spikes burst from the ground on the way */
    const p = i / 12, up = easeOut(unit(e.strike * 2.2 - p * 1.2)) * (70 + rnd(i, 6) * 90) * e.size, x = lerp(e.x, e.tx, p);
    if (up > 1) { poly(g, e.pal[1], x - 20, 6, x + e.dir * 24, -up, x + 20, 6); poly(g, e.pal[3], x - 20, 6, x + e.dir * 24, -up, x - 4, 6); }
  }
  for (let i = 0; i < 60; i++) { const p = frac(rnd(i, 7) + e.t * 0.4); oval(g, alpha('#ffffff', 0.9 * (1 - p)), e.x + (rnd(i, 8) - 0.5) * 340 * e.size, e.y - 90 + p * 260, 3.5); }
};

const quake: Draw = (g, e) => {
  const x0 = e.x - e.dir * 110, reach = lerp(x0 + e.dir * 170 * e.grow, e.tx, ease(e.strike));
  const pts: number[] = [];
  for (let i = 0; i <= 26; i++) { const x = lerp(x0, e.tx + e.dir * 60, i / 26); if ((x - reach) * e.dir > 0) break; pts.push(x, 26 + (rnd(i, 1) - 0.5) * 50); }
  if (pts.length > 3) { line(g, '#120608', 30 * e.size, ...pts); add(g, () => { line(g, e.pal[1], 13, ...pts); line(g, e.pal[3], 5, ...pts); }); }
  for (let i = 0; i < 24; i++) { /* slabs thrown up along the crack */
    const p = i / 23, x = lerp(x0, e.tx, p), age = unit(((reach - x) * e.dir) / 190);
    if (age <= 0) continue;
    const s = (22 + rnd(i, 2) * 42) * e.size, up = (easeOut(age) * (50 + rnd(i, 3) * 150) + sin(e.t * 2.4 + i) * 9) * e.size * (1 - e.hit);
    at(g, x + (rnd(i, 4) - 0.5) * 50, -up, rnd(i, 5) * 6 + e.t * (rnd(i, 6) - 0.5), s, s, () => { poly(g, e.pal[0], -0.6, -0.3, 0.1, -0.6, 0.65, -0.1, 0.4, 0.5, -0.4, 0.5); poly(g, e.pal[1], -0.6, -0.3, 0.1, -0.6, 0.65, -0.1, 0, 0); poly(g, e.pal[2], -0.6, -0.3, 0.1, -0.6, 0, 0); });
  }
  for (let i = 0; i < 50; i++) { const p = frac(rnd(i, 7) + e.t * 0.6); oval(g, alpha(e.pal[1], 0.4 * (1 - p)), lerp(x0, reach, rnd(i, 8)), -p * 90, 10 + p * 24); }
};

const meteor: Draw = (g, e) => {
  const n = /shower/.test(e.name) ? 9 : 1;
  for (let k = n - 1; k >= 0; k--) {
    const p = ease(unit(e.strike * (n > 1 ? 1.7 : 1) - k * 0.08));
    const [x0, y0] = [e.x - e.dir * (40 + k * 60), e.y - 120 - (k % 3) * 70];
    const [x, y] = [lerp(x0, e.tx + (n > 1 ? (rnd(k, 1) - 0.5) * 120 : 0), p), lerp(y0, e.ty, p * p * 0.5 + p * 0.5)];
    const r = (n > 1 ? 24 : 62) * e.size * e.grow;
    if (n > 1 && p >= 1) continue;
    const back = atan2(y0 - e.ty, x0 - e.tx);
    add(g, () => {
      glow(g, e.pal[1], x, y, r * 3, 0.7);
      for (let i = 0; i < 60 / Math.sqrt(n); i++) { const q = frac(rnd(i, 2) + e.t * 1.5), d = q * r * (3 + 3 * e.strike), s = (rnd(i, 3) - 0.5) * r * 1.5 * (1 - q * 0.5); oval(g, alpha(e.pal[q < 0.25 ? 3 : q < 0.5 ? 2 : 1], 0.8 * (1 - q)), x + cos(back) * d - sin(back) * s, y + sin(back) * d + cos(back) * s, r * 0.4 * (1 - q * 0.6)); }
    });
    at(g, x, y, e.t * 1.6, r, r, () => {
      poly(g, '#5a4048', -1, -0.1, -0.7, -0.75, 0, -1, 0.75, -0.7, 1, 0.1, 0.6, 0.8, -0.1, 1, -0.8, 0.6);
      poly(g, '#a07a70', -0.7, -0.75, 0, -1, 0.75, -0.7, 0.4, -0.1, -0.4, -0.05);
      for (let i = 0; i < 6; i++) { const a = i * 1.1; oval(g, '#33222c', cos(a) * 0.52, sin(a) * 0.52, 0.17, 0.13); ring(g, '#d8a890', 0.06, cos(a) * 0.52, sin(a) * 0.52, 0.17, 0.13, 3, 5.4); }
    });
  }
};

const twister: Draw = (g, e) => {
  const x = lerp(e.x, e.tx, ease(e.strike)), h = 430 * e.size * e.grow, hot = e.pal[1] === '#ff4a1c';
  add(g, () => glow(g, e.pal[0], x, -h * 0.5, h * 0.7, 0.45));
  for (let i = 0; i < 46; i++) {
    const p = i / 45, w = (20 + p * p * 170) * e.size, sway = sin(e.t * 3 + p * 5) * 26 * p + e.dir * p * 50 * e.strike;
    const a = e.t * (11 - p * 5) + i * 1.9;
    ring(g, alpha(e.pal[(i + floor(e.t * 10)) % 4], 0.85), 8 - p * 2, x + sway, -p * h, w, w * 0.24, a, a + 3.7);
  }
  for (let i = 0; i < 46; i++) {
    const p = rnd(i, 1), a = e.t * (4 + rnd(i, 2) * 4) + i, w = (50 + p * 190) * e.size;
    const [px, py] = [x + cos(a) * w + sin(e.t * 3 + p * 5) * 26 * p, -p * h * 0.9 + sin(a) * w * 0.24];
    if (hot) oval(g, e.pal[2 + (i % 2)], px, py, 6); else at(g, px, py, a * 2, 11, 11, () => poly(g, i % 3 ? e.pal[2] : '#a87a50', -1, -0.4, 0.8, -0.7, 0.5, 0.8));
  }
  for (let i = 0; i < 26; i++) oval(g, alpha(e.pal[2], 0.35), x + (rnd(i, 4) - 0.5) * 220, -6 - rnd(i, 5) * 30, 26 + sin(e.t * 6 + i) * 8, 13);
};

const bolt: Draw = (g, e) => {
  const beat = floor(e.t * 15), ball = /Ball|Static|Electricity|Tesla|Taser/.test(e.name), s = e.size * e.grow;
  if (ball) add(g, () => { glow(g, e.pal[1], e.x, e.y, 150 * s, 0.9); oval(g, e.pal[3], e.x, e.y, 26 * s); for (let i = 0; i < 9; i++) { const a = rnd(i, beat) * TAU; zap(g, e.pal[2 + (i % 2)], 4, e.x, e.y, e.x + cos(a) * 130 * s, e.y + sin(a) * 110 * s, beat + i, 0.3, 1); } });
  else {
    for (let i = 0; i < 26; i++) { const a = rnd(i, 1) * TAU, d = Math.sqrt(rnd(i, 2)); oval(g, [mix(e.pal[0], '#000000', 0.45), e.pal[0], mix(e.pal[1], '#1a1040', 0.4)][floor(i / 9)], e.x + cos(a) * d * 190 * s, e.y - 70 + sin(a) * d * 48 * s - floor(i / 9) * 13, 54 * s, 34 * s); }
    add(g, () => { if (rnd(beat, 3) > 0.45) glow(g, e.pal[2], e.x + (rnd(beat, 4) - 0.5) * 220, e.y - 60, 170 * s, 0.8); for (let i = 0; i < 3; i++) if (rnd(beat, i + 5) > 0.5) zap(g, e.pal[2], 4, e.x + (i - 1) * 80 * s, e.y - 40, e.x + (i - 1) * 110 * s, e.y + 100 * s, beat + i, 0.35, 1); });
  }
  if (e.strike > 0.12) add(g, () => {
    const p = min(1, e.strike * 1.5), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)];
    for (let k = 0; k < 2 + e.cost / 3; k++) { zap(g, alpha(e.pal[1], 0.9), 15, e.x, e.y - 20, x, y, beat + k * 5, 0.2, 3); zap(g, e.pal[k % 2 ? 2 : 3], 6, e.x, e.y - 20, x, y, beat + k * 5, 0.2, 3); }
    glow(g, e.pal[3], x, y, 90, 1);
  });
};

const blades: Draw = (g, e) => {
  const glass = e.name === 'Mirror' || /Diamond|Crystal|Prism|Lens|Hologram/.test(e.name), scythe = /Death|Guillotine/.test(e.name);
  const n = scythe ? 1 : 2 + e.cost;
  for (let i = 0; i < n; i++) {
    const a = PI * (1.05 + (0.9 * (i + 0.5)) / n), d = 130 * e.size;
    const [hx, hy] = [e.x + cos(a) * d * (n > 1 ? 1 : 0), e.y + 60 + sin(a) * d * (n > 1 ? 1 : 0) + sin(e.t * 3 + i) * 6];
    const p = ease(unit(e.strike * 1.9 - (i / n) * 0.9)), aim = atan2(e.ty - hy, e.tx - hx);
    const [x, y] = [lerp(hx, e.tx, p), lerp(hy, e.ty + (i - n / 2) * 13, p)];
    if (p > 0.02 && p < 1) add(g, () => line(g, alpha(e.pal[2], 0.6), 8, x, y, lerp(hx, x, 0.6), lerp(hy, y, 0.6)));
    if (e.hit && i % 2) continue;
    at(g, x, y, scythe || /Shuriken|Chainsaw/.test(e.name) ? e.t * 12 * (p > 0 ? 1 : 0.25) : lerp(aim, aim, 1), 64 * e.size * e.grow * (scythe ? 2.2 : 1), 64 * e.size * e.grow * (scythe ? 2.2 : 1), () => {
      if (glass) { poly(g, e.pal[1], -0.7, -0.2, 0.1, -0.5, 0.9, 0, 0.2, 0.45, -0.6, 0.3); poly(g, '#ffffff', -0.7, -0.2, 0.1, -0.5, 0.2, 0.1); }
      else if (scythe) { line(g, '#8a6a50', 0.09, -0.9, 0.5, 0.5, -0.5); g.fillStyle = e.pal[2]; g.beginPath(); g.moveTo(0.55, -0.6); g.quadraticCurveTo(-0.2, -1.1, -0.9, -0.3); g.quadraticCurveTo(-0.15, -0.75, 0.42, -0.4); g.fill(); }
      else if (/Shuriken|Chainsaw|Shield/.test(e.name)) for (let k = 0; k < 4; k++) { const b = (k * PI) / 2; poly(g, k % 2 ? e.pal[2] : e.pal[1], cos(b) * 0.8, sin(b) * 0.8, cos(b + 0.8) * 0.25, sin(b + 0.8) * 0.25, 0, 0, cos(b - 0.8) * 0.25, sin(b - 0.8) * 0.25); }
      else { poly(g, e.pal[1], -0.45, -0.11, 0.8, -0.09, 1.05, 0, 0.8, 0.09, -0.45, 0.11); poly(g, '#ffffff', -0.45, -0.11, 0.8, -0.09, 1.05, 0, -0.45, 0); poly(g, '#ffb040', -0.52, -0.3, -0.4, -0.3, -0.4, 0.3, -0.52, 0.3); line(g, '#a04a30', 0.13, -0.5, 0, -0.95, 0); oval(g, '#ffd860', -0.98, 0, 0.1); }
    });
  }
};

const beam: Draw = (g, e) => {
  const r = 38 * e.size * e.grow, rainbow = /Rainbow|Aurora/.test(e.name);
  add(g, () => {
    glow(g, e.pal[1], e.x, e.y, r * 5, 0.8);
    for (let i = 0; i < 46; i++) { const p = 1 - frac(rnd(i, 1) + e.t * 1.2), a = rnd(i, 2) * TAU; line(g, alpha(e.pal[2], 1 - p), 4, e.x + cos(a) * p * 190, e.y + sin(a) * p * 190, e.x + cos(a) * (p * 190 + 20), e.y + sin(a) * (p * 190 + 20)); }
    if (e.strike > 0.1) {
      const p = min(1, (e.strike - 0.1) * 2.4), w = (30 + sin(e.t * 40) * 5) * e.size * (1 - e.hit), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)];
      g.lineCap = 'round';
      if (rainbow) ['#ff3040', '#ff9a30', '#ffe840', '#40e060', '#40a0ff', '#b050ff'].forEach((c, i) => line(g, c, w * 0.5, e.x, e.y + (i - 2.5) * w * 0.4, x, y + (i - 2.5) * w * 0.4));
      else { line(g, alpha(e.pal[0], 0.8), w * 2.6, e.x, e.y, x, y); line(g, e.pal[1], w * 1.6, e.x, e.y, x, y); line(g, '#ffffff', w * 0.7, e.x, e.y, x, y); }
      for (let i = 0; i < 14; i++) { const q = frac(i / 14 + e.t * 2) * p; ring(g, e.pal[2], 4, lerp(e.x, e.tx, q), lerp(e.y, e.ty, q), 11, w * 1.5); }
      glow(g, '#ffffff', x, y, w * 4, 0.9);
    }
    oval(g, '#ffffff', e.x, e.y, r);
  });
};

const rings: Draw = (g, e) => {
  const aim = atan2(e.ty - e.y, e.tx - e.x), far = hypot(e.tx - e.x, e.ty - e.y), s = e.size * e.grow;
  add(g, () => {
    glow(g, e.pal[1], e.x, e.y, 150 * s, 0.8);
    for (let i = 0; i < 7; i++) { const p = frac(i / 7 + e.t * 0.8); ring(g, alpha(e.pal[1 + (i % 3)], 1 - p), 9, e.x, e.y, p * 170 * s); }
    if (e.strike) for (let i = 0; i < 12; i++) { const p = frac(i / 12 + e.t * 1.1); if (p < e.strike * 1.1) ring(g, alpha(e.pal[1 + (i % 3)], 0.95), 13 * e.size, e.x, e.y, p * far, p * far, aim - 0.36, aim + 0.36); }
  });
  for (let i = 0; i < 25; i++) { const h = abs01(sin(e.t * 9 + i * 0.9)) * 74 * s * (1 - Math.abs(i - 12) / 14); g.fillStyle = e.pal[1 + (i % 3)]; g.fillRect(e.x + (i - 12) * 9 * s - 3, e.y - h, 6 * s, h * 2); }
};
const abs01 = (v: number) => Math.abs(v);

const swarm: Draw = (g, e) => {
  const n = 80 + e.cost * 18, germ = /Virus|Pandemic|Bacteria|Immune/.test(e.name), bot = /Nano/.test(e.name);
  for (let i = 0; i < n; i++) {
    const a = e.t * (1.5 + rnd(i, 1) * 2) + i * 2.4, d = (30 + rnd(i, 2) * 130) * e.size * e.grow;
    const p = ease(unit(e.strike * 1.9 - rnd(i, 3) * 0.9)), wob = sin(p * PI) * 70;
    const x = lerp(e.x + cos(a) * d * 1.3, e.tx + cos(a * 2) * 44, p) + sin(e.t * 5 + i) * wob * 0.4;
    const y = lerp(e.y + sin(a * 1.3) * d * 0.8, e.ty + sin(a * 2) * 70, p) - wob * rnd(i, 4);
    const big = i % 11 === 0, r = (big ? 14 : 4.5) * e.size;
    if (germ && big) { for (let k = 0; k < 8; k++) { const b = (k / 8) * TAU + e.t; line(g, e.pal[2], 3, x, y, x + cos(b) * r * 1.7, y + sin(b) * r * 1.7); oval(g, e.pal[2], x + cos(b) * r * 1.7, y + sin(b) * r * 1.7, 3); } oval(g, e.pal[1], x, y, r); oval(g, e.pal[3], x - r * 0.3, y - r * 0.3, r * 0.3); }
    else if (bot) { g.fillStyle = e.pal[1 + (i % 3)]; g.fillRect(x - r, y - r, r * 2, r * 2); if (big) oval(g, '#ff4050', x, y, 5); }
    else { const f = sin(e.t * 40 + i) * r; oval(g, alpha('#ffffff', 0.7), x - r, y - r - f * 0.5, r, r * 0.5); oval(g, i % 2 ? e.pal[2] : e.pal[1], x, y, r * 1.3, r * 0.85); }
  }
};

const vines: Draw = (g, e) => {
  const spiky = /Cactus|Vine|Spider/.test(e.name), x0 = e.x - e.dir * 90;
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const p = ease(unit(e.strike * 1.5 - i * 0.05)), up = (120 + rnd(i, 1) * 200) * e.size * e.grow;
    const [sx, tipX, tipY] = [x0 + (i - 4) * 24, lerp(x0 + (i - 4) * 58 + sin(e.t * 1.6 + i) * 18, e.tx + (rnd(i, 3) - 0.3) * 60 * e.dir, p), lerp(-up, e.ty + (i - 4) * 26, p)];
    const [cx, cy] = [lerp(sx + sin(e.t + i) * 50, (sx + e.tx) / 2, p), lerp(-up * 0.6, -190 - rnd(i, 4) * 220, p)];
    curve(g, mix(e.pal[0], '#000000', 0.2), 17 * e.size, sx, 8, cx, cy, tipX, tipY);
    curve(g, e.pal[1], 9 * e.size, sx + 2, 8, cx + 2, cy, tipX, tipY);
    for (let k = 1; k < 11; k++) {
      const q = k / 11, x = lerp(lerp(sx, cx, q), lerp(cx, tipX, q), q), y = lerp(lerp(8, cy, q), lerp(cy, tipY, q), q), s = k % 2 ? 1 : -1;
      if (spiky) poly(g, e.pal[3], x - 5, y - 4, x + 5, y + 4, x + s * 19, y - 13); else { oval(g, k % 3 ? e.pal[1] : e.pal[2], x + s * 14, y - 6, 15 * e.size, 7 * e.size, s * -0.6); }
    }
    if (!spiky) { oval(g, '#ff6fb0', tipX, tipY, 12); oval(g, e.pal[3], tipX, tipY, 5); }
  }
};

/** Dragons, and with wings off, snakes and eels. */
function serpent(g: Ctx, e: Env, wings: boolean) {
  const s = e.size * 1.05, lunge = ease(e.strike) * (wings ? 0.42 : 0.86);
  const [hx, hy] = [lerp(e.x + e.dir * 110 * s, e.tx - e.dir * 70, lunge), lerp(e.y - 6, e.ty - 24, lunge) + sin(e.t * 2.4) * 12];
  const n = floor(34 * unit(e.grow)), pts: [number, number][] = [];
  for (let i = 0; i < n; i++) { const p = i / 33; pts.push([hx - e.dir * (p * 400 * s + 16), hy + 16 * s + sin(p * 8 - e.t * 3.4) * 66 * s * min(1, p * 3) + p * p * 110]); }
  if (wings && n > 12) for (const far of [1, 0]) {
    const [wx, wy] = pts[9], flap = sin(e.t * 5.5 + far * 0.4), k = -e.dir;
    const tip = [wx + k * 130 * s, wy - (150 + flap * 88) * s], mid = [wx + k * 20 * s, wy - (120 + flap * 50) * s];
    const c = far ? mix(e.pal[0], '#000000', 0.3) : e.pal[0];
    poly(g, c, wx, wy, mid[0], mid[1], tip[0], tip[1], wx + k * 190 * s, wy - (50 + flap * 66) * s, wx + k * 150 * s, wy - (22 + flap * 30) * s, wx + k * 128 * s, wy + 6, wx + k * 92 * s, wy - 10 * s, wx + k * 60 * s, wy + 16);
    for (const [ax, ay] of [[tip[0], tip[1]], [wx + k * 190 * s, wy - (50 + flap * 66) * s], [wx + k * 128 * s, wy + 6]]) line(g, far ? e.pal[0] : e.pal[2], 5, wx, wy, mid[0], mid[1], ax, ay);
  }
  for (let i = n - 1; i >= 0; i--) {
    const p = i / 33, r = 31 * s * (1 - p * 0.86) * min(1, 0.72 + p * 3), [x, y] = pts[i];
    oval(g, e.pal[0], x, y, r);
    oval(g, e.pal[1], x + 2, y - r * 0.16, r * 0.82);
    oval(g, e.pal[2], x, y + r * 0.5, r * 0.5, r * 0.3);
    if (i % 2) poly(g, e.pal[2], x - 7 * s, y - r * 0.8, x - e.dir * 7 * s, y - r * 1.6, x + 7 * s, y - r * 0.8);
    ring(g, alpha(e.pal[3], 0.5), 2.5, x, y, r * 0.6, r * 0.6, 3.6, 5.2);
  }
  if (e.grow < 0.25) return;
  const open = 0.16 + 0.34 * unit(e.strike * 3) + sin(e.t * 3) * 0.05;
  at(g, hx, hy, 0, e.dir * 58 * s, 58 * s, () => {
    if (wings) { poly(g, e.pal[3], -0.4, -0.4, -1.3, -1.05, -0.62, -0.18); poly(g, e.pal[2], -0.15, -0.45, -0.85, -1.2, -0.42, -0.3); }
    at(g, -0.3, 0.16, open, 1, 1, () => { poly(g, e.pal[0], -0.2, -0.05, 1.15, 0.0, 1.05, 0.22, 0.2, 0.42, -0.3, 0.3); for (let k = 0; k < 5; k++) poly(g, '#ffffff', 0.35 + k * 0.17, 0.04, 0.42 + k * 0.17, -0.15, 0.49 + k * 0.17, 0.04); });
    poly(g, '#5a0c24', -0.35, 0.1, 0.8, 0.06, 0.55, 0.34, -0.3, 0.4);
    poly(g, e.pal[1], -0.75, -0.2, -0.35, -0.55, 0.25, -0.5, 0.6, -0.26, 1.2, -0.22, 1.3, 0.02, 0.9, 0.12, -0.3, 0.16, -0.7, 0.3);
    poly(g, e.pal[2], -0.35, -0.55, 0.25, -0.5, 0.6, -0.26, 1.2, -0.22, 0.5, -0.12, -0.2, -0.28);
    for (let k = 0; k < 5; k++) poly(g, '#ffffff', 0.32 + k * 0.18, 0.1, 0.39 + k * 0.18, 0.31, 0.46 + k * 0.18, 0.1);
    oval(g, '#12040c', 1.12, -0.12, 0.05);
    poly(g, '#fff060', 0.02, -0.3, 0.4, -0.2, 0.08, -0.1);
    oval(g, '#12040c', 0.19, -0.2, 0.05, 0.09);
    if (!wings) line(g, '#ff4060', 0.05, 1.1, 0.14, 1.6, 0.2 + sin(e.t * 20) * 0.08);
  });
  if (wings && e.strike > 0.28) add(g, () => { const p1 = unit((e.strike - 0.28) * 2.2), hot = ['#ff4a1c', '#ffb02e', '#fff2b0']; for (let i = 0; i < 120; i++) { const p = frac(rnd(i, 1) + e.t * 2.1) * p1; oval(g, alpha(hot[p < 0.3 ? 2 : p < 0.65 ? 1 : 0], 0.75), lerp(hx + e.dir * 62 * s, e.tx, p), lerp(hy + 10, e.ty, p) + (rnd(i, 2) - 0.5) * 100 * p, 9 + p * 26 * rnd(i, 3)); } });
}

const tentacles: Draw = (g, e) => {
  if (/Snake|Basilisk|rmungandr|eel/i.test(e.name)) return serpent(g, e, false);
  const x0 = e.x, s = e.size;
  for (let i = 0; i < 40; i++) oval(g, alpha(['#1f5fd0', '#5fc0ff', '#ffffff'][i % 3], 0.7), x0 + (rnd(i, 1) - 0.5) * 400 * s * e.grow, 6 + rnd(i, 2) * 14, 24, 5);
  const head = 150 * s * e.grow;
  oval(g, e.pal[0], x0, -head * 0.7, head * 0.52, head * 0.8);
  oval(g, e.pal[1], x0 + e.dir * 8, -head * 0.78, head * 0.42, head * 0.66);
  for (let i = 0; i < 9; i++) oval(g, e.pal[2], x0 + (rnd(i, 3) - 0.5) * head * 0.6, -head * (0.95 + rnd(i, 4) * 0.4), 7 * s, 5 * s);
  for (const k of [-0.2, 0.24]) { oval(g, '#fff060', x0 + (k * e.dir + 0.04) * head, -head * 0.6, head * 0.13); oval(g, '#12040c', x0 + (k * e.dir + 0.07 * e.dir) * head, -head * 0.6, head * 0.05, head * 0.1); }
  for (let i = 0; i < 7; i++) {
    const p = ease(unit(e.strike * 1.6 - i * 0.07)), side = i - 3, base = x0 + side * 48 * s;
    const [rx, ry] = [base + side * 26 + sin(e.t * 2 + i) * 46, -(190 + (i % 3) * 70) * s * e.grow];
    const [tx, ty] = [lerp(rx, e.tx + (i % 2) * 30 * e.dir, p), lerp(ry, e.ty + side * 26, p)];
    const [cx, cy] = [lerp(base + sin(e.t * 1.7 + i) * 90, (base + e.tx) / 2, p), lerp(ry * 0.5, -360 + i * 30, p)];
    for (let k = 0; k <= 26; k++) {
      const q = k / 26, x = lerp(lerp(base, cx, q), lerp(cx, tx, q), q), y = lerp(lerp(10, cy, q), lerp(cy, ty, q), q), r = 21 * s * (1 - q * 0.8);
      oval(g, e.pal[0], x, y, r); oval(g, e.pal[1], x - 2, y - 2, r * 0.7); if (k % 2) oval(g, e.pal[3], x + r * 0.45, y + r * 0.3, r * 0.28);
    }
  }
};

const bird: Draw = (g, e) => {
  const [x, y] = body(e, 0.92), s = 84 * e.size * e.grow, flap = sin(e.t * (6 + e.strike * 5)), fold = unit(e.strike * 2) * 0.5;
  const burning = e.pal[1] === '#ff4a1c';
  add(g, () => { glow(g, e.pal[1], x, y, s * 3.4, 0.6); if (burning) for (let i = 0; i < 60; i++) { const p = frac(rnd(i, 1) + e.t * 1.2); oval(g, alpha(e.pal[p < 0.4 ? 2 : 1], 0.7 * (1 - p)), x - e.dir * (rnd(i, 2) * s * 1.6 + p * 80), y + (rnd(i, 3) - 0.6) * s * 2 + p * 60, 13 * (1 - p)); } });
  at(g, x, y, e.dir * ease(e.strike) * 0.5, e.dir * s, s, () => {
    for (let k = 0; k < 5; k++) { const w = sin(e.t * 4 + k) * 0.12; curve(g, e.pal[1 + (k % 3)], 0.13, -0.4, 0.15, -1.2, 0.2 + w, -1.9 - (k % 2) * 0.4, (k - 2) * 0.34 + w); }
    for (const far of [1, 0]) for (let k = 0; k < 9; k++) {
      const a = -PI / 2 - 0.35 - k * 0.17 + fold * 0.8 - flap * 0.42 * (1 - k * 0.03) + (far ? 1.0 : 0), l = 2.1 - k * 0.12;
      line(g, far ? mix(e.pal[0], '#000000', 0.2) : e.pal[k % 3], 0.2, 0.05 - k * 0.03, -0.12, cos(a) * l * 0.5, sin(a) * l * 0.52, cos(a) * l - 0.12, sin(a) * l + 0.12);
    }
    oval(g, e.pal[1], 0, 0, 0.62, 0.34, -0.12); oval(g, e.pal[2], 0.12, 0.08, 0.42, 0.2, -0.12);
    oval(g, e.pal[1], 0.62, -0.28, 0.25); poly(g, '#ffd040', 0.8, -0.36, 1.2, -0.2, 0.8, -0.14);
    for (let k = 0; k < 3; k++) line(g, e.pal[2], 0.07, 0.55, -0.45, 0.32 - k * 0.12, -0.8 + k * 0.12);
    oval(g, '#ffffff', 0.7, -0.32, 0.08); oval(g, '#12040c', 0.73, -0.32, 0.045);
  });
};

/** One beast head; ears, horns and mane change with the name. */
export const jaws: Draw = (g, e) => {
  const [x, y] = body(e, 0.9), s = 96 * e.size * e.grow, snap = e.strike ? 0.62 * (1 - unit(e.strike * 5 - 4)) : 0.14 + 0.1 * sin(e.t * 2.6);
  const sea = /Shark/.test(e.name), plant = /flytrap/.test(e.name), horned = /Minotaur|Demon|Titan|Golem|Elephant/.test(e.name), mane = /Lion|Wolf|Fenrir|Cerberus|Tiger/.test(e.name), scaly = /Tyranno|Godzilla/.test(e.name);
  const [deep, main, light] = plant ? ['#1f7a34', '#5ad050', '#ff5f8f'] : sea ? ['#2a4a78', '#6f9ac8', '#dff0ff'] : e.pal;
  const heads = /Cerberus/.test(e.name) ? 3 : 1;
  add(g, () => { glow(g, e.pal[1], x, y, s * 2.6, 0.55); flow(e, 40, 1.6, (px, py, p) => line(g, alpha(e.pal[2], 0.5), 4, px, py, px - e.dir * 46, py), 60); });
  for (let h = heads - 1; h >= 0; h--) at(g, x - e.dir * h * 30, y + [0, -s * 0.9, s * 0.8][h], sin(e.t * 2 + h) * 0.05 + [0, -0.22, 0.22][h] * e.dir, e.dir * s, s, () => {
    if (mane) for (let k = 0; k < 13; k++) { const a = PI * 0.52 + (k / 12) * PI * 0.98, l = 1.35 + (k % 2) * 0.3 + sin(e.t * 5 + k) * 0.06; poly(g, k % 2 ? deep : main, cos(a - 0.13) * 0.7, sin(a - 0.13) * -0.7, cos(a) * l, -sin(a) * l, cos(a + 0.13) * 0.7, sin(a + 0.13) * -0.7); }
    if (horned) for (const k of [0, 0.35]) { g.fillStyle = k ? '#d8c0a0' : '#fff0d0'; g.beginPath(); g.moveTo(-0.35 - k, -0.6); g.quadraticCurveTo(-0.5 - k, -1.5, 0.45 - k, -1.6); g.quadraticCurveTo(-0.1 - k, -1.2, 0.0 - k, -0.62); g.fill(); }
    else if (!sea && !scaly && !plant) { poly(g, deep, -0.72, -0.5, -0.62, -1.28, -0.2, -0.7); poly(g, main, -0.36, -0.6, -0.16, -1.3, 0.12, -0.62); }
    if (sea) poly(g, deep, -0.5, -0.55, -0.75, -1.4, 0.1, -0.6);
    if (scaly) for (let k = 0; k < 5; k++) poly(g, light, -1 + k * 0.22, -0.42 - k * 0.05, -1 + k * 0.22, -0.9 - (k % 2) * 0.2, -0.78 + k * 0.22, -0.46 - k * 0.05);
    at(g, -0.5, 0.14, snap, 1, 1, () => { poly(g, deep, -0.3, -0.1, 1.45, 0.02, 1.3, 0.28, 0.5, 0.5, -0.4, 0.42); poly(g, light, 0.1, 0.0, 1.35, 0.06, 1.0, 0.16, 0.2, 0.14); for (let k = 0; k < 8; k++) poly(g, '#ffffff', 0.35 + k * 0.13, 0.05, 0.41 + k * 0.13, k === 6 ? -0.34 : -0.17, 0.48 + k * 0.13, 0.05); });
    poly(g, '#4a0a20', -0.6, 0.0, 0.75, 0.05, 0.3, 0.42, -0.5, 0.4);
    poly(g, main, -1.05, -0.2, -0.7, -0.62, -0.05, -0.72, 0.35, -0.4, 1.02, -0.34, 1.16, -0.1, 1.0, 0.1, -0.3, 0.12, -0.9, 0.42);
    poly(g, mix(main, '#ffffff', 0.28), -0.7, -0.62, -0.05, -0.72, 0.35, -0.4, 1.02, -0.34, 0.3, -0.24, -0.4, -0.4);
    poly(g, deep, -1.05, -0.2, -0.9, 0.42, -0.3, 0.12, -0.5, -0.1);
    if (/Tiger/.test(e.name)) for (let k = 0; k < 5; k++) line(g, '#2a0a14', 0.07, -0.7 + k * 0.17, -0.6, -0.6 + k * 0.15, -0.28);
    for (let k = 0; k < 8; k++) poly(g, '#ffffff', -0.02 + k * 0.13, 0.07, 0.05 + k * 0.13, k === 6 ? 0.44 : 0.25, 0.12 + k * 0.13, 0.07);
    oval(g, '#12040c', 1.06, -0.24, 0.08, 0.06);
    poly(g, '#fff060', -0.16, -0.42, 0.26, -0.28, -0.08, -0.22);
    oval(g, '#c01020', 0.06, -0.31, 0.05, 0.08);
    line(g, deep, 0.07, -0.24, -0.52, 0.3, -0.34);
  });
};

export const eye: Draw = (g, e) => {
  const s = 116 * e.size, open = unit(e.grow) * (e.t % 4.2 < 0.13 ? 0.12 : 1), snake = /Medusa/.test(e.name);
  add(g, () => { glow(g, e.pal[1], e.x, e.y, s * 2.6, 0.6); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + e.t * 0.2; line(g, alpha(e.pal[1 + (i % 2)], 0.6), 5, e.x + cos(a) * s * 1.4, e.y + sin(a) * s, e.x + cos(a) * s * (1.8 + 0.2 * sin(e.t * 4 + i)), e.y + sin(a) * s * 1.35); } });
  if (snake) for (let i = 0; i < 11; i++) { const a = PI + (i / 10) * PI; for (let k = 0; k < 9; k++) oval(g, k === 8 ? '#fff060' : k % 2 ? '#1f8a40' : '#6fe060', e.x + cos(a) * s * (0.95 + k * 0.1) + sin(e.t * 4 + k + i) * 8, e.y + sin(a) * s * (0.6 + k * 0.1), 10 - k * 0.5); }
  g.save();
  g.beginPath(); g.moveTo(e.x - s * 1.3, e.y); g.quadraticCurveTo(e.x, e.y - s * 1.25 * open, e.x + s * 1.3, e.y); g.quadraticCurveTo(e.x, e.y + s * 1.25 * open, e.x - s * 1.3, e.y); g.clip();
  g.fillStyle = '#fff4ff'; g.fillRect(e.x - s * 1.4, e.y - s, s * 2.8, s * 2);
  const ix = e.x + e.dir * s * 0.24;
  oval(g, e.pal[0], ix, e.y, s * 0.56);
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + e.t; line(g, e.pal[1 + (i % 2)], 6, ix + cos(a) * s * 0.2, e.y + sin(a) * s * 0.2, ix + cos(a + 0.7) * s * 0.52, e.y + sin(a + 0.7) * s * 0.52); }
  oval(g, '#0c0218', ix, e.y, s * (0.2 + 0.04 * sin(e.t * 3))); oval(g, '#ffffff', ix - s * 0.14, e.y - s * 0.2, s * 0.09);
  g.restore();
  for (const k of [-1, 1]) curve(g, e.pal[2], 9, e.x - s * 1.3, e.y, e.x, e.y + k * s * 1.25 * open, e.x + s * 1.3, e.y);
  if (e.strike) add(g, () => { for (let i = 0; i < 15; i++) { const p = frac(i / 15 + e.t * 0.8); if (p < e.strike * 1.1) { const r = 18 + p * 72; ring(g, alpha(e.pal[1 + (i % 3)], 0.95), 8, lerp(ix, e.tx, p), lerp(e.y, e.ty, p), r * 0.55, r, e.t * 6 + i, e.t * 6 + i + 4.9); } } });
};

export const clock: Draw = (g, e) => {
  const [x, y] = body(e, 0.5), r = 112 * e.size * e.grow, spin = e.t * (1.5 + e.strike * 22) * -e.dir;
  add(g, () => { glow(g, e.pal[1], x, y, r * 2.6, 0.55); for (let k = 1; k < 5; k++) ring(g, alpha(e.pal[2], 0.5 / k), 6, x - e.dir * k * 26 * e.strike, y, r * (1 + k * 0.09)); });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + e.t * 0.4; poly(g, e.pal[0], x + cos(a - 0.08) * r, y + sin(a - 0.08) * r, x + cos(a - 0.05) * r * 1.17, y + sin(a - 0.05) * r * 1.17, x + cos(a + 0.05) * r * 1.17, y + sin(a + 0.05) * r * 1.17, x + cos(a + 0.08) * r, y + sin(a + 0.08) * r); }
  oval(g, e.pal[0], x, y, r * 1.04); oval(g, '#2a1c10', x, y, r * 0.9); ring(g, e.pal[2], 7, x, y, r * 0.94);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, i % 3 ? e.pal[1] : '#ffffff', i % 3 ? 5 : 9, x + cos(a) * r * 0.72, y + sin(a) * r * 0.72, x + cos(a) * r * 0.86, y + sin(a) * r * 0.86); }
  for (let k = 0; k < 6; k++) line(g, alpha(e.pal[2], 0.6 - k * 0.1), 7, x, y, x + cos(spin + k * 0.13 * e.dir) * r * 0.74, y + sin(spin + k * 0.13 * e.dir) * r * 0.74);
  line(g, '#ffffff', 9, x, y, x + cos(spin / 12) * r * 0.5, y + sin(spin / 12) * r * 0.5); oval(g, '#ffffff', x, y, 9);
  if (e.strike) add(g, () => flow(e, 34, 0.8, (px, py, p, i) => at(g, px, py, e.t * 5 + i, 1, 1, () => { ring(g, e.pal[1 + (i % 3)], 4, 0, 0, 15 + p * 10); line(g, '#ffffff', 3, 0, -11, 0, 0, 8, 4); }), 110));
};

export const smoke: Draw = (g, e) => {
  const dark = e.pal[1] === '#a02bf0', toxic = e.pal[1] === '#46cc50';
  const tone = dark ? ['#0c0618', '#2a1450', '#5a2a9a', '#a02bf0'] : toxic ? e.pal : [mix(e.pal[0], '#000000', 0.2), e.pal[0], e.pal[1], e.pal[2]];
  for (let i = 0; i < 90; i++) {
    const a = rnd(i, 1) * TAU + e.t * 0.5 * (i % 2 ? 1 : -1), d = Math.sqrt(rnd(i, 2)) * 150 * e.size * e.grow, p = ease(unit(e.strike * 1.7 - rnd(i, 3) * 0.7));
    oval(g, alpha(tone[floor((i / 90) * 4)], 0.62), lerp(e.x + cos(a) * d * 1.35, e.tx + cos(a) * 110, p), lerp(e.y + 30 + sin(a) * d * 0.75, e.ty + sin(a) * 110, p) - sin(p * PI) * 40, (26 + rnd(i, 4) * 34) * e.size * e.grow);
  }
  const [x, y] = body(e);
  if (e.strike < 0.95 && e.grow > 0.5) { for (const k of [-1, 1]) poly(g, toxic ? '#fbffd0' : '#ff5ac8', x + k * 16, y + 8, x + k * 62, y - 26, x + k * 48, y + 16); if (/Ghost|Poison/.test(e.name)) oval(g, '#0c0618', x, y + 54, 26, 17 + sin(e.t * 5) * 6); }
};

export const wall: Draw = (g, e) => {
  const n = 16;
  for (let i = 0; i < n; i++) {
    const [c, r] = [i % 4, floor(i / 4)], p = ease(unit(e.strike * 1.9 - rnd(i, 1) * 0.8)), s = 48 * e.size * e.grow;
    const [x, y] = [lerp(e.x + (c - 1.5 + (r % 2) * 0.4) * s * 1.15, e.tx, p), lerp(e.y + (r - 1.5) * s * 0.75, e.ty + (rnd(i, 2) - 0.5) * 120, p) - sin(p * PI) * 90];
    if (p < 1) at(g, x, y, p * 7 * (rnd(i, 3) - 0.3), s, s, () => { poly(g, e.pal[0], -0.55, -0.32, 0.55, -0.32, 0.55, 0.34, -0.55, 0.34); poly(g, e.pal[1], -0.5, -0.3, 0.52, -0.3, 0.46, 0.2, -0.5, 0.2); line(g, e.pal[2], 0.07, -0.5, -0.28, 0.5, -0.28); });
  }
};

export const ATTACKS: Record<Effect, Draw> = {
  hole, nova, flame, volcano, wave, whirl, ice, quake, meteor, twister, bolt, blades, beam, rings, swarm, vines,
  dragon: (g, e) => serpent(g, e, true),
  tentacles, bird, jaws, eye, clock, smoke, wall,
  mirror: blades, shield: blades, cage: blades,
  ...ANIME,
};

export function drawAttack(g: Ctx, effect: Effect, e: Env) {
  if (e.grow <= 0.02 || e.hit >= 1) return;
  g.save();
  g.lineJoin = 'round';
  g.globalAlpha = 1 - ease(e.hit * 1.3 - 0.2);
  (skinOf(e.name) ?? ATTACKS[effect])(g, e);
  g.restore();
}
