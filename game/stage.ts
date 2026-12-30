import type { Match } from '../lib/match.ts';
import { RULES } from '../lib/rules.ts';
import type { Concept, Side, Spell } from '../lib/types.ts';
import { drawFury, SIGNATURE } from './anime.ts';
import { drawAttack } from './attacks.ts';
import { BUZZ, knock, type Pattern, rumble } from './buzz.ts';
import { drawBurst, drawContact, drawCracks, drawDust, drawLock, drawRelease, drawSkid, drawStruggle, drawWindUp, flungBy, planOf, storyTime } from './clash.ts';
import { drawDescent, drawGlory, drawJudgement } from './divine.ts';
import type { Env } from './flight.ts';
import { alpha, at, type Ctx, cos, ease, easeOut, floor, glow, lerp, line, max, min, oval, PALETTE, type Palette, PI, poly, pop, ring, rnd, sin, TAU, TYPE, unit } from './draw.ts';
import { statureOf } from './bodies.ts';
import { drawFighter, eyesOf, formOf, heightOf, type Look, lookOf, LOOKS, type Pose, TALL } from './fighters.ts';
import { drawGuard, drawImpact } from './guards.ts';
import { burst } from './flight.ts';
import { Mosaic } from './mosaic.ts';
import { drawSeam, drawShatter, endsWorlds, seamEdge, settle, worldOf } from './realms.ts';
import { tintOf } from './skins.ts';
import type { Sound } from './sounds.ts';
import { drawAir, drawLayer, drawSky, WORLD_COUNT } from './worlds.ts';

/** `loud` when the player is choosing this move, not when the menu shows it by itself. */
export type Demo = { side: Side; concept: Concept; loud?: boolean };
/** `demo` shows a move on the loadout screen; `arena` is a world, or -1 to travel every round. */
export type View = Match & { looks: [number, number]; preview: Concept | null; demo: Demo | null; arena: number };
type Camera = [x: number, y: number, zoom: number];
type Caption = { text: string; place: 'left' | 'right' | 'middle' | 'round'; note?: string } | null;

const FILM = { intro: 3.3, cast: 2.3, fizzle: 1.5 }; // a clash plans its own length
const flungNot = { x: 0, lift: 0, down: 0, land: 0 };
const OPENING = 1.3;
const SCALE = 0.92; // fighters are kept small so the world and the spells have room
const NIGHT = '#040210';
const COUNT = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
const roundName = (n: number) => `Round ${COUNT[n] ?? n}`;
const paletteOf = (c: Concept) => tintOf(c) ?? PALETTE[c.element];
const moveOf = (c: Concept) => c.base || c.name;
const isBold = (c: Concept) => SIGNATURE.has(c.effect) || c.cost >= 8 || !!c.hero || !!c.divine;
const FROM_HAND = new Set(['energy', 'spiral', 'slash', 'rush', 'clones', 'aura', 'seal']);
const title = (s: string) => s.slice(0, 1).toUpperCase() + s.slice(1);
/** The words as typed; under a god's name, the place where that god is honoured. A god called by the place alone gets the name. */
const named = (s: Spell) => {
  const { name, hero } = s.concept, said = s.said ?? name;
  return { text: title(hero?.place?.toLowerCase().includes(said.toLowerCase()) ? hero.name : said), note: hero?.place };
};
/** Ideas that look the same keep their shape while more is typed. */
const shapeOf = (c: Concept) => c.effect + (c.base ?? c.name) + (c.hero?.name ?? '');

/** The same sum as --heart in app/globals.css. */
const heartSize = (W: number, H: number) => min(max(104, H * 0.096), W * 0.19, H * 0.2);

export class Stage {
  /** Share of the turn's time that is left, set by the clock in the page. */
  timeLeft = 1;
  onFilmEnd: () => void = () => {};
  onCaption: (c: Caption) => void = () => {};
  onBuzz: (pattern: Pattern) => void = () => {};
  private mosaic: Mosaic;
  private view: View | null = null;
  private since = 0;
  private ended = false;
  private frame = 0;
  private last = 0;
  private now = 0;
  private slow = 0;
  private caption = '';
  private hitAt = 0;
  private fell = 0;
  private forming = { name: '', grow: 0 };
  private cued = new Set<string>();
  private second = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');
  private watcher: ResizeObserver;
  /** While true, time stands still. */
  paused = false;
  private still = false; // the standing picture has been painted

  constructor(canvas: HTMLCanvasElement, font: string, private covered: () => [bottom: number, side: number], private idleText: string, private sound: Sound) {
    this.mosaic = new Mosaic(canvas, font);
    this.watcher = new ResizeObserver(() => { this.mosaic.resize(); if (this.view) this.paint(); });
    this.watcher.observe(canvas);
    this.mosaic.resize();
    const loop = (ms: number) => {
      this.frame = requestAnimationFrame(loop);
      const step = ms - this.last;
      if (step < 24) return;
      this.last = ms;
      /* a slow computer gets a softer picture instead of a stuttering one */
      if (this.paused) {
        if (!this.still && this.view) this.paint();
        this.still = true;
        return;
      }
      this.still = false;
      if (!document.hidden) this.slow = step > 48 && step < 400 ? this.slow + 1 : max(0, this.slow - 1);
      if (this.slow > 24 && this.mosaic.quality > 0.5) {
        this.mosaic.quality *= 0.75;
        this.mosaic.resize();
        this.slow = 0;
      }
      this.now += min(400, step) / 1000; // keeps real time on slow devices too, so that two online players stay together; a hidden tab pauses the film
      if (this.view) this.paint();
    };
    this.frame = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.watcher.disconnect();
  }

  show(view: View) {
    if (view.phase !== this.view?.phase || view.round !== this.view.round) {
      this.since = this.now;
      this.ended = false;
      this.cued.clear();
      this.second = 0;
      if (view.phase === 'attack' || view.phase === 'defend') this.forming = { name: '', grow: 0 };
    }
    this.view = view;
    this.still = false;
    const a = view.attack?.concept ?? (view.phase === 'attack' ? view.preview : view.phase === 'menu' ? (view.demo?.concept ?? null) : null);
    const d = view.defense?.concept ?? (view.phase === 'defend' ? view.preview : null);
    /* an idea nobody has written about yet is woven between the names of the known ones */
    const text = (c: Concept) => (c.extract ? `${c.name}. ${c.extract} ` : this.idleText.split('. ').map((w, i) => (i % 3 ? w : c.name)).join('. '));
    if (a && d) this.mosaic.write(...((view.attacker ? [text(d), text(a)] : [text(a), text(d)]) as [string, string]));
    else this.mosaic.write(a ? text(a) : this.idleText);
  }

