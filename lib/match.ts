import { asGuard, judge, RULES } from './rules.ts';
import type { Side, Spell, Verdict } from './types.ts';

/**
 * menu -> intro ("round one") -> attack (20s) -> cast (film) -> defend (15s) -> clash (film) -> attack ... -> over
 * An attacker who runs out of time gets "fizzle" and loses the turn.
 */
export type Phase = 'menu' | 'intro' | 'attack' | 'cast' | 'defend' | 'clash' | 'fizzle' | 'over';
export type Match = {
  phase: Phase;
  round: number;
  attacker: Side;
  hp: [number, number];
  before: [number, number]; // health when this round began, for the draining heart
  power: [number, number];
  attack: Spell | null;
  defense: Spell | null;
  verdict: Verdict | null;
  winner: Side | null;
};

const other = (s: Side): Side => (s ? 0 : 1);
const pair = (v: number): [number, number] => [v, v];
const change = (list: [number, number], side: Side, by: number): [number, number] =>
  list.map((v, i) => (i === side ? Math.min(RULES.health, Math.max(0, v + by)) : v)) as [number, number];

export const menu: Match = {
  phase: 'menu', round: 0, attacker: 0, hp: pair(RULES.health), before: pair(RULES.health), power: pair(RULES.power),
  attack: null, defense: null, verdict: null, winner: null,
};
export const start = (first: Side): Match => ({ ...menu, phase: 'attack', round: 1, attacker: first });
export const open = (first: Side): Match => ({ ...start(first), phase: 'intro' });

/** Whose turn it is to type, if anyone's. */
export const acting = (m: Match): Side | null => (m.phase === 'attack' ? m.attacker : m.phase === 'defend' ? other(m.attacker) : null);

/** A player casts; null means time ran out with nothing to cast. */
export function play(m: Match, spell: Spell | null): Match {
  const side = acting(m);
  if (side === null || (spell && spell.concept.cost > m.power[side])) return m;
  const power = spell ? change(m.power, side, -spell.concept.cost) : m.power;
  if (m.phase === 'attack') return spell ? { ...m, power, attack: spell, phase: 'cast' } : { ...m, phase: 'fizzle' };
  const judged = judge(m.attack!, spell), left = change(m.hp, side, -judged.damage);
  /* a defender who falls cannot send anything back, so there is always one winner */
  const verdict = left[side] ? judged : { ...judged, back: 0 };
  return { ...m, power, defense: spell && asGuard(spell), verdict, before: m.hp, hp: change(left, m.attacker, verdict.heal - verdict.back), phase: 'clash' };
}

/** A film has finished; move on. */
export function advance(m: Match): Match {
  if (m.phase === 'intro') return { ...m, phase: 'attack' };
  if (m.phase === 'cast') return { ...m, phase: 'defend' };
  if (m.phase !== 'clash' && m.phase !== 'fizzle') return m;
  const loser = ([0, 1] as const).find((s) => m.hp[s] <= 0);
  if (loser !== undefined) return { ...m, before: m.hp, phase: 'over', winner: other(loser) };
  return {
    ...m, phase: 'attack', round: m.round + 1, attacker: other(m.attacker), before: m.hp,
    power: m.power.map((p) => Math.min(RULES.power, p + RULES.regen)) as [number, number],
    attack: null, defense: null, verdict: null,
  };
}
