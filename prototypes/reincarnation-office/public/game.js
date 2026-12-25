// The office rules, with no drawing in them, so that the tests and the odds check can run them too.

export const BOXES = [
  { id: 'how', name: 'Manner of arrival', subs: ['arrival'] },
  { id: 'who', name: 'Status in next life', subs: ['heroes', 'bodies', 'villainess-starting-positions'] },
  { id: 'gift', name: 'Special allowance', subs: ['powers', 'system-windows-and-numbers', 'system-levels-and-growth', 'system-classes-nobody-respects', 'making-inventions-from-home'] },
  { id: 'with', name: 'Assigned company', subs: ['companions', 'villainess-dukes-and-other-leading-men', 'villainess-heroines-and-rivals'] },
  { id: 'where', name: 'Place of posting', subs: ['places', 'system-dungeons'] },
  { id: 'plot', name: 'Expected events', subs: ['beats', 'villains', 'endings', 'villainess-plot-machinery', 'villainess-children-and-family', 'making'] },
];

export const RECREATED = 5; // boxes that must match before a life counts as an existing story
export const PULL = 8;      // minutes per pull
export const FILING = 12;   // minutes to file a form
export const OPEN = 9 * 60;
export const CLOSE = 17 * 60;
export const QUOTA = 4;

// How often a slip comes from the same drawer as something already on the form.
const STICK = 0.09;
// Slips that appear in a precedent file are reprinted more often than the rest.
const REPRINT = 2;

const inSubs = (...keys) => (t) => keys.some((k) => t.sub === k || t.category === k);

export const WISHES = {
  animals: { text: 'Animal companions', test: inSubs('companions-animal-companions') },
  rest: { text: 'A quiet life', test: inSubs('making-the-slow-life', 'beats-building-a-life') },
  food: { text: 'Good food', test: inSubs('making-food-that-changes-everything', 'places-shops-inns-and-eateries') },
  inhuman: { text: 'Not to be human again', test: inSubs('bodies-reborn-as-a-monster', 'bodies-reborn-as-an-object') },
  love: { text: 'A romance', test: inSubs('companions-love-interests', 'villainess-dukes-and-other-leading-men', 'beats-romance-in-motion') },
  family: { text: 'A family', test: inSubs('companions-found-family', 'villainess-children-and-family') },
  magic: { text: 'Real magic', test: inSubs('powers-magic') },
  payback: { text: 'To win an argument', test: inSubs('beats-turning-the-tables') },
  school: { text: 'To finish school', test: inSubs('places-schools') },
  castle: { text: 'A large house', test: inSubs('places-castles-and-grand-houses') },
  game: { text: 'To live in a game', test: inSubs('arrival-into-the-game', 'system-windows-and-numbers', 'system-levels-and-growth') },
  book: { text: 'To live in a story', test: inSubs('arrival-into-the-story') },
  cheat: { text: 'An unfair advantage', test: inSubs('powers-signature-cheats') },
  outdoors: { text: 'Fresh air', test: inSubs('places-wilderness') },
  staff: { text: 'Someone else to do the work', test: inSubs('companions-followers-and-staff') },
  home: { text: 'A way back', test: inSubs('endings-the-way-back', 'arrival-doors-wells-and-mirrors') },
};

// "bars" marks a slip that breaks the notice. "needs" must be true of the finished form.
export const NOTICES = [
  { id: 'none', title: 'No special notices', text: 'Fill in all six boxes. Try to give people what they asked for.' },
  { id: 'fleet', title: 'Truck fleet off the road', text: 'The trucks have failed their inspection. Do not issue any death by traffic today.', bars: inSubs('arrival-killed-by-traffic') },
  { id: 'livestock', title: 'Livestock and furniture full', text: 'We have run out of room. Nobody may be reborn as a monster or an object today.', bars: inSubs('bodies-reborn-as-a-monster', 'bodies-reborn-as-an-object') },
  { id: 'lords', title: 'Demon lords on leave', text: 'It is their annual conference. Do not issue any demon lords today.', bars: inSubs('villains-demon-lords') },
  { id: 'wish', title: 'Customer satisfaction day', text: 'An inspector is counting smiles. Every form must include what the applicant asked for.', needs: (form, wish) => form.some((t) => WISHES[wish].test(t)) },
  { id: 'worn', title: 'Worn-out slips', text: 'The public has noticed that we repeat ourselves. Do not issue any slip marked "Everywhere".', bars: (t) => t.common === 5 },
  { id: 'cheats', title: 'Budget freeze', text: 'The next world has complained about balance. Do not issue any signature cheats today.', bars: inSubs('powers-signature-cheats') },
  { id: 'rare', title: 'Clear the back shelf', text: 'Every form must include at least one slip marked "One of a kind".', needs: (form) => form.some((t) => t.common === 1) },
  { id: 'schools', title: 'School holidays', text: 'All magic academies are closed. Do not post anyone to a school today.', bars: inSubs('places-schools') },
];
export const noticeFor = (day) => NOTICES[day < 5 ? day : 1 + ((day * 5 + 1) % (NOTICES.length - 1))];

