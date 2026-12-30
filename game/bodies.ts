import { alpha, at, atan2, type Ctx, cos, curve, ease, easeOut, floor, frac, glow, lerp, line, max, min, mix, oval, PI, poly, ring, rnd, sin, TAU, unit, zap } from './draw.ts';
import { drawFighter } from './fighters.ts';
import { add, body, burst, type Draw, type Env, flow, rock, trail } from './flight.ts';

/* Creatures, weapons, buildings and plants with a shape of their own. */

/* ---------------- giants ---------------- */

type Build = { kind: 'robot' | 'golem' | 'titan' | 'mecha' | 'minotaur' | 'demon'; dark: string; main: string; light: string; eye: string };
const GIANTS: Record<string, Build> = {
  robot: { kind: 'robot', dark: '#3a4a68', main: '#8aa2c8', light: '#dbe8f8', eye: '#ff3a4a' },
  mecha: { kind: 'mecha', dark: '#2a4ab0', main: '#f0f4ff', light: '#ffd040', eye: '#60ff90' },
  golem: { kind: 'golem', dark: '#4a3828', main: '#8a6c4c', light: '#c8a878', eye: '#60e8ff' },
  titan: { kind: 'titan', dark: '#8a4a3a', main: '#e0a080', light: '#ffd0b0', eye: '#50e070' },
  minotaur: { kind: 'minotaur', dark: '#4a2418', main: '#8a4a30', light: '#c88058', eye: '#ff3a2a' },
  demon: { kind: 'demon', dark: '#4a0818', main: '#b01c34', light: '#ff5a50', eye: '#fff060' },
};
/** Stands with feet on the ground at x and looks along `dir`; `walk` swings the legs, `punch` throws the near fist. */
export function giant(g: Ctx, b: Build, x: number, h: number, dir: number, t: number, walk: number, punch: number) {
  const s = h / (b.kind === 'mecha' ? 362 : 330), low = h > 480 ? 1 : 0, step = sin(t * 6) * walk, hard = b.kind === 'robot' || b.kind === 'mecha', k3 = [b.dark, b.main, b.light];
  if (h < 6) return;
  at(g, x, -Math.abs(step) * 6 * s, 0, dir * s, s, () => {
    const limb = (w: number, far: boolean, ...p: number[]) => { g.lineCap = hard ? 'butt' : 'round'; g.lineJoin = hard ? 'miter' : 'round'; line(g, '#0a0618', w + 9, ...p); line(g, far ? k3[0] : k3[1], w, ...p); if (!far) line(g, alpha(k3[2], 0.7), w * 0.25, ...p.map((v, i) => (i % 2 ? v - w * 0.1 : v - w * 0.22))); };
    if (b.kind === 'demon') for (const k of [1, 0.75]) poly(g, k === 1 ? '#2a0410' : '#6a0c20', -20, -210, -170 * k, -330 * k - sin(t * 4) * 16, -190 * k, -210, -140 * k, -170, -120 * k, -110, -20, -150);
    limb(40, true, 40, -215, 84 - step * 26, -170, 104 - step * 34, -118); /* far arm */
    for (const k of [1, -1]) { limb(46, k > 0, k * 24, -122, k * 30 + step * k * 22 + 8, -64, k * 30 + step * k * 40, -12); g.fillStyle = '#0a0618'; g.fillRect(k * 30 + step * k * 40 - 30, -20, 76, 24); g.fillStyle = k > 0 ? k3[0] : b.kind === 'mecha' ? '#f03a3a' : k3[1]; g.fillRect(k * 30 + step * k * 40 - 26, -16, 68, 16); }
    poly(g, '#0a0618', -72, -252, 72, -252, 52, -112, -48, -112);
    poly(g, b.kind === 'mecha' ? b.dark : b.main, -65, -246, 65, -246, 46, -118, -42, -118);
    poly(g, alpha(b.light, b.kind === 'mecha' ? 1 : 0.55), 8, -240, 60, -240, 48, -178, 14, -170);
    if (hard) { g.fillStyle = '#0a0618'; g.fillRect(-48, -160, 92, 8); add(g, () => glow(g, b.eye, 0, -200, 42, 0.9)); oval(g, '#ffffff', 0, -200, 12); }
    if (b.kind === 'golem') { for (let i = 0; i < 9; i++) line(g, '#2a1c12', 4, -50 + rnd(i, 1) * 90, -240 + rnd(i, 2) * 100, -50 + rnd(i, 1) * 90 + 20, -225 + rnd(i, 2) * 100); for (let i = 0; i < 7; i++) oval(g, '#58a040', -60 + i * 20, -248 + (i % 2) * 5, 14, 7); add(g, () => glow(g, b.eye, 6, -190, 34, 0.9)); }
    if (b.kind === 'titan') for (let i = 0; i < 5; i++) for (const k of [-1, 1]) curve(g, '#b8604a', 4, 4 + k * 4, -226 + i * 20, 4 + k * 24, -232 + i * 20, 4 + k * 38, -218 + i * 20);
    /* head */
    g.fillStyle = '#0a0618';
    if (hard) { g.fillRect(-36, -320, 78, 70); g.fillStyle = b.main; g.fillRect(-31, -315, 68, 60); g.fillStyle = '#101828'; g.fillRect(-8, -298, 45, 18); add(g, () => glow(g, b.eye, 20, -289, 40, 1)); g.fillStyle = b.eye; g.fillRect(2, -294, 32, 9); if (b.kind === 'mecha') { poly(g, b.light, 10, -312, 52, -362, 24, -306); poly(g, b.light, 4, -312, -28, -362, -8, -306); g.fillStyle = '#f03a3a'; g.fillRect(14, -272, 22, 12); } else { line(g, b.light, 6, 0, -318, 0, -350); oval(g, b.eye, 0, -354, 9); g.fillStyle = b.light; for (let i = 0; i < 5; i++) g.fillRect(-2 + i * 8, -272, 5, 12); } }
    else {
      oval(g, '#0a0618', 4, -284, 44, 46); oval(g, b.main, 4, -284, 39, 41);
      if (b.kind === 'golem') { poly(g, b.main, -40, -320, 44, -322, 48, -250, -36, -248); poly(g, b.dark, -10, -300, 48, -300, 48, -286, -10, -290); }
      if (b.kind === 'titan') { for (let i = 0; i < 9; i++) line(g, '#3a2018', 15, -30 + i * 6, -318, -44 + i * 4 + sin(t * 3 + i) * 5, -280 + i * 1.5); g.fillStyle = '#fff4e8'; g.fillRect(8, -270, 34, 15); for (let i = 0; i < 5; i++) line(g, '#8a4a3a', 2.5, 13 + i * 7, -270, 13 + i * 7, -255); }
      if (b.kind === 'minotaur' || b.kind === 'demon') { for (const k of [-22, 22]) { g.fillStyle = '#fff0d0'; g.beginPath(); g.moveTo(k - 9, -312); g.quadraticCurveTo(k * 2.8, -330, k * 2.5, -384); g.quadraticCurveTo(k * 1.7, -340, k + 11, -316); g.fill(); } oval(g, b.light, 34, -266, 24, 17); if (b.kind === 'minotaur') ring(g, '#ffd040', 5, 46, -254, 9); else for (let i = 0; i < 4; i++) poly(g, '#ffffff', 16 + i * 10, -262, 22 + i * 10, -262, 19 + i * 10, -248); }
      add(g, () => glow(g, b.eye, 22, -292, 30, 1)); poly(g, b.eye, 6, -300, 38, -292, 12, -284);
    }
    /* near arm */
    const [fx, fy] = [lerp(-86 + step * 30, low ? 168 : 190, punch), lerp(-112, low ? -62 : -205, punch)]; // somebody that tall has to strike downward
    limb(44, false, -52, -226, lerp(-92, low ? 74 : 50, punch), lerp(-168, low ? -196 : -236, punch), fx, fy);
    if (b.kind === 'golem') rock(g, fx, fy, 38, 0.4, '#4a3828', '#c8a878'); else { oval(g, '#0a0618', fx, fy, 34); oval(g, b.kind === 'mecha' ? '#ffffff' : b.main, fx, fy, 29); for (let i = 0; i < 3; i++) line(g, b.dark, 4, fx + 12, fy - 14 + i * 13, fx + 27, fy - 14 + i * 13); }
  });
}
/** How tall the largest things stand, for an average spell; a player is about 230. */
export const STATURE = { titan: 640, mecha: 600, kaiju: 580, march: 690, golem: 430 };
const HUGE: [RegExp, number][] = [[/Titans/, STATURE.titan], [/Giant Mecha/, STATURE.mecha], [/Godzilla/, STATURE.kaiju], [/The Rumbling/, STATURE.march], [/Golem/, STATURE.golem]];
export const statureOf = (name: string) => HUGE.find(([test]) => test.test(name))?.[1] ?? 0;
const walker = (b: Build, tall = 370): Draw => (g, e) => {
  const x = lerp(e.x - e.dir * 60, e.tx - e.dir * 150 * e.size, ease(e.strike * 1.25)), h = min(e.roof ?? 900, tall * e.size) * easeOut(e.grow), punch = ease(unit(e.strike * 4 - 2.7));
  add(g, () => glow(g, b.eye, x, -h * 0.6, h * 0.8, 0.35));
  if (e.grow < 1) for (let i = 0; i < 14; i++) rock(g, x + (rnd(i, 1) - 0.5) * 220, -frac(rnd(i, 2) + e.t) * 80, 12, i + e.t);
  giant(g, b, x, h, e.dir, e.t, e.strike && e.strike < 0.8 ? 1 : 0.12, punch);
  if (e.strike) for (let i = 0; i < 20; i++) { const q = frac(rnd(i, 3) + e.t * 1.6); oval(g, alpha('#c8b8a0', 0.6 * (1 - q)), x + (rnd(i, 4) - 0.5) * 210, -q * 40, 12 + q * 22, 9 + q * 10); }
};

