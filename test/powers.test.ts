import assert from 'node:assert/strict';
import { test } from 'node:test';
import { skinOf } from '../game/skins.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';
import { advance, play, start } from '../lib/match.ts';
import { asGuard, judge } from '../lib/rules.ts';

const world = loadWorld();
const { imagine } = createImaginer(world);
const say = (text: string) => imagine(text)!;
const duel = (attack: string, defense: string) => judge(say(attack), say(defense));

test('gods and new characters come when called, also by a title', () => {
  for (const [text, name] of [
    ['zeus', 'Zeus'], ['god of the sea', 'Poseidon'], ['lord shiva', 'Shiva'], ['Hanuman', 'Hanuman'], ['ares', 'Ares'], ['Ra', 'Ra'], ['set', 'Seth'], ['monkey king', 'Sun Wukong'],
    ['trafalgar law', 'Trafalgar Law'], ['jinwoo', 'Sung Jinwoo'], ['cell', 'Perfect Cell'], ['night guy', 'Might Guy'],
  ]) assert.equal(say(text).concept.hero?.name, name, text);
  /* words that are also names stay words inside a longer idea */
  for (const text of ['you are doomed', 'a set of plates', 'the law of gravity', 'phone cell tower', 'amaterasu', 'the world']) assert.equal(say(text).concept.hero, undefined, text);
  assert.equal(say('the world').concept.name, 'The World');
});

test('gods of places people go to for blessings answer to the name of the god and of the place', () => {
  for (const [text, name] of [
    ['ganpati', 'Ganesha'], ['siddhivinayak', 'Ganesha'], ['tirupati balaji', 'Balaji'], ['tirupati', 'Balaji'], ['mehandipur balaji', 'Hanuman'], ['mata rani', 'Vaishno Devi'], ['khatu shyam ji', 'Khatu Shyam'], ['jagannath puri', 'Jagannath'],
    ['kedarnath', 'Shiva'], ['mahakal', 'Shiva'], ['banke bihari', 'Krishna'], ['badrinath', 'Vishnu'], ['sabarimala', 'Ayyappa'], ['shani dev', 'Shani'], ['fushimi inari', 'Inari'], ['cupid', 'Eros'], ['iemanja', 'Yemoja'], ['isis', 'Isis'], ['janus', 'Janus'],
  ]) assert.equal(say(text).concept.hero?.name, name, text);
  assert.equal(say('nike shoes').concept.hero, undefined);
  const gods = world.concepts.filter((c) => c.hero?.divine);
  for (const c of gods) {
    assert.ok(c.hero!.place, c.name + ' has no place');
    assert.equal(say(c.name).concept.name, c.name);
    for (const a of c.aliases.split(',')) assert.equal(say(a).concept.name, c.name, a);
  }
  assert.equal(say('giant ganesha').concept.hero?.place, 'Siddhivinayak, Mumbai');
});

test('powers are understood by the names players use', () => {
  for (const [text, name] of [
    ['life drain', 'Life Drain'], ['lifesteal', 'Life Drain'], ['drain', 'Life Drain'], ['absolute cut', 'Absolute Cut'], ['dimension slash', 'Absolute Cut'], ['steal soul', 'Soul Steal'], ['hex', 'Curse'],
    ['erase', 'Disintegration'], ['death by a thousand cuts', 'Thousand Cuts'], ['rain of swords', 'Sword Rain'], ['paralysis', 'Binding Chains'], ['mind control', 'Hypnosis'], ['instant death', 'Death'], ['undo', 'Time Rewind'], ['negate', 'Nullification'],
  ]) assert.equal(say(text).concept.name, name, text);
  assert.equal(say('zoro absolute cut').concept.base, 'Absolute Cut');
});

test('life drain gives its caster health, never above the maximum', () => {
  const hit = play({ ...advance(play(start(0), say('life drain'))), hp: [40, 100] }, say('banana'));
  const { damage, heal } = hit.verdict!;
  assert.ok(heal > 0 && heal <= damage);
  assert.deepEqual(hit.hp, [40 + heal, 100 - damage]);
  assert.equal(play(advance(play(start(0), say('life drain'))), say('banana')).hp[0], 100);
  assert.equal(duel('fireball', 'banana').heal, 0);
});

test('absolute cut goes through walls and shields', () => {
  for (const d of world.concepts) assert.ok(judge(say('absolute cut'), { concept: d, twist: '' }).blocked <= 70, d.name);
  for (const d of ['shield', 'steel', 'great wall']) assert.ok(duel('absolute cut', d).blocked < 50, d);
});

test('nullification ends magic but not a falling rock', () => {
  assert.ok(duel('hypnosis', 'nullify').blocked >= duel('asteroid', 'nullify').blocked + 25);
});

test('every move a god or a power uses has a picture of its own', () => {
  const names = ['Divine Thunderbolt', 'Trident', 'Third Eye', 'Sudarshana Chakra', 'Weighing of the Heart', 'Gungnir', 'Monkey King Staff', 'Shadow Army', 'Life Drain', 'Absolute Cut', 'Soul Steal', 'Curse', 'Disintegration', 'Thousand Cuts', 'Sword Rain', 'Binding Chains', 'Blood Magic', 'Reality Warp', 'Time Rewind', 'Nullification', 'Holy Smite', 'Berserk Rage'];
  assert.equal(new Set(names.map((n) => skinOf(n) ?? assert.fail(n))).size, names.length);
  assert.ok(world.concepts.filter((c) => c.hero).every((c) => asGuard({ concept: c, twist: '' }).concept.base));
});

test('gods and their weapons hit harder than the same move from anybody else', () => {
  const gods = world.concepts.filter((c) => c.divine);
  assert.ok(gods.filter((c) => c.hero).length === 152);
  for (const c of gods) {
    const plain = { concept: { ...c, divine: false }, twist: '' }, god = { concept: c, twist: '' };
    assert.ok(c.cost >= 7, c.name);
    assert.ok(judge(god, null).damage > judge(plain, null).damage, c.name);
    for (const d of ['shield', 'tsunami', 'great wall', 'force field', 'mirror', 'goku']) assert.ok(judge(god, say(d)).damage > judge(plain, say(d)).damage, c.name + ' > ' + d);
  }
  for (const c of gods) for (const a of ['goku', 'absolute cut', 'zeus', 'laser']) assert.ok(judge(say(a), { concept: c, twist: '' }).blocked >= 45, a + ' > ' + c.name);
  assert.ok(say('giant zeus').concept.divine && say('shiva in the rain').concept.divine);
  assert.ok(!say('goku').concept.divine && !say('enel').concept.divine);
});