  /** Plays a sound once per phase, at the moment the film first gets there. */
  private once(id: string, play: () => void) {
    if (this.cued.has(id)) return;
    this.cued.add(id);
    play();
  }

  private say(c: Caption) {
    const key = c ? c.place + c.text : '';
    if (key !== this.caption) this.onCaption(c);
    this.caption = key;
  }

  private paint() {
    const { art, front: g, width: W, height: H } = this.mosaic;
    const v = this.view!;
    const real = this.now - this.since;
    const plan = v.phase === 'clash' ? planOf(v.verdict!, v.attack!.concept, v.defense?.concept ?? null, isBold(v.attack!.concept)) : null;
    /* heaven opens before a god attacks; that moment runs from -OPENING to 0 */
    const opening = v.phase === 'cast' && v.attack!.concept.divine ? OPENING : 0;
    const time = plan && !this.calm.matches ? storyTime(real, plan.slow) : real - opening;
    const t = this.calm.matches ? 1.3 : this.now - (plan ? real - time : 0);
    const world = v.arena < 0 ? v.round % WORLD_COUNT : v.arena;
    const menu = v.phase === 'menu';

    /* the visible world is 900 units high, but at least 560 wide for a phone and no wider than the ground is drawn */
    const wide = max(560, min(2500, (900 * W) / H));
    const tall = (wide * H) / W;
    const [bottom, beside] = this.covered();
    const half = (0.5 - beside / W) * wide; // from the middle to where the controls begin
    const gap = menu ? min(300, wide * 0.27, half * (beside ? 0.64 : 1)) : min(430, wide * 0.31);
    const ground = (H - bottom - min(34, H * 0.05)) / H;
    let home: Camera = [0, tall * (0.5 - ground), 1];

    const A = menu ? (v.demo?.side ?? 0) : v.attacker;
    const dir = A ? -1 : 1;
    const ax = -dir * gap;
    const dx = dir * gap;
    const near = min(1, gap / 330);
    const lying = wide * 0.5 - gap - 330; // how far out somebody can lie and still be in the picture; inward on a phone
    const close = min(1.9, (wide * 0.55) / 200);
    const meetX = (k: number) => dir * k * (k > 0 ? gap - 110 : gap * 0.8);

    /* what the spells and people are doing right now */
    const spell = { grow: 0, strike: 0, hit: 0 };
    const guard = { up: 0, hit: 0 };
    let cam: Camera = home;
    let shake = 0;
    let flash = 0;
    let roll = 0;
    let meetAt = 0; // where two attacks hold each other, from 0 in the middle to 1 at the defender or -1 at the attacker
    let grind = 0; // 0..1 while attack and guard press against each other
    const slide: [number, number] = [0, 0]; // the whole stance moves
    const fling = [flungNot, flungNot]; // only the body moves
    const power = 0.6 + (v.attack?.concept.cost ?? 5) * 0.05;
    const hard = unit((v.verdict?.damage ?? 0) / 42);
    let drain = 1;
    /* the light behind a god, for each side */
    const glory: [number, number] = [0, 0];
    let caption: Caption = null;
    const pose: [Pose, Pose] = [{}, {}];
    const D = A ? 0 : 1;
    const attack = v.attack?.concept ?? (v.phase === 'attack' ? v.preview : menu ? (v.demo?.concept ?? null) : null);
    const defense = v.defense?.concept ?? (v.phase === 'defend' ? v.preview : null);
    const side = (s: number) => (s ? 'left' : 'right') as 'left' | 'right';

    const live = v.phase === 'attack' || menu ? attack : v.phase === 'defend' ? defense : null;
    /* giants: how many times a player's size, as far as the screen allows, and how high each side reaches */
    const roof = tall * ground - 30;
    const sizeOf = (c: Concept) => (0.6 + c.cost * 0.055) * near;
    const growth = (c: Concept | null) => { if (!c?.hero || menu) return 1; const h = heightOf(lookOf(c.hero.name, c.hero.look)) * SCALE * 1.06; return max(1, min(TALL[c.hero.name] ?? 1, roof / h, wide / h)); };
    const [kA, kD] = [growth(attack), growth(defense)];
    const reach = (c: Concept | null, k: number) => (!c || menu ? 0 : max(k > 1 ? heightOf(lookOf(c.hero!.name, c.hero!.look)) * SCALE * 1.06 * k : 0, min(roof, statureOf(moveOf(c)) * sizeOf(c))));
    const [highA, highD] = [reach(attack, kA), reach(defense, kD)];
    /* pulls the camera back until something this high fits, with the ground still in view */
    const fitting = (c: Camera, high: number): Camera => { if (high < 330) return c; const z = min(c[2], (0.84 * tall) / high); return [c[0], lerp(c[1], (-0.36 * tall) / z, unit((c[2] - z) / 0.25)), z]; };
    const { sound } = this;
    const [ear, far] = [-dir * 0.55, dir * 0.55]; // attacker and defender, left and right
    const shape = live && shapeOf(live) + A + (menu && v.demo?.loud ? '!' : '');
    if (live && shape && shape !== this.forming.name) {
      this.forming = { name: shape, grow: 0 };
      if (!menu || v.demo?.loud) sound.move('charge', live, { len: 1.15, level: 0.45, from: v.phase === 'defend' ? far : ear, solo: 'preview' });
    }
    if (v.phase === 'attack' || v.phase === 'defend') {
      const left = Math.ceil(this.timeLeft * (v.phase === 'attack' ? RULES.attackSeconds : RULES.defendSeconds));
      if (left !== this.second && left > 0) {
        if (this.second) sound.scene(left <= 5 ? 'late' : 'tick');
        if (v.hp[v.phase === 'attack' ? A : D] <= 25 && left % 2) sound.scene('heart', 0.6);
        this.second = left;
      }
    }
    this.forming.grow = this.calm.matches ? (live ? 1 : 0) : lerp(this.forming.grow, live ? 1 : 0, 0.13);

    if (v.phase === 'attack') {
      spell.grow = this.forming.grow * 0.72;
      pose[A] = { cast: this.forming.grow * 0.45 };
      cam = [ax * 0.1, home[1], 1.03];
      if (v.round > 1) this.once('round', () => sound.scene('next', 0.7));
      if (v.round > 1 && time < 1.1) caption = { text: roundName(v.round), place: 'round' };
    } else if (v.phase === 'intro') {
      const shot = floor(time / 0.95);
      const s = shot === 0 ? -1 : 1;
      if (shot < 2) {
        this.once('enter' + shot, () => sound.scene('enter', 0.8));
        cam = [s * gap - s * lerp(70, 40, ease((time % 0.95) / 0.95)), -150, lerp(close * 0.92, close, (time % 0.95) / 0.95)];
        pose[shot] = { win: 0, guard: 0.5 * ease((time % 0.95) / 0.4) };
        caption = { text: LOOKS[v.looks[shot]].name, place: side(shot) };
      } else {
        const p = ease((time - 1.9) / 0.5);
        this.once('round', () => sound.scene('round'));
        cam = [0, lerp(-120, home[1], p), lerp(1.3, 1, p)];
        caption = { text: roundName(1), place: 'round' };
      }
    } else if (v.phase === 'cast' && time < 0) {
      const p = 1 + time / OPENING;
      this.once('heaven', () => { sound.scene('heaven'); sound.prepare(attack!); });
      if (p > 0.28) this.once('down', () => { sound.scene('land', 0.7); this.onBuzz(BUZZ.god); });
      glory[A] = ease((p - 0.3) / 0.5);
      const z = lerp(1.02, max(1.05, close * 0.74), ease((p - 0.1) / 0.9));
      cam = [ax + dir * 30 * p, min(lerp(-560, -190, ease(p / 0.5)), 300 - (tall * 0.5) / z), z];
      shake = p > 0.28 ? 0.55 * (1 - unit((p - 0.28) / 0.35)) : 0.05;
      if (p > 0.3) caption = { ...named(v.attack!), place: side(A) };
    } else if (v.phase === 'cast') {
      const shot = time < 1 ? 0 : 1;
      this.once('charge', () => { sound.move('charge', attack!, { len: 2.1, from: ear, solo: 'preview' }); sound.prepare(attack!); });
      if (time > 0.2 && isBold(attack!) && !this.calm.matches) this.once('cut', () => sound.scene('cutIn', 0.6));
      spell.grow = shot ? lerp(0.3, 1, pop((time - 1) / 0.9)) : 0;
      pose[A] = { cast: ease(time / 0.45) };
      cam = shot ? [lerp(ax, ax * 0.3, easeOut((time - 1) / 0.35)), lerp(-150, -260, easeOut((time - 1) / 0.35)), lerp(close, 1.18, ease((time - 1) / 1.2))] : [ax + dir * 40, -145, lerp(close * 0.86, close, ease(time))];
      /* a giant is shown from the feet up */
      if (highA > 330) { const whole = fitting([ax * 0.75, cam[1], cam[2]], highA), p = shot ? 1 : ease(time / 0.85); cam = [lerp(cam[0], whole[0], p), lerp(-90, whole[1], p), lerp(close * 0.9, whole[2], p)]; }
      caption = { ...named(v.attack!), place: side(A) };
    } else if (v.phase === 'defend') {
      /* the attack hangs in the sky and creeps closer as the time runs out */
      spell.grow = 1;
      spell.strike = 0.1 * ease(1 - this.timeLeft);
      pose[A] = { cast: 0.8 };
      pose[D] = { guard: this.forming.grow * 0.8 };
      guard.up = this.forming.grow * 0.75;
      cam = [dx * 0.1, home[1], 1.03];
    } else if (v.phase === 'clash') {
      const { blocked, damage, back, why } = v.verdict!;
      const guarded = !!defense;
      const { ready, go, touch, burst: broke } = plan!;
      const blow = time - broke;
      drain = 0;
      spell.grow = 1;
      spell.strike = 0.1;
      pose[A] = { cast: 1 };
      guard.up = guarded ? pop(time / 0.5) : 0;
      const { meet } = plan!;
      /* the seam moves toward whoever is weaker, trembling on the way */
      const push = !meet ? 0 : blocked >= 65 ? -0.3 - (blocked - 65) / 90 : (65 - blocked) / 45;
      if (meet) meetAt = min(1, push) * ease((time - touch) / (broke - touch)) ** 1.5 + (time > touch && blow < 0 ? sin(time * 13) * 0.05 : 0);
      const seam = meet ? meetX(meetAt) : 0;
      if (time < ready) {
        this.once('guard', () => sound.move('charge', defense!, { len: 1.15, level: 0.85, from: far, solo: 'preview' }));
        pose[D] = { guard: ease(time / 0.3) };
        cam = [dx - dir * 46, -145, lerp(close, close * 0.84, ease(time / ready))];
        shake = 0.3 * (1 - unit(time / 0.35));
        caption = { ...named(v.defense!), place: side(D) };
      } else if (time < go) {
        /* the attacker leans back and gathers everything */
        const p = (time - ready) / (go - ready);
        this.once('wind', () => sound.scene('wind', 0.9));
        spell.strike = 0.1 * (1 - p);
        pose[A] = { cast: lerp(1, 0.1, easeOut(p)) };
        pose[D] = { guard: guarded ? 1 : 0 };
        slide[A] = -dir * 26 * easeOut(p);
        cam = [ax + dir * 60, -160, lerp(close * 0.82, close * 0.98, ease(p))];
        roll = -dir * 0.035 * p;
        shake = 0.12 * p;
      } else if (time < touch) {
        const flight = (time - go) / (touch - go), p = ease(flight);
        this.once('strike', () => { sound.move('strike', attack!, { len: 1.15, level: 0.95, from: ear, to: far }); this.onBuzz(BUZZ.launch); });
        spell.strike = 0.96 * flight ** 1.5;
        slide[A] = dir * 44 * (easeOut(flight * 4) - 0.6 * ease(flight));
        pose[D] = { guard: guarded ? 1 : 0 };
        if (meet) this.once('answer', () => sound.move('strike', defense!, { len: 1.15, level: 0.8, from: far, to: ear }));
        cam = [lerp(ax * 0.5, meet ? 0 : dx - dir * 90, p), lerp(home[1] - 40, -165, p), lerp(1.08, meet ? 1.3 : 1.6, p)];
        roll = dir * 0.03 * p;
      } else if (blow < 0) {
        /* neither gives way yet: the guard slides, trembles and cracks as far as it is losing */
        const p = (time - touch) / (broke - touch), lose = 1 - blocked / 100;
        this.once('touch', () => { sound.scene(meet ? 'collide' : 'touch'); if (broke - touch > 0.3) sound.scene('grind', 0.6 + power * 0.4); this.onBuzz(rumble(blocked)); });
        grind = max(0.001, p);
        spell.strike = 0.96 + sin(time * 50) * 0.008;
        pose[A] = { cast: 1 };
        pose[D] = { guard: 1, hurt: lose * 0.35 * p };
        slide[A] = dir * 16;
        slide[D] = dir * (lose * 58 * ease(p) + sin(time * 70) * 3 * p);
        guard.up = 1 + sin(time * 60) * 0.02 * p;
        cam = meet ? [seam * 0.5, -165, lerp(1.3, 1.46, ease(p))] : [dx - dir * 105 + slide[D] * 0.6, -150, lerp(1.6, 1.86, ease(p))];
        roll = dir * 0.03 + sin(time * 9) * 0.012 * p;
        shake = max(0.45 * (1 - unit((time - touch) / 0.2)), (0.1 + 0.22 * power) * (0.4 + 0.6 * p));
      } else {
        this.once('hit', () => {
          this.hitAt = this.now;
          this.onBuzz(knock(damage));
          sound.move('hit', attack!, { len: 1.4, level: guarded ? 1.05 - blocked / 200 : 1.1, from: far * 0.6 });
          if (guarded) { sound.react(v.verdict!.reaction, { level: 0.4 + blocked / 160, from: far * 0.6 }); sound.scene(plan!.result === 'held' ? 'held' : 'broken', plan!.result === 'dented' ? 0.6 : 0.9); }
        });
        if (blow > 0.12 && damage >= 10) this.once('hurt', () => sound.scene('hurt', min(1, 0.35 + damage / 60)));
        const real = this.now - this.hitAt;
        spell.strike = 1;
        spell.hit = unit(blow / 1.1);
        guard.hit = unit(blow / 1.8);
        slide[D] = guarded ? dir * (1 - blocked / 100) * 58 * (1 - ease((blow - 1.7) / 0.6)) : 0;
        const fallen = v.hp[D] <= 0, room = fallen ? lying : max(24, wide * 0.5 - gap - 70);
        fling[D] = flungBy(plan!, blow, hard, room, fallen);
        if (fling[D].land > 0) this.once('land', () => { sound.scene('land', 0.5 + hard * 0.5); this.onBuzz(BUZZ.fall); });
        if (fallen) this.fell = fling[D].x;
        const again = blow - 0.45; /* the moment a returned blow reaches its caster */
        slide[A] = -dir * ((back ? min(room, 30 + back * 4) * easeOut(again / 0.4) : guarded && blocked >= 65 ? 30 * easeOut((blow - 0.2) / 0.5) : 0) * (1 - ease((blow - 1.6) / 0.6)));
        shake = (1 - unit(blow / 0.9)) ** 2 * (0.65 + damage / 34) + (fling[D].land ? 0.4 * hard * (1 - unit(fling[D].land / 0.25)) : 0) + (back && again > 0 ? 0.4 * (1 - unit(again / 0.3)) : 0);
        flash = max(0, 1 - real / 0.15);
        drain = ease((blow - 0.15) / 0.9);
        const rest = 1 - ease((blow - 1.5) / 0.7);
        pose[D] = { guard: guarded && plan!.result !== 'broken' ? 1 - ease((blow - 1.4) / 0.6) : 0, hurt: max(unit(damage / 26), plan!.thrown ? 1 : 0) * rest, down: fling[D].down };
        pose[A] = { cast: 1 - ease((blow - 1) / 0.6), hurt: back ? unit(again * 9) * unit(back / 12) * rest : 0 };
        if (back && again > 0) this.once('returned', () => { sound.scene('hurt', 0.6); this.onBuzz(BUZZ.returned); });
        /* the picture jumps back from the blow, looks at who was hit, and returns */
        const look = easeOut(blow / 0.5), out = ease((blow - 1.2) / 0.9), eye = back ? lerp(dx - dir * 60, ax * 0.3, ease((blow - 0.25) / 0.4)) : (meet ? lerp(seam * 0.5, damage >= 12 ? dx - dir * 40 : seam * 0.5, ease((blow - 0.15) / 0.5)) : dx - dir * lerp(105, 40, look)) + dir * (fling[D].x * 0.5 + fling[D].down * max(0, fling[D].x * 0.5 + 270 - wide * 0.35));
        cam = [lerp(eye, home[0], out), lerp(lerp(-150, -170, look), home[1], out), lerp(lerp(meet ? 1.55 : 1.98, meet ? 1.25 : 1.42, look), home[2], out)];
        roll = -dir * 0.05 * (1 - look) * (1 - out);
        if (guarded) caption = blow > 0.4 && blow < 2.3 ? { text: `${blocked}% blocked`, place: 'middle', note: why } : null;
      }
    } else if (v.phase === 'fizzle') {
      this.once('slow', () => sound.scene('slow', 0.8));
      pose[A] = { hurt: 0.5 * sin(unit(time / 1.5) * PI) };
      caption = { text: 'too slow', place: 'middle' };
    } else if (v.phase === 'over') {
      const w = v.winner!;
      this.once('win', () => sound.scene('win'));
      pose[w] = { win: ease(time / 0.6) };
      /* whoever was knocked down by the last blow stays where they landed */
      const l = w ? 0 : 1;
      pose[l] = { down: l === D ? 1 : ease(time / 0.9) };
      fling[l] = { ...flungNot, x: l === D ? min(this.fell, lying) : min(0, lying) * ease(time / 0.9) }; // the screen may have been turned since the fall
      /* closer to the winner, but only so far that the other one is still in the picture */
      const lean = max(0, min(gap * 0.45, (wide * 0.5) / 1.1 - gap - fling[l].x - 250));
      cam = [(w ? lean : -lean) * ease(time / 1.6), home[1] / lerp(1, 1.1, ease(time / 1.6)), lerp(1, 1.1, ease(time / 1.6))];
      if (time > 0.5) caption = { text: `${LOOKS[v.looks[w]].name} wins`, place: 'middle' };
    } else if (menu) {
      const room = ((ground * H - min(100, H * 0.15)) * tall) / H; // between the title and the ground
      const z = max(0.6, min(wide > 900 ? 1.34 : 1.06, room / 262, beside ? half / (gap + 80) : 9));
      cam = home = [0, home[1] / z, z];
      spell.grow = this.forming.grow;
      if (attack) pose[A] = { cast: this.forming.grow * 0.7 };
    }

    if (plan) cam = fitting(cam, time < plan.ready ? highD : time < plan.go ? highA : max(highD, statureOf(moveOf(attack!)) ? highA : 0));
    /* when two worlds collide, both have to be in the picture */
    if (plan && time > plan.go && defense && worldOf(defense, true) && (attack!.effect === 'domain' || worldOf(attack!, false))) { const q = ease((time - plan.go) / 0.4); cam = [lerp(cam[0], dx * 0.12, q), lerp(cam[1], -210, q), lerp(cam[2], min(cam[2], 1.12), q)]; }
    /* the end of a world is watched from far away */
    const cosmic = !!attack && endsWorlds(attack), after = plan ? time - plan.burst : 0;
    if (cosmic && after > 0) { const q = ease((after - 0.12) / 0.45), wideShot: Camera = [0, home[1] - 40, 0.97]; cam = [lerp(cam[0], wideShot[0], q), lerp(cam[1], wideShot[1], q), lerp(cam[2], wideShot[2], q)]; for (const [i, at] of [0.35, 0.6, 0.85].entries()) if (after > at) this.once('planet' + i, () => sound.scene('collide', 0.5 - i * 0.1)); }
    if (v.phase === 'cast' && time >= 0) glory[A] = 1;
    if (v.phase === 'defend') { glory[A] = 0.6; glory[D] = this.forming.grow * 0.6; }
    if (v.phase === 'attack' || menu) glory[A] = this.forming.grow * 0.5;
    if (plan) { const rest = 1 - ease((time - plan.burst - 1) / 0.6); glory[A] = (time > plan.ready && time < plan.burst ? 1 : 0.7) * rest; glory[D] = 0.75 * ease(time / 0.4) * rest; if (attack?.divine && time > plan.burst) this.once('judged', () => sound.scene('judgement')); }
    if (!attack?.divine) glory[A] = 0;
    if (!defense?.divine) glory[D] = 0;
    if (attack?.divine && plan) shake *= 1.35;
    if (plan?.meet) pose[D] = { ...pose[D], cast: pose[D].guard, guard: 0 }; // answers with an attack, not a guard
    if (this.calm.matches) { cam = home; shake = flash = roll = 0; }
    this.say(caption);

    /* ---- paint ---- */
    const [aw, ah] = [g.canvas.width, g.canvas.height];
    art.setTransform(1, 0, 0, 1, 0, 0);
    drawSky(art, world, t, art.canvas.width, art.canvas.height);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.lineCap = 'butt';
    g.clearRect(0, 0, aw, ah);
    const jx = shake * (rnd(this.now * 60, 1) - 0.5) * 46;
    const jy = shake * (rnd(this.now * 60, 2) - 0.5) * 38;
    const look = (c: Ctx, depth: number) => {
      const z = lerp(1, cam[2], 0.35 + depth * 0.65);
      const [aw, ah] = [c.canvas.width, c.canvas.height];
      c.setTransform((aw / wide) * z, 0, 0, (ah / tall) * z, aw / 2, ah / 2);
      if (roll) c.rotate(roll * (0.4 + depth * 0.6));
      c.translate(-(cam[0] * depth + jx), -(lerp(home[1], cam[1], depth) + jy));
    };
    look(art, 0.25);
    drawLayer(art, world, 0);
    look(art, 0.6);
    drawLayer(art, world, 1);
    look(art, 1);
    drawLayer(art, world, 2);
    drawAir(art, world, t);
    look(g, 1);
    /* darken the backdrop so people and spells stand out; more in close-ups */
    art.fillStyle = alpha(NIGHT, menu ? 0.2 : min(0.68, 0.24 + (cam[2] - 1) * 0.4 + max(...glory) * 0.2));
    art.fillRect(-2000, -2000, 4000, 4000);

    const pa: Palette | null = attack && paletteOf(attack);
    const pd: Palette | null = defense && paletteOf(defense);
    /* a summoned character steps in front of the player and does the move */
    const step = min(112, gap * 0.34);
    const [heroA, heroD] = [attack?.hero, defense?.hero];
    /* a giant does not fit in front; it towers behind the player */
    const [hugeA, hugeD] = [kA > 1.35, kD > 1.35 || (!!defense && !!statureOf(moveOf(defense)))];
    const near2 = min(70, gap * 0.2);
    const [fromX, holdX] = [ax + (heroA ? dir * (hugeA ? near2 : step) : 0) + slide[A], dx - (heroD ? dir * (kD > 1.35 ? near2 : step) : 0) + slide[D]];
    const body = (s: Side, c: Concept | null) => { const own = LOOKS[v.looks[s] % LOOKS.length]; return c && !c.hero ? formOf(own, moveOf(c)) : own; };
    const looks = A ? [body(0, defense), body(1, attack)] : [body(0, attack), body(1, defense)];
    const casterLook = heroA ? formOf(lookOf(heroA.name, heroA.look), moveOf(attack!)) : looks[A];
    const guardLook = heroD ? formOf(lookOf(heroD.name, heroD.look), moveOf(defense!)) : looks[D];
    const meet = plan?.meet ? [meetX(meetAt), -150] : null;
    const env: Env | null = attack && {
      t, ...spell, x: menu ? 0 : hugeA ? fromX + dir * 95 * kA : ax * 0.36 + (heroA ? dir * step * 0.5 : 0), y: menu ? -170 : hugeA ? -175 * kA : -min(400, tall * 0.42), hx: fromX + dir * 74 * kA, hy: -165 * kA, look: casterLook, tx: meet ? meet[0] : holdX - dir * 96 * kD, ty: meet ? meet[1] : -120 * kD, dir,
      size: sizeOf(attack) * (menu ? 0.62 : hugeA ? 1.25 : 1), roof: menu ? 420 : roof, cost: attack.cost, pal: pa!, name: moveOf(attack),
    };
    if (env && pa) {
      const p = ease(spell.strike);
      art.globalCompositeOperation = 'lighter';
      glow(art, pa[1], lerp(env.x, env.tx, p), 10, 420, 0.4 * spell.grow * (1 - spell.hit)); /* light on the ground */
      art.globalCompositeOperation = 'source-over';
    }
    /* worlds that replace this one, from either side; two at once share the picture until one of them gives way */
    const lost = plan ? v.verdict!.blocked < 35 : false, won = plan ? v.verdict!.blocked >= 65 : false;
    const [worldA, worldD] = [attack && !menu && worldOf(attack, false), defense && worldOf(defense, true)];
    const openA = cosmic ? (v.phase === 'cast' ? ease((time - 0.5) / 1.4) : plan || v.phase === 'defend' ? 1 : 0) : spell.strike;
    const openD = v.phase === 'defend' ? 0.34 * this.forming.grow : plan ? ease(time / 0.8) : 0;
    const [stayA, stayD] = plan ? [settle(after, false, cosmic), settle(after, lost, cosmic)] : [1, 1];
    const scene = { span: wide / 1600, fire: spell.strike, blow: max(0, after) };
    if (env && attack?.effect === 'domain') drawAttack(art, 'domain', env);
    if (env && worldA && openA * stayA > 0.01) worldA(art, { ...env, ...scene, strike: openA * stayA, hit: 0 });
    if (env && pd && worldD && defense && openD * stayD > 0.01) {
      const own: Env = { ...scene, t, grow: min(1, openD * 4), strike: openD * stayD, hit: 0, behind: true, x: holdX, y: -190, hx: holdX - dir * 74, hy: -165, tx: env.tx, ty: env.ty, dir: -dir, size: sizeOf(defense), cost: defense.cost, pal: pd, name: moveOf(defense), look: guardLook, fire: 0, blow: 0 };
      const shared = plan && (worldA || attack!.effect === 'domain') && spell.strike > 0.12;
      if (shared) {
        const x = after > 0 ? dir * lerp(0, won ? -1700 : lost ? 1700 : 0, ease(after / 0.6)) : sin(t * 14) * 12 * grind;
        art.save(); art.beginPath(); art.moveTo(dir * 2600, 1200); for (const [u, w] of seamEdge(x, t)) art.lineTo(u, w); art.lineTo(dir * 2600, -1500); art.clip();
        worldD(art, own); art.restore();
        drawSeam(art, x, t, pa!, pd);
      } else worldD(art, own);
    }
    if (env && attack?.effect === 'aura') drawFury(g, env, fromX, env.size * (menu ? 1.5 : 1), spell.grow * (1 - spell.strike * 0.6));
    if (defense && pd && ['aura', 'spirit', 'energy'].includes(defense.effect)) drawFury(g, { t, pal: pd }, holdX, 1, guard.up * (1 - guard.hit) * (defense.effect === 'energy' ? 0.5 : 1));
    if (glory[A] && pa) drawGlory(g, fromX, glory[A], near * (menu ? 0.7 : 1), pa, t);
    if (glory[D] && pd) drawGlory(g, holdX, glory[D], near, pd, t);
    if (opening && time < 0 && pa) drawDescent(g, fromX, 1 + time / OPENING, pa, t);
    const shielding = () => {
      if (!defense || !pd) return;
      const s = { t, ...guard, size: (0.78 + defense.cost * 0.045) * min(1, near + 0.1), cost: defense.cost, pal: pd, name: moveOf(defense), look: guardLook, blocked: v.verdict?.blocked ?? 100, roof };
      if (kD > 1) at(g, holdX, 0, 0, kD, kD, () => drawGuard(g, defense.effect, { ...s, x: 0, face: -dir }));
      else drawGuard(g, defense.effect, { ...s, x: holdX, face: -dir });
    };
    if (kD <= 1.35 && hugeD && !meet) shielding();
    const players = () => { for (const s of [0, 1] as const) {
      const light = s === A ? pa?.[1] : pd?.[1];
      const back = s ? 1 : -1; // away from the other player
      if (fling[s].x && v.phase === 'clash' && !fling[s].lift) drawSkid(g, back * gap + slide[s], back * (gap + fling[s].x) + slide[s], time - plan!.burst);
      at(g, back * (gap + fling[s].x) + slide[s], -fling[s].lift, 0, s ? -SCALE : SCALE, SCALE, () => drawFighter(g, looks[s], t + s * 1.7, { ...pose[s], light: (pose[s].cast || pose[s].guard ? light : undefined) ?? undefined }));
    } };
    const appear = (x: number, face: number, look: Look, p: number, posed: Pose, pal: Palette, lift = 0, k = 1) => {
      if (p <= 0.02) return;
      const q = unit(p * 1.5);
      g.globalCompositeOperation = 'lighter';
      glow(g, pal[1], x, -130 * k, 210 * k, 0.7 * (1 - q) + 0.18);
      if (q < 1) for (let i = 0; i < 3; i++) { const w = (64 - i * 20) * (1 - q * 0.6) * k; g.fillStyle = alpha(pal[1 + i], (1 - q) * 0.7); g.fillRect(x - w, -1200, w * 2, 1205); }
      g.globalCompositeOperation = 'source-over';
      g.save();
      g.globalAlpha = q;
      at(g, x, -lift, 0, face * SCALE * 1.06 * k, SCALE * 1.06 * k, () => drawFighter(g, look, (t * 1.05) / k + 2, { ...posed, light: pal[1] }));
      g.restore();
    };
    /* the character stays until the blow has landed */
    /* a god is never shown beaten: no flinching and no falling, whatever happens to the player */
    const poised = (c: Concept, p: Pose): Pose => (c.divine ? { cast: p.cast, guard: p.guard } : p);
    const summon = (huge: boolean) => {
    if (heroA && pa && hugeA === huge) appear(fromX, dir, casterLook, v.phase === 'cast' ? ease((time - 0.1 + opening * 0.55) / 0.45) : v.phase === 'clash' ? 1 - ease((time - plan!.burst - 1) / 0.5) : v.phase === 'defend' ? 1 : this.forming.grow, poised(attack!, pose[A]), pa, 0, kA);
    if (heroD && pd && kD > 1.35 === huge) appear(holdX + (defense!.divine ? 0 : dir * fling[D].x * 0.85), -dir, guardLook, v.phase === 'clash' ? ease(time / 0.4) * (1 - ease((time - plan!.burst - 1) / 0.5)) : this.forming.grow, poised(defense!, pose[D]), pd, defense!.divine ? 0 : fling[D].lift * 1.1, kD);
    };
    summon(true); players(); summon(false);
    if (env && attack && pa && pose[A].cast) { /* power flows from the hand into the spell */
      const [hx, hy] = [env.hx, env.hy];
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) {
        const p = (rnd(i, 1) + t * 0.9) % 1;
        const w = v.phase === 'cast' && time < 1;
        const a = rnd(i, 2) * TAU;
        if (w) oval(g, alpha(pa[1 + (i % 3)], p), hx + cos(a) * (1 - p) * 130, hy + sin(a) * (1 - p) * 130, 5 + p * 5);
        else if (spell.strike < 0.3 && !FROM_HAND.has(attack.effect)) oval(g, alpha(pa[1 + (i % 3)], 0.9 * pose[A].cast!), lerp(hx, env.x, p), lerp(hy, env.y, p) + sin(p * 8 + i + t * 4) * 16, 5);
      }
      g.globalCompositeOperation = 'source-over';
    }
    if (env && attack && attack.effect !== 'domain') drawAttack(g, attack.effect, env);
    if (meet && defense && pd) {
      drawAttack(g, defense.effect, {
        t: t + 0.7, grow: guard.up, strike: spell.strike, hit: spell.hit, x: dx * 0.42 - (heroD ? dir * step * 0.5 : 0), y: -min(300, tall * 0.32), hx: holdX - dir * 74 * kD, hy: -165 * kD, look: guardLook, tx: meet[0], ty: meet[1], dir: -dir,
        size: (0.6 + defense.cost * 0.055) * near, cost: defense.cost, pal: pd, name: moveOf(defense), roof,
      });
    } else if (!hugeD || kD > 1.35) shielding();
    if (plan && pd && worldD && lost) drawShatter(g, holdX, -200, after, pd);
    const bold = !!attack && isBold(attack);
    const printed = flash > 0.1 && bold; // the frozen picture shows bodies only, not the glare over them
    if (env && pa && plan) {
      const blow = time - plan.burst;
      if (defense && pd) drawBurstOfGuard(g, holdX, time / 0.45, pd);
      drawWindUp(g, env.hx, env.hy, (time - plan.ready) / (plan.go - plan.ready), pa, t);
      drawRelease(g, env.hx, env.hy, dir, (time - plan.go) / 0.4, pa);
      if (grind && plan.burst - plan.touch > 0.3) {
        const lose = 1 - v.verdict!.blocked / 100;
        if (meet) drawLock(g, env.tx, env.ty, dir, grind, power, pa, pd ?? pa, t);
        else if (plan.result !== 'held') drawCracks(g, env.tx + dir * 34, env.ty - 8, unit(grind * 1.4 - 0.3) * (plan.result === 'broken' ? 1 : 0.6), '#ffffff');
        drawStruggle(g, env.tx, env.ty, dir, grind, lose, power, pa, pd ?? pa, t);
      }
      if (defense && pd) drawContact(g, env.tx, env.ty, (time - plan.touch) / 0.34, (meet ? 1.15 : 0.75) * power, pa, pd, dir);
      if (blow > 0 && !printed) drawBurst(g, env.tx + (defense ? 0 : dir * 60), env.ty, dir, blow, max(hard, power * 0.45), plan.result, pa, pd ?? pa);
      if (blow > 0 && !printed && attack!.divine) drawJudgement(g, env.tx + (defense ? 0 : dir * 60), env.ty, blow, near, pa, t);
      if (fling[D].land > 0) drawDust(g, dx + dir * fling[D].x, dir, unit(fling[D].land / 0.6), 0.5 + hard * 0.5, true);
    }
    if (env && pa && v.verdict && spell.hit && !printed) drawImpact(g, v.verdict.reaction, guard.hit, env.tx, env.ty, dir, pa, pd ?? pa, 0.65 + (attack?.cost ?? 5) * 0.05);
    if (env && pa && v.verdict?.back && guard.hit) { /* what was sent back finds its caster */
      const q = unit(guard.hit * 4.2), [x, y] = [lerp(env.tx, fromX, q), lerp(env.ty, -140, q) - sin(q * PI) * 60];
      g.globalCompositeOperation = 'lighter';
      if (q < 1) { for (let k = 6; k >= 0; k--) { const b = max(0, q - k * 0.03); glow(g, pa[1], lerp(env.tx, fromX, b), lerp(env.ty, -140, b) - sin(b * PI) * 60, 95 - k * 9, 0.7 - k * 0.08); } oval(g, '#ffffff', x, y, 24); }
      g.globalCompositeOperation = 'source-over';
      if (q >= 1) burst(g, pa, fromX, -140, 90 + v.verdict.back * 5, unit((guard.hit - 0.24) * 2.2), 6);
    }
    if (env && v.verdict?.heal && spell.hit) { /* what was drained flows home */
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const q = ease(unit(spell.hit * 1.7 - rnd(i, 1) * 0.7)); if (q <= 0 || q >= 1) continue; const [x, y] = [lerp(env.tx, fromX, q), lerp(env.ty, -140, q) - sin(q * PI) * (40 + rnd(i, 2) * 170)]; glow(g, '#ff4a6a', x, y, 34, 0.8); oval(g, '#ffe0e8', x, y, 8); }
      glow(g, '#60ff90', fromX, -130, 190, 0.6 * sin(spell.hit * PI));
      g.globalCompositeOperation = 'source-over';
    }
    if (v.phase === 'over') for (let i = 0; i < 90; i++) { const p = (rnd(i, 1) + t * 0.22) % 1; at(g, (rnd(i, 2) - 0.5) * wide, -tall * 0.8 + p * tall * 0.9, t * 3 + i, 9, 5, () => poly(g, ['#ff4f80', '#ffd23f', '#40e0ff', '#7dff8a'][i % 4], -1, -1, 1, -1, 1, 1, -1, 1)); }
    const who = v.phase === 'attack' ? A : v.phase === 'defend' ? D : null;
    if (who !== null) { const [x, y] = [who ? gap : -gap, -300 + sin(t * 5) * 7]; poly(g, '#ffe84d', x - 15, y - 22, x + 15, y - 22, x, y); }

    g.setTransform(aw / W, 0, 0, ah / H, 0, 0);
    const calm = this.calm.matches;
    if (!calm && plan && time > plan.go + 0.1 && time < plan.burst + 0.12) speedLines(g, W, H, this.now, time < plan.burst ? '#ffffff' : pa![3], bold ? 0.34 : 0.2);
    if (bold && !calm && v.phase === 'cast') cutIn(g, W, H, time, A, casterLook, pa!, this.now, !!attack!.divine);
    if (printed) { /* two printed frames: dark figures on colour, then the other way round */
      const first = flash > 0.55;
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = first ? NIGHT : pa![3];
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      art.setTransform(1, 0, 0, 1, 0, 0);
      art.fillStyle = first ? pa![2] : NIGHT;
      art.fillRect(0, 0, art.canvas.width, art.canvas.height);
    } else if (flash) { g.fillStyle = alpha('#fff4e0', 0.6 * flash); g.fillRect(0, 0, W, H); }
    if (!menu) {
      const s = heartSize(W, H), beside = s * 0.92 + 11, room = W / 2 - s * 0.65 - 7 - beside; // between heart and stopwatch
      for (const k of [0, 1] as const) {
        const level = lerp(v.before[k], v.hp[k], drain) / RULES.health, hurt = drain > 0 && drain < 1 && v.before[k] > v.hp[k], from = (x: number) => (k ? W - x : x);
        heart(g, from(s * 0.47 + 7), s * 0.52 + 12, s, level, t, hurt);
        percent(g, from(beside), s * 0.52 + 12, min(s * 0.25, room / 3.7), level, k, hurt);
      }
      if (who !== null) stopwatch(g, W / 2, s * 0.62 + 22, s * 0.56, this.timeLeft, t, who === A ? RULES.attackSeconds : RULES.defendSeconds);
    }
    /* colours come apart around the point of contact */
    let split = 0;
    if (plan && env && !calm) split = grind ? 0.004 + 0.006 * grind * power : time > plan.burst ? (0.018 + 0.03 * hard) * (1 - unit((time - plan.burst) / 0.45)) ** 2 : 0;
    this.mosaic.punch = split && env ? [0.5 + ((env.tx - cam[0]) * cam[2]) / wide, 0.5 + ((env.ty - cam[1]) * cam[2]) / tall, split] : null;
    this.mosaic.render();

    const length = plan?.end ?? FILM[v.phase as keyof typeof FILM];
    if (length && !this.ended && time > length) {
      this.ended = true;
      this.onFilmEnd();
    }
  }
}

