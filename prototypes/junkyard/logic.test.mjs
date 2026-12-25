// node --test prototypes/junkyard/logic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildYard } from './build.mjs';
import { SLOTS, judge, truckload, trashTitle, pick } from './logic.js';

const yard = buildYard();
const byId = new Map(yard.tropes.map((t) => [t.id, t]));
const blind = (load) => Object.fromEntries(SLOTS.map((s) => [s.id, pick(load.filter((t) => t.slot === s.id))]));

test('every story can be rebuilt from its own parts, and is recognised as itself', () => {
  for (const story of yard.stories) {
    const rig = Object.fromEntries(SLOTS.map((s) => [s.id, byId.get(story.parts[s.id][0])]));
    const got = judge(yard, rig);
    assert.equal(got.count, 6);
    assert.equal(got.story.key, story.key);
  }
});

test('every truckload holds at least three whole stories and no trope twice', () => {
  for (let i = 0; i < 500; i++) {
    const load = truckload(yard);
    assert.equal(new Set(load.map((t) => t.id)).size, load.length);
    const whole = yard.stories.filter((st) => SLOTS.every((s) => load.some((t) => t.slot === s.id && judge({ stories: [st] }, { [s.id]: t }).count)));
    assert.ok(whole.length >= 3);
  }
});

test('blind random pulls do sometimes rebuild a real story', () => {
  const RUNS = 200000;
  let hits = 0;
  const seen = new Set();
  for (let i = 0; i < RUNS / 100; i++) {
    const load = truckload(yard);
    for (let j = 0; j < 100; j++) {
      const got = judge(yard, blind(load));
      if (got.count === 6) { hits++; seen.add(got.story.key); }
    }
  }
  console.log(`blind pulls: ${hits} real stories in ${RUNS} (about 1 in ${Math.round(RUNS / hits)}), ${seen.size} different ones`);
  assert.ok(hits > 0);
});

test('titles come out for any rig', () => {
  for (let i = 0; i < 200; i++) assert.ok(trashTitle(blind(truckload(yard))).length > 10);
});
