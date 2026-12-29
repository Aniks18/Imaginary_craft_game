/** Building blocks for sounds made on the spot: no audio files, only oscillators and noise. */
type Sweep = number | [from: number, to: number];
type Shape = { at?: number; dur: number; g: number; a?: number; hold?: number; am?: [rate: number, depth: number] };
type Tone = Shape & { f: Sweep; type?: OscillatorType; vib?: [rate: number, cents: number]; cut?: [from: number, to: number, q?: number, type?: BiquadFilterType]; drive?: number; detune?: number };
type Air = Shape & { f: Sweep; q?: number; type?: BiquadFilterType; grit?: boolean };

const ends = (s: Sweep) => (typeof s === 'number' ? [s, s] : s);
const audible = (f: number) => Math.max(18, Math.min(16000, f));

/* noise and distortion curves are made once per audio context */
const shared = new WeakMap<BaseAudioContext, { white: AudioBuffer; grit: AudioBuffer }>();
function noise(ac: BaseAudioContext) {
  let set = shared.get(ac);
  if (!set) {
    const make = (fill: (i: number) => number) => {
      const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = fill(i);
      return b;
    };
    let pop = 0;
    set = {
      white: make(() => Math.random() * 2 - 1),
      /* scattered pops: fire, sparks, gravel */
      grit: make(() => (Math.random() < 28 / ac.sampleRate ? (pop = 1) : (pop *= 0.985), pop * (Math.random() * 2 - 1) * 2.2)),
    };
    shared.set(ac, set);
  }
  return set;
}
const curves = new Map<number, Float32Array<ArrayBuffer>>();
function curve(k: number) {
  let c = curves.get(k);
  if (!c) curves.set(k, (c = new Float32Array(513).map((_, i) => Math.tanh((i / 256 - 1) * k))));
  return c;
}

/** One sound event: everything is scheduled from `t`, and stops by itself. */
export class Kit {
  readonly ac: BaseAudioContext;
  readonly out: AudioNode;
  readonly t: number;
  /** About 0.5 for a cheap idea, 1.2 for the biggest. */
  readonly s: number;
  /** Every name has its own pitch, a little above or below the others. */
  readonly pitch: number;
  private seed: number;

  constructor(ac: BaseAudioContext, out: AudioNode, t: number, size: number, seed: number) {
    this.ac = ac;
    this.out = out;
    this.t = t;
    this.s = size;
    this.seed = seed || 1;
    this.pitch = 2 ** (((seed % 11) - 5) / 24);
  }

  /** Repeatable random number, so a move sounds the same every time. */
  r = (from = 0, to = 1) => {
    this.seed = (this.seed * 16807) % 2147483647;
    return from + (this.seed / 2147483647) * (to - from);
  };

  private shape({ at = 0, dur, g, a = 0.01, hold = 0, am }: Shape) {
    const start = this.t + at;
    const level = this.ac.createGain();
    const rise = Math.min(a, dur * 0.95);
    level.gain.setValueAtTime(0.0001, start);
    level.gain.linearRampToValueAtTime(g, start + rise);
    level.gain.setValueAtTime(g, start + rise + (dur - rise) * hold);
    level.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    let end: AudioNode = level;
    if (am) {
      const trem = this.ac.createGain();
      trem.gain.value = 1 - am[1] / 2;
      this.wobble(am[0], am[1] / 2, trem.gain, start, dur);
      level.connect(trem);
      end = trem;
    }
    end.connect(this.out);
    return { level, start };
  }
  private wobble(rate: number, depth: number, target: AudioParam, start: number, dur: number) {
    const o = this.ac.createOscillator();
    const amount = this.ac.createGain();
    o.frequency.value = rate;
    amount.gain.value = depth;
    o.connect(amount).connect(target);
    o.start(start);
    o.stop(start + dur);
  }
  private filter(type: BiquadFilterType, [from, to]: number[], q: number, start: number, dur: number) {
    const f = this.ac.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(audible(from), start);
    f.frequency.exponentialRampToValueAtTime(audible(to), start + dur);
    return f;
  }

