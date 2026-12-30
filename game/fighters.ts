import { ALIENS, drawAlien } from './aliens.ts';
import { badge } from './creature.ts';
import { alpha, at, type Ctx, cos, curve, ease, glow, lerp, line, max, mix, oval, PI, poly, ring, sin } from './draw.ts';

export type Look = { name: string; moves: [string, string, string]; hair: 'spiky' | 'long' | 'afro' | 'mohawk' | 'buns' | 'pony' | 'short' | 'bald' | 'alien'; extra?: string[]; tint: string; skin: string; eye: string; coat: string; trim: string; legs: string; boots: string };
export const LOOKS: Look[] = [
  { name: 'Blaze', moves: ['Kamehameha', 'Phoenix', 'Force field'], hair: 'spiky', tint: '#ff7a1f', skin: '#ffcfa3', eye: '#1c8fff', coat: '#2f6fe0', trim: '#ffd23f', legs: '#39407f', boots: '#c0503a' },
  { name: 'Lyra', moves: ['Rasengan', 'Black hole', 'Mirror'], hair: 'long', tint: '#9a68ff', skin: '#f9cdb0', eye: '#10b890', coat: '#16b8a6', trim: '#ff6fa5', legs: '#53358a', boots: '#e8b040' },
  { name: 'Atlas', moves: ['Serious Punch', 'Volcano', 'Golem'], hair: 'afro', tint: '#8a4a2c', skin: '#b87048', eye: '#ffb03a', coat: '#ee4a40', trim: '#ffe26a', legs: '#23876a', boots: '#f2f2f2' },
  { name: 'Riot', moves: ['Thunder Breathing', 'Dragon', 'Faraday cage'], hair: 'mohawk', tint: '#3fe86a', skin: '#e6ac7c', eye: '#ff3a5a', coat: '#5a4a86', trim: '#ff4fa0', legs: '#8a3568', boots: '#d6d6e6' },
  { name: 'Momo', moves: ['Explosion Magic', 'Giant pizza', 'Shadow Clones'], hair: 'buns', tint: '#ff6fae', skin: '#ffdcc0', eye: '#9a4ff0', coat: '#ffb52e', trim: '#ffffff', legs: '#2f9fd6', boots: '#e0456f' },
  { name: 'Sol', moves: ['Spirit Bomb', 'Ice dragon', 'Forest'], hair: 'pony', tint: '#f8d860', skin: '#cf9062', eye: '#2fa060', coat: '#52b843', trim: '#ffffff', legs: '#8a5630', boots: '#5a4a86' },
];

/** A character's looks are written as "hair extras" and seven colours in data/heroes.toon; those with a body of their own as "alien name" and the colour of their hands. */
const read = new Map<string, Look>();
export function lookOf(name: string, text: string): Look {
  let look = read.get(name);
  if (!look) {
    const [hair, extra, ...c] = text.split(' ');
    const [tint, skin, eye, coat, trim, legs, boots] = (hair === 'alien' ? Array<string>(7).fill(c[0]) : c).map((v) => '#' + v);
    read.set(name, (look = { name, moves: ['', '', ''], hair: hair as Look['hair'], extra: extra.split('+'), tint, skin, eye, coat, trim, legs, boots }));
  }
  return look;
}
/** Some powers change the body: gold hair, silver hair, steam. */
const FORMS: [RegExp, Partial<Look>][] = [
  [/Super Saiyan/, { hair: 'spiky', tint: '#ffe23a', eye: '#20d0b0' }], [/Ultra Instinct/, { hair: 'spiky', tint: '#e4ecff', eye: '#b0c0e0' }],
  [/Kaioken|Eight Gates/, { skin: '#ff8a70', tint: '#d03a2a', eye: '#ffffff' }], [/Gear Fifth/, { tint: '#ffffff', coat: '#ffffff', eye: '#ff5a5a' }],
];
export const formOf = (look: Look, move: string): Look => { if (look.hair === 'alien') return look; const form = FORMS.find(([test]) => test.test(move))?.[1]; return form ? { ...look, ...form } : look; };

/** Where the eyes are, for the close-up. */
export const eyesOf = (look: Look): [number, number] => { const a = look.hair === 'alien' ? ALIENS[look.extra![0]] : null, s = a?.size ?? 1; return a ? [a.eyes[0] * s, a.eyes[1] * s] : [0, -203]; };

/** All values run from 0 to 1. */
export type Pose = { cast?: number; guard?: number; hurt?: number; win?: number; down?: number; light?: string };

export const shade = (c: string, p = 0.45) => mix(c, '#0a0618', p);
export const tint = (c: string, p = 0.4) => mix(c, '#ffffff', p);

function limb(g: Ctx, color: string, w: number, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number) {
  g.lineCap = g.lineJoin = 'round';
  line(g, shade(color, 0.4), w, x0, y0, x1, y1, x2, y2);
  line(g, color, w * 0.62, x0 + w * 0.12, y0 - w * 0.08, x1 + w * 0.12, y1 - w * 0.08, x2 + w * 0.12, y2 - w * 0.08);
}

