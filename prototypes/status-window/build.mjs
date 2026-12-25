// Copies the trope catalogue into data/tropes.json for this prototype: one trope per line.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from '../../scripts/build-data.mjs';

export function load() {
  const { tropes, works } = build();
  return {
    tropes: tropes.map(({ name, sub, common, text }) => ({ name, sub, common, text })),
    works: Object.fromEntries(Object.entries(works).map(([k, w]) => [k, w.title])),
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = fileURLToPath(new URL('data/', import.meta.url));
  const { tropes, works } = load();
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'tropes.json', '[\n' + tropes.map((t) => JSON.stringify(t)).join(',\n') + '\n]\n');
  writeFileSync(dir + 'works.json', JSON.stringify(works, null, 1) + '\n');
  console.log(`${tropes.length} tropes ready`);
}
