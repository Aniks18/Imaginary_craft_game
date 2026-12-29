import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanCode, editionOf, newCode, type Note, pairOf, readNote, spellOf, turnOf } from '../lib/duel.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';
import { acting, advance, type Match, open, play } from '../lib/match.ts';

const world = loadWorld();

test('both browsers reach the same result from the words alone', () => {
  const here = createImaginer(world).imagine, there = createImaginer(JSON.parse(JSON.stringify(world))).imagine;
  const words = ['kamehameha', 'a giant angry banana', 'shiva', 'mirror', 'zxqv blorp', null, 'goku death note', 'umbrella', 'tirupati balaji', 'sun', 'tiny ice dragon', 'wall'];
  let a: Match = open(1), b: Match = open(1), i = 0;
  while (a.phase !== 'over' && i < 200) {
    const side = acting(a);
    if (side === null) { a = advance(a); b = advance(b); continue; }
    const note = readNote(JSON.parse(JSON.stringify({ t: 'cast', turn: turnOf(a), said: words[i++ % words.length] } satisfies Note)), 6, 4);
    assert.ok(note?.t === 'cast' && note.turn === turnOf(b));
    a = play(a, spellOf(here, note.said, a, a.power[side]));
    b = play(b, spellOf(there, note.said, b, b.power[side]));
    assert.deepEqual([b.hp, b.power, b.phase, b.verdict], [a.hp, a.power, a.phase, a.verdict]);
  }
  assert.equal(a.phase, 'over');
});

test('every library name means the same idea when it is sent as words', () => {
  const { imagine } = createImaginer(world);
  for (const c of world.concepts) assert.equal(imagine(c.name)?.concept.name, c.name);
});

test('every turn has its own number, growing through the match', () => {
  let m: Match = open(0), last = -1;
  const { imagine } = createImaginer(world);
  for (let i = 0; i < 30 && m.phase !== 'over'; i++) {
    const side = acting(m);
    if (side === null) { m = advance(m); continue; }
    assert.ok(turnOf(m) > last);
    last = turnOf(m);
    m = play(m, i % 7 === 3 ? null : spellOf(imagine, 'candle', m, m.power[side]));
  }
});

test('nonsense from the other side is ignored', () => {
  for (const bad of [null, 7, 'cast', [], {}, { t: 'cast' }, { t: 'cast', turn: -1, said: 'x' }, { t: 'cast', turn: 1.5, said: 'x' }, { t: 'cast', turn: 1, said: 4 }, { t: 'hello', look: 6, arena: 0 }, { t: 'hello', look: 0, arena: 4 },
    { t: 'start', first: 2, looks: [0, 1], arena: 0 }, { t: 'start', first: 0, looks: [0, 99], arena: 0 }, { t: 'start', first: 0, looks: [0], arena: 0 }, { t: 'pause', on: 'yes' }, { t: '__proto__' }]) assert.equal(readNote(bad, 6, 4), null, JSON.stringify(bad));
  const long = readNote({ t: 'cast', turn: 1, said: 'x'.repeat(5000) }, 6, 4);
  assert.ok(long?.t === 'cast' && long.said?.length === 120);
});

test('fighters differ, codes are readable, editions follow the library', () => {
  for (let h = 0; h < 6; h++) for (let g = 0; g < 6; g++) { const [x, y] = pairOf(h, g, 6); assert.ok(x !== y && y < 6); }
  for (let i = 0; i < 50; i++) assert.match(newCode(), /^[B-DF-HJ-NP-TV-XZ]{5}$/);
  assert.equal(cleanCode(' bc-dfg hj'), 'BCDFG');
  assert.equal(editionOf(world), editionOf(loadWorld()));
  assert.notEqual(editionOf(world), editionOf({ ...world, concepts: world.concepts.slice(1) }));
});
