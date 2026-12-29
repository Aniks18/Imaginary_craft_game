import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { decode } from '@toon-format/toon';
import type { Concept, World } from './types.ts';

/* Not strict, so a hand-edited file may have more rows than its header says. */
const read = <T>(file: string) => decode(readFileSync(join(process.cwd(), 'data', file), 'utf8'), { strict: false }) as unknown as T;

/** The weapons of gods are as strong as the gods who carry them. */
const WEAPONS = new Set(['Divine Thunderbolt', 'Trident', 'Third Eye', 'Sudarshana Chakra', 'Weighing of the Heart', 'Gungnir', 'Mjolnir', 'Monkey King Staff']);

type HeroRow = { name: string; aliases: string; move: string; guard: string; look: string; about: string; place?: string };

/** All ideas: the written ones, and the characters, who borrow everything but their looks from their moves. */
export function loadLibrary(): Concept[] {
  const { concepts } = read<{ concepts: Concept[] }>('library.toon');
  const byName = new Map(concepts.map((c) => [c.name, c]));
  const find = (row: HeroRow, name: string) => {
    const c = byName.get(name);
    if (!c) throw new Error(`data: ${row.name} uses "${name}", which is not in the library`);
    return c;
  };
  const cast: (HeroRow & { kind: string; divine?: boolean })[] = [
    ...read<{ heroes: HeroRow[] }>('heroes.toon').heroes.map((h) => ({ ...h, kind: 'Fictional character', ...(h.name === 'Thor' && { divine: true, place: 'Uppsala, Sweden' }) })),
    ...read<{ gods: HeroRow[] }>('gods.toon').gods.map((h) => ({ ...h, kind: 'Figure of myth and religion', divine: true })),
  ];
  const heroes = cast.map((h): Concept => {
    const [move, guard] = [find(h, h.move), find(h, h.guard)];
    return {
      name: h.name, article: '', element: move.element, effect: move.effect, cost: h.divine ? Math.max(7, move.cost) : move.cost, aliases: h.aliases, summary: h.kind, extract: h.about, base: move.name, ...(h.divine && { divine: true }),
      hero: { name: h.name, look: h.look, ...(h.divine && { divine: true, place: h.place }), guard: { element: guard.element, effect: guard.effect, base: guard.name } },
    };
  });
  return [...concepts.map((c) => (WEAPONS.has(c.name) ? { ...c, divine: true } : c)), ...heroes];
}

/** Read once while the page is being built; the browser never parses TOON. */
export const loadWorld = (): World => ({
  concepts: loadLibrary(),
  groups: read<{ groups: World['groups'] }>('words.toon').groups,
  things: read<{ things: World['things'] }>('things.toon').things,
});
