import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALIENS } from '../game/aliens.ts';
import { eyesOf, formOf, lookOf } from '../game/fighters.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';

const world = loadWorld();
const { imagine } = createImaginer(world);
const cast = world.concepts.filter((c) => c.hero?.look.startsWith('alien '));

test('every alien has a body of its own, and every body has an owner', () => {
  assert.deepEqual(cast.map((c) => c.hero!.look.split(' ')[1]).sort(), Object.keys(ALIENS).sort());
  for (const c of cast) {
    const look = lookOf(c.hero!.name, c.hero!.look);
    assert.match(look.skin, /^#[0-9a-f]{6}$/, c.name);
    assert.ok(eyesOf(look)[1] < -80, c.name);
    assert.equal(formOf(look, 'Super Saiyan'), look, 'an alien never turns into a person with gold hair');
  }
});

test('aliens and their friends answer to all their names', () => {
  for (const c of cast) for (const name of [c.name, ...c.aliases.split(',')]) assert.equal(imagine(name)!.concept.name, c.name, name);
  for (const [text, name] of [['ben 10', 'Ben Tennyson'], ['omnitrix', 'Ben Tennyson'], ['kevin 11', 'Kevin Levin'], ['grandpa max', 'Max Tennyson'], ['xlr8', 'XLR8'], ['Kickin\' Hawk', 'Kickin Hawk'], ['the worst', 'The Worst']]) assert.equal(imagine(text)!.concept.hero?.name, name, text);
});

test('everyday words that are also aliens stay words inside a longer idea', () => {
  for (const text of ['storm surge', 'weapon upgrade', 'guitar feedback', 'clockwork soldier']) assert.equal(imagine(text)!.concept.hero, undefined, text);
});