/** The king of monsters: whole body, glowing spines, breath. */
const kaiju: Draw = (g, e) => {
  const s = (min(e.roof ?? 900, STATURE.kaiju * e.size) * easeOut(e.grow)) / 350, x = lerp(e.x - e.dir * 70, e.x + e.dir * 10, ease(e.strike * 2)), hot = unit(e.strike * 3), C = ['#142018', '#2f4a38', '#5a7a5c'];
  if (s < 0.02) return;
  at(g, x, 0, 0, e.dir * s, s, () => {
    for (let i = 0; i < 15; i++) { const q = i / 14; oval(g, C[0], -60 - q * 190, -44 + q * 30 + sin(e.t * 2 + q * 4) * 16 * q, 48 * (1 - q * 0.82), 40 * (1 - q * 0.82)); }
    for (let i = 0; i < 9; i++) { const q = i / 8, [a, b] = [lerp(-150, 0, q), lerp(-60, -290, q)], z = 26 + 46 * sin(q * PI); poly(g, mix('#a0b8a0', '#50e0ff', max(hot, 0.4 + 0.4 * sin(e.t * 5 - i))), a + 24, b + 34, a - z, b - z * 0.6, a - z * 0.35, b - z * 0.1, a - z * 0.2, b - z, a + 30, b - 14); }
    for (const k of [0, 1]) { line(g, C[k], 66, -26 + k * 40, -100, 6 + k * 34, -54, -8 + k * 40, -16); oval(g, C[k], 10 + k * 40, -10, 44, 15); for (let i = 0; i < 3; i++) poly(g, '#fff0d0', 30 + k * 40 + i * 9, -16, 48 + k * 40 + i * 8, 0, 28 + k * 40 + i * 9, 0); }
    poly(g, C[1], -92, -90, -58, -210, -6, -290, 44, -270, 62, -170, 50, -76, -20, -58);
    for (let i = 0; i < 7; i++) line(g, C[2], 8, 22, -100 - i * 24, 56 - i * 2, -108 - i * 24);
    line(g, C[1], 26, 34, -214, 82, -190, 100, -216); for (let i = 0; i < 3; i++) poly(g, '#fff0d0', 96 + i * 7, -228, 112 + i * 7, -240, 102 + i * 7, -218);
    const jaw = 0.1 + hot * 0.45;
    at(g, 44, -286, jaw, 1, 1, () => { poly(g, C[0], -20, 0, 76, 4, 70, 20, -10, 28); for (let i = 0; i < 6; i++) poly(g, '#ffffff', 18 + i * 9, 5, 23 + i * 9, -8, 27 + i * 9, 5); });
    poly(g, C[1], -34, -270, -26, -326, 20, -344, 62, -326, 122, -312, 124, -290, 40, -284, 10, -262); poly(g, C[2], -20, -324, 20, -342, 62, -324, 116, -310, 40, -312);
    for (let i = 0; i < 7; i++) poly(g, '#ffffff', 48 + i * 10, -289, 53 + i * 10, -276, 58 + i * 10, -289);
    poly(g, '#ffe040', 38, -318, 58, -311, 40, -307);
  });
  if (e.strike > 0.3) add(g, () => { const p = unit((e.strike - 0.3) * 2.2), [mx, my] = [x + e.dir * 112 * s, -276 * s], [tx, ty] = [lerp(mx, e.tx, p), lerp(my, e.ty, p)]; g.lineCap = 'round'; for (const [c, w] of [['#1040c0', 66], ['#30b0ff', 42], ['#ffffff', 18]] as const) line(g, alpha(c, 0.85), w * e.size * (1 + 0.1 * sin(e.t * 40)), mx, my, tx, ty); glow(g, '#a0f0ff', tx, ty, 150, 1); });
};
const elephant: Draw = (g, e) => {
  const s = (260 * e.size * easeOut(e.grow)) / 200, x = lerp(e.x - e.dir * 80, e.tx - e.dir * 130 * s, ease(e.strike)), run = sin(e.t * 9) * (e.strike ? 1 : 0.1);
  if (s < 0.02) return;
  at(g, x, -Math.abs(run) * 9, run * 0.03, e.dir * s, s, () => {
    const [d, m, l] = ['#4a5270', '#8088a8', '#b4bcd8'];
    line(g, d, 7, -102, -120, -126, -78 + run * 9, -122, -56); for (const [k, c] of [[-62, d], [44, d], [-82, m], [24, m]] as const) { line(g, c, 38, k, -76, k + run * (k % 4 ? 17 : -17), -6); for (let i = 0; i < 3; i++) oval(g, '#e8e0d0', k + run * (k % 4 ? 17 : -17) - 11 + i * 11, -4, 5, 5); }
    oval(g, d, -18, -112, 96, 64); oval(g, m, -16, -117, 91, 58); oval(g, l, -10, -146, 60, 20);
    oval(g, m, 82, -146, 45, 42); oval(g, l, 88, -162, 27, 17);
    const up = e.strike * 80, trunk = [[112, -138], [142, -110 - up * 0.4], [152, -70 - up * 1.1], [168 + up * 0.2, -56 - up * 1.8]]; g.lineCap = g.lineJoin = 'round'; line(g, d, 26, ...trunk.flat()); line(g, m, 17, ...trunk.flat());
    for (const k of [0, 12]) { g.fillStyle = '#fff4e0'; g.beginPath(); g.moveTo(98 + k, -122); g.quadraticCurveTo(128 + k, -84, 166 + k, -104); g.quadraticCurveTo(128 + k, -106, 112 + k, -132); g.fill(); }
    const flap = sin(e.t * 5) * 7; oval(g, d, 52, -140, 33 + flap, 47, 0.25); oval(g, '#c890a8', 52, -138, 23 + flap, 35, 0.25); oval(g, '#ffffff', 100, -156, 6); oval(g, '#10081c', 102, -156, 3.6); line(g, d, 5, 90, -170, 110, -162);
  });
};
const vampire: Draw = (g, e) => {
  const bat = (x: number, y: number, s: number, f: number) => at(g, x, y, 0, s, s, () => { for (const k of [-1, 1]) poly(g, '#1c0a24', 0, -0.2, k * 0.5, -0.75 * f, k * 1.7, -0.95 * f, k * 1.45, -0.1, k * 1.05, -0.22, k * 0.85, 0.22, k * 0.45, 0.02, 0, 0.42); oval(g, '#1c0a24', 0, 0, 0.27, 0.36); poly(g, '#1c0a24', -0.22, -0.2, -0.16, -0.62, 0, -0.3, 0.16, -0.62, 0.22, -0.2); for (const k of [-0.1, 0.1]) oval(g, '#ff3050', k, -0.1, 0.06); });
  const [x, y] = body(e, 0.94), s = 80 * e.size * e.grow;
  add(g, () => glow(g, '#c01030', x, y, s * 2.8, 0.55));
  for (let i = 0; i < 22; i++) { const p = ease(unit(e.strike * 1.8 - rnd(i, 1) * 0.8)), a = e.t * (1.4 + rnd(i, 2)) + i; if (p < 1) bat(lerp(e.x + cos(a) * s * 2.1, e.tx, p), lerp(e.y + sin(a * 1.3) * s * 1.4, e.ty + (rnd(i, 3) - 0.5) * 140, p), (17 + rnd(i, 4) * 15) * e.size * e.grow, sin(e.t * 17 + i)); }
  at(g, x, y, 0, e.dir * s, s, () => { poly(g, '#5a0a1c', -1.15, 1.2, -1.2, -0.5, -0.5, 0.35, 0.5, 0.35, 1.2, -0.5, 1.15, 1.2); oval(g, '#e8dcf0', 0, 0, 0.7, 0.85); poly(g, '#140818', -0.74, 0.1, -0.76, -0.75, 0, -1.02, 0.76, -0.75, 0.74, 0.1, 0.5, -0.42, 0, -0.1, -0.5, -0.42); for (const k of [-0.3, 0.3]) { oval(g, '#ff2040', k, 0.02, 0.15, 0.09); oval(g, '#ffffff', k, 0, 0.05); } g.fillStyle = '#3a0410'; g.beginPath(); g.ellipse(0, 0.42, 0.34, 0.12 + e.strike * 0.14, 0, 0, TAU); g.fill(); for (const k of [-0.18, 0.18]) poly(g, '#ffffff', k - 0.07, 0.34, k + 0.07, 0.34, k, 0.68); });
};
const ghost: Draw = (g, e) => {
  const one = (x: number, y: number, s: number, k: number) => { if (s < 1) return; add(g, () => glow(g, '#a8c0ff', x, y, s * 1.9, 0.55)); at(g, x, y, sin(e.t * 2 + k) * 0.12, e.dir * s, s, () => { g.fillStyle = 'rgba(236,242,255,.9)'; g.beginPath(); g.moveTo(-0.72, 1.05); g.bezierCurveTo(-0.85, -1.25, 0.85, -1.25, 0.72, 1.05); for (let i = 0; i < 5; i++) g.quadraticCurveTo(0.72 - (i + 0.5) * 0.288, (i % 2 ? 1.3 : 0.75) + 0.1 * sin(e.t * 7 + i), 0.72 - (i + 1) * 0.288, 1.05); g.fill(); for (const q of [-0.05, 0.4]) oval(g, '#1c1440', q, -0.28, 0.12, 0.2); oval(g, '#1c1440', 0.18, 0.18, 0.16, 0.12 + 0.14 * Math.abs(sin(e.t * 4))); for (const q of [-0.78, 0.8]) oval(g, 'rgba(236,242,255,.9)', q, 0.05 + 0.1 * sin(e.t * 5 + q), 0.24, 0.13, -0.6); }); };
  for (let i = 5; i >= 0; i--) { const p = ease(unit(e.strike * 1.6 - i * 0.1)), a = e.t * 0.9 + i * 1.25, d = i ? 135 * e.size : 0; if (p < 1) one(lerp(e.x + cos(a) * d, e.tx, p) , lerp(e.y + sin(a) * d * 0.6, e.ty, p) + sin(p * 9 + i) * 40 * (1 - p), (i ? 34 : 88) * e.size * e.grow, i); }
};
const zombies: Draw = (g, e) => {
  const n = 5 + floor(e.cost / 2);
  for (let i = n - 1; i >= 0; i--) {
    const p = ease(unit(e.strike * 1.45 - rnd(i, 1) * 0.45)), rise = easeOut(unit(e.grow * 1.7 - rnd(i, 2) * 0.7)), x = lerp(e.x + (i - n / 2) * 52, e.tx - e.dir * (20 + (i % 3) * 36), p), s = (0.74 + rnd(i, 3) * 0.2) * min(1, e.size), sway = sin(e.t * 4 + i * 1.7);
    g.save(); g.beginPath(); g.rect(x - 160, -400, 320, 404); g.clip();
    at(g, x, 230 * s * (1 - rise), sway * 0.07, e.dir * s, s, () => {
      const [skin, dark] = i % 2 ? ['#8ab868', '#4a7038'] : ['#78a890', '#3e6656']; g.lineCap = g.lineJoin = 'round';
      for (const k of [-1, 1]) line(g, '#3a3450', 22, k * 9, -92, k * 11 + sway * k * 9, -46, k * 13 + sway * k * 17, -6);
      poly(g, ['#7a4a4a', '#4a5a7a', '#6a6a48'][i % 3], -27, -166, 27, -162, 25, -84, 12, -96, 2, -80, -12, -96, -26, -82);
      for (const k of [0, 1]) { line(g, k ? skin : dark, 15, 14, -152 + k * 9, 48, -156 + sway * 6 + k * 10, 82, -150 + sway * 11 + k * 7); for (let f = 0; f < 3; f++) line(g, k ? skin : dark, 5, 82, -150 + sway * 11 + k * 7, 97, -158 + sway * 11 + k * 7 + f * 7); }
      oval(g, dark, 2, -191, 25, 28); oval(g, skin, 5, -193, 22, 25); oval(g, '#fff8c0', 14, -198, 7); oval(g, '#fff8c0', -1, -196, 5.5); oval(g, '#c01020', 16, -198, 2.6); oval(g, '#c01020', 0, -196, 2.2); poly(g, '#3a0a14', 0, -180, 20, -182, 15, -170, 4, -170); line(g, '#ffffff', 3, 6, -180, 6, -175); for (let k = 0; k < 4; k++) line(g, '#2a2030', 5, -14 + k * 8, -215, -20 + k * 7, -204);
    });
    g.restore();
    if (rise < 1 || !e.strike) for (let k = 0; k < 6; k++) oval(g, '#4a3424', x + (rnd(k, i) - 0.5) * 62, 3, 15, 6);
  }
};
const ants: Draw = (g, e) => {
  for (let i = 0; i < 46; i++) { const p = ease(unit(e.strike * 1.7 - rnd(i, 1) * 0.7)), q = frac(i / 46 + e.t * 0.12), x = lerp(e.x + (q - 0.5) * 330 * e.size * e.grow * e.dir, e.tx + (rnd(i, 2) - 0.5) * 80, p), y = lerp(-6 - (i % 4) * 13, -rnd(i, 3) * 230, unit(p * 4 - 3)), s = (i % 9 ? 13 : 25) * e.size * e.grow; at(g, x, y - s * 0.4, 0, e.dir * s, s, () => { for (let k = 0; k < 3; k++) line(g, '#1a0a08', 0.12, -0.3 + k * 0.3, 0, -0.5 + k * 0.45 + 0.16 * sin(e.t * 26 + k * 2 + i), 0.55); for (const [a, r] of [[-0.75, 0.42], [0, 0.26], [0.55, 0.32]]) { oval(g, '#1a0a08', a, -0.1, r, r * 0.8); oval(g, '#c04a28', a - 0.04, -0.17, r * 0.6, r * 0.45); } line(g, '#1a0a08', 0.09, 0.7, -0.3, 1.05, -0.65); }); }
};
const bees: Draw = (g, e) => {
  for (let i = 0; i < 40; i++) { const a = e.t * (1.6 + rnd(i, 1) * 2) + i * 2.4, d = (30 + rnd(i, 2) * 125) * e.size * e.grow, p = ease(unit(e.strike * 1.9 - rnd(i, 3) * 0.9)), x = lerp(e.x + cos(a) * d * 1.3, e.tx + cos(a) * 50, p), y = lerp(e.y + sin(a * 1.3) * d * 0.8, e.ty + sin(a) * 80, p) - sin(p * PI) * 60 * rnd(i, 4), s = (i % 6 ? 13 : 24) * e.size; at(g, x, y, 0.2 * e.dir, e.dir * s, s, () => { const f = sin(e.t * 60 + i); for (const k of [-0.25, 0.2]) oval(g, 'rgba(235,248,255,.85)', k, -0.8, 0.26, 0.55 * Math.abs(f) + 0.15, k); poly(g, '#1a0c08', -1, 0, -1.5, 0.08, -1, 0.16); oval(g, '#ffc820', -0.15, 0, 0.95, 0.58); g.fillStyle = '#1a0c08'; for (const k of [-0.75, -0.3, 0.14]) g.fillRect(k, -0.52, 0.2, 1.04); oval(g, '#1a0c08', 0.82, 0, 0.35); oval(g, '#ffffff', 0.92, -0.08, 0.12); }); }
};

