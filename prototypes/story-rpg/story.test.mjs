// node --test prototypes/story-rpg/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
for (const f of ['js/util', 'data', 'js/content-rules', 'js/content-arcs', 'js/content-pools', 'js/battle-core', 'js/story'])
  require(`./${f}.js`);
const G = globalThis.G,
  D = G.D,
  T = G.T;
const has = (id, where) => assert.ok(T[id], `${where}: no trope called ${id}`);
const everyNode = function* () {
  for (const s of [1, 2, 3])
    for (const id in G.ARCS['season' + s])
      for (const e of G.arcEpisodes(s, id)) for (const n of e.nodes) yield [`season ${s} ${id} ep ${e.n}`, n];
  for (const [k, set] of [
    ['event', G.events()],
    ['town', G.townForks()],
  ])
    for (const id in set) for (const n of set[id]) yield [`${k} ${id}`, n];
};

test('every arc has four episodes with a title and a preview', () => {
  for (const s of [1, 2, 3])
    for (const id in G.ARCS['season' + s]) {
      const e = G.arcEpisodes(s, id);
      assert.equal(e.length, 4, id);
      for (const x of e) assert.ok(x.title && x.preview && x.nodes.length > 8, id + x.n);
      has(G.ARCS['season' + s][id].trope, id);
    }
});
test('every trope, effect, foe and boss in the scripts exists', () => {
  const s = G.newStory(1);
  s.hero = G.makeHero('Test', 'accountant', {});
  G.join(s, 'elf');
  G.join(s, 'cat');
  const save = { book: {}, count: 0 };
  for (const [where, n] of everyNode()) {
    if (n.op === 'trope') has(n.id, where);
    if (n.op === 'fork') {
      assert.ok(n.options.length >= 3, `${where}: ${n.prompt} has ${n.options.length} choices`);
      for (const o of n.options) {
        has(o.trope, where);
        assert.ok(o.out, `${where}: ${o.label} has no outcome`);
        const r = G.apply(s, o.fx, save);
        if (r.fight) assert.ok(D.FOE[r.fight], where + r.fight);
        G.hint(o.fx);
      }
    }
    if (n.op === 'cmd') {
      if (n.name === 'fight') assert.ok(D.BOSS[n.args[0]], `${where}: boss ${n.args[0]}`);
      if (n.name === 'explore') {
        const b = G.fill(s, n.args[0]);
        assert.ok(D.FOES[b], `${where}: biome ${b}`);
      }
    }
    if (n.text) assert.ok(!/\{\w+\}/.test(G.fill(s, n.text)), `${where}: unfilled ${n.text}`);
  }
});
test('pools point at real tropes', () => {
  for (const a of G.POOL.arrive) {
    has(a.t, 'arrive');
    G.parse(a.lines);
  }
  for (const d of G.POOL.desk) has(d.t, 'desk');
  for (const l of G.POOL.locals) has(l[0], 'locals');
  for (const e of G.POOL.ending) has(e[1], 'ending');
  for (const id in D.LIFE) has(id, 'life');
  for (const id in D.POWER) has(id, 'power');
  for (const k in D.GEAR) for (const id of D.GEAR[k]) has(id, 'gear');
  for (const c of Object.values(D.CREW)) {
    has(c.trope, 'crew');
    assert.equal(c.skills.length, 4);
    for (const k of c.skills) assert.ok(D.SKILL[k], k);
    for (const kind of ['join', 'shock', 'win', 'tired', 'tease', 'worry', 'hungry']) assert.ok(c.v[kind]?.length, c.trope + kind);
  }
});
test('a title is made for every past life and opening', () => {
  for (const life in D.LIFE)
    for (const arc in G.ARCS.season1) {
      const s = G.newStory(G.hash(life + arc));
      s.hero = G.makeHero('Test', life, {});
      s.arcs = [arc];
      const t = G.titleFor(s);
      assert.ok(t.length > 20 && !/[{}]/.test(t), t);
    }
});
test('collecting a trope twice in one story counts once', () => {
  const save = { book: {}, count: 0 },
    s = G.newStory(3);
  s.hero = G.makeHero('A', 'accountant', {});
  assert.ok(G.discover(save, s, 'truck-kun').fresh);
  assert.equal(G.discover(save, s, 'truck-kun'), null);
  assert.equal(Object.keys(save.book).length, 1);
});
test('the renewal chance rises with the audience and is certain at 80', () => {
  let last = 0;
  for (let r = 0; r <= 100; r += 5) {
    const c = G.chance({ rating: r });
    assert.ok(c >= last);
    last = c;
  }
  assert.equal(G.chance({ rating: 80 }), 1);
});
test('battles always finish', async () => {
  const R = G.rng(9);
  for (let k = 0; k < 60; k++) {
    const party = [
      G.makeHero('A', R.pick(Object.keys(D.LIFE)), {}),
      ...R.shuffle(Object.keys(D.CREW))
        .slice(0, 3)
        .map((id) => G.member(id, k, 6)),
    ];
    party[0].lv = 6;
    const b = new G.Battle({
      party,
      foes: [{ boss: R.pick(Object.keys(D.BOSS)) }],
      lv: 5,
      items: { potion: 2 },
      gold: 100,
      auto: () => true,
      rng: R,
    });
    const r = await b.run();
    assert.ok(['win', 'lose'].includes(r.result));
    assert.ok(b.round < 80, 'took ' + b.round);
  }
});
test('viewers never ask for something the episode cannot give, and are pleased once', () => {
  const save = { book: {}, count: 0 };
  for (const s0 of [1, 2, 3])
    for (const id in G.ARCS['season' + s0])
      for (const e of G.arcEpisodes(s0, id)) {
        const s = G.newStory(G.hash(id) + e.n, save);
        G.makeWish(s, e.nodes, save, G.rng(G.hash(id) + e.n));
        const need = G.POOL.wish.find((w) => w[0] === s.wish.id)[4];
        if (need)
          assert.ok(
            e.nodes.some((n) => n.name === need),
            `${id} ${e.n}: ${s.wish.id}`,
          );
        const was = s.rating;
        let paid = 0;
        for (let i = 0; i < 9; i++) paid += G.wish(s, s.wish.id) ? 1 : 0;
        assert.equal(paid, 1);
        assert.ok(s.rating > was);
      }
});
