import { alpha, at, atan2, type Ctx, cos, curve, lerp, line, max, mix, oval, PI, ring, sin } from './draw.ts';

/* A kit for bodies that are not human: soft and hard shapes, joints, hands, feet and eyes. Feet at 0,0, facing right. */

export type Kit = { g: Ctx; t: number; cast: number; guard: number; hurt: number; win: number; closed: boolean };
type P = [number, number];
type Hand = 'fist' | 'claw' | 'pincer' | 'block' | 'none';
type Foot = 'boot' | 'claw' | 'point' | 'block' | 'ball' | 'none';
export type Body = {
  /** Half width and height of shoulders, waist and hips; then the height of the head. */
  sh: P; wa: P; hi: P; hy: number;
  /** Width of the upper and lower part, and the length. */
  arm: [number, number, number];
  /** Width of the upper and lower part, and how far the feet stand apart. */
  leg?: [number, number, number];
  /** Colour of the body, of the arms (upper, lower, hand) and of the legs (upper, lower, foot). */
  c: string; armC: [string, string, string]; legC?: [string, string, string];
  hand?: Hand; foot?: Foot; hard?: boolean;
  /** Knees pushed forward, like a bird or a dog. */
  bend?: number;
  /** A second pair of arms this much lower. */
  second?: number;
  back?: () => void; chest?: () => void; head: () => void; front?: () => void;
  /** Drawn on every forearm: elbow, hand, and -1 for the far side. */
  deco?: (ex: number, ey: number, hx: number, hy: number, side: number) => void;
};

export const BLACK = '#232836', WHITE = '#eef2ee', GREEN = '#3fb82e';
export const dark = (c: string, p = 0.42) => mix(c, '#0a0618', p);
export const pale = (c: string, p = 0.35) => mix(c, '#ffffff', p);

function trace(g: Ctx, p: number[], hard: boolean) {
  const n = p.length;
  g.beginPath();
  if (hard) for (let i = 0; i < n; i += 2) g.lineTo(p[i], p[i + 1]);
  else {
    g.moveTo((p[n - 2] + p[0]) / 2, (p[n - 1] + p[1]) / 2);
    for (let i = 0; i < n; i += 2) { const k = (i + 2) % n; g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[k]) / 2, (p[i + 1] + p[k + 1]) / 2); }
  }
  g.closePath();
}
/** A flat shape with round corners. */
export const soft = (g: Ctx, c: string, ...p: number[]) => { trace(g, p, false); g.fillStyle = c; g.fill(); };
/** A shape lit from the right, with a fine bright edge so that black bodies stand out from the night. */
export function form(g: Ctx, c: string, p: number[], hard = false, inside?: () => void) {
  g.save();
  trace(g, p, hard); g.fillStyle = dark(c); g.fill(); g.clip();
  g.save(); g.translate(7, -3); trace(g, p, hard); g.fillStyle = c; g.fill(); g.restore();
  inside?.();
  g.restore();
  trace(g, p, hard); g.strokeStyle = alpha(pale(c, 0.5), 0.55); g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
}
export function seg(g: Ctx, c: string, w: number, x0: number, y0: number, x1: number, y1: number, hard = false) {
  g.lineCap = hard ? 'butt' : 'round';
  line(g, alpha(pale(c, 0.5), 0.4), w + 2.4, x0, y0, x1, y1);
  line(g, dark(c), w, x0, y0, x1, y1);
  line(g, c, w * 0.64, x0 + w * 0.12, y0 - w * 0.07, x1 + w * 0.12, y1 - w * 0.07);
  g.lineCap = 'round';
}
/** A spike from a base of width w to its tip. */
export function spike(g: Ctx, c: string, w: number, x: number, y: number, tx: number, ty: number) {
  const a = atan2(ty - y, tx - x) + PI / 2, [dx, dy] = [cos(a) * w * 0.5, sin(a) * w * 0.5];
  form(g, c, [x - dx, y - dy, tx, ty, x + dx, y + dy], true);
}
/** The hourglass everybody knows these aliens by. */
export function badge(g: Ctx, x: number, y: number, r = 9, c = '#8cff3c') {
  oval(g, '#aab4b8', x, y, r + 2.4); oval(g, '#0a0d12', x, y, r + 0.6);
  g.save(); g.beginPath(); g.ellipse(x, y, r, r, 0, 0, PI * 2); g.clip();
  g.fillStyle = c; g.beginPath();
  g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x + r * 0.24, y); g.lineTo(x + r, y + r); g.lineTo(x - r, y + r); g.lineTo(x - r * 0.24, y); g.fill();
  g.restore();
}
/** Eyes at [x, y, half width, half height, tilt]; they close when hurt and glare when casting. */
export function eyes(k: Kit, c: string, list: number[][], pupil = '', rim = '#0a0d12') {
  const { g } = k;
  for (const [x, y, w, h, tilt = 0] of list) {
    if (k.closed) { curve(g, rim, 3.4, x - w, y - 1, x, y + 3, x + w, y - 1); continue; }
    const a = tilt + (tilt < 0 ? -0.12 : tilt ? 0.12 : 0) * k.cast;
    if (rim) oval(g, rim, x, y, w + 2.6, h + 2.6, a);
    oval(g, c, x, y, w, h, a);
    if (pupil) oval(g, pupil, x + w * 0.2, y, w * 0.34, h * 0.62, a); else oval(g, pale(c, 0.65), x + w * 0.2, y - h * 0.25, w * 0.4, h * 0.32, a);
  }
}
/** A mouth along a curve, with teeth when `teeth` has a colour. */
export function mouth(k: Kit, x0: number, y0: number, x1: number, y1: number, open: number, teeth = '', inside = '#3a0c18', n = 5) {
  const { g } = k, o = open * (0.6 + 0.4 * max(k.cast, k.hurt)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  g.fillStyle = inside; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my - o * 0.3, x1, y1); g.quadraticCurveTo(mx, my + o * 2, x0, y0); g.fill();
  if (!teeth) return;
  g.fillStyle = teeth;
  for (let i = 0; i < n; i++) {
    const [a, b, m] = [i / n, (i + 1) / n, (i + 0.5) / n], arch = (p: number) => sin(p * PI);
    g.beginPath(); g.moveTo(lerp(x0, x1, a), lerp(y0, y1, a) - arch(a) * o * 0.15); g.lineTo(lerp(x0, x1, b), lerp(y0, y1, b) - arch(b) * o * 0.15); g.lineTo(lerp(x0, x1, m), lerp(y0, y1, m) + arch(m) * o * 0.42); g.fill();
    g.beginPath(); g.moveTo(lerp(x0, x1, a), lerp(y0, y1, a) + arch(a) * o); g.lineTo(lerp(x0, x1, b), lerp(y0, y1, b) + arch(b) * o); g.lineTo(lerp(x0, x1, m), lerp(y0, y1, m) + arch(m) * o * 0.5); g.fill();
  }
}
/** A tail or tentacle through three points, thinner toward its end. */
export function tail(g: Ctx, c: string, w: number, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, end = 0.15, stripe = '') {
  for (const pass of [0, 1]) for (let i = 0; i <= 22; i++) {
    const p = i / 22, q = 1 - p, x = q * q * x0 + 2 * q * p * cx + p * p * x1, y = q * q * y0 + 2 * q * p * cy + p * p * y1, r = lerp(w, w * end, p) * 0.5;
    if (!pass) oval(g, dark(c), x, y, r + 1.2); else oval(g, stripe && i % 5 > 2 ? stripe : c, x + r * 0.2, y - r * 0.2, r * 0.78);
  }
}
/** A thin wing or fin: see-through between its ribs. */
export function wing(g: Ctx, c: string, see: number, ribs: string, ...p: number[]) {
  trace(g, p, true); g.fillStyle = alpha(c, see); g.fill(); g.strokeStyle = ribs; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
  for (let i = 4; i < p.length - 2; i += 4) line(g, alpha(ribs, 0.6), 1.8, p[0], p[1], p[i], p[i + 1]);
}

