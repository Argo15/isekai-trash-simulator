// node --test prototypes/world-tiles/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { make } from './build.mjs';
import './data.js';
import './engine.js';
const W = World;

function playOut(seed, box, style) {
  let a = seed; const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  const w = W.create(seed, box);
  for (let i = 0; i < 200 && !w.over; i++) assert.ok(W.apply(w, W.botMove(w, style, rnd)), `stuck on seed ${seed}`);
  return w;
}

test('data.js matches the trope lists and recipes', () =>
  assert.equal(readFileSync(new URL('data.js', import.meta.url), 'utf8'), make(), 'run node prototypes/world-tiles/build.mjs'));

test('a walk never goes down, never skips a chapter and never repeats a tile', () => {
  for (let s = 1; s <= 300; s++) for (const style of ['fate', 'keen']) {
    const w = playOut(s, s % 2 ? 'mixed' : 'loose', style);
    assert.ok(w.over && w.left >= 0);
    let last = 0;
    for (const id of w.trail) { const l = W.tropes.get(id).level; assert.ok(l === last || l === last + 1); last = l; }
    assert.equal(new Set(w.path.map(String)).size, w.path.length);
    assert.equal(w.over === 'told', last === 6);
  }
});

test('every real story can be rebuilt from its own tropes', () => {
  for (const k of W.storyKeys) {
    const w = W.create(1);
    [[4, 3], [5, 3], [6, 3], [6, 4], [5, 4], [4, 4]].forEach(([x, z], i) => {
      w.hand = [W.recipes[k].chapters[i].ids[0]]; assert.ok(W.lay(w, 0, x, z)); assert.ok(W.walk(w, x, z));
    });
    assert.ok(W.rebuilt(w).some((e) => e.key === k), k);
  }
});

test('random play does rebuild real stories from the mixed box', () => {
  let n = 0;
  for (let s = 1; s <= 4000; s++) n += W.rebuilt(playOut(s, 'mixed', 'fate')).length > 0;
  assert.ok(n > 0);
});

test('a real story needs all six chapters', () => {
  const w = W.create(1); w.over = 'told';
  w.trail = W.recipes.konosuba.chapters.slice(0, 5).map((c) => c.ids[0]);
  assert.equal(W.rebuilt(w).length, 0);
});

test('the same seed deals the same tiles', () => assert.deepEqual(W.create(42).hand, W.create(42).hand));