/* ---------------- weapons ---------------- */

const arrows: Draw = (g, e) => {
  const bow = /bow/.test(e.name), n = 5 + e.cost * 3, draw = e.strike ? 0 : e.grow;
  if (bow) at(g, e.hx + e.dir * 6, e.hy, 0, e.dir, 1, () => { g.lineCap = 'round'; curve(g, '#7a4a20', 11, 0, -92, 58, 0, 0, 92); curve(g, '#d89a50', 5, 0, -92, 58, 0, 0, 92); line(g, '#ffffff', 2.5, 0, -92, -40 * draw, 0, 0, 92); });
  for (let i = 0; i < n; i++) {
    const p = unit(e.strike * 1.6 - rnd(i, 1) * 0.55), arc = bow ? 230 : 330, sx = bow ? e.hx : e.x + (i % 6 - 2.5) * 46 * e.size, sy = bow ? e.hy : e.y + (floor(i / 6) - 1) * 34, ex = e.tx + (rnd(i, 2) - 0.5) * 170, ey = e.ty + (rnd(i, 3) - 0.35) * 190;
    if (bow && !p && i) continue;
    const here = (q: number) => [lerp(sx, ex, q), lerp(sy, ey, q) - sin(q * PI) * arc * (0.6 + rnd(i, 4) * 0.5)], [x, y] = here(p), [x2, y2] = here(p + 0.02);
    at(g, x, y, p ? atan2(y2 - y, x2 - x) : e.dir > 0 ? -0.25 : PI + 0.25, 44 * e.size * e.grow, 44 * e.size * e.grow, () => { if (p > 0 && p < 1) line(g, alpha('#ffffff', 0.5), 0.06, -1, 0, -3.4, 0); line(g, '#c08a50', 0.09, -1, 0, 0.8, 0); poly(g, '#e8f0ff', 0.75, -0.2, 1.2, 0, 0.75, 0.2); for (const k of [-1, 1]) poly(g, '#ff5050', -1.05, 0, -1.3, k * 0.24, -0.85, k * 0.24, -0.6, 0); });
  }
};
const bullets: Draw = (g, e) => {
  const [x, y] = [e.hx + e.dir * 26, e.hy], shot = floor(e.strike * 15);
  at(g, x, y, 0, e.dir * 50 * e.grow, 50 * e.grow, () => { poly(g, '#1c2030', -0.85, -0.32, 1.1, -0.32, 1.1, 0.02, -0.3, 0.05, -0.45, 0.85, -0.95, 0.8); poly(g, '#7a88a8', -0.8, -0.27, 1.05, -0.27, 1.05, -0.13, -0.8, -0.13); });
  if (e.strike && frac(e.strike * 15) < 0.5 && !e.hit) add(g, () => { glow(g, '#ffd060', x + e.dir * 78, y - 8, 95, 1); for (let k = -2; k < 3; k++) line(g, '#fff0b0', 9, x + e.dir * 60, y - 8, x + e.dir * (118 - Math.abs(k) * 13), y - 8 + k * 23); });
  for (let i = 0; i <= shot && i < 15; i++) { const p = unit(e.strike * 3 - i * 0.14), [bx, by] = [lerp(x + e.dir * 60, e.tx, p), lerp(y - 8, e.ty + (rnd(i, 1) - 0.5) * 150, p)]; if (p <= 0 || p >= 1) continue; add(g, () => line(g, alpha('#ffb040', 0.8), 8, bx, by, bx - e.dir * 170, by - (e.ty - y) * 0.1)); at(g, bx, by, 0, e.dir * 21, 21, () => { g.fillStyle = '#ffd060'; g.beginPath(); g.moveTo(-1, -0.42); g.lineTo(0.3, -0.42); g.quadraticCurveTo(1.2, -0.3, 1.4, 0); g.quadraticCurveTo(1.2, 0.3, 0.3, 0.42); g.lineTo(-1, 0.42); g.fill(); }); }
};
const chainsaw: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 92 * e.size * e.grow, j = sin(e.t * 70) * 3;
  at(g, x + j, y - j, e.dir * (0.25 - e.strike * 0.7 + sin(e.t * 3) * 0.08), e.dir * s, s, () => { poly(g, '#2a2a34', -1.65, -0.4, -1.05, -0.4, -1.05, 0.4, -1.65, 0.4); poly(g, '#ff7a1c', -1.2, -0.52, -0.25, -0.46, -0.2, 0.5, -1.2, 0.5); poly(g, '#ffb060', -1.15, -0.47, -0.3, -0.42, -0.3, -0.22, -1.15, -0.22); poly(g, '#8a98b0', -0.25, -0.24, 1.45, -0.2, 1.62, 0, 1.45, 0.2, -0.25, 0.24); poly(g, '#dbe8f8', -0.2, -0.12, 1.3, -0.1, 1.3, 0, -0.2, 0); for (let i = 0; i < 30; i++) { const q = frac(i / 30 + e.t * 1.8), up = q < 0.5, a = up ? lerp(-0.2, 1.55, q * 2) : lerp(1.55, -0.2, q * 2 - 1), b = up ? -0.24 : 0.24; poly(g, '#ffffff', a - 0.05, b, a + 0.05, b, a + (up ? 0.06 : -0.06), b * 1.55); } });
  if (e.strike > 0.7) add(g, () => { for (let i = 0; i < 40; i++) { const a = rnd(i, 1) * TAU, d = frac(rnd(i, 2) + e.t * 3) * 190; line(g, i % 2 ? '#ffd060' : '#ffffff', 4, x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d + 24), y + sin(a) * (d + 24)); } });
  for (let i = 0; i < 9; i++) { const q = frac(rnd(i, 3) + e.t); oval(g, alpha('#a0a8b8', 0.5 * (1 - q)), x - e.dir * s * (1.3 + q * 0.7), y - q * 70, 9 + q * 24); }
};
/** One great blade: golden and holy, curved and quick, a spear, or a thrown knife. */
const blade = (kind: 'holy' | 'katana' | 'spear' | 'knife'): Draw => (g, e) => {
  const n = kind === 'knife' ? 7 : 1, big = { holy: 1.75, katana: 1.55, spear: 1.8, knife: 0.55 }[kind];
  for (let i = n - 1; i >= 0; i--) {
    const p = kind === 'spear' ? e.strike ** 1.5 : ease(unit(e.strike * (n > 1 ? 1.7 : 1) - i * 0.1)), a = (i / n) * TAU + e.t, d = n > 1 ? 80 * e.size : 0, [x, y] = [lerp(e.x + cos(a) * d, e.tx, p), lerp(e.y + sin(a) * d * 0.6, e.ty + (n > 1 ? (rnd(i, 1) - 0.5) * 100 : 0), p) - (kind === 'holy' ? sin(p * PI) * 150 : 0)], s = 84 * e.size * e.grow * big, aim = atan2(e.ty - e.y, e.tx - e.x);
    if (p >= 1 && n > 1) continue;
    const turn = kind === 'holy' ? (e.dir > 0 ? lerp(-PI / 2, 0.9, p) : lerp(-PI / 2, -PI - 0.9, p)) : kind === 'katana' ? (e.dir > 0 ? lerp(-0.9, 0.7, ease(p * 1.3)) : lerp(PI + 0.9, PI - 0.7, ease(p * 1.3))) : kind === 'knife' && p > 0 ? p * 14 : aim;
    add(g, () => { if (kind === 'holy') { glow(g, '#ffd84d', x, y, s * 1.9, 0.7); for (let k = 0; k < 10; k++) { const b = (k / 10) * TAU + e.t * 0.4; poly(g, alpha('#fff0a0', 0.22), x, y, x + cos(b - 0.08) * s * 2.2, y + sin(b - 0.08) * s * 2.2, x + cos(b + 0.08) * s * 2.2, y + sin(b + 0.08) * s * 2.2); } } else glow(g, '#a0c8ff', x, y, s, 0.5); if (p > 0.03 && p < 1) for (let k = 1; k < 5; k++) line(g, alpha(kind === 'holy' ? '#ffd84d' : '#dbe8f8', 0.6 - k * 0.12), 9, x, y + (k - 2) * 9, x - (e.tx - e.x) * 0.09 * k, y - (e.ty - e.y) * 0.09 * k + (k - 2) * 9); });
    at(g, x, y, turn, s, s * (kind === 'katana' && e.dir < 0 ? -1 : 1), () => {
      if (kind === 'spear') { line(g, '#4a2a18', 0.11, -1.4, 0, 0.8, 0); line(g, '#b8743c', 0.05, -1.4, -0.02, 0.8, -0.02); poly(g, '#ff4050', 0.62, -0.12, 0.78, -0.3, 0.86, 0, 0.78, 0.3, 0.62, 0.12); poly(g, '#dbe8f8', 0.78, -0.17, 1.45, 0, 0.78, 0.17); poly(g, '#ffffff', 0.78, -0.17, 1.45, 0, 0.78, 0); }
      else if (kind === 'katana') { g.fillStyle = '#c8d8f0'; g.beginPath(); g.moveTo(-0.3, -0.08); g.quadraticCurveTo(0.6, -0.16, 1.4, 0.2); g.quadraticCurveTo(0.6, 0.06, -0.3, 0.08); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.04; g.beginPath(); g.moveTo(-0.3, 0.05); g.quadraticCurveTo(0.6, 0.03, 1.4, 0.2); g.stroke(); oval(g, '#ffc53d', -0.34, 0, 0.06, 0.19); line(g, '#1c1430', 0.15, -0.4, 0, -1, -0.09); for (let k = 0; k < 5; k++) line(g, '#e0304a', 0.05, -0.46 - k * 0.11, -0.07, -0.52 - k * 0.11, 0.05); }
      else { const gold = kind === 'holy', w = gold ? 0.15 : 0.2; poly(g, gold ? '#ffe890' : '#94aed0', -0.35, -w, 1, -w * 0.8, 1.3, 0, 1, w * 0.8, -0.35, w); poly(g, '#ffffff', -0.35, -w, 1, -w * 0.8, 1.3, 0, -0.35, 0); poly(g, '#ffc53d', -0.5, -0.46, -0.34, -0.46, -0.34, 0.46, -0.5, 0.46); line(g, gold ? '#2a50c0' : '#5a3020', 0.16, -0.5, 0, -1, 0); oval(g, '#ffc53d', -1.05, 0, 0.13); if (gold) { oval(g, '#40c0ff', -0.42, 0, 0.1); for (let k = 0; k < 4; k++) line(g, '#40a0ff', 0.035, k * 0.24 - 0.1, -0.05, k * 0.24, 0.05); } }
    });
  }
};
const guillotine: Draw = (g, e) => {
  const p = ease(e.strike * 1.6), X = lerp(e.x, e.tx, p), h = lerp(230, 400, p) * e.size * e.grow, drop = e.strike > 0.62 ? ((e.strike - 0.62) / 0.38) ** 2 : 0, base = lerp(e.y + 120, 4, p), w = 88 * e.size * e.grow;
  for (const k of [-1, 1]) { g.fillStyle = '#3a2016'; g.fillRect(X + k * w - 11, base - h, 22, h); g.fillStyle = '#8a5430'; g.fillRect(X + k * w - 7, base - h, 8, h); }
  g.fillStyle = '#5a3420'; g.fillRect(X - w - 20, base - h - 18, w * 2 + 40, 24);
  const y = lerp(base - h + 70, base - 60, drop) + sin(e.t * 5) * 3 * (1 - drop); line(g, '#d8c8a0', 4, X, base - h, X, y - 48);
  add(g, () => { if (drop) for (let k = 0; k < 5; k++) line(g, alpha('#ffffff', 0.7), 5, X + (k - 2) * 34, y - 50, X + (k - 2) * 34, y - 200 * drop); });
  poly(g, '#46597a', X - w + 12, y - 60, X + w - 12, y - 60, X + w - 12, y - 6, X - w + 12, y + 42); poly(g, '#dbe8f8', X - w + 12, y + 10, X + w - 12, y - 38, X + w - 12, y - 6, X - w + 12, y + 42);
};
const reaper: Draw = (g, e) => {
  const [x, y] = [lerp(e.x, e.tx - e.dir * 120, ease(e.strike * 1.2)), lerp(e.y + 20, -170, ease(e.strike))], s = 104 * e.size * e.grow, cut = ease(unit(e.strike * 3 - 1.9));
  for (let i = 0; i < 40; i++) oval(g, alpha(i % 3 ? '#0a0418' : '#3a1470', 0.6), x - e.dir * rnd(i, 1) * s * 1.7, y + (rnd(i, 2) - 0.2) * s * 2 + sin(e.t * 3 + i) * 9, s * 0.35);
  at(g, x, y, 0, e.dir * s, s, () => {
    g.fillStyle = '#0c0618'; g.beginPath(); g.moveTo(0.1, -1.25); g.bezierCurveTo(-0.95, -1.15, -0.9, 0.1, -1.25, 1.8); for (let i = 0; i < 6; i++) g.lineTo(-1.25 + (i + 0.5) * 0.4, 1.5 + (i % 2) * 0.4 + 0.1 * sin(e.t * 6 + i)); g.bezierCurveTo(0.9, 0.2, 0.95, -0.9, 0.1, -1.25); g.fill();
    ring(g, '#5a2ab0', 0.06, 0.12, -0.6, 0.48, 0.56, 2.6, 6.2); oval(g, '#e8e4f4', 0.2, -0.58, 0.33, 0.38); poly(g, '#e8e4f4', 0.05, -0.35, 0.42, -0.35, 0.36, -0.08, 0.1, -0.08); for (const k of [0.1, 0.36]) { oval(g, '#0c0618', k, -0.62, 0.09, 0.11); oval(g, '#ff3060', k, -0.62, 0.04); } for (let k = 0; k < 4; k++) line(g, '#0c0618', 0.03, 0.13 + k * 0.07, -0.26, 0.13 + k * 0.07, -0.1);
    at(g, 0.55, 0.15, lerp(-0.75, 1.15, cut), 1, 1, () => { line(g, '#1a0c08', 0.13, -0.1, 1.3, 0.1, -1.5); line(g, '#8a6040', 0.07, -0.1, 1.3, 0.1, -1.5); g.fillStyle = '#c0c8e8'; g.beginPath(); g.moveTo(0, -1.5); g.quadraticCurveTo(1.3, -1.7, 1.75, -0.5); g.quadraticCurveTo(1.05, -1.25, 0.05, -1.2); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.05; g.stroke(); });
    for (const [a, b] of [[0.5, 0.1], [0.55, 0.7]]) oval(g, '#e8e4f4', a, b, 0.12);
  });
  if (cut) add(g, () => ring(g, alpha('#c0a0ff', cut * (1 - e.hit)), 24, e.tx - e.dir * 60, -150, 190, 190, e.dir > 0 ? -1.6 : PI - 1, e.dir > 0 ? 1 : PI + 1.6));
};
const rail: Draw = (g, e) => {
  const [x, y] = [e.hx + e.dir * 20, e.hy], p = unit((e.strike - 0.35) * 5), beat = floor(e.t * 18);
  at(g, x, y, 0, e.dir * e.grow, e.grow, () => { for (const k of [-1, 1]) { poly(g, '#2a3450', -36, k * 11, 128, k * 11, 128, k * 25, -20, k * 27); line(g, '#94aed0', 5, -20, k * 14, 124, k * 14); } g.fillStyle = '#1a2038'; g.fillRect(-58, -28, 44, 56); });
  add(g, () => { for (let k = 0; k < 4; k++) zap(g, k % 2 ? '#ffffff' : '#80c0ff', 3.5, x + e.dir * 12, y - 12, x + e.dir * 124, y + 12, beat + k, 0.3, 1); glow(g, '#60a0ff', x + e.dir * 60, y, 110 * e.grow * (0.5 + e.strike), 0.8);
    if (p) { const [tx, ty] = [lerp(x, e.tx + e.dir * 90, p), lerp(y, e.ty, p)], fade = 1 - e.hit; line(g, alpha('#3060ff', fade), 34, x, y, tx, ty); line(g, '#ffffff', 11 * fade, x, y, tx, ty); for (let k = 0; k < 7; k++) { const q = k / 7; if (q < p) ring(g, alpha('#a0d0ff', fade), 7, lerp(x, e.tx, q), lerp(y, e.ty, q), 13 + e.hit * 20, 46 + (e.strike - 0.35) * 70); } } });
};
const cannon: Draw = (g, e) => {
  const x = lerp(e.hx, e.x, 0.35), s = 100 * e.size * e.grow, p = ease(unit((e.strike - 0.15) * 1.2)), kick = e.strike > 0.12 && e.strike < 0.35 ? 18 : 0, [mx, my] = [x + e.dir * s * 1.35, -s * 1.15];
  at(g, x - e.dir * kick, 0, 0, e.dir * s, s, () => { at(g, 0, -0.62, -0.38, 1, 1, () => { poly(g, '#1a1c28', -0.75, -0.42, 1.45, -0.3, 1.45, 0.3, -0.75, 0.42); poly(g, '#5a6480', -0.7, -0.36, 1.4, -0.25, 1.4, -0.02, -0.7, -0.05); g.fillStyle = '#ffc53d'; for (const k of [-0.5, 0.35, 1.3]) g.fillRect(k, -0.37, 0.13, 0.74); oval(g, '#1a1c28', -0.8, 0, 0.18); }); oval(g, '#3a2016', 0, -0.42, 0.5); ring(g, '#a8683c', 0.12, 0, -0.42, 0.42); for (let k = 0; k < 4; k++) line(g, '#a8683c', 0.09, cos(k * 0.785) * 0.4, -0.42 + sin(k * 0.785) * 0.4, -cos(k * 0.785) * 0.4, -0.42 - sin(k * 0.785) * 0.4); });
  if (p > 0) { burst(g, ['#a81414', '#ff7a1c', '#ffd040', '#ffffff'], mx, my, 95 * e.size, p * 3.2); for (let i = 0; i < 16; i++) oval(g, alpha('#c8ccd8', 0.6 * (1 - p)), mx + e.dir * rnd(i, 1) * 130 * p * 2, my + (rnd(i, 2) - 0.6) * 90 * p * 2, 28 * (0.5 + p)); if (p < 1) { const [bx, by] = [lerp(mx, e.tx, p), lerp(my, e.ty, p) - sin(p * PI) * 120]; trail(g, { ...e, pal: ['#4a4a58', '#8a8a98', '#ffb040', '#ffffff'] }, bx, by, 26 * e.size, 150, atan2(my - e.ty, mx - e.tx), 20); oval(g, '#0c0c14', bx, by, 32 * e.size); oval(g, '#6a7088', bx - 9, by - 10, 10 * e.size); } }
};
const tank: Draw = (g, e) => {
  const x = lerp(e.x - e.dir * 90, e.x, ease(e.strike * 2)), s = 120 * e.size * e.grow, p = unit((e.strike - 0.4) * 1.8), kick = p > 0 && p < 0.25 ? 14 : 0, [mx, my] = [x + e.dir * s * 1.95, -s * 1.12];
  at(g, x - e.dir * kick, 0, 0, e.dir * s, s, () => { poly(g, '#161c12', -1.35, -0.12, -1.1, -0.56, 1.1, -0.56, 1.35, -0.12, 1.1, 0.04, -1.1, 0.04); for (let k = 0; k < 6; k++) { oval(g, '#4a5a34', -0.95 + k * 0.38, -0.24, 0.18); oval(g, '#8a9c60', -0.95 + k * 0.38, -0.24, 0.08); } for (let k = 0; k < 13; k++) { const q = frac(k / 13 + e.t * (e.strike ? 1 : 0)); g.fillStyle = '#8a8a78'; g.fillRect(-1.1 + q * 2.2, -0.6, 0.09, 0.07); } poly(g, '#3e5228', -1.25, -0.56, -0.95, -0.88, 0.95, -0.88, 1.3, -0.56); poly(g, '#5e7a3c', -0.95, -0.88, 0.95, -0.88, 1.05, -0.78, -1.05, -0.78); g.fillStyle = '#1c2614'; g.fillRect(0.4, -1.2, 1.5, 0.17); g.fillStyle = '#5e7a3c'; g.fillRect(0.4, -1.18, 1.42, 0.06); poly(g, '#4c6432', -0.65, -0.86, -0.5, -1.35, 0.4, -1.35, 0.66, -0.98, 0.58, -0.86); oval(g, '#6e8c48', -0.15, -1.36, 0.25, 0.08); poly(g, '#ffffff', -0.1, -1.26, -0.05, -1.13, 0.08, -1.13, -0.02, -1.05, 0.02, -0.92, -0.1, -1, -0.22, -0.92, -0.18, -1.05, -0.28, -1.13, -0.15, -1.13); });
  if (p) { burst(g, ['#a81414', '#ff7a1c', '#ffd040', '#ffffff'], mx, my, 80 * e.size, p * 3); if (p < 1) add(g, () => { const [bx, by] = [lerp(mx, e.tx, p), lerp(my, e.ty, p)]; line(g, '#ffb040', 16, bx - e.dir * 110, lerp(by, my, 0.1), bx, by); oval(g, '#ffffff', bx, by, 17, 10); }); else burst(g, ['#a81414', '#ff7a1c', '#ffd040', '#ffffff'], e.tx, e.ty, 190 * e.size, 0.1 + e.hit * 1.2, 4); }
};