  tone(o: Tone) {
    const { level, start } = this.shape(o);
    const [from, to] = ends(o.f);
    const osc = this.ac.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.detune.value = o.detune ?? 0;
    osc.frequency.setValueAtTime(audible(from * this.pitch), start);
    osc.frequency.exponentialRampToValueAtTime(audible(to * this.pitch), start + o.dur);
    if (o.vib) this.wobble(o.vib[0], o.vib[1], osc.detune, start, o.dur);
    let node: AudioNode = osc;
    if (o.drive) {
      const d = this.ac.createWaveShaper();
      d.curve = curve(o.drive);
      node = node.connect(d);
    }
    if (o.cut) node = node.connect(this.filter(o.cut[3] ?? 'lowpass', [o.cut[0], o.cut[1]], o.cut[2] ?? 1, start, o.dur));
    node.connect(level);
    osc.start(start);
    osc.stop(start + o.dur + 0.02);
  }
  air(o: Air) {
    const { level, start } = this.shape(o);
    const src = this.ac.createBufferSource();
    src.buffer = noise(this.ac)[o.grit ? 'grit' : 'white'];
    src.loop = true;
    src.connect(this.filter(o.type ?? 'bandpass', ends(o.f), o.q ?? 0.8, start, o.dur)).connect(level);
    src.start(start, this.r(0, 1.8));
    src.stop(start + o.dur + 0.02);
  }

