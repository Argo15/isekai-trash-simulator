// Copies the tropes this prototype can deal out of data/ into tropes.js, a plain script,
// so index.html also works when it is opened straight from disk.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from '../../scripts/build-data.mjs';
import './stories.js';

export function bundle() {
  const { slots, canon } = globalThis.TRUCK_STORIES;
  const { tropes, works } = build();
  const pools = Object.fromEntries(slots.map((s) => [s.id,
    tropes.filter((t) => s.subs.includes(t.sub)).map(({ name, text, sub }) => ({ name, text, sub }))]));
  const titles = Object.fromEntries(Object.keys(canon).map((k) => {
    if (!works[k]) throw new Error(`stories.js names an unknown series: ${k}`);
    return [k, works[k].title];
  }));
  return `// Built by build.mjs from data/. Do not edit.\nglobalThis.TRUCK_TROPES = ${JSON.stringify({ titles, pools }, null, 1)};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('tropes.js', import.meta.url), bundle());
  console.log('Wrote tropes.js');
}
