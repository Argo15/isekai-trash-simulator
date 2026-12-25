// The rules of the game. No drawing and no page here, so the tests can run it.
export const KINDS = ['crossing', 'hero', 'gift', 'company', 'land', 'turn'];
export const SHELF = 24, TRIPS = 3, GRINDS = 3, HAUL = 3, TUNE_CHANCE = 0.5, KEPT_WORLDS = 60;

export function index(data) {
  const byId = new Map(data.tropes.map((t) => [t.id, t]));
  const byKind = Object.fromEntries(KINDS.map((k) => [k, data.tropes.filter((t) => t.kind === k)]));
  const tale = new Map(data.tales.map((t) => [t.key, t]));
  const talesOf = new Map();
  for (const t of data.tales) for (const k of KINDS) for (const id of t.needs[k]) {
    if (!talesOf.has(id)) talesOf.set(id, []);
    talesOf.get(id).push(t.key);
  }
  return { ...data, byId, byKind, tale, talesOf };
}

const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
const emptyPot = () => Object.fromEntries(KINDS.map((k) => [k, null]));

export function newGame(ix, rnd = Math.random) {
  const s = { v: 1, day: 1, trips: TRIPS, grinds: GRINDS, next: 1, shelf: [], pot: emptyPot(), mortar: [null, null], pressed: {}, found: {}, worlds: [] };
  for (const k of [...KINDS, 'crossing', 'hero', 'company']) addToShelf(s, pick(ix.byKind[k], rnd).id);
  return s;
}

// Accepts only a save whose every ingredient still exists: the catalogue can change between versions.
export function restore(ix, raw) {
  if (!raw || raw.v !== 1 || !Array.isArray(raw.shelf) || !Array.isArray(raw.worlds)) return null;
  const ok = (x) => x && ix.byId.has(x.id);
  const s = structuredClone(raw);
  s.shelf = s.shelf.filter(ok);
  for (const k of KINDS) if (!ok(s.pot?.[k]) || ix.byId.get(s.pot[k].id).kind !== k) s.pot = { ...s.pot, [k]: null };
  s.mortar = [0, 1].map((i) => (ok(s.mortar?.[i]) ? s.mortar[i] : null));
  s.worlds = s.worlds.filter((w) => KINDS.every((k) => ix.byId.has(w.mix?.[k])));
  const pressed = {};
  for (const [key, got] of Object.entries(s.pressed ?? {})) if (ix.tale.has(key)) {
    pressed[key] = Object.fromEntries(Object.entries(got).filter(([k, id]) => ix.tale.get(key).needs[k]?.includes(id)));
  }
  s.pressed = pressed;
  s.found = Object.fromEntries(Object.entries(s.found ?? {}).filter(([k]) => ix.tale.has(k)));
  return s;
}

function addToShelf(s, id) {
  const item = { uid: s.next++, id };
  s.shelf.unshift(item);
  return item;
}

export function gather(ix, s, kind, rnd = Math.random) {
  if (s.trips < 1 || s.shelf.length + HAUL > SHELF) return null;
  s.trips--;
  const ids = new Set();
  while (ids.size < HAUL) ids.add(pick(ix.byKind[kind], rnd).id);
  return [...ids].map((id) => addToShelf(s, id));
}

const take = (s, uid) => s.shelf.splice(s.shelf.findIndex((x) => x.uid === uid), 1)[0];
// Pressed ingredients are copies from the almanac, so they never go back to the shelf.
const putBack = (s, item) => { if (item && !item.pressed) s.shelf.unshift(item); };

export function toPot(ix, s, uid) {
  const item = take(s, uid), k = ix.byId.get(item.id).kind;
  putBack(s, s.pot[k]);
  s.pot[k] = item;
}
export function fromPot(s, kind) { putBack(s, s.pot[kind]); s.pot[kind] = null; }
export function emptyThePot(s) { for (const k of KINDS) fromPot(s, k); }
export function hangPressed(s, key) {
  emptyThePot(s);
  for (const [k, id] of Object.entries(s.pressed[key] ?? {})) s.pot[k] = { id, pressed: key };
}

export function toMortar(s, uid) {
  const i = s.mortar[0] ? 1 : 0;
  putBack(s, s.mortar[i]);
  s.mortar[i] = take(s, uid);
}
export function pressedToMortar(s, key) {
  putBack(s, s.mortar[1]);
  const id = Object.values(s.pressed[key])[0];
  s.mortar[1] = { id, pressed: key };
}
export function fromMortar(s, i) { putBack(s, s.mortar[i]); s.mortar[i] = null; }
export const compost = (s, uid) => take(s, uid);