  /* ---- everyday shapes ---- */
  boom(at = 0, size = 1, g = 0.9) {
    this.tone({ at, f: [150, 30], dur: 0.45 + size * 0.75, g, a: 0.004, drive: 2 });
    this.air({ at, type: 'lowpass', f: [2600, 70], dur: 0.35 + size * 0.8, g: g * 0.75, a: 0.003 });
    this.air({ at, type: 'highpass', f: 2400, dur: 0.05, g: g * 0.3, a: 0.001 });
  }
  thud(at = 0, g = 0.7, f = 130) {
    this.tone({ at, f: [f, f * 0.35], dur: 0.16, g, a: 0.002 });
    this.air({ at, type: 'lowpass', f: [1800, 300], dur: 0.07, g: g * 0.6, a: 0.001 });
  }
  whoosh(at = 0, dur = 0.5, from = 400, to = 2200, g = 0.4) {
    this.air({ at, f: [from, to], q: 1.6, dur, g, a: dur * 0.55 });
  }
  ding(at: number, f: number, dur = 1, g = 0.25) {
    [1, 2.76, 5.4, 8.93].forEach((m, i) => this.tone({ at, f: f * m, dur: dur / (1 + i * 0.7), g: g / (1 + i * 1.3), a: 0.002 }));
  }
  /** A sword leaving its sheath. */
  shing(at = 0, g = 0.3) {
    this.air({ at, type: 'highpass', f: [3500, 9000], dur: 0.24, g: g * 0.7, a: 0.09 });
    for (const f of [2950, 4310, 6070]) this.tone({ at: at + 0.06, f: [f, f * 1.04], dur: 0.75, g: g * 0.32, a: 0.02 });
  }
  /** The cut itself. */
  slice(at = 0, g = 0.5) {
    this.air({ at, f: [7500, 900], q: 1.4, dur: 0.17, g, a: 0.012 });
    this.tone({ at, type: 'sawtooth', f: [1900, 160], dur: 0.12, g: g * 0.25, a: 0.004 });
  }
  zaps(at: number, dur: number, n: number, g = 0.35) {
    for (let i = 0; i < n; i++) {
      const when = at + this.r(0, dur), f = this.r(500, 2600), len = this.r(0.03, 0.12);
      this.tone({ at: when, type: 'sawtooth', f: [f * 2.4, f * 0.3], dur: len, g: g * 0.55, a: 0.001, vib: [this.r(60, 170), 900] });
      this.air({ at: when, type: 'highpass', f: this.r(2500, 6000), dur: len, g: g * 0.6, a: 0.001 });
    }
  }
  /** Many voices holding a chord. */
  choir(at: number, notes: number[], dur: number, g = 0.3, bright = 900) {
    for (const f of notes) for (const d of [-9, 8]) this.tone({ at, type: 'sawtooth', f, detune: d, dur, g: g / notes.length, a: dur * 0.4, hold: 0.45, vib: [5.2, 12], cut: [bright * 0.6, bright, 2.4] });
  }
  /** A throat: a harsh tone pushed through a moving mouth. */
  throat(at: number, f: Sweep, dur: number, g = 0.6, mouth: [number, number] = [700, 420], rough = 26) {
    this.tone({ at, type: 'sawtooth', f, dur, g, a: 0.05, hold: 0.45, drive: 3, vib: [rough, 170], cut: [mouth[0], mouth[1], 3] });
    this.tone({ at, type: 'square', f: (ends(f) as [number, number]).map((v) => v * 0.503) as [number, number], dur, g: g * 0.5, a: 0.05, hold: 0.4, am: [rough * 0.7, 0.8], cut: [mouth[0] * 1.7, mouth[1] * 1.4, 2] });
    this.air({ at, f: [mouth[0] * 1.6, mouth[1]], q: 1.2, dur, g: g * 0.4, a: 0.06, hold: 0.3, am: [rough, 0.7] });
  }
  /** Small creatures: a clear tone with a mouth that opens and closes. */
  call(at: number, f: Sweep, dur: number, g = 0.5, mouth: [number, number] = [900, 1500]) {
    this.tone({ at, type: 'sawtooth', f, dur, g, a: dur * 0.2, hold: 0.4, vib: [6, 25], cut: [mouth[0], mouth[1], 5, 'bandpass'] });
    this.tone({ at, type: 'triangle', f, dur, g: g * 0.45, a: dur * 0.2, hold: 0.3 });
  }
  poof(at = 0, g = 0.5) {
    this.air({ at, type: 'lowpass', f: [1700, 200], dur: 0.32, g, a: 0.012 });
    this.tone({ at, f: [330, 90], dur: 0.12, g: g * 0.5 });
  }
  sparkle(at: number, dur: number, n: number, g = 0.14, low = 1400) {
    for (let i = 0; i < n; i++) this.tone({ at: at + (i / n) * dur + this.r(0, 0.03), f: low * [1, 1.125, 1.25, 1.5, 1.67, 2, 2.25, 2.5][Math.floor(this.r(0, 8))], dur: this.r(0.15, 0.45), g, a: 0.003 });
  }
  glass(at = 0, n = 9, g = 0.22) {
    this.air({ at, type: 'highpass', f: [4200, 7000], dur: 0.22, g: g * 1.3, a: 0.001 });
    for (let i = 0; i < n; i++) this.tone({ at: at + this.r(0, 0.34) ** 1.4, f: this.r(1900, 6500), dur: this.r(0.08, 0.4), g: g * this.r(0.4, 1), a: 0.001 });
  }
  splash(at = 0, g = 0.55) {
    this.air({ at, f: [2600, 420], q: 0.6, dur: 0.75, g, a: 0.015 });
    for (let i = 0; i < 7; i++) { const f = this.r(380, 1100); this.tone({ at: at + this.r(0.05, 0.6), f: [f, f * 1.8], dur: 0.07, g: g * 0.28, a: 0.004 }); }
  }
  rumble(at: number, dur: number, g = 0.6) {
    this.air({ at, type: 'lowpass', f: [85, 150], q: 2, dur, g: g * 1.5, a: dur * 0.35, hold: 0.4, am: [7.3, 0.6] });
    this.air({ at, type: 'lowpass', f: 700, grit: true, dur, g: g * 0.7, a: dur * 0.3, hold: 0.5 });
  }
  fire(at: number, dur: number, g = 0.45) {
    this.air({ at, type: 'lowpass', f: [420, 900], dur, g, a: dur * 0.3, hold: 0.4, am: [11, 0.5] });
    this.air({ at, type: 'highpass', f: 1400, grit: true, dur, g: g * 0.9, a: 0.05, hold: 0.6 });
  }
  tick(at = 0, g = 0.3, f = 2300) {
    this.tone({ at, type: 'square', f, dur: 0.025, g: g * 0.5, a: 0.001, cut: [f * 1.4, f, 4, 'bandpass'] });
    this.air({ at, type: 'highpass', f: 3500, dur: 0.018, g, a: 0.001 });
  }
  /** Sound running backwards into a point. */
  suck(at: number, dur: number, g = 0.45) {
    this.air({ at, f: [200, 3000], q: 1.2, dur, g, a: dur * 0.97 });
    this.tone({ at, f: [60, 520], dur, g: g * 0.6, a: dur * 0.96 });
  }
  /** Power gathering: a rising note with a beating heart. */
  charge(at: number, dur: number, from: number, to: number, g = 0.3, type: OscillatorType = 'sawtooth', beat: [number, number] = [9, 0.6]) {
    for (const d of [-8, 7]) this.tone({ at, type, f: [from, to], detune: d, dur, g: g * 0.6, a: dur * 0.75, hold: 0.7, am: beat, cut: [from * 3, to * 5, 2] });
    this.air({ at, f: [from * 4, to * 8], q: 2.5, dur, g: g * 0.6, a: dur * 0.8 });
  }
  /** A held column of energy. */
  beam(at: number, dur: number, f: number, g = 0.45) {
    for (const [m, d] of [[1, -10], [1, 11], [1.5, 4], [0.5, 0]]) this.tone({ at, type: 'sawtooth', f: [f * m * 1.25, f * m], detune: d, dur, g: g * 0.42, a: 0.02, hold: 0.7, vib: [31, 45], cut: [f * 9, f * 5, 1.5], drive: 2 });
    this.air({ at, f: [2600, 1200], q: 0.5, dur, g: g * 0.8, a: 0.03, hold: 0.7, am: [23, 0.4] });
    this.tone({ at, f: [f * 0.5, f * 0.36], dur, g: g * 0.8, a: 0.01, hold: 0.7 });
  }
}
