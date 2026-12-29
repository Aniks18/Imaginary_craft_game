import { alpha, at, type Ctx, cos, floor, frac, glow, lerp, line, max, mix, oval, poly, rnd, sin, TAU } from './draw.ts';

/** Painted once, then only slid around. Each layer covers x -1400..1400 and y -760..260. */
const [LEFT, TOP, WIDE, TALL, SCALE] = [-1400, -760, 2800, 1020, 0.5];
type World = { sky: string[]; ground: [string, string]; far: (g: Ctx) => void; near: (g: Ctx) => void; sky2?: (g: Ctx, t: number, w: number, h: number) => void; air: (g: Ctx, t: number) => void };

function ridge(g: Ctx, base: number, height: number, seed: number, top: string, foot: string, cap?: string) {
  const y = (x: number) => base - height * (0.45 + 0.35 * Math.abs(sin(x * 0.0031 + seed)) + 0.14 * sin(x * 0.011 + seed * 3) + 0.06 * sin(x * 0.037 + seed));
  const f = g.createLinearGradient(0, base - height, 0, base);
  f.addColorStop(0, top);
  f.addColorStop(1, foot);
  g.fillStyle = f;
  g.beginPath();
  g.moveTo(LEFT, 260);
  for (let x = LEFT; x <= LEFT + WIDE; x += 14) g.lineTo(x, y(x));
  g.lineTo(LEFT + WIDE, 260);
  g.fill();
  for (let x = LEFT; x < LEFT + WIDE; x += 34) {
    const h = y(x);
    if (cap && h < base - height * 0.62) poly(g, cap, x - 20, h + 16, x, h - 1, x + 20, h + 12, x + 8, h + 30, x - 2, h + 18, x - 10, h + 32);
    line(g, alpha('#000000', 0.28), 5, x, h + 8, x + 22 * rnd(x, 1), h + 46, x + 14, h + 100);
  }
}
const spread = (from: number, to: number, gap: number, seed: number, draw: (x: number, i: number) => void) => {
  for (let x = from, i = 0; x < to; x += gap * (0.7 + rnd(i, seed) * 0.6), i++) draw(x, i);
};
function blossom(g: Ctx, x: number, s: number, seed: number) {
  at(g, x, 0, 0, s, s, () => {
    g.lineCap = 'round';
    line(g, '#5a2c30', 20, 0, 6, -4, -70, 14, -130);
    line(g, '#8a4a40', 7, 5, 0, 1, -70, 18, -126);
    line(g, '#5a2c30', 9, -2, -80, -46, -140);
    line(g, '#5a2c30', 9, 4, -96, 56, -150);
    for (let i = 0; i < 46; i++) {
      const a = rnd(i, seed) * TAU, r = Math.sqrt(rnd(i, seed + 1));
      const [px, py] = [cos(a) * r * 92, -176 + sin(a) * r * 56];
      oval(g, ['#a83a78', '#e8609c', '#ff94c0', '#ffd0e4'][Math.min(3, floor((1 - (py + 232) / 112) * 3 + rnd(i, 3) * 1.3))], px, py, 15 + rnd(i, 4) * 13);
    }
  });
}
function pine(g: Ctx, x: number, s: number) {
  at(g, x, 0, 0, s, s, () => {
    line(g, '#4a2f28', 11, 0, 4, 0, -40);
    for (let i = 0; i < 5; i++) {
      const [y, w] = [-26 - i * 34, 62 - i * 11];
      poly(g, '#0f5a50', -w, y, 0, y - 62, w, y, w * 0.4, y - 7, 0, y + 5, -w * 0.4, y - 7);
      poly(g, '#1f9a80', 0, y - 62, w, y, w * 0.4, y - 7, 6, y - 2);
      poly(g, '#e8fbff', -w * 0.5, y - 26, 0, y - 62, w * 0.5, y - 26, w * 0.2, y - 32, 0, y - 24, -w * 0.25, y - 34);
    }
  });
}
function pagoda(g: Ctx, x: number, s: number) {
  at(g, x, 0, 0, s, s, () => {
    for (let i = 0; i < 4; i++) {
      const [y, w] = [-i * 62, 74 - i * 12];
      g.fillStyle = '#7a2238';
      g.fillRect(-w * 0.7, y - 46, w * 1.4, 48);
      for (let k = -2; k <= 2; k++) { g.fillStyle = k % 2 ? '#ffd070' : '#a83848'; g.fillRect(k * w * 0.26 - 5, y - 38, 11, 28); }
      poly(g, '#2f2458', -w * 1.25, y - 40, -w * 0.72, y - 64, w * 0.72, y - 64, w * 1.25, y - 40, w * 0.9, y - 45, -w * 0.9, y - 45);
      line(g, '#ff9a80', 3, -w * 1.22, y - 42, -w * 0.72, y - 64, w * 0.72, y - 64, w * 1.22, y - 42);
    }
    line(g, '#ffd070', 5, 0, -250, 0, -300);
  });
}
function torii(g: Ctx, x: number, s: number) {
  at(g, x, 0, 0, s, s, () => {
    for (const k of [-1, 1]) { line(g, '#a8262f', 16, 62 * k, 4, 54 * k, -170); line(g, '#ff6a50', 5, 62 * k + 4, 4, 54 * k + 4, -170); }
    line(g, '#d83a38', 12, -68, -132, 68, -132);
    poly(g, '#ff5040', -100, -186, -92, -166, 92, -166, 100, -186, 50, -180, -50, -180);
    line(g, '#2f1430', 7, -104, -190, -50, -184, 50, -184, 104, -190);
  });
}
function mesa(g: Ctx, x: number, w: number, h: number) {
  poly(g, '#a8482c', x - w, 10, x - w * 0.74, -h * 0.55, x - w * 0.6, -h, x + w * 0.6, -h, x + w * 0.72, -h * 0.5, x + w, 10);
  poly(g, '#e87a44', x + w * 0.1, -h, x + w * 0.6, -h, x + w * 0.72, -h * 0.5, x + w, 10, x + w * 0.24, 10);
  for (let i = 1; i < 7; i++) line(g, i % 2 ? '#6e2a24' : '#ffb070', 5, x - w * (0.6 + i * 0.055), -h + (h * i) / 7, x, -h + (h * i) / 7 + 6, x + w * (0.6 + i * 0.05), -h + (h * i) / 7);
}
function tower(g: Ctx, x: number, w: number, h: number, i: number) {
  const neon = ['#ff3f8f', '#2fe0ff', '#ffd23f', '#9a5fff'][i % 4];
  g.fillStyle = i % 2 ? '#1c1c4a' : '#2a1a52';
  g.fillRect(x, -h, w, h + 10);
  g.fillStyle = alpha('#000000', 0.35);
  g.fillRect(x, -h, w * 0.3, h + 10);
  for (let r = 0; r < h / 20 - 1; r++) for (let c = 0; c < w / 15 - 1; c++) if (rnd(r * 31 + c, i) > 0.42) {
    g.fillStyle = rnd(r + c * 7, i) > 0.8 ? neon : rnd(r, c + i) > 0.5 ? '#ffe090' : '#7090d8';
    g.fillRect(x + 7 + c * 15, -h + 10 + r * 20, 8, 11);
  }
  line(g, neon, 4, x, -h, x + w, -h);
  if (i % 3 === 0) { line(g, '#8a8ab8', 3, x + w / 2, -h, x + w / 2, -h - 54); oval(g, '#ff4040', x + w / 2, -h - 56, 5); }
  if (i % 4 === 1) { g.fillStyle = neon; g.fillRect(x + w - 6, -h * 0.8, 20, 86); g.fillStyle = '#160b30'; for (let k = 0; k < 4; k++) g.fillRect(x + w - 2, -h * 0.8 + 8 + k * 20, 12, 10); }
}

