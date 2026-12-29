import assert from 'node:assert/strict';
import { test } from 'node:test';
import { knock, rumble } from '../game/buzz.ts';

test('a harder blow vibrates longer, and never without end', () => {
  const length = (d: number) => knock(d).reduce((a, b) => a + b, 0);
  for (let d = 1; d <= 100; d++) assert.ok(length(d) >= length(d - 1), `damage ${d}`);
  assert.ok(length(0) > 20 && length(100) <= 600);
});

test('the rumble only has whole, positive times', () => {
  for (let blocked = 0; blocked <= 100; blocked++) assert.ok(rumble(blocked).every((ms) => Number.isInteger(ms) && ms > 0));
  assert.ok(rumble(0)[0] > rumble(100)[0]);
});
