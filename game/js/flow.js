// From the title screen to the credits: how a story begins, gets renewed, gets cancelled, and ends.
(() => {
  const D = G.D,
    W = G.W,
    UI = G.UI,
    P = G.POOL,
    Play = G.Play,
    { esc } = G,
    $ = UI.$,
    Flow = (G.Flow = {});
  const R = () => G.dice,
    say = (text, o = {}) => UI.say({ text, ...o });
  const arcOf = (s, n = s.season) => G.ARCS['season' + n][s.arcs[n - 1]];
  const fresh3 = (ids, known, n = 3) => {
    const a = R().shuffle(ids.filter((i) => !known(i))),
      b = R().shuffle(ids.filter(known));
    return R().shuffle([...a.slice(0, 2), ...b, ...a.slice(2)].slice(0, n));
  };

  // ---------- comments from people watching at home ----------
  const LIVE = {
    trope: {
      5: ['drink!', 'there it is', 'bingo card', 'every time', 'classic'],
      4: ['ooh', 'I like this one', 'good start'],
      3: ['wait what', 'ok that is new', 'peak??'],
      2: ['HELLO??', 'they actually did it', 'this studio is insane'],
      1: ['WHAT', 'ORANGE', 'screenshotting this', 'I have never seen this before in my life'],
    },
    seen: ['seen it', 'again?', 'copy paste isekai', 'I have this one'],
    fork: ['chaos option!!', 'no way they picked that', 'the light novel did it differently', 'ok I respect it', 'lmao'],
    twist: ['WHO WROTE THIS', 'the writers are drunk', 'plot armour? plot HAT'],
    boss: ['boss music!!', 'here we go', 'I was told there would be soup', 'heads up everyone'],
    death: ['HE DIED??', 'return by death lol', 'respawn', 'skill issue'],
    bond: ['ship it', 'my heart', 'JUST HOLD HANDS', 'soup scene soup scene soup scene'],
    join: ['new best girl/guy/rock', 'harem route unlocked', 'who is THAT', 'called it from the opening'],
    flag: ['NOOO DO NOT SAY THAT', 'he is so dead', 'flag raised'],
    open: ['no skip', 'first', 'the budget is all in the opening', 'op slaps'],
  };
  let lastLive = 0;
  G.react = (kind, x) => {
    if (G.bot) return;
    const now = performance.now();
    let l = LIVE[kind],
      p = 0.75;
    if (kind === 'trope') {
      l = x.fresh ? LIVE.trope[x.common] : LIVE.seen;
      p = { 5: 0.22, 4: 0.3, 3: 0.55, 2: 0.9, 1: 1 }[x.common];
    }
    if (!l || (now - lastLive < 1500 && p < 0.9) || !R().chance(p)) return;
    lastLive = now;
    const n = kind === 'trope' && x.common === 1 ? 3 : R().chance(0.35) ? 2 : 1;
    R()
      .shuffle(l)
      .slice(0, n)
      .forEach((t, i) => setTimeout(() => UI.live(t, { big: i === 0 && (kind === 'boss' || x?.common <= 2) }), i * 450));
  };

  // ---------- title screen ----------
  Flow.title = async () => {
    G.S = null;
    G.quit = false;
    UI.hud(false);
    UI.hush();
    $('#toasts').replaceChildren();
    const save = G.save,
      biome = R().pick(['blossom', 'meadow', 'forest', 'snow']),
      map = G.maps.field(biome, R().int(1, 9999), {
        len: 54,
        pockets: 3,
        mood: { blossom: 'day', meadow: 'morning', forest: 'day', snow: 'snow' }[biome],
      });
    W.make(map);
    W.show(map);
    W.blur = 1;
    Play.stage.map = map;
    const at = map.spots.path(0.5);
    Object.assign(W.cam, { dist: 21, pitch: 0.46, yaw: 0, fov: 26, range: 4.2 });
    W.look(at.x, at.z);
    W.u().fadeColor.value.set(0);
    W.u().fade.value = 0;
    W.u().sepia.value = 0;
    G.Au.play('title');
    const ids = R()
        .shuffle(Object.keys(D.CREW).filter((c) => D.CREW[c].look))
        .slice(0, 3),
      life = R().pick(Object.keys(D.LIFE)),
      walkers = [
        W.person(
          G.heroLook(life, { hair: R().int(0, 11), color: R().int(0, 9), eyes: R().int(0, 5), skin: R().int(0, 3) }),
          at.x,
          at.z,
          'r',
        ),
        ...ids.map((id, i) =>
          W.person(G.crewLook(id, 3), at.x - 1.3 * (i + 1), at.z + (i % 2 ? 0.3 : -0.2), 'r', { s: D.CREW[id].s || 1 }),
        ),
      ];
    let t = 0;
    G.frame = (dt) => {
      t += dt;
      const span = 34,
        x0 = 9;
      walkers.forEach((a, i) => {
        const x = x0 + ((t * 1.5 + 12 - i * 1.3) % span);
        a.walk = true;
        a.dir = 'r';
        a.x = x;
        a.z = map.spots.path((x - 9) / (54 - 22 - 9)).z;
      });
      const h = walkers[0];
      if (Math.abs(h.x - W.cam.x) > 6) W.look(h.x - 1.6, h.z - 0.5);
      W.want = { x: h.x - 1.6, z: h.z - 0.8, y: 0 };
    };
    while (true) {
      const st = save.story,
        shelf = save.shelf.length + save.done.length,
        n = Object.keys(save.book).length;
      const v = await UI.ask(
        `<h1><small>An infinitely generic</small>Isekai <br>Trash Simulator</h1><div class="col">${st ? `<button data-v="go" data-first><b>Continue</b><small>${esc(st.title)}, season ${st.season} episode ${st.ep}</small></button>` : ''}<button data-v="new"${st ? '' : ' data-first'}><b>New story</b><small>${st ? 'The current one goes on hiatus' : 'Get hit by something'}</small></button>${shelf ? `<button data-v="shelf"><b>The shelf</b><small>${save.shelf.length} on hiatus, ${save.done.length} ended</small></button>` : ''}<button data-v="book"><b>Book of Tropes</b><small>${n} of ${G.DATA.tropes.length.toLocaleString('en-GB')} found</small></button><button data-v="set"><b>Settings</b></button></div>`,
        { cls: 'title' },
      );
      if (v === 'book') {
        await G.Menu.open('book');
        continue;
      }
      if (v === 'set') {
        await G.Menu.open('settings');
        continue;
      }
      if (v === 'shelf') {
        const r = await Flow.shelf();
        if (!r) continue;
        G.frame = null;
        return Flow.play(r);
      }
      G.frame = null;
      await UI.fade(1, 0.7);
      if (v === 'go') return Flow.play(st);
      if (st) Flow.toShelf(st);
      return Flow.begin();
    }
  };
  Flow.toShelf = (s) => {
    const save = G.save;
    save.shelf = [s, ...save.shelf.filter((q) => q.seed !== s.seed)].slice(0, 6);
    if (save.story?.seed === s.seed) save.story = null;
    G.store();
  };
  Flow.shelf = async () => {
    const save = G.save,
      v = await UI.ask(
        `<h2>The shelf</h2><div class="list">${save.shelf.map((s, i) => `<button data-v="${i}"><span><b>${esc(s.title)}</b><small>On hiatus before season ${s.season}, episode ${s.ep}. ${s.seen.length} tropes. Pick it up again.</small></span></button>`).join('')}${save.done.map((d) => `<div class="old"><span><b>${esc(d.title)}</b><small>${esc(d.how)} ${d.n} tropes.</small></span></div>`).join('')}</div><div class="row"><button data-v="no">Back</button></div>`,
        { back: 'no', cls: 'wide' },
      );
    if (v === 'no') return null;
    const s = save.shelf.splice(+v, 1)[0];
    if (save.story) save.shelf.unshift(save.story);
    save.story = s;
    G.store();
    return s;
  };

  // ---------- how it starts ----------
  Flow.begin = async () => {
    const save = G.save,
      s = (G.S = G.newStory(R().int(1, 2 ** 31), save));
    s.prologue = true;
    if (G.savvy(save) >= 5) s.rating = 60;
    let pick;
    const roll = () =>
      (pick = {
        hair: R().int(0, 11),
        color: R().int(0, 9),
        eyes: R().int(0, 5),
        skin: R().weighted([
          [0, 4],
          [1, 2],
          [2, 2],
          [3, 1],
        ]),
      });
    roll();
    let name = R().pick(G.NAMES.hero);
    const base = 'ordinary-high-schooler';
    while (!G.bot) {
      const v = await UI.ask(
        `<h2>Somebody is about to have a very bad evening</h2><div class="maker"><div class="doll"></div><div class="col"><button data-v="name"><small>Name</small><b>${esc(name)}</b></button><button data-v="hair"><small>Hair</small><b>Different hair</b></button><button data-v="color"><small>Colour</small><b>Different colour</b></button><button data-v="skin"><small>Skin</small><b>Different skin</b></button><button data-v="all"><small>Or</small><b>Somebody else entirely</b></button></div></div><div class="row"><button data-v="go" data-first class="go">That is me</button></div>`,
        {
          cls: 'make',
          ready: (p) => {
            const look = G.heroLook(base, pick),
              c = G.drawPerson(look, 'd0').canvas(1);
            c.className = 'body';
            $('.doll', p).append(c);
          },
        },
      );
      if (v === 'go') break;
      if (v === 'name') name = await UI.typeName(name, G.NAMES.hero);
      else if (v === 'all') {
        roll();
        name = R().pick(G.NAMES.hero);
      } else pick[v]++;
    }
    s.hero = G.makeHero(name, base, G.heroLook(base, pick));
    UI.hud(false);
    await Play.place('tokyo', null, {});
    const h = Play.stage.hero;
    h.x = 7;
    h.z = 14.7;
    h.dir = 'r';
    W.look(9, 14);
    Object.assign(W.cam, { dist: 23 });
    Play.stage.home = { ...W.cam, dist: 19 };
    W.want = { ...Play.stage.home };
    await say('It is late, and it is your last night on Earth. You do not know that yet.');
    await say('You are walking home. Nobody is waiting for you to do anything important.');
    const lives = fresh3(Object.keys(D.LIFE), (i) => save.book[i]),
      i = await UI.fork(
        'Who are you, by the way?',
        lives.map((l) => ({ label: D.LIFE[l].say, trope: l, hint: [D.LIFE[l].tip], known: true })),
      ),
      life = lives[typeof i === 'number' ? i : 0];
    s.hero = G.makeHero(name, life, G.heroLook(life, pick));
    s.pick = pick;
    UI.flash();
    G.Au.sfx('gain');
    Play.party(h.x, h.z, 'r');
    s.stage = { kind: 'place', to: 'tokyo' };
    Play.trope(life);
    // three ways to go
    const ar = fresh3(
        P.arrive.map((a) => a.t),
        (t) => save.book[t],
      ).map((t) => P.arrive.find((a) => a.t === t)),
      xs = [18.5, 29, 41],
      things = ar.map((a, k) => {
        const x = xs[k] + R().range(-1, 1),
          z = a.at === 'road' ? 18.7 : 14.3,
          art = prop(a, x, z),
          c = parseInt(G.colour(a.t).slice(1), 16);
        W.glow(Play.stage.map.group, x, 1.2, z + 0.5, c, 4.2, 0.55);
        W.glow(Play.stage.map.group, x, 0.5, z + 0.6, c, 2, 0.7);
        return {
          x,
          z: z + 0.5,
          r: 2,
          label: a.label,
          up: 1,
          bot: 1,
          async act(stop, t) {
            await say(a.label);
            const j = await UI.fork('Well?', [{ label: 'Go on, then', trope: a.t }, { label: 'Keep walking' }]);
            if (j === 1) return;
            t.gone = true;
            UI.hush();
            await Play.run(G.parse(a.lines));
            Play.trope(a.t);
            art?.remove();
            stop(a);
          },
        };
      });
    s.goal = 'Walk home. Three things in this street are about to go wrong. Pick one.';
    UI.hud();
    await Play.walk({ things, map: Play.stage.map });
    s.goal = '';
    UI.hud(false);
    await UI.fade(1, 0.5, 0xffffff);
    await UI.wait(0.7);
    // the desk
    const desks = fresh3(
        P.desk.map((d) => d.t),
        (t) => save.book[t],
        1,
      ),
      d = P.desk.find((q) => q.t === desks[0]);
    await Play.place('white', null, { cut: 1 });
    Play.enter({ id: 'g', look: d.look, name: d.name, spot: 'goddess', dir: 'd' });
    await Play.run(G.parse(d.lines));
    Play.trope(d.t);
    const pw = fresh3(Object.keys(D.POWER), (t) => save.book[t]),
      pi = await UI.fork(
        'There are three envelopes on the desk.',
        pw.map((p) => ({ label: G.T[p].name, trope: p, hint: [D.POWER[p].tip] })),
      ),
      power = pw[typeof pi === 'number' ? pi : 0];
    G.givePower(s, power);
    G.Au.sfx('magic');
    UI.flash();
    Play.trope(power);
    await Play.say(
      'g',
      R().pick([
        'Good choice. Well. It is a choice.',
        'Oh, that one. Nobody has ever brought that one back.',
        'Excellent. Please sign here. And here. And do not read here.',
      ]),
    );
    if (D.POWER[power].goddess) {
      await Play.say('g', 'Ha ha! Very funny! Next pers... wait. Why is the floor glowing. WHY IS THE FLOOR GLOWING.');
      Play.trope(D.CREW.goddess.trope);
      Play.refresh();
    }
    const arcs = Object.keys(G.ARCS.season1),
      as = fresh3(arcs, (t) => (save.arcs[t] || 0) > 0),
      ai = await UI.fork(
        'And where would you like to go?',
        as.map((a) => ({ label: G.ARCS.season1[a].pitch, trope: G.ARCS.season1[a].trope })),
      ),
      arc = as[typeof ai === 'number' ? ai : 0];
    s.arcs = [arc];
    save.arcs[arc] = (save.arcs[arc] || 0) + 1;
    Play.trope(G.ARCS.season1[arc].trope);
    if (G.ARCS.season1[arc].monster) await Play.say('g', 'One small thing. We are out of human bodies.');
    UI.hush();
    await UI.fade(1, 0.8, 0xffffff);
    s.title = G.titleFor(s);
    s.prologue = false;
    for (const t of s.seen) if (save.book[t].r === s.runNo) save.book[t].s = s.title;
    if (save.legacy) Flow.useLegacy(s);
    save.count++;
    save.story = s;
    G.store();
    return Flow.play(s);
  };
  const prop = (a, x, z) => {
    // what is waiting on the pavement
    const c = (px, o = {}) => W.creature(px, x, z, o.dir || 'l', { squash: 0, noShade: 1, ...o }),
      ART = G.ART;
    switch (a.art) {
      case 'truck':
        return W.creature(G.MONSTER.truck(), x + 2.4, z + 1.2, 'l', { s: 1.1, squash: 0.01, glow: 0.3 });
      case 'person':
        return W.person(G.look('student', x | 0), x, z + 0.4, 'd');
      case 'vending':
        return c(ART.vending(), { glow: 0.5 });
      case 'rune': {
        W.burst(x, 0.3, z, 0xa0c8ff, 12);
        return c(ART.manhole(), { glow: 1 });
      }
      case 'bookshelf':
        return c(ART.bookshelf());
      case 'cat':
        return c(catPx(), { s: 1 });
      case 'deer':
        return c(deerPx(), { s: 1 });
      case 'door':
        return c(doorPx(), { glow: 0.4 });
      case 'bench':
        return c(benchPx());
      case 'bike':
        return c(bikePx());
      default:
        return c(orbPx(a.art), { fly: 1, glow: 0.8 });
    }
  };
  const paint = (w, h, f) => {
    const p = new G.Px(w, h);
    f(p);
    p.outline(0x201828);
    return p;
  };
  const catPx = () =>
    paint(18, 16, (p) => {
      p.ell(8, 10, 6, 4, 0x302830);
      p.ell(13, 6, 3.4, 3, 0x302830);
      p.poly(
        [
          [10, 4],
          [11, 0],
          [13, 3],
        ],
        0x302830,
      );
      p.poly(
        [
          [14, 3],
          [16, 0],
          [17, 4],
        ],
        0x302830,
      );
      p.line(2, 10, 1, 3, 0x302830);
      p.set(13, 6, 0xf0d040);
      p.set(15, 6, 0xf0d040);
      p.rect(5, 13, 2, 2, 0x302830);
      p.rect(10, 13, 2, 2, 0x302830);
    });
  const deerPx = () =>
    paint(34, 36, (p) => {
      p.ell(14, 20, 10, 5.5, 0xa87848);
      p.poly(
        [
          [20, 18],
          [25, 8],
          [29, 10],
          [25, 20],
        ],
        0xa87848,
      );
      p.ell(28, 9, 4, 3, 0xb88858);
      for (const x of [7, 11, 19, 22]) p.rect(x, 23, 2, 11, 0x8c6038);
      for (const [a, b] of [
        [25, 6],
        [28, 6],
      ]) {
        p.line(a, b, a - 3, 0, 0xe0d0a8);
        p.line(a, b, a + 2, 1, 0xe0d0a8);
      }
      p.set(29, 8, 0x201818);
      p.ell(5, 18, 2, 2, 0xf0e8d8);
    });
  const doorPx = () =>
    paint(28, 40, (p) => {
      p.rect(2, 1, 24, 38, 0x5a4660);
      p.rect(5, 4, 18, 35, 0xbdf0b0);
      p.rect(5, 26, 18, 13, 0x7cc060);
      p.ell(14, 12, 3, 3, 0xfff8d0);
    });
  const benchPx = () =>
    paint(38, 20, (p) => {
      p.rect(2, 4, 34, 3, 0xa87848);
      p.rect(2, 9, 34, 4, 0xb88858);
      p.rect(4, 13, 3, 7, 0x606878);
      p.rect(31, 13, 3, 7, 0x606878);
    });
  const bikePx = () =>
    paint(34, 24, (p) => {
      for (const x of [7, 26]) for (let a = 0; a < 6.3; a += 0.1) p.set(x + Math.cos(a) * 6, 16 + Math.sin(a) * 6, 0xc0c8d8);
      p.line(7, 16, 14, 8, 0xd04848);
      p.line(14, 8, 24, 8, 0xd04848);
      p.line(24, 8, 26, 16, 0xd04848);
      p.line(14, 8, 17, 16, 0xd04848);
      p.line(17, 16, 24, 8, 0xd04848);
      p.line(24, 8, 23, 4, 0xc0c8d8);
      p.rect(11, 5, 6, 2, 0x302830);
    });
  const orbPx = (k) =>
    k === 'phone'
      ? paint(12, 20, (p) => {
          p.rect(1, 1, 10, 18, 0x303848);
          p.rect(2, 3, 8, 13, 0x90d8ff);
          p.rect(4, 9, 4, 3, 0xffffff);
        })
      : k === 'cloud'
        ? paint(40, 24, (p) => {
            p.ell(12, 14, 9, 7, 0x586080);
            p.ell(22, 11, 10, 9, 0x687098);
            p.ell(31, 15, 7, 6, 0x586080);
            p.poly(
              [
                [20, 18],
                [16, 24],
                [21, 21],
              ],
              0xfff080,
            );
          })
        : paint(24, 16, (p) => {
            p.poly(
              [
                [1, 4],
                [11, 2],
                [11, 14],
                [1, 13],
              ],
              0xf4ecd8,
            );
            p.poly(
              [
                [13, 2],
                [23, 4],
                [23, 13],
                [13, 14],
              ],
              0xf4ecd8,
            );
            for (let i = 0; i < 4; i++) {
              p.line(3, 5 + i * 2, 9, 4 + i * 2, 0x9a8c78);
              p.line(15, 4 + i * 2, 21, 5 + i * 2, 0x9a8c78);
            }
          });

  // ---------- an episode ----------
  const stars = (r) => '★'.repeat(Math.round(r / 20)) + '☆'.repeat(5 - Math.round(r / 20));
  Flow.play = async (s) => {
    G.S = s;
    G.save.story = s;
    G.quit = false;
    W.u().fadeColor.value.set(0);
    W.u().fade.value = 1;
    Play.stage.map = Play.stage.map && W.map === Play.stage.map ? Play.stage.map : null;
    while (true) {
      if (s.pending) {
        const r = await Flow.seasonEnd(s);
        if (r !== 'next') return Flow.title();
        continue;
      }
      const eps = G.arcEpisodes(s.season, s.arcs[s.season - 1]),
        e = eps[s.ep - 1];
      if (!s.at) {
        s.epSeen = [];
        s.from = s.rating;
        if (s.season > 1 || s.ep > 1) s.rating = Math.max(0, s.rating - G.DRIFT);
        s.from2 = s.rating;
        const lv = G.savvy(G.save);
        s.twist = lv >= 4 ? 2 : lv >= 1 ? 1 : 0;
        G.casting(s);
        G.rest(s);
        G.makeWish(s, e.nodes, G.save);
        await Flow.recap(s);
        if ((s.season === 1 && s.ep === 2) || (s.season > 1 && s.ep === 1)) await Flow.opening(s);
        G.Au.sfx('page');
        if (s.season === 1 && s.ep === 1)
          await UI.card(`<div class="logo"><small>A new story</small><h1>${esc(s.title)}</h1></div>`, { cls: 'black', secs: 7, read: 5 });
        await UI.card(
          `<div class="eptitle"><small>Season ${s.season}, episode ${s.ep}</small><h1>${esc(G.fill(s, e.title))}</h1>${s.season === 1 && s.ep === 1 ? '' : `<p>${esc(s.title)}</p>`}<p class="wishline">${s.season > 1 || s.ep > 1 ? `A week is a long time. The audience is down to ${Math.round(s.rating)}.<br>` : ''}This week the viewers want ${esc(G.wishInfo(s).want)}.<br><b>${esc(G.cap(G.wishInfo(s).how))}</b> and more of them will stay.</p></div>`,
          { cls: 'black', secs: 9, read: 4 },
        );
      } else {
        UI.hud();
        await Play.restore();
      }
      UI.hud();
      const r = await Play.run(e.nodes, { from: s.at, save: true });
      if (r === 'quit' || G.quit) {
        G.store();
        await UI.fade(1);
        return Flow.title();
      }
      await Flow.after(s, eps);
      if (s.rating < 12 && s.ep < 5 && !s.ended) {
        s.pending = 'axed';
      }
      G.store();
      if (!s.pending && !G.bot) {
        const v = await UI.ask(
          `<h2>To be continued</h2><p>Saved. The next episode takes about eight minutes.</p><div class="row"><button data-v="go" data-first class="go">Next episode</button><button data-v="stop">Stop here for now</button></div>`,
          { cls: 'small' },
        );
        if (v === 'stop') return Flow.title();
      }
    }
  };
  Flow.recap = async (s) => {
    // "Previously", made of what the player really chose
    if (s.season === 1 && s.ep === 1) return;
    const [se, ep] = s.ep > 1 ? [s.season, s.ep - 1] : [s.season - 1, 4],
      did = s.log.filter((l) => l[0] === se && l[1] === ep && l[2]);
    if (did.length < 2) return;
    await UI.card(
      `<div class="preview recap"><small>Previously</small>${did
        .slice(0, 1)
        .concat(did.slice(1).slice(-2))
        .map(([, , q, a, t]) => `<p>${esc(q)} <b style="color:${t ? G.colour(t) : 'inherit'}">${esc(a)}</b></p>`)
        .join('')}</div>`,
      { cls: 'black', secs: 12, read: 6 },
    );
  };
  Flow.after = async (s, eps) => {
    // the card at the end of an episode, then the preview of the next
    G.Au.play(s.ep === 4 ? 'credits' : 'camp');
    await UI.fade(1, 0.8);
    UI.hud(false);
    const found = s.epSeen.map((id) => G.T[id]),
      d = Math.round(s.rating - s.from2),
      good = s.rating >= 60;
    await UI.card(
      `<div class="after"><small>End of season ${s.season}, episode ${s.ep}</small><div class="score"><b>${Math.round(s.rating)}</b><span>${stars(s.rating)}<br>${d >= 0 ? `Up ${d} this week` : `Down ${-d} this week`}${s.season < 3 ? `<br>Chance of a season ${s.season + 1}: ${Math.round(G.chance(s) * 100)}%` : ''}</span></div>${G.wishInfo(s)?.done ? '<p class="wishline"><b>The viewers got what they asked for.</b></p>' : ''}<p class="quote">${esc(R().pick(good ? ['“Same time next week. I have cancelled my plans.”', '“I made my sister watch it. She made her boss watch it.”', '“Trending in three countries, one of them real.”'] : s.rating >= 35 ? ['“It is on in the background while I do the ironing.”', '“Not bad! Not good! But not bad!”', '“I am waiting to see if it gets good.”'] : ['“I skipped to the end and it was the start again.”', '“They have moved it to three in the morning.”', '“My dog left the room.”']))}</p><h3>Tropes this episode</h3><ul>${found.map((t) => `<li style="--c:${D.RARITY[t.common][1]}"><i class="gem"></i>${esc(t.name)}${G.save.book[t.id].r === s.runNo && G.save.book[t.id].n === 1 ? ' <em>new</em>' : ''}</li>`).join('')}</ul></div>`,
      { cls: 'black', read: 7 },
    );
    s.at = 0;
    s.stage = null;
    if (s.ep < 4) {
      s.ep++;
      const n = eps[s.ep - 1];
      await UI.card(
        `<div class="preview"><small>Next time</small><p>${esc(G.fill(s, n.preview))}</p><h2>“${esc(G.fill(s, n.title))}”</h2></div>`,
        { cls: 'black', secs: 9, read: 4 },
      );
    } else s.pending = s.ended ? 'ended' : 'vote';
  };

  // ---------- the opening ----------
  Flow.opening = async (s) => {
    if (G.bot) {
      G.spend(17);
      Play.trope('opening-theme-with-running');
      return;
    }
    let stop = false;
    const off = UI.push((a) => {
        if (a === 'ok' || a === 'back') stop = true;
        return true;
      }),
      nap = async (sec) => {
        const end = performance.now() + sec * 1000;
        while (!stop && performance.now() < end) await new Promise((r) => setTimeout(r, 40));
      };
    const biome = s.b[s.season],
      map = G.maps.field(biome, s.seed % 9999, {
        len: 60,
        pockets: 2,
        mood: s.season === 3 ? 'dusk' : s.season === 2 ? 'morning' : undefined,
      });
    if (Play.stage.map) W.drop(Play.stage.map);
    Play.stage.map = map;
    W.make(map);
    W.show(map);
    Object.assign(W.cam, { dist: 13, pitch: 0.28, yaw: 0, fov: 26, range: 3.6 });
    const team = G.party(s),
      run = team.map((m, i) => {
        const a = Play.spawn(Play.art(s, m), 9 - i * 1.5, 19, 'r');
        a.speed = 1.9;
        a.walk = true;
        return a;
      });
    let x = 9;
    G.frame = (dt) => {
      x += dt * 4.6;
      if (x > 46) x = 10;
      run.forEach((a, i) => {
        const q = Math.max(5, x - i * 1.6);
        a.x = q;
        a.z = map.spots.path((q - 9) / (60 - 31)).z + (i % 2 ? 0.35 : -0.1);
        a.walk = true;
        a.dir = 'r';
      });
      W.look(x - 1, run[0].z - 0.2);
    };
    const o = UI.el('<div class="opening"><button class="skip">Skip the opening</button></div>');
    $('#layers').append(o);
    $('.skip', o).onclick = () => (stop = true);
    G.Au.play('opening');
    await UI.fade(0, 0.3);
    G.react('open');
    const show = async (html, sec, cls = '') => {
      if (stop) return;
      const n = UI.el(`<div class="shot ${cls}">${html}</div>`);
      o.append(n);
      return {
        n,
        end: async () => {
          await nap(sec);
          n.classList.add('out');
          setTimeout(() => n.remove(), 300);
        },
      };
    };
    const staff = [
      ['Original work', 'A web novel nobody finished'],
      ['Series composition', 'A pair of dice'],
      ['Key animation', 'Four people and a cupboard'],
      ['Horse', 'Computer generated'],
    ];
    let q = await show(`<small>${staff[0][0]}</small><p>${staff[0][1]}</p>`, 1.8, 'staff');
    await q?.end();
    for (let i = 0; i < team.length && !stop; i++) {
      UI.flash(0xffffff, 0.7);
      q = await show(
        `<div class="pic"></div><div><h2>${esc(team[i].name)}</h2><p>${esc(G.cap(team[i].role))}</p></div>`,
        1.7,
        i % 2 ? 'who right' : 'who',
      );
      if (q) $('.pic', q.n).append(UI.portrait(Play.face(s, team[i])));
      await q?.end();
      if (i < staff.length - 1 && team.length > 2) {
        q = await show(`<small>${staff[i + 1][0]}</small><p>${staff[i + 1][1]}</p>`, 1.1, 'staff');
        await q?.end();
      }
    }
    if (!stop) {
      G.react('open');
      const boss = arcOf(s),
        last = G.arcEpisodes(s.season, s.arcs[s.season - 1])[3]
          .nodes.filter((n) => n.name === 'fight')
          .pop(),
        b = last && D.BOSS[last.args[0]];
      void boss;
      if (b) {
        UI.flash(0xff6060, 0.8);
        W.shake = 1;
        q = await show('<div class="pic"></div><h2>???</h2>', 1.6, 'villain');
        if (q) {
          const art = G.spriteOf(b.sprite, { cc: b.cc, copy: s.hero.look }, s.seed);
          $('.pic', q.n).append(UI.portrait(art));
        }
        await q?.end();
      }
    }
    UI.flash(0xffffff, 1);
    q = await show(`<h1>${esc(s.title)}</h1><p>Season ${s.season}: ${esc(arcOf(s).name)}</p>`, 3.2, 'logo');
    await q?.end();
    o.remove();
    off();
    await UI.fade(1, 0.5);
    G.frame = null;
    W.cam.range = 4.6;
    Play.trope('opening-theme-with-running');
    if (stop) UI.live('SKIPPED THE OPENING??');
  };

  // ---------- the vote ----------
  Flow.seasonEnd = async (s) => {
    const save = G.save;
    if (s.pending === 'ended') {
      await Flow.credits(s);
      await Flow.finish(s, `Finished after three seasons. ${s.ended}`);
      return 'done';
    }
    W.u().fade.value = 1;
    if (s.pending === 'axed') {
      await UI.card(
        `<div class="after"><h1>Cancelled</h1><p class="quote">“Due to circumstances, tonight’s episode will be replaced by a programme about lakes.”</p></div>`,
        { cls: 'black' },
      );
      await Flow.cancelled(s);
      return 'done';
    }
    if (!s.vote) {
      const like = G.closest(s),
        chance = G.chance(s),
        rv = G.reviews(s);
      G.Au.play('credits');
      await UI.card(
        `<div class="after"><small>Season ${s.season} is over</small><h1>${esc(s.title)}</h1><div class="score"><b>${Math.round(s.rating)}</b><span>${stars(s.rating)}<br>${s.seen.length} tropes so far</span></div>${rv.map((r) => `<p class="quote">${esc(r)}</p>`).join('')}${
          like.shared.length > 1
            ? `<p class="like">Reviewers keep comparing it to <b>${esc(like.title)}</b>. It does have ${like.shared
                .slice(0, 3)
                .map((t) => `<span style="color:${G.colour(t)}">${esc(G.T[t].name)}</span>`)
                .join(', ')}.</p>`
            : ''
        }</div>`,
        { cls: 'black', read: 12 },
      );
      let ok = await Flow.vote(s, chance, false);
      const lv = G.savvy(save);
      if (!ok && lv >= 3 && !s.petition) {
        s.petition = 1;
        const v = await UI.ask(
          `<h2>Not renewed. Unless...</h2><p>You know enough about this genre to be a nuisance. Start a petition? One more vote, with ${Math.round(Math.min(0.95, chance + 0.25) * 100)}% odds.</p><div class="row"><button data-v="yes" data-first>Start a petition</button><button data-v="no">Let it go</button></div>`,
        );
        if (v === 'yes') ok = await Flow.vote(s, Math.min(0.95, chance + 0.25), true);
      }
      s.vote = ok ? 'yes' : 'no';
      G.store();
    }
    if (s.vote === 'no') {
      await Flow.cancelled(s);
      return 'done';
    }
    G.Au.sfx('cheer');
    const v = await UI.ask(
      `<h2>Renewed for season ${s.season + 1}!</h2><p>${s.season === 1 ? 'The story goes on, with the same party and a new disaster.' : 'The final season. Everything you did is about to matter, slightly.'} Or leave it on a cliffhanger and start another one. It will wait on the shelf.</p><div class="col"><button data-v="on" data-first class="go"><b>Start season ${s.season + 1}</b><small>${esc(s.title)}</small></button><button data-v="new"><b>New story</b><small>Put this one on hiatus</small></button></div>`,
    );
    s.vote = null;
    s.pending = null;
    s.petition = 0;
    s.season++;
    s.ep = 1;
    s.at = 0;
    const arc = G.nextArc(s, save, s.season);
    s.arcs.push(arc);
    save.arcs[arc] = (save.arcs[arc] || 0) + 1;
    s.rating = Math.round(50 + (s.rating - 50) * 0.45);
    s.flags.renewed = 1;
    G.store();
    if (v === 'new') {
      Play.trope('announced-second-season');
      Flow.toShelf(s);
      await UI.wait(0.3);
      return 'shelf';
    }
    if (s.season === 2) Play.trope('announced-second-season');
    return 'next';
  };
  Flow.vote = async (s, chance, again) => {
    const roll = G.bot ? R().next() : R().next(),
      ok = roll < chance;
    G.spend(5);
    if (G.bot) {
      G.bot.vote?.(s, chance, ok);
      return ok;
    }
    G.Au.play('tension');
    G.Au.sfx('drum');
    await new Promise((res) => {
      const p = UI.el(
        `<div class="ask"><div class="panel vote"><h2>${again ? 'The petition' : 'The production committee votes'}</h2><p>Chance of another season: <b>${Math.round(chance * 100)}%</b></p><div class="track"><i class="need" style="width:${chance * 100}%"></i><i class="pin"></i></div><p class="res" role="status">&nbsp;</p></div></div>`,
      );
      $('#layers').append(p);
      const pin = $('.pin', p),
        off = UI.push(() => true),
        t0 = performance.now(),
        dur = 3200;
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / dur),
          e = 1 - (1 - k) ** 3,
          x = k < 1 ? G.lerp(0.5 + Math.sin(k * 22) * 0.5, roll, e) : roll;
        pin.style.left = G.clamp(x, 0, 1) * 100 + '%';
        if (k < 1) return requestAnimationFrame(step);
        $('.res', p).textContent = ok ? 'Renewed!' : 'Not renewed.';
        p.classList.add(ok ? 'yes' : 'no');
        G.Au.sfx(ok ? 'cheer' : 'fall');
        setTimeout(() => {
          off();
          p.remove();
          res();
        }, 1900);
      };
      step();
    });
    return ok;
  };
  Flow.cancelled = async (s) => {
    G.Au.play('sad');
    G.S = s;
    Play.trope('second-season-never-comes');
    const c = G.crewOf(s, s.active[0]);
    await UI.card(
      `<div class="preview"><small>There is no next time</small><p>${esc(G.fill(s, s.season === 1 ? 'The first season ends on a door, half open. Fourteen people are waiting to find out what was behind it.' : 'The story stops in the middle of a sentence, on a hill, with everybody looking at the horizon.'))}</p><p>${c ? esc(`Somewhere, ${c.name} is still sitting by that fire, keeping your side of the log warm.`) : 'Somewhere, the fire is still burning.'}</p><h2>Read the light novel.</h2></div>`,
      { cls: 'black', read: 7 },
    );
    await Flow.finish(s, `Cancelled after ${s.season === 1 ? 'one season' : s.season + ' seasons'}.`);
  };
  Flow.finish = async (s, how) => {
    // something of every story is carried into the next
    const save = G.save,
      best = [...s.crew].sort((a, b) => (b.pts || 0) - (a.pts || 0))[0],
      gear = [s.hero.gear.weapon, s.hero.gear.armour, s.hero.gear.charm, ...s.bag].filter(Boolean).sort((a, b) => b.q - a.q)[0],
      opts = [];
    if (best) opts.push(['friend', `${best.name} finds you again`, 'You can meet them in the next story, already a friend.']);
    if (gear) opts.push(['gear', `Keep ${gear.name}`, 'It turns up at the start of the next story, made for your new level.']);
    opts.push(['wise', 'Remember some of it', 'Your next hero starts with better stats, and 150 gold.']);
    save.done = [{ title: s.title, how, n: s.seen.length, rating: Math.round(s.rating) }, ...save.done].slice(0, 12);
    save.story = null;
    save.shelf = save.shelf.filter((q) => q.seed !== s.seed);
    const v = await UI.ask(
      `<h2>What do you take with you?</h2><p>Stories end. Something always comes along to the next one.</p><div class="col">${opts.map((o, i) => `<button data-v="${o[0]}"${i ? '' : ' data-first'}><b>${esc(o[1])}</b><small>${esc(o[2])}</small></button>`).join('')}</div>`,
    );
    save.legacy = { kind: v, id: best?.id, name: best?.name, gear: gear && { slot: gear.slot, id: gear.id, q: gear.q } };
    G.store();
    G.bot?.finished?.(s, how);
  };
  Flow.useLegacy = (s) => {
    const l = G.save.legacy;
    G.save.legacy = null;
    if (l.kind === 'wise') {
      for (const k of ['atk', 'mag', 'def', 'spd']) s.hero.plus[k] = (s.hero.plus[k] || 0) + 2;
      s.hero.plus.hp = (s.hero.plus.hp || 0) + 14;
      s.gold += 150;
    }
    if (l.kind === 'gear' && l.gear) {
      const g = G.makeGear(l.gear.slot, l.gear.q, 2, G.dice);
      g.id = l.gear.id;
      g.name = G.T[g.id].name;
      s.hero.gear[g.slot] = g;
    }
    if (l.kind === 'friend') s.oldFriend = { id: l.id, name: l.name };
  };

  // ---------- endings ----------
  Flow.ending = async () => {
    const s = G.S,
      list = G.rng(s.seed + 5)
        .shuffle(P.ending)
        .slice(0, 3),
      i = await UI.fork(
        'It is over. What now?',
        list.map((e) => ({ label: e[0], trope: e[1] })),
      ),
      e = list[typeof i === 'number' ? i : 0];
    await UI.fade(1, 1);
    G.Au.play('credits');
    await Play.place(R().pick(['road:meadow', 'road:blossom', 'town:village']), 'dusk', { cut: 1 });
    for (const l of e[2].split('\n')) await say(G.fill(s, l));
    Play.trope(e[1]);
    s.ended = G.T[e[1]].name + '.';
  };
  Flow.credits = async (s) => {
    G.Au.play('credits');
    const like = G.closest(s),
      top = [...s.seen].sort((a, b) => G.T[a].common - G.T[b].common).slice(0, 6);
    await UI.card(
      `<div class="credits"><h1>${esc(s.title)}</h1><p>${G.ARCS.season1[s.arcs[0]].name}. ${G.ARCS.season2[s.arcs[1]].name}. ${G.ARCS.season3[s.arcs[2]].name}.</p><h3>Starring</h3><div class="cast">${[s.hero, ...s.crew].map((m, i) => `<figure data-i="${i}"><figcaption>${esc(m.name)}<small>${esc(G.cap(m.role))}</small></figcaption></figure>`).join('')}</div><h3>With</h3><p>${top.map((t) => `<span style="color:${G.colour(t)}">${esc(G.T[t].name)}</span>`).join(', ')}, and ${s.seen.length - top.length} others.</p><h3>In numbers</h3><p>${s.stats.fights} fights, ${s.stats.breaks} shields broken, ${s.log.length} choices, ${s.deaths} ${s.deaths === 1 ? 'death' : 'deaths'}.</p>${like.shared.length > 1 ? `<p>Any resemblance to <b>${esc(like.title)}</b> is a coincidence, ${like.shared.length} times over.</p>` : ''}<h2>${stars(s.rating)}</h2><p class="quote">Thank you for watching.</p></div>`,
      {
        cls: 'black tall',
        read: 16,
        ready: (c) => c.querySelectorAll('figure').forEach((f) => f.prepend(UI.portrait(Play.face(s, [s.hero, ...s.crew][+f.dataset.i])))),
      },
    );
  };
})();
