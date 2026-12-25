import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGame } from '../build.mjs';
import { AUTHORS, LINES, PRINTS, SLOT_OF, makeRules } from '../js/game.js';
import { TITLE_SUBS, makeTitle, titleParts } from '../js/titles.js';
import { cover } from '../js/art.js';

const data = buildGame();
const rules = makeRules(data);

test('every trope can be pulled, and every line has a pool', () => {
  assert.equal(rules.pool.flat().length, data.tropes.length);
  assert.equal(rules.pool.length, LINES.length);
  assert.ok(data.tropes.every((t) => t.common > 0));
});

test('a blind pitch can be any of the real series', () => {
  for (const r of data.recipes) {
    // Feed the author the exact dice rolls that land on this series, one per line.
    const lines = r.slots.map((ids) => ids[0]);
    const rolls = lines.map((id, s) => {
      const total = rules.pool[s].reduce((n, t) => n + t.common, 0);
      let before = 0;
      for (const t of rules.pool[s]) { if (t.id === id) break; before += t.common; }
      return (before + 0.5) / total;
    });
    const fixed = makeRules(data, () => rolls.shift());
    const pitch = fixed.pitch(AUTHORS.find((a) => a.style.blind));
    assert.deepEqual(pitch.lines, lines, r.key);
    assert.equal(fixed.closest(pitch.lines).count, 5, r.key);
    assert.ok(rules.odds(r.key) > 0);
  }
});

test('every subcategory has a title phrase and a cover', () => {
  assert.deepEqual(Object.keys(data.subs).filter((s) => !TITLE_SUBS.has(s)), []);
  for (const author of AUTHORS) {
    for (let i = 0; i < 300; i++) {
      const { lines } = rules.pitch(author);
      const title = makeTitle(titleParts(lines, rules.byId), [i, -i, i]);
      const svg = cover(lines.map((id) => rules.byId.get(id)), title);
      assert.ok(title.length > 20 && !/undefined|NaN/.test(title + svg), title);
    }
  }
});

test('publishing a real series is remembered once, and the money adds up', () => {
  const state = rules.newGame();
  assert.ok(rules.sign(state, 0));
  state.ms.lines = rules.recipes.get('konosuba').slots.map((ids) => ids[0]);
  const before = state.cash;
  assert.ok(rules.publish(state, 'A title that is long enough to be a light novel title, honestly!', PRINTS[1]));
  const r = state.result;
  assert.equal(r.found, true);
  assert.ok(state.memories.konosuba);
  assert.equal(state.cash, before + r.income + r.backlist - r.printCost - r.rent);
  rules.next(state);
  assert.equal(state.stage, 'desk');
  assert.ok(rules.newGame(state.memories).memories.konosuba);
});

test('clips and rewrites only take lines that fit', () => {
  const state = rules.newGame();
  assert.ok(rules.clip(state, 0, 2));
  assert.equal(rules.clip(state, 1, 2), false, 'one clip a month');
  assert.ok(rules.sign(state, 1));
  const [mine] = state.drawer;
  assert.ok(rules.take(state, mine));
  assert.equal(state.ms.lines[2], mine);
  assert.ok(rules.rewrite(state, 4));
  assert.ok(state.ms.offers.every((id) => SLOT_OF[rules.byId.get(id).category] === 4));
  assert.equal(new Set(state.ms.offers).size, 3);
  assert.equal(rules.take(state, 'not-offered-anywhere'), false);
});
