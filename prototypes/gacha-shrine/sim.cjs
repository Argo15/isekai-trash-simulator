// How often does a life turn into a real story? node sim.cjs [lives]
const C = require('./js/core.js'), D = require('./js/data.js');
const N = +process.argv[2] || 5000;
function blind(g) { const life = {}; for (const p of C.PLAQUES) life[p] = g.draw(life, [p]).id; return life; }
// A player who keeps whatever ties to the red thread and burns the rest.
function weaver(g) {
  const life = {}; let coins = C.COINS, inc = 0;
  const machineFor = (p) => C.MACHINES.find((m) => m.stock.includes(p)).stock;
  while (coins-- > 0) {
    const t0 = g.thread(life); const loose = C.PLAQUES.filter((p) => !life[p] || (t0 && !t0.hits.includes(p)));
    if (!loose.length) break;
    const ring = t0 && inc >= C.BELL; if (ring) inc -= C.BELL;
    const t = g.draw(life, machineFor(loose[0]), ring);
    const old = life[t.plaque], n0 = g.rank(life)[0].n, n1 = g.rank({ ...life, [t.plaque]: t.id })[0].n;
    if (!old || n1 > n0) { if (old) inc += C.INCENSE[g.byId.get(old).common]; life[t.plaque] = t.id; } else inc += C.INCENSE[t.common];
  }
  for (const p of C.PLAQUES) life[p] ??= g.draw(life, [p]).id;
  return life;
}
module.exports = { blind, weaver };
if (require.main === module) {
  const g = C.make(D);
  for (const [name, play] of [['heaven decides', blind], ['following the thread', weaver]]) {
    const n = {}, seen = new Set();
    for (let i = 0; i < N; i++) { const v = g.verdict(play(g)); n[v.grade] = (n[v.grade] || 0) + 1; if (v.n >= C.RECREATED) seen.add(v.canon.key); }
    console.log(name, Object.fromEntries(Object.entries(n).map(([k, c]) => [k, (100 * c / N).toFixed(1) + '%'])), `${seen.size}/${g.canon.length} stories reached`);
  }
}
