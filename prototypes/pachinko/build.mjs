// Writes data.js from the shared trope lists and recipes.txt. Run: node prototypes/pachinko/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build as buildBook } from '../../scripts/build-data.mjs';

const here = (f) => fileURLToPath(new URL(f, import.meta.url));

// Which pull each category belongs to. 5 is the bonus pocket.
const STAGE = {
  arrival: 0, heroes: 1, bodies: 1, looks: 1, powers: 2, system: 2, items: 2,
  companions: 3, villains: 3, locals: 3, creatures: 3,
  places: 4, beats: 4, events: 4, making: 4, world: 4, endings: 4, meta: 5,
  'villainess-starting-positions': 1, 'villainess-plot-machinery': 2,
  'villainess-dukes-and-other-leading-men': 3, 'villainess-heroines-and-rivals': 3,
  'villainess-children-and-family': 4,
};

export function buildData() {
  const book = buildBook();
  const tropes = book.tropes.map((t) => {
    const stage = STAGE[t.sub] ?? STAGE[t.category];
    if (stage === undefined) throw new Error(`No pull set for ${t.sub}`);
    return { id: t.id, name: t.name, common: t.common, text: t.text, cat: t.category, sub: t.sub, stage };
  });
  const byName = new Map(tropes.map((t) => [t.name, t]));
  const text = readFileSync(here('recipes.txt'), 'utf8').split('\n').filter((l) => !l.startsWith('#')).join('\n');
  const stories = text.trim().split(/\n\s*\n/).map((block) => {
    const [head, ...lines] = block.trim().split('\n');
    const [key, line] = head.split('|').map((s) => s.trim());
    if (!book.works[key]) throw new Error(`Unknown story ${key}`);
    if (lines.length !== 5) throw new Error(`${key} needs five lines, has ${lines.length}`);
    const slots = lines.map((l, i) => l.split(';').map((n) => {
      const t = byName.get(n.trim());
      if (!t) throw new Error(`${key}: no trope called "${n.trim()}"`);
      if (t.stage !== i) throw new Error(`${key}: "${t.name}" belongs to pull ${t.stage + 1}, not ${i + 1}`);
      return t.id;
    }));
    return { key, title: book.works[key].title, line, slots };
  });
  return { tropes, stories };
}

export const render = ({ tropes, stories }) =>
  '// Built by build.mjs. Do not edit.\nwindow.PACHINKO = { tropes: [\n' + tropes.map((t) => JSON.stringify(t)).join(',\n')
  + '\n], stories: [\n' + stories.map((s) => JSON.stringify(s)).join(',\n') + '\n] };\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = buildData();
  writeFileSync(here('data.js'), render(data));
  console.log(`${data.tropes.length} tropes, ${data.stories.length} stories`);
}
