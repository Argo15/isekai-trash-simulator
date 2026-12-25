// The rules of the shrine: drawing capsules, the red thread, and judging a finished life. No drawing, no page.
(function (root) {
  const PLAQUES = ['crossing', 'soul', 'form', 'gift', 'bond', 'encounter', 'place', 'fate'];
  const MACHINES = [
    { id: 'self', name: 'Self', stock: ['crossing', 'soul', 'form'] },
    { id: 'fortune', name: 'Fortune', stock: ['gift', 'bond', 'encounter'] },
    { id: 'destiny', name: 'Destiny', stock: ['place', 'fate'] },
  ];
  const COINS = 14, BELL = 8;
  const INCENSE = { 5: 1, 4: 1, 3: 2, 2: 3, 1: 4 };
  const RECREATED = 6, KNOCKOFF = 4;

  function make(data, rng = Math.random) {
    const tropes = data.tropes.map(([id, name, text, plaque, common, sub, seenIn]) => ({ id, name, text, plaque, common, sub, seenIn }));
    const byId = new Map(tropes.map((t) => [t.id, t]));
    const canon = data.canon;
    const pool = Object.fromEntries(PLAQUES.map((p) => [p, tropes.filter((t) => t.plaque === p)]));
    const any = (list) => list[Math.floor(rng() * list.length)];
    const weighted = (list, w) => {
      let n = rng() * list.reduce((s, x) => s + w(x), 0);
      for (const x of list) if ((n -= w(x)) < 0) return x;
      return list[list.length - 1];
    };

    // life: { crossing: tropeId, ... }. How many plaques fit each published story, best first.
    function rank(life) {
      return canon.map((c) => {
        const hits = PLAQUES.filter((p) => life[p] && (c.need[p].includes(life[p]) || byId.get(life[p]).seenIn.includes(c.key)));
        return { canon: c, hits, n: hits.length };
      }).sort((a, b) => b.n - a.n);
    }

    // The red thread: the story that most plaques already share. It takes two to tie a thread.
    function thread(life) {
      const top = rank(life)[0];
      return top.n >= 2 ? top : null;
    }

    // One capsule. The machine prefers plaques that are still bare. The more plaques already share a story,
    // the more often the next capsule follows the same thread. `ring` makes it certain.
    function draw(life, stock, ring = false) {
      const bare = stock.filter((p) => !life[p]);
      const from = bare.length && rng() < 0.85 ? bare : stock;
      const ranked = rank(life).filter((r) => r.n > 0);
      const top = ranked.length ? ranked[0].n : 0;
      if (ring || (top && rng() < Math.min(0.55, 0.1 + 0.1 * top))) {
        const lead = ring ? ranked.filter((r) => r.n === top) : ranked;
        const pick = weighted(lead, (r) => r.n ** 3);
        const open = stock.filter((p) => !pick.hits.includes(p));
        if (open.length) return byId.get(any(pick.canon.need[any(open)]));
      }
      return weighted(pool[any(from)], (t) => t.common + 1);
    }

    function verdict(life) {
      const best = rank(life)[0];
      const grade = best.n === 8 ? 'perfect' : best.n >= RECREATED ? 'recreated' : best.n >= KNOCKOFF ? 'knockoff' : 'original';
      return { ...best, grade };
    }

    return { tropes, byId, canon, rank, thread, draw, verdict };
  }

  const api = { PLAQUES, MACHINES, COINS, BELL, INCENSE, RECREATED, KNOCKOFF, make };
  if (typeof module === 'object') module.exports = api; else root.ShrineCore = api;
})(this);
