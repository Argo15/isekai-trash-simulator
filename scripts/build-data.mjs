// Turns the hand-written lists in data/ into the JSON that the app and the game read.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const KINDS = ['isekai', 'reverse', 'adjacent', 'classic'];

export const slug = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function parseWorks(text) {
  const works = {};
  for (const line of text.split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [key, title, kind] = line.split('|').map((s) => s.trim());
    if (!key || !title || !KINDS.includes(kind)) throw new Error(`Bad work line: ${line}`);
    if (works[key]) throw new Error(`Work key used twice: ${key}`);
    works[key] = { title, kind };
  }
  return works;
}

export function parseCategory(text, file, works) {
  let category, sub;
  const tropes = [];
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const fail = (why) => { throw new Error(`${file}:${i + 1} ${why}: ${line}`); };
    const parts = line.split('|').map((s) => s.trim());
    if (line.startsWith('## ')) {
      if (!category || parts.length !== 2) fail('Bad subcategory');
      const name = parts[0].slice(3);
      sub = { id: `${category.id}-${slug(name)}`, name, blurb: parts[1] };
      category.subs.push(sub);
    } else if (line.startsWith('# ')) {
      if (category || parts.length !== 3) fail('Bad category');
      category = { id: parts[1], name: parts[0].slice(2), blurb: parts[2], subs: [] };
    } else {
      if (!sub) fail('Trope before any subcategory');
      if (parts.length !== 4) fail('Expected "name | 1-5 | description | works"');
      const [name, common, text, seen] = parts;
      if (!name || !text) fail('Missing name or description');
      if (!/^[1-5]$/.test(common)) fail('Commonness must be 1 to 5');
      const seenIn = seen ? seen.split(',').map((s) => s.trim()) : [];
      for (const key of seenIn) if (!works[key]) fail(`Unknown work "${key}"`);
      tropes.push({ id: slug(name), name, category: category.id, sub: sub.id, common: +common, text, seenIn });
    }
  });
  return { category, tropes };
}

export function build() {
  const works = parseWorks(readFileSync(join(root, 'data/works.txt'), 'utf8'));
  const categories = [];
  const tropes = [];
  const ids = new Map();
  for (const file of readdirSync(join(root, 'data/tropes')).filter((f) => f.endsWith('.txt')).sort()) {
    const parsed = parseCategory(readFileSync(join(root, 'data/tropes', file), 'utf8'), file, works);
    categories.push(parsed.category);
    for (const t of parsed.tropes) {
      if (!t.id || ids.has(t.id)) throw new Error(`${file}: "${t.name}" has the same id as "${ids.get(t.id)}"`);
      ids.set(t.id, t.name);
      tropes.push(t);
    }
  }
  return { works, categories, tropes };
}

// The game loads its copy with a plain script tag, packed small:
// a trope is [id, name, category number, how common, description, numbers of the series it was seen in].
export function packForGame({ works, categories, tropes }) {
  const keys = Object.keys(works);
  const cats = categories.map((c) => c.id);
  const data = {
    works: keys.map((k) => works[k].title),
    cats: categories.map((c) => [c.id, c.name]),
    tropes: tropes.map((t) => [t.id, t.name, cats.indexOf(t.category), t.common, t.text, t.seenIn.map((k) => keys.indexOf(k))]),
  };
  return `// Built from data/ by npm run build. Do not edit by hand.\nG.DATA = ${JSON.stringify(data)};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { works, categories, tropes } = build();
  writeFileSync(join(root, 'game/data.js'), packForGame({ works, categories, tropes }));
  const out = join(root, 'app/data');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'index.json'), JSON.stringify({ works, categories }, null, 1) + '\n');
  // One trope per line, so changes are easy to read in a diff.
  writeFileSync(join(out, 'tropes.json'), '[\n' + tropes.map((t) => JSON.stringify(t)).join(',\n') + '\n]\n');
  const subs = categories.reduce((n, c) => n + c.subs.length, 0);
  console.log(`${tropes.length} tropes, ${categories.length} categories, ${subs} subcategories, ${Object.keys(works).length} series`);
}
