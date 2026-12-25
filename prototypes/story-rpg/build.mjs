// Packs the trope catalogue into data.js. Run after changing data/: node prototypes/story-rpg/build.mjs
import { writeFileSync } from 'node:fs';
import { build } from '../../scripts/build-data.mjs';

const { works, categories, tropes } = build();
const keys = Object.keys(works);
const data = {
  works: keys.map((k) => works[k].title),
  cats: categories.map((c) => [c.id, c.name]),
  // id, name, category number, how common (1-5), description, series it was seen in
  tropes: tropes.map((t) => [
    t.id,
    t.name,
    categories.findIndex((c) => c.id === t.category),
    t.common,
    t.text,
    t.seenIn.map((k) => keys.indexOf(k)),
  ]),
};
writeFileSync(
  new URL('data.js', import.meta.url),
  `// Built from data/ by build.mjs. Do not edit by hand.\nG.DATA = ${JSON.stringify(data)};\n`,
);
console.log(`${data.tropes.length} tropes, ${data.works.length} series`);
