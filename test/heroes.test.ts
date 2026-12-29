import assert from 'node:assert/strict';
import { test } from 'node:test';
import { skinOf } from '../game/skins.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';
import { advance, play, start } from '../lib/match.ts';
import { asGuard, judge } from '../lib/rules.ts';
import { meansOf, natureOf, sense } from '../lib/sense.ts';

const world = loadWorld();
const { imagine } = createImaginer(world);
const say = (text: string) => imagine(text)!;
const duel = (attack: string, defense: string) => judge(say(attack), say(defense));

test('characters answer to their names and bring their own moves', () => {
  for (const [text, name, move] of [
    ['goku', 'Goku', 'Kamehameha'], ['Son Goku', 'Goku', 'Kamehameha'], ['luffy', 'Luffy', 'Gear Fifth'], ['ichigo', 'Ichigo', 'Getsuga Tensho'],
    ['light yagami', 'Light Yagami', 'Death Note'], ['kira', 'Light Yagami', 'Death Note'], ['L', 'L', 'Deduction'], ['saitama', 'Saitama', 'Serious Punch'],
  ]) {
    const { concept } = say(text);
    assert.deepEqual([concept.hero?.name, concept.base], [name, move], text);
  }
  const mixed = say('goku death note').concept;
  assert.deepEqual([mixed.hero?.name, mixed.base], ['Goku', 'Death Note']);
});

test('every character can attack and defend, and a plain word stays plain', () => {
  const heroes = world.concepts.filter((c) => c.hero);
  assert.ok(heroes.length >= 100, `only ${heroes.length}`);
  for (const c of heroes) {
    assert.ok(c.base, c.name);
    const guard = asGuard({ concept: c, twist: '' }).concept;
    assert.equal(guard.base, c.hero!.guard.base, c.name);
    assert.ok(meansOf(guard).length && natureOf(c).length, c.name);
  }
  assert.equal(say('camera flash').concept.hero, undefined);
});

test('every attack and defense in the library has something to say to each other', () => {
  const silent = world.concepts.flatMap((a) => world.concepts.filter((d) => { const { score } = sense(a, asGuard({ concept: d, twist: '' }).concept); return Number.isNaN(score); }).map((d) => `${a.name} / ${d.name}`));
  assert.deepEqual(silent, []);
});

test('common sense decides how much is stopped', () => {
  const better = (attack: string, good: string, bad: string) => { const g = duel(attack, good).blocked, b = duel(attack, bad).blocked; assert.ok(g >= b + 20, `${attack}: ${good} ${g}%, ${bad} ${b}%`); };
  better('fire', 'water', 'ice wall');
  better('lightning', 'faraday cage', 'ocean');
  better('laser', 'mirror', 'silence');
  better('sword', 'shield', 'music');
  better('hypnosis', 'mirror', 'wall');
  better('flood', 'dam', 'fire');
});

test('the reason shown fits the result', () => {
  assert.equal(duel('saitama', 'captain america').why, 'the bigger force wins');
  assert.equal(duel('laser', 'mirror').why, 'the mirror sends it back');
});

test('a serious punch hurts whatever stands in front of it, even a mirror', () => {
  for (const d of world.concepts) {
    const { damage } = judge(say('saitama punch'), { concept: d, twist: '' });
    assert.ok(damage >= 35, `${d.name}: ${damage}`);
  }
  assert.ok(duel('saitama punch', 'mirror that reflects the punch').damage >= 35);
});

test('what is reflected comes back to the one who cast it', () => {
  const m = play(advance(play(start(0), say('laser'))), say('mirror'));
  assert.equal(m.verdict!.reaction, 'reflect');
  assert.ok(m.verdict!.back > 0);
  assert.deepEqual(m.hp, [100 - m.verdict!.back, 100 - m.verdict!.damage]);
  /* a defender who falls sends nothing back */
  const last = play({ ...advance(play(start(0), say('laser'))), hp: [1, 1] }, say('mirror'));
  assert.deepEqual([last.hp, advance(last).winner], [[1, 0], 0]);
});

test('ideas that used to look the same have pictures of their own', () => {
  const skins = ['Galaxy', 'Nebula', 'Wormhole', 'Universe', 'Godzilla', 'Robot', 'Death Note', 'Serious Punch'].map((n) => skinOf(n) ?? assert.fail(n));
  assert.equal(new Set(skins).size, skins.length);
  assert.notEqual(skinOf('Black hole'), skinOf('Galaxy'));
});
