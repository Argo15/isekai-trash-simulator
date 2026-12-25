// Turns the shared trope catalogue and stories.txt into the two files the game loads.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { build as buildCatalogue, slug } from '../../scripts/build-data.mjs';
import { POSITIONS, emblem, placeOf } from './js/suits.js';

const here = fileURLToPath(new URL('.', import.meta.url));

export function build() {
  const { works, categories, tropes } = buildCatalogue();
  const byId = new Map(tropes.map((t) => [t.id, t]));
  const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const stories = [];
  readFileSync(join(here, 'stories.txt'), 'utf8').split('\n').forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const fail = (why) => { throw new Error(`stories.txt:${i + 1} ${why}`); };
    const parts = line.split(' | ').map((s) => s.trim());
    if (parts.length !== POSITIONS.length + 2) fail(`expected ${POSITIONS.length + 2} parts, got ${parts.length}`);
    const [key, ...rest] = parts;
    if (!works[key]) fail(`unknown series "${key}"`);
    const plot = rest.pop();
    const cards = rest.map((names) => names.split(' / ').map((n) => {
      const id = slug(n);
      if (!byId.has(id)) fail(`no trope called "${n}"`);
      return id;
    }));
    if (new Set(cards.flat()).size !== cards.flat().length) fail('the same trope is used twice');
    stories.push({ key, title: works[key].title, plot, cards });
  });
  // A card belongs to a story if the story's spread uses it or the catalogue says it appears there.
  const threads = new Map();
  const tie = (id, key) => threads.set(id, (threads.get(id) || new Set()).add(key));
  for (const t of tropes) for (const key of t.seenIn) if (works[key]) tie(t.id, key);
  for (const s of stories) for (const id of s.cards.flat()) tie(id, s.key);
  const cards = tropes.map((t) => ({
    id: t.id, name: t.name, text: t.text, common: t.common, cat: catName[t.category],
    art: emblem(t), place: placeOf(t.sub), ties: [...(threads.get(t.id) || [])],
  }));
  return { cards, stories };
}

export function write() {
  const { cards, stories } = build();
  mkdirSync(join(here, 'data'), { recursive: true });
  const lines = (a) => '[\n' + a.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';
  writeFileSync(join(here, 'data/cards.json'), lines(cards));
  writeFileSync(join(here, 'data/stories.json'), lines(stories));
  return { cards, stories };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { cards, stories } = write();
  console.log(`${cards.length} cards, ${stories.length} stories`);
}
