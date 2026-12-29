import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createImaginer, fit } from '../lib/imagine.ts';
import { loadLibrary, loadWorld } from '../lib/library.ts';
import { botPick, judge, matchup, RULES, twistScore } from '../lib/rules.ts';
import { suggest, toSpell } from '../lib/search.ts';
import { EFFECTS, ELEMENTS } from '../lib/types.ts';

const library = loadLibrary();
const get = (name: string) => library.find((c) => c.name === name) ?? assert.fail(`${name} is missing`);
const spell = (name: string, twist = '') => ({ concept: get(name), twist });

test('library rows are complete and use known elements and effects', () => {
  assert.ok(library.length > 180, `only ${library.length} concepts`);
  assert.equal(new Set(library.map((c) => c.name)).size, library.length, 'names are unique');
  for (const c of library) {
    assert.ok(ELEMENTS.includes(c.element), `${c.name}: ${c.element}`);
    assert.ok(EFFECTS.includes(c.effect), `${c.name}: ${c.effect}`);
    assert.ok(Number.isInteger(c.cost) && c.cost >= 1 && c.cost <= 10, `${c.name}: ${c.cost}`);
    assert.ok(c.extract.length >= 40, c.name);
  }
});

test('the original example: empty space stops about 80% of a black hole', () => {
  const [empty] = suggest(library, 'empty space');
  assert.equal(empty.name, 'Vacuum');
  const { blocked, damage, reaction } = judge(spell('Black hole'), { concept: empty, twist: '' });
  assert.ok(blocked >= 75 && blocked <= 85, `blocked ${blocked}`);
  assert.ok(damage >= 18 && damage <= 22, `damage ${damage}`);
  assert.equal(reaction, 'absorb');
});

test('a cheap clever defense beats an expensive careless one', () => {
  const clever = judge(spell('Lightning'), spell('Faraday cage', 'grounds the electric charge'));
  const careless = judge(spell('Lightning'), spell('Tank'));
  assert.ok(clever.blocked > careless.blocked + 20, `${clever.blocked} against ${careless.blocked}`);
});

test('no defense is perfect, no attack is free, and results repeat', () => {
  for (const a of library) for (const d of library) {
    const v = judge({ concept: a, twist: '' }, { concept: d, twist: '' });
    assert.ok(v.blocked >= RULES.block.min && v.blocked <= RULES.block.max && v.damage >= 1);
  }
  assert.deepEqual(judge(spell('Dragon'), spell('Mirror')), judge(spell('Dragon'), spell('Mirror')));
  assert.equal(judge(spell('Black hole'), null).damage, RULES.maxDamage);
});

test('claiming to be unbeatable costs points, fitting detail earns them', () => {
  assert.ok(twistScore('that is invincible and blocks 100% of damage', get('Dragon')) < 0);
  assert.ok(twistScore('that smothers the fire breath of the creature', get('Dragon')) > 5);
  assert.equal(twistScore('', get('Dragon')), 0);
});

test('typing finds the concept and keeps the rest as the twist', () => {
  assert.equal(suggest(library, 'black h')[0].name, 'Black hole');
  assert.equal(suggest(library, 'dragon that eats sound')[0].name, 'Dragon');
  assert.equal(suggest(library, 'I summon a black hole')[0].name, 'Black hole');
  assert.equal(suggest(library, 'supermassive black hole')[0].name, 'Supermassive black hole');
  assert.equal(suggest(library, 'qzxv').length, 0);
  assert.equal(toSpell(get('Dragon'), 'dragon that eats sound').twist, 'that eats sound');
});

test('every element has a strong answer the defender can afford', () => {
  for (const e of ELEMENTS) {
    const attack = library.find((c) => c.element === e)!;
    assert.ok(library.some((d) => d.cost <= 4 && matchup(attack, d) > 0), e);
  }
});

test('the computer never overspends', () => {
  for (let p = 1; p <= 10; p++) for (let i = 0; i < 50; i++) {
    const pick = botPick(library, p, i % 2 ? get('Dragon') : null);
    assert.ok(pick && pick.concept.cost <= p);
  }
  assert.equal(botPick(library, 0, null), null);
});

const { imagine, options } = createImaginer(loadWorld());

test('anything a player types becomes a spell', () => {
  for (const text of ['a giant pizza', 'qzxv', 'my homework', 'नमस्ते', '龍', '?!', '42', 'the smell of monday', 'x'.repeat(300)]) {
    const s = imagine(text);
    assert.ok(s, text);
    assert.ok(EFFECTS.includes(s.concept.effect) && ELEMENTS.includes(s.concept.element), text);
    assert.ok(s.concept.cost >= 1 && s.concept.cost <= 10, text);
    assert.ok(judge(s, imagine('banana shield')).damage >= 1);
  }
  assert.equal(imagine('   '), null);
});

test('the last thing named gives the shape, other words colour it', () => {
  const look = (text: string) => { const { effect, element, base } = imagine(text)!.concept; return [effect, element, base]; };
  assert.deepEqual(look('ice dragon'), ['dragon', 'ice', 'Dragon']);
  assert.deepEqual(look('a dragon made of lava'), ['dragon', 'fire', 'Dragon']);
  assert.deepEqual(look('angry pizza').slice(0, 1), ['thing']);
  assert.equal(imagine('kamehameha')!.concept.effect, 'energy');
  assert.equal(imagine('dragon that eats sound')!.concept.name, 'Dragon');
  assert.equal(options('black h')[1].concept.name, 'Black hole');
});

test('low power weakens a spell instead of refusing it, and self-praise earns nothing', () => {
  const s = imagine('black hole')!;
  assert.equal(fit(s, 3).concept.cost, 3);
  assert.ok(judge(fit(s, 3), null).damage < judge(s, null).damage);
  assert.equal(judge(imagine('banana cloud')!, null).damage, judge({ ...imagine('banana cloud')!, twist: '' }, null).damage);
});
