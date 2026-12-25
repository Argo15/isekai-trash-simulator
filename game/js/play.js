// Puts a story on stage: scenes, walking about, campfires and towns.
(() => {
  const D = G.D,
    W = G.W,
    UI = G.UI,
    P = G.POOL;
  const Play = (G.Play = {}),
    st = (Play.stage = { map: null, cast: {}, hero: null, pals: [] });
  const R = () => G.dice,
    wait = UI.wait;

  // ---------- who is on stage ----------
  const formArt = {
    slime: () => ({ px: G.MONSTER.slime(0x60a8f0), s: 1, squash: 0.09 }),
    wolf: () => ({ px: G.MONSTER.wolf(0xc8d0e8), s: 1 }),
    spider: () => ({ px: G.MONSTER.spider(0x9078c0), s: 0.9 }),
    mimic: () => ({ px: G.MONSTER.mimic(), s: 0.95, squash: 0.06 }),
  };
  Play.heroArt = (s) => {
    const h = s.hero,
      f = h.form;
    if (formArt[f]) return formArt[f]();
    if (f === 'goblin' || f === 'skeleton') return { look: { ...G.look(f, s.seed), weapon: h.look.weapon }, s: 0.86 };
    return { look: G.dressHero(h.look, s.season) };
  };
  Play.art = (s, m) => {
    if (m.id === 'hero') return Play.heroArt(s);
    const c = D.CREW[m.id];
    if (c.look) return { look: G.crewLook(m.id, m.seed), s: c.s || 1 };
    return { px: G.MONSTER[c.creature](c.cc), s: c.cs };
  };
  Play.face = (s, m) => {
    const a = Play.art(s, m);
    return a.look ? { look: a.look } : { px: a.px };
  };
  Play.spawn = (art, x, z, dir) =>
    art.look
      ? W.person(art.look, x, z, dir, { s: art.s || 1 })
      : W.creature(art.px, x, z, dir, { s: art.s || 1, squash: art.squash, fly: art.fly });
  const crewSpeaker = (s, id) => {
    const c = G.crewOf(s, id);
    return c && { name: c.name, ...Play.face(s, c) };
  };

  const STAND = {
    throne: [12, 10.6, 'u'],
    dark: [12, 10.6, 'u'],
    inn: [11.4, 9.6, 'u'],
    hall: [10.9, 11.4, 'u'],
    library: [8.9, 11.2, 'u'],
    cell: [8, 8.8, 'u'],
    white: [13, 12.2, 'u'],
    tokyo: [24.5, 15.6, 'r'],
    classroom: [10, 8.4, 'u'],
  };
  const standFor = (map, to) => {
    const k = STAND[to];
    if (k) return { x: k[0], z: k[1], dir: k[2] };
    if (to.startsWith('town')) return { x: 20.6, z: 20.9, dir: 'u' };
    const c = map.spots.center;
    return { x: c.x - 1.9, z: c.z + 0.3, dir: 'r' };
  };
  const GAP = {
    side: [
      [-1.25, 0.35],
      [-2.5, 0.05],
      [-3.6, 0.5],
    ],
    u: [
      [-1.3, 0.3],
      [1.3, 0.3],
      [-2.55, 0.6],
    ],
    r: [
      [-1.15, -0.6],
      [-1.25, 0.75],
      [-2.4, 0.1],
    ],
    l: [
      [1.15, -0.6],
      [1.25, 0.75],
      [2.4, 0.1],
    ],
    d: [
      [-1.15, -0.4],
      [1.15, -0.4],
      [0, -0.9],
    ],
  };
  Play.party = (x, z, dir, gap = GAP[dir]) => {
    // puts everyone on the current map
    const s = G.S;
    st.hero?.remove();
    st.pals.forEach((p) => p.remove());
    if (!s.hero) {
      st.hero = null;
      st.pals = [];
      return;
    }
    st.hero = Play.spawn(Play.heroArt(s), x, z, dir);
    const taken = [[x, z]];
    st.pals = s.active.map((id, i) => {
      const q = roomNear(x, z, gap[i], taken);
      taken.push(q);
      const a = Play.spawn(Play.art(s, G.crewOf(s, id)), q[0], q[1], dir);
      a.id = id;
      return a;
    });
    st.trail = [];
  };
  const free = (x, z) => !st.map.free || st.map.free(x, z);
  const roomNear = (x, z, [dx, dz], taken) => {
    // the wanted place, or the closest one with room to stand
    let best = [x + dx, z + dz],
      score = 1e9;
    for (let i = 0; i < 81; i++) {
      const ox = ((i % 9) - 4) * 0.7,
        oz = (Math.floor(i / 9) - 4) * 0.5,
        px = i === 40 ? x + dx : x + ox,
        pz = i === 40 ? z + dz : z + oz;
      if (!free(px, pz) || taken.some((t) => Math.hypot(t[0] - px, (t[1] - pz) * 0.8) < 0.85)) continue;
      const q = Math.hypot(px - x - dx, pz - z - dz);
      if (q < score) {
        score = q;
        best = [px, pz];
      }
    }
    return best;
  };
  const spotOf = (map, name) => {
    const s = map.spots,
      q = s[name];
    if (q) return q;
    const c = s.square || s.center || s.cross || { x: map.w / 2, z: map.d / 2 };
    if (name === 'left') return { x: c.x - 2.8, z: c.z };
    if (name === 'right') return { x: c.x + 2.8, z: c.z };
    return c;
  };

  // ---------- changing scene ----------
  const lantern = (map) => {
    if (!G.MOOD[map.mood]?.lamps || map.lantern) return;
    map.lantern = { x: 0, y: 2.4, z: 0, c: 0xffdcb0, i: 17, r: 9, glow: 0, flick: 1 };
    map.lamps.push(map.lantern);
  };
  const setMap = (map, mood) => {
    if (st.map && st.map !== map) W.drop(st.map);
    st.map = map;
    st.cast = {};
    st.hero = null;
    st.pals = [];
    st.markers = [];
    if (mood) map.mood = mood;
    lantern(map);
    if (!map.group) W.make(map);
    if (map.lantern)
      map.live.push({
        fn: () => {
          const h = st.hero;
          if (h) {
            map.lantern.x = h.x;
            map.lantern.z = h.z + 1;
          }
        },
      });
    W.show(map);
    W.blur = 1;
  };
  Play.place = async (to, mood, o = {}) => {
    const s = G.S;
    if (!o.cut) await UI.fade(1);
    UI.hush();
    const map = G.maps.byName(to, G.hash(to + s.seed + s.season * 7 + (o.salt || '')));
    if (mood) map.mood = mood;
    setMap(map);
    s.stage = { kind: 'place', to, mood };
    s.cast = [];
    const p = standFor(map, to);
    if (!o.empty) Play.party(p.x, p.z, p.dir, /^(hall|library|town)/.test(to) ? GAP.side : undefined);
    const cz = p.dir === 'u' ? p.z - 0.9 : p.z + 0.4;
    W.look(p.dir === 'r' ? p.x + 1.6 : to.startsWith('town') ? p.x + 0.7 : p.x, cz);
    Object.assign(W.cam, { dist: 20.5, pitch: 0.48, yaw: 0, fov: 26, range: 5 });
    st.home = { ...W.cam };
    W.cam.dist = 23;
    W.want = { ...st.home };
    G.Au.scene(to, map.mood);
    if (!o.dark) await UI.fade(0, 0.6);
  };
  Play.enter = (n) => {
    const s = G.S,
      p = n.at || spotOf(st.map, n.spot);
    st.cast[n.id]?.remove();
    const look = n.look === 'maid' || G.LOOKS[n.look] ? G.look(n.look, s.seed) : null;
    if (!look) throw new Error('No look called ' + n.look);
    const a = W.person(look, p.x, p.z, n.dir, { s: look.s || 1 });
    a.name = G.fill(s, n.name);
    a.flash(0.8);
    st.cast[n.id] = a;
    (s.known = s.known || {})[n.id] = { name: n.name, look: n.look };
    if (!s.cast.some((c) => c.id === n.id)) s.cast.push(n);
  };
  Play.exit = (id) => {
    st.cast[id]?.remove();
    delete st.cast[id];
    G.S.cast = G.S.cast.filter((c) => c.id !== id);
  };
  const focusOn = (a) => {
    if (!st.home || !a) return;
    const h = st.hero || a;
    W.want = { ...st.home, x: G.lerp(st.home.x, (a.x + h.x) / 2, 0.55), z: G.lerp(st.home.z, (a.z + h.z) / 2 + 0.6, 0.4), dist: 18.6 };
  };
  Play.unfocus = () => {
    if (st.home) W.want = { ...st.home };
  };

  // ---------- speaking ----------
  const unsaid = (pool) => {
    const s = G.S,
      said = (s.said = s.said || []),
      left = pool.filter((l) => !said.includes(l)),
      l = R().pick(left.length ? left : pool);
    said.push(l);
    return l;
  }; // a line this story has not used yet
  const hop = (a) => {
    if (a && a.hop === 0) a.vy = 2.4;
  };
  Play.say = async (who, text, kind) => {
    const s = G.S;
    text = G.fill(s, text);
    void kind;
    if (!who) {
      Play.unfocus();
      return UI.say({ text });
    }
    if (who === '???') return UI.say({ name: '???', text });
    if (who === 'hero') {
      hop(st.hero);
      return UI.say({ name: s.hero.name, ...Play.face(s, s.hero), text });
    }
    if (who === 'c1' || who === 'c2') {
      const id = who === 'c1' ? s.c1 : s.c2;
      if (!id) return;
      const a = st.pals.find((p) => p.id === id);
      hop(a);
      if (text[0] === '(') return UI.say({ text: text.slice(1, -1) });
      return UI.say({ ...crewSpeaker(s, id), text });
    }
    let a = st.cast[who];
    if (!a && st.speaker) return UI.say({ ...st.speaker, text });
    if (!a && s.known?.[who] && st.hero) {
      // they were in an earlier scene: here they come
      const h = st.hero,
        [x, z] = roomNear(h.x, h.z, h.dir === 'u' ? [0.6, -1.9] : [2.3, 0], [[h.x, h.z], ...st.pals.map((p) => [p.x, p.z])]),
        k = s.known[who];
      Play.enter({ id: who, name: k.name, look: k.look, dir: h.dir === 'u' ? 'd' : 'l', at: { x, z } });
      a = st.cast[who];
    }
    if (!a) return UI.say({ name: '???', text });
    hop(a);
    focusOn(a);
    return UI.say({ name: a.name, look: a.look, text });
  };
  Play.voice = async (who, kind) => {
    const s = G.S,
      id = who === 'c1' ? s.c1 : who === 'c2' ? s.c2 : who,
      c = G.crewOf(s, id);
    if (!c) return;
    const all = D.CREW[id].v[kind];
    s.said = s.said || [];
    const left = all.filter((l) => !s.said.includes(l)),
      line = R().pick(left.length ? left : all);
    if (!left.length && (kind === 'shock' || kind === 'worry')) return;
    s.said.push(line);
    const a = st.pals.find((p) => p.id === id);
    hop(a);
    if (kind === 'shock' && a) {
      W.burst(a.x, a.y + 2.1, a.z, 0xffe080, 5, { speed: 1.5 });
    }
    await UI.say({ name: c.name, ...Play.face(s, c), text: G.fill(s, line) });
  };
  Play.trope = (id) => {
    const s = G.S,
      t = G.discover(G.save, s, id);
    if (!t) return;
    if (t.fresh && t.common <= 2) Play.wish('rare');
    UI.toast(t);
    G.react?.('trope', t);
    UI.hud();
    return t;
  };

  // ---------- what the viewers asked for ----------
  Play.wish = (id) => {
    const s = G.S,
      before = s.wish?.n;
    if (G.wish(s, id)) {
      UI.note(`The viewers got what they wanted: +${s.wish.paid} audience`, 'rating');
      G.Au.sfx('cheer');
      UI.live(R().pick(['THANK YOU', 'they listened??', 'we did it chat', 'finally']), { big: 1 });
    }
    if (s.wish?.n !== before) {
      UI.hud(!document.querySelector('#fight'));
      G.Fight.wish?.();
    }
  };

  // ---------- forks ----------
  Play.twist = async () => {
    // anything in the whole catalogue can turn up here
    const s = G.S;
    s.twist--;
    Play.wish('twist');
    const unseen = Object.values(G.T).filter((t) => !G.save.book[t.id]),
      list = unseen.length ? unseen : Object.values(G.T),
      t = R().weighted(list.map((x) => [x, { 1: 1.6, 2: 1.4, 3: 1, 4: 0.8, 5: 0.6 }[x.common]])),
      prize = {
        5: 'gold+60 rating+2',
        4: 'item:potion+2 rating+3',
        3: `stat:${R().pick(['atk', 'mag', 'def', 'spd'])}+3 rating+4`,
        2: `gear:any:4 rating+5`,
        1: 'gear:any:5 rating+8 stat:atk+3 stat:mag+3',
      }[t.common];
    G.Au.sfx('gacha');
    UI.flash();
    W.shake = 0.8;
    await UI.say({
      text: R().pick([
        'The writers leave the room. The door closes. There is shouting.',
        'Somewhere, a pair of dice hits a table, and rolls off it.',
        'The page you are standing on is torn out. Another one is taped in.',
        'A very tired person in another world says "Fine. FINE. What if..."',
      ]),
    });
    await UI.say({ name: 'Plot twist', text: `${t.name}! ${t.text}` });
    Play.trope(t.id);
    G.react?.('twist');
    UI.gains(G.apply(s, prize, G.save).gains);
    Play.refresh();
  };
  Play.fork = async (n) => {
    const s = G.S;
    let list = n.options.filter((o) => G.test(s, o.cond));
    const want = G.savvy(G.save) >= 6 ? 4 : 3;
    if (list.length > want) {
      const keep =
        n.pick ||
        G.rng(s.seed + G.hash(n.prompt))
          .shuffle(list)
          .slice(0, want);
      list = list.filter((o) => keep.includes(o));
    }
    if (n.prompt) {
      talkLine(G.fill(s, n.prompt));
    }
    const cost = (o) => {
      const m = o.fx.match(/gold-(\d+)/);
      return m ? +m[1] : 0;
    };
    const i = await UI.fork(
      G.fill(s, n.prompt),
      list.map((o) => ({
        label: G.fill(s, o.label),
        trope: o.trope,
        hint: G.hint(o.fx),
        note: cost(o) > s.gold ? 'You cannot really afford this' : '',
      })),
      { twist: s.twist > 0 && G.savvy(G.save) >= 1 ? s.twist : 0 },
    );
    s.stats.forks++;
    if (i === 'twist') {
      await Play.twist();
      return { fight: null };
    }
    const o = list[i];
    UI.hush();
    s.log.push([s.season, s.ep, G.fill(s, n.prompt), G.fill(s, o.label), o.trope]);
    if (o.out) await Play.say(null, o.out);
    Play.trope(o.trope);
    const r = G.apply(s, o.fx, G.save);
    UI.gains(r.gains);
    if (r.gains.length) G.Au.sfx('gain');
    if (r.gear) Play.showGear(r.gear);
    if (r.form) await Play.transform();
    UI.hud();
    G.react?.('fork', o);
    return r;
  };
  const talkLine = () => UI.hush();
  Play.showGear = (g) => {
    if (g.q < 4) return;
    const t = G.discover(G.save, G.S, g.id);
    if (t) UI.toast(t);
  };
  Play.transform = async () => {
    const h = st.hero;
    G.Au.sfx('magic');
    W.burst(h.x, h.y + 1, h.z, [0xffffff, 0x90e0ff, 0xc0a0ff], 40, { speed: 5 });
    UI.flash();
    const { x, z, dir } = h;
    await wait(0.3);
    Play.party(x, z, dir);
  };
  Play.refresh = () => {
    const h = st.hero;
    if (h) {
      const { x, z, dir } = h;
      Play.party(x, z, dir);
    }
    UI.hud();
  };

  // ---------- commands ----------
  Play.cmd = {
    async rune() {
      const h = st.hero;
      G.Au.sfx('magic');
      for (let i = 0; i < 3; i++) {
        W.burst(h.x, h.y + 0.2, h.z, [0x90c0ff, 0xe0f0ff, 0xc0a0ff], 24, { speed: 3, up: 5, g: 2 });
        W.shape('ring', h.x, h.y + 0.9, h.z, 0xa0c8ff, { s: 3 + i, grow: 1.4, life: 0.6 });
        await wait(0.25);
      }
    },
    async flash() {
      UI.flash();
      G.Au.sfx('flash');
      await wait(0.5);
    },
    async shake() {
      W.shake = 1.6;
      G.Au.sfx('thud');
      await wait(0.5);
    },
    async fade() {
      await UI.fade(1, 1);
      await wait(0.6);
    },
    async truck() {
      const h = st.hero,
        z = h.z + 0.1;
      G.Au.sfx('horn');
      await UI.fade(0, 0.01);
      const t = W.creature(G.MONSTER.truck(), h.x + 17, z, 'l', { s: 1.25, squash: 0.01, glow: 0.35 });
      const from = t.x;
      W.shake = 0.6;
      G.spend(1);
      if (!G.bot)
        await new Promise((r) =>
          W.fx({
            life: 0.85,
            step: (k) => {
              t.x = G.lerp(from, h.x + 1.2, k * k);
              W.shake = Math.max(W.shake, k);
            },
            end: r,
          }),
        );
      G.Au.sfx('crash');
      UI.flash(0xffffff, 3);
      await UI.fade(1, 0.12, 0xffffff);
      t.remove();
      await wait(0.9);
      G.W.u().fadeColor.value.set(0xffffff);
    },
    async center(id) {
      const a = st.cast[id];
      if (a) {
        focusOn(a);
        a.vy = 2;
      }
    },
    async place(to) {
      await Play.place(to);
    },
    async music(name) {
      G.Au.play(name);
    },
    async form(f) {
      G.setForm(G.S, f);
      await Play.transform();
    },
    async explore(b) {
      await Play.explore(G.fill(G.S, b));
    },
    async roam() {
      await Play.roam();
    },
    async choosealy() {
      await Play.chooseAlly(3);
    },
    async joinrandom() {
      const s = G.S,
        left = Object.keys(D.CREW).filter((c) => !D.CREW[c].special && !s.crew.some((m) => m.id === c));
      if (!left.length) return;
      const fresh = left.filter((c) => !G.save.crew?.[c]);
      await Play.recruit(R().pick(fresh.length ? fresh : left), true);
    },
    async fight(id) {
      await Play.boss(id);
    },
    async ending() {
      await G.Flow.ending();
    },
  };
  Play.chooseAlly = async (n) => {
    const s = G.S,
      left = Object.keys(D.CREW).filter((c) => !D.CREW[c].special && !s.crew.some((m) => m.id === c)),
      g = G.rng(s.seed + s.season * 100 + s.ep),
      fresh = g.shuffle(left.filter((c) => !G.save.crew?.[c])),
      old = g.shuffle(left.filter((c) => G.save.crew?.[c])),
      list = g.shuffle([...fresh.slice(0, 2), ...old, ...fresh.slice(2)].slice(0, n));
    const pal = s.oldFriend && left.includes(s.oldFriend.id) ? s.oldFriend.id : null;
    if (pal) {
      if (!list.includes(pal)) list[list.length - 1] = pal;
    }
    const i = await UI.fork(
      'Who do you help?',
      list.map((c) => ({
        label: c === pal ? `Somebody who looks like ${s.oldFriend.name}. They do not know you. They wave anyway.` : P.meet[c],
        trope: D.CREW[c].trope,
        hint: [G.cap(D.CREW[c].role)],
      })),
    );
    const got = list[typeof i === 'number' ? i : 0];
    await Play.recruit(got);
    if (got === pal) {
      const m = G.crewOf(s, got);
      m.name = s.oldFriend.name;
      G.bond(s, m, 7);
      s.oldFriend = null;
      UI.note(`${m.name} feels as if you had met before`, 'bond');
    }
  };
  Play.recruit = async (id, sudden) => {
    const s = G.S,
      h = st.hero,
      m = G.join(s, id),
      sit = s.active.includes(id);
    G.save.crew = { ...(G.save.crew || {}), [id]: 1 };
    UI.hush();
    if (sudden) await UI.say({ text: G.fill(s, P.meet[id]) });
    const a = Play.spawn(Play.art(s, m), h.x + (h.dir === 'r' ? 2.4 : 1.2), h.z + (h.dir === 'r' ? 0 : -1.4), 'l');
    a.id = id;
    a.flash(1);
    a.vy = 3;
    W.burst(a.x, a.y + 1, a.z, [0xffffff, G.D.EL[m.el][1]], 18);
    G.Au.sfx('join');
    await UI.say({ name: m.name, ...Play.face(s, m), text: G.fill(s, R().pick(D.CREW[id].v.join)) });
    Play.trope(D.CREW[id].trope);
    UI.note(`${m.name} the ${m.role} joins you`, 'bond');
    if (!sit) UI.note('Your party is full. Change it from the menu.', '');
    a.remove();
    if (sit) {
      const { x, z, dir } = h;
      Play.party(x, z, dir);
    }
    G.react?.('join', m);
    void sudden;
  };

  // ---------- walking ----------
  const px = (rows, pal) => {
    const p = new G.Px(rows[0].length, rows.length);
    rows.forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c !== '.') p.set(x, y, pal[c]);
      }),
    );
    return p;
  };
  const MARK = () =>
    px(['.kkkkk.', 'kwwwwwk', 'kwwrwwk', 'kwwrwwk', 'kwwrwwk', 'kwwwwwk', 'kwwrwwk', 'kwwwwwk', '.kkwkk.', '...k...'], {
      k: 0x3a2830,
      w: 0xfff4d8,
      r: 0xd84838,
    });
  const mark = (x, z, up) => W.creature(MARK(), x, z, 'r', { fly: up ?? 1.9, noShade: 1, glow: 0.55, s: 1.1, squash: 0 });

  const grid = (map, a, b) => {
    // shortest way round the scenery, for tapping to walk
    const w = map.w,
      d = map.d,
      key = (x, z) => z * w + x,
      sx = Math.floor(a.x),
      sz = Math.floor(a.z);
    let gx = Math.floor(b[0]),
      gz = Math.floor(b[1]);
    if (!map.free(gx + 0.5, gz + 0.5)) {
      let best = 1e9,
        bx = gx,
        bz = gz;
      for (let z = gz - 5; z <= gz + 5; z++)
        for (let x = gx - 5; x <= gx + 5; x++)
          if (map.free(x + 0.5, z + 0.5)) {
            const q = (x - gx) ** 2 + (z - gz) ** 2;
            if (q < best) {
              best = q;
              bx = x;
              bz = z;
            }
          }
      gx = bx;
      gz = bz;
    }
    const from = new Map([[key(sx, sz), -1]]);
    let q = [[sx, sz]];
    while (q.length) {
      const nx = [];
      for (const [x, z] of q) {
        if (x === gx && z === gz) {
          const path = [];
          let k = key(x, z);
          while (k !== -1) {
            path.push([(k % w) + 0.5, Math.floor(k / w) + 0.5]);
            k = from.get(k);
          }
          path.reverse();
          path.shift();
          if (path.length && map.free(b[0], b[1])) path[path.length - 1] = [b[0], b[1]];
          return path;
        }
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ]) {
          const X = x + dx,
            Z = z + dz,
            k = key(X, Z);
          if (X < 0 || Z < 0 || X >= w || Z >= d || from.has(k) || !map.free(X + 0.5, Z + 0.5)) continue;
          if (dx && dz && (!map.free(x + dx + 0.5, z + 0.5) || !map.free(x + 0.5, z + dz + 0.5))) continue;
          from.set(k, key(x, z));
          nx.push([X, Z]);
        }
      }
      q = nx;
    }
    return null;
  };
  // things: [{ x, z, r, label, act, auto, gone }], foes: roaming monsters. Resolves when something calls stop().
  Play.walk = (o) =>
    new Promise((resolve) => {
      const map = st.map,
        h = st.hero;
      let busy = false,
        path = null,
        want = null,
        over = false;
      st.trail = [];
      const things = (st.things = o.things),
        foes = (st.foes = o.foes || []);
      UI.hint('');
      const stop = (v) => {
        if (over) return;
        over = true;
        G.leave = null;
        G.frame = null;
        off();
        UI.hint('');
        W.canvas.onpointerdown = null;
        h.walk = false;
        st.pals.forEach((p) => (p.walk = false));
        resolve(v);
      };
      const doing = async (fn) => {
        if (busy || over) return;
        busy = true;
        h.walk = false;
        st.pals.forEach((p) => (p.walk = false));
        UI.hint('');
        path = null;
        want = null;
        try {
          await fn(stop);
        } catch (e) {
          console.error(e);
          if (G.bot) G.bot.crash(e);
        }
        busy = false;
        UI.hush();
        UI.hud();
        if (!over && st.map === map) follow(1);
      };
      const near = () =>
        things
          .filter((t) => !t.gone && Math.hypot(t.x - st.hero.x, (t.z - st.hero.z) * 1.1) < (t.r || 1.5))
          .sort((a, b) => Math.hypot(a.x - st.hero.x, a.z - st.hero.z) - Math.hypot(b.x - st.hero.x, b.z - st.hero.z))[0];
      const off = UI.push((a) => {
        if (busy) return false;
        if (a === 'ok') {
          const t = near();
          if (t && t.act) {
            G.Au.sfx('pick');
            doing((s) => t.act(s, t));
          }
          return true;
        }
        if (a === 'menu' || a === 'back') {
          doing(() => G.Menu.open());
          return true;
        }
        if (a === 'book') {
          doing(() => G.Menu.open('book'));
          return true;
        }
        return ['up', 'down', 'left', 'right'].includes(a);
      });
      const follow = (k) => {
        const t = (st.home = {
          x: st.hero.x + (st.hero.dir === 'r' ? 0.9 : st.hero.dir === 'l' ? -0.9 : 0),
          z: st.hero.z - 0.5,
          y: W.height(map, st.hero.x, st.hero.z),
          dist: 19.5,
          pitch: 0.5,
          yaw: 0,
          fov: 26,
          range: 4.8,
        });
        if (k === 1) W.want = t;
      };
      W.canvas.onpointerdown = (e) => {
        if (busy) return;
        const b = W.canvas.getBoundingClientRect(),
          p = W.pick(e.clientX - b.left, e.clientY - b.top);
        if (!p) return;
        const t = things
          .filter((q) => !q.gone && q.act)
          .map((q) => {
            const [sx, sy] = W.screen(q.x, W.height(map, q.x, q.z) + (q.up ?? 0.9), q.z);
            return [q, Math.hypot(sx - (e.clientX - b.left), sy - (e.clientY - b.top))];
          })
          .filter((q) => q[1] < 52)
          .sort((a, c) => a[1] - c[1])[0];
        if (t && near() === t[0]) {
          doing((s) => t[0].act(s, t[0]));
          return;
        }
        want = t ? t[0] : null;
        path = grid(map, st.hero, t ? [t[0].x, t[0].z + 0.6] : p);
      };
      G.leave = () => stop('quit');
      follow(1);
      const can = (x, z) =>
        map.free(x - 0.28, z - 0.12) && map.free(x + 0.28, z - 0.12) && map.free(x - 0.28, z + 0.2) && map.free(x + 0.28, z + 0.2);
      G.frame = (dt) => {
        const hero = st.hero;
        if (busy || over || !hero) return;
        let dx = 0,
          dz = 0;
        const k = UI.held;
        if (k.has('left')) dx--;
        if (k.has('right')) dx++;
        if (k.has('up')) dz--;
        if (k.has('down')) dz++;
        if (dx || dz) {
          path = null;
          want = null;
        }
        const sp = 5.1 * dt;
        if (path?.length) {
          const [tx, tz] = path[0];
          let ax = tx - hero.x,
            az = tz - hero.z,
            L = Math.hypot(ax, az);
          if (L < 0.18) {
            path.shift();
            if (!path.length && want) {
              const t = want;
              want = null;
              if (near() === t || Math.hypot(t.x - hero.x, t.z - hero.z) < 2) {
                doing((s) => t.act(s, t));
                return;
              }
            }
          } else {
            dx = ax / L;
            dz = az / L;
          }
        } else {
          const L = Math.hypot(dx, dz);
          if (L) {
            dx /= L;
            dz /= L;
          }
        }
        const moved = dx || dz;
        hero.walk = !!moved;
        if (moved) {
          G.clock += dt;
          const nx = hero.x + dx * sp,
            nz = hero.z + dz * sp;
          let ok = false;
          if (can(nx, hero.z)) {
            hero.x = nx;
            ok = true;
          }
          if (can(hero.x, nz)) {
            hero.z = nz;
            ok = true;
          }
          if (!ok && path) path.shift();
          hero.dir = Math.abs(dx) > Math.abs(dz) * 0.9 ? (dx > 0 ? 'r' : 'l') : dz > 0 ? 'd' : 'u';
          const tr = st.trail,
            q = tr[0];
          if (!q || Math.hypot(q[0] - hero.x, q[1] - hero.z) > 0.12) {
            tr.unshift([hero.x, hero.z]);
            tr.length = Math.min(tr.length, 60);
          }
          follow(1);
        }
        st.pals.forEach((p, i) => {
          const q = st.trail[(i + 1) * 9 - 1];
          if (!q) {
            p.walk = false;
            return;
          }
          const ax = q[0] - p.x,
            az = q[1] - p.z,
            L = Math.hypot(ax, az),
            s2 = Math.min(L, sp * (L > 1.5 ? 1.5 : 1.05));
          p.walk = L > 0.12 && (moved || L > 0.3);
          if (p.walk) {
            p.x += (ax / L) * s2;
            p.z += (az / L) * s2;
            p.dir = Math.abs(ax) > Math.abs(az) * 0.9 ? (ax > 0 ? 'r' : 'l') : az > 0 ? 'd' : 'u';
          }
        });
        for (const f of foes)
          if (!f.gone && f.step(dt, hero)) {
            doing((s) => f.fight(s));
            return;
          }
        const auto = things.find((t) => !t.gone && t.auto && Math.hypot(t.x - hero.x, (t.z - hero.z) * 0.8) < (t.r || 1.5));
        if (auto) {
          doing((s) => auto.act(s, auto));
          return;
        }
        const t = near();
        UI.hint(t?.act ? t.label : '');
        o.tick?.(dt, hero);
      };
      if (G.bot)
        G.bot.walk({
          things,
          foes,
          stop,
          over: () => over,
          doing: async (t) => {
            G.spend(Math.hypot(t.x - st.hero.x, t.z - st.hero.z) / 5.1 + 1);
            st.hero.x = t.x;
            st.hero.z = t.z + 0.4;
            await t.act(stop, t);
          },
          hit: async (f) => {
            G.spend(2);
            await f.fight(stop);
          },
        });
    });

  // ---------- the wild ----------
  Play.explore = async (biome) => {
    const s = G.S,
      seed = G.hash(biome + s.seed + s.season * 10 + s.ep),
      g = G.rng(seed + 5),
      lv = G.levelOf(s);
    await UI.fade(1);
    UI.hush();
    G.Au.sfx('step');
    const map = G.maps.field(biome, seed, { len: 54, pockets: 4 }),
      sp = map.spots;
    map.props.push({ k: 'tent', x: sp.camp.x - 1.9, z: sp.camp.z - 2.3 }, { k: 'fire', x: sp.camp.x, z: sp.camp.z - 0.9 });
    map.lamps.push({ x: sp.camp.x, y: 1, z: sp.camp.z - 0.4, c: 0xff9848, i: 13, r: 8, flick: 1 });
    setMap(map);
    s.stage = { kind: 'field', biome, seed };
    s.cast = [];
    Play.party(sp.start.x, sp.start.z, 'r');
    W.look(sp.start.x + 1, sp.start.z - 0.5);
    Object.assign(W.cam, { dist: 24, pitch: 0.5, fov: 26, range: 4.8, yaw: 0 });
    st.home = { ...W.cam, dist: 19.5 };
    W.want = st.home;
    s.goal = `${G.cap(map.name)}: find the way through`;
    UI.hud();
    G.Au.scene('field:' + biome, map.mood);
    await UI.fade(0, 0.6);
    UI.place(map.name);
    const things = [],
      foes = [],
      pk = g.shuffle(sp.pockets),
      used = s.used;
    // two chests and two scenes in the side pockets
    pk.forEach((p, i) => {
      if (i < 2) {
        const a = W.creature(G.ART.chest(), p.x, p.z, 'r', { squash: 0, noShade: 1 }),
          q = g.weighted([
            [2, 3],
            [3, 4],
            [4, 2],
            [5, 0.6],
          ]);
        things.push({
          x: p.x,
          z: p.z,
          label: 'Open the chest',
          r: 1.7,
          async act(stop, t) {
            t.gone = true;
            a.remove();
            Play.wish('chest');
            W.creature(G.ART.chestOpen(), p.x, p.z, 'r', { squash: 0, noShade: 1 });
            G.Au.sfx('chest');
            W.burst(p.x, 1, p.z, [0xffe080, 0xffffff], 18);
            if (i === 0) {
              const it = G.makeGear('any', q, lv, G.dice, G.save);
              s.bag.push(it);
              await UI.say({ text: `Inside the chest: ${it.name}. ${G.cap(G.gearText(it))}.` });
              Play.showGear(it);
              if (G.save.opts.equip !== false) G.autoEquip(s);
            } else {
              const k = R().pick(['potion', 'potion', 'ether', 'feather', 'drink', 'noodles', 'smoke']),
                n = k === 'potion' ? 2 : 1,
                gold = Math.round(20 + lv * 5);
              s.items[k] = (s.items[k] || 0) + n;
              s.gold += gold;
              await UI.say({
                text: `Inside the chest: ${gold} gold and ${n === 1 ? 'a' : 'two'} ${D.ITEM[k].name}${n > 1 ? 's' : ''}. ${unsaid(P.chest)}`,
              });
              Play.trope('respawning-loot');
            }
          },
        });
        return;
      }
      const all = Object.keys(G.events()).filter(
          (id) => !used.includes(id) && (s.active.length || !/c1|c2/.test(JSON.stringify(G.events()[id]))),
        ),
        fresh = all.filter((id) => !(G.save.events || {})[id]),
        id = g.pick(fresh.length ? fresh : all);
      if (!id) return;
      used.push(id);
      (G.save.events = G.save.events || {})[id] = 1;
      const a = mark(p.x, p.z, 0.5);
      things.push({
        x: p.x,
        z: p.z,
        r: 1.7,
        label: 'Look closer',
        async act(stop, t) {
          t.gone = true;
          a.remove();
          await Play.run(G.events()[id]);
          Play.wish('event');
        },
      });
    });
    // the campfire
    things.push({
      x: sp.camp.x,
      z: sp.camp.z - 0.4,
      r: 2.1,
      label: 'Rest at the campfire',
      async act(stop, t) {
        t.gone = true;
        await Play.camp(sp.camp);
      },
    });
    // monsters that wander about
    const pool = D.FOES[biome],
      n = 4;
    for (let i = 0; i < n; i++) {
      const at = sp.path((i + 0.6) / n),
        id = g.pick(pool),
        count = 1 + (s.active.length > 0 ? g.int(0, 1) : 0) + (s.active.length > 1 && g.chance(0.6) ? 1 : 0),
        list = [id];
      while (list.length < count) list.push(g.chance(0.5) ? id : g.pick(pool));
      foes.push(Play.roamer(map, at.x + 1.5, at.z, id, list, biome));
    }
    // the far end
    things.push({
      x: sp.boss.x - 0.8,
      z: sp.boss.z,
      r: 1.5,
      auto: 1,
      boss: 1,
      label: 'Go on',
      async act(stop) {
        stop('boss');
      },
    });
    await Play.walk({ things, foes, map });
    foes.forEach((f) => f.a.remove());
    if (st.map === map && st.hero) {
      st.home = { ...W.cam, x: st.hero.x + 1.7, z: st.hero.z - 0.4, dist: 18.5 };
      W.want = { ...st.home };
    }
    s.goal = '';
  };
  Play.roamer = (map, x, z, id, list, biome) => {
    const f = D.FOE[id],
      opt = f[10] || {},
      sprite = G.spriteOf(f[1], opt, id),
      a = sprite.look
        ? W.person(sprite.look, x, z, 'l', { s: (sprite.s || 1) * (opt.cs || 1) })
        : W.creature(sprite.px, x, z, 'l', { s: (opt.cs || 1) * 0.92, fly: opt.fly });
    let tx = x,
      tz = z,
      t = 0,
      alert = 0,
      still = 0;
    const o = { a, x, z, list, gone: false };
    o.step = (dt, hero) => {
      o.x = a.x;
      o.z = a.z;
      if (still > 0) {
        still -= dt;
        a.walk = false;
        return false;
      }
      const dx = hero.x - a.x,
        dz = hero.z - a.z,
        L = Math.hypot(dx, dz);
      const facing = a.dir === 'r' ? dx > 0 : a.dir === 'l' ? dx < 0 : a.dir === 'u' ? dz < 0 : dz > 0;
      if (L < 4.4 && facing && !alert) {
        alert = 3.4;
        a.vy = 3;
        G.Au.sfx('alert');
        W.burst(a.x, a.y + 2, a.z, 0xff6050, 4, { speed: 1 });
      }
      if (alert > 0) {
        alert -= dt;
        if (alert <= 0) alert = 0;
        tx = hero.x;
        tz = hero.z;
      } else if ((t -= dt) < 0) {
        t = R().range(1.2, 3);
        tx = x + R().range(-3.4, 3.4);
        tz = z + R().range(-1.6, 1.6);
      }
      const ex = tx - a.x,
        ez = tz - a.z,
        M = Math.hypot(ex, ez),
        v = (alert ? 3.5 : 1.3) * dt;
      a.walk = M > 0.15;
      if (M > 0.15) {
        const nx = a.x + (ex / M) * v,
          nz = a.z + (ez / M) * v;
        if (map.free(nx, a.z)) a.x = nx;
        if (map.free(a.x, nz)) a.z = nz;
        a.dir = Math.abs(ex) > Math.abs(ez) * 0.8 || !a.look ? (ex > 0 ? 'r' : 'l') : ez > 0 ? 'd' : 'u';
      }
      if (L < 0.85) {
        o.sneak = !facing && !alert;
        return true;
      }
      return false;
    };
    o.fight = async () => {
      const r = await Play.fight({ foes: list.map((q) => ({ id: q })), biome, sneak: o.sneak });
      if (r === 'win') {
        o.gone = true;
        a.remove();
      } else {
        still = 3.5;
        alert = 0;
      }
    };
    return o;
  };

  // ---------- fights ----------
  const biomeOf = (stage) =>
    stage.biome ||
    { throne: 'castle', dark: 'castle', hall: 'castle', inn: 'ruins', library: 'dungeon', cell: 'dungeon', white: 'sky', tokyo: 'glitch' }[
      stage.to
    ] ||
    stage.to
      .split(':')[1]
      .replace(/^(starter|capital|village|academy)$/, 'meadow')
      .replace(/^port$/, 'beach')
      .replace(/^demon$/, 'castle')
      .replace(/^elf$/, 'forest')
      .replace(/^east$/, 'blossom')
      .replace(/^ruinedTokyo$/, 'ruins');
  Play.fight = async (o) => {
    // returns win, fled or lose. Losing rewinds: the hero wakes up just before it.
    const s = G.S;
    UI.hud(false);
    UI.hush();
    const lv = G.levelOf(s) + (o.up || 0) + (o.boss ? 0.6 : 0) - (s.active.length ? 0 : 0.6);
    let tries = 0,
      r;
    while (true) {
      r = await G.Fight.run({
        ...o,
        lv,
        tries,
        weaken: o.boss ? s.weaken : 0,
        harden: o.boss ? s.harden : 0,
        biome: o.biome || biomeOf(s.stage),
        mood: st.map.mood,
      });
      if (r.result !== 'lose') break;
      tries++;
      s.deaths++;
      G.save.deaths = (G.save.deaths || 0) + 1;
      G.rate(s, -5);
      G.rest(s);
      G.Au.play('sad');
      await UI.fade(1, 0.8, 0x000000);
      const first = !s.seen.includes('return-by-death');
      await UI.say({
        text: first
          ? 'You die. It is much quieter than you expected.'
          : R().pick([
              'You die. You are getting quite good at it.',
              'Again, the dark. Again, the smell of apples.',
              'You die. Somewhere, a counter goes up by one.',
            ]),
      });
      await UI.say({
        text: first
          ? 'And then you are standing exactly where you stood a minute ago, and everybody is alive, and nobody remembers it but you.'
          : 'You open your eyes. It is a minute ago. This time you know where the first hit comes from.',
      });
      Play.trope('return-by-death');
      G.react?.('death');
    }
    s.stats.fights++;
    if (o.boss) {
      s.weaken = 0;
      s.harden = 0;
      s.food = {};
    }
    await Play.back();
    UI.hud();
    G.Au.scene(s.stage.kind === 'field' ? 'field:' + s.stage.biome : s.stage.to, st.map.mood);
    return r.result === 'win' ? 'win' : 'fled';
  };
  Play.back = async () => {
    W.show(st.map);
    Object.assign(W.cam, st.home);
    W.want = { ...st.home };
    await UI.fade(0, 0.35);
  };
  Play.boss = async (id) => {
    const s = G.S,
      b = D.BOSS[id],
      h = st.hero,
      art = G.spriteOf(b.sprite, { cc: b.cc, copy: Play.heroArt(s).look || s.hero.look }, s.seed);
    let a = Object.values(st.cast).find((c) => b.sprite === '@' + c.lookId),
      side = h.dir === 'u' ? [0, -4] : [3.6, 0];
    void a;
    G.Au.play('tension');
    a = Play.spawn(
      { ...art, s: (art.s || 1) * Math.min(b.cs || 1, 1.5), fly: b.fly },
      h.x + side[0],
      h.z + side[1],
      h.dir === 'u' ? 'd' : 'l',
    );
    a.flash(1);
    W.shake = 0.8;
    G.Au.sfx('thud');
    W.want = { ...W.cam, ...st.home, x: h.x + side[0] * 0.5, z: h.z + side[1] * 0.5 - 0.3, dist: 17 };
    const name = G.fill(s, b.name);
    for (const l of b.say || [])
      await UI.say(/^\(.*\)$/.test(l) ? { text: G.fill(s, l.slice(1, -1)) } : { name, look: art.look, px: art.px, text: G.fill(s, l) });
    UI.hush();
    Play.trope(b.trope);
    await Play.fight({ boss: id, foes: [{ boss: id, name }], art });
    a.remove();
    if (b.tell) Play.trope(b.tell);
    G.save.bosses = { ...(G.save.bosses || {}), [id]: 1 };
  };

  // ---------- campfire ----------
  Play.camp = async (at) => {
    const s = G.S,
      h = st.hero;
    await UI.fade(1);
    const was = st.map.mood;
    W.mood('night');
    G.Au.play('camp');
    const glow = { x: at.x, y: 1.5, z: at.z + 1.6, c: 0xffa860, i: 15, r: 7, glow: 0, flick: 1 };
    st.map.lamps.push(glow);
    const seats = [
        [-2.3, 0.5, 'r'],
        [2.2, 0.4, 'l'],
        [-1.5, 1.5, 'r'],
        [1.4, 1.6, 'l'],
      ],
      all = [h, ...st.pals];
    all.forEach((a, i) => {
      const [dx, dz, dir] = seats[i];
      a.x = at.x + dx;
      a.z = at.z - 0.9 + dz;
      a.dir = dir;
      a.walk = false;
    });
    st.home = { ...W.cam, x: at.x, z: at.z - 0.5, dist: 15.5, pitch: 0.42, range: 4, y: 0 };
    Object.assign(W.cam, st.home, { dist: 18 });
    W.want = { ...st.home };
    st.trail = [];
    await UI.fade(0, 0.8);
    Play.wish('camp');
    if (!s.seen.includes('camping-gear-haul')) Play.trope('camping-gear-haul');
    // cook
    const chef = s.hero.life === 'professional-chef',
      foods = R().shuffle(D.FOOD).slice(0, 3),
      i = await UI.fork(
        'What is for dinner?',
        foods.map((f) => ({ label: G.T[f[0]].name, trope: f[0], hint: [f[2]] })),
      ),
      f = foods[typeof i === 'number' ? i : 0];
    s.food = {};
    for (const k in f[1]) s.food[k] = f[1][k] * (chef ? 1.5 : 1);
    if (f[1].wild) s.food = R().pick([{ atk: 0.25 }, { mag: 0.25 }, { hp: 0.3 }, { spd: -0.2, atk: 0.2 }, { def: 0.3 }]);
    const eater = s.active.length ? R().pick(s.active) : null;
    if (eater) await Play.dinner(eater);
    else await UI.say({ text: 'You eat alone. It is good. You look round for somebody to tell.' });
    Play.trope(f[0]);
    UI.note(`Dinner: ${f[1].wild ? 'something happened' : f[2]} until the boss is beaten`, 'good');
    // talk to somebody
    const crew = s.active.map((id) => G.crewOf(s, id));
    if (crew.length) {
      const j = await UI.fork(
          'The others are getting sleepy. Who do you sit next to?',
          crew.map((c) => ({
            label: c.name,
            hint: [
              `Friendship ${'♥'.repeat(c.bond)}${'♡'.repeat(3 - c.bond)}`,
              D.CREW[c.id].camp[c.talked.length] ? 'Has something to tell you' : 'Good company',
            ],
          })),
        ),
        c = crew[typeof j === 'number' ? j : 0];
      await Play.heart(c);
    }
    G.rest(s);
    await UI.fade(1, 0.6);
    st.map.lamps = st.map.lamps.filter((l) => l !== glow);
    G.Au.sfx('heal');
    W.mood(was);
    Play.party(at.x + 1.6, at.z + 0.6, 'r');
    st.home = null;
    W.look(at.x + 2, at.z);
    Object.assign(W.cam, { dist: 19.5, pitch: 0.5, range: 4.8 });
    await UI.fade(0, 0.8);
    UI.note('Everybody is rested and healed', 'good');
    G.Au.scene('field:' + s.stage.biome, was);
  };
  Play.dinner = async (id) => {
    const s = G.S,
      c = G.crewOf(s, id),
      mine = D.CREW[id].v.hungry.some((l) => !s.said?.includes(l));
    if (mine) return Play.voice(id, 'hungry');
    await UI.say({ text: unsaid(P.dinner).replaceAll('{c1}', c.name) });
  };
  // A scene from a companion's own story. Three each, in order.
  Play.heart = async (c) => {
    const s = G.S,
      list = D.CREW[c.id].camp,
      known = G.save.hearts?.[c.id] || 0,
      n = c.talked.length,
      scene = list[n];
    if (!scene) {
      await UI.say({ text: unsaid(P.sit).replaceAll('{who}', c.name) });
      if (G.bond(s, c, 1)) UI.note(`${c.name}: friendship ${c.bond}`, 'bond');
      return;
    }
    void known;
    c.talked.push(n);
    let mine = false;
    for (const l of scene) {
      if (l[0] === '*') {
        Play.trope(l.slice(1));
        continue;
      }
      if (l[0] === '(') {
        await UI.say({ text: G.fill(s, l.slice(1, -1)) });
        continue;
      }
      mine = !mine;
      const a = mine ? st.pals.find((p) => p.id === c.id) : st.hero;
      hop(a);
      await UI.say(
        mine
          ? { name: c.name, ...Play.face(s, c), text: G.fill(s, l) }
          : { name: s.hero.name, ...Play.face(s, s.hero), text: G.fill(s, l) },
      );
    }
    G.save.hearts = { ...(G.save.hearts || {}), [c.id]: Math.max(known, n + 1) };
    const before = G.skillsOf(c).length;
    G.bond(s, c, 3);
    const a = st.pals.find((p) => p.id === c.id);
    if (a) W.shape('heart', a.x, a.y + 2.3, a.z, 0xff7090, { s: 0.8, rise: 0.8, life: 1 });
    G.Au.sfx('bond');
    UI.note(`Friendship with ${c.name}: ${'♥'.repeat(c.bond)}`, 'bond');
    if (G.skillsOf(c).length > before) UI.note(`${c.name} learns ${D.SKILL[D.CREW[c.id].skills[3]][0]}`, 'good');
    G.rate(s, 2);
    G.react?.('bond');
  };

  // ---------- towns ----------
  Play.roam = async () => {
    const s = G.S;
    if (!s.stage.to?.startsWith('town')) return;
    UI.hush();
    const map = st.map,
      g = G.rng(s.seed + s.season * 50 + s.ep),
      things = [],
      sp = map.spots;
    s.goal = 'Look around town, then leave to the east';
    UI.hud();
    const locals = g.shuffle(P.locals.filter((l) => !s.met.includes(l[0]))),
      fresh = locals.filter((l) => !G.save.book[l[0]]),
      picks = fresh.slice(0, 1),
      spots = g.shuffle(sp.npc);
    let chat = g.shuffle(P.chatter);
    for (let i = 0; i < 5; i++) {
      const p = spots[i],
        who = picks[i],
        look = who ? who[1] : g.pick(['villager', 'villagerf', 'merchant', 'granny', 'kid', 'catf', 'elder', 'guard']),
        lk = G.look(look, s.seed + i),
        a = W.person(lk, p.x, p.z, g.pick(['d', 'l', 'r']), { s: lk.s || 1 }),
        name = who ? G.T[who[0]].name : g.pick(['Townsperson', 'Somebody busy', 'A local', 'Passer-by']);
      if (who) s.met.push(who[0]);
      let met = 0;
      things.push({
        x: p.x,
        z: p.z,
        r: 1.5,
        label: 'Talk',
        bot: i < 3,
        async act() {
          if (!met++) Play.wish('chat');
          a.faceTo(st.hero.x, st.hero.z);
          hop(a);
          await UI.say({ name: who ? '???' : name, look: a.look, text: G.fill(s, who ? who[2] : chat.pop() || 'Lovely weather.') });
          if (who) Play.trope(who[0]);
        },
      });
    }
    const forks = Object.keys(G.townForks()).filter(
      (id) => !s.used.includes('t:' + id) && (s.active.length || !/c1|c2/.test(JSON.stringify(G.townForks()[id]))),
    );
    if (forks.length) {
      const id = g.pick(forks),
        p = spots[5],
        lk = G.look(id === 'guild' ? 'guildgirl' : g.pick(['noble', 'villager', 'granny', 'merchant']), s.seed),
        a = W.person(lk, p.x, p.z, 'd', { s: lk.s || 1 }),
        m = mark(p.x, p.z, 2.1);
      s.used.push('t:' + id);
      things.push({
        x: p.x,
        z: p.z,
        r: 1.6,
        label: 'Talk',
        bot: 1,
        async act(stop, t) {
          t.gone = true;
          m.remove();
          a.faceTo(st.hero.x, st.hero.z);
          st.speaker = { name: id === 'guild' ? 'Receptionist' : id === 'lost' ? 'An Old Woman' : 'Somebody Loud', look: a.look };
          await Play.run(G.townForks()[id]);
          st.speaker = null;
        },
      });
    }
    const door = (kind, label, act) => {
      const d = sp.doors.find((q) => q.kind === kind);
      if (d) things.push({ x: d.x, z: d.z, r: 1.35, label, bot: kind === 'shop', act });
    };
    door('shop', 'Go into the shop', () => G.Menu.shop());
    door('smith', 'Go into the smithy', () => G.Menu.smith());
    door('inn', 'Go into the inn', () => G.Menu.inn());
    door('guild', 'Look at the guild board', (stop, t) => G.Menu.bounty(t));
    things.push({
      x: sp.exit.x,
      z: sp.exit.z,
      r: 1.7,
      label: 'Leave town',
      exit: 1,
      async act(stop) {
        stop('exit');
      },
    });
    mark(sp.exit.x, sp.exit.z, 1.2);
    UI.place(
      map.name === 'ruinedTokyo'
        ? 'Tokyo, a long time later'
        : s.names.town && map.town === 'starter'
          ? s.names.town
          : TOWNS[map.town] || 'Town',
    );
    G.Au.scene(s.stage.to, map.mood);
    await Play.walk({ things, map });
    s.goal = '';
    UI.hud();
  };
  const TOWNS = {
    capital: 'The royal capital',
    port: 'The harbour town',
    snow: 'The snowbound town',
    desert: 'The caravan town',
    demon: 'The demon town',
    elf: 'The elf village',
    east: 'The eastern province',
    academy: 'The academy',
    village: 'Your village',
    starter: 'The first town',
  };

  // ---------- running a script ----------
  Play.run = async (nodes, o = {}) => {
    const s = G.S;
    for (let i = o.from || 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (o.save && (n.op === 'place' || (n.op === 'cmd' && ['explore', 'roam', 'fight', 'choosealy', 'joinrandom'].includes(n.name)))) {
        s.at = i;
        G.store();
      }
      if (G.quit) return 'quit';
      if (!G.test(s, n.cond)) continue;
      if (n.op === 'place') await Play.place(G.fill(s, n.to), n.mood);
      else if (n.op === 'enter') Play.enter(n);
      else if (n.op === 'exit') Play.exit(n.id);
      else if (n.op === 'trope') Play.trope(n.id);
      else if (n.op === 'say') await Play.say(n.who, n.text);
      else if (n.op === 'voice') await Play.voice(n.who, n.kind);
      else if (n.op === 'fork') {
        const r = await Play.fork(n);
        if (r.fight) await Play.fight({ foes: [{ id: r.fight }, ...(s.active.length > 1 ? [{ id: r.fight }] : [])] });
      } else if (n.op === 'cmd') {
        UI.hush();
        if (!Play.cmd[n.name]) throw new Error('No command ' + n.name);
        await Play.cmd[n.name](...n.args.map((a) => G.fill(s, a)));
      }
      if (G.quit) return 'quit';
    }
    UI.hush();
    return 'done';
  };
  // Sets the stage again after loading a save.
  Play.restore = async () => {
    const s = G.S,
      g = s.stage;
    if (!g) return;
    const cast = [...(s.cast || [])];
    if (g.kind === 'field') {
      const map = G.maps.field(g.biome, g.seed, { len: 54, pockets: 4 });
      setMap(map);
      const b = map.spots.boss;
      Play.party(b.x - 0.8, b.z, 'r');
      W.look(b.x + 0.9, b.z - 0.4);
      Object.assign(W.cam, { dist: 18.5, pitch: 0.5, fov: 26, yaw: 0, range: 4.8 });
      st.home = { ...W.cam };
      G.Au.scene('field:' + g.biome, map.mood);
      await UI.fade(0);
    } else {
      await Play.place(g.to, g.mood);
      cast.forEach(Play.enter);
    }
  };
})();
