// Turns the shared trope catalogue and recipes.txt into data/game.json.
//   node build.mjs          write the data
//   node build.mjs --serve  write the data, then serve the game at http://localhost:5174
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize, sep } from 'node:path';
import { build as buildCatalogue, slug } from '../../scripts/build-data.mjs';
import { SLOT_OF } from './js/game.js';

const here = fileURLToPath(new URL('.', import.meta.url));

export function buildGame() {
  const { works, categories, tropes } = buildCatalogue();
  const byId = new Map(tropes.map((t) => [t.id, t]));
  const recipes = [];
  for (const line of readFileSync(join(here, 'recipes.txt'), 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [key, extra, memory] = line.split('|').map((s) => s.trim());
    if (!works[key] || !memory) throw new Error(`Bad recipe: ${line}`);
    const ids = new Set(tropes.filter((t) => t.seenIn.includes(key)).map((t) => t.id));
    for (const name of extra.split(';').map((s) => s.trim()).filter(Boolean)) {
      if (!byId.has(slug(name))) throw new Error(`${key}: no trope called "${name}"`);
      ids.add(slug(name));
    }
    const slots = [[], [], [], [], []];
    for (const id of ids) slots[SLOT_OF[byId.get(id).category]].push(id);
    const empty = slots.findIndex((s) => !s.length);
    if (empty >= 0) throw new Error(`${key}: nothing for line ${empty + 1}`);
    recipes.push({ key, title: works[key].title, memory, slots });
  }
  return {
    subs: Object.fromEntries(categories.flatMap((c) => c.subs.map((s) => [s.id, s.name]))),
    categories: Object.fromEntries(categories.map((c) => [c.id, c.name])),
    tropes: tropes.map(({ id, name, category, sub, common, text }) => ({ id, name, category, sub, common, text })),
    recipes,
  };
}

function serve(port) {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
  createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = normalize(join(here, path.endsWith('/') ? path + 'index.html' : path));
      if (!file.startsWith(here.endsWith(sep) ? here : here + sep)) throw new Error('outside the game');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  }).listen(port, '127.0.0.1', () => console.log(`Slush Pile: http://localhost:${port}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const g = buildGame();
  mkdirSync(join(here, 'data'), { recursive: true });
  const rows = (list) => '[\n' + list.map((x) => JSON.stringify(x)).join(',\n') + '\n]';
  writeFileSync(join(here, 'data/game.json'),
    `{"subs":${JSON.stringify(g.subs)},\n"categories":${JSON.stringify(g.categories)},\n"tropes":${rows(g.tropes)},\n"recipes":${rows(g.recipes)}}\n`);
  console.log(`${g.tropes.length} tropes, ${g.recipes.length} real series to rediscover`);
  if (process.argv.includes('--serve')) serve(process.env.PORT || 5174);
}
