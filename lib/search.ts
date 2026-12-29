import type { Concept, Spell } from './types.ts';

const flat = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Finds concepts for what has been typed so far, best first.
 * "dragon that eats sound" finds Dragon: the words after a name are the twist.
 */
export function suggest(library: Concept[], typed: string, limit = 4): Concept[] {
  const q = flat(typed).trim().replace(/^(?:an?|the|my|i (?:summon|cast|create)(?: an?| the)?)\s+/, '');
  if (!q) return [];
  const scored: [number, Concept][] = [];
  for (const c of library) {
    const names = [c.name, ...c.aliases.split(',')].map((n) => flat(n).trim()).filter(Boolean);
    let score = 0;
    names.forEach((n, i) => {
      const main = i === 0 ? 0.5 : 0;
      if (q === n) score = Math.max(score, 1000 + main);
      else if (q.startsWith(n + ' ')) score = Math.max(score, 500 + n.length + main);
      else if (n.startsWith(q)) score = Math.max(score, 300 - n.length + main);
      else if (q.length > 1 && n.includes(' ' + q)) score = Math.max(score, 200 - n.length);
      else if (q.length > 2 && n.includes(q)) score = Math.max(score, 100 - n.length);
    });
    if (!score && q.length > 3 && flat(c.summary).split(/\W+/).some((w) => w.startsWith(q))) score = 10;
    if (score) scored.push([score, c]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, c]) => c);
}

/** Splits typed text into the chosen concept and the player's own words. */
export function toSpell(concept: Concept, typed: string): Spell {
  const names = [concept.name, ...concept.aliases.split(',')].map((n) => n.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  const low = flat(typed);
  const hit = names.find((n) => low.includes(flat(n)));
  const twist = hit ? typed.slice(low.indexOf(flat(hit)) + flat(hit).length) : '';
  return { concept, twist: twist.trim().slice(0, 120) };
}
