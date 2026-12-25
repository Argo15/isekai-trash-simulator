import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from './build.mjs';
import { makeEngine } from './js/engine.js';
import { suitOf } from './js/suits.js';
import { playOut } from './simulate.mjs';

const { cards, stories } = build();
const g = makeEngine(cards, stories);

test('every trope has a woodcut and a suit', () => {
  for (const c of cards) assert.ok(suitOf[c.art], `${c.id} has no suit for ${c.art}`);
});

test('every real story can be drawn and is recognised', () => {
  // Watch what the random deal turns up in each place, and tick off the story cards.
  const seen = Array.from({ length: 7 }, () => new Set());
  for (let i = 0; i < 12000; i++) g.dealSeven(i * 104729).forEach((id, p) => seen[p].add(id));
  for (const st of stories) {
    st.cards.forEach((ok, p) => ok.forEach((id) => assert.ok(seen[p].has(id), `${st.key}: ${id} never came up in place ${p + 1}`)));
    const best = g.matches(st.cards.map((ok) => ok[0]))[0];
    assert.equal(best.n, 7); assert.equal(best.key, st.key);
  }
});

test('a full reading can lay out every story by choosing its cards', () => {
  for (const st of stories) {
    const s = g.newRun(st.key.length * 99);
    for (let guard = 0; s.phase !== 'reveal' && guard < 500; guard++) {
      if (s.phase === 'draft') { const id = st.cards[s.spread.length][0]; s.offer[0] = id; g.chooseFate(s, id); }
      else if (s.phase === 'spoils') g.takeSpoils(s);
      else { s.trial.hp = 1; const c = s.trial.hand.find((h) => g.effect(s, h).hit && g.cost(h) <= s.trial.will); s.hp = s.max; if (c) g.play(s, c.uid); else g.endTurn(s); }
    }
    assert.equal(g.matches(s.spread)[0].key, st.key);
    assert.equal(s.dead, false);
  }
});

test('bot readings always finish and never break the state', () => {
  for (let i = 0; i < 150; i++) {
    const s = playOut(i * 31 + 5, i % 2 === 0);
    assert.equal(s.phase, 'reveal');
    assert.ok(s.dead || s.spread.length === 7);
    assert.equal(new Set(s.spread).size, s.spread.length);
    assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  }
});

test('return by death works once', () => {
  const s = g.newRun(11);
  g.chooseFate(s, s.offer[0]); g.chooseFate(s, s.offer[0]);
  const die = () => { for (let i = 0; i < 60 && s.phase === 'trial'; i++) g.endTurn(s); };
  die(); assert.equal(s.phase, 'fallen');
  assert.ok(g.returnByDeath(s)); assert.equal(s.hp, s.max); assert.equal(s.trial.turn, 1);
  die(); assert.equal(s.phase, 'reveal'); assert.ok(s.dead);
});
