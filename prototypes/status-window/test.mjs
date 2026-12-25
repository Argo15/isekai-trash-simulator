import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './build.mjs';
import { STORIES } from './js/stories.js';
import { Life, prepare, SLOTS, DROPS, MONSTERS } from './js/engine.js';
import { formOf, sceneOf, FORMS } from './js/events.js';

const { tropes, works } = load();
const world = prepare(tropes, STORIES); // throws if a story asks for a trope that its chapter cannot roll

function play(seed, fate, choose) {
  const life = new Life(world, { seed, fate });
  const log = [];
  for (let i = 0; i < 2000; i++) {
    const s = life.step();
    if (s.type === 'end') return { life, log, end: s };
    if (s.type === 'roll') { choose?.(life); life.accept(); } else log.push(s.text);
  }
  throw new Error(`life ${seed} never ends`);
}

test('every story has ten chapters and a real title', () => {
  for (const s of STORIES) { assert.equal(s.chapters.length, 10, s.key); assert.ok(works[s.key], s.key); }
});

test('every trope in the book can turn up in a life', () => {
  const subs = [...SLOTS, ...Object.values(DROPS)].flatMap((s) => s.subs).concat(MONSTERS);
  assert.deepEqual(tropes.filter((t) => !subs.some((s) => t.sub.startsWith(s))).map((t) => t.name), []);
});

test('with free will, every story can still be rolled in full', () => {
  for (const story of world.stories) {
    const life = new Life(world, { seed: 7, fate: 'free' });
    for (let i = 0; i < 10; i++) {
      const [trope, p] = life.odds().find(([t]) => story.keys[i].includes(t)) ?? [];
      assert.ok(p > 0, `${story.key} chapter ${i + 1}`);
      life.pending = { index: i, slot: SLOTS[i], trope, p }; life.accept();
    }
    assert.equal(life.over.verdict, 'canon'); assert.equal(life.over.story.key, story.key);
  }
});

test('odds always add up to one', () => {
  for (let seed = 0; seed < 20; seed++) play(seed, ['free', 'drift', 'destiny'][seed % 3], (life) => {
    const sum = life.odds().reduce((n, [, p]) => n + p, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, `${sum}`);
  });
});

test('the same seed lives the same life', () => assert.deepEqual(play(42, 'drift').log, play(42, 'drift').log));

test('no log line has an unfilled blank', () => {
  for (let seed = 0; seed < 400; seed++) for (const l of play(seed, 'drift').log) assert.doesNotMatch(l, /\{|\}|undefined|NaN|\?\?\?/, l);
});

test('bodies and places all map to something that can be drawn', () => {
  for (const t of world.pools[2]) assert.ok(FORMS[formOf(t)], t.name);
  for (const t of world.pools[4]) assert.ok(sceneOf(t), t.name);
});

test('random lives do end up as real stories', () => {
  let found = 0;
  for (let seed = 0; seed < 300; seed++) if (play(seed, 'destiny').end.verdict === 'canon') found++;
  assert.ok(found > 10, `${found} of 300`);
});
export { play, world };
