// The rules of the game. Nothing here touches the page, so the tests and the balance bot can run it.

export const LINES = [
  { name: 'How they get there', short: 'Arrival' },
  { name: 'Who they are', short: 'Hero' },
  { name: 'What they can do', short: 'Edge' },
  { name: 'Who they meet', short: 'Cast' },
  { name: 'What the book is about', short: 'Hook' },
];

// Every category of the catalogue feeds one line, so every trope can turn up.
export const SLOT_OF = {
  arrival: 0, heroes: 1, bodies: 1, powers: 2, system: 2, items: 2,
  companions: 3, villains: 3, locals: 3, creatures: 3,
  looks: 4, places: 4, beats: 4, events: 4, villainess: 4, making: 4, world: 4, meta: 4, endings: 4,
};

// style: how the author picks a line.
//   blind  every trope can come, common ones more often. No help at all.
//   echo   chance that a line rhymes with an earlier one (both belong to the same real series).
//   likes  categories this author leans to. rare: prefers the odd ones.
export const AUTHORS = [
  { id: 'mimi', name: 'Mimi, 14', fee: 60000, skill: 0.9, style: { blind: true }, note: 'Writes on her phone during maths. Pure chance, and very cheap.' },
  { id: 'kei', name: 'Ex-salaryman Kei', fee: 380000, skill: 1.1, style: { echo: 0.5 }, note: 'His lines tend to belong together. He cannot say why.' },
  { id: 'dark', name: 'xX_VoidLord_Xx', fee: 180000, skill: 1, style: { echo: 0.2, likes: { powers: 3, villains: 3, bodies: 2 } }, note: 'Powers and villains. Types in a cape.' },
  { id: 'camellia', name: 'Lady Camellia', fee: 320000, skill: 1.15, style: { echo: 0.25, likes: { villainess: 6, bodies: 2, locals: 2 } }, note: 'Dukes, ballrooms and doom. Sends her drafts by courier.' },
  { id: 'tetsu', name: 'Grandma Tetsu', fee: 200000, skill: 1.05, style: { echo: 0.25, likes: { making: 6, companions: 3, items: 2 } }, note: 'Food, farming and large animals. Brings pickles.' },
  { id: 'prof', name: 'Professor Odd', fee: 220000, skill: 1.1, style: { echo: 0.2, rare: true }, note: 'Only likes ideas that nobody has had. There is a reason nobody has.' },
  { id: 'nap', name: 'Sleepless Saku', fee: 260000, skill: 1.2, style: { echo: 0.35, likes: { system: 3, meta: 2 } }, note: 'Four chapters a day since 2019. Please do not wake him.' },
];

export const PRINTS = [2000, 5000, 10000, 20000, 50000, 100000, 250000];
export const COPY_COST = 160;
export const COPY_NET = 340;
export const RENT = 650000;
export const YEAR = 12;
export const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];

export const UPGRADES = [
  { id: 'pen', name: 'A second red pen', cost: 900000, text: 'Two more rewrites for every book.' },
  { id: 'chair', name: 'A fourth chair', cost: 700000, text: 'Four authors come in each month, not three.' },
  { id: 'cabinet', name: 'Filing cabinet', cost: 500000, text: 'Clip two lines a month, and keep six.' },
  { id: 'ad', name: 'Train station poster', cost: 1500000, text: 'Every book finds a quarter more readers.' },
];

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

function weighted(list, weight, rng) {
  let total = 0;
  for (const x of list) total += weight(x);
  let at = rng() * total;
  for (const x of list) if ((at -= weight(x)) < 0) return x;
  return list[list.length - 1];
}