/** Feet at 0,0, about 250 units tall, facing right. Mirror it with a negative scale. */
/** Characters who are much larger than a person. The rest are drawn at a player's size. */
export const TALL: Record<string, number> = {
  'Way Big': 1.95, 'Humungousaur': 1.45, 'Four Arms': 1.18, 'Gravattack': 1.15, 'Vilgax': 1.12,
  'Big Mom': 1.65, 'Kaido': 1.55, 'Whitebeard': 1.45, 'Blackbeard': 1.25, 'Jinbe': 1.2, 'Franky': 1.15,
  'Hulk': 1.3, 'Thanos': 1.22, 'Broly': 1.25, 'Escanor': 1.2, 'All Might': 1.15, 'Gyomei': 1.15, 'Ryuk': 1.15,
};
/** Height of a character at normal scale, so that a giant can be fitted to the screen. */
export const heightOf = (look: Look) => 285 * (look.hair === 'alien' ? (ALIENS[look.extra![0]]?.size ?? 1) : 1);

export function drawFighter(g: Ctx, look: Look, t: number, pose: Pose) {
  if (look.hair === 'alien') return drawAlien(g, look.extra![0], t, pose);
  const { cast = 0, guard = 0, hurt = 0, win = 0, down = 0, light } = pose;
  const breath = sin(t * 2.2) * 1.6 * (1 - down);
  const wind = sin(t * 3.1);
  const gust = cast * 10 + guard * 6 + hurt * 14;
  oval(g, 'rgba(0,0,0,.55)', 0, 2, 58, 7);
  g.save();
  if (down) {
    g.translate(-60 * down, -8 * down);
    g.rotate((-PI / 2) * ease(down) * 0.96);
  }
  g.translate(-hurt * 12 + cast * 5, 0);
  g.rotate(-hurt * 0.14 + cast * 0.07 - guard * 0.05);

  /* cape: three folds that ripple */
  for (let k = 0; k < 3; k++) {
    const spread = 42 + k * 15 + gust * 2 + sin(t * 3.4 - k) * 6;
    g.fillStyle = [shade(look.trim, 0.62), shade(look.trim, 0.4), shade(look.trim, 0.2)][k];
    g.beginPath();
    g.moveTo(-6 - k * 4, -164);
    g.bezierCurveTo(-34 - k * 6, -140, -20 - spread * 0.6, -80, -14 - spread * 1.15, -18 - gust + sin(t * 4 + k) * 5);
    g.quadraticCurveTo(-24 - spread * 0.4, -26 + sin(t * 5 + k) * 4, -4 + k * 2, -34);
    g.closePath();
    g.fill();
  }
  backHair(g, look, t, wind, gust);
  if (look.extra?.includes('sword')) { line(g, '#1a1428', 13, -44, -84, 34, -216); line(g, '#c8d4e8', 6, -44, -84, 34, -216); line(g, '#ffc53d', 9, 20, -204, 40, -192); line(g, look.trim, 9, 33, -214, 47, -238); }

  /* far arm */
  const reach = max(cast, guard);
  const lift = win * 1.0;
  const farHand: [number, number] = [lerp(lerp(-32, 40, guard), -44, lift), lerp(lerp(-98, -140, guard), -238, lift)];
  limb(g, look.coat, 19, -22, -154, lerp(lerp(-36, 6, guard), -48, lift), lerp(lerp(-126, -124, guard), -188, lift), ...farHand);
  oval(g, look.skin, farHand[0], farHand[1], 8);

  /* legs with knee, cuff and boot */
  const step = cast * 12;
  for (const [hip, knee, foot] of [[-10, -17, -24 - step], [11, 17 + step, 24 + step]]) {
    limb(g, look.legs, 25, hip, -92, knee, -52, foot, -20);
    limb(g, look.boots, 21, foot, -28, foot, -14, foot, -10);
    g.fillStyle = shade(look.boots, 0.25);
    g.beginPath();
    g.roundRect(foot - 13, -13, 32, 13, 5);
    g.fill();
    line(g, tint(look.boots, 0.5), 3, foot - 11, -31, foot + 11, -31);
  }

  /* coat: body, lit front, folds, collar, belt, gem */
  g.save();
  g.translate(0, breath * 0.5);
  poly(g, look.coat, -30, -164, 30, -164, 25, -104, 34, -66, -35, -66, -25, -104);
  poly(g, shade(look.coat, 0.42), -30, -164, -8, -164, -11, -104, -13, -66, -35, -66, -25, -104);
  poly(g, tint(look.coat, 0.25), 16, -160, 28, -160, 24, -106, 15, -106);
  line(g, look.trim, 4, 3, -160, 3, -68);
  for (const y of [-148, -133, -118]) oval(g, tint(look.trim, 0.5), 10, y, 2.6);
  line(g, shade(look.coat, 0.55), 2.5, -20, -92, -24, -68);
  line(g, shade(look.coat, 0.3), 2.5, 18, -92, 24, -68);
  poly(g, look.trim, -20, -171, 0, -154, 20, -171, 26, -160, 2, -143, -26, -160);
  g.fillStyle = shade(look.trim, 0.25);
  g.fillRect(-27, -108, 54, 10);
  poly(g, tint(look.eye, 0.3), -2, -110, 8, -103, -2, -96, -12, -103);
  oval(g, look.coat, -28, -156, 14, 12);
  oval(g, tint(look.coat, 0.2), 28, -156, 14, 12);
  line(g, look.trim, 3, 17, -149, 40, -149);
  g.restore();

  /* neck and head */
  g.save();
  g.translate(hurt * -5, breath + hurt * 3);
  g.fillStyle = shade(look.skin, 0.35);
  g.fillRect(-8, -178, 16, 14);
  face(g, look, t, cast, guard, hurt, max(down, hurt));
  frontHair(g, look, t, wind, gust);
  if (look.extra) extras(g, look, t);
  g.restore();

  /* near arm: hangs, reaches forward to cast, or braces to guard */
  const hx = lerp(lerp(37, 78, reach), 48, lift);
  const hy = lerp(lerp(lerp(-96, -168, cast), -150, guard), -242, lift);
  limb(g, mix(look.coat, '#ffffff', 0.08), 21, 27, -154, lerp(lerp(41, 52, reach), 52, lift), lerp(lerp(-124, -148, reach), -192, lift), hx - 8 * reach, hy + 4);
  line(g, look.trim, 5, hx - 14 * reach - 4, hy - 9 + 10 * (1 - reach), hx - 14 * reach + 5, hy + 9);
  oval(g, look.skin, hx, hy, 9.5);
  if (look.extra?.includes('omnitrix')) badge(g, hx - 13 * reach - 1, hy - 13 * (1 - reach), 7, tint(look.eye, 0.25));
  if (reach > 0.3) for (const a of [-0.5, 0, 0.5]) line(g, look.skin, 4, hx, hy, hx + cos(a - 0.2) * 16, hy + sin(a - 0.2) * 16);

  /* rim light from the spell in play */
  if (light) {
    g.globalCompositeOperation = 'lighter';
    glow(g, light, hx + 22, hy, 40 + sin(t * 18) * 7, reach * 0.9);
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}

function face(g: Ctx, look: Look, t: number, cast: number, guard: number, hurt: number, closed: number) {
  const { skin } = look;
  oval(g, shade(skin, 0.3), -27, -204, 6, 9);
  g.fillStyle = skin;
  g.beginPath();
  g.moveTo(-28, -222);
  g.bezierCurveTo(-34, -184, -14, -169, 4, -168);
  g.bezierCurveTo(22, -170, 34, -186, 31, -222);
  g.bezierCurveTo(26, -250, -24, -250, -28, -222);
  g.fill();
  g.fillStyle = shade(skin, 0.28);
  g.beginPath();
  g.moveTo(-28, -222);
  g.bezierCurveTo(-34, -184, -14, -169, 4, -168);
  g.bezierCurveTo(-10, -178, -20, -192, -18, -222);
  g.fill();
  oval(g, alpha('#ff5f6f', 0.45), -9, -188, 6, 4);
  oval(g, alpha('#ff5f6f', 0.45), 24, -188, 5, 4);
  const blink = closed > 0.5 || t % 3.6 < 0.12;
  for (const [x, w] of [[-5, 8], [18, 7]]) {
    if (blink) line(g, '#2a1030', 3.4, x - w, -201, x, -198, x + w, -201);
    else {
      const open = 9.5 - cast * 2;
      oval(g, '#ffffff', x, -202, w, open);
      oval(g, look.eye, x + 2, -201, w * 0.68, open * 0.78);
      oval(g, '#12061f', x + 2.4, -201, w * 0.34, open * 0.46);
      oval(g, '#ffffff', x + 4, -204.5, 2);
      line(g, '#2a1030', 3, x - w, -207, x, -212 + cast * 2, x + w, -208);
    }
    const slant = (cast + guard * 0.5) * 5 - hurt * 6;
    line(g, shade(look.tint, 0.45), 4, x - 9, -217 + (x < 5 ? -slant : slant * 0.9), x + 8, -217 + (x < 5 ? slant : -slant * 0.9));
  }
  line(g, shade(skin, 0.42), 2.6, 10, -197, 13, -190, 9, -189);
  if (hurt > 0.3) oval(g, '#7a1230', 8, -178, 6, 5);
  else if (cast > 0.3) {
    oval(g, '#7a1230', 9, -179, 9, 5);
    line(g, '#ffffff', 2.6, 2, -181.5, 16, -181.5);
  } else curve(g, '#a03048', 3, 2, -180, 9, -174 - guard * 6, 17, -181);
}

function backHair(g: Ctx, look: Look, t: number, wind: number, gust: number) {
  const c = shade(look.tint, 0.4);
  if (look.hair === 'long') {
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? shade(look.tint, 0.25) : c;
      g.beginPath();
      g.moveTo(-10, -246);
      g.bezierCurveTo(-52 - k * 4, -236, -44 - k * 7 - gust, -160, -36 - k * 10 - gust * 1.6 + wind * 4, -92 + k * 9 + sin(t * 2.6 + k) * 5);
      g.quadraticCurveTo(-20 - k * 3, -120, -4, -176);
      g.fill();
    }
  } else if (look.hair === 'pony') {
    for (let k = 0; k < 3; k++) {
      g.fillStyle = [c, look.tint, tint(look.tint, 0.3)][k];
      g.beginPath();
      g.moveTo(-20, -244 + k * 3);
      g.bezierCurveTo(-74 - gust, -262 + k * 8, -78 - gust + wind * 6, -190, -58 - gust * 1.5 + wind * 9 + k * 4, -138 + k * 12);
      g.bezierCurveTo(-56, -180, -48, -214, -18, -226 - k * 3);
      g.fill();
    }
    oval(g, look.trim, -25, -240, 7, 9);
  } else if (look.hair === 'afro') {
    for (let i = 0; i < 16; i++) {
      const a = PI * 0.78 + (i / 15) * PI * 1.44;
      oval(g, i % 2 ? c : shade(look.tint, 0.2), 1 + cos(a) * 42, -224 + sin(a) * 40, 17);
    }
    oval(g, c, 0, -228, 46, 42);
  } else if (look.hair === 'buns') {
    for (const x of [-32, 32]) {
      oval(g, c, x, -258, 19);
      oval(g, look.tint, x + 2, -260, 15);
      ring(g, tint(look.tint, 0.4), 2.5, x + 2, -260, 9, 9, 3.4, 5.6);
      oval(g, look.trim, x * 0.82, -245, 6, 5);
    }
  }
}