/* ---------------- light, glass and spinning things ---------------- */

const lighthouse: Draw = (g, e) => {
  const x = e.x - e.dir * 30, h = 330 * e.size * easeOut(e.grow), a = e.strike > 0.3 ? atan2(e.ty + h, e.tx - x) : (e.dir > 0 ? 0 : PI) + cos(e.t * 2) * 1.2, far = lerp(330, Math.hypot(e.tx - x, e.ty + h) + 90, unit(e.strike * 3 - 0.8));
  for (let i = 0; i < 9; i++) rock(g, x + (i - 4) * 17, -6, 21 * e.grow, i, '#2a2a3c', '#6a6a88');
  for (let k = 0; k < 6; k++) { const [a0, a1] = [k / 6, (k + 1) / 6], w = (q: number) => lerp(44, 26, q) * e.size; poly(g, k % 2 ? '#f4f4ff' : '#e03a48', x - w(a0), -a0 * h * 0.84, x + w(a0), -a0 * h * 0.84, x + w(a1), -a1 * h * 0.84, x - w(a1), -a1 * h * 0.84); }
  add(g, () => { for (const [w, c] of [[0.17, '#ffd84d'], [0.09, '#fff4b0'], [0.035, '#ffffff']] as const) poly(g, alpha(c, 0.5), x, -h * 0.91, x + cos(a - w) * far, -h * 0.91 + sin(a - w) * far, x + cos(a + w) * far, -h * 0.91 + sin(a + w) * far); glow(g, '#fff4b0', x, -h * 0.91, 90 * e.size, 1); });
  g.fillStyle = '#2a2440'; g.fillRect(x - 32 * e.size, -h * 0.85, 64 * e.size, 8); poly(g, '#e03a48', x - 28 * e.size, -h * 0.97, x, -h * 1.08, x + 28 * e.size, -h * 0.97); oval(g, '#ffffff', x, -h * 0.91, 13 * e.size);
};
const aurora: Draw = (g, e) => add(g, () => {
  const p = ease(e.strike), wide = lerp(330, 460, p) * e.size, X = lerp(e.x, e.tx, p), top = lerp(e.y - 150, -470, p), low = lerp(e.y + 110, 0, p);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 40; i++) { const q = i / 39, x = X + (q - 0.5) * wide, w = sin(q * 7 + e.t * 1.5 + k * 1.7) * 36, tall = (0.6 + 0.4 * sin(q * 11 - e.t * 2 + k)) * e.grow, f = g.createLinearGradient(0, low + w, 0, lerp(low, top, tall) + w), c = [['#40ff9a', '#2060ff'], ['#40e0ff', '#a040ff'], ['#c0ff60', '#ff50c0']][k]; f.addColorStop(0, alpha(c[0], 0)); f.addColorStop(0.18, alpha(c[0], 0.5)); f.addColorStop(1, alpha(c[1], 0)); g.fillStyle = f; g.fillRect(x, lerp(low, top, tall) + w, wide / 30, (low - top) * tall); }
});
const prism: Draw = (g, e) => {
  const s = 92 * e.size * e.grow, lens = /Lens/.test(e.name), C = ['#ff3040', '#ff9a30', '#ffe840', '#40e060', '#40a0ff', '#b050ff'], p = min(1, e.strike * 1.6);
  add(g, () => { line(g, alpha('#ffffff', 0.9), lens ? 46 * e.grow : 13, e.hx, e.hy, e.x - e.dir * s * 0.3, e.y); if (p) if (lens) { poly(g, alpha('#fff0a0', 0.6), e.x, e.y - s, e.x, e.y + s, lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)); glow(g, '#ffffff', lerp(e.x, e.tx, p), lerp(e.y, e.ty, p), 130, 1); flow(e, 30, 1.4, (a, b, q, i) => oval(g, C[i % 2], a, b, 4), 30); } else C.forEach((c, i) => line(g, alpha(c, 0.9), 17, e.x + e.dir * s * 0.25, e.y + (i - 2.5) * 7, lerp(e.x, e.tx, p), lerp(e.y, e.ty + (i - 2.5) * 38, p))); });
  if (lens) { oval(g, 'rgba(140,220,255,.55)', e.x, e.y, s * 0.36, s * 1.1); ring(g, '#ffffff', 6, e.x, e.y, s * 0.36, s * 1.1); curve(g, '#ffffff', 7, e.x - s * 0.12, e.y - s * 0.7, e.x - s * 0.26, e.y, e.x - s * 0.12, e.y + s * 0.4); }
  else at(g, e.x, e.y, sin(e.t) * 0.1, s, s, () => { poly(g, 'rgba(150,215,255,.75)', 0, -1.05, 1, 0.75, -1, 0.75); poly(g, 'rgba(255,255,255,.75)', 0, -1.05, -0.2, 0.45, -1, 0.75); poly(g, 'rgba(190,140,255,.6)', -0.2, 0.45, 1, 0.75, -1, 0.75); line(g, '#ffffff', 0.06, 0, -1.05, 1, 0.75, -1, 0.75, 0, -1.05, -0.2, 0.45); });
};
const hologram: Draw = (g, e) => {
  if (!e.look) return;
  const n = 3;
  for (let i = 0; i < n; i++) { const p = ease(unit(e.strike * 1.4 - i * 0.18)), x = lerp(e.x + (i - 1) * 105, e.tx - e.dir * 30, p), j = rnd(i, floor(e.t * 11)) > 0.86 ? 15 : 0; add(g, () => { poly(g, 'rgba(64,220,255,.22)', x - 13, 2, x + 13, 2, x + 66, -250 * e.grow, x - 66, -250 * e.grow); glow(g, '#40dcff', x, -10, 80, 0.8); }); g.save(); g.globalAlpha *= 0.62 * e.grow * (p >= 1 ? 1 - e.hit : 1); at(g, x + j, 0, 0, e.dir * 0.88, 0.88, () => drawFighter(g, { ...e.look!, coat: '#30c8f0', trim: '#b0f8ff', skin: '#90ecff', tint: '#40a8ff', legs: '#2090d0', boots: '#90ecff' }, e.t + i, { cast: 0.4 + p * 0.6 })); g.restore(); for (let k = 0; k < 15; k++) { g.fillStyle = 'rgba(220,255,255,.4)'; g.fillRect(x - 58 + (k % 4 ? 0 : j), -((k * 17 + e.t * 42) % 250), 116, 3); } }
};
const thrownShield: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 76 * e.size * e.grow, flat = e.strike > 0.03 ? 0.42 : 1;
  if (/Umbrella/.test(e.name)) { at(g, x, y, e.strike * 15 * e.dir + sin(e.t * 2) * 0.1, s * 1.35, s * 1.35, () => { for (let i = 0; i < 6; i++) { const a = -PI + (i * PI) / 6; g.fillStyle = i % 2 ? '#ff5f8f' : '#fff0c0'; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, 1, 0.85, 0, a, a + PI / 6); g.fill(); } line(g, '#a06a38', 0.07, 0, -0.95, 0, 0.8); ring(g, '#a06a38', 0.07, 0.13, 0.8, 0.13, 0.13, 0, PI); }); return; }
  add(g, () => { glow(g, e.pal[1], x, y, s * 2, 0.6); if (flat < 1 && e.strike < 1) for (let k = 1; k < 6; k++) ring(g, alpha(e.pal[2], 0.6 - k * 0.1), 7, x - e.dir * k * 30, y + k * 4, s, s * flat); });
  at(g, x, y, e.strike ? -0.2 * e.dir : 0, s, s * flat, () => at(g, 0, 0, e.t * (e.strike ? 20 : 1.4), 1, 1, () => { if (/Turtle/.test(e.name)) { oval(g, '#1c4a24', 0, 0, 1.06); oval(g, '#3c9a48', 0, 0, 0.95); for (let i = 0; i < 7; i++) { const a = i * 1.047, d = i ? 0.58 : 0, pts: number[] = []; for (let k = 0; k < 6; k++) pts.push(cos(a) * d + cos(k * 1.047) * 0.27, sin(a) * d + sin(k * 1.047) * 0.27); poly(g, i % 2 ? '#8ad060' : '#b8e87a', ...pts); } } else { const C = /Tita|Steel|Armour/.test(e.name) ? ['#46597a', '#94aed0', '#dbe8f8', '#46597a'] : ['#d02838', '#f4f4ff', '#d02838', '#2a4ac0']; C.forEach((c, i) => oval(g, c, 0, 0, 1 - i * 0.22)); const pts: number[] = []; for (let k = 0; k < 10; k++) { const a = k * 0.628 - PI / 2, d = k % 2 ? 0.13 : 0.31; pts.push(cos(a) * d, sin(a) * d); } poly(g, '#ffffff', ...pts); } }));
};