const WORLDS: World[] = [
  {
    sky: ['#1c1258', '#5a2388', '#c23a86', '#ff7a66', '#ffc070'], ground: ['#2fa860', '#0c3a34'],
    far: (g) => {
      oval(g, '#fff0a8', 330, -250, 128);
      for (let i = 0; i < 6; i++) { g.fillStyle = alpha('#ff6a70', 0.75); g.fillRect(200, -232 + i * 20, 260, 3 + i * 1.7); }
      poly(g, '#4a2f8a', -760, 0, -330, -440, -250, -452, 250, 0);
      poly(g, '#6a48a8', -290, -450, -250, -452, 250, 0, -160, 0);
      poly(g, '#ffe8f4', -398, -370, -330, -440, -250, -452, -172, -380, -206, -388, -236, -356, -276, -390, -318, -352, -350, -384);
      ridge(g, 10, 210, 1.2, '#8a3a94', '#4a2870');
    },
    near: (g) => { ridge(g, 10, 110, 4.4, '#2f8a80', '#175048'); pagoda(g, -640, 1); torii(g, 40, 0.86); spread(-1300, 1300, 330, 5, (x, i) => blossom(g, x + (Math.abs(x) < 130 ? 220 : 0), 0.9 + rnd(i, 8) * 0.45, i)); },
    air: (g, t) => { for (let i = 0; i < 46; i++) { const p = frac(rnd(i, 1) + t * 0.05 * (1 + rnd(i, 2))); oval(g, i % 2 ? '#ffc4dc' : '#ff80b4', lerp(-900, 900, frac(rnd(i, 3) + t * 0.03)) + sin(t + i) * 24, -620 + p * 640, 6, 3, t * 2 + i); } },
  },
  {
    sky: ['#050b2e', '#0a2058', '#114a78', '#1f8a8a', '#7fe0b8'], ground: ['#e4f6ff', '#4a86bc'],
    far: (g) => { oval(g, '#f4fbff', -300, -470, 58); oval(g, '#cfe0f4', -314, -482, 14); oval(g, '#cfe0f4', -282, -452, 10); ridge(g, 10, 380, 2.1, '#5a86c8', '#1c3f80', '#f4fcff'); ridge(g, 10, 230, 5.7, '#3a68ac', '#16305e', '#d4ecff'); },
    near: (g) => {
      ridge(g, 14, 80, 0.6, '#cfeaff', '#7fb4dc');
      spread(-1360, 1360, 150, 9, (x, i) => pine(g, x, 0.8 + rnd(i, 4) * 0.75));
      at(g, 60, 0, 0, 1, 1, () => { g.fillStyle = '#5a3426'; g.fillRect(-74, -74, 148, 78); for (let i = 0; i < 5; i++) line(g, '#8a5638', 4, -74, -66 + i * 15, 74, -66 + i * 15); poly(g, '#f4fcff', -98, -70, -50, -128, 50, -128, 98, -70); poly(g, '#a8cce8', -98, -70, -50, -128, -38, -128, -80, -70); g.fillStyle = '#ffd860'; g.fillRect(-52, -52, 28, 26); g.fillRect(24, -52, 28, 26); g.fillStyle = '#7a4a30'; g.fillRect(-13, -50, 26, 54); });
    },
    sky2: (g, t, w, h) => {
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) for (let x = 0; x < w; x += 5) {
        const y = h * (0.12 + k * 0.08) + sin(x * 0.011 + t * 0.5 + k * 2) * h * 0.07 + sin(x * 0.03 - t * 0.7) * h * 0.02;
        const tall = h * (0.16 + 0.07 * sin(x * 0.05 + t * 1.4 + k));
        const f = g.createLinearGradient(0, y, 0, y + tall);
        f.addColorStop(0, alpha(['#3fffb0', '#4fd0ff', '#c070ff'][k], 0));
        f.addColorStop(0.7, alpha(['#3fffb0', '#4fd0ff', '#c070ff'][k], 0.42));
        f.addColorStop(1, alpha('#3fffb0', 0));
        g.fillStyle = f;
        g.fillRect(x, y, 5, tall);
      }
      g.globalCompositeOperation = 'source-over';
    },
    air: (g, t) => { for (let i = 0; i < 80; i++) oval(g, '#ffffff', lerp(-900, 900, frac(rnd(i, 3) + t * 0.02 * rnd(i, 5))) + sin(t * 1.3 + i) * 14, -640 + frac(rnd(i, 1) + t * 0.07 * (0.6 + rnd(i, 2))) * 660, 2.5 + rnd(i, 6) * 2.5); },
  },
  {
    sky: ['#0f3a8a', '#2a7ac0', '#6fc0c8', '#ffd890', '#ff9a58'], ground: ['#f0a848', '#7a3a1c'],
    far: (g) => { oval(g, '#fff6c0', 250, -300, 76); glow(g, '#ffe080', 250, -300, 240, 0.6); oval(g, '#e8d8f0', -420, -520, 34); mesa(g, -760, 240, 300); mesa(g, -230, 150, 210); mesa(g, 640, 280, 340); mesa(g, 1080, 160, 230); ridge(g, 10, 90, 3.3, '#c86a3c', '#8a3c28'); },
    near: (g) => {
      for (const [x, s] of [[-80, 250], [160, 170]]) { poly(g, '#d89040', x - s, 6, x, -s * 0.95, x + s, 6); poly(g, '#8a4c24', x - s, 6, x, -s * 0.95, x - s * 0.18, 6); for (let i = 1; i < 9; i++) line(g, alpha('#5a2c14', 0.6), 3, x - (s * i) / 9, -s * 0.95 * (1 - i / 9), x + (s * i) / 9, -s * 0.95 * (1 - i / 9)); }
      spread(-1300, 1300, 260, 3, (x, i) => { if (Math.abs(x) < 300) return; if (i % 3 === 1) { for (let k = 0; k < 3; k++) { const h = 70 + rnd(i, k) * 90; g.fillStyle = '#d8b080'; g.fillRect(x + k * 44, -h, 24, h + 4); g.fillStyle = '#8a6040'; g.fillRect(x + k * 44, -h, 8, h + 4); g.fillStyle = '#f0d0a0'; g.fillRect(x + k * 44 - 5, -h - 9, 34, 11); } } else { g.lineCap = 'round'; line(g, '#1f7a4a', 26, x, 4, x, -118); line(g, '#1f7a4a', 17, x, -50, x - 42, -54, x - 42, -92); line(g, '#1f7a4a', 17, x, -66, x + 40, -70, x + 40, -112); line(g, '#6fd880', 5, x + 6, 0, x + 6, -116); oval(g, '#ff5c9a', x, -132, 9); } });
    },
    air: (g, t) => { for (let i = 0; i < 40; i++) line(g, alpha('#ffe0a0', 0.6), 3, lerp(-950, 950, frac(rnd(i, 3) + t * 0.12 * (0.5 + rnd(i, 2)))), -20 - rnd(i, 1) * 480 + sin(t + i) * 10, lerp(-950, 950, frac(rnd(i, 3) + t * 0.12 * (0.5 + rnd(i, 2)))) + 22, -20 - rnd(i, 1) * 480 + sin(t + i) * 10); },
  },
  {
    sky: ['#080420', '#1a0a48', '#46107a', '#a81f88', '#ff4f80'], ground: ['#3a2f78', '#0c0826'],
    far: (g) => { oval(g, '#ffd0f0', -380, -430, 92); oval(g, '#f0a0d8', -410, -450, 22); spread(LEFT, 1400, 92, 4, (x, i) => tower(g, x, 84, 190 + rnd(i, 7) * 280, i)); g.fillStyle = 'rgba(20,6,50,.45)'; g.fillRect(LEFT, TOP, WIDE, TALL); },
    near: (g) => { spread(LEFT, 1400, 170, 6, (x, i) => tower(g, x, 110, 80 + rnd(i, 9) * 190, i + 1)); for (let x = -1300; x < 1300; x += 260) { line(g, '#6a6aa8', 6, x, 0, x, -128, x + 34, -136); glow(g, '#ffe080', x + 34, -130, 54, 0.9); oval(g, '#fff4c0', x + 34, -132, 7); } },
    air: (g, t) => { for (let i = 0; i < 70; i++) { const p = frac(rnd(i, 1) + t * (0.8 + rnd(i, 2) * 0.5)); const x = lerp(-950, 950, rnd(i, 3)) - p * 60; line(g, alpha('#8fd0ff', 0.55), 2.5, x, -640 + p * 660, x - 5, -606 + p * 660); } },
  },
];
export const WORLD_COUNT = WORLDS.length;

