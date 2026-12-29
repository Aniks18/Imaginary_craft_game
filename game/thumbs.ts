import { drawFighter, LOOKS } from './fighters.ts';
import { drawLayer, drawSky, WORLD_COUNT } from './worlds.ts';
import { mix } from './draw.ts';

/** Small still pictures for the loadout screen. */
export function paintPortrait(c: HTMLCanvasElement, index: number) {
  const g = c.getContext('2d')!;
  const look = LOOKS[index];
  const f = g.createLinearGradient(0, 0, 0, c.height);
  f.addColorStop(0, mix(look.trim, '#0a0618', 0.35));
  f.addColorStop(1, mix(look.coat, '#0a0618', 0.55));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = f;
  g.fillRect(0, 0, c.width, c.height);
  const s = c.width / 132;
  g.setTransform(s, 0, 0, s, c.width / 2, c.height * 0.56 + 210 * s);
  drawFighter(g, look, 1, {});
}

export function paintArena(c: HTMLCanvasElement, index: number) {
  const g = c.getContext('2d')!;
  const [w, h] = [c.width, c.height];
  const list = index < 0 ? Array.from({ length: WORLD_COUNT }, (_, i) => i) : [index];
  list.forEach((world, i) => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const [a, b, lean] = [(i / list.length) * w, ((i + 1) / list.length) * w, list.length > 1 ? 9 : 0];
    g.beginPath();
    g.moveTo(a + lean, 0); g.lineTo(b + lean + 1, 0); g.lineTo(b - lean + 1, h); g.lineTo(a - lean, h);
    if (index >= 0) g.rect(0, 0, w, h);
    g.clip();
    drawSky(g, world, 1, w, h);
    const s = h / 640;
    g.setTransform(s, 0, 0, s, w / 2, h * 0.86);
    for (const layer of [0, 1, 2]) drawLayer(g, world, layer);
    g.restore();
  });
}