/* ---------------- places and plants ---------------- */

const mountain: Draw = (g, e) => {
  const pyr = /Pyramid/.test(e.name), p = ease(e.strike * 1.05), s = 200 * e.size * easeOut(e.grow), x = lerp(e.x, e.tx, p), y = lerp(0, 6, p) - sin(p * PI) * 330, turn = sin(p * PI) * 0.2 * e.dir;
  at(g, x, y, turn, s, s, () => {
    if (pyr) { poly(g, '#8a5a24', -1.15, 0, 0, -1.4, 1.15, 0); poly(g, '#f0c060', -1.15, 0, 0, -1.4, 0.3, 0); for (let k = 1; k < 9; k++) line(g, '#b07a30', 0.022, -1.15 + k * 0.128, -k * 0.155, 0.3 - k * 0.033, -k * 0.155); poly(g, '#fff4c0', 0, -1.4, -0.16, -1.2, 0.04, -1.2); poly(g, '#3a2410', -0.42, 0, -0.38, -0.28, -0.22, -0.28, -0.18, 0); }
    else { poly(g, '#3a3044', -1.4, 0, -0.8, -0.72, -0.55, -0.6, 0, -1.6, 0.42, -0.95, 0.62, -1.08, 1.4, 0); poly(g, '#6c5c78', -1.4, 0, -0.8, -0.72, -0.55, -0.6, 0, -1.6, 0.05, -0.8, -0.2, 0); poly(g, '#ffffff', 0, -1.6, -0.3, -1.05, -0.15, -1.12, -0.05, -0.98, 0.08, -1.15, 0.22, -1.02, 0.31, -1.12); poly(g, '#dfe8ff', 0.62, -1.08, 0.5, -0.98, 0.66, -0.92, 0.82, -0.8); for (let i = 0; i < 9; i++) { const a = -1.15 + i * 0.28; poly(g, '#2f6a3c', a - 0.07, 0, a, -0.28, a + 0.07, 0); } }
  });
  if (p > 0.02) for (let i = 0; i < 16; i++) rock(g, x + (rnd(i, 1) - 0.5) * s * 2.2, y + frac(rnd(i, 2) + e.t) * 90, 13, i + e.t * 3);
};
const maze: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 125 * e.size * e.grow, M = ['111111111', '100010001', '101110101', '101000101', '101011101', '100010001', '111010111', '100000001', '111111111'];
  add(g, () => glow(g, e.pal[1], x, y, s * 1.9, 0.5));
  at(g, x, y, sin(e.t) * 0.1, s / 4.5, s / 4.5, () => { g.fillStyle = '#140a30'; g.fillRect(-4.6, -4.6, 9.2, 9.2); M.forEach((row, r) => [...row].forEach((c, i) => { if (c === '1') { g.fillStyle = e.pal[0]; g.fillRect(i - 4.5, r - 4.5, 1, 1); g.fillStyle = (i + r) % 2 ? e.pal[1] : e.pal[2]; g.fillRect(i - 4.5, r - 4.5, 1, 0.68); } })); const path = [[1, 7], [4, 7], [4, 6], [4, 5], [3, 5], [1, 5], [1, 1], [3, 1], [1, 1], [1, 5], [3, 5], [3, 7], [7, 7]], k = (e.t * 3) % (path.length - 1), a = path[floor(k)], b = path[floor(k) + 1]; oval(g, '#ffe84d', lerp(a[0], b[0], frac(k)) - 4, lerp(a[1], b[1], frac(k)) - 4, 0.34); });
};
const webNet: Draw = (g, e) => {
  const p = ease(e.strike), [x, y] = [lerp(e.x, e.tx, p), lerp(e.y, e.ty, p)], r = lerp(95, 170, p) * e.size * e.grow, spread = (k: number, d: number) => [x + cos(k * 0.628 + 0.2 + p * 2) * d, y + sin(k * 0.628 + 0.2 + p * 2) * d * 0.95] as const;
  add(g, () => glow(g, '#dfe8ff', x, y, r * 1.5, 0.35));
  for (let k = 0; k < 10; k++) line(g, '#ffffff', 4, x, y, ...spread(k, r * 1.12));
  for (let q = 1; q < 7; q++) for (let k = 0; k < 10; k++) { const [a, b] = spread(k, (r * q) / 6), [c, d] = spread(k + 1, (r * q) / 6); curve(g, alpha('#ffffff', 0.9), 3, a, b, lerp((a + c) / 2, x, 0.16), lerp((b + d) / 2, y, 0.16), c, d); }
  if (e.strike < 0.3) { const [a, b] = [x + r * 0.32, y - r * 0.2 + sin(e.t * 2) * 9]; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) line(g, '#1a1024', 6, a, b, a + s * (26 + k * 5), b - 22 + k * 13 + sin(e.t * 9 + k) * 4, a + s * (40 + k * 4), b + k * 14 - 2); oval(g, '#1a1024', a, b + 6, 17, 21); oval(g, '#1a1024', a, b - 17, 11); oval(g, '#ff3050', a, b + 8, 6, 9); }
};
const mushrooms: Draw = (g, e) => {
  for (let i = 0; i < 9; i++) { const q = i / 8, at0 = i < 4 ? 0 : (i - 3) * 0.17, up = i < 4 ? easeOut(e.grow * 1.6 - i * 0.12) : easeOut(e.strike * 2 - at0 * 1.6), x = i < 4 ? e.x + (i - 1.5) * 74 * e.size : lerp(e.x + e.dir * 80, e.tx + e.dir * 20, (i - 3) / 5), h = (92 + rnd(i, 1) * 110) * e.size * up; if (up <= 0) continue; const w = h * 0.52, lean = sin(e.t * 1.7 + q * 9) * 6; curve(g, '#d8c8a8', w * 0.42, x, 6, x, -h * 0.4, x + lean, -h * 0.75); g.fillStyle = i % 2 ? '#a040d0' : '#e0404a'; g.beginPath(); g.moveTo(x + lean - w, -h * 0.68); g.bezierCurveTo(x + lean - w, -h * 1.3, x + lean + w, -h * 1.3, x + lean + w, -h * 0.68); g.quadraticCurveTo(x + lean, -h * 0.52, x + lean - w, -h * 0.68); g.fill(); for (const [a, b, r] of [[-0.5, -0.85, 0.13], [0.05, -1, 0.17], [0.52, -0.82, 0.12], [-0.1, -0.76, 0.09]]) oval(g, '#ffffff', x + lean + a * w, h * b, r * w, r * w * 0.8); }
  for (let i = 0; i < 70; i++) { const q = frac(rnd(i, 2) + e.t * 0.35), x = lerp(e.x - 120, e.strike ? lerp(e.x + 120, e.tx + 90, e.strike) : e.x + 120, rnd(i, 3)); oval(g, alpha(['#c8ff8a', '#ffe08a', '#e0a0ff'][i % 3], 0.85 * (1 - q)), x + sin(e.t * 2 + i) * 20, -60 - q * 230, 5 + rnd(i, 4) * 5); }
};
const tree: Draw = (g, e) => {
  const fall = ease(unit(e.strike * 1.5 - 0.35)), x = lerp(e.x, e.tx - e.dir * 250 * e.size, ease(e.strike * 1.6)), h = 380 * e.size * easeOut(e.grow);
  at(g, x, 4, e.dir * fall * 1.38, h / 300, h / 300, () => { g.lineCap = 'round'; for (const k of [-1, 0, 1]) line(g, '#4a2c18', 15, k * 10, 0, k * 46, 12); poly(g, '#4a2c18', -21, 6, -14, -170, 14, -170, 21, 6); poly(g, '#8a5a34', -13, 6, -9, -170, 0, -170, -1, 6); for (const [a, b] of [[-62, -212], [60, -205]]) line(g, '#4a2c18', 13, 0, -146, a, b); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = 92 * Math.sqrt(i / 46); oval(g, ['#1a5a2c', '#2f8a3c', '#5cc04a', '#a8e060'][min(3, floor(i / 13))], cos(a) * d * 1.05 - 6 * (i / 46), -238 + sin(a) * d * 0.8 - i * 0.5 + sin(e.t * 2 + i) * 3, 31 - i * 0.25); } for (let i = 0; i < 7; i++) oval(g, '#ff4a50', (rnd(i, 1) - 0.5) * 150, -240 + (rnd(i, 2) - 0.5) * 100, 9); });
  for (let i = 0; i < 26; i++) { const q = frac(rnd(i, 3) + e.t * 0.6); at(g, x + (rnd(i, 4) - 0.3) * 260 * e.dir, -h * 0.85 + q * h * 0.85, e.t * 3 + i, 10, 10, () => poly(g, i % 2 ? '#5cc04a' : '#a8e060', -1, 0, 0, -0.5, 1, 0, 0, 0.5)); }
};
const cactus: Draw = (g, e) => {
  const x = e.x, h = 270 * e.size * easeOut(e.grow), w = h * 0.17; g.lineCap = g.lineJoin = 'round';
  const limb = (z: number, ...p: number[]) => { line(g, '#144a24', z + 9, ...p); line(g, '#2f9a48', z, ...p); line(g, '#7ae070', z * 0.22, ...p.map((v, i) => (i % 2 ? v : v - z * 0.2))); };
  limb(w * 1.5, x, 0, x, -h); limb(w * 0.95, x, -h * 0.36, x - w * 2.2, -h * 0.4, x - w * 2.2, -h * 0.7); limb(w * 0.95, x, -h * 0.5, x + w * 2.2, -h * 0.54, x + w * 2.2, -h * 0.86);
  for (let i = 0; i < 24; i++) { const [a, b] = [x + (i % 3 - 1) * w * 0.5, -h * (0.08 + (i / 24) * 0.9)]; line(g, '#fff8d0', 3, a - 7, b - 5, a, b, a + 7, b - 5); } for (let k = 0; k < 5; k++) oval(g, '#ff5fb0', x + cos(k * 1.26) * 11, -h - w * 0.7 + sin(k * 1.26) * 9, 11); oval(g, '#ffe060', x, -h - w * 0.7, 8);
  for (let i = 0; i < 34; i++) { const p = unit(e.strike * 1.9 - rnd(i, 1) * 0.9), sy = -h * (0.2 + rnd(i, 2) * 0.8); if (p <= 0 || p >= 1) continue; const [a, b] = [lerp(x, e.tx, p), lerp(sy, e.ty + (rnd(i, 3) - 0.5) * 190, p) - sin(p * PI) * 40]; line(g, '#fff8d0', 6, a, b, a - e.dir * 44, b - (e.ty - sy) * 0.07); }
};
const pit: Draw = (g, e) => {
  const quick = /sand/.test(e.name), p = ease(e.strike * 1.4), X = lerp(e.x, e.tx + e.dir * 96, ease(e.strike * 1.8)), w = lerp(110, 235, p) * e.size * e.grow, C = quick ? ['#5a3a18', '#a87434', '#e0b060', '#f8dca0'] : ['#1a0e14', '#3a2430', '#6e4a40', '#a87a5a'];
  for (let k = 0; k < 7; k++) { const q = 1 - k / 7; oval(g, quick ? C[(k + 1) % 4] : mix(C[2], '#000000', k / 6), X, 12, w * q, w * 0.24 * q); if (quick) ring(g, C[3], 4, X, 12, w * q, w * 0.24 * q, e.t * 4 + k, e.t * 4 + k + 2.4); }
  for (let i = 0; i < 26; i++) { const q = 1 - frac(rnd(i, 1) + e.t * 0.8), a = rnd(i, 2) * TAU + (1 - q) * (quick ? 5 : 1); if (quick) oval(g, C[2 + (i % 2)], X + cos(a) * w * q * 1.1, 12 + sin(a) * w * 0.26 * q, 9 * q + 3); else rock(g, X + cos(a) * w * q * 1.15, 12 + sin(a) * w * 0.2 * q - q * 60 * p, 16 * q + 4, e.t * 3 + i); }
  if (p > 0.3) add(g, () => { for (let i = 0; i < 12; i++) { const q = frac(rnd(i, 3) + e.t); line(g, alpha(quick ? '#f8dca0' : '#ffb080', 0.6), 5, X + (rnd(i, 4) - 0.5) * w * 1.5, -240 * (1 - q), X + (rnd(i, 4) - 0.5) * w * 1.3, -240 * (1 - q) + 40); } });
};
const dam: Draw = (g, e) => {
  const s = 210 * e.size * easeOut(e.grow), x = e.x - e.dir * 30, p = ease(unit(e.strike * 1.35 - 0.2)), crack = unit(e.strike * 5);
  if (p > 0) for (let k = 0; k < 4; k++) { const f = lerp(x, e.tx + e.dir * 90, p), h = s * (0.92 - k * 0.17) * (1 - e.hit * 0.4); g.fillStyle = ['#0a2a80', '#0f3fb0', '#1f86ff', '#5fd8ff'][k]; g.beginPath(); g.moveTo(x, 8); g.lineTo(x, -h); for (let i = 0; i <= 12; i++) g.lineTo(lerp(x, f, i / 12), -h * (1 - (i / 12) ** 3 * 0.8) + sin(i + e.t * 9 + k) * 9); g.lineTo(f + e.dir * 40, 8); g.fill(); }
  if (p > 0) for (let i = 0; i < 40; i++) oval(g, alpha('#ffffff', 0.85), lerp(x, e.tx + e.dir * 90, p) + (rnd(i, 1) - 0.6) * 130 * e.dir, -rnd(i, 2) * 90 - 6, 13);
  at(g, x, 0, 0, e.dir * s, s, () => { poly(g, '#5a6070', -0.55, 0, -0.3, -1.05, 0.12, -1.05, 0.3, 0); poly(g, '#a8b0c0', -0.08, 0, 0, -1.05, 0.12, -1.05, 0.3, 0); for (let k = 0; k < 5; k++) line(g, '#454a58', 0.015, -0.5 + k * 0.05, -k * 0.21, 0.28 - k * 0.035, -k * 0.21); g.fillStyle = '#d8dce8'; g.fillRect(-0.38, -1.12, 0.58, 0.1); if (crack) { line(g, '#10141c', 0.05 * crack, 0.02, -0.95, 0.12, -0.7, 0.04, -0.5, 0.18, -0.25); } });
};

