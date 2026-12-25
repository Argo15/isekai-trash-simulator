// Builds site/data.json from the shared trope lists and recipes.txt, and can serve the game.
//   node prototypes/trope-alchemy/build.mjs          build only
//   node prototypes/trope-alchemy/build.mjs --serve  build, then serve http://localhost:5180
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as buildTropes } from '../../scripts/build-data.mjs';
import { KINDS } from './site/logic.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const site = join(here, 'site');

// Which of the six kinds of ingredient each part of the catalogue becomes.
// A subcategory can be listed on its own when it differs from its category.
const KIND_OF = {
  arrival: 'crossing', heroes: 'hero', bodies: 'hero', looks: 'hero', powers: 'gift', system: 'gift', items: 'gift',
  companions: 'company', villains: 'company', locals: 'company', creatures: 'company', places: 'land', world: 'land',
  beats: 'turn', events: 'turn', making: 'turn', meta: 'turn', endings: 'turn', villainess: 'turn',
  'looks-accessories-and-marks': 'gift',
  'system-the-adventurers-guild': 'land', 'system-dungeons': 'land',
  'villainess-starting-positions': 'hero', 'villainess-dukes-and-other-leading-men': 'company',
  'villainess-heroines-and-rivals': 'company', 'villainess-children-and-family': 'company',
};

export function parseRecipes(text, works, tropes) {
  const byName = new Map(tropes.map((t) => [t.name, t]));
  const tales = [];
  let tale;
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const fail = (why) => { throw new Error(`recipes.txt:${i + 1} ${why}: ${line}`); };
    if (line.startsWith('= ')) {
      const parts = line.slice(2).split('|').map((s) => s.trim());
      if (parts.length !== 4) fail('Expected "= key | nickname | riddle | what it was"');
      const [key, nick, riddle, about] = parts;
      if (!works[key]) fail(`Unknown work "${key}"`);
      if (tales.some((t) => t.key === key)) fail('Tale listed twice');
      tale = { key, title: works[key].title, nick, riddle, about, needs: {} };
      tales.push(tale);
      return;
    }
    if (!tale) fail('Ingredients before any tale');
    const [kind, list] = [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1)];
    if (!KINDS.includes(kind)) fail(`Unknown kind "${kind}"`);
    if (tale.needs[kind]) fail(`Two lines for "${kind}"`);
    const ids = list.split(';').map((s) => s.trim()).filter(Boolean).map((name) => {
      const t = byName.get(name) ?? fail(`No trope called "${name}"`);
      if (t.kind !== kind) fail(`"${name}" is a ${t.kind}, not a ${kind}`);
      return t.id;
    });
    const linked = tropes.filter((t) => t.kind === kind && t.seenIn.includes(tale.key)).map((t) => t.id);
    tale.needs[kind] = [...new Set([...ids, ...linked])];
  });
  for (const t of tales) for (const k of KINDS) if (!t.needs[k]?.length) throw new Error(`recipes.txt: ${t.key} has no ${k}`);
  return tales;
}

export function build() {
  const { works, categories, tropes } = buildTropes();
  for (const t of tropes) t.kind = KIND_OF[t.sub] ?? KIND_OF[t.category];
  const tales = parseRecipes(readFileSync(join(here, 'recipes.txt'), 'utf8'), works, tropes);
  const subs = Object.fromEntries(categories.flatMap((c) => c.subs.map((s) => [s.id, s.name])));
  return { subs, tales, tropes: tropes.map(({ id, name, kind, sub, common, text }) => ({ id, name, kind, sub, common, text })) };
}

function serve() {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(site, path === '/' ? 'index.html' : path));
    try {
      if (!file.startsWith(site + sep)) throw new Error('outside the site');
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end('Not found'); }
  }).listen(5180, '127.0.0.1', () => console.log('Playing at http://localhost:5180'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = build();
  writeFileSync(join(site, 'data.json'), JSON.stringify(data) + '\n');
  console.log(`${data.tropes.length} tropes, ${data.tales.length} real tales`);
  if (process.argv.includes('--serve')) serve();
}
