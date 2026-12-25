// Joins the shared trope catalogue with this prototype's recipes and writes js/data.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, slug } from '../../scripts/build-data.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

// Which plaque each catalogue category belongs on.
const PLAQUE = {
  arrival: 'crossing', heroes: 'soul', bodies: 'form', looks: 'form',
  powers: 'gift', system: 'gift', items: 'gift', companions: 'bond', locals: 'bond',
  villains: 'encounter', creatures: 'encounter', places: 'place', world: 'place',
  beats: 'fate', events: 'fate', villainess: 'fate', making: 'fate', meta: 'fate', endings: 'fate',
};
const PLAQUES = [...new Set(Object.values(PLAQUE))];

const { works, tropes } = build();
const byId = new Map(tropes.map((t) => [t.id, t]));
const canon = [];
let entry;
readFileSync(here('data/canon.txt'), 'utf8').split('\n').forEach((line, i) => {
  const fail = (why) => { throw new Error(`canon.txt:${i + 1} ${why}: ${line}`); };
  if (!line.trim() || line.startsWith('#')) return;
  if (line.startsWith('@')) {
    const key = line.slice(1).trim();
    if (!works[key]) fail('Unknown series');
    canon.push(entry = { key, title: works[key].title, need: {} });
    return;
  }
  const at = line.indexOf(':');
  const plaque = line.slice(0, at);
  if (!PLAQUES.includes(plaque)) fail('Unknown plaque');
  entry.need[plaque] = line.slice(at + 1).split(';').map((name) => {
    const t = byId.get(slug(name.trim()));
    if (!t) fail(`No trope called "${name.trim()}"`);
    if (PLAQUE[t.category] !== plaque) fail(`"${t.name}" belongs on the ${PLAQUE[t.category]} plaque`);
    return t.id;
  });
});
for (const c of canon) for (const p of PLAQUES) if (!c.need[p]) throw new Error(`${c.key} has no ${p}`);

const rows = tropes.map((t) => JSON.stringify([t.id, t.name, t.text, PLAQUE[t.category], t.common, t.sub, t.seenIn]));
writeFileSync(here('js/data.js'),
  `// Built by build.mjs. Do not edit.\nvar SHRINE_DATA = {\ncanon: ${JSON.stringify(canon)},\ntropes: [\n${rows.join(',\n')}\n]};\nif (typeof module === 'object') module.exports = SHRINE_DATA;\n`);
console.log(`${tropes.length} tropes, ${canon.length} recipes`);
