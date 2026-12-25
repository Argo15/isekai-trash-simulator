// Combines the shared trope catalogue with stories.txt into the one file the game loads.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from '../../scripts/build-data.mjs';
import { BOXES } from './public/game.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

export function parseStories(text, works, boxOf) {
  const stories = [];
  let story;
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const fail = (why) => { throw new Error(`stories.txt:${i + 1} ${why}: ${line}`); };
    if (line.startsWith('== ')) {
      const [key, blurb] = line.slice(3).split('|').map((s) => s.trim());
      if (!works[key] || !blurb) fail('Unknown series or missing summary');
      if (stories.some((s) => s.key === key)) fail('Series listed twice');
      story = { key, title: works[key].title, blurb, boxes: {} };
      stories.push(story);
      return;
    }
    const [box, list] = line.split(':');
    if (!story || !BOXES.some((b) => b.id === box)) fail('Unknown box');
    const ids = list.split(',').map((s) => s.trim());
    for (const id of ids) if (boxOf.get(id) !== box) fail(`"${id}" is not a trope for this box`);
    story.boxes[box] = ids;
  });
  for (const s of stories) for (const b of BOXES) if (!s.boxes[b.id]) throw new Error(`${s.key} has nothing for "${b.id}"`);
  // File numbers follow the alphabet, so they give nothing away about how famous a series is.
  stories.sort((a, b) => a.key.localeCompare(b.key));
  stories.forEach((s, i) => { s.no = String(101 + i * 7).padStart(4, '0'); });
  return stories;
}

export function buildOffice() {
  const { works, tropes } = build();
  const slips = [];
  for (const t of tropes) {
    const box = BOXES.find((b) => b.subs.some((s) => t.sub === s || t.category === s));
    if (box) slips.push({ id: t.id, name: t.name, text: t.text, common: t.common, category: t.category, sub: t.sub, box: box.id });
  }
  const stories = parseStories(readFileSync(here('stories.txt'), 'utf8'), works, new Map(slips.map((s) => [s.id, s.box])));
  return { slips, stories };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = buildOffice();
  writeFileSync(here('public/data.json'), JSON.stringify(data));
  console.log(`${data.slips.length} slips, ${data.stories.length} precedent files`);
}
