import assert from 'node:assert/strict';
import { test } from 'node:test';
import { statureOf } from '../game/bodies.ts';
import { heightOf, lookOf, TALL } from '../game/fighters.ts';
import { worldOf } from '../game/realms.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';
import { asGuard } from '../lib/rules.ts';

const world = loadWorld();
const { imagine } = createImaginer(world);
const guard = (text: string) => asGuard(imagine(text)!).concept;

test('everybody in the list of giants exists, and Way Big is the tallest of all', () => {
  const tall = (name: string) => heightOf(lookOf(name, world.concepts.find((c) => c.name === name)!.hero!.look)) * TALL[name];
  for (const name of Object.keys(TALL)) assert.ok(tall(name) > 285, name);
  assert.equal(Object.keys(TALL).sort((a, b) => tall(b) - tall(a))[0], 'Way Big');
  for (const name of ['Titans', 'Godzilla', 'Giant Mecha', 'The Rumbling']) assert.ok(statureOf(name) > 500, name);
});

test('a domain changes the world in defense too', () => {
  for (const text of ['sukuna', 'gojo', 'domain expansion', 'reality marble', 'reality warp', 'limitless', 'tsukuyomi', 'thanos']) assert.ok(worldOf(guard(text), true), text);
  for (const text of ['shield', 'goku', 'way big', 'great wall']) assert.equal(worldOf(guard(text), true), undefined, text);
});

test('the third eye brings the heavens with it, whoever opens it', () => {
  for (const text of ['shiva', 'third eye']) assert.ok(worldOf(imagine(text)!.concept, false), text);
});
