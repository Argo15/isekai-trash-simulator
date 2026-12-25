// Sorts the shared trope catalogue into the six story slots and writes yard.json for the game.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from '../../scripts/build-data.mjs';

const here = (f) => new URL(f, import.meta.url);
const SLOTS = ['exit', 'hero', 'cheat', 'pal', 'foe', 'goal'];

// Which slot a trope falls into, by subcategory id or else category id. Unlisted ones stay out of the yard.
const SLOT_OF = {
  arrival: 'exit', heroes: 'hero', bodies: 'hero', powers: 'cheat', companions: 'pal', villains: 'foe', creatures: 'foe',
  making: 'goal', endings: 'goal', places: 'goal', items: 'cheat', beats: 'goal', villainess: 'goal',
  'system-windows-and-numbers': 'cheat', 'system-levels-and-growth': 'cheat', 'system-classes-nobody-respects': 'hero',
  'system-dungeons': 'foe', 'locals-teachers-and-mentors': 'pal', 'beats-rejected': 'foe', 'beats-trials': 'foe',
  'events-battles': 'foe', 'events-society-occasions': 'goal', 'events-festivals-and-holidays': 'goal',
  'villainess-starting-positions': 'hero', 'villainess-dukes-and-other-leading-men': 'pal',
  'villainess-heroines-and-rivals': 'pal', 'villainess-children-and-family': 'pal',
};

export function buildYard() {
  const { works, tropes } = build();
  const byName = new Map(tropes.map((t) => [t.name, t]));
  const slotOf = new Map(); // tropes that a story places by hand
  const stories = [];
  readFileSync(here('stories.txt'), 'utf8').split('\n').forEach((line, i) => {
    const fail = (why) => { throw new Error(`stories.txt:${i + 1} ${why}: ${line}`); };
    if (!line.trim() || /^# /.test(line)) return;
    if (line.startsWith('## ')) {
      const key = line.slice(3).trim();
      if (!works[key]) fail('Unknown series');
      stories.push({ key, title: works[key].title, parts: {} });
      return;
    }
    const [, slot, names] = line.match(/^(\w+): (.+)$/) || fail('Expected "slot: tropes"');
    if (!SLOTS.includes(slot)) fail('Unknown slot');
    stories.at(-1).parts[slot] = names.split(';').map((n) => {
      const t = byName.get(n.trim()) || fail(`No trope called "${n.trim()}"`);
      if (slotOf.has(t.id) && slotOf.get(t.id) !== slot) fail(`"${t.name}" is already in slot ${slotOf.get(t.id)}`);
      slotOf.set(t.id, slot);
      return t.id;
    });
  });
  for (const s of stories) for (const slot of SLOTS) if (!s.parts[slot]) throw new Error(`${s.key} has nothing for ${slot}`);

  const yard = tropes
    .map((t) => ({ id: t.id, name: t.name, text: t.text, common: t.common, slot: slotOf.get(t.id) || SLOT_OF[t.sub] || SLOT_OF[t.category], seenIn: t.seenIn }))
    .filter((t) => t.slot);
  // Tropes the catalogue tags with a series count as its parts too.
  for (const s of stories) {
    for (const t of yard) if (t.seenIn.includes(s.key) && !s.parts[t.slot].includes(t.id)) (s.also ??= []).push(t.id);
  }
  return { stories, tropes: yard.map(({ seenIn, ...t }) => t) };
}

export function writeYard() {
  const { stories, tropes } = buildYard();
  const rows = (a) => a.map((x) => JSON.stringify(x)).join(',\n');
  writeFileSync(here('yard.json'), `{"stories":[\n${rows(stories)}\n],"tropes":[\n${rows(tropes)}\n]}\n`);
  console.log(`${tropes.length} tropes in the yard, ${stories.length} stories to recover`);
}

if (process.argv[1] === here('build.mjs').pathname) writeYard();