const painted = new Map<number, CanvasImageSource[]>();
function layers(index: number) {
  let list = painted.get(index);
  if (!list) {
    const w = WORLDS[index];
    const ground = (g: Ctx) => {
      const f = g.createLinearGradient(0, 0, 0, 240);
      f.addColorStop(0, w.ground[0]);
      f.addColorStop(1, w.ground[1]);
      g.fillStyle = f;
      g.fillRect(LEFT, 0, WIDE, 260);
      line(g, mix(w.ground[0], '#ffffff', 0.4), 5, LEFT, 1, LEFT + WIDE, 1);
      for (let i = 0; i < 900; i++) {
        const d = rnd(i, 2) ** 1.6;
        const [x, y] = [LEFT + rnd(i, 1) * WIDE, 8 + d * 240];
        const c = i % 9 === 0 ? ['#ff8fc0', '#9fd8ff', '#fff0c0', '#2fe0ff'][index] : i % 2 ? mix(w.ground[0], '#ffffff', 0.25) : mix(w.ground[1], '#000000', 0.2);
        if (index === 0) line(g, c, 2.5, x, y, x + (rnd(i, 3) - 0.5) * 9, y - 9 - d * 12);
        else line(g, c, 2 + d * 3, x, y, x + 14 + d * 46, y);
      }
    };
    list = [w.far, w.near, ground].map((paint) => {
      const c = document.createElement('canvas');
      c.width = WIDE * SCALE;
      c.height = TALL * SCALE;
      const g = c.getContext('2d')!;
      g.scale(SCALE, SCALE);
      g.translate(-LEFT, -TOP);
      paint(g);
      return c;
    });
    painted.set(index, list);
  }
  return list;
}

export function drawSky(g: Ctx, index: number, t: number, w: number, h: number) {
  const world = WORLDS[index];
  const f = g.createLinearGradient(0, 0, 0, h * 0.78);
  world.sky.forEach((c, i) => f.addColorStop(i / (world.sky.length - 1), c));
  g.fillStyle = f;
  g.fillRect(0, 0, w, h);
  if (index !== 2) for (let i = 0; i < 70; i++) { g.fillStyle = alpha('#ffffff', 0.35 + 0.6 * max(0, sin(t * 1.5 + i * 2))); g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h * 0.5, 1.6, 1.6); }
  world.sky2?.(g, t, w, h);
}
/** layer 0 is far, 1 is near, 2 is the ground; the caller slides far layers less for depth. */
export const drawLayer = (g: Ctx, index: number, layer: number) => g.drawImage(layers(index)[layer], LEFT, TOP, WIDE, TALL);
export const drawAir = (g: Ctx, index: number, t: number) => WORLDS[index].air(g, t);
