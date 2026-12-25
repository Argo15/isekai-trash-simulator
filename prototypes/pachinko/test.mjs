// Run: node --test prototypes/pachinko/test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './rules.js';
import './physics.js';
import { buildData, render } from './build.mjs';

const data = buildData(); // also checks every recipe against the shared trope lists
const game = Rules.create(data);

test('data.js is up to date (if not, run build.mjs)', () =>
  assert.equal(readFileSync(new URL('data.js', import.meta.url), 'utf8'), render(data)));

test('every trope in the book can turn up on the machine', () =>
  assert.equal(game.pools.reduce((n, p) => n + p.length, 0), data.tropes.length));

test('five matching pulls recreate every story, and only a full match does', () => {
  for (const s of data.stories) {
    const pulls = s.slots.map((alt) => alt[0]);
    const c = game.closest(pulls);
    assert.equal(c.score, 5); assert.ok(c.stories.includes(s), s.key);
    assert.ok(game.reach(pulls.slice(0, 4)).includes(s), s.key);
  }
});

test('a deal is five tropes of the right pull, rigged or honest', () => {
  for (const honest of [true, false]) for (let i = 0; i < 2000; i++) {
    const pulls = [];
    for (let stage = 0; stage < 5; stage++) {
      const cups = game.deal(pulls, honest);
      assert.equal(cups.length, 5);
      assert.ok(cups.every((id) => game.byId.get(id).stage === stage));
      pulls.push(game.pick(cups));
    }
  }
});

test('reach always offers at least two ways to continue', () => {
  for (const s of data.stories) for (const n of [3, 4]) {
    const pulls = s.slots.slice(0, n).map((alt) => alt[0]), fits = game.reach(pulls);
    const good = game.deal(pulls, false).filter((id) => fits.some((f) => f.slots[n].includes(id)));
    assert.ok(good.length >= 2, `${s.key} after ${n}`);
  }
});

test('every soul lands somewhere, at any power', () => {
  let launched = 0, landed = 0;
  const board = Board.create({ onCup: () => landed++, onBonus: () => landed++, onLost: () => landed++ });
  for (let i = 0; i < 300; i++) {
    board.launch((i % 11) / 10); launched++;
    for (let k = 0; k < 60; k++) board.step(1 / 120);
    for (const b of board.balls) assert.ok(Number.isFinite(b.x + b.y) && b.x > 0 && b.x < Board.W, 'soul left the board');
  }
  for (let k = 0; k < 30 * 120; k++) board.step(1 / 120);
  assert.equal(landed, launched);
});