function frontHair(g: Ctx, look: Look, t: number, wind: number, gust: number) {
  const c = look.tint;
  const dark = shade(c, 0.35);
  const lit = tint(c, 0.45);
  const cap = () => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-33, -206);
    g.bezierCurveTo(-42, -262, 38, -264, 36, -210);
    g.bezierCurveTo(30, -226, 20, -232, 8, -231);
    g.bezierCurveTo(-10, -232, -22, -224, -26, -200);
    g.closePath();
    g.fill();
    ring(g, lit, 4, 4, -226, 27, 24, 4.4, 5.6);
  };
  const lock = (fill: string, x: number, w: number, tipX: number, tipY: number, y = -236) => poly(g, fill, x - w, y, x + w, y, tipX, tipY);
  switch (look.hair) {
    case 'spiky':
      cap();
      for (let i = 0; i < 9; i++) {
        const a = PI * 0.98 + (i / 8) * PI * 0.98;
        const r = 62 + (i % 2) * 14 + sin(t * 3 + i) * 2 + gust * 0.4;
        const [x, y] = [1 + cos(a) * 28, -226 + sin(a) * 20];
        poly(g, i % 2 ? dark : c, x - sin(a) * 12, y + cos(a) * 12, x + sin(a) * 12, y - cos(a) * 12, 1 + cos(a - 0.16) * r, -222 + sin(a - 0.16) * r);
        line(g, lit, 2.4, x, y, 1 + cos(a - 0.14) * r * 0.82, -222 + sin(a - 0.14) * r * 0.82);
      }
      lock(c, -19, 9, -24 + wind, -204);
      lock(dark, -5, 8, -6 + wind, -212);
      lock(c, 9, 9, 12 + wind, -208);
      lock(c, 24, 9, 32 + wind, -204);
      break;
    case 'bald':
      oval(g, look.skin, 2, -226, 31, 25);
      ring(g, tint(look.skin, 0.6), 4, 4, -228, 24, 19, 4.3, 5.5);
      break;
    case 'short':
      cap();
      for (let i = 0; i < 6; i++) { const x = -26 + i * 10.5; poly(g, i % 2 ? dark : c, x - 9, -240, x + 9, -240, x + 3 + wind * 0.6, -254 - (i % 2) * 6); }
      for (let i = 0; i < 5; i++) lock(i % 2 ? dark : c, -21 + i * 11, 8, -25 + i * 13 + wind * 0.7, -207 - (i % 3) * 3);
      break;
    case 'long':
      cap();
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-28, -232);
      g.bezierCurveTo(-46, -200, -34 - gust * 0.5, -160, -30 + wind * 2, -130);
      g.quadraticCurveTo(-20, -170, -20, -214);
      g.fill();
      lock(c, -12, 12, -17, -206);
      lock(dark, 5, 10, 3, -214);
      lock(c, 20, 13, 33, -200);
      curve(g, lit, 2.6, -30, -222, -38, -190, -31, -150);
      break;
    case 'afro':
      for (let i = 0; i < 13; i++) {
        const a = PI * 1.03 + (i / 12) * PI * 0.94;
        oval(g, [c, shade(c, 0.15), tint(c, 0.12)][i % 3], 1 + cos(a) * 35, -226 + sin(a) * 30, 15);
      }
      for (let i = 0; i < 22; i++) ring(g, tint(c, 0.4), 2, -36 + (i * 37) % 76, -272 + (i * 23) % 40, 4, 4, i, i + 3.6);
      line(g, look.trim, 6, -30, -231, 2, -237, 33, -230);
      break;
    case 'mohawk':
      oval(g, alpha(dark, 0.5), 1, -228, 32, 20);
      for (let i = 0; i < 8; i++) {
        const p = i / 7;
        const [x, y] = [lerp(-31, 24, p), -238 - sin(p * PI) * 13];
        poly(g, i % 2 ? dark : c, x - 9, y + 9, x + 10, y + 9, x - 9 + wind * 2 - gust * 0.6, y - 34 - sin(p * PI) * 14);
        line(g, lit, 2.4, x, y + 4, x - 7 + wind * 2 - gust * 0.5, y - 26 - sin(p * PI) * 12);
      }
      ring(g, look.trim, 3, -29, -194, 4);
      break;
    case 'buns':
      cap();
      for (let i = 0; i < 6; i++) lock(i % 2 ? dark : c, -22 + i * 9.6, 7, -23 + i * 10, -211 + (i % 2) * 3);
      lock(c, -29, 5, -33 + wind, -178, -222);
      lock(c, 32, 5, 34 + wind, -178, -222);
      break;
    case 'pony':
      cap();
      lock(c, -10, 14, -26, -204);
      lock(dark, 7, 9, 0, -213);
      lock(c, 20, 14, 35 + wind, -196);
      curve(g, lit, 3, -24, -238, 0, -250, 24, -238);
  }
}