/** A guard goes up with a stamp: light runs along the ground. */
function drawBurstOfGuard(g: Ctx, x: number, p: number, pal: Palette) {
  if (p <= 0 || p >= 1) return;
  g.globalCompositeOperation = 'lighter';
  for (const k of [1, 0.6]) ring(g, alpha(k === 1 ? pal[1] : '#ffffff', 1 - p), 14 * (1 - p) + 2, x, 0, easeOut(p) * 330 * k, easeOut(p) * 46 * k);
  g.globalCompositeOperation = 'source-over';
  drawDust(g, x, 1, p, 0.7, true);
}

/** Ink lines rushing toward the middle of the screen. */
function speedLines(g: Ctx, W: number, H: number, t: number, color: string, a: number) {
  const beat = floor(t * 24);
  for (let i = 0; i < 54; i++) {
    const turn = (i / 54) * TAU + rnd(i, beat) * 0.1, from = 0.62 + rnd(i, beat + 1) * 0.3, w = 0.006 + rnd(i, 3) * 0.012;
    const p = (r: number, k: number) => [W / 2 + cos(turn + k) * W * r, H / 2 + sin(turn + k) * H * r * 1.15];
    poly(g, alpha(color, a), ...p(from * 0.78, 0), ...p(1.1, -w), ...p(1.1, w));
  }
}

