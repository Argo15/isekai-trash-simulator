// Plays many readings with a simple bot, to tune difficulty and see how often a real story turns up.
import { build } from './build.mjs';
import { makeEngine } from './js/engine.js';

const { cards, stories } = build();
const g = makeEngine(cards, stories);

export function bestMove(s) {
  const t = s.trial;
  let best = null, top = 0;
  const incoming = t.intent.kind === 'double' ? t.intent.n * 2 : t.intent.n;
  for (const c of t.hand) {
    if (g.cost(c) > t.will) continue;
    const m = g.echoes(s, c) ? 2 : 1, e = g.effect(s, c);
    let v = 0.5;
    if (e.hit) v += Math.min(e.hit * m, t.hp + 5) + (e.hit * m >= t.hp + t.foeWard ? 100 : 0) - (e.hurt || 0);
    if (e.bash) v += Math.min(e.bash, t.ward + t.kindle) * m;
    if (e.ward) v += Math.min(e.ward * m, Math.max(0, incoming - t.ward)) * 1.1;
    if (e.heal) v += Math.min(e.heal * m, 45 - s.hp) + 2;
    if (e.weaken) v += e.weaken * 3 * m + 2;
    if (e.burn) v += e.burn * 1.8 * m;
    if (e.kindle) v += e.kindle * (t.hp > 25 ? 5 : 1) * m;
    v /= g.cost(c) + 0.6;
    if (v > top) { top = v; best = c; }
  }
  return best;
}
export function playOut(seed, chase) {
  const s = g.newRun(seed);
  let guard = 0;
  while (s.phase !== 'reveal' && guard++ < 5000) {
    if (s.phase === 'draft') {
      const score = (id) => (chase ? g.thread(s.spread, id) : 0) + (seed * 7 + guard + id.length * 13) % 10 / 20;
      const top = [...s.offer].sort((a, b) => score(b) - score(a))[0];
      if (chase && s.spread.length && g.thread(s.spread, top) < s.spread.length && s.hp > 28) { g.cutDeck(s); continue; }
      g.chooseFate(s, top);
    } else if (s.phase === 'spoils') {
      const worst = s.deck.find((d) => !d.major && g.card.get(d.id).common === 5);
      if (guard % 2 && worst && s.deck.length > 8) g.takeSpoils(s, { burn: worst.uid }); else g.takeSpoils(s, { add: s.offer[0] });
    } else if (s.phase === 'fallen') g.returnByDeath(s);
    else { const c = bestMove(s); if (c) g.play(s, c.uid); else g.endTurn(s); }
  }
  return s;
}

if (process.argv[1].endsWith('simulate.mjs')) {
  const N = 1500;
  for (const chase of [false, true]) {
    let alive = 0, used = 0, exact = 0, near = 0; const fell = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const s = playOut(i * 7919 + 1, chase);
      if (!s.dead) alive++; else fell[s.trials]++;
      if (s.returned) used++;
      const n = g.matches(s.spread)[0].n;
      if (n === 7) exact++; else if (n >= 5) near++;
    }
    const pc = (n) => (100 * n / N).toFixed(1) + '%';
    console.log(chase ? 'follows the thread:' : 'picks at random:   ', 'finished', pc(alive), '| used the return', pc(used), '| true story', pc(exact), '| near miss', pc(near), '| died in trial', fell.join(' '));
  }
  let hit = 0; const D = 60000, seen = new Map();
  for (let i = 0; i < D; i++) { const m = g.matches(g.dealSeven(i * 104729 + 3))[0]; if (m.n === 7) { hit++; seen.set(m.key, (seen.get(m.key) || 0) + 1); } }
  console.log(`seven at random: true story once in ${Math.round(D / hit)} deals; ${seen.size} of ${stories.length} stories came up in ${D} deals`);
}
