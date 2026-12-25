// The rules of the yard, with no drawing in them, so they can be tested on their own.
export const SLOTS = [
  { id: 'exit', label: 'How they leave', color: '#e2503a' },
  { id: 'hero', label: 'Who arrives', color: '#ef8fae' },
  { id: 'cheat', label: 'Their cheat', color: '#f2b632' },
  { id: 'pal', label: "Who won't leave", color: '#6fae5b' },
  { id: 'foe', label: "What's in the way", color: '#8a62b0' },
  { id: 'goal', label: 'Where it ends up', color: '#3f8fc4' },
];
export const GRABS = 14;
const SHREDDED = 3; // real stories broken up in each load
const JUNK_PER_SLOT = 3; // unrelated tropes per slot, on top

export const pick = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];

function pickCommon(list, rng) {
  let roll = rng() * list.reduce((n, t) => n + t.common, 0);
  return list.find((t) => (roll -= t.common) < 0) || list.at(-1);
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// One truckload: three real stories in pieces, mixed with random tropes. No trope appears twice.
export function truckload(yard, rng = Math.random) {
  const byId = new Map(yard.tropes.map((t) => [t.id, t]));
  const load = new Map();
  for (const story of shuffle([...yard.stories], rng).slice(0, SHREDDED)) {
    for (const { id } of SLOTS) {
      const part = pick(story.parts[id], rng);
      load.set(part, byId.get(part));
    }
  }
  for (const { id } of SLOTS) {
    const pool = yard.tropes.filter((t) => t.slot === id && !load.has(t.id));
    for (let n = 0; n < JUNK_PER_SLOT; n++) {
      const t = pickCommon(pool.filter((x) => !load.has(x.id)), rng);
      load.set(t.id, t);
    }
  }
  return shuffle([...load.values()], rng);
}

const fits = (story, trope) => story.parts[trope.slot].includes(trope.id) || !!story.also?.includes(trope.id);

// rig: { slotId: trope }. Returns the real story it is closest to and which slots agree.
export function judge(yard, rig) {
  let best = { count: 0, story: null, match: [] };
  for (const story of yard.stories) {
    const match = SLOTS.filter((s) => rig[s.id] && fits(story, rig[s.id])).map((s) => s.id);
    if (match.length > best.count) best = { count: match.length, story, match };
  }
  return best;
}

const SMALL = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'and', 'or', 'but', 'by', 'for', 'with', 'from', 'as']);
export const titleCase = (s) => s.replace(/["“”]/g, '').split(' ')
  .map((w, i) => (i && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

// A title in the house style of the genre: the whole plot, on the cover.
export function trashTitle(rig, rng = Math.random) {
  const n = Object.fromEntries(SLOTS.map((s) => [s.id, titleCase(rig[s.id].name)]));
  return pick([
    `${n.hero}, Armed With ${n.cheat}, Versus ${n.foe}`,
    `All I Wanted Was ${n.goal}, but I Got ${n.pal} Instead`,
    `${n.exit}? Again? This Time I Have ${n.cheat}!`,
    `Reborn With ${n.cheat}, Haunted by ${n.foe}, Followed by ${n.pal}`,
    `From ${n.exit} to ${n.goal}: It Was Supposed to Be a Short Trip`,
  ], rng);
}