/** A slanted strip with the caster's eyes, the classic moment before a big move. */
function cutIn(g: Ctx, W: number, H: number, time: number, who: Side, look: Look, pal: Palette, t: number, calm: boolean) {
  const show = min(easeOut((time - 0.22) / 0.16), 1 - ease((time - 0.98) / 0.16));
  if (show <= 0) return;
  const y = H * 0.44, h = min(H * 0.17, W * 0.2) * show, tilt = H * 0.05, s = min(H * 0.17, W * 0.2) / 30, face = who ? -1 : 1;
  g.save();
  g.beginPath();
  g.moveTo(0, y - h + tilt); g.lineTo(W, y - h - tilt); g.lineTo(W, y + h - tilt); g.lineTo(0, y + h + tilt);
  g.clip();
  g.fillStyle = pal[0];
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = ((rnd(i, 1) - t * 2.4 * face * (0.6 + rnd(i, 2))) % 1 + 1) % 1; g.fillStyle = alpha(pal[1 + (i % 3)], 0.65); g.fillRect(x * W * 1.4 - W * 0.2, y - h + rnd(i, 3) * h * 2, W * (0.1 + rnd(i, 4) * 0.25), 2 + rnd(i, 5) * 5); }
  const [ex, ey] = eyesOf(look);
  at(g, W * (who ? 0.62 : 0.38) + face * (lerp(-60, 0, show) - ex * s), y - ey * s, 0, face * s, s, () => drawFighter(g, look, t, { cast: calm ? 0.3 : 1 }));
  g.restore();
  for (const k of [-1, 1]) line(g, pal[3], 5, 0, y + h * k + tilt, W, y + h * k - tilt);
}

