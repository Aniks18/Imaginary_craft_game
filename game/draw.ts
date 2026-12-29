import type { Element } from '../lib/types.ts';

export type Ctx = CanvasRenderingContext2D;
/** Four shades of one idea: deep, main, light, spark. */
export type Palette = readonly [string, string, string, string];

export const PALETTE: Record<Element, Palette> = {
  void: ['#3d12a0', '#a02bf0', '#ff5ac8', '#ffe9b0'],
  star: ['#a01f90', '#ff7a2b', '#ffd84d', '#ffffff'],
  fire: ['#a81414', '#ff4a1c', '#ffb02e', '#fff2b0'],
  water: ['#0f3fb0', '#1f86ff', '#5fd8ff', '#ffffff'],
  ice: ['#2768b8', '#6fc8ff', '#c8f4ff', '#ffffff'],
  earth: ['#6e3d16', '#c47a34', '#f0bc70', '#fff0c8'],
  wind: ['#1f7f78', '#4fd8b8', '#c0ffe8', '#ffffff'],
  bolt: ['#4a2bd0', '#8f7dff', '#ffe84d', '#ffffff'],
  metal: ['#46597a', '#94aed0', '#dbe8f8', '#ffffff'],
  life: ['#1a7a34', '#46cc50', '#b8f04f', '#fbffd0'],
  beast: ['#9a143c', '#ff3b4f', '#ffa03a', '#fff0b0'],
  sound: ['#b02488', '#ff5fb0', '#ffc0e8', '#ffffff'],
  light: ['#c09422', '#ffd84d', '#fff4b0', '#ffffff'],
  mind: ['#5a26b8', '#b868ff', '#ff9ff0', '#ffffff'],
  time: ['#8a641f', '#e8b840', '#ffe8a0', '#ffffff'],
};

/** Lettering for spells made of words; the page fills in the loaded font. */
export const TYPE = { display: 'sans-serif' };
export const TAU = Math.PI * 2;
export const { sin, cos, abs, floor, min, max, PI, hypot, atan2 } = Math;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const unit = (v: number) => max(0, min(1, v));
export const ease = (p: number) => ((p = unit(p)), p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));
export const easeOut = (p: number) => 1 - (1 - unit(p)) ** 3;
export const pop = (p: number) => ((p = unit(p)), p < 0.7 ? 1.16 * ease(p / 0.7) : lerp(1.16, 1, ease((p - 0.7) / 0.3)));
/** Repeatable "random" number from 0 to 1. */
export const rnd = (i: number, k = 0) => {
  const n = sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453;
  return n - floor(n);
};
export const frac = (v: number) => v - floor(v);

const channels = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, p: number) => {
  const [x, y] = [channels(a), channels(b)];
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], p)).toString(16).padStart(2, '0')).join('');
};
export const alpha = (h: string, a: number) => {
  const [r, g, b] = channels(h);
  return `rgba(${r},${g},${b},${a})`;
};

export function poly(g: Ctx, fill: string, ...p: number[]) {
  g.fillStyle = fill;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath();
  g.fill();
}
export function oval(g: Ctx, fill: string, x: number, y: number, rx: number, ry = rx, turn = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, max(0.01, rx), max(0.01, ry), turn, 0, TAU);
  g.fill();
}
export function ring(g: Ctx, stroke: string, width: number, x: number, y: number, rx: number, ry = rx, from = 0, to = TAU, turn = 0) {
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.beginPath();
  g.ellipse(x, y, max(0.01, rx), max(0.01, ry), turn, from, to);
  g.stroke();
}
export function line(g: Ctx, stroke: string, width: number, ...p: number[]) {
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
export function curve(g: Ctx, stroke: string, width: number, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) {
  g.strokeStyle = stroke;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
}
export function glow(g: Ctx, color: string, x: number, y: number, r: number, a = 1) {
  if (r <= 0 || a <= 0) return;
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, alpha(color, a));
  f.addColorStop(0.4, alpha(color, a * 0.45));
  f.addColorStop(1, alpha(color, 0));
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
/** Draws with its own origin, turn and scale, then puts everything back. */
export function at(g: Ctx, x: number, y: number, turn: number, sx: number, sy: number, draw: () => void) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(sx, sy);
  draw();
  g.restore();
}
/** Lightning between two points, new shape each `seed`. */
export function zap(g: Ctx, color: string, width: number, x0: number, y0: number, x1: number, y1: number, seed: number, wild = 0.16, forks = 2) {
  const steps = 9;
  const len = hypot(x1 - x0, y1 - y0);
  const pts = [x0, y0];
  for (let i = 1; i < steps; i++) {
    const p = i / steps;
    pts.push(lerp(x0, x1, p) + (rnd(i, seed) - 0.5) * len * wild, lerp(y0, y1, p) + (rnd(i, seed + 9) - 0.5) * len * wild);
  }
  pts.push(x1, y1);
  line(g, color, width, ...pts);
  for (let k = 0; k < forks; k++) {
    const i = 2 * (2 + floor(rnd(k, seed + 3) * (steps - 3)));
    zap(g, color, width * 0.5, pts[i], pts[i + 1], pts[i] + (rnd(k, seed + 4) - 0.5) * len * 0.5, pts[i + 1] + rnd(k, seed + 5) * len * 0.35, seed + k + 11, wild, 0);
  }
}
