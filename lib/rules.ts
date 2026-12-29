import { crushing, draining, meansOf, sense } from './sense.ts';
import type { Concept, Element, Reaction, Spell, Verdict } from './types.ts';

/** Every number that balances the game lives here. */
export const RULES = {
  health: 100,
  power: 10,
  regen: 3, // power each player gets back after a round
  attackSeconds: 20,
  defendSeconds: 15,
  damagePerPower: 13, // a 7-power black hole that is 78% blocked costs 20 health
  maxDamage: 60, // so one missed defense never ends a match from full health
  block: { base: 50, sense: 20, perPower: 4, min: 5, max: 95 },
  /* the bigger the attack, the more gets through even the best defense: 5% more for each power above 6 */
  leak: { from: 6, perPower: 5, crushing: 10 },
  /* gods hit harder, part of it gets through whatever stands in the way, and as a guard they always stop a good part */
  divine: { force: 1.3, maxDamage: 75, leak: 10, guard: 45 },
  back: { share: 0.3, max: 25 }, // how much of a reflected attack its caster gets
  drain: { share: 0.5, max: 25 }, // how much of the damage a draining attack gives to its caster
  twist: { related: 5, maxRelated: 10, detail: 3, detailWords: 3, absolute: -10 },
};

const FEEL: Record<Element, string> = {
  void: 'space empty dark gravity nothing pull vacuum mass',
  star: 'star space energy light heat explosion',
  fire: 'fire heat flame burn oxygen smoke hot',
  water: 'water wave ocean liquid flow sea',
  ice: 'ice cold snow freeze frozen melt',
  earth: 'earth rock ground stone soil sand crust',
  wind: 'wind air storm rotating pressure atmosphere',
  bolt: 'electric electricity charge current voltage lightning',
  metal: 'metal blade steel weapon iron sharp',
  life: 'living cells plant organism disease infect grow',
  beast: 'creature animal monster legendary claws teeth breath',
  sound: 'sound vibration noise hear acoustic waves',
  light: 'light optical reflect beam bright visible',
  mind: 'mind thought mental sleep memory fear conscious',
  time: 'time clock duration past future moment',
};
const ABSOLUTE = /\b(invincible|invulnerable|immortal|infinite|infinitely|unbeatable|unstoppable|always wins?|cannot (?:be|lose)|can't (?:be|lose)|nothing can|100 ?%|instant(?:ly)? (?:win|kill)s?)\b/i;
const FILLER = new Set('that with this from into their your them then they have been were which when what will would could also more most many some such only over than very around about other known called'.split(' '));

const words = (text: string) =>
  new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !FILLER.has(w)).map((w) => w.replace(/(?:ing|es|ed|s)$/, '')));
const facts = (c: Concept, own = false) => words(`${own && c.base !== undefined ? c.base : c.name} ${c.aliases} ${c.summary} ${c.extract} ${FEEL[c.element]}`);
const shared = (a: Set<string>, b: Set<string>) => [...a].filter((w) => b.has(w)).length;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Rewards detail that fits the target; claims of being unbeatable cost points. `own` stops an idea from matching its own words. */
export function twistScore(twist: string, target: Concept, own = false): number {
  const t = RULES.twist;
  if (!twist.trim()) return 0;
  if (ABSOLUTE.test(twist)) return t.absolute;
  const related = Math.min(t.maxRelated, shared(words(twist), facts(target, own)) * t.related);
  return related + (twist.trim().split(/\s+/).length >= t.detailWords ? t.detail : 0);
}

/** Whether a defense makes sense against an attack: 1 yes, -1 no. */
export function matchup(attack: Concept, defense: Concept): -1 | 0 | 1 {
  const { score } = sense(attack, defense);
  return score >= 0.8 ? 1 : score <= -0.5 ? -1 : 0;
}

