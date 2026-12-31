import { asGuard } from './rules.ts';
import { fit, type Imaginer } from './imagine.ts';
import type { Match } from './match.ts';
import type { Side, Spell, World } from './types.ts';

/** What two browsers tell each other during an online match. Only the typed words travel; both sides work out the result themselves. */
export type Note =
  | { t: 'hello'; look: number; arena: number }
  | { t: 'start'; first: Side; looks: [number, number]; arena: number }
  | { t: 'cast'; turn: number; said: string | null }
  | { t: 'pause'; on: boolean }
  | { t: 'again' }
  | { t: 'ping' }
  | { t: 'bye' };

const whole = (v: unknown, from: number, to: number): v is number => Number.isInteger(v) && (v as number) >= from && (v as number) <= to;

/** The other side may be anybody, so nothing it sends is trusted before it has been looked at. */
export function readNote(data: unknown, fighters: number, arenas: number): Note | null {
  if (typeof data !== 'object' || data === null) return null;
  const n = data as Record<string, unknown>;
  const fits = (look: unknown) => whole(look, 0, fighters - 1), place = whole(n.arena, -1, arenas - 1);
  switch (n.t) {
    case 'hello': return fits(n.look) && place ? { t: 'hello', look: n.look as number, arena: n.arena as number } : null;
    case 'start': {
      const looks = n.looks;
      return whole(n.first, 0, 1) && Array.isArray(looks) && looks.length === 2 && looks.every(fits) && place
        ? { t: 'start', first: n.first as Side, looks: [looks[0], looks[1]], arena: n.arena as number } : null;
    }
    case 'cast': return whole(n.turn, 0, 9999) && (n.said === null || typeof n.said === 'string') ? { t: 'cast', turn: n.turn, said: n.said === null ? null : (n.said as string).slice(0, 120) } : null;
    case 'pause': return typeof n.on === 'boolean' ? { t: 'pause', on: n.on } : null;
    case 'again': case 'ping': case 'bye': return { t: n.t };
    default: return null;
  }
}

/** Every turn of a match has its own number, so words that arrive early wait for their turn. */
export const turnOf = (m: Match) => m.round * 2 + (m.phase === 'defend' ? 1 : 0);

/** The same words give the same spell in both browsers. */
export function spellOf(imagine: Imaginer['imagine'], said: string | null, m: Match, power: number): Spell | null {
  const full = said === null ? null : imagine(said);
  return full && fit(m.phase === 'defend' ? asGuard(full) : full, power);
}

/** Two players who picked the same fighter could not be told apart. */
export const pairOf = (host: number, guest: number, fighters: number): [number, number] => [host, guest === host ? (guest + 1) % fighters : guest];

/** Players only meet when their pages hold the same library and rules; raise the number when the rules or the way to connect change. */
export function editionOf(world: World): string {
  let h = 2166136261;
  for (const c of JSON.stringify(['2', world])) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

/** No vowels, so a code never spells a word, and nothing that is easily misread. */
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (v) => LETTERS[v % LETTERS.length]).join('');
export const cleanCode = (typed: string) => typed.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
