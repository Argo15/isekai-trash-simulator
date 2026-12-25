// Plays many forms without a person, to see how often a real story comes out.
import { Office, BOXES, RECREATED } from './public/game.js';
import { buildOffice } from './build.mjs';

const office = new Office(buildOffice());
const any = (a) => a[Math.floor(Math.random() * a.length)];

function blind(size) {
  const form = {};
  for (const b of BOXES) form[b.id] = any(office.pull(form, b.id, { size }));
  return form;
}

// Follows the file numbers on the slips, with a fixed number of pulls per form.
function careful(pulls, opts) {
  const form = {};
  for (let left = pulls; Object.keys(form).length < 6;) {
    const open = BOXES.filter((b) => !form[b.id]);
    const box = any(open).id;
    const tray = office.pull(form, box, opts);
    left--;
    const before = office.matches(form)[0]?.n || 0;
    const best = tray.map((id) => ({ id, n: office.matches({ ...form, [box]: id })[0]?.n || 0 })).sort((a, b) => b.n - a.n)[0];
    if (best.n > before || left < open.length) form[box] = best.id;
  }
  return form;
}

function run(name, n, play) {
  let hit = 0, all = 0;
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    const top = office.matches(play())[0];
    if (top && top.n >= RECREATED) { hit++; seen.add(top.story.key); if (top.n === 6) all++; }
  }
  console.log(`${name}: ${(100 * hit / n).toFixed(3)}% recreate a story (${(100 * all / n).toFixed(3)}% all six), ${seen.size} different`);
}
run('Random slips, one pull per box', 200000, () => blind(3));
for (const pulls of [8, 11, 14, 20]) run(`Following file numbers, ${pulls} pulls`, 6000, () => careful(pulls));
run('Same with every supply, 16 pulls', 6000, () => careful(16, { size: 4, sticky: true }));
