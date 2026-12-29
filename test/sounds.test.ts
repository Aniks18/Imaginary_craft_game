import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NAMED, recipe, voiceOf } from '../game/sounds.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';

const world = loadWorld();
const { imagine } = createImaginer(world);

test('every move, known or made up, has a sound for all three moments', () => {
  for (const c of [...world.concepts, ...['taxes', 'angry cat', 'नमस्ते', '?!', 'pizza'].map((t) => imagine(t)!.concept)]) {
    const v = voiceOf(c);
    for (const m of ['charge', 'strike', 'hit'] as const) assert.equal(typeof v[m], 'function', `${c.name} ${m}`);
  }
});

test('every signature sound belongs to a move that exists', () => {
  for (const [pattern] of NAMED) assert.ok(world.concepts.some((c) => pattern.test(c.name)), String(pattern));
});

test('other names for a move keep its signature sound', () => {
  const charge = (text: string) => NAMED.find(([p]) => p.test(imagine(text)!.concept.base || imagine(text)!.concept.name))?.[0].source;
  assert.equal(charge('power up'), 'Super Saiyan');
  assert.equal(charge('conquerors haki'), 'Haki');
  assert.equal(charge('golden kamehameha'), 'Kamehameha');
});

test('only the famous moves have their own sound; the rest share the sound of their kind', () => {
  const key = (text: string) => recipe('strike', { ...imagine(text)!.concept, cost: 5 }, 1).key;
  assert.ok(NAMED.length <= 25);
  assert.equal(key('final flash'), key('galick gun'));
  assert.notEqual(key('kamehameha'), key('final flash'));
  assert.notEqual(key('haki'), key('super saiyan'));
  assert.equal(voiceOf(imagine('goku')!.concept).strike, voiceOf(imagine('kamehameha')!.concept).strike);
});
