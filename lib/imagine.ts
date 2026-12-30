import { suggest } from './search.ts';
import type { Concept, Effect, Element, Spell, World } from './types.ts';

/** Something a word can stand for. */
type Idea = { element: Element; effect: Effect; cost: number; concept?: Concept; picture?: string };
type Mention = { from: number; to: number; idea: Idea };

const flat = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const split = (s: string) => flat(s).match(/[a-z0-9]+/g) ?? [];
const single = (w: string) => (w.length > 3 && w !== 'ares' ? w.replace(/([sxz]|[cs]h)es$/, '$1').replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w);
const key = (s: string) => split(s).map(single).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const LEAD = /^\s*(?:(?:i|we)\s+(?:will\s+)?(?:summon|cast|create|use|throw|imagine|attack with|defend with|call|make|send)\s+)?(?:(?:an?|the|my|some)\s+)?/i;
/** Words after which the main thing has been named and details follow. */
const JOINT = new Set('that which who whose with without of made from in on for to at by into wearing holding while under over inside around like against so because'.split(' '));
const NOT_VERB = new Set('lightning morning evening building painting wedding pudding string spring ring king wing sling thing nothing everything clothing ceiling'.split(' '));
const SMALL = /\b(tiny|small|little|mini|baby|weak|cute|micro)\b/;
const BIG = /\b(big|giant|huge|large|massive|enormous|mega|great|super|colossal|king|queen|army|thousand|hundred|heavy|deadly)\b/;
const HUGE = /\b(ultimate|infinite|universal|universe|galactic|cosmic|god|nuclear|million|billion|planet|apocalypse|legendary|final|world)\b/;

/** Names of characters that are also plain words; they only count when nothing else is typed. */
const EVERYDAY = new Set('l near link flash mob ace ash ken kira zelda set law cell ban rem todo maki aki 18 hel saber kid robin drain bind undo erase delete rama kali joseph guts jogo rei nike maruti surge upgrade feedback overflow clockwork ditto goop ben kevin'.split(' '));

/**
 * Turns any text into a spell. Known ideas keep their Wikipedia facts; for the rest the last
 * thing named decides the shape ("ice dragon" is a dragon) and other words colour it (ice).
 * What no list knows becomes a spell made of its own letters.
 */
export function createImaginer(world: World) {
  const known = new Map<string, Idea>();
  const learn = (name: string, idea: Idea) => {
    const k = key(name);
    if (k && !known.has(k)) known.set(k, idea);
  };
  for (const c of world.concepts) if (c.hero) for (const n of [c.name, ...c.aliases.split(',')]) learn(n, { element: c.element, effect: c.effect, cost: c.cost, concept: c });
  for (const c of world.concepts) learn(c.name, { element: c.element, effect: c.effect, cost: c.cost, concept: c });
  for (const c of world.concepts) for (const a of c.aliases.split(',')) learn(a, { element: c.element, effect: c.effect, cost: c.cost, concept: c });
  for (const g of world.groups) for (const w of g.words.split(' ')) learn(w, g);
  const pictures = world.things.map((t) => [t, { element: t.element, effect: 'thing', cost: 4, picture: t.picture } as Idea] as const);
  for (const [t, idea] of pictures) for (const w of t.words.split(' / ')) if (w.startsWith('= ')) learn(w, idea);
  for (const [t, idea] of pictures) learn(t.name, idea);
  for (const [t, idea] of pictures) for (const w of t.words.split(' / ')) learn(w, idea);

  const find = (tokens: string[]): Mention[] => {
    const list: Mention[] = [];
    for (let i = 0; i < tokens.length; ) {
      let n = Math.min(5, tokens.length - i);
      while (n && (!known.has(tokens.slice(i, i + n).join(' ')) || (n === 1 && tokens.length > 1 && EVERYDAY.has(tokens[i])))) n--;
      if (n) list.push({ from: i, to: i + n, idea: known.get(tokens.slice(i, i + n).join(' '))! });
      i += n || 1;
    }
    return list;
  };

  function imagine(typed: string): Spell | null {
    const said = typed.trim().replace(/\s+/g, ' ').slice(0, 120);
    if (!said) return null;
    /* a full name counts as it is, even with "the" or "of" in it: "The World", "god of the sea" */
    const whole = known.get(key(said))?.concept;
    if (whole) return { concept: whole, twist: '', said };
    const text = said.replace(LEAD, '') || said;
    const raw = split(text);
    const tokens = raw.map(single);
    const mentions = find(tokens);
    let end = raw.findIndex((w, i) => i > 0 && (JOINT.has(w) || (/.{3,}ing$/.test(w) && !NOT_VERB.has(w) && mentions.some((m) => m.to <= i) && !mentions.some((m) => m.from <= i && m.to > i))));
    if (end < 0) end = raw.length;
    const main = mentions.filter((m) => m.to <= end);
    const head = main.at(-1) ?? mentions[0];

    const after = mentions.find((m) => m.from >= end && m !== head && /^(of|from)$/.test(raw[m.from - 1] ?? ''));

    /* exactly a library idea, with or without details after it */
    if (head?.idea.concept && head.from === 0 && head.to === end && (!after || after.idea.element === head.idea.element)) {
      return { concept: head.idea.concept, twist: raw.slice(end).join(' '), said };
    }
    /* "goku death note": the character does the last-named move */
    const actor = (head?.idea.concept?.hero ? head : mentions.find((m) => m.idea.concept?.hero))?.idea.concept?.hero;
    const colour = main.filter((m) => m !== head && m.idea.effect !== 'thing' && !m.idea.concept?.hero).at(-1) ?? after;
    const words = raw.join(' ');
    const cost = (head?.idea.cost ?? 3 + Math.min(2, Math.floor(raw.length / 4))) + (HUGE.test(words) ? 3 : BIG.test(words) ? 2 : 0) - (SMALL.test(words) ? 2 : 0) + (colour ? 1 : 0);
    const source = head?.idea.concept;
    return {
      said,
      twist: raw.filter((_, i) => !head || i < head.from || i >= head.to).join(' '),
      concept: {
        name: text.slice(0, 1).toUpperCase() + text.slice(1),
        article: source?.article ?? '',
        element: colour?.idea.element ?? head?.idea.element ?? 'mind',
        effect: head?.idea.effect ?? 'word',
        cost: clamp(cost, 1, 10),
        aliases: '',
        summary: source?.summary ?? '',
        extract: source?.extract ?? '',
        base: head?.idea.picture ?? source?.base ?? source?.name ?? '',
        ...((source?.divine || actor?.divine) && { divine: true }),
        ...(actor && { hero: source?.hero ? actor : { ...actor, guard: { element: colour?.idea.element ?? head!.idea.element, effect: head!.idea.effect, base: head!.idea.picture ?? source?.base ?? source?.name ?? '' } } }),
      },
    };
  }

  /** What to offer while typing: the player's own idea first, then close library names. */
  function options(typed: string, limit = 4): Spell[] {
    const own = imagine(typed);
    if (!own) return [];
    const rest = suggest(world.concepts, typed, limit).filter((c) => c !== own.concept);
    return [own, ...rest.map((concept): Spell => ({ concept, twist: '', said: concept.name }))].slice(0, limit);
  }
  return { imagine, options };
}
export type Imaginer = ReturnType<typeof createImaginer>;

/** With less power than an idea needs, it is cast weaker instead of refused. */
export const fit = (spell: Spell, power: number): Spell =>
  spell.concept.cost <= power ? spell : { ...spell, concept: { ...spell.concept, cost: Math.max(1, power) } };