export function makeRules(data, rng = Math.random) {
  const byId = new Map(data.tropes.map((t) => [t.id, t]));
  const pool = LINES.map((_, s) => data.tropes.filter((t) => SLOT_OF[t.category] === s));
  const recipes = new Map(data.recipes.map((r) => [r.key, { ...r, sets: r.slots.map((ids) => new Set(ids)) }]));
  const seriesOf = new Map(data.tropes.map((t) => [t.id, []]));
  for (const r of data.recipes) r.slots.flat().forEach((id) => seriesOf.get(id).push(r.key));

  // One trope for one line. `others` are the lines already written.
  function pull(slot, style = {}, others = [], not = []) {
    const skip = new Set(not);
    if (!style.blind && rng() < (style.echo || 0)) {
      const keys = [...new Set(others.flatMap((id) => seriesOf.get(id)))];
      if (keys.length) {
        const ids = recipes.get(pick(keys, rng)).slots[slot].filter((id) => !skip.has(id));
        if (ids.length) return pick(ids, rng);
      }
    }
    const weight = (t) => skip.has(t.id) ? 0 : style.rare ? 6 - t.common : t.common * (style.likes?.[t.category] || 1);
    return weighted(pool[slot], weight, rng).id;
  }

  function pitch(author) {
    const lines = [];
    for (let s = 0; s < 5; s++) lines.push(pull(s, author.style, lines));
    return { author: author.id, lines, original: [...lines] };
  }

  // The real series this manuscript is closest to, and which of its lines fit.
  function closest(lines) {
    let best = { key: null, count: 0, hits: [] };
    for (const [key, r] of recipes) {
      const hits = lines.map((id, s) => r.sets[s].has(id));
      const count = hits.filter(Boolean).length;
      if (count > best.count) best = { key, count, hits };
    }
    return best;
  }

  // Chance that one completely blind pitch is this series, from the same weights that pull() uses.
  function odds(key) {
    return recipes.get(key).slots.reduce((p, ids, s) => {
      const total = pool[s].reduce((n, t) => n + t.common, 0);
      return p * ids.reduce((n, id) => n + byId.get(id).common, 0) / total;
    }, 1);
  }

  const titleFactor = (title) => {
    const n = title.trim().length;
    const f = n < 12 ? 0.8 : n < 35 ? 0.95 : n < 60 ? 1.1 : n <= 110 ? 1.25 : n <= 140 ? 1.05 : 0.85;
    return f + (/[!?]/.test(title) ? 0.05 : 0);
  };

  // Everything that moves sales, as a list the player can read.
  function factors(state, ms, title) {
    const out = [];
    const tropes = ms.lines.map((id) => byId.get(id));
    const odd = tropes.filter((t) => t.common <= 2).length;
    out.push({ label: odd === 0 ? 'Nothing new in it' : odd <= 2 ? `Familiar, with ${odd === 1 ? 'one odd idea' : 'two odd ideas'}` : odd === 3 ? 'More odd than familiar' : 'Too strange for most shops', x: [0.8, 1.15, 1.3, 1, 0.75, 0.6][odd] });
    const craze = tropes.filter((t) => t.category === state.craze).length;
    const glut = tropes.filter((t) => t.category === state.glut).length;
    if (craze) out.push({ label: `Craze: ${data.categories[state.craze]}`, x: 1 + 0.4 * craze });
    if (glut) out.push({ label: `Glut: ${data.categories[state.glut]}`, x: Math.max(0.4, 1 - 0.3 * glut) });
    const old = new Set(state.books.slice(-4).flatMap((b) => b.lines));
    const again = ms.lines.filter((id) => old.has(id)).length;
    if (again) out.push({ label: 'You just printed one of these', x: 0.85 ** again });
    const near = closest(ms.lines);
    if (near.count === 5 && state.memories[near.key]) out.push({ label: 'You already published this one', x: 0.8 });
    else if (near.count >= 2) out.push({ label: near.count === 5 ? 'It is the real thing' : 'The lines belong together', x: { 2: 1.12, 3: 1.4, 4: 1.9, 5: 4 }[near.count] });
    const author = AUTHORS.find((a) => a.id === ms.author);
    if (author.skill !== 1) out.push({ label: `${author.name}'s prose`, x: author.skill });
    if (state.upgrades.includes('ad')) out.push({ label: 'Station poster', x: 1.25 });
    if (title !== undefined) out.push({ label: title.length < 35 ? 'Title too short to explain itself' : title.length > 110 ? 'Title does not fit the spine' : 'Title tells the whole plot', x: titleFactor(title) });
    return out;
  }

  const expected = (state, ms, title) => factors(state, ms, title).reduce((n, f) => n * f.x, state.readers);

  function trend(state) {
    const names = Object.keys(data.categories);
    state.craze = pick(names, rng);
    do state.glut = pick(names, rng); while (state.glut === state.craze);
  }

  function openDesk(state) {
    const seats = state.upgrades.includes('chair') ? 4 : 3;
    const bag = [...AUTHORS];
    state.desk = Array.from({ length: seats }, () => pitch(bag.splice(Math.floor(rng() * bag.length), 1)[0]));
    state.clips = state.upgrades.includes('cabinet') ? 2 : 1;
    state.ms = null;
    state.result = null;
    state.stage = 'desk';
  }

  function newGame(memories = {}) {
    const state = {
      version: 1, month: 0, cash: 2000000, readers: 3000, books: [], drawer: [], upgrades: [], loan: false,
      memories: { ...memories }, stage: 'desk',
    };
    trend(state);
    openDesk(state);
    return state;
  }

  const drawerSize = (state) => (state.upgrades.includes('cabinet') ? 6 : 3);

  function clip(state, pitchIndex, line) {
    const id = state.desk[pitchIndex].lines[line];
    if (state.clips < 1 || state.drawer.length >= drawerSize(state) || state.drawer.includes(id)) return false;
    state.drawer.push(id);
    state.clips--;
    return true;
  }

  function sign(state, i) {
    const ms = state.desk[i];
    const author = AUTHORS.find((a) => a.id === ms.author);
    if (state.cash < author.fee + PRINTS[0] * COPY_COST) return false;
    state.cash -= author.fee;
    state.ms = { ...ms, fee: author.fee, ink: state.upgrades.includes('pen') ? 5 : 3, open: null, offers: [], redrawn: [], clipped: 0 };
    state.stage = 'edit';
    return true;
  }

  // Spend one rewrite: the author comes back with three other ideas for that line.
  function rewrite(state, slot) {
    const { ms } = state;
    if (ms.ink < 1) return false;
    const others = ms.lines.filter((_, s) => s !== slot);
    const style = { echo: 0.35, likes: AUTHORS.find((a) => a.id === ms.author).style.likes };
    ms.offers = [];
    for (let n = 0; n < 3; n++) ms.offers.push(pull(slot, style, others, [ms.lines[slot], ...ms.offers]));
    ms.ink--;
    ms.open = slot;
    return true;
  }

  function take(state, id) {
    const { ms } = state;
    const offered = ms.offers.includes(id);
    const fromDrawer = !offered && state.drawer.includes(id);
    if (!offered && !fromDrawer) return false;
    const slot = SLOT_OF[byId.get(id).category];
    if (fromDrawer) { state.drawer = state.drawer.filter((x) => x !== id); ms.clipped++; }
    ms.lines[slot] = id;
    if (ms.open === slot) { ms.open = null; ms.offers = []; }
    return true;
  }

  function publish(state, title, print) {
    const { ms } = state;
    const cost = print * COPY_COST;
    if (cost > state.cash) return false;
    const demand = Math.round(expected(state, ms, title) * (0.75 + rng() * 0.5));
    const sold = Math.min(demand, print);
    const near = closest(ms.lines);
    const found = near.count === 5 && !state.memories[near.key];
    if (found) state.memories[near.key] = { title, month: state.month };
    const book = {
      title, author: ms.author, lines: ms.lines, print, sold, demand, month: state.month,
      match: near.count === 5 ? near.key : null, tail: Math.round(sold * COPY_NET * 0.4),
    };
    const backlist = state.books.reduce((n, b) => n + b.tail, 0);
    state.books.forEach((b) => { b.tail = Math.round(b.tail * 0.6); });
    state.books.push(book);
    state.result = {
      ...book, found, fee: ms.fee, printCost: cost, income: sold * COPY_NET, backlist, rent: rent(state),
      untouched: ms.lines.every((id, i) => id === ms.original[i]),
    };
    state.cash += book.sold * COPY_NET + backlist - cost - state.result.rent;
    state.readers = Math.round(state.readers + sold * 0.06);
    state.stage = 'result';
    return true;
  }

  // A month with no book still costs rent.
  function skip(state) {
    const backlist = state.books.reduce((n, b) => n + b.tail, 0);
    state.books.forEach((b) => { b.tail = Math.round(b.tail * 0.6); });
    state.cash += backlist - rent(state);
    next(state);
  }

  const rent = (state) => RENT + state.month * 60000;

  function next(state) {
    state.month++;
    const broke = PRINTS[0] * COPY_COST + 60000;
    if (state.cash < broke) {
      if (state.loan) { state.stage = 'closed'; return; }
      state.loan = true;
      state.cash += 1500000;
      state.news = 'loan';
    } else state.news = null;
    trend(state);
    openDesk(state);
    if (state.month === YEAR) state.stage = 'year';
  }

  function buy(state, id) {
    const u = UPGRADES.find((x) => x.id === id);
    if (state.upgrades.includes(id) || state.cash < u.cost) return false;
    state.cash -= u.cost;
    state.upgrades.push(id);
    if (id === 'cabinet') state.clips++;
    return true;
  }

  return { byId, pool, recipes, pull, pitch, closest, odds, factors, expected, titleFactor, newGame, clip, sign, rewrite, take, publish, skip, next, buy, rent, drawerSize };
}