const SEND_BACK = /\b(reflect|deflect|bounce|rebound|send\w* (?:it )?back|return)/i;
function react(attack: Concept, defense: Spell, blocked: number): Reaction {
  const d = defense.concept;
  const [means] = meansOf(d);
  const pair = [attack.element, d.element];
  if (blocked < 35) return ['ice', 'earth', 'metal'].includes(d.element) || means === 'mirror' ? 'shatter' : 'pierce';
  if (means === 'mirror' || (blocked >= 50 && SEND_BACK.test(`${defense.twist} ${defense.said ?? ''}`))) return 'reflect';
  if (means === 'void') return 'absorb';
  if ((pair.includes('fire') || pair.includes('star')) && (pair.includes('water') || pair.includes('ice'))) return 'steam';
  return 'clash';
}

/** A character defends with a different move than the one they attack with. */
export const asGuard = (s: Spell): Spell => (s.concept.hero ? { ...s, concept: { ...s.concept, ...s.concept.hero.guard } } : s);

/** The few words shown with the result; they never contradict it. */
function reason(capped: boolean, score: number, blocked: number, gap: number, why: string): string {
  if (capped) return 'too strong to stop completely';
  if (why && (score > 0 ? blocked >= 45 : blocked <= 55)) return why;
  return gap > 1 ? 'the bigger force wins' : gap < -1 ? 'held by sheer strength' : 'an even match';
}

/** Decides a round. Same spells in, same result out. */
export function judge(attack: Spell, defense: Spell | null): Verdict {
  const a = attack.concept;
  const most = a.divine ? RULES.divine.maxDamage : RULES.maxDamage;
  const force = a.cost * RULES.damagePerPower * (a.divine ? RULES.divine.force : 1) * (1 + twistScore(attack.twist, a, true) / 100);
  const heal = (damage: number) => (draining(a) ? Math.round(Math.min(RULES.drain.max, damage * RULES.drain.share)) : 0);
  const open = Math.round(Math.min(most, force));
  if (!defense) return { blocked: 0, damage: open, back: 0, heal: heal(open), reaction: 'pierce', why: '' };
  defense = asGuard(defense);
  const d = defense.concept;
  const { base, sense: weight, perPower, min, max } = RULES.block;
  const { score, why } = sense(a, d);
  const wish = base + score * weight + (d.cost - a.cost) * perPower + twistScore(defense.twist, a);
  const limit = max - Math.max(0, a.cost - RULES.leak.from) * RULES.leak.perPower - (crushing(a) ? RULES.leak.crushing : 0) - (a.divine ? RULES.divine.leak : 0);
  const blocked = Math.round(clamp(wish, d.divine ? RULES.divine.guard : min, limit));
  const reaction = react(a, defense, blocked);
  const damage = Math.max(1, Math.round(Math.min(most, force * (1 - blocked / 100))));
  return {
    blocked,
    damage,
    heal: heal(damage),
    back: reaction === 'reflect' ? Math.round(Math.min(RULES.back.max, (force * blocked * RULES.back.share) / 100)) : 0,
    reaction,
    why: a.divine && d.divine ? 'god against god' : d.divine && score < 0 ? 'a god stands in the way' : a.divine && wish > limit ? 'nothing stops a god completely' : reason(wish > limit && limit < max - 5, score, blocked, a.cost - d.cost, why),
  };
}

/** The computer opponent: attacks at random, defends sensibly but not perfectly. */
export function botPick(library: Concept[], power: number, against: Concept | null): Spell | null {
  const affordable = library.filter((c) => c.cost <= power);
  const any = (list: Concept[]) => list[Math.floor(Math.random() * list.length)];
  if (!affordable.length) return null;
  if (!against) return { concept: any(affordable.filter((c) => c.cost >= Math.min(4, power))), twist: '' };
  const good = affordable.filter((c) => matchup(against, asGuard({ concept: c, twist: '' }).concept) > 0 && c.cost <= against.cost + 1);
  return { concept: any(Math.random() < 0.6 && good.length ? good : affordable.filter((c) => c.cost <= 5)), twist: '' };
}
