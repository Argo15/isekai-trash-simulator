// The rules, with no drawing in them. Loaded by the page as a plain script and by the tests in Node.
{
  const SIZE = 7, HAND = 3, TILES = 20, TOP = 6;
  const CHAPTERS = ['Earth', 'Crossing', 'Hero', 'Gift', 'Company', 'Trouble', 'Ending'];
  const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const AROUND = [...STEPS, [1, 1], [1, -1], [-1, 1], [-1, -1]];

  const tropes = new Map(WORLD_DATA.tropes.map((t) => [t.id, { ...t, stories: [] }]));
  const byLevel = CHAPTERS.map((_, l) => WORLD_DATA.tropes.filter((t) => t.level === l).map((t) => t.id));
  const recipes = WORLD_DATA.recipes;
  const storyKeys = Object.keys(recipes);
  for (const k of storyKeys) for (const c of recipes[k].chapters) for (const id of c.ids) tropes.get(id).stories.push(k);

  const key = (x, z) => x + ',' + z;
  const inside = (x, z) => x >= 0 && z >= 0 && x < SIZE && z < SIZE;

  // Mulberry32. The state lives in the world, so undo cannot be used to fish for new tiles.
  function roll(w) {
    w.rng = (w.rng + 0x6d2b79f5) | 0;
    let t = Math.imul(w.rng ^ (w.rng >>> 15), 1 | w.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pick = (w, list) => list[Math.floor(roll(w) * list.length)];

  // box "mixed": scraps of three real stories are hidden among the whole catalogue.
  // box "loose": every tile is drawn evenly from the whole catalogue.
  function create(seed, box = 'mixed') {
    const w = { seed, box, rng: seed | 0, tiles: {}, hero: [3, 3], level: 0, trail: [], path: [[3, 3]], hand: [], left: TILES, used: {}, hidden: [], over: null };
    while (w.hidden.length < 3) {
      const k = pick(w, storyKeys);
      if (!w.hidden.includes(k)) w.hidden.push(k);
    }
    w.tiles[key(3, 3)] = { id: null, level: 0, walked: true };
    refill(w);
    return w;
  }

  function draw(w) {
    // Mostly the next chapter, sometimes one to save for later, never one already behind the hero.
    const weights = CHAPTERS.map((_, l) => (l === 0 ? 0 : [1, 3, 1.6, 0.6, 0.2, 0.2, 0.2][l - w.level] || 0));
    const usable = w.hand.some((id) => tropes.get(id).level <= w.level + 1 && tropes.get(id).level >= w.level);
    let level = Math.min(TOP, w.level + 1);
    if (usable || w.hand.length < HAND - 1) {
      let r = roll(w) * weights.reduce((a, b) => a + b);
      level = weights.findIndex((v) => (r -= v) < 0);
    }
    const fresh = (ids) => ids.filter((id) => !w.used[id]);
    let pool = fresh(byLevel[level]);
    if (w.box === 'mixed' && roll(w) < 0.6) {
      const scraps = fresh(recipes[pick(w, w.hidden)].chapters[level - 1].ids);
      if (scraps.length) pool = scraps;
    }
    const id = pick(w, pool);
    w.used[id] = 1;
    return id;
  }
  function refill(w) { while (w.hand.length < HAND) w.hand.push(draw(w)); }

  const canStand = (w, t) => t && !t.walked && (t.level === w.level || t.level === w.level + 1);
  const walkable = (w) => (w.over ? [] : STEPS.map(([a, b]) => [w.hero[0] + a, w.hero[1] + b]).filter(([x, z]) => canStand(w, w.tiles[key(x, z)])));
  // Tiles go on the eight squares around the hero. A tile the hero can't step onto may be pasted over.
  const layable = (w) => (w.over || w.left <= 0 ? [] : AROUND.map(([a, b]) => [w.hero[0] + a, w.hero[1] + b])
    .filter(([x, z]) => {
      if (!inside(x, z)) return false;
      const t = w.tiles[key(x, z)];
      const beside = x === w.hero[0] || z === w.hero[1];
      return !t || (!t.walked && !(beside && canStand(w, t)));
    }));
  const has = (cells, x, z) => cells.some(([a, b]) => a === x && b === z);

  function lay(w, i, x, z) {
    if (!w.hand[i] || !has(layable(w), x, z)) return false;
    const id = w.hand.splice(i, 1)[0];
    w.tiles[key(x, z)] = { id, level: tropes.get(id).level, walked: false };
    w.left--;
    if (w.left > 0) { const kept = w.hand; refill(w); kept.splice(i, 0, kept.pop()); } else w.hand = [];
    settle(w);
    return true;
  }

  function redraw(w) {
    if (w.over || w.left < 2) return false;
    w.left--; w.hand = []; refill(w);
    return true;
  }

  function walk(w, x, z) {
    if (!has(walkable(w), x, z)) return false;
    const t = w.tiles[key(x, z)];
    t.walked = true;
    w.hero = [x, z]; w.level = t.level; w.trail.push(t.id); w.path.push([x, z]);
    settle(w);
    return true;
  }

  function settle(w) {
    if (w.level === TOP) w.over = 'told';
    else if (!walkable(w).length) {
      const boxedIn = !STEPS.some(([a, b]) => { const x = w.hero[0] + a, z = w.hero[1] + b; return inside(x, z) && !w.tiles[key(x, z)]?.walked; });
      if (w.left <= 0 || boxedIn) w.over = 'paused';
    }
  }

  // For each real story, which of its six chapters the walk has told so far.
  function echoes(w) {
    return storyKeys.map((k) => {
      const told = recipes[k].chapters.map((c) => w.trail.find((id) => c.ids.includes(id)) || null);
      return { key: k, title: recipes[k].title, told, count: told.filter(Boolean).length };
    }).filter((e) => e.count).sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
  }
  const rebuilt = (w) => (w.over === 'told' ? echoes(w).filter((e) => e.count === 6) : []);

  // Two simple players. "fate" does anything legal. "keen" chases whichever story is going best.
  function botMove(w, style, rnd = Math.random) {
    const any = (l) => l[Math.floor(rnd() * l.length)];
    const walks = walkable(w), spots = layable(w);
    if (style === 'fate') {
      if (walks.length && (rnd() < 0.6 || !spots.length)) return { do: 'walk', at: any(walks) };
      const good = w.hand.map((id, i) => i).filter((i) => { const l = tropes.get(w.hand[i]).level; return l === w.level || l === w.level + 1; });
      const beside = spots.filter(([x, z]) => x === w.hero[0] || z === w.hero[1]);
      return { do: 'lay', card: good.length ? any(good) : 0, at: any(beside.length && good.length ? beside : spots) };
    }
    const now = Object.fromEntries(echoes(w).map((e) => [e.key, e]));
    const worth = (id) => {
      const t = tropes.get(id);
      return Math.max(0, ...t.stories.map((k) => { const e = now[k]; return e?.told[t.level - 1] ? 0.1 : 1 + (e ? e.count * e.count : 0); }));
    };
    const best = Math.max(0, ...Object.values(now).map((e) => e.count));
    const bar = best ? 1 + best * best : 1;
    const target = walks.map((at) => ({ at, v: worth(w.tiles[key(...at)].id) })).sort((a, b) => b.v - a.v)[0];
    if (target && (target.v >= bar || !spots.length)) return { do: 'walk', at: target.at };
    const beside = spots.filter(([x, z]) => x === w.hero[0] || z === w.hero[1]);
    const cards = w.hand.map((id, i) => ({ i, l: tropes.get(id).level, v: worth(id) })).filter((c) => c.l === w.level || c.l === w.level + 1).sort((a, b) => b.v - a.v);
    if (!spots.length) return null;
    const spare = w.left > (TOP - w.level) + 1;
    if (cards.length && beside.length && (cards[0].v >= bar || !spare)) return { do: 'lay', card: cards[0].i, at: any(beside) };
    if (!spare && target) return { do: 'walk', at: target.at };
    if (spare) return { do: 'redraw' };
    return { do: 'lay', card: 0, at: any(beside.length ? beside : spots) };
  }
  function apply(w, m) {
    if (!m) return false;
    return m.do === 'walk' ? walk(w, ...m.at) : m.do === 'lay' ? lay(w, m.card, ...m.at) : redraw(w);
  }

  function bookTitle(w) {
    const n = (l) => { const id = w.trail.find((i) => tropes.get(i).level === l); return id ? tropes.get(id).name : null; };
    const caps = (s) => s.split(' ').map((v, i) => (i && /^(a|an|the|of|in|on|to|and|for|with|from|at|by|or|as|is)$/.test(v) ? v : v[0].toUpperCase() + v.slice(1))).join(' ');
    const [a, h, g, c, t] = [n(1), n(2), n(3), n(4), n(5)];
    if (!t) return h ? `${h}, and Then the Author Got Busy` : 'Chapter One, Last Updated a While Ago';
    return [
      `${caps(a)}, So Now It's ${caps(h)} Versus ${caps(t)}`,
      `${caps(h)} in Another World: My Only Help Is ${caps(g)}`,
      `I Asked for ${caps(g)} and Got ${caps(c)}`,
      `Nobody Warned Me About ${caps(t)}! ${caps(h)}'s Second Life`,
      `${caps(c)}, ${caps(g)} and Other Things That Followed Me Home`,
    ][Math.abs(w.seed) % 5];
  }

  globalThis.World = { SIZE, TILES, TOP, CHAPTERS, tropes, recipes, storyKeys, key, create, lay, walk, redraw, walkable, layable, echoes, rebuilt, botMove, apply, bookTitle };
}
