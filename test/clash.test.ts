import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collides, flungBy, planOf, storyTime } from '../game/clash.ts';
import { createImaginer } from '../lib/imagine.ts';
import { loadWorld } from '../lib/library.ts';
import { asGuard } from '../lib/rules.ts';
import type { Verdict } from '../lib/types.ts';

const { imagine } = createImaginer(loadWorld());
const say = (text: string) => imagine(text)!;

const verdict = (blocked: number, damage: number) => ({ blocked, damage, back: 0, heal: 0, reaction: 'shatter', why: '' }) as unknown as Verdict;

test('slow motion never runs backwards and always reaches the end', () => {
  for (const bold of [true, false]) {
    const plan = planOf(verdict(0, 40), say('fireball').concept, null, bold);
    let last = -1;
    for (let real = 0; real < 10; real += 0.01) { const s = storyTime(real, plan.slow); assert.ok(s > last); last = s; }
    assert.ok(last > plan.end);
    assert.ok(plan.go < plan.touch && plan.touch <= plan.burst && plan.burst < plan.end);
  }
});

test('whoever is thrown lands and comes home, and whoever falls stays down', () => {
  const plan = planOf(verdict(0, 40), say('fireball').concept, null, true);
  assert.ok(flungBy(plan, 0.3, 1, 200, false).lift > 20);
  const home = flungBy(plan, plan.end - plan.burst, 1, 200, false);
  assert.ok(Math.abs(home.x) < 1 && Math.abs(home.lift) < 1 && home.down === 0);
  const down = flungBy(plan, plan.end - plan.burst, 1, 200, true);
  assert.ok(down.down === 1 && down.x === 200 && Math.abs(down.lift) < 1);
});

test('two attacks collide in the middle; walls, shields and tricks wait for the blow', () => {
  const meet = (a: string, d: string) => collides(say(a).concept, asGuard(say(d)).concept);
  for (const [a, d] of [['kamehameha', 'final flash'], ['fireball', 'tsunami'], ['rasengan', 'chidori'], ['sword', 'katana'], ['dragon', 'laser']]) assert.ok(meet(a, d), a + ' > ' + d);
  for (const [a, d] of [['kamehameha', 'great wall'], ['laser', 'mirror'], ['fireball', 'shield'], ['hypnosis', 'laser'], ['dragon', 'afterimage']]) assert.ok(!meet(a, d), a + ' > ' + d);
});
