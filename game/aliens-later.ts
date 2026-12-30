import type { Alien } from './aliens.ts';
import { badge, BLACK, body, bolt, dark, eyes, form, GREEN, mouth, pale, seg, shine, soft, spike, tail, WHITE, wing } from './creature.ts';
import { alpha, at, type Ctx, cos, curve, floor, glow, lerp, line, oval, PI, poly, ring, rnd, sin, TAU, zap } from './draw.ts';

/** Bubbling green energy behind glass. */
const brew = (g: Ctx, t: number, x: number, y: number, rx: number, ry: number) => {
  oval(g, '#1c3a14', x, y, rx + 3, ry + 3); oval(g, '#8cf03c', x, y, rx, ry);
  for (let i = 0; i < 5; i++) { const a = i * 1.9 + t * 0.9; oval(g, '#3f9a24', x + cos(a) * rx * 0.5, y + sin(a * 1.3) * ry * 0.55, rx * (0.16 + rnd(i, 4) * 0.14)); }
  oval(g, alpha('#ffffff', 0.7), x + rx * 0.35, y - ry * 0.45, rx * 0.2, ry * 0.14, 0.5); shine(g, () => glow(g, '#7dff3c', x, y, rx * 2, 0.35));
};
const belt = (g: Ctx, y: number, w: number, c = GREEN) => { line(g, c, 12, -w, y, w, y); line(g, WHITE, 5, -w, y, w, y); };

