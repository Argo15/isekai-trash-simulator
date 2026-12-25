// How often does a world turn out to be a real story? node prototypes/world-tiles/sim.mjs [games]
import './data.js';
import './engine.js';
const games = +process.argv[2] || 20000;
for (const box of ['mixed', 'loose']) for (const style of ['fate', 'keen']) {
  const best = Array(7).fill(0); let told = 0, hits = 0, tiles = 0; const which = new Set();
  for (let g = 0; g < games; g++) {
    const w = World.create(g * 7919 + 13, box);
    for (let i = 0; i < 200 && !w.over; i++) if (!World.apply(w, World.botMove(w, style))) break;
    if (w.over === 'told') told++;
    tiles += World.TILES - w.left;
    best[World.echoes(w)[0]?.count || 0]++;
    const r = World.rebuilt(w); if (r.length) { hits++; r.forEach((e) => which.add(e.key)); }
  }
  const pc = (n) => (100 * n / games).toFixed(2) + '%';
  console.log(`${box} box, ${style}: finished ${pc(told)}, rebuilt a real story ${pc(hits)} (${which.size}/${World.storyKeys.length} different), best match 0-6: ${best.map(pc).join(' ')}, tiles used ${(tiles / games).toFixed(1)}`);
}