function heart(g: Ctx, x: number, y: number, s: number, level: number, t: number, hurt: boolean) {
  const beat = 1 + max(0, sin(t * (level < 0.35 ? 9 : 4.6))) ** 8 * 0.09;
  if (hurt) x += sin(t * 70) * 5;
  oval(g, alpha(NIGHT, 0.5), x, y, s * 0.64, s * 0.58);
  at(g, x, y, 0, (s / 2) * beat, (s / 2) * beat, () => {
    const shape = () => { g.beginPath(); g.moveTo(0, 0.92); g.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.42); g.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.92); g.closePath(); };
    shape();
    g.fillStyle = '#4a1238';
    g.fill();
    g.save();
    shape();
    g.clip();
    /* only full health hides the surface, so even a small loss shows below the outline */
    const top = lerp(0.82, level > 0.99 ? -0.9 : -0.5, unit(level));
    g.fillStyle = hurt ? '#ffffff' : '#ff2f58';
    g.beginPath();
    g.moveTo(-1.2, 1);
    for (let i = 0; i <= 12; i++) g.lineTo(-1.2 + i * 0.2, top + sin(t * 4 + i * 1.1) * 0.04);
    g.lineTo(1.2, 1);
    g.fill();
    g.fillStyle = 'rgba(110,0,50,.5)';
    g.beginPath(); g.ellipse(0.55, 0.5, 0.75, 0.9, 0.6, 0, TAU); g.fill();
    if (level > 0.5) oval(g, '#ffd0dc', -0.5, -0.36, 0.2, 0.13, -0.6);
    g.restore();
    shape();
    g.strokeStyle = '#ff9fb8';
    g.lineWidth = 0.1;
    g.stroke();
  });
}