// The first ingredient gives the kind. The second gives the tune: half the time the
// result belongs to a real story the second one belongs to.
export function grind(ix, s, rnd = Math.random) {
  const [a, b] = s.mortar;
  if (!a || !b || s.grinds < 1) return null;
  const kind = ix.byId.get(a.id).kind;
  const keys = b.pressed ? [b.pressed] : ix.talesOf.get(b.id) ?? [];
  const inTune = keys.length > 0 && rnd() < TUNE_CHANCE;
  const pool = (inTune ? ix.tale.get(pick(keys, rnd)).needs[kind] : ix.byKind[kind].map((t) => t.id)).filter((id) => id !== a.id);
  s.grinds--;
  s.mortar = [null, b.pressed ? b : null];
  const item = addToShelf(s, pick(pool, rnd));
  return { item, tune: b.pressed && ix.tale.get(b.pressed).needs[kind].includes(item.id) ? b.pressed : null };
}

export const matches = (tale, mix) => KINDS.filter((k) => tale.needs[k].includes(mix[k]));

export function closest(ix, mix, pressed = {}) {
  let best = null;
  for (const t of ix.tales) {
    const hits = matches(t, mix), known = Object.keys(pressed[t.key] ?? {}).length;
    if (hits.length && (!best || hits.length > best.hits.length || (hits.length === best.hits.length && known > best.known))) best = { key: t.key, hits, known };
  }
  return best;
}

// Fills every empty tag at random from the whole catalogue, then ends the day.
export function brew(ix, s, rnd = Math.random) {
  const mix = {}, wind = [];
  for (const k of KINDS) {
    if (s.pot[k]) mix[k] = s.pot[k].id;
    else { mix[k] = pick(ix.byKind[k], rnd).id; wind.push(k); }
  }
  const echo = closest(ix, mix, s.pressed);
  const fresh = [];
  if (echo) {
    const got = (s.pressed[echo.key] ??= {});
    for (const k of echo.hits) { if (!got[k]) fresh.push(k); got[k] = mix[k]; }
  }
  const whole = echo?.hits.length === KINDS.length;
  const firstTime = whole && !s.found[echo.key];
  if (firstTime) s.found[echo.key] = s.day;
  const world = { day: s.day, mix, wind, title: worldTitle(ix, mix), tale: echo?.key ?? null, hits: echo?.hits ?? [] };
  s.worlds.unshift(world);
  s.worlds.length = Math.min(s.worlds.length, KEPT_WORLDS);
  s.pot = emptyPot();
  s.day++;
  s.trips = TRIPS;
  s.grinds = GRINDS;
  return { world, fresh, whole, firstTime };
}

// The chance that six purely random ingredients retell one of the real stories.
export function wildOdds(ix, atLeast = 6) {
  let none = 1;
  for (const t of ix.tales) {
    let dist = [1];
    for (const k of KINDS) {
      const p = t.needs[k].length / ix.byKind[k].length, next = Array(dist.length + 1).fill(0);
      dist.forEach((q, i) => { next[i] += q * (1 - p); next[i + 1] += q * p; });
      dist = next;
    }
    none -= dist.slice(atLeast).reduce((a, b) => a + b, 0);
  }
  return 1 - none;
}

export function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Light-novel titles. Trope names are noun phrases, verbs and quotes all mixed up,
// so every pattern sets them side by side instead of building a sentence around them.
const TITLES = [
  (m) => `${m.crossing}? My New Life: ${m.hero}, ${m.gift} and ${m.company}`,
  (m) => `${m.hero} × ${m.gift}: The Chronicle of ${m.land}`,
  (m) => `${m.crossing}, and Then: ${m.turn}!`,
  (m) => `My Only Cheat Is “${m.gift}”, but I Got “${m.company}” Too`,
  (m) => `Another World, Day One: ${m.crossing}, ${m.hero}, ${m.land}`,
  (m) => `${m.land}: ${m.hero} Meets ${m.company}`,
  (m) => `They Said “${m.hero}”. Then Came “${m.gift}”`,
  (m) => `${m.turn}, or How I Learned to Love ${m.land}`,
];
export function worldTitle(ix, mix) {
  const plain = Object.fromEntries(KINDS.map((k) => [k, ix.byId.get(mix[k]).name.replace(/["“”]/g, '').replace(/[?!…]+$/, '')]));
  return TITLES[hash(KINDS.map((k) => mix[k]).join()) % TITLES.length](plain);
}
