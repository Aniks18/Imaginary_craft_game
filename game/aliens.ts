import { badge, BLACK, body, bolt, dark, eyes, form, GREEN, hoop, type Kit, mouth, pale, seg, shine, soft, spike, tail, WHITE, wing } from './creature.ts';
import { alpha, at, type Ctx, cos, curve, floor, glow, lerp, line, oval, PI, poly, ring, rnd, sin, zap } from './draw.ts';
import { MORE } from './aliens-later.ts';

/** `eyes` is where the face is, for the close-up; `size` makes the small ones small and the giants big. */
export type Alien = { eyes: [number, number]; size?: number; draw: (k: Kit) => void };

const flames = (g: Ctx, t: number, x: number, y: number, w: number, h: number) => {
  for (const [c, s] of [['#ff6a14', 1], ['#ffb52a', 0.74], ['#fff3a8', 0.42]] as const) for (let i = 0; i < 7; i++) {
    const p = i / 6 - 0.5, tip = h * s * (1 - Math.abs(p) * 0.9) * (0.85 + 0.2 * sin(t * 9 + i * 2.1));
    soft(g, c, x + p * w * s - w * 0.17 * s, y, x + p * w * s + w * 0.17 * s, y, x + p * w * s * 1.15 - 10 * s + sin(t * 7 + i) * 4, y - tip, x + p * w * s * 1.15 - 12 * s, y - tip);
  }
};
const crystals = (g: Ctx, c: string, list: number[][]) => { for (const [w, x, y, tx, ty] of list) spike(g, c, w, x, y, tx, ty); };
/** Lines that glow, for circuits and lava. */
const veins = (g: Ctx, c: string, w: number, ...lines: number[][]) => { for (const p of lines) line(g, c, w, ...p); };

