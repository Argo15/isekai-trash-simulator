// node --test prototypes/trope-alchemy/
import test from 'node:test';
import assert from 'node:assert/strict';
import { build, parseRecipes } from './build.mjs';
import * as G from './site/logic.js';
import { LOOK, MOTIFS, heroLook, lookOf } from './site/motifs.js';

const ix = G.index(build());
const perfect = (t) => Object.fromEntries(G.KINDS.map((k) => [k, t.needs[k][0]]));
const count = (s) => s.shelf.length + Object.values(s.pot).filter((x) => x && !x.pressed).length + s.mortar.filter((x) => x && !x.pressed).length;

test('every trope is an ingredient with a picture', () => {
  for (const t of ix.tropes) {
    assert.ok(G.KINDS.includes(t.kind), t.name);
    assert.ok(LOOK[t.sub] && MOTIFS[lookOf(t)] && MOTIFS[heroLook(t)], t.name);
  }
});

test('every real story can be brewed, and is recognised as itself', () => {
  for (const t of ix.tales) {
    const s = G.newGame(ix, G.seeded(1));
    s.pot = Object.fromEntries(Object.entries(perfect(t)).map(([k, id]) => [k, { uid: 0, id }]));
    const r = G.brew(ix, s, G.seeded(1));
    assert.ok(r.whole && r.firstTime, t.title);
    assert.equal(r.world.tale, t.key);
  }
});

test('a wild brew can produce any real story, by luck alone', () => {
  for (const t of ix.tales) {
    const mix = perfect(t);
    const rolls = G.KINDS.map((k) => (ix.byKind[k].findIndex((x) => x.id === mix[k]) + 0.5) / ix.byKind[k].length);
    const s = G.newGame(ix, G.seeded(1));
    assert.equal(G.brew(ix, s, () => rolls.shift()).world.tale, t.key);
    assert.ok(s.found[t.key]);
  }
  assert.ok(G.wildOdds(ix) > 0);
});

test('the stated odds match a simulation', () => {
  const rnd = G.seeded(9), n = 40000;
  let two = 0;
  for (let i = 0; i < n; i++) {
    const mix = Object.fromEntries(G.KINDS.map((k) => [k, ix.byKind[k][Math.floor(rnd() * ix.byKind[k].length)].id]));
    if (ix.tales.some((t) => G.matches(t, mix).length >= 3)) two++;
  }
  assert.ok(Math.abs(two / n / G.wildOdds(ix, 3) - 1) < 0.25, `${two / n} against ${G.wildOdds(ix, 3)}`);
});

test('moving ingredients around never loses or copies one', () => {
  const s = G.newGame(ix, G.seeded(3)), n = count(s);
  s.pressed.konosuba = { hero: ix.tale.get('konosuba').needs.hero[0] };
  for (const x of [...s.shelf]) G.toPot(ix, s, x.uid);
  assert.equal(count(s), n);
  G.hangPressed(s, 'konosuba');
  assert.equal(count(s), n);
  G.toMortar(s, s.shelf[0].uid); G.toMortar(s, s.shelf[0].uid); G.toMortar(s, s.shelf[0].uid);
  G.pressedToMortar(s, 'konosuba'); G.fromMortar(s, 1); G.fromMortar(s, 0); G.emptyThePot(s);
  assert.equal(count(s), n);
  assert.equal(s.shelf.length, n);
});

test('grinding keeps the first kind and can pass on the story', () => {
  let tuned = 0;
  for (let i = 0; i < 300; i++) {
    const rnd = G.seeded(i), s = G.newGame(ix, rnd);
    s.pressed.rezero = { gift: 'return-by-death' };
    const first = s.shelf.find((x) => ix.byId.get(x.id).kind === 'land');
    G.toMortar(s, first.uid); G.pressedToMortar(s, 'rezero');
    const r = G.grind(ix, s, rnd);
    assert.equal(ix.byId.get(r.item.id).kind, 'land');
    if (r.tune) tuned++;
  }
  assert.ok(tuned > 110 && tuned < 200, `${tuned}`);
});

test('gathering stops at a full shelf and at nightfall', () => {
  const s = G.newGame(ix, G.seeded(4));
  for (let i = 0; i < G.TRIPS; i++) assert.equal(G.gather(ix, s, 'gift', G.seeded(i)).length, G.HAUL);
  assert.equal(G.gather(ix, s, 'gift'), null);
  s.trips = 3;
  while (G.gather(ix, s, 'land')) s.trips = 3;
  assert.ok(s.shelf.length <= G.SHELF);
});

test('a save survives a round trip, and damaged parts are dropped', () => {
  const s = G.newGame(ix, G.seeded(5));
  G.brew(ix, s, G.seeded(5));
  assert.deepEqual(G.restore(ix, JSON.parse(JSON.stringify(s))), s);
  const bad = structuredClone(s);
  bad.shelf.push({ uid: 99, id: 'gone' }); bad.pressed.nope = { hero: 'x' }; bad.worlds.push({ mix: {} });
  assert.deepEqual(G.restore(ix, bad), s);
  assert.equal(G.restore(ix, { v: 0 }), null);
});

test('recipe mistakes are reported with the line', () => {
  const works = { a: { title: 'A' } }, tropes = [{ id: 'x', name: 'X', kind: 'hero', seenIn: [] }];
  assert.throws(() => parseRecipes('= a | n | r | b\ngift: X', works, tropes), /recipes\.txt:2 "X" is a hero/);
  assert.throws(() => parseRecipes('= a | n | r | b\nhero: Y', works, tropes), /recipes\.txt:2 No trope called "Y"/);
  assert.throws(() => parseRecipes('= z | n | r | b', works, tropes), /recipes\.txt:1 Unknown work/);
});
