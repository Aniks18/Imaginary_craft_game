import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadLibrary } from '../lib/library.ts';
import { acting, advance, play, start } from '../lib/match.ts';
import { botPick, RULES } from '../lib/rules.ts';

const library = loadLibrary();
const spell = (name: string) => ({ concept: library.find((c) => c.name === name)!, twist: '' });

test('one full round: power is spent, health drops, roles switch, power returns', () => {
  let m = start(0);
  assert.equal(acting(m), 0);
  m = play(m, spell('Black hole'));
  assert.deepEqual([m.phase, m.power], ['cast', [3, 10]]);
  assert.equal(acting(m), null);
  m = advance(m);
  assert.equal(acting(m), 1);
  m = play(m, spell('Vacuum'));
  assert.equal(m.phase, 'clash');
  assert.deepEqual(m.hp, [100, 100 - m.verdict!.damage]);
  assert.deepEqual(m.before, [100, 100]);
  m = advance(m);
  assert.deepEqual([m.phase, m.attacker, m.round, m.power], ['attack', 1, 2, [6, 9]]);
});

test('running out of time loses the attack or leaves the defender open', () => {
  let m = advance(play(start(1), null));
  assert.deepEqual([m.phase, m.attacker], ['attack', 0]);
  m = play(advance(play(m, spell('Fire'))), null);
  assert.equal(m.hp[1], 100 - 3 * RULES.damagePerPower);
});

test('a spell that costs too much is refused', () => {
  const m = { ...start(0), power: [2, 10] as [number, number] };
  assert.equal(play(m, spell('Dragon')), m);
});

test('computer matches always end, in a sensible number of rounds', () => {
  const rounds: number[] = [];
  for (let i = 0; i < 200; i++) {
    let m = start(i % 2 ? 1 : 0);
    while (m.phase !== 'over') {
      const side = acting(m);
      m = side === null ? advance(m) : play(m, botPick(library, m.power[side], m.phase === 'defend' ? m.attack!.concept : null));
      assert.ok(m.round < 60, 'match does not end');
    }
    assert.equal(m.hp[m.winner!] > 0, true);
    rounds.push(m.round);
  }
  rounds.sort((a, b) => a - b);
  console.log(`rounds per match: shortest ${rounds[0]}, typical ${rounds[100]}, longest ${rounds[199]}`);
  assert.ok(rounds[100] >= 5 && rounds[100] <= 16, `typical match is ${rounds[100]} rounds`);
});