function hand(g: Ctx, kind: Hand, c: string, w: number, x: number, y: number, a: number) {
  if (kind === 'none') return;
  if (kind === 'block') return at(g, x, y, a, 1, 1, () => form(g, c, [-w * 0.55, -w * 0.62, w * 0.65, -w * 0.62, w * 0.65, w * 0.62, -w * 0.55, w * 0.62], true));
  if (kind === 'pincer') return at(g, x, y, a, w / 16, w / 16, () => { form(g, c, [-8, -4, 2, -20, 34, -14, 40, -2, 18, -8, 6, 0, -8, 4]); form(g, c, [-8, -4, 6, 0, 18, 8, 38, 4, 32, 16, 2, 18, -8, 4]); });
  if (kind === 'claw') for (const d of [-0.55, 0, 0.55]) spike(g, c, w * 0.42, x + cos(a + d) * w * 0.2, y + sin(a + d) * w * 0.2, x + cos(a + d) * w * 1.35, y + sin(a + d) * w * 1.35);
  oval(g, dark(c), x, y, w * 0.62); oval(g, c, x + w * 0.1, y - w * 0.08, w * 0.48);
  if (kind === 'fist') for (const d of [-0.3, 0.25]) line(g, dark(c, 0.5), 1.8, x + cos(a + d) * w * 0.2, y + sin(a + d) * w * 0.2, x + cos(a + d) * w * 0.58, y + sin(a + d) * w * 0.58);
}
function foot(g: Ctx, kind: Foot, c: string, w: number, x: number) {
  if (kind === 'ball') { oval(g, '#8a94a8', x + 2, -w * 0.62, w * 0.62 + 1.5); oval(g, c, x + 2, -w * 0.62, w * 0.6); oval(g, pale(c, 0.5), x + 5, -w * 0.8, w * 0.16); }
  else if (kind === 'claw') { for (const d of [1.5, 1.05, 0.5]) spike(g, c, w * 0.42, x + w * 0.1, -w * 0.3, x + w * d, -1); oval(g, c, x, -w * 0.34, w * 0.52, w * 0.34); }
  else if (kind === 'point') form(g, c, [x - w * 0.5, -w * 0.9, x + w * 0.4, -w * 0.9, x + w * 1.2, 0, x - w * 0.5, 0], true);
  else if (kind === 'block') form(g, c, [x - w * 0.62, -w * 0.8, x + w * 0.7, -w * 0.8, x + w * 0.9, 0, x - w * 0.62, 0], true);
  else if (kind === 'boot') form(g, c, [x - w * 0.75, -w * 0.95, x + w * 0.6, -w * 1.05, x + w * 1.35, -w * 0.1, x + w * 0.7, 2, x - w * 0.75, 2]);
}