/* ---------------- shadows ---------------- */

const darkness: Draw = (g, e) => {
  const p = ease(e.strike), x = lerp(e.x, e.tx, p), y = lerp(e.y, e.ty - 20, p), r = lerp(130, 250, p) * e.size * e.grow, f = g.createRadialGradient(x, y, r * 0.2, x, y, r * 1.5);
  f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(0.6, 'rgba(2,0,10,.94)'); f.addColorStop(1, 'rgba(2,0,10,0)'); g.fillStyle = f; g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * 0.66 * Math.sqrt(rnd(i, 1)), blink = frac(e.t * 0.3 + rnd(i, 2)) < 0.12 ? 0.1 : 1, s = 7 + rnd(i, 3) * 9; for (const k of [-1, 1]) oval(g, i % 3 ? '#ffffff' : '#ff4060', x + cos(a) * d + k * s, y + sin(a) * d, s * 0.62, s * 0.85 * blink, k * 0.3); }
};
const shadowHands: Draw = (g, e) => {
  const x0 = e.hx - e.dir * 74, p = ease(e.strike * 1.3); g.lineCap = 'round';
  oval(g, '#08030f', x0, 6, 90 * e.grow, 15); poly(g, '#08030f', x0, -4, lerp(x0 + e.dir * 160 * e.grow, e.tx + e.dir * 90, p), -4, lerp(x0 + e.dir * 160 * e.grow, e.tx + e.dir * 130, p), 20, x0, 20);
  for (let i = 0; i < 8; i++) { const q = i / 7, x = lerp(x0 + e.dir * 40, lerp(x0 + e.dir * 160, e.tx + e.dir * 130, p), q), up = easeOut(e.grow) * (e.strike ? unit(p * 2.6 - q * 1.4) : 0.55) * (100 + rnd(i, 1) * 140 + q * 60) * e.size, bend = e.dir * 40 + sin(e.t * 2 + i) * 22; if (up < 4) continue; curve(g, '#7a30d0', 27, x, 8, x + bend, -up * 0.5, x + bend * 0.4, -up); curve(g, '#0c0418', 21, x, 8, x + bend, -up * 0.5, x + bend * 0.4, -up); for (let f = 0; f < 5; f++) { const a = -PI / 2 + (f - 2) * 0.42 + e.dir * 0.3; line(g, '#0c0418', 9, x + bend * 0.4, -up, x + bend * 0.4 + cos(a) * 34, -up + sin(a) * 34, x + bend * 0.4 + cos(a + 0.6 * e.dir) * 52, -up + sin(a + 0.6 * e.dir) * 46); } }
};
const nebula: Draw = (g, e) => add(g, () => {
  const p = ease(e.strike), x = lerp(e.x, e.tx, p), y = lerp(e.y, e.ty - 20, p), s = e.size * e.grow * (1 + p * 0.5);
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + e.t * 0.15, d = 130 * Math.sqrt(rnd(i, 1)) * s; glow(g, ['#ff3a90', '#5a4aff', '#20c8d8', '#ffa040'][i % 4], x + cos(a) * d * 1.4, y + sin(a) * d * 0.8, 84 * s, 0.42); }
  for (let i = 0; i < 46; i++) { const a = i * 2.4, d = 180 * Math.sqrt(rnd(i, 2)) * s; oval(g, alpha('#ffffff', 0.5 + 0.5 * sin(e.t * 5 + i)), x + cos(a) * d * 1.3, y + sin(a) * d * 0.8, i % 7 ? 2.6 : 5); }
});
const poison: Draw = (g, e) => {
  const [x, y] = body(e, 1), s = 82 * e.size * e.grow;
  for (let i = 0; i < 60; i++) { const q = frac(rnd(i, 1) + e.t * 0.5), a = i * 2.4, p = e.strike; oval(g, alpha(['#2a6a20', '#5ac040', '#a040d0'][i % 3], 0.5 * (1 - q)), x + cos(a) * s * (0.7 + q) - e.dir * p * q * 170, y + sin(a) * s * 0.7 - q * 60, s * (0.26 + q * 0.3)); }
  at(g, x, y, sin(e.t * 2) * 0.1 + e.strike * 4 * e.dir, s, s, () => { g.fillStyle = '#143a18'; g.fillRect(-0.3, -1.15, 0.6, 0.5); oval(g, '#143a18', 0, 0.15, 0.94); oval(g, '#46cc50', 0, 0.15, 0.84); oval(g, '#b8f04f', -0.2, -0.05, 0.5); g.fillStyle = '#a86a38'; g.fillRect(-0.24, -1.38, 0.48, 0.3); oval(g, '#fbffe8', 0, 0.1, 0.42, 0.36); g.fillStyle = '#fbffe8'; g.fillRect(-0.24, 0.3, 0.48, 0.28); for (const k of [-0.17, 0.17]) oval(g, '#143a18', k, 0.12, 0.12); for (let k = 0; k < 3; k++) line(g, '#143a18', 0.04, -0.12 + k * 0.12, 0.4, -0.12 + k * 0.12, 0.58); });
};
const unseen: Draw = (g, e) => {
  const [x, y] = [lerp(e.hx, e.tx, ease(e.strike)), 0];
  for (let i = 0; i < 26; i++) { const q = frac(i / 26 + e.t * 0.35), h = -q * 260 * e.grow, w = (24 + 26 * sin(q * PI)) * e.grow; ring(g, alpha(i % 2 ? '#c8f0ff' : '#ffffff', 0.55 * sin(q * PI)), 3, x + sin(e.t * 5 + q * 12) * 9, y + h, w, 8); }
  add(g, () => { for (let i = 0; i < 16; i++) { const a = rnd(i, floor(e.t * 5)); glow(g, '#dff8ff', x + (a - 0.5) * 110, -rnd(i, floor(e.t * 5) + 1) * 250, 20, 0.9); } if (e.strike > 0.8) for (let k = 0; k < 3; k++) line(g, alpha('#ffffff', 1 - e.hit), 11, e.tx - 90, e.ty - 60 + k * 50, e.tx + 90, e.ty - 100 + k * 50); });
  for (let k = 0; k < 6 * e.strike; k++) oval(g, alpha('#dff8ff', 0.6), lerp(e.hx, x, k / 6), 3, 13, 4);
};