/** Health as a number beside the heart; it only says 0% when the heart is empty. */
function percent(g: Ctx, x: number, y: number, size: number, level: number, side: Side, hurt: boolean) {
  g.font = `${size}px ${TYPE.display}`;
  g.textAlign = side ? 'right' : 'left';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.3;
  g.strokeStyle = NIGHT;
  const text = `${Math.ceil(level * 100)}%`;
  g.strokeText(text, x, y);
  g.fillStyle = hurt || level <= 0.25 ? '#ff6a7c' : '#fff3df';
  g.fillText(text, x, y);
}

function stopwatch(g: Ctx, x: number, y: number, r: number, left: number, t: number, seconds: number) {
  const late = left * seconds <= 5;
  if (late) x += sin(t * 46) * 2;
  oval(g, alpha(NIGHT, 0.85), x, y, r * 1.16);
  const gold = late ? '#ff4a5a' : '#ffc53d';
  g.fillStyle = gold;
  g.fillRect(x - r * 0.12, y - r * 1.34, r * 0.24, r * 0.26);
  g.fillRect(x - r * 0.26, y - r * 1.46, r * 0.52, r * 0.17);
  at(g, x + r * 0.8, y - r * 0.88, PI / 4, 1, 1, () => g.fillRect(-r * 0.12, -r * 0.09, r * 0.24, r * 0.18));
  ring(g, '#4a3a52', r * 0.15, x, y, r);
  ring(g, gold, r * 0.15, x, y, r, r, -PI / 2 + (1 - left) * TAU, PI * 1.5);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, i % 3 ? '#a89ac0' : '#ffffff', i % 3 ? 2.5 : 4, x + cos(a) * r * 0.74, y + sin(a) * r * 0.74, x + cos(a) * r * 0.86, y + sin(a) * r * 0.86); }
  const a = -PI / 2 + (1 - left) * TAU;
  line(g, '#ff4a5a', 4.5, x - cos(a) * r * 0.16, y - sin(a) * r * 0.16, x + cos(a) * r * 0.72, y + sin(a) * r * 0.72);
  oval(g, '#ffffff', x, y, r * 0.08);
}
