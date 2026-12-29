export const ELEMENTS = [
  'void', 'star', 'fire', 'water', 'ice', 'earth', 'wind', 'bolt',
  'metal', 'life', 'beast', 'sound', 'light', 'mind', 'time',
] as const;
export type Element = (typeof ELEMENTS)[number];

export const EFFECTS = [
  'hole', 'nova', 'flame', 'volcano', 'wave', 'whirl', 'ice', 'quake', 'meteor', 'twister', 'bolt',
  'blades', 'beam', 'rings', 'swarm', 'vines', 'dragon', 'tentacles', 'bird', 'jaws', 'eye', 'clock',
  'mirror', 'smoke', 'wall', 'shield', 'cage',
  /* anime moves */
  'energy', 'spiral', 'spirit', 'slash', 'rush', 'clones', 'domain', 'seal', 'aura',
  /* anything else a player can think of: a picture of the thing, or the words themselves */
  'thing', 'word',
] as const;
export type Effect = (typeof EFFECTS)[number];

/** One row of data/library.toon. */
export type Concept = {
  name: string;
  article: string;
  element: Element;
  effect: Effect;
  cost: number;
  aliases: string;
  summary: string;
  extract: string;
  /** For ideas made up on the spot: the known thing they are built on, or a picture. */
  base?: string;
  /** A god, or the weapon of one. */
  divine?: boolean;
  /** Set when a fictional character steps in and does the move. */
  hero?: Hero;
};

/** A character attacks with one move (its concept) and defends with another. `place` is where a god is honoured. */
export type Hero = { name: string; look: string; divine?: boolean; place?: string; guard: { element: Element; effect: Effect; base: string } };

/** One row of data/words.toon: everyday words that share a look. */
export type WordGroup = { element: Element; effect: Effect; cost: number; words: string };
/** One row of data/things.toon. */
export type Thing = { picture: string; element: Element; name: string; words: string };
export type World = { concepts: Concept[]; groups: WordGroup[]; things: Thing[] };

/** What a player cast: a concept, the details they added, and the words exactly as typed. */
export type Spell = { concept: Concept; twist: string; said?: string };

/** How the two ideas meet on screen. */
export type Reaction = 'absorb' | 'reflect' | 'steam' | 'shatter' | 'pierce' | 'clash';

export type Side = 0 | 1;
/** `back` is what a reflected attack does to its own caster; `heal` is what a draining one gives them; `why` says in a few words what decided it. */
export type Verdict = { blocked: number; damage: number; back: number; heal: number; reaction: Reaction; why: string };