/** A turning strand of life and rising plus signs: wounds closing. */
const healing: Draw = (g, e) => {
  const [x, y] = body(e), s = e.size * e.grow, c = ['#1f9a4a', '#46e07a', '#b8ffcf'];
  add(g, () => { glow(g, c[1], x, y, 190 * s, 0.7); for (let k = 0; k < 2; k++) { const p = frac(e.t * 0.6 + k / 2); ring(g, alpha(c[1], (1 - p) * 0.8), 6, x, y, 60 + p * 110 * s, 60 + p * 110 * s); } });
  const at0 = (i: number) => [y + (i / 13 - 0.5) * 230 * s, sin(e.t * 3 + i * 0.52), cos(e.t * 3 + i * 0.52)];
  for (let i = 0; i <= 13; i++) { const [v, a] = at0(i); line(g, alpha('#ffffff', 0.75), 5, x - a * 44 * s, v, x + a * 44 * s, v); }
  for (const m of [-1, 1]) for (let i = 0; i <= 13; i++) { const [v, a, z] = at0(i); oval(g, z * m > 0 ? c[1] : c[0], x + a * 44 * s * m, v, (z * m > 0 ? 13 : 10) * s); oval(g, c[2], x + a * 44 * s * m - 3, v - 3, 4 * s); }
  for (let i = 0; i < 9; i++) { const p = frac(e.t * 0.45 + rnd(i, 1)), u = x + (rnd(i, 2) - 0.5) * 230 * s, v = y + (0.6 - p * 1.3) * 200 * s, r = (9 + rnd(i, 3) * 10) * s * sin(p * PI); line(g, c[2], r * 0.7, u - r, v, u + r, v); line(g, c[2], r * 0.7, u, v - r, u, v + r); }
  if (e.hit) add(g, () => { for (let i = 0; i < 24; i++) { const a = rnd(i, 4) * TAU, d = easeOut(e.hit) * 240 * rnd(i, 5); oval(g, alpha(c[1], 1 - e.hit), e.tx + cos(a) * d, e.ty + sin(a) * d, 12); } });
};