export const ALIENS: Record<string, Alien> = {
  heatblast: { eyes: [6, -200], draw: (k) => { const { g, t } = k; body(k, {
    sh: [36, -168], wa: [22, -112], hi: [25, -78], hy: -200, arm: [18, 19, 72], leg: [20, 14, 24], c: '#8a2a1e', armC: ['#8a2a1e', '#a83420', '#ffd23c'], legC: ['#8a2a1e', '#a83420', '#ffd23c'], hand: 'claw', foot: 'claw',
    back: () => shine(g, () => glow(g, '#ff7a1a', 0, -150, 130, 0.5)),
    chest: () => veins(g, '#ffd23c', 4, [-32, -140, -10, -132, 2, -148, 30, -136], [2, -148, 0, -108, 24, -96], [0, -108, -22, -92, -8, -66], [18, -168, 12, -146]),
    deco: (ex, ey, hx, hy) => { line(g, '#ffd23c', 4, lerp(ex, hx, 0.2) - 8, lerp(ey, hy, 0.2), lerp(ex, hx, 0.35) + 8, lerp(ey, hy, 0.35)); line(g, '#ffd23c', 3.5, lerp(ex, hx, 0.6) - 8, lerp(ey, hy, 0.65), lerp(ex, hx, 0.6) + 8, lerp(ey, hy, 0.5)); },
    head: () => { flames(g, t, 6, 28, 74, 116); form(g, '#8a2a1e', [-46, 42, -34, 18, -14, 34, 16, 34, 34, 18, 44, 42, 20, 46, -20, 46]); form(g, '#a02c20', [-14, -20, 4, -30, 26, -20, 28, 6, 8, 28, -12, 8]); eyes(k, '#fff6b0', [[-1, -6, 7, 4.5, 0.35], [18, -6, 6, 4.5, -0.35]]); mouth(k, 0, 9, 17, 9, 6, '', '#ffd23c'); },
    front: () => badge(g, 26, -152),
  }); } },
  fourarms: { eyes: [6, -212], size: 1.08, draw: (k) => { const { g } = k, red = '#e02c28'; body(k, {
    sh: [54, -180], wa: [36, -118], hi: [32, -80], hy: -212, arm: [30, 31, 72], leg: [32, 24, 28], c: WHITE, armC: [red, red, BLACK], legC: [BLACK, BLACK, red], foot: 'claw', second: 36,
    chest: () => { poly(g, BLACK, -4, -190, 12, -190, 10, -60, -2, -60); line(g, '#b8bcc0', 3, -44, -138, -12, -128); line(g, '#b8bcc0', 3, 18, -128, 44, -138); poly(g, BLACK, -60, -96, 60, -96, 60, -50, -60, -50); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0.35, 0.62]) spike(g, red, 10, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 22, lerp(ey, hy, p) - 14); },
    head: () => { form(g, red, [-25, -26, 4, -36, 30, -24, 30, 10, 18, 28, -12, 28, -26, 8]); for (const p of [-14, 4]) line(g, dark(red), 3, p, -31, p + 1, -18); poly(g, BLACK, 4, 14, 12, 14, 12, 30, 4, 30); eyes(k, '#ffb52a', [[-6, -9, 7.5, 5, 0.3], [18, -9, 7, 5, -0.3], [-3, 2, 5, 3, 0.25], [16, 2, 4.5, 3, -0.25]]); mouth(k, -4, 14, 20, 14, 4); },
    front: () => badge(g, -26, -160, 10),
  }); } },
  xlr8: { eyes: [16, -194], draw: (k) => { const { g, t } = k, blue = '#4db8e4'; body(k, {
    sh: [21, -160], wa: [13, -116], hi: [19, -88], hy: -190, arm: [11, 9, 62], leg: [19, 11, 28], c: BLACK, armC: [blue, BLACK, BLACK], legC: [BLACK, BLACK, '#10131c'], hand: 'claw', foot: 'ball', bend: 14,
    back: () => tail(g, BLACK, 24, -8, -88, -70, -96, -138, -44 + sin(t * 4) * 12, 0.15, blue),
    chest: () => { poly(g, WHITE, -2, -166, 12, -166, 10, -96, 0, -96); line(g, blue, 3, -20, -130, -6, -122); },
    head: () => { form(g, blue, [-12, -8, 20, -12, 36, 6, 14, 24, -8, 20]); eyes(k, '#8cff5a', [[10, 0, 6, 4, 0.35], [26, 1, 5, 4, -0.35]]); curve(g, BLACK, 3, 12, 13, 22, 16, 30, 11); form(g, BLACK, [-62, -44, -20, -42, 22, -24, 44, 2, 30, -4, 4, -6, -10, 10, -26, 14, -30, -12], true); line(g, blue, 3, -40, -34, 16, -18); },
    front: () => badge(g, 5, -146, 8),
  }); } },
  diamondhead: { eyes: [5, -206], size: 1.04, draw: (k) => { const { g } = k, c = '#8fe6d4'; body(k, {
    sh: [48, -172], wa: [31, -112], hi: [30, -78], hy: -206, arm: [27, 29, 76], leg: [29, 27, 25], c: WHITE, armC: [c, c, c], legC: [BLACK, BLACK, '#383f54'], hand: 'block', foot: 'block', hard: true,
    back: () => crystals(g, c, [[26, -26, -160, -58, -248], [22, -36, -140, -80, -206], [26, 30, -160, 60, -244], [20, 38, -140, 78, -200]]),
    chest: () => { poly(g, BLACK, 4, -190, 70, -190, 70, -40, 4, -40); poly(g, '#383f54', 34, -190, 70, -190, 60, -130); },
    head: () => { form(g, c, [-24, 24, -28, -10, -12, -26, 0, -62, 16, -28, 30, -10, 28, 16, 10, 34, -8, 34], true); poly(g, pale(c, 0.5), 2, -54, 14, -28, 4, -14); line(g, dark(c, 0.3), 2.4, -26, -10, 2, -16, 28, -10); eyes(k, '#ffe04a', [[-6, -3, 7.5, 4, 0.35], [18, -3, 7, 4, -0.35]]); line(g, dark(c, 0.5), 3, 0, 18, 20, 18); },
    front: () => badge(g, -22, -150),
  }); } },
  wildmutt: { eyes: [70, -122], draw: (k) => { const { g, t, cast, guard } = k, c = '#f07a1c', go = cast * 14, b = sin(t * 2.4) * 2; 
    const leg = (x: number, y: number, w: number, fx: number, far = false) => { const m = far ? dark(c, 0.25) : c; seg(g, m, w, x, y, x + (fx - x) * 0.3 - 10, y * 0.5); seg(g, m, w * 0.85, x + (fx - x) * 0.3 - 10, y * 0.5, fx, -10); for (const d of [0, 9, 18]) spike(g, '#e8dcc0', 7, fx + d - 4, -7, fx + d + 9, -1); oval(g, m, fx + 4, -9, w * 0.6, 9); };
    leg(-58, -84, 32, -74, true); leg(48, -92, 32, 74 + go, true);
    form(g, c, [-96, -96, -72, -132, -10, -146 + b, 50, -156 + b, 78, -120, 60, -72, 0, -66, -60, -56, -96, -64]);
    for (let i = 0; i < 9; i++) { const x = -78 + i * 17, y = -118 - i * 3.6; spike(g, i % 2 ? c : '#d8620e', 13, x, y, x - 16, y - 26 - (i % 3) * 5); }
    leg(-70, -80, 38, -96); leg(34, -96, 38, 52 + go);
    at(g, 68 + go, -122 + b - guard * 8, -0.12 * cast, 1, 1, () => {
      for (const [x, y, tx, ty] of [[-20, -26, -40, -52], [-4, -34, -14, -64], [14, -34, 12, -60]]) spike(g, c, 14, x, y, tx, ty);
      form(g, c, [-36, -26, 4, -42, 44, -28, 60, -4, 54, 10, 0, 10, -34, 14]);
      for (const y of [-6, 2, 10]) curve(g, dark(c, 0.55), 3, -28, y, -20, y - 5, -14, y);
      const o = 12 + cast * 16; form(g, dark(c, 0.12), [-22, 12, 20, 14 + o * 0.7, 60, 4 + o, 62, 18 + o, 30, 26 + o, -20, 24]); mouth(k, -6, 6, 60, 0, o, '#fffbe8', '#5a1020', 7);
    });
    seg(g, BLACK, 14, 18, -150, 34, -92); line(g, WHITE, 3, 13, -150, 29, -92); badge(g, 27, -122, 9);
  } },
  stinkfly: { eyes: [62, -160], draw: (k) => { const { g, t, cast } = k, c = '#7d8a3c', y = sin(t * 5) * 5, f = sin(t * 38) * 0.16; g.save(); g.translate(cast * 8, y - 14);
    for (const s of [-1, 1]) at(g, 0, -146, s * 0.12 + f * s, 1, 1, () => { wing(g, '#dff0a0', 0.55, '#6a7a2a', 0, 0, -34 + s * 26, -60, -26 + s * 46, -122, 4 + s * 50, -114, 14 + s * 26, -50); wing(g, '#dff0a0', 0.45, '#6a7a2a', -6, 4, -60, -30, -112, -46 - s * 14, -104, -18 - s * 10, -50, 4); });
    tail(g, c, 40, -14, -124, -70, -128, -104, -62, 0.3, dark(c, 0.3)); spike(g, BLACK, 14, -102, -66, -92, -26);
    for (const [x, r] of [[-22, -34], [2, -16], [22, 8]]) { seg(g, dark(c, 0.2), 9, x, -112, x + r, -80); seg(g, dark(c, 0.2), 7, x + r, -80, x + r - 6, -38); spike(g, BLACK, 8, x + r - 6, -42, x + r + 2, -22); }
    form(g, WHITE, [-34, -146, 0, -160, 36, -156, 48, -128, 24, -104, -18, -102, -36, -120], false, () => { line(g, BLACK, 6, -34, -128, 46, -136); });
    seg(g, c, 11, 30, -128, 54, -104); seg(g, c, 9, 54, -104, 78 + cast * 14, -116 - cast * 14); for (const d of [-0.5, 0.1, 0.6]) spike(g, BLACK, 7, 78 + cast * 14, -116 - cast * 14, 78 + cast * 14 + cos(d) * 18, -116 - cast * 14 + sin(d) * 18);
    form(g, WHITE, [28, -180, 56, -190, 84, -172, 86, -148, 62, -136, 34, -144]); form(g, c, [44, -172, 78, -174, 98, -152, 86, -138, 52, -142]);
    mouth(k, 62, -150, 90, -152, 7, '#f4f0d0'); for (const [x, yy, tx, ty] of [[46, -178, 30, -212], [66, -182, 66, -222], [80, -174, 98, -208], [54, -146, 42, -128]]) { curve(g, c, 5, x, yy, (x + tx) / 2 - 6, (yy + ty) / 2, tx, ty); eyes(k, '#ffb040', [[tx, ty, 9, 9]], '#14101c'); }
    badge(g, 10, -144, 8); g.restore();
  } },
  ripjaws: { eyes: [12, -204], draw: (k) => { const { g, t } = k, c = '#b4b2c8', fin = '#7a8a34'; body(k, {
    sh: [37, -166], wa: [23, -112], hi: [24, -82], hy: -198, arm: [16, 15, 76], leg: [20, 15, 24], c, armC: [c, c, '#e8c840'], legC: [c, c, c], hand: 'claw', foot: 'claw',
    back: () => tail(g, BLACK, 26, 0, -84, -8, -40, -26 + sin(t * 3) * 8, -8, 0.4),
    chest: () => { for (const y of [-134, -126, -118]) { line(g, dark(c), 2.4, -20, y, -10, y + 4); line(g, dark(c), 2.4, 16, y + 4, 26, y); } },
    deco: (ex, ey, hx, hy, s) => wing(g, fin, 0.9, dark(fin), ex, ey, lerp(ex, hx, 0.3) + s * 24, lerp(ey, hy, 0.3) - 14, lerp(ex, hx, 0.7), lerp(ey, hy, 0.7)),
    head: () => { wing(g, fin, 0.9, dark(fin), -14, -34, -50, -36, -34, -10, -48, 8, -20, 12); curve(g, fin, 5, 0, -38, 20, -78, 48, -62 + sin(t * 3) * 3); oval(g, '#fff9b0', 49, -60, 7); shine(g, () => glow(g, '#fff27a', 49, -60, 34, 0.8)); form(g, c, [-28, -28, 4, -44, 36, -30, 44, -4, 6, 4, -28, 14]); const o = 9 + k.cast * 9; form(g, dark(c, 0.12), [-28, 4, 8, 12 + o, 46, 0 + o, 44, 16 + o, 14, 24 + o, -24, 22]); mouth(k, -8, 2, 44, -4, o, '#fff6c8', '#3a1030', 7); for (const x of [-22, -16]) curve(g, dark(c), 2.6, x, 4, x - 4, 11, x, 18); eyes(k, '#d8a0c8', [[6, -18, 8, 6, 0.2], [29, -16, 7, 6, -0.2]], '#14101c', '#6a7a30'); },
    front: () => { form(g, BLACK, [-40, -176, 0, -182, 40, -176, 32, -154, 0, -146, -32, -154]); form(g, BLACK, [-28, -92, 28, -92, 22, -58, 2, -34, -20, -58], true); badge(g, 20, -164, 8); },
  }); } },
  upgrade: { eyes: [8, -208], draw: (k) => { const { g, t } = k, c = '#5af03c', pulse = 0.6 + 0.4 * sin(t * 4); body(k, {
    sh: [42, -164], wa: [30, -112], hi: [30, -78], hy: -202, arm: [24, 23, 80], leg: [27, 22, 26], c: BLACK, armC: [BLACK, BLACK, BLACK], legC: [BLACK, BLACK, BLACK], hand: 'claw', foot: 'boot',
    chest: () => { form(g, WHITE, [-2, -176, 30, -166, 26, -112, 18, -76, -2, -76, -10, -120]); veins(g, c, 4, [-40, -146, -22, -140, -18, -112, -30, -92], [40, -148, 32, -128, 34, -92], [-14, -166, -20, -152]); },
    deco: (ex, ey, hx, hy, s) => veins(g, c, 3.6, [ex - s * 4, ey - 24, ex + s * 3, ey - 6, lerp(ex, hx, 0.5) - 3, lerp(ey, hy, 0.5), hx, hy - 4]),
    head: () => { form(g, BLACK, [-24, 40, -26, -18, 0, -38, 26, -20, 28, 40]); veins(g, c, 3.6, [-22, 30, -14, 8, -18, -14], [20, 34, 16, 20]); hoop(g, c, 4, 9, -7, 14); oval(g, alpha(c, 0.35 + 0.3 * pulse), 9, -7, 11); oval(g, '#d8ffc8', 11, -8, k.closed ? 2 : 5); shine(g, () => glow(g, c, 9, -7, 34, 0.5 * pulse)); },
    front: () => { for (const s of [-1, 1]) veins(g, c, 3.6, [s * 14, -72, s * 18 + 4, -48, s * 16, -40, s * 25, -22]); badge(g, 12, -148); },
  }); } },
  greymatter: { eyes: [10, -178], size: 0.62, draw: (k) => { const { g } = k, c = '#9a9c94'; body(k, {
    sh: [25, -132], wa: [19, -96], hi: [22, -68], hy: -178, arm: [11, 11, 58], leg: [16, 12, 24], c: WHITE, armC: [WHITE, WHITE, c], legC: [WHITE, WHITE, c], hand: 'claw', foot: 'claw',
    chest: () => poly(g, BLACK, -2, -140, 8, -140, 8, -50, -2, -50),
    head: () => { form(g, c, [-60, -34, -20, -46, 30, -48, 72, -26, 68, 10, 30, 28, 8, 48, -14, 46, -20, 26, -58, 6]); poly(g, BLACK, 0, -46, 13, -47, 11, -12, 3, -12); for (const [x, y, r] of [[-30, -12, 25], [42, -12, 23]]) { oval(g, dark(c, 0.3), x, y, r + 4); if (k.closed) line(g, dark(c, 0.6), 4, x - r, y, x + r, y); else { oval(g, '#c8f03c', x, y, r); oval(g, '#8ab820', x + 2, y + 2, r * 0.72); poly(g, '#10141c', x - 13, y - 3, x + 13, y - 3, x + 13, y + 4, x - 13, y + 4); oval(g, '#ffffff', x + 8, y - 11, 4.5); } } curve(g, dark(c, 0.6), 3.4, -10, 20, 12, 27, 38, 17); },
    front: () => badge(g, -13, -116, 8),
  }); } },
  ghostfreak: { eyes: [8, -204], draw: (k) => { const { g, t } = k, c = '#c4ccd4', s1 = sin(t * 2) * 10; g.save(); g.translate(0, -14 + sin(t * 1.8) * 6); body(k, {
    sh: [33, -160], wa: [22, -110], hi: [20, -78], hy: -200, arm: [14, 13, 88], c, armC: [c, c, c], hand: 'claw',
    back: () => { shine(g, () => glow(g, '#a088ff', 0, -130, 120, 0.35)); tail(g, c, 44, 0, -92, 6 + s1, -40, -34 + s1, -4, 0.08); for (const i of [-1, 1]) tail(g, WHITE, 9, i * 14, -84, i * 34 + s1, -56, i * 40 - s1, -26, 0.3, '#1a1c28'); },
    chest: () => { veins(g, '#23263a', 3.4, [-8, -170, -12, -134, 4, -112, -4, -70], [22, -168, 16, -140, 26, -116]); },
    deco: (ex, ey, hx, hy) => line(g, '#23263a', 3, ex, ey - 18, lerp(ex, hx, 0.5) + 3, lerp(ey, hy, 0.5), hx, hy - 6),
    head: () => { form(g, c, [-28, 34, -30, -10, -20, -44, -2, -60, 16, -44, 30, -10, 24, 26, 8, 38]); veins(g, '#23263a', 3.4, [-6, -52, -10, -24, -24, -4], [2, 34, 6, 18, -2, 8], [24, -20, 14, -16]); oval(g, '#23263a', 9, -7, 14, 12); if (!k.closed) { oval(g, '#c44cf0', 9, -7, 10.5, 9.5); oval(g, '#14081c', 12, -7, 4, 6); oval(g, '#ffffff', 14, -11, 2); } },
    front: () => badge(g, -14, -146, 8),
  }); g.restore(); } },
  cannonbolt: { eyes: [18, -168], size: 1.05, draw: (k) => { const { g } = k, c = '#efe6d0', y = '#f6b42c', plate = (x: number, yy: number, r: number) => { oval(g, '#14161f', x, yy, r + 3); oval(g, dark(y, 0.25), x, yy, r); oval(g, y, x + r * 0.12, yy - r * 0.1, r * 0.82); oval(g, pale(y, 0.6), x + r * 0.3, yy - r * 0.38, r * 0.22); }; body(k, {
    sh: [62, -188], wa: [70, -132], hi: [50, -66], hy: -160, arm: [28, 32, 98], leg: [36, 32, 34], c, armC: [BLACK, c, BLACK], legC: [c, c, '#20242f'], hand: 'claw', foot: 'claw',
    back: () => { plate(-58, -172, 32); plate(-66, -118, 27); },
    chest: () => { poly(g, BLACK, -80, -200, 80, -200, 80, -178, 0, -190, -80, -170); curve(g, dark(c, 0.25), 3, -40, -90, 0, -70, 46, -92); },
    deco: (ex, ey, hx, hy, s) => plate(lerp(ex, hx, 0.45) + s * 5, lerp(ey, hy, 0.45), 19),
    head: () => { form(g, c, [-24, -26, 14, -34, 48, -20, 54, 6, 30, 22, -16, 18]); eyes(k, '#7dff4a', [[2, -8, 8, 5.5, 0.35], [30, -8, 7.5, 5.5, -0.35]]); mouth(k, -8, 8, 46, 6, 10, '#fffbe8', '#4a1020', 6); },
    front: () => { plate(64, -196, 21); badge(g, 2, -84, 9); },
  }); } },
  wildvine: { eyes: [6, -204], draw: (k) => { const { g, t } = k, c = '#4c9a34', d = '#2c6a26'; body(k, {
    sh: [30, -162], wa: [18, -112], hi: [18, -78], hy: -200, arm: [14, 13, 88], c, armC: [c, d, d], hand: 'claw',
    back: () => { for (const [x, y] of [[-34, -148], [-40, -124], [-30, -104]]) { oval(g, '#4a1c50', x, y, 12); oval(g, '#8a3a90', x + 2, y - 2, 9); } for (let i = 0; i < 5; i++) { const x = -46 + i * 23 + k.cast * (i > 2 ? 10 : -4); tail(g, i % 2 ? d : c, 17, -8 + i * 4, -84, x * 1.25, -54 + sin(t * 2 + i) * 6, x, -4, 0.45); } },
    chest: () => { for (const s of [-1, 1]) curve(g, dark(c, 0.35), 3, s * 6, -160, s * 16, -120, s * 4, -70); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0.25, 0.55]) spike(g, d, 9, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 16, lerp(ey, hy, p) - 14); },
    head: () => { for (const [a, b] of [[-46, -10], [46, -10], [-34, 16], [36, 16]]) spike(g, '#c8d850', 26, a * 0.3, 26, a, b); form(g, c, [-22, -22, 4, -36, 28, -22, 28, 14, 6, 32, -20, 14]); tail(g, c, 14, 2, -30, -8, -56, 14 + sin(t * 3) * 3, -72, 0.1); oval(g, dark(c, 0.6), 8, -5, 14, 13); if (!k.closed) { oval(g, '#48d0f0', 8, -5, 11, 10.5); oval(g, '#10202c', 11, -5, 4.5, 6); oval(g, '#ffffff', 13, -9, 2.4); } curve(g, dark(c, 0.6), 3, -2, 18, 8, 15, 20, 18); },
    front: () => { for (const x of [-27, 27]) eyes(k, '#48d0f0', [[x, -154, 5, 5]], '#10202c'); badge(g, 3, -144); },
  }); } },
  blitzwolfer: { eyes: [12, -206], size: 1.02, draw: (k) => { const { g, t } = k, c = '#7c8498', mane = '#3a4660'; body(k, {
    sh: [44, -168], wa: [24, -114], hi: [24, -86], hy: -198, arm: [21, 20, 86], leg: [28, 16, 30], c, armC: [c, c, '#e4e6ee'], legC: [c, c, '#e4e6ee'], hand: 'claw', foot: 'claw', bend: 14,
    back: () => { for (let i = 0; i < 5; i++) spike(g, mane, 30, -20 - i * 8, -92 - i * 4, -96 - i * 9 + sin(t * 3) * 6, -150 + i * 22); },
    chest: () => { poly(g, WHITE, -40, -150, -18, -182, 24, -182, 44, -150, 30, -60, -30, -60); for (const x of [-24, 22]) line(g, BLACK, 5, x, -170, x * 0.7, -70); form(g, mane, [-34, -186, 34, -186, 18, -146, 2, -128, -16, -146], true); },
    deco: (ex, ey, _hx, _hy, s) => spike(g, c, 12, ex, ey, ex + s * 22, ey - 16),
    head: () => { for (const [x, y] of [[-46, -8], [-50, 14], [-36, 34], [-34, -28]]) spike(g, mane, 26, -8, 4, x, y); for (const s of [0, 1]) spike(g, s ? c : dark(c, 0.3), 16, -8 + s * 18, -24, -16 + s * 20, -58); form(g, c, [-26, -26, 8, -36, 30, -20, 62, -8, 64, 4, 26, 10, -20, 24]); const o = 6 + k.cast * 12; form(g, dark(c, 0.15), [-6, 10, 26, 10 + o * 0.6, 56, 4 + o, 52, 12 + o, 18, 22 + o * 0.6, -8, 24]); mouth(k, 14, 6, 60, 2, o, '#ffffff', '#2a7a34', 5); oval(g, '#14161f', 62, -7, 6, 5); eyes(k, '#7dff4a', [[2, -13, 7, 4.5, 0.4], [24, -13, 6, 4.5, -0.2]]); },
    front: () => badge(g, 4, -78, 8),
  }); } },
  snareoh: { eyes: [6, -204], draw: (k) => { const { g, t } = k, c = '#dccba2', gold = '#e8b83a', wrap = (x: number, y: number, w: number) => line(g, '#6a8a40', 2.6, x - w, y + 3, x + w, y - 4); body(k, {
    sh: [34, -164], wa: [18, -112], hi: [22, -80], hy: -200, arm: [16, 15, 86], leg: [20, 18, 24], c, armC: [c, BLACK, c], legC: [c, BLACK, c], hand: 'claw', foot: 'boot',
    back: () => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) curve(g, c, 8, s * 14, -130 + i * 34, s * 50 + sin(t * 2 + i) * 10, -112 + i * 34, s * (56 + i * 10) + sin(t * 2.6 + i) * 14, -58 + i * 30); },
    chest: () => { for (let y = -160; y < -60; y += 13) wrap(0, y, 44); },
    deco: (ex, ey, hx, hy) => { line(g, gold, 4, ex - 9, ey + 3, ex + 9, ey - 3); line(g, '#6aff4a', 3, lerp(ex, hx, 0.5) - 7, lerp(ey, hy, 0.5) + 2, lerp(ex, hx, 0.5) + 7, lerp(ey, hy, 0.5) - 3); },
    head: () => { form(g, BLACK, [-44, 40, -36, -14, -18, -40, 6, -48, 28, -38, 42, -12, 48, 40, 24, 34, -18, 34], true); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(g, gold, 4, 4 + s * (30 - i * 1.5), -20 + i * 15, 4 + s * (40 + i), -14 + i * 15); form(g, c, [-20, -24, 6, -32, 28, -24, 26, 14, 6, 32, -16, 14]); for (const y of [-20, 8, 18]) wrap(6, y, 18); poly(g, gold, -22, -26, 30, -28, 28, -20, -20, -18); spike(g, gold, 12, 5, -28, 8, -56); eyes(k, '#7dff4a', [[-3, -5, 7, 5, 0.3], [18, -5, 6, 5, -0.3]]); },
    front: () => { for (const s of [-1, 1]) line(g, gold, 4, s * 18 - 8, -40, s * 18 + 10, -42); badge(g, -28, -156, 9); },
  }); } },
  frankenstrike: { eyes: [6, -200], size: 1.1, draw: (k) => { const { g, t } = k, c = '#b9b088', metal = '#6a7480', coil = (x: number, lean: number) => { form(g, metal, [x - 13, -160, x + 13, -160, x + 8 + lean, -212, x - 8 + lean, -212], true); for (let i = 0; i < 3; i++) line(g, '#d8a040', 4, x - 11 + lean * i * 0.3, -172 - i * 12, x + 11 + lean * i * 0.3, -172 - i * 12); oval(g, '#c8f8ff', x + lean, -219, 9); }; body(k, {
    sh: [54, -170], wa: [36, -112], hi: [31, -80], hy: -196, arm: [27, 30, 78], leg: [29, 28, 26], c, armC: [c, metal, c], legC: [BLACK, BLACK, metal],
    back: () => { coil(-34, -10); coil(34, 10); shine(g, () => { glow(g, '#60e0ff', -44, -219, 34, 0.7); glow(g, '#60e0ff', 44, -219, 34, 0.7); zap(g, '#b0f4ff', 3, -44, -219, 44, -219, floor(t * 14), 0.3, 1); }); },
    chest: () => { line(g, dark(c), 3, -6, -170, 4, -120, -4, -84); for (const y of [-156, -142, -128, -112, -98]) line(g, '#2a2c30', 2.4, -8, y, 10, y - 3); poly(g, BLACK, -40, -88, 0, -70, 40, -88, 40, -50, -40, -50); line(g, dark(c), 3, -46, -132, -8, -122); line(g, dark(c), 3, 12, -122, 48, -132); },
    deco: (ex, ey, hx, hy) => { for (const p of [0.25, 0.75]) bolt(g, '#c8d0d8', 4.5, lerp(ex, hx, p), lerp(ey, hy, p)); },
    head: () => { form(g, c, [-25, -30, 28, -32, 30, 6, 24, 30, -14, 30, -25, 6], true); form(g, '#1a1c26', [-29, -20, -28, -42, 30, -44, 32, -24, 20, -27, 8, -20, -6, -27, -18, -19, -20, 8, -28, 8], true); for (const x of [-28, 32]) bolt(g, '#c8d0d8', 6, x, 12); line(g, '#1a1c26', 6, -14, -11, 28, -13); eyes(k, '#7dff4a', [[-3, -4, 7, 4, 0.2], [18, -4, 6.5, 4, -0.2]]); line(g, dark(c, 0.6), 3.4, -2, 17, 20, 16); for (const x of [4, 12]) line(g, dark(c, 0.6), 2, x, 13, x, 21); },
    front: () => badge(g, 4, -78, 9),
  }); } },
  upchuck: { eyes: [14, -190], size: 0.74, draw: (k) => { const { g, t } = k, c = '#3f7a1c', belly = '#a2d64a'; body(k, {
    sh: [44, -146], wa: [60, -86], hi: [50, -40], hy: -180, arm: [19, 18, 62], leg: [28, 24, 32], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw',
    back: () => { tail(g, c, 38, -30, -46, -90, -14, -112 + sin(t * 3) * 6, -54, 0.15); for (let i = 0; i < 4; i++) seg(g, dark(c, 0.15), 14, -30 + i * 3, -196 + i * 26, -50 + i * 2, -206 + i * 28); },
    chest: () => soft(g, belly, -6, -170, 50, -160, 76, -80, 50, -22, -10, -22, -26, -80),
    head: () => { form(g, c, [-40, 36, -44, -16, -20, -48, 22, -50, 50, -22, 48, 38]); soft(g, belly, -8, -26, 30, -40, 56, -16, 54, 42, 4, 42, -14, 8); for (const [x, y] of [[-4, -16], [30, -16]]) { oval(g, '#14161f', x, y, 15, 14); if (!k.closed) { oval(g, '#ffffff', x + 1, y, 9.5, 9); oval(g, '#2a9a2a', x + 3, y, 4.5, 6); } } const o = 6 + k.cast * 20; mouth(k, -6, 14, 46, 14, o, '#f8f4d8', '#4a1830', 4); for (const y of [2, 7]) line(g, dark(belly, 0.3), 2, 10, y, 17, y); },
    front: () => badge(g, 24, -74, 12),
  }); } },
  ditto: { eyes: [8, -160], size: 0.72, draw: (k) => { const { g } = k, node = (x: number, y: number) => { oval(g, dark(GREEN), x, y, 7); oval(g, '#8cff5a', x + 1, y - 1, 5); }; body(k, {
    sh: [26, -116], wa: [32, -76], hi: [33, -42], hy: -152, arm: [16, 17, 62], leg: [22, 22, 18], c: BLACK, armC: [WHITE, WHITE, WHITE], legC: [BLACK, BLACK, '#383f54'], hand: 'claw', foot: 'boot',
    chest: () => poly(g, '#3c4458', -40, -66, 40, -66, 40, -58, -40, -58),
    deco: (ex, ey, _hx, _hy, s) => { node(ex + s * 8, ey - 8); node(ex + s * 9, ey + 10); },
    head: () => { for (const [x, y] of [[-46, -30], [46, -34], [2, -66]]) spike(g, BLACK, 24, x * 0.35, -16, x, y); form(g, WHITE, [-40, -6, -22, -36, 22, -38, 46, -8, 38, 18, 10, 32, -26, 24]); soft(g, BLACK, -44, -10, -24, -42, 26, -44, 50, -10, 30, 4, 18, -10, 4, 6, -16, -8, -30, 6); eyes(k, '#5af03c', [[-10, -4, 9, 8, 0.15], [24, -5, 8, 8, -0.15]], '#0e2a12'); mouth(k, 0, 17, 18, 16, 3); badge(g, 7, -27, 8); },
    front: () => { for (const x of [-26, -9, 9, 26]) node(x, -62); },
  }); } },
  waybig: { eyes: [6, -212], size: 1.32, draw: (k) => { const { g } = k, red = '#c4263a'; body(k, {
    sh: [38, -172], wa: [21, -118], hi: [22, -88], hy: -210, arm: [17, 19, 78], leg: [21, 21, 22], c: WHITE, armC: [WHITE, red, WHITE], legC: [WHITE, WHITE, red], foot: 'boot',
    back: () => { for (const s of [-1, 1]) spike(g, red, 20, s * 30, -164, s * 62, -196); },
    chest: () => { poly(g, red, -8, -190, 12, -190, 8, -128, 2, -108, -4, -128); for (const s of [-1, 1]) line(g, '#a8b0b4', 2.6, s * 8 + 2, -138, s * 32, -146); },
    deco: (ex, ey, hx, hy, s) => { wing(g, red, 1, dark(red), lerp(ex, hx, 0.9), lerp(ey, hy, 0.9), ex + s * 30, ey - 4, ex + s * 22, ey - 40, ex, ey - 8); for (const p of [0.3, 0.45, 0.6]) line(g, '#14161f', 3, lerp(ex, hx, p) - 8, lerp(ey, hy, p), lerp(ex, hx, p) + 8, lerp(ey, hy, p) - 2); },
    head: () => { form(g, red, [-22, -10, -16, -36, -26, -78, 10, -52, 24, -26, 16, -12], true); poly(g, '#14161f', -4, -30, -12, -62, 8, -46, 16, -26); form(g, WHITE, [-20, -16, 6, -28, 27, -16, 26, 12, 8, 30, -14, 14]); poly(g, red, 4, 12, 14, 12, 10, 32); eyes(k, '#d8f03c', [[-3, -6, 6.5, 4, 0.35], [18, -6, 6, 4, -0.35], [-5, 7, 3.4, 2.2], [20, 7, 3.2, 2.2]]); for (const y of [26, 32]) line(g, '#14161f', 2.4, -14, y, -4, y); },
    front: () => { for (const s of [-1, 1]) { spike(g, red, 12, s * 20, -84, s * 34, -106); form(g, red, [s * 22 - 13, -46, s * 22 + 13, -46, s * 22 + 13, -18, s * 22 - 13, -18], true); } badge(g, 3, -152, 9); },
  }); } },
  eyeguy: { eyes: [6, -196], draw: (k) => { const { g, t } = k, c = '#c89a5a', skin = '#ecd09a', eye = (x: number, y: number, r: number) => { oval(g, dark(c, 0.35), x, y, r + 3); if (k.closed || (t + 100 + x * 0.37) % 4 < 0.12) return line(g, dark(c, 0.7), 3, x - r, y, x + r, y); oval(g, '#8cf04a', x, y, r); oval(g, '#1c5a1c', x + r * 0.2, y, r * 0.5); oval(g, '#ffffff', x + r * 0.4, y - r * 0.4, r * 0.2); }; body(k, {
    sh: [46, -166], wa: [30, -110], hi: [27, -80], hy: -196, arm: [23, 23, 78], leg: [27, 22, 25], c, armC: [c, c, skin], legC: [BLACK, BLACK, c], hand: 'claw', foot: 'claw',
    chest: () => soft(g, skin, -30, -176, 40, -176, 40, -130, 24, -90, -18, -90, -34, -130),
    deco: (ex, ey, hx, hy, s) => { eye(ex + s * 3, ey - 20, 7); eye(ex, ey + 2, 8); eye(lerp(ex, hx, 0.55), lerp(ey, hy, 0.55), 7); },
    head: () => { for (const s of [-1, 1]) { form(g, c, [s * 12, -18, s * 26, -66, s * 58, -56, s * 40, -18, s * 20, 2], true); poly(g, '#e88a90', s * 18, -20, s * 30, -54, s * 48, -50, s * 34, -22); } form(g, skin, [-22, -20, 4, -28, 26, -18, 28, 14, 8, 30, -18, 16]); mouth(k, -6, 9, 22, 8, 7, '#ffffff', '#4a1020', 4); curve(g, dark(skin, 0.3), 3, -8, -8, 6, -13, 20, -8); },
    front: () => { eye(4, -138, 17); eye(-28, -152, 8); eye(33, -150, 7); eye(-16, -108, 7); eye(20, -106, 7); line(g, WHITE, 8, -28, -84, 28, -84); badge(g, 2, -84, 8); },
  }); } },
  buzzshock: { eyes: [8, -168], size: 0.76, draw: (k) => { const { g, t } = k, c = '#2a2e3c'; g.save(); g.translate(0, -10 + sin(t * 5) * 4); body(k, {
    sh: [28, -114], wa: [32, -76], hi: [22, -44], hy: -162, arm: [14, 14, 54], leg: [18, 12, 16], c, armC: [c, c, '#3c4254'], legC: [c, c, c], hand: 'claw', foot: 'point',
    back: () => shine(g, () => { glow(g, '#6aff6a', 0, -120, 100, 0.4); for (const i of [0, 1, 2]) zap(g, '#c8ffb0', 2.6, (i - 1) * 26, -196, (i - 1) * 60, -238 + i * 8, floor(t * 16) + i, 0.4, 1); }),
    chest: () => poly(g, WHITE, 4, -128, 26, -128, 10, -86, 22, -86, -8, -30, 0, -72, -12, -72),
    deco: (_ex, _ey, hx, hy) => bolt(g, '#c8d0d8', 5, hx, hy - 8),
    head: () => { form(g, c, [-46, -40, 50, -42, 32, 42, -24, 42], true); form(g, '#4a5268', [-50, -34, -48, -48, 52, -50, 54, -36], true); form(g, '#c8d0d8', [-14, -48, -12, -60, 18, -60, 20, -48], true); poly(g, WHITE, -4, 24, 24, 24, 26, 46, -2, 46); eyes(k, '#7dff4a', [[-12, -10, 14, 8, 0.4], [26, -11, 13, 8, -0.4]]); mouth(k, -8, 14, 26, 13, 7, '#ffffff', '#14161f', 6); },
    front: () => badge(g, -14, -100, 8),
  }); g.restore(); } },
  spitter: { eyes: [44, -138], size: 0.98, draw: (k) => { const { g, t, cast } = k, c = '#8c9040', belly = '#d8d890', o = 46 + cast * 14; tail(g, c, 40, -50, -56, -110, -20, -128 + sin(t * 2.6) * 6, -64, 0.12);
    seg(g, dark(c, 0.2), 18, -24, -70, -36, -44); for (const x of [-34, 24]) { seg(g, BLACK, 30, x * 0.8, -44, x, -18); line(g, WHITE, 5, x - 15, -14, x + 15, -14); oval(g, c, x + 8, -6, 20, 8); }
    form(g, c, [-78, -96, -60, -160, 0, -190, 66, -176, 84, -120, 60, -46, 0, -26, -60, -36]); soft(g, belly, -10, -80, 40, -70, 78, -96, 66, -40, 10, -24, -30, -36);
    for (const [x, tx] of [[-10, -30], [18, 14], [44, 58]]) { tail(g, c, 12, x, -178, (x + tx) / 2, -206, tx, -216 + sin(t * 3 + x) * 4, 0.4); }
    at(g, 34, -122, 0.05, 1, 1, () => { oval(g, dark(c, 0.3), 10, 6, 57, 44); oval(g, '#5a2028', 11, 6, 50, 37); mouth(k, -38, -20, 60, -22, o, '#f0e8b0', '#5a2028', 8); }); eyes(k, '#d8ff4a', [[-20, -132, 9, 9], [92, -138, 7, 9]], '#14161f');
    seg(g, c, 18, 20, -72, 46, -52); seg(g, c, 15, 46, -52, 70, -62 - cast * 20); for (const d of [-0.6, 0, 0.6]) spike(g, c, 7, 70, -62 - cast * 20, 70 + cos(d) * 18, -62 - cast * 20 + sin(d) * 18);
    poly(g, BLACK, -52, -50, 58, -50, 46, -30, -40, -28); badge(g, 14, -44, 9);
  } },
  arctiguana: { eyes: [36, -178], draw: (k) => { const { g } = k, c = '#38b0e8', suit = BLACK; body(k, {
    sh: [44, -162], wa: [44, -108], hi: [34, -68], hy: -176, arm: [24, 27, 112], leg: [30, 24, 30], c: WHITE, armC: [suit, suit, c], legC: [WHITE, suit, c], hand: 'claw', foot: 'claw', bend: 6,
    back: () => { for (const [x, y, tx, ty] of [[-22, -176, -56, -226], [-42, -146, -88, -176], [-46, -112, -88, -122]]) spike(g, c, 32, x, y, tx, ty); },
    chest: () => { poly(g, suit, -60, -180, -10, -180, -22, -40, -60, -40); poly(g, suit, 36, -180, 70, -180, 70, -40, 40, -40); },
    deco: (_ex, _ey, hx, hy) => line(g, WHITE, 5, hx - 13, hy - 14, hx + 13, hy - 16),
    head: () => { for (const [x, y, tx, ty] of [[-12, -28, -34, -48], [10, -36, 6, -62], [-20, -2, -46, -4]]) spike(g, c, 18, x, y, tx, ty); form(g, c, [-24, -26, 14, -42, 52, -28, 66, -6, 54, 18, 10, 30, -22, 18]); for (const x of [-12, -4]) curve(g, WHITE, 4, x, -4, x - 6, 6, x, 16); mouth(k, 12, 4, 64, -2, 9 + k.cast * 8, '#ffffff', '#1a3a6a', 6); eyes(k, '#7dff4a', [[18, -16, 7.5, 6, 0.3], [44, -15, 7, 6, -0.3]], '#14161f'); },
    front: () => badge(g, 8, -88, 10),
  }); } },
  swampfire: { eyes: [6, -200], draw: (k) => { const { g, t } = k, c = '#2f8a30', red = '#e8342a', petal = (x: number, y: number, tx: number, ty: number) => { spike(g, red, 20, x, y, tx, ty); spike(g, '#ffd23c', 8, x, y, lerp(x, tx, 0.7), lerp(y, ty, 0.7)); }; body(k, {
    sh: [40, -166], wa: [21, -112], hi: [23, -82], hy: -198, arm: [19, 19, 80], leg: [23, 18, 25], c, armC: [c, BLACK, '#f8b830'], legC: [c, BLACK, c], hand: 'claw', foot: 'claw',
    back: () => { for (const s of [-1, 1]) { petal(s * 30, -166, s * 70, -192); petal(s * 34, -156, s * 72, -160); } },
    chest: () => { soft(g, BLACK, -30, -180, 34, -180, 12, -140, 14, -100, -6, -100, -8, -140); line(g, '#6ac040', 3, -26, -140, -14, -110); },
    deco: (ex, ey, _hx, _hy, s) => { petal(ex, ey, ex + s * 26, ey - 18); petal(ex, ey + 8, ex + s * 22, ey + 2); },
    head: () => { for (const [x, y] of [[-34, -28], [-18, -56], [4, -72], [26, -54], [42, -26]]) petal(x * 0.35 + 2, -12, x + sin(t * 5 + x) * 2, y); form(g, red, [-22, -20, 4, -30, 28, -20, 28, 10, 8, 32, -16, 12]); soft(g, '#ffd23c', 0, 2, 14, 2, 20, 18, 8, 30, -6, 18); eyes(k, '#8cff4a', [[-4, -6, 7, 5, 0.35], [18, -6, 6.5, 5, -0.35]], '#14161f'); mouth(k, 0, 15, 17, 14, 5); },
    front: () => { for (const s of [-1, 1]) spike(g, '#6ac040', 14, s * 22, -44, s * 42, -58); badge(g, 2, -146); },
  }); } },
  echoecho: { eyes: [8, -152], size: 0.72, draw: (k) => { const { g, t, cast } = k, c = '#e8ecee'; body(k, {
    sh: [21, -106], wa: [25, -74], hi: [26, -46], hy: -150, arm: [13, 15, 56], leg: [19, 21, 16], c, armC: [c, c, c], legC: [c, c, c], foot: 'boot',
    back: () => { form(g, '#c0c8cc', [-46, -112, -18, -112, -18, -62, -46, -62], true); curve(g, '#c0c8cc', 6, -34, -110, -60, -132, -44, -150); if (cast) for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; ring(g, alpha('#8cff5a', (1 - p) * cast * 0.8), 5, 30, -150, 30 + p * 90, 24 + p * 70, -0.9, 0.9); } },
    deco: (_ex, _ey, hx, hy) => { oval(g, '#2a7a24', hx, hy - 2, 6); oval(g, '#8cff5a', hx, hy - 2, 4); },
    head: () => { form(g, '#8a949c', [-60, -18, -40, -20, -40, 14, -60, 12], true); form(g, c, [-48, -34, -10, -46, 30, -46, 60, -32, 58, 22, 26, 34, -20, 34, -48, 22]); form(g, '#8a949c', [50, -20, 66, -18, 66, 10, 50, 12], true); curve(g, '#8a949c', 7, -48, -20, 6, -64, 58, -20); eyes(k, '#6af03c', [[-10, -9, 12, 6, 0.3], [32, -10, 11, 6, -0.3]], '', '#2a3036'); mouth(k, -14, 10, 38, 8, 7 + cast * 9, '', '#2f9a2a'); for (let i = 0; i < 4; i++) line(g, '#8cff5a', 2, 0 + i * 8, 11, i * 8, 16 + cast * 7); },
    front: () => badge(g, 5, -84, 9),
  }); } },
  humungousaur: { eyes: [14, -212], size: 1.26, draw: (k) => { const { g, t } = k, c = '#96602e', skin = '#e0bc80'; body(k, {
    sh: [58, -174], wa: [46, -116], hi: [38, -74], hy: -204, arm: [32, 34, 96], leg: [38, 32, 34], c: skin, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw',
    back: () => { tail(g, c, 54, -20, -78, -84, -44, -134 + sin(t * 2) * 8, -12, 0.12); for (const s of [-1, 1]) oval(g, c, s * 46, -170, 27, 24); },
    chest: () => { poly(g, c, -80, -196, -42, -196, -40, -40, -80, -40); poly(g, c, 54, -190, 90, -190, 80, -40, 46, -60); curve(g, dark(skin, 0.25), 3, -36, -134, -14, -118, 6, -134); curve(g, dark(skin, 0.25), 3, 8, -134, 28, -118, 48, -136); for (const y of [-108, -94]) curve(g, dark(skin, 0.2), 2.6, -28, y, 4, y + 6, 40, y); poly(g, BLACK, -50, -82, 50, -82, 50, -40, -50, -40); line(g, WHITE, 6, -50, -82, 50, -82); },
    head: () => { form(g, c, [-28, -20, -6, -40, 26, -36, 46, -14, 50, 4, 24, 14, -24, 20]); form(g, skin, [-14, 8, 20, 10, 50, 2, 46, 18, 16, 28, -14, 24]); line(g, dark(c, 0.6), 3.4, 4, 10, 30, 10, 48, 3); oval(g, dark(c, 0.6), 42, -8, 2.6); line(g, dark(c), 5, -4, -21, 14, -15); line(g, dark(c), 5, 24, -15, 38, -20); eyes(k, '#7dff4a', [[5, -11, 6.5, 4.5, 0.3], [29, -11, 6, 4.5, -0.3]], '#14161f'); },
    front: () => badge(g, 4, -148, 11),
  }); } },
  jetray: { eyes: [10, -204], draw: (k) => { const { g, t, cast } = k, c = '#d0262e', y = '#ffd02c'; body(k, {
    sh: [30, -160], wa: [19, -112], hi: [19, -82], hy: -198, arm: [14, 12, 92], leg: [18, 12, 26], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw',
    back: () => { tail(g, c, 18, -6, -82, -56, -52, -90 + sin(t * 3) * 8, -78, 0.15); const w = sin(t * 3) * 6; for (const d of [-1, 1]) wing(g, y, 0.95, '#c08a10', d * 16, -158, d * (100 + cast * 14), -136 + w, d * 82, -116, d * 66, -84 + w, d * 44, -88, d * 34, -62 + w, d * 12, -74); },
    chest: () => { veins(g, '#14161f', 7, [-28, -168, -14, -152, -20, -144, 0, -132], [30, -168, 18, -152, 24, -144, 6, -132]); for (const yy of [-122, -114, -106]) line(g, dark(c), 2.4, -18, yy, -8, yy + 3); },
    head: () => { for (const s of [0, 1]) { curve(g, y, 9, 10 + s * 9, -10, -2 + s * 22, -36, -8 + s * 34, -64); curve(g, pale(y, 0.4), 3, 11 + s * 9, -12, s * 22, -36, -7 + s * 34, -60); } form(g, c, [-26, -24, 4, -38, 30, -22, 40, 2, 20, 24, -14, 26]); soft(g, y, 10, -14, 26, -16, 46, 4, 26, 12, 14, 4); eyes(k, '#8cff4a', [[-3, -9, 8, 5.5, 0.35], [26, -8, 6.5, 5.5, -0.35]], '', '#14161f'); curve(g, '#14161f', 3.4, 4, 16, 18, 20, 34, 10); },
    front: () => badge(g, 3, -138),
  }); } },
  bigchill: { eyes: [6, -196], draw: (k) => { const { g, t, cast } = k, c = '#2c78e0', ice = '#7ce4ff', navy = '#1a3468', f = sin(t * 2.4) * 0.1 + cast * 0.1; g.save(); g.translate(0, -10 + sin(t * 2.4) * 5); body(k, {
    sh: [27, -160], wa: [16, -112], hi: [18, -82], hy: -192, arm: [13, 11, 72], leg: [16, 12, 24], c, armC: ['#1c2130', ice, BLACK], legC: ['#1c2130', ice, BLACK], hand: 'claw', foot: 'claw',
    back: () => { for (const s of [-1, 1]) at(g, 0, -150, s * -f, s, 1, () => { wing(g, navy, 1, '#0e1628', 6, 14, 34, 20, 100, 60, 78, 34, 82, 86, 54, 60, 50, 96, 20, 50); wing(g, navy, 1, '#0e1628', 8, 6, 52, -78, 118, -108, 110, -40, 122, 2, 86, -6, 78, 26, 40, 14); for (const [x, y] of [[70, -58], [88, -30], [62, -16], [56, 46]]) soft(g, ice, x - 9, y, x, y - 9, x + 10, y, x, y + 9); }); shine(g, () => glow(g, '#58c8ff', 0, -140, 120, 0.3)); },
    chest: () => { soft(g, '#1c2130', -34, -170, -14, -160, -14, -84, -34, -80); soft(g, '#1c2130', 34, -170, 22, -150, 20, -84, 36, -80); for (const y of [-132, -120]) line(g, dark(c), 2.6, -10, y, 14, y); },
    head: () => { for (const s of [-1, 1]) curve(g, navy, 9, 4 + s * 12, -20, 4 + s * 30, -44, 4 + s * 24, -76); form(g, '#1c2130', [-26, -20, 4, -36, 30, -20, 28, 16, 8, 32, -20, 18]); soft(g, c, -14, -18, 6, -26, 24, -18, 24, 8, 8, 28, -10, 10); poly(g, '#0e1220', 2, -4, 12, -4, 8, 12); eyes(k, '#8cff4a', [[-6, -7, 9, 7, 0.4], [20, -7, 8, 7, -0.4]]); line(g, '#0e1220', 4, 0, 15, 16, 15); },
    front: () => badge(g, 4, -144, 8),
  }); g.restore(); } },
  chromastone: { eyes: [8, -204], size: 1.04, draw: (k) => { const { g, t } = k, c = '#5a48a8', m = '#f0389a'; body(k, {
    sh: [44, -168], wa: [25, -112], hi: [26, -80], hy: -202, arm: [22, 22, 80], leg: [26, 24, 25], c, armC: [c, m, m], legC: [c, c, c], hand: 'block', foot: 'block', hard: true,
    back: () => crystals(g, m, [[17, -30, -160, -56, -216], [14, -38, -142, -78, -178], [14, -36, -122, -74, -136], [17, 32, -160, 58, -216], [14, 38, -142, 76, -178]]),
    chest: () => { for (const [x, y] of [[-26, -130], [20, -110], [-12, -96], [34, -138]]) oval(g, dark(c), x, y, 4); line(g, dark(c), 3, -40, -120, 0, -112, 40, -120); },
    head: () => { spike(g, m, 18, 4, -28, 4, -70); form(g, m, [-22, -14, 6, -34, 30, -14, 28, 16, 8, 32, -18, 16], true); form(g, c, [-28, 14, -26, -26, 4, -44, 34, -26, 34, 14, 26, 0, 24, -18, 4, -28, -14, -16, -16, 2], true); oval(g, '#14161f', 8, -5, 13, 11); if (!k.closed) { oval(g, '#6aff4a', 8, -5, 10, 8.5); oval(g, '#e0ffd0', 11, -7, 4); } line(g, dark(m, 0.6), 3, -2, 17, 18, 17); },
    front: () => { crystals(g, m, [[13, -22, -150, -26, -180], [13, 27, -150, 30, -180]]); badge(g, 3, -138); shine(g, () => glow(g, `#${['ff4aa0', '4affd0', 'ffe04a'][floor(t * 3) % 3]}`, 3, -138, 60, 0.18 + k.guard * 0.4 + k.cast * 0.4)); },
  }); } },
  brainstorm: { eyes: [14, -126], size: 0.98, draw: (k) => { const { g, t, cast } = k, c = '#cf5a20', open = 0.16 + cast * 0.5; g.save(); g.translate(0, sin(t * 2.2) * 2);
    for (const [x, m] of [[-34, -1], [-18, -1], [-4, -1], [12, 1], [28, 1], [42, 1]]) { const fx = x * 1.55 + m * 14; seg(g, dark(c, 0.12), 13, x, -64, fx + m * 6, -44); spike(g, c, 13, fx + m * 6, -46, fx, 0); }
    form(g, c, [-46, -92, -20, -104, 40, -104, 60, -88, 44, -50, 0, -40, -38, -52]); line(g, '#8a94a0', 9, -36, -66, 0, -58, 48, -68); badge(g, 8, -62, 9);
    at(g, 6, -136, 0, 1, 1, () => { if (open > 0.2) { oval(g, '#c0407a', 0, -34, 50, 34); oval(g, '#ff9ac8', 2, -37, 45, 29); for (let i = 0; i < 6; i++) curve(g, '#d05a94', 4, -34 + i * 13, -20, -44 + i * 15, -40, -26 + i * 11, -58); shine(g, () => { glow(g, '#ffe870', 0, -50, 90, cast * 0.7); zap(g, '#fff6b0', 3, -20, -60, -50, -112, floor(t * 15), 0.4, 1); zap(g, '#fff6b0', 3, 20, -60, 50, -110, floor(t * 15) + 5, 0.4, 1); }); }
      at(g, -60, -4, -open, 1, 1, () => form(g, c, [0, 10, -10, -30, 14, -62, 60, -70, 60, -8, 30, 8])); at(g, 66, -4, open, 1, 1, () => form(g, dark(c, 0.08), [0, 10, 10, -30, -12, -62, -66, -70, -66, -8, -30, 8]));
      form(g, c, [-70, -12, -30, -24, 30, -24, 76, -12, 68, 26, 30, 42, -20, 42, -60, 26]); for (const s of [-1, 1]) spike(g, c, 14, 4 + s * 62, 6, 4 + s * 88, -12); eyes(k, '#8cff4a', [[-14, 1, 12, 6.5, 0.35], [28, 1, 11, 6.5, -0.35]], '#14161f'); mouth(k, -10, 24, 32, 22, 8, '#ffffff', '#14161f', 7); });
    for (const s of [-1, 1]) { const px = s > 0 ? 82 + cast * 10 : -70, py = s > 0 ? -84 - cast * 60 : -70; seg(g, c, 15, s * 44, -88, (s * 44 + px) / 2 + s * 12, -66); seg(g, c, 13, (s * 44 + px) / 2 + s * 12, -66, px, py); at(g, px, py, s > 0 ? -0.6 : -2.2, 1.1, 1.1, () => { form(g, c, [-8, -4, 2, -18, 30, -14, 36, -2, 16, -6, 6, 0]); form(g, c, [-8, -4, 6, 0, 16, 6, 34, 4, 28, 14, 2, 16]); }); }
    g.restore();
  } },
  spidermonkey: { eyes: [8, -186], size: 0.9, draw: (k) => { const { g, t } = k, c = '#3f74dc', d = '#1c2c5c'; body(k, {
    sh: [31, -150], wa: [21, -104], hi: [23, -76], hy: -184, arm: [17, 15, 74], leg: [23, 15, 28], c: d, armC: [c, c, d], legC: [c, c, d], hand: 'claw', foot: 'claw', bend: 12, second: 28,
    back: () => { tail(g, c, 17, -10, -78, -74, -40, -86, -128, 0.7); curve(g, c, 11, -86, -128, -90, -176, -56 + sin(t * 2) * 6, -170); curve(g, d, 12, -87, -138, -89, -148, -86, -156); },
    chest: () => { soft(g, c, -40, -166, -18, -160, -20, -100, -34, -90); soft(g, c, 40, -166, 28, -150, 26, -100, 38, -90); },
    head: () => { for (let i = 0; i < 7; i++) { const a = PI * 0.82 + i * 0.28 * PI; spike(g, c, 20, 3 + cos(a) * 24, -2 + sin(a) * 24, 3 + cos(a) * 45, -2 + sin(a) * 43); } oval(g, c, 3, -3, 32, 32); oval(g, d, 7, 2, 23, 23); oval(g, pale(d, 0.18), 10, 12, 14, 9); eyes(k, '#8cff4a', [[-3, -6, 6.5, 6.5], [19, -6, 6, 6.5], [1, -18, 4, 4], [15, -18, 3.8, 4]], '#14161f', '#0a0d12'); mouth(k, 3, 13, 18, 12, 4); },
    front: () => badge(g, 3, -128, 8),
  }); } },
  goop: { eyes: [8, -196], draw: (k) => { const { g, t } = k, c = '#86e02c', d = '#4aa818'; const by = -268 + sin(t * 3) * 4; shine(g, () => { g.fillStyle = 'rgba(140,255,80,.14)'; g.beginPath(); g.moveTo(-6, by); g.lineTo(16, by); g.lineTo(60, 0); g.lineTo(-54, 0); g.fill(); }); g.save(); g.globalAlpha *= 0.93; body(k, {
    sh: [33, -160], wa: [22, -108], hi: [24, -76], hy: -192, arm: [18, 22, 84], leg: [22, 30, 24], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'boot',
    back: () => { for (const s of [-1, 1]) spike(g, c, 18, s * 26, -160, s * 40, -200 + sin(t * 3 + s) * 5); for (let i = 0; i < 5; i++) { const p = (t * 0.6 + i * 0.21) % 1; oval(g, alpha(c, 1 - p), -44 + i * 22, -90 + p * 88, 5, 7); } },
    chest: () => { soft(g, alpha(d, 0.75), -16, -156, 18, -156, 16, -112, 12, -80, -10, -80, -14, -116); oval(g, '#e0ffa8', 24, -148, 4, 9, 0.4); },
    head: () => { form(g, c, [-24, 26, -26, -16, -14, -40, 4, -78 + sin(t * 4) * 4, 20, -40, 30, -14, 26, 18, 10, 32]); soft(g, alpha(d, 0.7), -12, 18, -10, -18, 6, -44, 20, -16, 18, 14, 6, 22); eyes(k, '#d8ff70', [[-3, -5, 8, 5, 0.45], [20, -5, 7, 5, -0.45]], '', '#1f5a10'); oval(g, '#e8ffb8', 14, -34, 3, 7, 0.4); },
    front: () => badge(g, 4, -140, 8),
  }); g.restore(); oval(g, '#2a3038', 5, by, 24, 7); oval(g, '#7a8894', 5, by - 3, 20, 5); oval(g, '#46505c', 5, by - 7, 9, 6); oval(g, '#8cff4a', 5, by + 4, 7, 3); } },
  alienx: { eyes: [6, -204], size: 1.06, draw: (k) => { const { g, t } = k, c = '#10142a', edge = '#d8ecff', stars = (n: number, x: number, y: number, w: number, h: number) => { for (let i = 0; i < n; i++) oval(g, alpha('#ffffff', 0.45 + 0.55 * Math.abs(sin(t * 1.5 + i * 2))), x + (rnd(i, x) - 0.5) * w, y + (rnd(i, y) - 0.5) * h, 0.8 + rnd(i, 3) * 1.5); }; body(k, {
    sh: [44, -168], wa: [26, -112], hi: [25, -80], hy: -202, arm: [22, 19, 80], leg: [25, 20, 25], c, armC: [c, c, WHITE], legC: [c, c, c], foot: 'boot',
    back: () => { shine(g, () => { glow(g, '#7a9cff', 0, -140, 170, 0.45); for (let i = 0; i < 16; i++) { const a = t * 0.3 + i * 0.4; oval(g, '#ffffff', cos(a) * (80 + (i % 4) * 14), -130 + sin(a) * (100 + (i % 3) * 12), 1.6); } }); },
    chest: () => stars(34, 0, -122, 88, 110), deco: (ex, ey, hx, hy) => stars(9, (ex + hx) / 2, (ey + hy) / 2, 20, 50),
    head: () => { for (const [x, tx, ty] of [[-10, -26, -70], [6, 6, -78], [20, 38, -68]]) spike(g, c, 11, x, -26, tx, ty); form(g, c, [-24, -22, 4, -36, 30, -22, 30, 12, 8, 34, -18, 14]); curve(g, edge, 3, -22, -20, 4, -38, 29, -20); curve(g, edge, 2.4, -20, 14, 6, 38, 29, 12); stars(9, 4, -4, 44, 52); shine(g, () => { glow(g, '#6aff4a', -3, -5, 18, 0.7); glow(g, '#6aff4a', 19, -5, 18, 0.7); }); eyes(k, '#7dff4a', [[-3, -5, 8, 5, 0.4], [19, -5, 7.5, 5, -0.4]], '', '#10142a'); },
    front: () => { line(g, edge, 2, -44, -166, -28, -112, -26, -78); line(g, edge, 2, 46, -166, 30, -112, 28, -78); stars(16, 0, -44, 60, 70); badge(g, 3, -146, 9); },
  }); } },
  lodestar: { eyes: [6, -200], draw: (k) => { const { g, t } = k, c = '#2e2a28', y = '#f0a828'; body(k, {
    sh: [42, -160], wa: [20, -108], hi: [20, -80], hy: -198 + sin(t * 2.6) * 4, arm: [17, 16, 82], leg: [21, 15, 26], c, armC: [c, c, y], legC: [c, c, y], hand: 'pincer', foot: 'claw',
    back: () => { for (const s of [-1, 1]) form(g, s < 0 ? c : y, [s * 12, -150, s * 52, -158, s * 48, -200, s * 24, -246, s * 34, -200, s * 24, -172]); shine(g, () => glow(g, '#d8f4ff', 4, -200, 54, 0.8)); },
    chest: () => { poly(g, y, -26, -168, 28, -168, 12, -134, 16, -108, 2, -92, -10, -108, -8, -134); veins(g, c, 4, [-18, -152, 0, -140, 20, -152]); },
    head: () => { hoop(g, alpha('#e8faff', 0.75), 3.4, 3, -2, 29, 31); form(g, '#8a96a0', [-15, -16, 4, -26, 22, -16, 21, 6, 12, 24, -4, 24, -14, 6], true); poly(g, y, -11, -18, 4, -26, 19, -18, 4, -14); eyes(k, '#8cff4a', [[-3, -4, 5.5, 4, 0.35], [13, -4, 5, 4, -0.35]]); for (const x of [0, 5, 10]) line(g, '#2a3038', 2.4, x, 10, x, 18); },
    front: () => { if (k.cast || k.guard) for (let i = 0; i < 3; i++) { const p = (t * 1.4 + i / 3) % 1; ring(g, alpha('#a8e8ff', (1 - p) * 0.8), 3, 60, -150, 14 + p * 46); } badge(g, 2, -124, 8); },
  }); } },
  rath: { eyes: [10, -206], size: 1.12, draw: (k) => { const { g } = k, c = '#f47c20'; body(k, {
    sh: [54, -174], wa: [34, -114], hi: [30, -80], hy: -204, arm: [29, 29, 84], leg: [31, 25, 28], c, armC: [c, c, WHITE], legC: [c, c, WHITE], foot: 'claw',
    chest: () => { soft(g, WHITE, -26, -190, 34, -190, 34, -140, 22, -70, -14, -70, -26, -140); for (const [y, l] of [[-156, 22], [-138, 18], [-118, 14]]) { poly(g, '#14161f', -64, y - 5, -64 + l + 14, y, -64, y + 6); poly(g, '#14161f', 66, y - 5, 66 - l - 6, y, 66, y + 6); } curve(g, '#b8bcc0', 3, -20, -134, -4, -124, 6, -136); curve(g, '#b8bcc0', 3, 8, -136, 20, -124, 34, -134); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0.15, 0.4]) line(g, '#14161f', 6, lerp(ex, hx, p) + s * 13, lerp(ey, hy, p), lerp(ex, hx, p) - s * 1, lerp(ey, hy, p) + 5); const a = Math.atan2(hy - ey, hx - ex); spike(g, '#14161f', 11, hx, hy - 6, hx + cos(a - 0.35) * 40, hy - 6 + sin(a - 0.35) * 40); },
    head: () => { for (const x of [-20, 24]) { spike(g, c, 20, x, -24, x * 1.3, -54); spike(g, '#ffd8b0', 9, x, -26, x * 1.25, -44); } form(g, c, [-30, -22, 4, -38, 36, -22, 38, 6, 20, 26, -14, 26, -30, 8]); soft(g, WHITE, -6, 0, 26, -2, 40, 8, 30, 32, 0, 34, -14, 16); for (const [x, w] of [[-6, -10], [6, 6], [18, 20]]) poly(g, '#14161f', x - 4, -38, x + 5, -38, w + 2, -20); for (const y of [-6, 6]) poly(g, '#14161f', -30, y - 4, -14, y, -30, y + 4); oval(g, '#c04a4a', 17, 0, 6, 4); mouth(k, 0, 10, 34, 8, 9 + k.cast * 7, '#ffffff', '#5a1420', 5); eyes(k, '#8cff4a', [[-1, -9, 8, 5, 0.4], [27, -9, 7, 5, -0.4]], '#14161f'); },
    front: () => badge(g, 4, -150, 10),
  }); } },
  nanomech: { eyes: [8, -190], size: 0.68, draw: (k) => { const { g, t } = k, c = '#9aa6b0', f = sin(t * 30) * 0.12; g.save(); g.translate(0, -26 + sin(t * 4) * 6); body(k, {
    sh: [28, -154], wa: [15, -110], hi: [17, -84], hy: -188, arm: [13, 11, 72], leg: [16, 11, 18], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'point', hard: true,
    back: () => { for (const s of [-1, 1]) at(g, 0, -146, s * f, s, 1, () => { wing(g, '#6af03c', 0.75, '#2a6a1c', 6, 0, 60, -84, 122, -110, 118, -70, 66, -34); wing(g, '#6af03c', 0.65, '#2a6a1c', 6, 8, 74, -20, 108, 6, 92, 22, 40, 24); }); },
    chest: () => veins(g, '#5af03c', 3.6, [-20, -150, -8, -136, -8, -112, -14, -92], [24, -150, 12, -136, 12, -112, 16, -92]),
    deco: (ex, ey, hx, hy) => line(g, '#5af03c', 3, ex, ey, hx, hy),
    head: () => { spike(g, c, 20, 3, -20, -12, -60); form(g, c, [-24, -14, 4, -34, 30, -14, 26, 14, 6, 34, -18, 14], true); oval(g, '#14161f', 7, -5, 15, 13); if (!k.closed) { oval(g, '#5af03c', 7, -5, 11.5, 10); oval(g, '#e0ffd0', 11, -8, 4); } veins(g, '#5af03c', 2.6, [-16, 10, 0, 16, 6, 28]); },
    front: () => badge(g, 2, -128, 8),
  }); g.restore(); } },
  ...MORE,
};

/** Draws an alien with the poses of a human fighter. */
export function drawAlien(g: Ctx, name: string, t: number, pose: { cast?: number; guard?: number; hurt?: number; win?: number; down?: number; light?: string }) {
  const { cast = 0, guard = 0, hurt = 0, win = 0, down = 0, light } = pose, alien = ALIENS[name], s = alien.size ?? 1;
  oval(g, 'rgba(0,0,0,.55)', 0, 2, 62 * s, 7);
  g.save();
  if (down) { g.translate(-60 * down, -10 * down); g.rotate((-PI / 2) * (down < 0.5 ? 2 * down * down : 1 - 2 * (1 - down) ** 2) * 0.96); }
  g.translate(-hurt * 12 + cast * 5, 0); g.rotate(-hurt * 0.14 + cast * 0.05 - guard * 0.04); g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round';
  alien.draw({ g, t, cast, guard, hurt, win, closed: Math.max(down, hurt) > 0.5 || t % 3.6 < 0.12 });
  if (light) shine(g, () => glow(g, light, 100 / Math.max(1, s), -160, 44 + sin(t * 18) * 7, Math.max(cast, guard) * 0.9));
  g.restore();
}
