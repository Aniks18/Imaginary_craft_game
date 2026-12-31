import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSecret, newSecret, order, packet, publish, reader } from '../lib/relay.ts';

test('packets survive being cut up or glued together', () => {
  const sent = [packet(0x20, [0, 0]), publish('a/b', new Uint8Array(300).fill(7)), packet(0xd0, []), publish('c', Uint8Array.of(1, 2))];
  const stream = new Uint8Array(sent.flatMap((p) => [...p]));
  for (const step of [1, 2, 7, 150, stream.length]) {
    const got: [number, number][] = [], read = reader((head, body) => got.push([head, body.length]));
    for (let i = 0; i < stream.length; i += step) read(stream.subarray(i, i + step));
    assert.deepEqual(got, [[0x20, 2], [0x30, 305], [0xd0, 0], [0x30, 5]], `in steps of ${step}`);
  }
});

test('everything arrives once and in order over a bad connection', () => {
  let seed = 5;
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  type Take = ReturnType<typeof order>['take'];
  const air: (() => void)[] = [], got: unknown[][] = [[], []];
  /* a third is lost, a third comes twice, and all of it in any order */
  const via = (to: () => { take: Take }) => (p: Parameters<Take>[0]) => {
    const r = luck();
    for (let i = r < 0.33 ? 0 : r < 0.66 ? 1 : 2; i > 0; i--) air.splice(Math.floor(luck() * (air.length + 1)), 0, () => to().take(JSON.parse(JSON.stringify(p))));
  };
  const keep = (i: number) => (d: unknown) => { if ((d as { t?: string }).t !== 'ping') got[i].push(d); };
  const a: ReturnType<typeof order> = order(via(() => b), keep(0)), b: ReturnType<typeof order> = order(via(() => a), keep(1));
  for (let i = 0; i < 30; i++) {
    a.send({ i });
    b.send({ i: i + 100 });
    for (let n = 0; n < 3; n++) air.shift()?.();
  }
  for (let i = 0; i < 40; i++) { a.beat(); b.beat(); for (const go of air.splice(0)) go(); }
  assert.deepEqual(got[1], Array.from({ length: 30 }, (_, i) => ({ i })));
  assert.deepEqual(got[0], Array.from({ length: 30 }, (_, i) => ({ i: i + 100 })));
});

test('a secret is only taken when it looks like one', () => {
  assert.ok(isSecret(newSecret()));
  assert.notEqual(newSecret(), newSecret());
  for (const bad of [undefined, null, 7, '', 'x'.repeat(64), 'a'.repeat(63), '#/' + 'a'.repeat(62)]) assert.ok(!isSecret(bad));
});
