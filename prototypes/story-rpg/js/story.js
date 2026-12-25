// The story generator: reads the scripts, keeps track of one story, and works out what every choice does. No drawing here.
(() => {
  const D = G.D,
    P = G.POOL;
  const T = (G.T = {}); // every trope by id
  G.DATA.tropes.forEach(([id, name, cat, common, text, seen], n) => (T[id] = { id, name, cat, common, text, seen, n }));
  G.colour = (id) => D.RARITY[T[id].common][1];

  // ---------- reading scripts ----------
  const BOOL = /^\[(!?)([\w-]+)\]\s*/;
  G.parse = (text) => {
    const eps = [];
    let nodes = [],
      fork = null;
    for (let raw of text.split('\n')) {
      let line = raw.trim();
      if (!line) continue;
      if (line.startsWith('== ')) {
        const [n, title, preview] = line
          .slice(3)
          .split('|')
          .map((s) => s.trim());
        nodes = [];
        eps.push({ n, title, preview, nodes });
        fork = null;
        continue;
      }
      let cond = null;
      const m = line.match(BOOL);
      if (m) {
        cond = { not: !!m[1], flag: m[2] };
        line = line.slice(m[0].length);
      }
      if (line[0] === '~') {
        const [label, trope, fx, out] = line
          .slice(1)
          .split('|')
          .map((s) => s.trim());
        fork.options.push({ label, trope, fx: fx || '', out: out || '', cond });
        continue;
      }
      const add = (n) => nodes.push(cond ? { ...n, cond } : n);
      if (line[0] === '?' && line[1] === ' ') {
        fork = { op: 'fork', prompt: line.slice(2), options: [] };
        add(fork);
        if (cond) {
          fork = nodes[nodes.length - 1];
        }
        continue;
      }
      if (line.startsWith('@ ')) {
        const [to, mood] = line
          .slice(2)
          .split('|')
          .map((s) => s.trim());
        add({ op: 'place', to, mood });
      } else if (line[0] === '+') {
        const q = line.match(/^\+ (\w+) = (\w+) "(.+?)" @ (\w+) (\w)/);
        if (!q) throw new Error('Bad stage line: ' + line);
        add({ op: 'enter', id: q[1], look: q[2], name: q[3], spot: q[4], dir: q[5] });
      } else if (line.startsWith('* ')) add({ op: 'trope', id: line.slice(2).trim() });
      else if (line.startsWith('! ')) {
        const [name, ...args] = line.slice(2).trim().split(/\s+/);
        add({ op: 'cmd', name, args });
      } else if (line.startsWith('> ')) {
        const [id, spot] = line.slice(2).split(/\s+/);
        add({ op: 'walk', id, spot });
      } else if (/^x \w+$/.test(line)) add({ op: 'exit', id: line.slice(2) });
      else if (line.startsWith(': ')) add({ op: 'say', who: null, text: line.slice(2) });
      else if (/^c\d!\w+$/.test(line)) {
        const [who, kind] = line.split('!');
        add({ op: 'voice', who, kind });
      } else {
        const q = line.match(/^([\w?]+): (.*)$/);
        if (!q) throw new Error('Cannot read script line: ' + line);
        add({ op: 'say', who: q[1], text: q[2] });
      }
    }
    if (!eps.length) return nodes;
    return eps;
  };
  const cache = {};
  const scenes = (key, text) => (cache[key] = cache[key] || Object.fromEntries(G.parse(text).map((e) => [e.n, e.nodes])));
  G.arcEpisodes = (season, id) => (cache[season + id] = cache[season + id] || G.parse(G.ARCS['season' + season][id].text));
  G.events = () => scenes('event', P.event);
  G.townForks = () => scenes('town', P.town);

  // ---------- one story ----------
  const NEWNAMES = (R) => {
    const n = {};
    for (const k of ['land', 'town', 'king', 'queen', 'villain', 'rival', 'saint', 'lord', 'girl', 'elder']) n[k] = R.pick(G.NAMES[k]);
    return n;
  };
  G.newStory = (seed, save) => {
    const R = G.rng(seed),
      biomes = R.shuffle(['forest', 'snow', 'desert', 'swamp', 'blossom', 'beach', 'night', 'ruins']);
    const s = {
      seed,
      names: NEWNAMES(R),
      b: biomes,
      t: R.shuffle(['capital', 'port', 'snow', 'desert', 'elf', 'east']),
      season: 1,
      ep: 1,
      at: 0,
      arcs: [],
      title: 'Untitled Isekai Project',
      subtitle: [],
      hero: null,
      crew: [],
      active: [],
      gold: 60,
      items: { potion: 2 },
      bag: [],
      rating: 50,
      flags: {},
      seen: [],
      used: [],
      log: [],
      food: {},
      weaken: 0,
      harden: 0,
      twist: 1,
      deaths: 0,
      clock: 0,
      stats: { fights: 0, breaks: 0, forks: 0 },
      peak: 50,
      met: [],
    };
    if (save) {
      s.runNo = save.count + 1;
      s.first = !save.count;
    }
    return s;
  };
  G.member = (id, seed, lv) => {
    // a companion, ready to travel
    const c = D.CREW[id],
      R = G.rng(G.hash(id + seed)),
      [hp, mp, atk, mag, def, spd] = c.mods;
    return {
      id,
      name: R.pick(c.names),
      role: c.role,
      lv,
      xp: 0,
      el: c.el,
      mods: { hp, mp, atk, mag, def, spd },
      plus: {},
      gear: {},
      bond: 0,
      seed,
      hp: 1,
      mp: 1,
      talked: [],
    };
  };
  G.makeHero = (name, life, look) => {
    const l = D.LIFE[life],
      [hp, mp, atk, mag, def, spd] = l.mods;
    return {
      id: 'hero',
      name,
      life,
      look,
      role: l.job,
      lv: 1,
      xp: 0,
      el: l.el,
      mods: { hp, mp, atk, mag, def, spd },
      skills: [l.skill],
      pas: {},
      plus: {},
      gear: {},
      hp: 1,
      mp: 1,
      form: null,
    };
  };
  G.givePower = (s, id) => {
    const p = D.POWER[id];
    s.power = id;
    if (p.skill) s.hero.skills.push(p.skill);
    s.hero.pas = { ...(p.pas || {}) };
    if (p.pas?.bag) for (const k of ['potion', 'ether', 'noodles', 'smoke']) s.items[k] = (s.items[k] || 0) + 3;
    if (p.goddess) G.join(s, 'goddess');
  };
  G.join = (s, id) => {
    const m = G.member(id, s.seed, s.hero.lv);
    s.crew.push(m);
    s.met.push(id);
    if (s.active.length < 3) s.active.push(id);
    s.c1 = id;
    return m;
  };
  G.party = (s) => [s.hero, ...s.active.map((id) => s.crew.find((c) => c.id === id)).filter(Boolean)];
  G.crewOf = (s, id) => s.crew.find((c) => c.id === id);
  // Who speaks as c1 and c2 changes from episode to episode.
  G.casting = (s, R = G.dice) => {
    const a = R.shuffle(s.active);
    s.c1 = a[0];
    s.c2 = a[1] || null;
  };
  G.vars = (s) => {
    const c1 = G.crewOf(s, s.c1),
      c2 = G.crewOf(s, s.c2) || c1;
    return {
      ...s.names,
      hero: s.hero?.name || 'You',
      c1: c1?.name || 'a passing crow',
      c2: c2?.name || 'a passing crow',
      b1: s.b[(s.season * 2 - 2) % s.b.length],
      b2: s.b[(s.season * 2 - 1) % s.b.length],
      t1: s.t[(s.season - 1) % s.t.length],
    };
  };
  G.fill = (s, text) => {
    const v = G.vars(s);
    return text.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
  };
  G.test = (s, c) => !c || !!(s.flags[c.flag] || s.seen.includes(c.flag)) !== c.not;

  // ---------- the title gets longer whenever it can ----------
  const small = new Set([
    'a',
    'an',
    'the',
    'and',
    'but',
    'or',
    'of',
    'in',
    'on',
    'to',
    'for',
    'at',
    'by',
    'with',
    'from',
    'as',
    'is',
    'it',
    'was',
  ]);
  const titled = (t) =>
    t
      .split(' ')
      .map((w, i) => (i && small.has(w.toLowerCase()) ? w : w.replace(/^(["(“]*)([a-z])/, (m, a, b) => a + b.toUpperCase())))
      .join(' ');
  G.titleFor = (s) => {
    const R = G.rng(s.seed ^ 77),
      job = D.LIFE[s.hero.life].job,
      b = G.fill(s, G.ARCS.season1[s.arcs[0]].blurb),
      an = /^[aeiou]/.test(job) ? 'an' : 'a';
    return titled(
      R.pick([
        `I was just ${an} ${job}, but ${b}`,
        `That time ${b} (I am only ${an} ${job})`,
        `${job} in another world: ${b}`,
        `From ${job} to legend: ${b}`,
        `${b}? But I am ${an} ${job}!`,
      ]),
    );
  };

  // ---------- collecting ----------
  G.SAVVY = [
    [20, 'Reader', 'One Plot Twist an episode: throw a random trope at any choice.'],
    [60, 'Fan', 'You start every battle with 1 extra Hype.'],
    [110, 'Critic', 'Once a season, start a petition when the renewal vote fails.'],
    [170, 'Editor', 'A second Plot Twist each episode.'],
    [250, 'Producer', 'Every new story starts at 60 audience instead of 50.'],
    [400, 'The Author', 'Forks offer four choices whenever there is a fourth.'],
  ];
  G.savvy = (save) => {
    const n = Object.keys(save.book).length;
    return G.SAVVY.filter((l) => n >= l[0]).length;
  };
  // Adds a trope to the story and, if it is new, to the book.
  G.discover = (save, s, id) => {
    if (!T[id]) throw new Error('No such trope: ' + id);
    const inStory = s.seen.includes(id);
    if (inStory) return null;
    s.seen.push(id);
    const b = save.book[id],
      fresh = !b;
    save.book[id] = b ? { ...b, n: b.n + 1 } : { n: 1, s: s.title, r: s.runNo };
    if (fresh) s.fresh = (s.fresh || 0) + 1;
    s.epSeen = [...(s.epSeen || []), id];
    if (fresh) G.rate(s, { 5: 0, 4: 0, 3: 0.4, 2: 0.8, 1: 2 }[T[id].common]);
    return { ...T[id], fresh, times: save.book[id].n };
  };
  G.rate = (s, n) => {
    const was = s.rating;
    if (n > 0) n *= G.clamp(1.25 - s.rating / 80, 0.2, 1);
    /* the more people watch, the harder it is to find new ones */ s.rating = G.clamp(s.rating + n, 0, 100);
    s.peak = Math.max(s.peak, s.rating);
    return s.rating - was;
  };

  // ---------- gear ----------
  G.makeGear = (slot, quality, lv, R = G.dice, save) => {
    if (slot === 'any') slot = R.pick(['weapon', 'armour', 'charm']);
    const want = 6 - quality;
    let list = D.GEAR[slot].filter((id) => T[id].common === want);
    if (!list.length) list = [...D.GEAR[slot]].sort((a, b) => Math.abs(T[a].common - want) - Math.abs(T[b].common - want)).slice(0, 3);
    const mine = G.S?.hero
        ? new Set([...G.S.bag, ...[G.S.hero, ...G.S.crew].flatMap((m) => Object.values(m.gear))].filter(Boolean).map((g) => g.id))
        : new Set(),
      other = list.filter((id) => !mine.has(id));
    if (other.length) list = other; // no two of the same in one bag
    const unknown = save ? list.filter((id) => !save.book[id]) : [];
    const id = R.pick(unknown.length ? unknown : list),
      k = (0.55 + quality * 0.15) * (1 + lv * 0.02),
      st = {};
    if (slot === 'weapon') {
      const main = R.pick(['atk', 'mag', 'both']);
      if (main !== 'mag') st.atk = Math.round((2.6 + lv * 0.68) * k * (main === 'both' ? 0.85 : 1.1));
      if (main !== 'atk') st.mag = Math.round((2.6 + lv * 0.68) * k * (main === 'both' ? 0.85 : 1.1));
    }
    if (slot === 'armour') {
      st.def = Math.round((1.8 + lv * 0.5) * k);
      st.hp = Math.round((8 + lv * 3.4) * k);
    }
    if (slot === 'charm') {
      const a = R.pick(['spd', 'mp', 'mag', 'atk']);
      st[a] = Math.round((a === 'mp' ? 6 + lv : 1.5 + lv * 0.32) * k);
    }
    const g = { slot, id, name: T[id].name, q: quality, st, lv: Math.round(lv) };
    if (quality >= 4 || slot === 'charm') {
      const p = R.pick(Object.keys(D.PERK)),
        base = D.PERK[p][1];
      g.perk = [p, ['hype', 'guts'].includes(p) ? base : Math.round(base * (0.6 + quality * 0.15))];
    }
    return g;
  };
  G.gearText = (g) =>
    [
      ...Object.entries(g.st).map(([k, v]) => `+${v} ${G.STAT[k]}`),
      ...(g.perk ? [D.PERK[g.perk[0]][0].replace('{n}', g.perk[1])] : []),
    ].join(', ');
  G.STAT = { hp: 'health', mp: 'mana', atk: 'attack', mag: 'magic', def: 'defence', spd: 'speed' };
  G.gearScore = (m, g) => {
    if (!g) return 0;
    let n = 0;
    for (const k in g.st)
      n +=
        g.st[k] *
        ({ hp: 0.22, mp: 0.3 }[k] ?? (k === 'atk' || k === 'mag' ? (m.mods[k] >= m.mods[k === 'atk' ? 'mag' : 'atk'] ? 1.3 : 0.4) : 0.9));
    return n + (g.perk ? 3 : 0);
  };
  // Puts the best gear on everyone who is travelling.
  G.autoEquip = (s) => {
    const all = [...s.bag];
    for (const m of [s.hero, ...s.crew])
      for (const k in m.gear)
        if (m.gear[k]) {
          all.push(m.gear[k]);
          m.gear[k] = null;
        }
    for (const slot of ['weapon', 'armour', 'charm'])
      for (const m of [...G.party(s), ...s.crew.filter((c) => !s.active.includes(c.id))]) {
        const best = all.filter((g) => g.slot === slot).sort((a, b) => G.gearScore(m, b) - G.gearScore(m, a))[0];
        if (best) {
          m.gear[slot] = best;
          all.splice(all.indexOf(best), 1);
        }
      }
    s.bag = all;
  };

  // ---------- what a choice does ----------
  // Returns the gains as [{ text, kind }] and any fight it starts.
  G.apply = (s, fx, save) => {
    const gains = [],
      out = { gains, fight: null, form: null },
      add = (text, kind = 'good') => gains.push({ text, kind }),
      lv = G.levelOf(s);
    for (const tok of fx.split(/\s+/).filter(Boolean)) {
      let m;
      if ((m = tok.match(/^stat:(\w+)([+-]\d+)$/))) {
        const n = Math.round(+m[2] * (m[1] === 'hp' ? 1 : 1));
        s.hero.plus[m[1]] = (s.hero.plus[m[1]] || 0) + n;
        add(`${n > 0 ? '+' : ''}${n} ${G.STAT[m[1]]}`, 'stat');
      } else if ((m = tok.match(/^rating([+-]\d+)$/))) {
        const d = G.rate(s, +m[1]);
        add(`${d >= 0 ? '+' : ''}${Math.round(d) || +m[1]} audience`, 'rating');
      } else if ((m = tok.match(/^gold([+-]\d+)$/))) {
        const n = Math.round(+m[1] * (+m[1] > 0 ? 0.8 + s.season * 0.35 : 1)),
          was = s.gold;
        s.gold = Math.max(0, s.gold + n);
        add(`${s.gold - was >= 0 ? '+' : ''}${s.gold - was} gold`, 'gold');
      } else if ((m = tok.match(/^item:(\w+)\+(\d+)$/))) {
        s.items[m[1]] = (s.items[m[1]] || 0) + +m[2];
        add(`${D.ITEM[m[1]].name} ×${m[2]}`, 'item');
        out.item = m[1];
      } else if ((m = tok.match(/^gear:(\w+):(\d)$/))) {
        const g = G.makeGear(m[1], +m[2], lv, G.dice, save);
        s.bag.push(g);
        out.gear = g;
        add(g.name, 'gear');
      } else if ((m = tok.match(/^flag:(\w+)$/))) s.flags[m[1]] = 1;
      else if ((m = tok.match(/^bond\+(\d)$/))) {
        const c = G.crewOf(s, s.c1);
        if (c) {
          G.bond(s, c, +m[1]);
          add(`${c.name} likes you more`, 'bond');
        } else add(`+${Math.round(G.rate(s, 3))} audience`, 'rating');
      } else if (tok === 'weaken') {
        s.weaken++;
        add('The boss gets weaker', 'good');
      } else if (tok === 'harden') {
        s.harden++;
        add('The boss gets stronger', 'bad');
      } else if (tok === 'heal') {
        G.rest(s);
        add('Everyone is rested', 'good');
      } else if ((m = tok.match(/^form:(\w+)$/))) {
        out.form = m[1];
        G.setForm(s, m[1]);
      } else if ((m = tok.match(/^fight:(\w+)$/))) out.fight = m[1];
      else throw new Error('Unknown effect: ' + tok);
    }
    return out;
  };
  G.rest = (s) => {
    for (const m of [s.hero, ...s.crew]) {
      m.hp = 1;
      m.mp = 1;
    }
  };
  G.setForm = (s, f) => {
    s.hero.form = f === 'human' ? null : f;
  };
  G.BOND = [0, 3, 7, 12]; // points needed for each level of friendship
  G.bond = (s, c, n) => {
    const was = c.bond;
    c.pts = (c.pts || 0) + n;
    c.bond = G.BOND.filter((b) => c.pts >= b).length - 1;
    return c.bond > was;
  };
  // What a fork card is allowed to say about its effect before it is picked.
  G.hint = (fx) => {
    const kinds = {
      stat: 'Strength',
      rating: 'Audience',
      gold: 'Gold',
      item: 'Items',
      gear: 'Gear',
      bond: 'Friendship',
      weaken: 'Helps with the boss',
      harden: 'Angers the boss',
      heal: 'Rest',
      form: 'A new body',
      fight: 'A fight',
    };
    const out = [];
    for (const t of fx.split(/\s+/)) {
      let k = t.match(/^[a-z]+/)?.[0];
      if (k === 'gold' && t[4] === '-') {
        out.push('Costs gold');
        continue;
      }
      if (k === 'stat') {
        out.push('+ ' + G.STAT[t.slice(5).match(/^\w+/)[0].replace(/\d/g, '')]);
        continue;
      }
      if (kinds[k]) out.push(kinds[k]);
    }
    return [...new Set(out)];
  };

  G.levelOf = (s) => 1 + (s.season - 1) * 7 + (s.ep - 1) * 1.75;
  G.gainXp = (s, xp) => {
    const ups = [];
    for (const m of [s.hero, ...s.crew]) {
      const on = m.id === 'hero' || s.active.includes(m.id),
        pk = G.perks(m);
      m.xp += xp * (on ? 1 : 0.8) * (m.pas?.xp || 1) * (1 + ((m.gear.charm?.perk?.[0] === 'xp' ? m.gear.charm.perk[1] : 0) || 0) / 100);
      void pk;
      while (m.xp >= G.xpFor(m.lv)) {
        const before = G.skillsOf(m);
        m.xp -= G.xpFor(m.lv);
        m.lv++;
        ups.push({ m, lv: m.lv, learned: G.skillsOf(m).filter((x) => !before.includes(x)) });
      }
    }
    return ups;
  };

  // ---------- what the viewers want this week ----------
  G.makeWish = (s, nodes, save, R = G.dice) => {
    const has = (name) => nodes.some((n) => n.op === 'cmd' && n.name === name),
      old = s.wishes || (s.wishes = []);
    const list = P.wish.filter(
        ([id, , , , need]) => !old.slice(-6).includes(id) && (!need || (need === 'savvy' ? G.savvy(save) > 0 : has(need))),
      ),
      w = R.pick(list);
    old.push(w[0]);
    s.wish = { id: w[0], need: w[1], n: 0 };
  };
  G.wishInfo = (s) => {
    const w = s.wish && P.wish.find((q) => q[0] === s.wish.id);
    return w && { want: w[2], how: w[3], n: Math.min(s.wish.n, w[1]), need: w[1], done: s.wish.n >= w[1] };
  };
  G.wish = (s, id, n = 1) => {
    const w = s?.wish;
    if (!w || w.id !== id || w.n >= w.need) return false;
    w.n += n;
    if (w.n < w.need) return false;
    s.stats.wishes = (s.stats.wishes || 0) + 1;
    w.paid = Math.max(1, Math.round(G.rate(s, 11)));
    return true;
  };

  // ---------- the season vote ----------
  // The first story anybody plays has kinder odds, so that most people get to see a second season.
  G.chance = (s) => (s.rating >= 80 ? 1 : G.clamp((s.rating - 22) / 55, s.first && s.season === 1 && s.rating >= 35 ? 0.8 : 0.05, 0.95));
  G.DRIFT = 13; // how much interest is lost between episodes
  // The real series this story ended up closest to, by shared tropes.
  let sizes;
  G.closest = (s) => {
    if (!sizes) {
      sizes = G.DATA.works.map(() => 0);
      for (const t of Object.values(T)) t.seen.forEach((w) => sizes[w]++);
    }
    const hit = G.DATA.works.map(() => []);
    for (const id of s.seen) for (const w of T[id].seen) hit[w].push(id);
    return hit
      .map((h, w) => ({ title: G.DATA.works[w], shared: h, score: h.length < 2 ? 0 : h.length / Math.sqrt(sizes[w] + 6) }))
      .sort((a, b) => b.score - a.score)[0];
  };
  G.reviews = (s, R = G.dice) => {
    const pool = s.rating >= 68 ? P.good : s.rating >= 42 ? P.mid : P.bad,
      other = s.rating >= 55 ? P.good : P.bad;
    return [
      ...R.shuffle(pool).slice(0, 2),
      R.pick(other.filter((r) => !pool.includes(r)).length ? other.filter((r) => !pool.includes(r)) : P.mid),
    ];
  };
  G.nextArc = (s, save, season) => {
    const ids = Object.keys(G.ARCS['season' + season]),
      seen = save.arcs || {};
    const min = Math.min(...ids.map((i) => seen[i] || 0)),
      list = ids.filter((i) => (seen[i] || 0) === min);
    return G.rng(s.seed + season * 31).pick(list);
  };
})();