/** Anything with a trunk, arms and a head. The poses are the same as those of the human fighters. */
export function body(k: Kit, b: Body) {
  const { g, t, cast, guard, hurt, win } = k, breath = sin(t * 2.2) * 1.6, reach = max(cast, guard), hard = !!b.hard;
  const [uw, lw, len] = b.arm, [sw, sy] = b.sh;
  const arm = (side: number, dy: number) => {
    const x0 = side * (sw - uw * 0.35), y0 = sy + uw * 0.45 + dy + breath * 0.5, out = side * (sw + 8 - dy * 0.25), far = max(78, sw + 40) - dy * 0.2;
    const hang: P = [out, y0 + len], push: P = side > 0 ? [far, y0 - 6 + dy * 0.2] : dy ? [far - 14, y0 + 16] : [lerp(out, sw, 0.2), y0 + len * 0.8], ward: P = [side > 0 ? far : sw + 6, y0 + 10 - dy * 0.3], up: P = [side * (sw + 16), y0 - len * 0.95 + dy];
    const mixed = (i: 0 | 1) => lerp(lerp(lerp(hang[i], push[i], cast), ward[i], guard), up[i], win);
    const [hx, hy] = [mixed(0), mixed(1)];
    const ex = (x0 + hx) / 2 + side * 9 * (1 - reach), ey = (y0 + hy) / 2 + 12 * reach;
    seg(g, b.armC[0], uw, x0, y0, ex, ey, hard); seg(g, b.armC[1], lw, ex, ey, hx, hy, hard);
    if (hard) oval(g, dark(b.armC[1], 0.5), ex, ey, uw * 0.42);
    b.deco?.(ex, ey, hx, hy, side);
    hand(g, b.hand ?? 'fist', b.armC[2], lw * 0.95, hx, hy, atan2(hy - ey, hx - ex));
  };
  b.back?.();
  arm(-1, 0); if (b.second) arm(-1, b.second);
  if (b.leg && b.legC) {
    const [tw, cw, apart] = b.leg, [hw, hy] = b.hi, bend = b.bend ?? 0;
    for (const s of [-1, 1]) {
      const x = s * hw * 0.52, fx = s * (apart + cast * 10), kx = lerp(x, fx, 0.55) + bend, ky = hy * 0.52, ax = fx - bend * 0.55, ay = -cw * 0.6 - bend * 0.5;
      seg(g, b.legC[0], tw, x, hy, kx, ky, hard); seg(g, b.legC[1], cw, kx, ky, ax, ay, hard);
      if (bend) seg(g, b.legC[1], cw * 0.8, ax, ay, fx, -cw * 0.4, hard);
      foot(g, b.foot ?? 'boot', b.legC[2], cw, fx);
    }
  }
  g.save(); g.translate(0, breath * 0.5);
  const [[ww, wy], [hw, hy]] = [b.wa, b.hi], r = hard ? 0 : 7;
  form(g, b.c, [-sw * 0.6, sy - r, sw * 0.6, sy - r, sw + r * 0.6, sy + 6, ww + r * 0.4, wy, hw + r * 0.5, hy, hw * 0.6, hy + 14, -hw * 0.6, hy + 14, -hw - r * 0.5, hy, -ww - r * 0.4, wy, -sw - r * 0.6, sy + 6], hard, b.chest);
  g.restore();
  g.save(); g.translate(3 - hurt * 5, b.hy + breath + hurt * 3); b.head(); g.restore();
  if (b.second) arm(1, b.second);
  arm(1, 0);
  b.front?.();
}
/** Light that pulses inside or around a body. */
export function shine(g: Ctx, draw: () => void) { g.save(); g.globalCompositeOperation = 'lighter'; draw(); g.restore(); }
export const bolt = (g: Ctx, c: string, w: number, x: number, y: number) => { oval(g, dark(c, 0.5), x, y, w); oval(g, c, x + 0.6, y - 0.6, w * 0.75); line(g, dark(c, 0.55), 1.6, x - w * 0.5, y, x + w * 0.5, y); };
export const hoop = (g: Ctx, c: string, w: number, x: number, y: number, rx: number, ry = rx) => ring(g, c, w, x, y, rx, ry);