export const BODIES: [RegExp, Draw][] = [
  [/Regeneration/, healing], [/Robot/, walker(GIANTS.robot)], [/Giant Mecha/, walker(GIANTS.mecha, STATURE.mecha)], [/Golem/, walker(GIANTS.golem, STATURE.golem)], [/Titans/, walker(GIANTS.titan, STATURE.titan)], [/Minotaur/, walker(GIANTS.minotaur, 320)], [/^Demon/, walker(GIANTS.demon, 350)],
  [/Godzilla/, kaiju], [/Elephant/, elephant], [/Vampire/, vampire], [/Ghost/, ghost], [/zombie/i, zombies], [/^Ant$/, ants], [/^Bee$/, bees],
  [/^Arrow|Longbow/, arrows], [/^Bullet/, bullets], [/Chainsaw/, chainsaw], [/Excalibur/, blade('holy')], [/Katana/, blade('katana')], [/^Spear/, blade('spear')], [/^Knife/, blade('knife')], [/Guillotine/, guillotine], [/^Death$/, reaper], [/Railgun/, rail], [/Cannon/, cannon], [/^Tank/, tank],
  [/Lighthouse/, lighthouse], [/Aurora/, aurora], [/Prism|^Lens/, prism], [/Hologram/, hologram], [/^(Shield|Armour|Steel|Titanium|Umbrella|Turtle)$/, thrownShield],
  [/Mountain|Pyramid/, mountain], [/Labyrinth/, maze], [/Spider web/, webNet], [/Fungus|Cordyceps/, mushrooms], [/^Tree/, tree], [/Cactus/, cactus], [/Sinkhole|Quicksand/, pit], [/^Dam$/, dam],
  [/Darkness/, darkness], [/^Shadow$/, shadowHands], [/Nebula/, nebula], [/Poison/, poison], [/Invisibility/, unseen],
];