export const SUPPLIES = [
  { id: 'tray', name: 'Wider slip tray', price: 700, text: 'Each pull gives four slips instead of three.' },
  { id: 'jam', name: 'Sticky drawer', price: 600, text: 'Slips from a file already on your form turn up more often.' },
  { id: 'oil', name: 'Machine oil', price: 500, text: 'A pull takes 6 minutes instead of 8.' },
  { id: 'fluid', name: 'Correction fluid', price: 400, text: 'Clear one stamped box on each form.' },
];

export const COMMON = ['', 'One of a kind', 'Rare', 'Regular', 'Frequent', 'Everywhere'];

export class Office {
  constructor(data) {
    this.slips = new Map(data.slips.map((s) => [s.id, s]));
    this.stories = data.stories;
    this.files = new Map(); // slip id -> stories it counts towards
    for (const s of data.stories) for (const ids of Object.values(s.boxes)) for (const id of ids) {
      if (!this.files.has(id)) this.files.set(id, []);
      this.files.get(id).push(s);
    }
    this.pools = {};
    for (const b of BOXES) {
      const pool = data.slips.filter((s) => s.box === b.id).map((s) => ({ s, w: this.files.has(s.id) ? REPRINT : 1 }));
      this.pools[b.id] = { pool, total: pool.reduce((n, x) => n + x.w, 0) };
    }
  }

  // form is { boxId: slipId }. Best match first.
  matches(form) {
    const count = new Map();
    for (const id of Object.values(form)) for (const s of this.files.get(id) || []) count.set(s, (count.get(s) || 0) + 1);
    return [...count].map(([story, n]) => ({ story, n })).sort((a, b) => b.n - a.n || a.story.no.localeCompare(b.story.no));
  }

  pull(form, box, { size = 3, sticky = false, rng = Math.random } = {}) {
    const others = { ...form };
    delete others[box];
    const live = this.matches(others).map((m) => ({ s: m.story, w: m.n ** 2 }));
    const liveTotal = live.reduce((n, x) => n + x.w, 0);
    const pick = (list, total) => {
      let r = rng() * total;
      for (const x of list) if ((r -= x.w) < 0) return x.s;
      return list[list.length - 1].s;
    };
    const out = new Set();
    for (let tries = 0; out.size < size && tries < 200; tries++) {
      if (live.length && tries < size && rng() < STICK * (sticky ? 1.5 : 1)) {
        const ids = pick(live, liveTotal).boxes[box];
        out.add(ids[Math.floor(rng() * ids.length)]);
      } else out.add(pick(this.pools[box].pool, this.pools[box].total).id);
    }
    return [...out].sort(() => rng() - 0.5);
  }

  // What a finished form earns.
  settle(form, wish, notice, seen) {
    const slips = Object.values(form).map((id) => this.slips.get(id));
    const top = this.matches(form)[0];
    const lines = [{ text: 'Form filed', amount: 100 }];
    const granted = slips.some((t) => WISHES[wish].test(t));
    if (granted) lines.push({ text: `Request granted: ${WISHES[wish].text.toLowerCase()}`, amount: 60 });
    const broken = (notice.bars && slips.some(notice.bars)) || (notice.needs && !notice.needs(slips, wish));
    if (broken) lines.push({ text: `Fine: ${notice.title.toLowerCase()}`, amount: -80 });
    const story = top && top.n >= RECREATED ? top.story : null;
    if (story) lines.push(seen.includes(story.key)
      ? { text: 'Existing story, already in your cabinet', amount: 100 }
      : { text: top.n === 6 ? 'Existing story, all six boxes' : 'Existing story found', amount: top.n === 6 ? 450 : 300 });
    else if (top && top.n === 4) lines.push({ text: 'Suspiciously familiar, four boxes', amount: 40 });
    return { lines, total: lines.reduce((n, l) => n + l.amount, 0), story, n: top ? top.n : 0, closest: top ? top.story : null, broken, granted };
  }
}