/** Hats, masks and other things that make a character recognisable. */
function extras(g: Ctx, look: Look, t: number) {
  const has = (n: string) => look.extra!.includes(n);
  const eyes = (c: string, w = 8, h = 6) => { for (const x of [-5, 18]) poly(g, c, x - w, -205 - h * 0.5, x + w, -203 - h * 0.2, x + w * 0.6, -203 + h, x - w * 0.7, -203 + h * 0.7); };
  const { tint: c, trim, skin, coat } = look;
  /* a mask over the whole head */
  const cover = (fill: string) => { oval(g, shade(fill, 0.35), 2, -210, 35, 41); oval(g, fill, 4, -211, 32, 38); ring(g, tint(fill, 0.4), 3.5, 5, -214, 25, 29, 4.2, 5.4); };
  if (has('ears')) for (const k of [-1, 1]) poly(g, k < 0 ? shade(skin, 0.25) : skin, 2 + k * 27, -212, 2 + k * 62, -222, 2 + k * 28, -190);
  if (has('marks')) { line(g, '#c01c30', 3.5, 20, -222, 25, -213, 19, -208); line(g, '#c01c30', 3, -16, -192, -8, -188); line(g, '#c01c30', 3, 22, -188, 29, -192); }
  if (has('beard')) { g.fillStyle = shade(c, 0.12); g.beginPath(); g.moveTo(-20, -190); g.quadraticCurveTo(-12, look.hair === 'long' ? -128 : -156, 10, look.hair === 'long' ? -120 : -158); g.quadraticCurveTo(28, -160, 32, -192); g.quadraticCurveTo(10, -178, -20, -190); g.fill(); line(g, c, 7, -4, -185, 9, -188, 23, -185); line(g, '#7a1230', 3, 5, -178, 15, -178); }
  if (has('mask')) poly(g, shade(coat, 0.3), -27, -194, 8, -188, 33, -195, 26, -172, 8, -164, -16, -171);
  if (has('blindfold')) poly(g, '#14101c', -30, -215, 34, -215, 33, -191, -28, -191);
  if (has('glasses')) { for (const x of [-6, 18]) ring(g, '#14101c', 3, x, -202, 11.5); line(g, '#14101c', 3, 5, -203, 7, -203); }
  if (has('band')) { poly(g, trim, -32, -229, 35, -231, 35, -217, -32, -214); poly(g, '#c8d4e8', -12, -229, 24, -230, 24, -217, -12, -216); ring(g, '#5a6a88', 2.4, 6, -223, 4.5); line(g, trim, 6, -30, -221, -54, -212 + sin(t * 4) * 4); }
  if (has('horns')) for (const k of [-1, 1]) { g.fillStyle = has('horns') && look.hair !== 'bald' && c.startsWith('#ffe0') ? c : '#f0e0d0'; g.beginPath(); g.moveTo(2 + k * 12, -244); g.quadraticCurveTo(2 + k * 34, -256, 2 + k * 36, -290); g.quadraticCurveTo(2 + k * 46, -252, 2 + k * 27, -234); g.fill(); }
  if (has('hood')) { ring(g, shade(coat, 0.3), 17, 1, -208, 37, 41, 2.5, 6.9); ring(g, coat, 9, 1, -208, 39, 43, 2.5, 6.9); }
  if (has('halo')) { ring(g, alpha('#ffb020', 0.45), 13, 1, -214, 63, 63, 2.75, 6.67); ring(g, '#ffd84d', 5, 1, -214, 63, 63, 2.75, 6.67); ring(g, '#fff4c0', 2, 1, -214, 69, 69, 2.75, 6.67); }
  if (has('laurel')) for (let i = 0; i < 9; i++) { const a = PI * 1.06 + (i / 8) * PI * 0.88, m = i < 4 ? 1 : -1; oval(g, i % 2 ? '#c89820' : '#ffe070', 2 + cos(a) * 35, -222 + sin(a) * 20, 11, 5, a + m * 1.1); }
  if (has('crescent')) { g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(8, -250, 15, 0.1, PI - 0.1); g.quadraticCurveTo(8, -234, 23, -249); g.fill(); }
  if (has('thirdeye')) { oval(g, '#ffd84d', 8, -224, 5.5, 9.5); oval(g, '#c02828', 8, -224, 3, 6.5); }
  if (has('eyepatch')) { line(g, '#14101c', 4, -31, -222, 34, -205); oval(g, '#14101c', 18, -203, 12, 11); }
  if (has('monkey')) { for (const k of [-1, 1]) { oval(g, shade(c, 0.15), 2 + k * 36, -206, 11, 13); oval(g, skin, 2 + k * 36, -206, 6, 8); } for (const k of [-1, 1]) line(g, c, 9, 2 + k * 31, -196, 2 + k * 24, -180, 2 + k * 14, -171); oval(g, tint(skin, 0.3), 9, -183, 17, 11); line(g, '#7a3020', 3, 0, -181, 9, -178, 19, -181); oval(g, '#5a2a1a', 6, -190, 2.4); oval(g, '#5a2a1a', 13, -190, 2.4); }
  if (has('pika')) { for (const k of [-1, 1]) { poly(g, k < 0 ? shade(skin, 0.2) : skin, 2 + k * 12, -240, 2 + k * 34, -296, 2 + k * 30, -226); poly(g, '#14101c', 2 + k * 24, -270, 2 + k * 34, -296, 2 + k * 32, -262); } oval(g, '#e83020', -20, -188, 9); oval(g, '#e83020', 30, -188, 8); }
  /* heads that are not human; the crown goes on top of them */
  if (has('elephant')) {
    const sway = sin(t * 1.6) * 3;
    for (const [x, w] of [[-38, 27], [44, 20]]) { oval(g, shade(skin, 0.3), x, -204 + sway * 0.4, w, 35); oval(g, tint(skin, 0.25), x + 2, -203 + sway * 0.4, w * 0.62, 25); }
    cover(skin);
    for (const [x, y] of [[-2, -156], [25, -170]]) poly(g, '#fffbe8', x < 0 ? 2 : 22, -184, x < 0 ? 11 : 28, -182, x, y);
    const at = (p: number) => [13 - sin(p * PI) * 9 + p ** 3 * (30 + sway), -200 + sin(p * PI * 0.62) * 74, 13.5 - p * 7] as const;
    for (const [fill, grow] of [[shade(skin, 0.3), 2.5], [tint(skin, 0.08), 0]] as const) for (let i = 0; i <= 28; i++) { const [x, y, r] = at(i / 28); if (!grow || i > 3) oval(g, fill, x, y, r + grow); }
    for (let i = 2; i < 8; i++) { const [x, y, r] = at(i / 9); curve(g, shade(skin, 0.22), 2, x - r * 0.75, y, x, y + 4, x + r * 0.75, y); }
    for (const x of [-10, 28]) { oval(g, '#ffffff', x, -206, 7.5, 6); oval(g, '#2a1a1a', x + 1, -205.5, 4, 5); oval(g, '#ffffff', x + 2.5, -208, 1.5); curve(g, shade(skin, 0.55), 3, x - 9, -207, x, -217, x + 9, -207); curve(g, shade(skin, 0.4), 3, x - 8, -219, x, -226, x + 8, -219); }
    line(g, '#fff4d8', 3, -2, -226, 9, -223, 20, -226); oval(g, '#e02838', 9, -230, 3.5, 6);
  }
  if (has('lionface')) {
    for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; const r = 47 + (i % 2) * 9 + sin(t * 2 + i) * 1.5; poly(g, i % 2 ? c : shade(c, 0.25), 3 + cos(a - 0.24) * 30, -208 + sin(a - 0.24) * 34, 3 + cos(a + 0.24) * 30, -208 + sin(a + 0.24) * 34, 3 + cos(a) * r, -208 + sin(a) * r); }
    cover(skin);
    oval(g, tint(skin, 0.5), 11, -187, 18, 13);
    poly(g, '#5a2418', 4, -198, 20, -198, 12, -189);
    curve(g, '#5a2418', 3, -3, -183, 12, -175, 27, -183);
    for (const x of [4, 19]) poly(g, '#ffffff', x - 2.5, -182, x + 2.5, -182, x, -174);
    for (const x of [-7, 23]) { oval(g, '#ffffff', x, -207, 7.5, 6); oval(g, look.eye, x + 1.5, -207, 4.4, 5.2); oval(g, '#14101c', x + 1.5, -207, 2, 4); line(g, shade(c, 0.3), 4, x - 8, -214, x + 7, -215); }
    line(g, '#e02838', 4, 9, -238, 9, -220);
  }
  if (has('jagannath')) {
    oval(g, shade(skin, 0.4), 3, -209, 43, 43); oval(g, skin, 5, -210, 40, 40);
    for (const x of [-12, 25]) { oval(g, '#e02838', x, -210, 17); oval(g, '#ffffff', x, -210, 14); oval(g, '#14101c', x, -210, 7.5); oval(g, '#ffffff', x + 2.5, -213, 2); }
    curve(g, '#e02838', 6, -18, -190, 7, -168, 33, -190);
    poly(g, '#ffc040', 1, -240, 13, -240, 7, -218); poly(g, '#e02838', 4, -240, 10, -240, 7, -226);
  }
  if (has('tilak')) { poly(g, '#ffffff', 0, -238, 5, -238, 7, -216, 9, -216, 11, -238, 16, -238, 12, -209, 4, -209); line(g, '#e02838', 3.5, 8, -238, 8, -215); }
  if (has('feather')) { const w = sin(t * 2.2) * 3; curve(g, '#3a8a4a', 3, 10, -254, 16 + w, -274, 26 + w, -296); oval(g, '#2a9a58', 27 + w, -299, 11, 18, 0.35); oval(g, '#ffd050', 28 + w, -302, 7.5, 11, 0.35); oval(g, '#20b0c0', 28 + w, -302, 5.5, 8, 0.35); oval(g, '#1c2a80', 28 + w, -300, 3.2, 4.6, 0.35); }
  if (has('falcon')) { cover(c); oval(g, '#f4e8d0', 14, -200, 22, 25); poly(g, '#14101c', 12, -204, 20, -204, 14, -176); eyes(look.eye); oval(g, '#14101c', 19, -203, 3.5); oval(g, '#14101c', -4, -203, 3); poly(g, '#7a4a10', 22, -208, 48, -200, 53, -182, 40, -190, 22, -188); poly(g, '#ffc53d', 24, -205, 46, -199, 49, -189, 38, -194, 24, -194); poly(g, trim, -34, -190, -28, -236, -38, -232, -48, -170); }
  if (has('mukut')) {
    poly(g, '#b07810', -29, -232, -31, -254, -17, -262, -12, -284, 0, -296, 3, -316, 8, -296, 19, -284, 24, -262, 37, -254, 35, -232);
    poly(g, '#ffd84d', -25, -235, -26, -251, -13, -258, -8, -281, 3, -293, 14, -281, 19, -258, 32, -251, 31, -235);
    curve(g, '#c08a10', 3, -13, -258, 3, -250, 19, -258); curve(g, '#c08a10', 3, -8, -281, 3, -274, 14, -281); line(g, '#fff4c0', 3, -26, -236, 33, -236);
    oval(g, '#e02848', 3, -264, 5, 7); for (const x of [-15, 22]) oval(g, '#20a878', x, -244, 3.5); oval(g, '#fff4c0', 3, -314, 4);
  }
  if (has('bindi')) { oval(g, '#e02030', 8, -221, 3.6); for (const x of [-27, 33]) { oval(g, '#ffd84d', x, -190, 4.5); oval(g, '#ffd84d', x, -181, 3, 5); } }
  if (has('ribbon')) { poly(g, shade(trim, 0.3), -32, -231, 36, -233, 36, -220, -32, -217); poly(g, trim, -32, -231, 36, -233, 36, -224, -32, -221); oval(g, '#fff4c0', 9, -226, 5.5); oval(g, coat, 9, -226, 3.5); }
  if (has('hat')) { for (const k of [-1, 1]) { line(g, shade(coat, 0.55), 4, 2 + k * 24, -256, 2 + k * 40, -257); oval(g, shade(coat, 0.55), 2 + k * 52, -258, 15, 6, k * -0.15); }; poly(g, shade(coat, 0.45), -30, -232, -28, -262, -18, -268, -14, -288, 18, -288, 22, -268, 32, -262, 35, -232); poly(g, trim, -30, -232, -30, -241, 35, -241, 35, -232); oval(g, trim, 3, -262, 7, 8); oval(g, '#ffffff', 3, -262, 3); }
  if (has('kabuto')) { poly(g, shade(coat, 0.45), -46, -190, -36, -236, 38, -236, 48, -190, 36, -204, 33, -224, -28, -224, -33, -204); g.fillStyle = shade(coat, 0.25); g.beginPath(); g.ellipse(2, -230, 37, 32, 0, PI, 0); g.fill(); poly(g, trim, -36, -231, 40, -231, 48, -222, -32, -222); for (const k of [-1, 1]) curve(g, trim, 7, 4 + k * 4, -240, 4 + k * 38, -256, 4 + k * 32, -296); oval(g, trim, 4, -241, 8); }
  if (has('antlers')) for (const k of [-1, 1]) { curve(g, '#c8a878', 7, 2 + k * 14, -246, 2 + k * 44, -258, 2 + k * 40, -306); line(g, '#c8a878', 5, 2 + k * 31, -258, 2 + k * 58, -276); line(g, '#c8a878', 4.5, 2 + k * 39, -280, 2 + k * 20, -302); }
  if (has('disk')) { oval(g, '#b04010', 2, -276, 20); oval(g, '#ff8030', 2, -277, 17); oval(g, '#ffc070', -3, -283, 5); }
  if (has('ibis')) { cover(c); oval(g, tint(c, 0.12), 12, -205, 22, 24); for (const [w, k] of [[11, '#14101c'], [5, '#4a4a68']] as const) curve(g, k, w, 24, -204, 66, -204, 68, -160); for (const x of [-4, 20]) { oval(g, '#ffffff', x, -211, 7, 6); oval(g, '#14101c', x + 1.5, -211, 4); } poly(g, trim, -34, -190, -28, -236, -38, -232, -48, -170); }
  if (has('crown')) { poly(g, '#c08a10', -24, -238, -28, -262, -14, -250, 2, -272, 18, -250, 32, -262, 28, -238); poly(g, '#ffd84d', -20, -240, -24, -256, -13, -246, 2, -265, 17, -246, 28, -256, 24, -240); oval(g, '#ff3060', 2, -249, 4); }
  if (has('straw')) { oval(g, '#a87420', 2, -236, 62, 13, -0.05); oval(g, '#f0cc60', 2, -239, 59, 11, -0.05); g.fillStyle = '#f0cc60'; g.beginPath(); g.ellipse(2, -241, 34, 30, -0.05, PI, 0); g.fill(); g.fillStyle = '#d02030'; g.fillRect(-32, -251, 68, 10); for (let i = 0; i < 5; i++) curve(g, '#c89838', 2, -24 + i * 13, -252, 2, -268, 28 - i * 13, -252); }
  if (has('cap')) { g.fillStyle = coat; g.beginPath(); g.ellipse(1, -228, 36, 31, 0, PI, 0); g.fill(); poly(g, shade(coat, 0.35), 4, -231, 58, -226, 56, -218, 4, -221); poly(g, tint(coat, 0.4), -24, -244, -8, -254, -10, -247, -22, -238); oval(g, '#ffffff', 14, -240, 9); oval(g, trim === '#ffffff' ? coat : trim, 14, -240, 5); }
  if (has('wizard')) { poly(g, shade(coat, 0.35), -50, -232, 54, -236, 40, -224, -36, -221); poly(g, coat, -34, -234, -6, -292, -24 + sin(t * 2) * 3, -318, 18, -290, 38, -236); poly(g, trim, -34, -234, -31, -243, 35, -245, 38, -236); }
  if (has('cowl') || has('batcowl') || has('catcowl')) {
    if (has('catcowl')) cover(c); else { g.fillStyle = c; g.beginPath(); g.moveTo(-32, -190); g.bezierCurveTo(-46, -274, 52, -274, 36, -192); g.lineTo(28, -196); g.lineTo(8, -190); g.lineTo(-22, -194); g.fill(); ring(g, tint(c, 0.35), 3.5, 4, -218, 28, 26, 4.2, 5.5); }
    if (!has('cowl')) for (const k of [-1, 1]) poly(g, c, 2 + k * 10, -240, 2 + k * 32, has('batcowl') ? -286 : -266, 2 + k * 33, -222);
    eyes(look.eye);
  }
  if (has('jackal')) { cover(c); for (const k of [-1, 1]) { poly(g, c, 2 + k * 7, -240, 2 + k * 23, -304, 2 + k * 33, -224); poly(g, trim, 2 + k * 14, -244, 2 + k * 23, -288, 2 + k * 28, -234); } poly(g, shade(c, 0.3), 12, -206, 62, -190, 66, -181, 58, -174, 14, -172); poly(g, tint(c, 0.12), 12, -208, 60, -191, 58, -186, 14, -186); oval(g, '#000000', 62, -188, 6, 5); eyes(look.eye); poly(g, trim, -34, -190, -30, -230, -40, -226, -50, -168); }
  if (has('webmask')) { cover(c); for (let k = 0; k < 7; k++) { const a = -PI + k * 0.52; line(g, shade(c, 0.6), 1.6, 8, -206, 4 + cos(a) * 31, -210 + sin(a) * 37); } for (const r of [12, 23]) ring(g, shade(c, 0.6), 1.6, 7, -208, r, r * 1.15); for (const [x, k] of [[-9, -1], [20, 1]]) { oval(g, '#100814', x, -207, 13, 11, k * 0.5); oval(g, '#ffffff', x, -207, 9.5, 8, k * 0.5); } }
  if (has('helm')) { cover(c); poly(g, look.trim, -18, -232, 26, -232, 33, -204, 24, -176, 6, -170, -12, -178, -22, -204); g.globalCompositeOperation = 'lighter'; glow(g, look.eye, 6, -204, 40, 0.8); g.globalCompositeOperation = 'source-over'; eyes('#ffffff', 8, 4); line(g, shade(look.trim, 0.5), 2.5, -4, -184, 18, -184); }
  if (has('vader')) { poly(g, '#050508', -52, -176, -40, -238, 0, -262, 40, -238, 54, -176, 30, -184, -26, -184); poly(g, '#2a2a38', -38, -206, -32, -238, 0, -256, 8, -254, -18, -232); poly(g, '#1c1c28', -22, -216, 32, -216, 34, -190, 14, -168, -6, -170, -22, -190); eyes(look.eye, 9, 7); poly(g, '#8a90a8', -4, -188, 16, -188, 22, -172, -8, -172); for (let k = 0; k < 4; k++) line(g, '#0a0a10', 2.4, -2 + k * 6, -187, -4 + k * 7, -173); }
}
