import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bundle } from '../build.mjs';
import '../tropes.js';
import '../fate.js';

const F = globalThis.TruckFate;
const seeded = (a) => () => { // mulberry32
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test('tropes.js matches data/', () => {
  assert.equal(readFileSync(new URL('../tropes.js', import.meta.url), 'utf8'), bundle(), 'run: node prototypes/truck-kun/build.mjs');
});

test('every story can be completed from tropes the gates deal', () => {
  for (const key of F.keys) {
    assert.equal(F.canon[key].length, F.slots.length, key);
    F.canon[key].forEach((names, i) => {
      assert.ok(names.length, `${key} slot ${i}`);
      for (const n of names) assert.ok(F.pools[F.slots[i].id].some((t) => t.name === n), `${key}: "${n}" is not in ${F.slots[i].id}`);
    });
    const load = F.canon[key].map((names, i) => F.pools[F.slots[i].id].find((t) => t.name === names[0]));
    const best = F.matches(load)[0];
    assert.equal(best.count, F.slots.length);
    assert.equal(best.key, key, 'two stories share a full set');
  }
});

test('a gate has three different tropes and keeps the held one on offer', () => {
  const rng = seeded(1);
  const load = Array(6).fill(null);
  for (let n = 0; n < 2000; n++) {
    const slot = n % 6;
    const g = F.rollGate(load, slot, 0, n % 2 === 0, rng);
    assert.equal(new Set(g.lanes.map((l) => l.trope.name)).size, 3);
    assert.equal(g.lanes.filter((l) => l.keep).length, load[slot] ? 1 : 0);
    load[slot] = g.lanes[n % 3].trope;
  }
});

test('random pulls line up with real stories by themselves', () => {
  // No meter and no steering: straight random pulls, one per slot, as on a first sign.
  const rng = seeded(7);
  let n = 0, best = 0;
  while (best < 6 && n < 3e6) {
    n++;
    const load = F.slots.map((s) => F.pools[s.id][Math.floor(rng() * F.pools[s.id].length)]);
    if (load.some((t, i) => !F.keys.some((k) => F.canon[k][i].includes(t.name)))) continue;
    best = Math.max(best, F.matches(load)[0].count);
  }
  // Too rare to demand a full set here; three or more by pure chance shows the pulls do line up.
  assert.ok(best >= 3, `best of ${n}: ${best}`);
});