/** The aliens of the later series, and the one who hunts them all. */
export const MORE: Record<string, Alien> = {
  waterhazard: { eyes: [10, -200], draw: (k) => { const { g } = k, c = '#c8342c', sand = '#e4cfa4'; body(k, {
    sh: [46, -168], wa: [26, -112], hi: [27, -80], hy: -196, arm: [23, 25, 80], leg: [26, 23, 26], c, armC: [c, sand, sand], legC: [sand, c, c], hand: 'claw', foot: 'claw',
    back: () => { for (const s of [-1, 1]) form(g, c, [s * 26, -190, s * 66, -184, s * 70, -146, s * 34, -148]); },
    chest: () => { for (const y of [-140, -124, -108, -92]) curve(g, dark(c), 3, -34, y, 2, y + 9, 40, y); soft(g, sand, -12, -108, 16, -108, 18, -66, -14, -66); },
    deco: (ex, ey, hx, hy) => { form(g, c, [ex - 14, ey - 4, ex + 14, ey - 6, lerp(ex, hx, 0.7) + 15, lerp(ey, hy, 0.7), lerp(ex, hx, 0.7) - 13, lerp(ey, hy, 0.7) + 4]); oval(g, '#14161f', hx + 1, hy, 5); oval(g, '#5fd8ff', hx + 1, hy, 3); },
    head: () => { form(g, sand, [-20, -2, 24, -4, 40, 8, 16, 24, -14, 22]); form(g, c, [-34, -2, -26, -34, 6, -46, 40, -28, 54, -2, 20, -8]); form(g, c, [-28, 14, 10, 18, 48, 12, 30, 34, -8, 36]); for (const x of [-12, 4, 20]) curve(g, dark(c), 2.6, x, -36, x + 2, -22, x + 6, -10); eyes(k, '#8cff4a', [[2, 4, 7, 4.5, 0.3], [25, 4, 6, 4.5, -0.3]], '#14161f'); },
    front: () => badge(g, 3, -146),
  }); } },
  terraspin: { eyes: [6, -196], size: 1.05, draw: (k) => { const { g, t, cast } = k, c = '#9cb054', shell = '#5c6428'; body(k, {
    sh: [50, -168], wa: [62, -116], hi: [44, -62], hy: -186, arm: [30, 38, 96], leg: [32, 32, 26], c: shell, armC: [c, c, c], legC: [c, c, c], hand: 'none', foot: 'boot',
    chest: () => { oval(g, '#8a9040', 2, -116, 52, 54); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8 + cast * t * 7; g.fillStyle = '#1c2010'; g.beginPath(); g.ellipse(2 + cos(a) * 33, -116 + sin(a) * 34, 14, 9, a, 0, TAU); g.fill(); } },
    deco: (ex, ey, hx, hy, s) => { form(g, c, [ex - 18, ey - 14, ex + 18, ey - 16, lerp(ex, hx, 1.05) + 14, lerp(ey, hy, 1.05), hx + s * 4, hy + 24, lerp(ex, hx, 1) - 18, hy]); for (const d of [-7, 1, 9]) oval(g, '#2a3014', hx + d, hy + 4, 3, 5); },
    head: () => { form(g, c, [-24, -20, 4, -30, 28, -20, 32, 4, 12, 18, -14, 16]); curve(g, dark(c, 0.5), 3, -4, 8, 12, 14, 28, 6); for (const [x, m] of [[-6, -1], [20, 1]]) poly(g, '#14161f', x - 9, -2, x + 9, -2, x + m * 8, 12); eyes(k, '#7dff4a', [[-5, -7, 8, 5.5, 0.35], [19, -7, 7, 5.5, -0.35]], '#14161f'); },
    front: () => badge(g, 2, -116, 10),
  }); if (cast) for (let i = 0; i < 4; i++) ring(g, alpha('#d8fff0', cast * 0.5), 3, 84 + i * 16, -150, 10 + i * 5, 24 + i * 10, t * 8, t * 8 + 4); } },
  nrg: { eyes: [6, -200], size: 1.1, draw: (k) => { const { g, t } = k, c = '#5a7a6c', hot = 0.7 + 0.3 * sin(t * 6); body(k, {
    sh: [58, -172], wa: [52, -116], hi: [42, -74], hy: -194, arm: [31, 34, 80], leg: [35, 34, 28], c, armC: [c, c, dark(c, 0.15)], legC: [c, c, dark(c, 0.15)], foot: 'boot',
    chest: () => { line(g, dark(c), 5, -56, -150, 2, -128); line(g, dark(c), 5, 56, -100, 2, -128); for (const [x, y] of [[-38, -110], [40, -150]]) bolt(g, '#a8bab0', 5, x, y); },
    deco: (ex, ey, hx, hy) => { for (const p of [0.2, 0.7]) { const [x, y] = [lerp(ex, hx, p), lerp(ey, hy, p)]; line(g, dark(c, 0.55), 5, x - 17, y + 2, x + 17, y - 2); bolt(g, '#a8bab0', 3.4, x + 4, y - 7); } },
    head: () => { g.lineCap = 'butt'; ring(g, dark(c, 0.2), 8, 4, -38, 17, 17, PI, TAU); form(g, c, [-36, -30, 42, -34, 46, 24, 26, 36, -24, 36, -38, 24]); form(g, dark(c, 0.35), [-22, -20, 34, -23, 34, 12, -20, 14], true); shine(g, () => glow(g, '#ff4a1a', 7, -4, 56, 0.6 * hot)); for (const x of [-11, 6, 23]) { line(g, '#c01c0c', 10, x, -15, x, 6); line(g, '#ffb040', 5, x, -14, x, 5); } for (const x of [-30, 38]) bolt(g, '#a8bab0', 4.5, x, 22); },
    front: () => { for (const s of [-1, 1]) line(g, dark(c, 0.5), 5, s * 26 - 15, -34, s * 26 + 17, -35); badge(g, 2, -128, 12); },
  }); } },
  armodrillo: { eyes: [6, -204], size: 1.1, draw: (k) => { const { g, t, cast } = k, c = '#f4c820', steel = '#7c8694', jack = cast * sin(t * 40) * 5; body(k, {
    sh: [58, -174], wa: [30, -108], hi: [27, -76], hy: -200, arm: [32, 37, 100], leg: [23, 25, 24], c, armC: [c, c, steel], legC: ['#383f4c', c, c], hand: 'claw', foot: 'claw',
    back: () => { tail(g, steel, 26, -14, -78, -60, -50, -92, -18, 0.3); for (const s of [-1, 1]) { oval(g, dark(c), s * 52, -170, 25); oval(g, c, s * 52 + 3, -172, 21); } },
    chest: () => { line(g, dark(c), 4, 2, -176, 2, -128); curve(g, dark(c), 3, -46, -128, -10, -112, 2, -128); curve(g, dark(c), 3, 2, -128, 16, -112, 50, -128); poly(g, '#383f4c', -26, -112, 30, -112, 30, -84, -26, -84); for (const y of [-106, -96]) line(g, steel, 4, -22, y, 24, y); },
    deco: (ex, ey, hx, hy, s) => { form(g, steel, [ex - 9, ey - 26 - jack, ex + 9, ey - 26 - jack, ex + 9, ey + 2, ex - 9, ey + 2], true); for (const p of [0.25, 0.45, 0.65]) line(g, '#383f4c', 5, lerp(ex, hx, p) + s * 3, lerp(ey, hy, p), lerp(ex, hx, p) + s * 17, lerp(ey, hy, p) - 2); },
    head: () => { for (const s of [-1, 1]) spike(g, steel, 11, 4 + s * 16, -28, 4 + s * 22, -62); form(g, c, [-24, -26, 4, -40, 32, -26, 32, 12, 16, 34, -8, 34, -24, 12], true); poly(g, '#14161f', -16, -14, 24, -14, 24, -2, 11, 0, 11, 28, 0, 28, 0, 0, -16, -2); eyes(k, '#8cff4a', [[-7, -8, 7, 4, 0.2], [17, -8, 6.5, 4, -0.2]], '', ''); },
    front: () => badge(g, 2, -146, 10),
  }); } },
  ampfibian: { eyes: [10, -186], draw: (k) => { const { g, t } = k, c = '#4aa4f4', lit = '#c0ecff'; g.save(); g.translate(0, -12 + sin(t * 2.2) * 7); g.globalAlpha *= 0.95;
    const limb = (x: number, i: number) => { const w = sin(t * 2.6 + i) * 9; tail(g, c, 21, x * 0.5, -104, x * 1.5 + w, -64, x * 1.6 - w, -10, 0.5); curve(g, lit, 3, x * 0.7, -92, x * 1.4 + w, -60, x * 1.6 - w, -22); };
    [-44, -18, 14, 40].forEach(limb);
    const hx = lerp(56, 96, Math.max(k.cast, k.guard)), hy = lerp(-52, -158, Math.max(k.cast, k.guard)); tail(g, c, 21, 28, -128, 66, -120, hx, hy, 0.6); tail(g, c, 21, -26, -126, -62, -104, -66 + sin(t * 2) * 8, -48, 0.6);
    form(g, c, [-52, -104, -40, -136, 0, -148, 42, -138, 56, -104, 4, -82]); form(g, c, [-46, -134, -28, -186, 8, -238, 40, -190, 50, -134, 4, -112]);
    for (const [x, y, h] of [[-26, -146, 40], [-6, -160, 56], [32, -142, 34]]) curve(g, alpha(lit, 0.85), 4, x, y, x + 5, y - h * 0.5, x + 12, y - h);
    eyes(k, '#8cff5a', [[-6, -186, 9, 6, 0.55], [24, -186, 8, 6, -0.55]], '', '#144a90'); shine(g, () => { glow(g, '#5ab8ff', 0, -140, 120, 0.35); for (const i of [0, 1]) zap(g, '#d8f6ff', 2.4, -40 + i * 60, -110, -64 + i * 130, -40 - i * 60, floor(t * 13) + i, 0.4, 1); }); badge(g, 5, -142, 9); g.restore();
  } },
  fasttrack: { eyes: [6, -202], draw: (k) => { const { g, t, cast } = k, c = '#4488ec'; if (cast) shine(g, () => { for (let i = 0; i < 7; i++) line(g, alpha('#6ab0ff', cast * 0.5), 3, -50 - rnd(i, floor(t * 20)) * 60, -40 - i * 26, -150 - rnd(i, 2) * 60, -40 - i * 26); }); body(k, {
    sh: [29, -164], wa: [16, -112], hi: [19, -84], hy: -200, arm: [14, 14, 80], leg: [20, 14, 26], c: BLACK, armC: [BLACK, c, c], legC: [BLACK, c, c], hand: 'claw', foot: 'boot',
    chest: () => { poly(g, c, -26, -172, 30, -172, 10, -138, 18, -136, 0, -92, 4, -124, -8, -124); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0, 0.35]) spike(g, c, 10, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 16, lerp(ey, hy, p) - 24); },
    head: () => { form(g, c, [-24, -20, 4, -34, 30, -20, 28, 8, 8, 32, -14, 12]); for (const s of [-1, 1]) form(g, BLACK, [4 + s * 4, -4, 4 + s * 18, -20, 4 + s * 36, -58, 4 + s * 32, -8, 4 + s * 18, 8], true); poly(g, BLACK, 5, 6, 13, 6, 9, 12); eyes(k, '#8cff4a', [[-7, -5, 9, 6, 0.4], [20, -5, 8, 6, -0.4]], '', '#14161f'); curve(g, '#1a3a70', 2.6, 0, 18, 8, 21, 17, 17); },
    front: () => { for (const s of [-1, 1]) spike(g, c, 10, s * 22, -34, s * 34, -62); badge(g, 3, -146, 8); },
  }); } },
  clockwork: { eyes: [6, -200], size: 1.1, draw: (k) => { const { g, t, cast } = k, c = '#d09a2c', gear = (x: number, y: number, r: number, turn: number) => { for (let i = 0; i < 8; i++) { const a = turn + i * PI / 4; line(g, '#1f5a18', r * 0.34, x, y, x + cos(a) * r * 1.2, y + sin(a) * r * 1.2); } oval(g, '#1f5a18', x, y, r); oval(g, '#b8ff6a', x, y, r * 0.42); }; body(k, {
    sh: [58, -172], wa: [54, -114], hi: [40, -74], hy: -196, arm: [29, 34, 82], leg: [32, 36, 30], c, armC: [c, c, c], legC: [c, c, c], foot: 'boot',
    chest: () => { for (const s of [-1, 1]) line(g, '#14161f', 5, s * 50, -176, s * 34, -78); oval(g, '#14161f', 2, -124, 36, 38); oval(g, '#8cf04a', 2, -124, 31, 33); const turn = t * (1 + cast * 6); gear(-7, -132, 14, turn); gear(14, -112, 11, -turn * 1.3 + 0.3); },
    deco: (ex, ey, hx, hy) => { for (const p of [0.15, 0.75]) line(g, '#14161f', 4.5, lerp(ex, hx, p) - 17, lerp(ey, hy, p) + 2, lerp(ex, hx, p) + 17, lerp(ey, hy, p) - 2); bolt(g, '#f8d888', 4, lerp(ex, hx, 0.45), lerp(ey, hy, 0.45)); },
    head: () => { at(g, 4, -34, 0, cos(t * (1 + cast * 7)), 1, () => { line(g, dark(c), 8, 0, 0, 0, -14); form(g, c, [-40, -14, -36, -44, 0, -50, 36, -44, 40, -14], false); oval(g, '#14161f', -18, -29, 7); oval(g, '#14161f', 18, -29, 7); }); form(g, c, [-28, -24, 4, -36, 36, -24, 38, 22, -30, 22]); poly(g, '#14161f', -20, -14, 30, -16, 30, -1, -20, 1); eyes(k, '#8cff4a', [[-6, -7, 8, 4], [18, -8, 7, 4]], '', ''); for (let i = 0; i < 5; i++) line(g, '#14161f', 3, -6 + i * 6, 8, -6 + i * 6, 17); },
    front: () => badge(g, 2, -124, 8),
  }); } },
  chamalien: { eyes: [14, -196], draw: (k) => { const { g, t, guard } = k, c = '#a49cdc', spot = '#665ca0'; g.save(); g.globalAlpha *= 1 - guard * (0.35 + 0.2 * sin(t * 5)); body(k, {
    sh: [27, -154], wa: [22, -106], hi: [24, -70], hy: -190, arm: [13, 13, 70], leg: [22, 18, 24], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw', bend: 6,
    back: () => tail(g, c, 34, -8, -72, -70, -10, -104 + sin(t * 2.4) * 6, -58, 0.2, spot),
    chest: () => { for (const [x, y, r] of [[-20, -148, 7], [16, -130, 6], [-18, -116, 6], [20, -98, 7], [-12, -84, 6]]) oval(g, spot, x, y, r * 1.5, r, 0.4); },
    deco: (ex, ey, hx, hy) => { oval(g, spot, ex, ey - 12, 5, 4); oval(g, spot, lerp(ex, hx, 0.5), lerp(ey, hy, 0.5), 5, 4); },
    head: () => { form(g, c, [-30, -10, 10, -26, 58, -14, 62, 6, 26, 24, -20, 32]); mouth(k, 10, 10, 60, 2, 7 + k.cast * 9, '#ffffff', '#3a1a40', 7); form(g, '#1c2030', [-74, -52, -34, -34, 14, -40, 52, -18, 46, 0, 8, 2, -28, -4, -36, -18], true); if (!k.closed) for (const [x, y, col] of [[4, -16, '#4aa0ff'], [21, -18, '#7dff4a'], [37, -12, '#ff4a4a']] as const) { poly(g, col, x - 8, y + 6, x + 8, y + 6, x, y - 9); poly(g, pale(col, 0.7), x - 2, y + 2, x + 3, y + 2, x, y - 4); } },
    front: () => badge(g, 5, -132, 9),
  }); g.restore(); } },
  eatle: { eyes: [16, -186], size: 1.06, draw: (k) => { const { g, t, cast } = k, c = '#2c5a44', grey = '#98a4ac'; body(k, {
    sh: [52, -164], wa: [50, -112], hi: [36, -70], hy: -178, arm: [26, 25, 86], leg: [29, 24, 28], c: grey, armC: [c, grey, grey], legC: [grey, c, grey], hand: 'claw', foot: 'claw',
    back: () => { form(g, c, [-22, -196, -66, -170, -76, -116, -52, -66, -20, -80]); for (const y of [-160, -128, -98]) spike(g, c, 16, -62, y, -92, y - 12); },
    chest: () => { poly(g, GREEN, -60, -126, 60, -126, 50, -50, -50, -50); line(g, BLACK, 5, -60, -126, 60, -126); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0, 0.35]) spike(g, c, 12, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 22, lerp(ey, hy, p) - 12); },
    head: () => { seg(g, grey, 13, 14, -22, 24, -58); for (const s of [-1, 1]) curve(g, grey, 9, 24, -58, 24 + s * 22, -66, 24 + s * 18, -94); if (cast) shine(g, () => { glow(g, '#7dff4a', 24, -86, 50, cast); }); form(g, c, [-34, -4, -14, -30, 26, -34, 50, -16, 52, 4, 10, 6]); form(g, grey, [-26, 0, 20, -4, 56, 0, 52, 26, 14, 36, -22, 26]); const o = 13 + cast * 8; mouth(k, -10, 6, 54, 2, o, '#e8eef0', '#2f8a2a', 7); eyes(k, '#8cff4a', [[8, -14, 8, 5.5, 0.35], [36, -13, 7, 5.5, -0.35]], '#14161f'); },
    front: () => badge(g, 6, -98, 10),
  }); if (cast) shine(g, () => zap(g, '#b0ff8a', 3, 28, -270, 42, -240, floor(t * 14), 0.3, 1)); } },
  juryrigg: { eyes: [10, -166], size: 0.72, draw: (k) => { const { g, t } = k, c = '#d83450'; body(k, {
    sh: [24, -118], wa: [16, -86], hi: [19, -64], hy: -162, arm: [12, 12, 60], leg: [16, 12, 24], c: GREEN, armC: [GREEN, BLACK, c], legC: [BLACK, GREEN, c], hand: 'claw', foot: 'claw', bend: 10,
    back: () => { curve(g, dark(c, 0.3), 9, -8, -64, -64, -30, -72, -84); curve(g, c, 6, -8, -65, -63, -31, -71, -84); spike(g, c, 24, -72, -80, -78 + sin(t * 4) * 4, -112); },
    chest: () => poly(g, BLACK, -30, -96, 30, -96, 30, -50, -30, -50),
    head: () => { for (const s of [-1, 1]) { form(g, c, [4 + s * 26, -14, 4 + s * 82, -46, 4 + s * 66, -20, 4 + s * 78, -4, 4 + s * 56, 0, 4 + s * 26, 10], true); poly(g, dark(c, 0.3), 4 + s * 32, -8, 4 + s * 64, -30, 4 + s * 50, -4); } form(g, c, [-34, -24, 4, -42, 42, -24, 40, 10, 14, 34, -18, 26, -36, 6]); form(g, GREEN, [-36, -16, -24, -48, 8, -56, 36, -46, 44, -18, 4, -26], false); line(g, BLACK, 6, -34, -30, 42, -32); for (const x of [-8, 20]) { oval(g, '#c0c8cc', x, -38, 12); oval(g, '#8cf0c0', x, -38, 8.5); } eyes(k, '#8cff4a', [[-8, -6, 10, 7, 0.4], [24, -6, 9, 7, -0.4]], '#14161f'); mouth(k, -10, 16, 32, 12, 7, '#ffffff', '#4a1020', 6); form(g, c, [6, -4, 22, -6, 76, 16, 26, 14, 8, 12]); },
    front: () => { form(g, WHITE, [-14, -128, 20, -128, 14, -112, 12, -88, -2, -92, -6, -112]); badge(g, 3, -72, 8); },
  }); } },
  feedback: { eyes: [6, -200], draw: (k) => { const { g, t } = k, gold = '#e8b050', plug = (x: number, y: number, a: number) => at(g, x, y, a, 1, 1, () => { form(g, gold, [-6, -7, 14, -7, 14, 7, -6, 7], true); line(g, '#c8d0d8', 3, 14, -3, 23, -3); line(g, '#c8d0d8', 3, 14, 3, 23, 3); }); body(k, {
    sh: [33, -164], wa: [18, -112], hi: [20, -82], hy: -198, arm: [15, 14, 84], leg: [20, 14, 26], c: BLACK, armC: [BLACK, BLACK, gold], legC: [BLACK, BLACK, BLACK], hand: 'claw', foot: 'claw',
    back: () => { const w = sin(t * 2.6) * 8; tail(g, BLACK, 15, -6, -84, -66, -60, -88 + w, -112, 0.6); plug(-88 + w, -114, -1.8); for (const s of [-1, 1]) { curve(g, '#6a7490', 9, 4 + s * 8, -216, 4 + s * 60, -262 + w, 4 + s * 74, -150 + w * s); curve(g, BLACK, 6.500, 4 + s * 8, -216, 4 + s * 60, -262 + w, 4 + s * 74, -150 + w * s); plug(4 + s * 74, -150 + w * s, PI / 2); } shine(g, () => { if (k.guard || k.cast) zap(g, '#8cff6a', 3, -70, -150, 78, -150, floor(t * 15), 0.4, 2); }); },
    chest: () => soft(g, '#48c830', -14, -176, 24, -176, 14, -130, 10, -88, 0, -88, -8, -130),
    deco: (ex, ey) => { bolt(g, gold, 6, ex, ey - 26); bolt(g, gold, 5.5, ex, ey - 4); },
    head: () => { form(g, BLACK, [-24, -20, 4, -36, 30, -20, 32, 8, 12, 32, -16, 16]); oval(g, '#6a7490', 9, -7, 15, 12); oval(g, '#14161f', 9, -7, 13.5, 10.5); if (!k.closed) { oval(g, '#6af03c', 9, -7, 11.5, 8.5); oval(g, '#e0ffd0', 12, -9, 4, 3); } mouth(k, -4, 12, 24, 11, 6, '#ffffff', '#3a4660', 6); },
    front: () => { for (const s of [-1, 1]) bolt(g, gold, 6, s * 18, -80); badge(g, 4, -148, 8); },
  }); } },
  bloxx: { eyes: [14, -178], size: 1.04, draw: (k) => { const { g } = k, [r, y, b] = ['#d83434', '#f8cc28', '#3a6ad8'], stud = (x: number, yy: number, c: string) => { oval(g, dark(c), x, yy, 7.5); oval(g, pale(c, 0.12), x + 1, yy - 1, 5.6); }, brick = (x: number, yy: number, w: number, h: number, c: string, n = 1) => { form(g, c, [x - w / 2, yy - h / 2, x + w / 2, yy - h / 2, x + w / 2, yy + h / 2, x - w / 2, yy + h / 2], true); for (let i = 0; i < n; i++) stud(x + (i - (n - 1) / 2) * 20, yy, c); }; body(k, {
    sh: [54, -164], wa: [34, -112], hi: [27, -74], hy: -174, arm: [27, 34, 118], leg: [25, 27, 26], c: r, armC: [b, y, r], legC: [b, y, r], hand: 'none', foot: 'block', hard: true,
    back: () => { brick(-46, -170, 36, 34, b, 1); brick(-20, -188, 40, 24, r, 0); },
    chest: () => { poly(g, y, -20, -200, 26, -200, 26, -124, -20, -124); poly(g, b, -40, -112, 0, -112, 0, -80, -40, -80); line(g, '#14161f', 3, -60, -124, 60, -124); line(g, '#14161f', 3, 2, -124, 2, -60); },
    deco: (ex, ey, hx, hy) => { brick(ex, ey, 30, 22, b, 1); at(g, hx, hy, Math.atan2(hy - ey, hx - ex) - PI / 2, 1, 1, () => { brick(0, 0, 46, 48, r, 2); }); },
    head: () => { brick(4, -8, 58, 46, r, 0); brick(6, -34, 44, 14, y, 0); for (const x of [-6, 16]) oval(g, y, x, -43, 7, 4); brick(12, 12, 40, 20, y, 0); poly(g, '#14161f', -16, -18, 32, -18, 32, -4, -16, -4); eyes(k, '#8cff4a', [[-2, -11, 8, 5, 0.3], [22, -11, 7, 5, -0.3]], '', ''); line(g, '#14161f', 3.4, 0, 14, 28, 13); },
    front: () => badge(g, 3, -140, 10),
  }); } },
  gravattack: { eyes: [6, -168], size: 1.12, draw: (k) => { const { g, t, cast, guard } = k, c = '#a04a2a', hot = 0.7 + 0.3 * sin(t * 3); if (cast || guard) for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * 1.05; form(g, c, [cos(a) * 108 - 8, -120 + sin(a) * 34, cos(a) * 108, -132 + sin(a) * 34, cos(a) * 108 + 10, -118 + sin(a) * 34, cos(a) * 108, -108 + sin(a) * 34], true); } body(k, {
    sh: [62, -194], wa: [58, -120], hi: [38, -68], hy: -166, arm: [31, 38, 94], leg: [31, 27, 28], c, armC: [c, c, c], legC: [BLACK, c, '#d0a878'], foot: 'claw',
    back: () => { for (const [x, y, a] of [[-54, -190, -20], [-20, -204, -6], [24, -206, 6], [54, -192, 20]]) spike(g, c, 32, x, y, x + a, y - 20); },
    chest: () => { for (const [x, y, r] of [[-46, -176, 9], [44, -136, 8], [-42, -112, 7], [30, -196, 8]]) oval(g, dark(c, 0.35), x, y, r, r * 0.7); poly(g, BLACK, -60, -84, 60, -84, 60, -40, -60, -40); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0.1, 0.5]) spike(g, c, 20, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 27, lerp(ey, hy, p) - 7); },
    head: () => { const o = 14 + cast * 12; mouth(k, -34, 4, 44, 2, o, '#f0dcc0', '#401408', 8); eyes(k, '#8cff4a', [[-14, -14, 10, 6, 0.35], [24, -14, 9, 6, -0.35]], '#14161f'); },
    front: () => { shine(g, () => glow(g, '#ff6a1a', 4, -108, 60, hot)); oval(g, '#ff5a1a', 4, -106, 17); oval(g, '#ffd23c', 6, -108, 9); belt(g, -82, 40); badge(g, 6, -204, 9); },
  }); } },
  crashhopper: { eyes: [10, -212], size: 1.06, draw: (k) => { const { g } = k, c = '#9aaa38', film = '#a8d050', j = k.cast * 14; 
    const leg = (s: number, far: boolean) => { const m = far ? dark(c, 0.2) : c, x = s * 8, kx = s * 20 - 54, ky = -132 - j * 0.6, ax = s * 22 + 8, ay = -58; wing(g, film, 0.55, dark(film), kx, ky, ax, ay, s * 26 - 12, -8, kx + 6, -80); seg(g, m, 21, x, -98, kx, ky); seg(g, m, 13, kx, ky, ax, ay); seg(g, m, 11, ax, ay, s * 26 - 14, -8); for (const p of [0.3, 0.6]) spike(g, m, 8, lerp(kx, ax, p), lerp(ky, ay, p), lerp(kx, ax, p) + 12, lerp(ky, ay, p) - 16); for (const d of [0, 14]) spike(g, pale(c, 0.4), 10, s * 26 - 14 + d * 0.4, -5, s * 26 + 14 + d, -1); };
    leg(-1, true); body(k, {
    sh: [21, -168], wa: [14, -126], hi: [17, -100], hy: -206, arm: [11, 11, 62], c, armC: [c, c, c], hand: 'claw',
    chest: () => { poly(g, BLACK, -40, -178, 40, -178, 40, -154, -40, -154); poly(g, GREEN, -40, -152, 40, -152, 40, -126, -40, -126); poly(g, BLACK, -40, -118, 40, -118, 40, -88, -40, -88); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [0.2, 0.5]) spike(g, c, 7, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 12, lerp(ey, hy, p) - 11); },
    head: () => { spike(g, c, 22, -2, -16, -34, -66); for (const s of [-1, 1]) spike(g, c, 18, 5 + s * 16, -10, 5 + s * 42, -38); form(g, c, [-22, -18, 5, -30, 33, -18, 26, 8, 12, 36, 0, 36, -12, 8], true); eyes(k, '#8cff4a', [[-7, -7, 9, 7, 0.5], [20, -7, 8, 7, -0.5]], '#14161f'); line(g, dark(c, 0.55), 3, 1, 22, 13, 21); },
    front: () => { leg(1, false); badge(g, 3, -140, 8); },
  }); } },
  ballweevil: { eyes: [36, -106], size: 0.94, draw: (k) => { const { g, t, cast } = k, c = '#e4b434', b = sin(t * 3) * 2, r = 22 + cast * 14;
    if (cast) { shine(g, () => glow(g, '#8cff4a', 104, -70, r * 2.4, cast * 0.8)); oval(g, dark('#7ae03c'), 104, -70, r); oval(g, '#8cf04a', 106, -72, r * 0.86); oval(g, '#e0ffc0', 112, -80, r * 0.3); }
    for (const [x, fx] of [[-46, -84], [-22, -40], [8, 18], [24, 52]]) { seg(g, dark(c, 0.15), 11, x, -50, (x + fx) / 2 + (fx - x) * 0.4, -52); spike(g, c, 11, (x + fx) / 2 + (fx - x) * 0.4, -54, fx, 0); }
    form(g, c, [-98, -92 + b, -56, -84 + b, 0, -82 + b, 34, -66, 28, -34, -20, -28, -66, -40]); form(g, dark(c, 0.12), [-76, -58, -20, -48, 26, -50, 16, -30, -24, -28, -60, -38]); for (const x of [-48, -24]) curve(g, dark(c), 3, x, -78, x + 6, -60, x, -36);
    form(g, GREEN, [6, -92, 40, -84, 44, -54, 12, -48, -2, -66]); line(g, WHITE, 6, 6, -58, 42, -62); at(g, 34, -106 + b, 0, 1, 1, () => { for (const s of [-1, 1]) { seg(g, c, 15, 2 + s * 8, -14, 2 + s * 34, -52); spike(g, c, 15, 2 + s * 34, -48, 2 + s * 26, -124); } form(g, c, [-34, -14, 2, -30, 38, -14, 28, 14, 4, 30, -20, 14]); for (const s of [-1, 1]) oval(g, '#14161f', 3 + s * 21, -4, 13, 10, s * 0.4); eyes(k, '#8cff4a', [[-17, -4, 5.5, 6], [24, -4, 5.5, 6]], '', ''); form(g, dark(c, 0.2), [-8, 10, 16, 8, 24, 20, 8, 34, -6, 24]); }); badge(g, 26, -66, 10);
  } },
  walkatrout: { eyes: [34, -124], size: 0.92, draw: (k) => { const { g, t, cast } = k, c = '#4c98d0', belly = '#a8d4ec', w = sin(t * 5) * 6; g.save(); g.translate(0, -Math.abs(sin(t * 4)) * 4);
    for (const [x, fx] of [[-22, -34], [18, 26]]) { seg(g, c, 9, x, -56, fx, -26); seg(g, c, 8, fx, -26, fx - 6, -6); for (const d of [0, 10]) spike(g, c, 9, fx - 6 + d * 0.5, -5, fx + 12 + d, 0); }
    form(g, c, [-74, -100, -116, -142 + w, -128, -110, -112, -90, -122, -58 + w, -78, -84]); form(g, c, [-28, -148, -26, -214, 0, -206, 34, -150]);
    form(g, c, [-86, -92, -40, -150, 20, -164, 76, -136, 84, -92, 40, -48, -20, -44]); soft(g, belly, -44, -72, 20, -92, 78, -98, 60, -58, 10, -46);
    poly(g, BLACK, -36, -150, -6, -160, -6, -46, -34, -50); poly(g, GREEN, -30, -148, -12, -154, -12, -50, -30, -52); badge(g, -16, -70, 10);
    mouth(k, 20, -98, 84, -106, 9 + cast * 12, '#ffffff', '#1a3050', 7); for (const x of [6, 14]) curve(g, dark(c), 3, x, -118, x - 6, -106, x, -94); eyes(k, '#8cff4a', [[24, -132, 11, 11], [62, -134, 9, 10]], '#14161f', '#1c3a5a');
    form(g, c, [4, -86, 34, -92 - cast * 26, 44, -70 - cast * 26, 12, -66]); if (cast) for (let i = 0; i < 5; i++) { const p = (t * 1.2 + i / 5) % 1; ring(g, alpha('#c8f0ff', 1 - p), 2.4, 92 + p * 50, -100 - p * 30 + sin(i * 3) * 12, 4 + i); } g.restore();
  } },
  peskydust: { eyes: [6, -176], size: 0.76, draw: (k) => { const { g, t } = k, c = '#a8e0f4', f = sin(t * 16) * 0.22; g.save(); g.translate(0, -20 + sin(t * 3) * 7); body(k, {
    sh: [18, -124], wa: [12, -94], hi: [22, -58], hy: -170, arm: [10, 9, 56], leg: [12, 9, 14], c: GREEN, armC: [c, c, WHITE], legC: [c, c, c], hand: 'claw', foot: 'point',
    back: () => { for (const s of [-1, 1]) at(g, 0, -112, s * f, s, 1, () => { wing(g, '#d490ff', 0.65, '#a050d8', 4, 0, 40, -52, 78, -46, 70, -14, 34, 0); wing(g, '#d490ff', 0.55, '#a050d8', 4, 4, 52, 8, 62, 38, 26, 36); }); shine(g, () => { for (let i = 0; i < 9; i++) { const p = (t * 0.4 + i / 9) % 1; oval(g, alpha('#e8b0ff', 1 - p), -60 + rnd(i, 1) * 120, -170 + p * 170, 2.6); } }); },
    chest: () => { for (const y of [-104, -80]) line(g, '#14301a', 5, -30, y, -18, y + 9, -6, y, 6, y + 9, 18, y, 30, y + 9); },
    head: () => { form(g, '#5a68dc', [-28, -8, -34, -48, -2, -104 + sin(t * 4) * 3, 14, -60, 38, -44, 36, -6]); form(g, c, [-34, -16, 4, -34, 42, -16, 36, 16, 6, 40, -26, 16]); form(g, '#5a68dc', [-34, -14, -24, -40, 10, -46, 38, -34, 42, -12, 14, -26, -10, -22]); eyes(k, '#7dff4a', [[-9, 2, 9, 11, 0.2], [23, 2, 8, 11, -0.2]], '#14301a', '#1a2a4a'); for (const [x, s] of [[-19, -1], [32, 1]]) line(g, '#1a2a4a', 2.8, x, -5, x + s * 7, -11); for (const x of [-20, 32]) oval(g, '#ff8ac8', x, 17, 5, 3.4); curve(g, '#a04a80', 2.6, 2, 24, 7, 28, 13, 23); },
    front: () => { for (let i = 0; i < 5; i++) spike(g, GREEN, 14, -20 + i * 10, -52, -26 + i * 13, -26 - (i % 2) * 8); badge(g, 3, -108, 7); },
  }); g.restore(); } },
  molestache: { eyes: [8, -186], size: 0.86, draw: (k) => { const { g, t, cast, guard } = k, c = '#b4744a', hair = '#f0cc5a', reach = Math.max(cast, guard); body(k, {
    sh: [31, -140], wa: [40, -92], hi: [36, -60], hy: -176, arm: [18, 17, 62], leg: [27, 22, 20], c: GREEN, armC: [c, c, WHITE], legC: [BLACK, BLACK, BLACK], foot: 'boot',
    chest: () => { poly(g, BLACK, -44, -150, -20, -150, -14, -90, -48, -76); poly(g, BLACK, 44, -150, 30, -150, 34, -90, 50, -76); poly(g, BLACK, -60, -70, 60, -70, 60, -30, -60, -30); },
    head: () => { for (const s of [-1, 1]) { oval(g, dark(c, 0.2), 2 + s * 29, -22, 10); oval(g, c, 3 + s * 29, -22, 7); } form(g, GREEN, [-34, 42, -34, -22, 2, -46, 38, -22, 38, 42]); form(g, c, [-14, -22, 12, -32, 38, -18, 44, 18, 14, 36, -12, 18]); oval(g, dark(c, 0.55), 36, -6, 9, 7); poly(g, '#ffffff', 16, 20, 34, 18, 33, 34, 18, 35); line(g, '#b0b4b8', 2, 25, 20, 25, 34); eyes(k, '#7dff4a', [[2, -10, 6, 6], [22, -11, 5.5, 6]], '#14161f'); const l = reach * 74; for (const s of [-1, 1]) { const tx = 26 + s * (34 + l * (s > 0 ? 1 : 0.4)), ty = 32 - l * (s > 0 ? 0.5 : -0.1) + sin(t * 4) * 3; for (const [col, w] of [[dark(hair, 0.35), 17], [hair, 11]] as const) curve(g, col, w, 26, 6, 26 + s * 24, 2, tx, ty); oval(g, hair, tx, ty, 6 + reach * 10); } },
    front: () => { belt(g, -76, 38); badge(g, 4, -76, 10); },
  }); } },
  theworst: { eyes: [6, -158], size: 0.84, draw: (k) => { const { g, hurt } = k, c = '#e0a81c'; body(k, {
    sh: [58, -176], wa: [76, -104], hi: [66, -40], hy: -160, arm: [24, 23, 72], leg: [35, 33, 38], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw',
    chest: () => { for (const [x, y, r] of [[-34, -188, 6], [-14, -196, 5], [26, -194, 6]]) oval(g, dark(c, 0.25), x, y, r); curve(g, dark(c, 0.25), 3, -46, -112, 4, -96, 54, -112); poly(g, GREEN, -90, -58, 90, -58, 90, 0, -90, 0); line(g, WHITE, 8, -90, -58, 90, -58); for (const s of [-1, 1]) line(g, WHITE, 5, s * 40, -54, s * 14, -24); },
    head: () => { eyes(k, '#7dff4a', [[-30, -10, 9, 9], [40, -12, 8, 9]], '#14161f', '#5a3c08'); line(g, dark(c, 0.6), 5, -42, -22, -20, -26); line(g, dark(c, 0.6), 5, 30, -28, 50, -24); mouth(k, -26, 10, 44, 8, 17 + hurt * 6, '#ffffff', '#5a1a28', 4); },
    front: () => { oval(g, dark(c, 0.2), 6, -76, 15); badge(g, 7, -77, 10); },
  }); } },
  kickinhawk: { eyes: [10, -206], draw: (k) => { const { g } = k, c = '#a85a30', y = '#f4b424'; body(k, {
    sh: [44, -168], wa: [24, -114], hi: [24, -84], hy: -202, arm: [23, 19, 82], leg: [25, 13, 26], c, armC: [c, y, y], legC: [BLACK, y, y], hand: 'claw', foot: 'claw', bend: 6,
    chest: () => { soft(g, '#f0d8b0', -18, -180, 26, -180, 28, -130, 18, -88, -10, -88, -20, -130); poly(g, GREEN, -60, -172, 60, -172, 60, -156, -60, -152); },
    deco: (ex, ey, _hx, _hy, s) => { spike(g, '#20242f', 13, ex, ey - 2, ex + s * 26, ey - 44); line(g, GREEN, 9, ex - 13, ey + 9, ex + 13, ey + 6); },
    head: () => { for (let i = 0; i < 5; i++) spike(g, i % 2 ? '#e8d8c0' : '#ffffff', 16, -20 + i * 9, -24 - Math.sin(i * 0.8) * 9, -40 + i * 12, -58 - Math.sin(i * 0.8) * 22); form(g, c, [-24, -20, 4, -34, 30, -20, 30, 10, 10, 30, -18, 18]); form(g, GREEN, [-24, -18, 4, -24, 36, -18, 32, 2, 8, 4, -22, 4], true); form(g, y, [12, -2, 30, -8, 62, 12, 40, 12, 14, 16]); line(g, dark(y), 2.6, 16, 8, 44, 11); eyes(k, '#c8ff5a', [[-4, -8, 7, 4.5, 0.4], [20, -9, 6.5, 4.5, -0.4]], '#14161f'); form(g, '#d83030', [12, 16, 24, 16, 22, 40, 14, 38]); },
    front: () => { belt(g, -86, 24); badge(g, 3, -162, 9); },
  }); } },
  toepick: { eyes: [6, -196], size: 1.04, draw: (k) => { const { g, t, cast } = k, c = '#a8a024', cage = '#44584a'; body(k, {
    sh: [52, -162], wa: [50, -108], hi: [40, -66], hy: -190, arm: [27, 29, 102], leg: [31, 30, 28], c, armC: [c, c, c], legC: [c, c, c], hand: 'claw', foot: 'claw',
    chest: () => { oval(g, dark(c, 0.4), 4, -92, 4, 5); poly(g, BLACK, -60, -78, 60, -78, 30, -40, -30, -40); line(g, cage, 10, -60, -78, 60, -78); for (const x of [-34, -14, 22, 40]) oval(g, WHITE, x, -78, 3); },
    deco: (ex, ey, hx, hy, s) => { for (const p of [-0.4, 0, 0.35, 0.65]) spike(g, dark(c, 0.15), 9, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 22, lerp(ey, hy, p) + 5); },
    head: () => { for (const s of [-1, 1]) curve(g, '#e8e4d0', 11, 4 + s * 28, -20, 4 + s * 58, -22, 4 + s * 54, -56); form(g, '#10141a', [-28, -40, 36, -42, 40, 30, -32, 30], true); shine(g, () => { glow(g, '#7dff4a', -6, -8, 26, 0.6 + cast * 0.4); glow(g, '#7dff4a', 18, -8, 26, 0.6 + cast * 0.4); }); if (cast) for (let i = 0; i < 5; i++) tail(g, '#8a3a6a', 8, -8 + i * 7, 6, -20 + i * 14, 22, -26 + i * 16 + sin(t * 8 + i) * 7, 46, 0.3); eyes(k, '#7dff4a', [[-6, -8, 8, 6, 0.3], [18, -8, 7, 6, -0.3]], '', ''); const lift = cast * 26; for (let i = 0; i < 5; i++) line(g, cage, 6, -24 + i * 14, -34 - lift, -24 + i * 14, 26 - lift); form(g, cage, [-34, -34 - lift, -26, -62 - lift, 34, -64 - lift, 42, -36 - lift], true); form(g, cage, [-36, 22 - lift * 0.4, 44, 22 - lift * 0.4, 46, 38, -38, 38], true); },
    front: () => { for (const s of [-1, 1]) line(g, '#7c8e80', 5, s * 30, -154, s * 34, -80); badge(g, 4, -150, 10); },
  }); } },
  astrodactyl: { eyes: [12, -214], draw: (k) => { const { g, t, cast } = k, c = '#d8402c', y = '#f8a02c', f = sin(t * 6) * 0.1; body(k, {
    sh: [29, -150], wa: [18, -106], hi: [20, -80], hy: -208, arm: [16, 21, 72], leg: [19, 12, 24], c: BLACK, armC: [c, c, GREEN], legC: [c, c, GREEN], hand: 'claw', foot: 'claw', bend: 10,
    back: () => { for (const s of [-1, 1]) at(g, 0, -138, s * f, s, 1, () => wing(g, y, 0.95, '#b05a10', 8, 0, 60, -34, 150, -30, 118, -10, 84, 2, 52, 16, 14, 24)); if (cast) shine(g, () => glow(g, '#7dff4a', -10, -130, 80, cast * 0.6)); seg(g, c, 20, 0, -152, 4, -196); },
    chest: () => { poly(g, GREEN, -30, -158, -10, -158, -4, -90, -24, -90); poly(g, GREEN, 32, -158, 14, -158, 10, -90, 28, -90); line(g, WHITE, 8, -30, -88, 30, -88); },
    head: () => { spike(g, c, 20, -12, -10, -62, -34); spike(g, c, 15, -10, 2, -54, -8); for (const s of [0, 1]) curve(g, y, 4, 4 + s * 8, -22, -4 + s * 12, -48, -24 + s * 16, -58); form(g, c, [-22, -16, 6, -30, 30, -16, 26, 12, 0, 18, -18, 8]); form(g, y, [16, -14, 40, -14, 76, 2, 70, 22, 44, 10, 18, 14]); line(g, dark(y), 2.6, 22, 3, 58, 7); line(g, '#14161f', 7, 19, -13, 20, 13); line(g, GREEN, 3, 19, -12, 20, 12); eyes(k, '#8cff4a', [[-3, -7, 7.5, 5, 0.3], [13, -8, 5, 5, -0.3]], '#14161f'); },
    front: () => badge(g, 2, -128, 9),
  }); } },
  bullfrag: { eyes: [6, -204], draw: (k) => { const { g } = k, c = '#c4ce90'; body(k, {
    sh: [44, -168], wa: [22, -112], hi: [24, -80], hy: -200, arm: [21, 18, 82], leg: [25, 18, 26], c: BLACK, armC: [BLACK, BLACK, c], legC: [BLACK, BLACK, c], hand: 'claw', foot: 'claw',
    chest: () => { poly(g, GREEN, -12, -180, 18, -180, 14, -60, -8, -60); },
    deco: (_ex, _ey, hx, hy) => line(g, GREEN, 8, hx - 11, hy - 14, hx + 11, hy - 16),
    head: () => { form(g, c, [-34, -8, -18, -34, 24, -36, 40, -8, 38, 20, 12, 32, -18, 28]); for (const x of [-14, 20]) oval(g, dark(c, 0.15), x, -30, 11, 8); poly(g, '#14161f', -28, -17, 38, -19, 36, -2, 22, 0, 8, -10, -6, 0, -24, -1); poly(g, '#8cff4a', -22, -14, 2, -15, -6, -4, -20, -5); poly(g, '#8cff4a', 12, -15, 33, -16, 31, -5, 21, -4); curve(g, dark(c, 0.6), 3.4, -18, 13, 10, 19, 36, 10); if (k.cast) { curve(g, '#d84a70', 8, 14, 16, 60, 10, 90, -4 - k.cast * 8); } },
    front: () => { for (const s of [-1, 1]) line(g, GREEN, 9, s * 24 - 10, -32, s * 24 + 12, -33); belt(g, -82, 24); badge(g, 3, -82, 9); form(g, WHITE, [-24, -176, 30, -176, 22, -164, -16, -164]); },
  }); } },
  atomix: { eyes: [6, -206], size: 1.14, draw: (k) => { const { g, t } = k, c = '#dfe8e0'; body(k, {
    sh: [54, -174], wa: [34, -114], hi: [30, -80], hy: -204, arm: [28, 34, 84], leg: [30, 27, 26], c, armC: [c, GREEN, c], legC: [c, c, GREEN], foot: 'boot',
    back: () => { shine(g, () => glow(g, '#7dff4a', 0, -140, 170, 0.35 + k.cast * 0.3)); for (const s of [-1, 1]) spike(g, GREEN, 20, s * 42, -176, s * 60, -204); },
    chest: () => { line(g, '#a8b8ac', 3, -40, -120, 0, -108, 40, -120); oval(g, BLACK, 2, -146, 27); brew(g, t, 2, -146, 21, 21); },
    deco: (ex, ey, hx, hy) => brew(g, t + ex, lerp(ex, hx, 0.42), lerp(ey, hy, 0.42), 19, 22),
    head: () => { form(g, c, [-26, -14, 4, -28, 32, -14, 32, 16, 18, 32, -10, 32, -26, 16], true); form(g, GREEN, [-20, -14, -2, -36, 4, -72, 12, -36, 26, -14], true); brew(g, t, 4, -30, 9, 14); poly(g, '#14161f', -18, -9, 26, -10, 24, 3, 4, 7, -16, 4); eyes(k, '#8cff4a', [[-6, -3, 7, 4, 0.3], [16, -3, 6.5, 4, -0.3]], '', ''); },
    front: () => { belt(g, -82, 32); badge(g, 3, -82, 9); },
  }); } },
  gutrot: { eyes: [6, -200], size: 1.08, draw: (k) => { const { g, t } = k, c = '#6a60a8', nozzle = (x: number, y: number) => { oval(g, '#c8d0d0', x, y, 8); oval(g, '#14161f', x, y, 5); }; body(k, {
    sh: [56, -170], wa: [52, -112], hi: [40, -72], hy: -194, arm: [29, 32, 82], leg: [33, 29, 28], c: GREEN, armC: [c, GREEN, WHITE], legC: [GREEN, GREEN, GREEN], foot: 'boot',
    back: () => { for (let i = 0; i < 6; i++) { const p = (t * 0.45 + i / 6) % 1; oval(g, alpha('#a0e04a', (1 - p) * 0.4), (i % 2 ? 56 : -56) + sin(i + t) * 12, -190 - p * 70, 10 + p * 20); } },
    chest: () => { poly(g, WHITE, -70, -190, 70, -190, 62, -158, 0, -148, -62, -158); poly(g, BLACK, -62, -158, 0, -148, 62, -158, 60, -150, 0, -140, -60, -150); brew(g, t, 4, -112, 33, 23); },
    deco: (ex, ey, hx, hy, s) => { line(g, WHITE, 7, ex - 15, ey + 4, ex + 15, ey); nozzle(lerp(ex, hx, 0.35) + s * 12, lerp(ey, hy, 0.35)); },
    head: () => { form(g, c, [-32, -10, -16, -36, 22, -38, 40, -10, 40, 20, 14, 32, -18, 30, -34, 16]); for (const [x, y] of [[-20, 8], [30, 14], [-12, -24]]) oval(g, dark(c, 0.55), x, y, 4.5, 3.5); for (const x of [-14, 6, 24]) nozzle(x, -34); eyes(k, '#8cff4a', [[-4, -6, 9, 5.5, 0.35], [22, -6, 8, 5.5, -0.35]], '#14161f'); mouth(k, -6, 14, 28, 12, 5); },
    front: () => { for (const s of [-1, 1]) nozzle(s * 48, -172); belt(g, -76, 40); badge(g, 4, -76, 9); },
  }); } },
  whampire: { eyes: [6, -198], draw: (k) => { const { g, t, cast, guard } = k, skin = '#d8dcc8', w = sin(t * 3) * 4; body(k, {
    sh: [32, -162], wa: [16, -112], hi: [19, -82], hy: -196, arm: [14, 14, 82], leg: [19, 14, 26], c: BLACK, armC: [BLACK, BLACK, GREEN], legC: [BLACK, BLACK, BLACK], hand: 'claw', foot: 'claw',
    back: () => { for (const s of [-1, 1]) wing(g, '#2f9a2a', 0.95, '#14301a', s * 22, -154, s * (58 + guard * 24), -124 + w, s * (48 + cast * 18), -100, s * (52 + guard * 20), -74 + w, s * 18, -88); },
    chest: () => { form(g, GREEN, [-32, -176, 38, -176, 20, -136, 12, -104, 2, -96, -8, -104, -18, -136], true); line(g, '#1a4a1a', 3, 2, -160, 2, -104); },
    head: () => { form(g, GREEN, [-26, 4, -48, -64, -16, -32, 4, -44, 24, -32, 56, -64, 34, 4, 24, -4, -16, -4], true); form(g, skin, [-24, -16, 4, -28, 32, -16, 28, 10, 8, 34, -14, 12]); form(g, GREEN, [-28, -18, 4, -26, 36, -18, 28, 4, 12, 0, 4, 8, -4, 0, -20, 4], true); eyes(k, '#d8ff70', [[-7, -8, 8, 5, 0.45], [19, -8, 7.5, 5, -0.45]], '#14161f'); mouth(k, -3, 14, 21, 13, 7 + cast * 5, '#f8e88a', '#3a0c18', 4); },
    front: () => badge(g, 2, -90, 8),
  }); } },
  shocksquatch: { eyes: [8, -202], size: 1.12, draw: (k) => { const { g, t } = k, c = '#f4b830', steel = '#8a94a0'; body(k, {
    sh: [54, -172], wa: [34, -114], hi: [30, -80], hy: -200, arm: [29, 31, 88], leg: [31, 28, 28], c, armC: [c, BLACK, steel], legC: [c, BLACK, steel], foot: 'claw',
    back: () => { for (const s of [-1, 1]) for (const [y, l] of [[-176, 24], [-158, 20]]) spike(g, c, 24, s * 44, y, s * (52 + l), y - 14); },
    chest: () => { curve(g, dark(c, 0.3), 3, -40, -134, -16, -120, 2, -136); curve(g, dark(c, 0.3), 3, 4, -136, 22, -120, 46, -134); for (const y of [-112, -100]) line(g, dark(c, 0.25), 2.6, -12, y, 16, y); poly(g, BLACK, -50, -86, 50, -86, 50, -40, -50, -40); },
    deco: (ex, ey, hx, hy, s) => { for (const d of [-8, 6]) spike(g, c, 15, ex + d, ey - 2, ex + d + s * 12, ey + 18); bolt(g, '#c8d0d8', 7, lerp(ex, hx, 0.75) + s * 10, lerp(ey, hy, 0.75)); },
    head: () => { for (const [x, y] of [[-44, 6], [-38, 28], [50, 6], [42, 28]]) spike(g, c, 24, x * 0.4, 6, x, y); form(g, BLACK, [-28, -20, 4, -36, 34, -20, 36, 10, 14, 32, -14, 28, -28, 8]); soft(g, '#4a5268', 2, 4, 30, 2, 36, 18, 14, 28, 0, 20); form(g, c, [-30, -18, -14, -48, 0, -34, 10, -62, 20, -34, 38, -44, 34, -14, 20, -20, 8, -8, -6, -20], true); for (const x of [-4, 32]) bolt(g, '#c8d0d8', 5, x, 20); eyes(k, '#8cff4a', [[-3, -5, 7, 4.5, 0.35], [21, -5, 6.5, 4.5, -0.35]], '#14161f'); mouth(k, 6, 13, 27, 12, 6, '#ffffff', '#14161f', 4); if (k.cast) shine(g, () => zap(g, '#fff6a0', 3, -10, -48, 12, -96, floor(t * 14), 0.5, 2)); },
    front: () => { belt(g, -86, 30); badge(g, 4, -86, 9); },
  }); } },
  squidstrictor: { eyes: [14, -184], draw: (k) => { const { g, t, cast } = k, c = '#f0903a', d = '#b8501c';
    for (let i = 0; i < 7; i++) { const x = -72 + i * 24, w = sin(t * 2.2 + i * 1.3) * 8; tail(g, i % 2 ? c : dark(c, 0.12), 24, x * 0.3, -120, x * 0.7 + w, -60, x + w * 0.5, -8, 0.42); }
    const club = (s: number) => { const hx = s > 0 ? lerp(74, 104, cast) : -78, hy = s > 0 ? lerp(-70, -164, Math.max(cast, k.guard)) : -84; tail(g, c, 24, s * 14, -126, s * 60, -130, hx, hy, 0.6); at(g, hx, hy, s > 0 ? -0.5 : 0.5, 1, 1, () => { form(g, c, [-12, -16, 14, -22, 28, 0, 14, 22, -12, 16]); line(g, d, 5, -2, -9, 16, -10); for (const y of [2, 11]) oval(g, '#ffe0b0', 8, y, 4); }); };
    club(-1); form(g, c, [-24, -156, 28, -156, 24, -104, 0, -90, -20, -104]); badge(g, 3, -124, 10);
    at(g, 6, -184 + sin(t * 2.2) * 3, 0, 1, 1, () => { form(g, d, [-88, 0, -70, -44, -16, -66, 34, -52, 48, -20, -6, -20]); for (const x of [-50, -22, 8]) curve(g, dark(d), 4, x, -20, x - 8, -38, x + 10, -56); form(g, c, [-54, -16, 0, -32, 56, -20, 62, 14, 26, 36, -24, 34, -54, 14]); eyes(k, '#8cff4a', [[-24, 0, 10, 11], [46, -2, 8, 11]], '#14161f'); mouth(k, -14, 14, 42, 12, 8 + cast * 7, '#ffffff', '#5a1a18', 8); }); club(1);
  } },
  overflow: { eyes: [6, -206], size: 1.08, draw: (k) => { const { g, t, cast } = k, c = '#d8322c', grey = '#5c6470'; body(k, {
    sh: [52, -176], wa: [30, -116], hi: [28, -82], hy: -204, arm: [25, 33, 84], leg: [25, 30, 26], c, armC: [grey, c, '#c8d0d4'], legC: [grey, c, grey], hand: 'none', foot: 'block', hard: true,
    back: () => { for (const s of [-1, 1]) { form(g, c, [s * 34, -198, s * 72, -190, s * 74, -152, s * 36, -148], true); curve(g, '#48c0f0', 7, s * 40, -150, s * 74, -128, s * 58, -100); } },
    chest: () => { poly(g, '#f4c02c', -22, -190, 28, -190, 16, -150, -10, -150); poly(g, grey, -40, -118, 40, -118, 30, -86, -30, -86); for (const y of [-110, -100]) line(g, '#48c0f0', 4, -18, y, 22, y); },
    deco: (ex, ey, hx, hy) => { line(g, '#f4c02c', 5, lerp(ex, hx, 0.3) - 16, lerp(ey, hy, 0.3), lerp(ex, hx, 0.3) + 16, lerp(ey, hy, 0.3)); at(g, hx, hy, Math.atan2(hy - ey, hx - ex), 1, 1, () => { form(g, '#c8d0d4', [-6, -17, 20, -14, 20, 14, -6, 17], true); oval(g, '#14161f', 20, 0, 5, 12); oval(g, '#48c0f0', 20, 0, 3, 8); if (cast) for (let i = 0; i < 6; i++) { const p = (t * 2.4 + i / 6) % 1; oval(g, alpha('#8ce0ff', (1 - p) * cast), 24 + p * 46, sin(i * 4) * 16 * p, 5 * (1 - p) + 2); } }); },
    head: () => { form(g, c, [-26, -26, 4, -42, 34, -26, 36, 12, 18, 32, -8, 32, -28, 12], true); poly(g, '#f4c02c', 0, -40, 9, -40, 9, -16, 0, -16); poly(g, '#14161f', -20, -12, 30, -14, 26, 8, -14, 9); eyes(k, '#8cff4a', [[-6, -3, 8, 4.5, 0.25], [18, -4, 7, 4.5, -0.25]], '', ''); for (let i = 0; i < 4; i++) line(g, dark(c), 3, -2 + i * 7, 15, -2 + i * 7, 26); },
    front: () => badge(g, 3, -134, 10),
  }); } },
  shockrock: { eyes: [6, -200], size: 1.12, draw: (k) => { const { g, t } = k, c = '#4a4452', e = '#48e4ff', hot = 0.6 + 0.4 * sin(t * 5); body(k, {
    sh: [56, -172], wa: [26, -112], hi: [30, -78], hy: -196, arm: [29, 36, 104], leg: [26, 29, 26], c, armC: [e, e, e], legC: [e, c, c], hand: 'block', foot: 'block', hard: true,
    back: () => { shine(g, () => glow(g, e, 0, -130, 160, 0.4 * hot)); for (const s of [-1, 1]) { for (const [x, y, tx, ty] of [[44, -178, 48, -232], [56, -170, 96, -196]]) spike(g, e, 16, s * x, y, s * tx, ty); form(g, c, [s * 30, -196, s * 72, -186, s * 72, -150, s * 32, -148], true); line(g, '#5a9a4a', 6, s * 28, -194, s * 60, -190); } },
    chest: () => { poly(g, e, -40, -122, 44, -122, 36, -66, -32, -66); for (const y of [-112, -96]) line(g, pale(e, 0.7), 3, -20, y, 24, y + 5); },
    deco: (ex, ey, hx, hy) => { for (const p of [0.12, 0.62]) { const [x, y] = [lerp(ex, hx, p), lerp(ey, hy, p)]; form(g, c, [x - 20, y - 9, x + 21, y - 11, x + 21, y + 9, x - 20, y + 11], true); } },
    head: () => { form(g, e, [-22, -20, 28, -22, 28, 26, -18, 26], true); form(g, c, [-30, -4, -28, -36, 4, -48, 38, -36, 40, -4, 22, -8, 6, 0, -12, -8], true); form(g, c, [-24, 14, 6, 20, 34, 13, 26, 34, -14, 34], true); for (const s of [-1, 1]) line(g, '#5a9a4a', 5, 4 + s * 14, 34, 4 + s * 32, 26); eyes(k, '#8cff4a', [[-5, 2, 8, 4.5, 0.3], [19, 2, 7, 4.5, -0.3]], '', '#1a2a3a'); shine(g, () => zap(g, '#d8fbff', 2.6, -30, -30, 40, -30, floor(t * 14), 0.5, 2)); },
    front: () => badge(g, 3, -148, 10),
  }); } },
  slapback: { eyes: [12, -170], size: 0.94, draw: (k) => { const { g } = k, c = '#4cc048', b = '#2c80d0'; body(k, {
    sh: [48, -146], wa: [54, -98], hi: [42, -56], hy: -164, arm: [26, 34, 82], leg: [31, 29, 26], c: WHITE, armC: [c, c, c], legC: [b, b, c], foot: 'boot',
    back: () => form(g, '#383f54', [-24, -166, -70, -138, -76, -88, -46, -50, -16, -60]),
    chest: () => { poly(g, b, -70, -170, -28, -170, -30, -40, -70, -40); poly(g, b, 70, -170, 40, -170, 42, -40, 70, -40); poly(g, BLACK, -4, -170, 14, -170, 12, -40, -2, -40); },
    deco: (ex, ey, hx, hy) => { for (const p of [0.3, 0.55]) curve(g, dark(c, 0.3), 3, lerp(ex, hx, p) - 14, lerp(ey, hy, p) + 2, lerp(ex, hx, p), lerp(ey, hy, p) + 7, lerp(ex, hx, p) + 14, lerp(ey, hy, p) - 2); },
    head: () => { form(g, c, [-38, -14, 4, -38, 46, -18, 52, 10, 20, 32, -20, 30, -40, 12]); form(g, '#2a2e3c', [-44, -6, -34, -34, 8, -46, 44, -32, 54, -4, 28, 2, 10, -6, -10, 2], true); for (const s of [-1, 1]) form(g, '#e8ecee', [6 + s * 6, -14, 6 + s * 18, -30, 6 + s * 48, -64, 6 + s * 38, -28, 6 + s * 20, -12], true); eyes(k, '#8cff4a', [[-8, -4, 10, 5.5, 0.4], [28, -4, 9, 5.5, -0.4]], '#14161f'); curve(g, dark(c, 0.6), 3.4, -8, 15, 18, 22, 44, 11); for (const x of [18, 25]) oval(g, dark(c, 0.55), x, 7, 1.8); },
    front: () => badge(g, 5, -106, 10),
  }); } },
  surge: { eyes: [64, -150], draw: (k) => { const { g, t, cast, guard } = k, c = '#9a28c0', e = '#7dff4a'; shine(g, () => { glow(g, '#c060ff', 0, -130, 150, 0.4); for (let i = 0; i < 3; i++) zap(g, '#e0b0ff', 2.6, 0, -130, cos(i * 2.1 + t) * 120, -130 + sin(i * 2.1 + t) * 110, floor(t * 14) + i, 0.3, 1); });
    at(g, 0, -130 + sin(t * 2.6) * 7, sin(t * 1.4) * 0.12 + cast * 0.5 - guard * 0.3, 1, 1, () => { const x: number[] = []; for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; for (const [r, w] of [[106, -30], [106, 30], [30, 30]]) x.push(cos(a) * r - sin(a) * w, sin(a) * r + cos(a) * w); } g.save(); g.translate(-7, 8); poly(g, dark(c, 0.6), ...x); g.restore(); form(g, c, x, true);
      for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, p = (r: number, w: number) => [cos(a) * r - sin(a) * w, sin(a) * r + cos(a) * w]; line(g, e, 3.4, ...p(16, 0), ...p(50, 0), ...p(66, 16), ...p(104, 16)); line(g, e, 3.4, ...p(50, 0), ...p(64, -14), ...p(92, -14)); }
      oval(g, '#14161f', 48, -48, 19); if (!k.closed) { oval(g, '#6af03c', 48, -48, 16); oval(g, '#1c5a1c', 51, -48, 6); oval(g, '#ffffff', 55, -54, 3); } badge(g, 0, 0, 16); });
  } },
  bashmouth: { eyes: [12, -200], size: 1.12, draw: (k) => { const { g } = k, c = '#4a5670', cream = '#f0dcb8', iron = '#7a8290'; body(k, {
    sh: [54, -168], wa: [34, -112], hi: [30, -80], hy: -196, arm: [27, 32, 86], leg: [31, 22, 28], c: '#c8501e', armC: [c, cream, iron], legC: [BLACK, c, c], hand: 'block', foot: 'claw', bend: 6,
    back: () => { tail(g, c, 34, -20, -84, -70, -90, -96, -132, 0.4); form(g, iron, [30, -196, 78, -186, 80, -150, 36, -146], true); },
    chest: () => { line(g, '#e83030', 6, 3, -180, 3, -70); poly(g, c, -80, -180, -46, -180, -40, -60, -80, -60); },
    deco: (ex, ey, hx, hy) => { const [x, y] = [lerp(ex, hx, 0.75), lerp(ey, hy, 0.75)]; form(g, iron, [x - 22, y - 16, x + 24, y - 18, x + 24, y + 12, x - 22, y + 14], true); line(g, dark(iron), 4, x - 20, y - 2, x + 22, y - 3); },
    head: () => { for (const [x, y] of [[-46, 2], [-44, 24], [-30, 40], [-32, -26]]) spike(g, c, 28, -6, 4, x, y); for (const x of [-16, 16]) spike(g, c, 20, x, -22, x * 1.3, -60); form(g, c, [-28, -22, 6, -38, 34, -20, 58, -6, 60, 6, 26, 12, -20, 26]); soft(g, cream, 6, -2, 30, -8, 58, 0, 54, 14, 28, 28, 0, 26); const o = 7 + k.cast * 10; mouth(k, 10, 8, 56, 4, o, '#ffffff', '#5a1420', 5); oval(g, '#14161f', 57, -5, 6.500, 5); eyes(k, '#ff3a3a', [[2, -11, 8, 5, 0.4], [28, -11, 7, 5, -0.3]], '', '#14161f'); },
    front: () => badge(g, 3, -122, 9, '#ff5a3a'),
  }); } },
  vilgax: { eyes: [6, -212], size: 1.22, draw: (k) => { const { g, t } = k, c = '#7c9a5c', armour = '#2c2a34', red = '#c83028'; body(k, {
    sh: [58, -178], wa: [36, -116], hi: [32, -80], hy: -208, arm: [31, 33, 88], leg: [33, 30, 28], c: armour, armC: [c, armour, c], legC: [armour, armour, armour], hand: 'claw', foot: 'boot',
    back: () => { for (const s of [-1, 1]) for (const [x, y, tx, ty] of [[44, -186, 56, -220], [58, -176, 86, -196], [62, -160, 92, -160]]) spike(g, armour, 22, s * x, y, s * tx, ty); },
    chest: () => { for (const s of [-1, 1]) { line(g, red, 4, s * 44, -172, s * 16, -130, s * 12, -86); line(g, red, 3, s * 18, -130, s * 44, -122); } poly(g, '#a8a8b4', -40, -88, 44, -88, 24, -60, 2, -52, -20, -60); },
    deco: (ex, ey, hx, hy, s) => { veins(g, red, ex, ey, hx, hy); for (const p of [0.15, 0.55]) spike(g, armour, 14, lerp(ex, hx, p), lerp(ey, hy, p), lerp(ex, hx, p) + s * 28, lerp(ey, hy, p) - 10); },
    head: () => { for (const s of [-1, 1]) { oval(g, dark(c, 0.3), 4 + s * 28, 4, 11, 14); oval(g, c, 5 + s * 28, 2, 8, 11); } for (let i = 0; i < 6; i++) { const x = -20 + i * 10; tail(g, i % 2 ? c : dark(c, 0.14), 13, x, 8, x + sin(t * 2 + i) * 5, 36, x * 1.15 + sin(t * 2.6 + i) * 7, 64 - Math.abs(i - 2.5) * 5, 0.3); } form(g, c, [-28, -14, -14, -44, 20, -46, 38, -14, 34, 14, 6, 24, -22, 14]); for (const [x, y] of [[-10, -30], [4, -36], [18, -30], [4, -22]]) oval(g, '#c8d070', x, y, 3.6, 2.6); line(g, dark(c, 0.6), 5, -16, -14, 2, -5); line(g, dark(c, 0.6), 5, 28, -15, 12, -5); eyes(k, '#ff3228', [[-5, -4, 8, 5, 0.4], [20, -4, 7.5, 5, -0.4]], '#3a0408'); },
  }); } },
};
function veins(g: Ctx, c: string, ex: number, ey: number, hx: number, hy: number) { line(g, c, 3, ex - 4, ey - 26, ex + 3, ey - 8, lerp(ex, hx, 0.4) - 4, lerp(ey, hy, 0.4), hx, hy - 10); }
