// Shared namespace and small helpers. Every script hangs its parts off G.
const G = (globalThis.G = globalThis.G || {});

// Seeded random numbers, so a story can be saved as a seed plus choices.
G.rng = (seed) => {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    range: (a, b) => a + next() * (b - a),
    chance: (p) => next() < p,
    pick: (list) => list[Math.floor(next() * list.length)],
    shuffle: (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    // Picks from [[item, weight], ...].
    weighted: (pairs) => {
      let n = next() * pairs.reduce((t, p) => t + p[1], 0);
      for (const [v, w] of pairs) if ((n -= w) < 0) return v;
      return pairs[pairs.length - 1][0];
    },
  };
  return r;
};
G.hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};
G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
G.lerp = (a, b, t) => a + (b - a) * t;
G.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
G.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
G.dice = G.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0); // for things that need not replay the same way
