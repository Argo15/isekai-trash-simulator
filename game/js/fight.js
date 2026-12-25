// Shows a battle: the stage, the commands, and what every hit looks like.
(() => {
  const D = G.D,
    W = G.W,
    UI = G.UI,
    Play = G.Play,
    { esc, clamp } = G,
    $ = UI.$;
  const Fight = (G.Fight = { speed: 1, auto: false });
  let B, map, root, cmd, plates, rows;
  const wait = (s) => UI.wait(s / Fight.speed),
    R = () => G.dice;
  const HOME = { x: 17, z: 13.9, y: 0, dist: 18.5, pitch: 0.27, yaw: 0, fov: 26, range: 5.5 };
  const FOEPOS = [
      [14.3, 12.7],
      [12.7, 14.4],
      [11.5, 12.3],
    ],
    BOSSPOS = [
      [12.7, 13],
      [15, 14.9],
      [15.3, 11.9],
    ],
    PALPOS = [
      [20.2, 12.5],
      [22.2, 13.2],
      [20.9, 14.6],
      [22.9, 15.5],
    ];
  const COL = { '': 0xffffff };
  for (const k in D.EL) COL[k] = D.EL[k][1];
  const place = (a, [x, z]) => {
    a.x = x;
    a.z = z;
    a.hx = x;
    a.hz = z;
  };

  // ---------- set up ----------
  Fight.run = async (o) => {
    const s = G.S;
    await UI.fade(1, 0.18, 0xffffff);
    G.Au.sfx('battle');
    G.Au.play(o.boss ? 'boss' : 'battle');
    const mood = o.biome && ['dusk', 'night', 'storm', 'tokyo', 'void'].includes(o.mood) ? o.mood : undefined;
    map = W.make(G.maps.arena(o.biome, G.hash(o.biome + s.seed), { mood }));
    W.show(map);
    Object.assign(W.cam, HOME, { x: 15.4, dist: 21 });
    W.want = { ...HOME };
    W.blur = 1;
    W.half = 6.7;
    W.lift = 0.17;
    const heroBonus = G.savvy(G.save) >= 2 ? 1 : 0;
    B = Fight.now = new G.Battle({
      party: G.party(s),
      foes: o.foes,
      lv: o.lv,
      items: s.items,
      gold: s.gold,
      food: s.food,
      weaken: o.weaken,
      harden: o.harden,
      tries: o.tries,
      savvy: (id) => !!G.save.book[id] && !s.epSeen?.includes(id),
      view: Fight.view,
      auto: () => Fight.auto || !!G.bot,
    });
    B.party.forEach((u, i) => {
      if (heroBonus) u.hype++;
      if (o.sneak) u.hype++;
      const art = G.Play.art(s, u.c);
      u.a = G.Play.spawn(art, ...PALPOS[i], 'l');
      place(u.a, PALPOS[i]);
      u.a.pose = u.a.look ? 'ready' : null;
      u.art = art;
    });
    B.foes.forEach((f) => addFoe(f, o));
    B.o = o;
    build();
    G.gameSpeed = Fight.speed;
    await UI.fade(0, 0.3);
    if (o.boss) {
      G.react?.('boss');
      await banner(B.foes[0].name, 'boss');
    }
    if (o.sneak) Play.wish('sneak');
    if (o.sneak) UI.note('You catch them from behind. Everyone gains Hype.', 'good');
    if (B.foes.some((f) => (f.boss ? f.savvy : f.trope && G.save.book[f.trope] && !s.epSeen?.includes(f.trope))))
      UI.note('You have read about these. Their weak points are marked.', 'good');
    const r = await B.run();
    s.gold = B.gold;
    G.gameSpeed = 1;
    for (const u of B.party) {
      u.c.hp = u.down ? 0.25 : u.hp / u.max;
      u.c.mp = u.mp / u.maxMp;
    }
    s.stats.breaks += B.stats.breaks;
    if (r.result === 'win') await results(r, o);
    else if (r.result === 'fled') UI.note('You leave. Quickly, but with dignity.', '');
    root.remove();
    root = null;
    await UI.fade(1, 0.25);
    W.drop(map);
    W.half = 4.6;
    W.lift = 0.07;
    Fight.now = null;
    return r;
  };
  const addFoe = (f, o = {}) => {
    const s = G.S,
      n = f.i;
    if (f.boss) {
      const b = f.def,
        art = o.art || G.spriteOf(b.sprite, { cc: b.cc }, s.seed),
        sc = (art.s || 1) * (b.cs || 1) * (art.look ? 1.25 : 1);
      f.a = G.Play.spawn({ ...art, s: sc, fly: b.fly }, ...BOSSPOS[0], 'r');
      place(f.a, BOSSPOS[0]);
    } else {
      const art = G.spriteOf(f.sprite, f.opt, f.id + s.seed),
        bossy = B.foes[0].boss,
        pos = bossy ? BOSSPOS[Math.min(2, n - (B.foes[0].boss ? 0 : 1))] || BOSSPOS[1 + (n % 2)] : FOEPOS[n % 3];
      f.a = G.Play.spawn({ ...art, s: (art.s || 1) * (f.opt.cs || 1), fly: f.opt.fly }, ...pos, 'r');
      place(f.a, pos);
    }
    if (f.a.look) f.a.pose = 'ready';
  };

  // ---------- panels ----------
  const build = () => {
    root = UI.el(
      '<div id="fight"><div class="order" aria-label="Who goes next"></div><div class="plates"></div><div class="tip"></div><div class="cmd"></div><div class="party"></div><div class="wish"></div><div class="modes"><button class="auto" title="Let the computer fight (T)">Auto</button><button class="speed" title="Battle speed (F)">Speed 1×</button></div></div>',
    );
    $('#layers').prepend(root);
    cmd = $('.cmd', root);
    plates = new Map();
    rows = new Map();
    for (const u of B.party) {
      const r = UI.el(
        `<div class="mate"><div class="pic"></div><div class="nm">${esc(u.name)}</div><div class="hp"></div><div class="mp"></div><div class="hype" title="Hype"></div><div class="fx"></div></div>`,
      );
      $('.pic', r).append(UI.portrait(faceOf(u)));
      $('.party', root).append(r);
      rows.set(u, r);
    }
    for (const f of B.foes) plate(f);
    const a = $('.auto', root),
      sp = $('.speed', root);
    const paint = () => {
      a.classList.toggle('on', Fight.auto);
      sp.textContent = `Speed ${Fight.speed}×`;
      sp.classList.toggle('on', Fight.speed > 1);
    };
    Fight.wish = () => {
      if (!root) return;
      const w = G.wishInfo(G.S),
        n = $('.wish', root);
      if (n) n.innerHTML = w && !w.done ? `Viewers want: ${esc(w.how)}${w.need > 1 ? ` (${w.n}/${w.need})` : ''}` : '';
    };
    Fight.wish();
    Fight.toggle = (k) => {
      if (k === 'auto') {
        Fight.auto = !Fight.auto;
        if (Fight.auto) Fight.cancel?.();
      } else {
        Fight.speed = Fight.speed >= 3 ? 1 : Fight.speed + 1;
        G.gameSpeed = Fight.speed;
      }
      paint();
    };
    a.onclick = () => Fight.toggle('auto');
    sp.onclick = () => Fight.toggle('speed');
    paint();
    refresh();
  };
  const faceOf = (u) => (u.art?.look ? { look: u.art.look } : { px: u.art?.px });
  const plate = (f) => {
    const p = UI.el(
      `<button class="plate${f.boss ? ' boss' : ''}" tabindex="-1"><span class="nm"></span>${UI.bar(1, 'hp')}<span class="row"><b class="sh"></b><span class="wk"></span></span></button>`,
    );
    $('.plates', root).append(p);
    plates.set(f, p);
  };
  const refresh = () => {
    if (!root) return;
    for (const [u, r] of rows) {
      r.classList.toggle('down', u.down);
      r.classList.toggle('now', B.now === u);
      r.classList.toggle('low', !u.down && u.hp < u.max * 0.3);
      $('.hp', r).innerHTML = `<b>${u.hp}</b><small>/${u.max}</small>${UI.bar(u.hp / u.max, 'hp')}`;
      $('.mp', r).innerHTML = `<b>${u.pk.free ? '∞' : u.mp}</b>${UI.bar(u.mp / u.maxMp, 'mp')}`;
      $('.hype', r).innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < u.hype ? 'on' : ''}"></i>`).join('');
      $('.fx', r).innerHTML = buffs(u);
    }
    for (const [f, p] of plates) {
      $('.nm', p).textContent = f.name;
      $('.bar i', p).style.width = clamp((f.hp / f.max) * 100, 0, 100) + '%';
      $('.sh', p).textContent = f.broken ? 'BREAK' : f.shield;
      p.classList.toggle('broken', !!f.broken);
      p.classList.toggle('charging', !!f.charge);
      $('.wk', p).innerHTML = f.weak.map((w) => (f.seen.has(w) ? UI.icon(w) : '<i class="el q">?</i>')).join('') + buffs(f);
      if (f.hp <= 0) p.classList.add('gone');
    }
  };
  const buffs = (u) =>
    Object.entries(u.buff)
      .map(([k, b]) => `<i class="bf ${b.n > 0 ? 'up' : 'dn'}">${{ atk: 'ATK', mag: 'MAG', def: 'DEF', spd: 'SPD' }[k]}</i>`)
      .join('') +
    (u.poison ? '<i class="bf dn">PSN</i>' : '') +
    (u.flag ? '<i class="bf fl">FLAG</i>' : '') +
    (u.taunt ? '<i class="bf up">TAUNT</i>' : '') +
    (u.reflect ? '<i class="bf up">MIRROR</i>' : '') +
    (u.lying ? '<i class="bf dn">NAP</i>' : '');
  const top = (u) => {
    const a = u.a,
      h = (a.hh || 2) * (a.s || 1) * 1.05 + (a.lift || 0);
    return [a.x, (a.y || 0) + h, a.z];
  };
  Fight.frame = () => {
    if (!root) return;
    const used = []; // plates sit over heads, and move up if they would cover one another
    for (const [f, p] of [...plates]
      .filter((q) => !q[0].gone)
      .map((q) => [...q, W.screen(...top(q[0]))])
      .sort((a, b) => b[2][1] - a[2][1])
      .map((q) => [q, q[1]])) {
      if (f[0].boss) {
        p.style.transform = 'translate(14px,14px)';
        used.push([14, 14, p.offsetWidth, p.offsetHeight]);
        continue;
      }
      const [sx, sy] = f[2],
        w = p.offsetWidth,
        h = p.offsetHeight,
        x = clamp(sx - w / 2, 6, W.size[0] - w - 6);
      let y = clamp(sy - h - 6, 44, W.size[1] * 0.6);
      for (const u of used) if (x < u[0] + u[2] + 4 && x + w + 4 > u[0] && y < u[1] + u[3] + 4 && y + h + 4 > u[1]) y = u[1] - h - 4;
      used.push([x, y, w, h]);
      p.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(4, y))}px)`;
    }
  };
  const banner = async (text, cls = '') => {
    if (G.bot) {
      G.spend(1);
      return;
    }
    const b = UI.el(`<div class="banner ${cls}"><span>${esc(text)}</span></div>`);
    root.append(b);
    await wait(cls === 'boss' ? 1.5 : 0.85);
    b.classList.add('out');
    setTimeout(() => b.remove(), 300);
  };
  const pop = (u, text, kind = '') => {
    if (G.bot || !root) return;
    const [x, y] = W.screen(u.a.x + R().range(-0.3, 0.3), (u.a.y || 0) + (u.a.hh || 2) * (u.a.s || 1) * 0.65 + (u.a.lift || 0), u.a.z),
      n = UI.el(`<span class="pop ${kind}">${esc(text)}</span>`);
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    root.append(n);
    setTimeout(() => n.remove(), 900 / Fight.speed + 200);
  };

  // ---------- moving about ----------
  const slide = (a, x, z, secs) => {
    G.spend(secs / 3);
    if (G.bot) {
      a.x = x;
      a.z = z;
      return Promise.resolve();
    }
    const fx = a.x,
      fz = a.z;
    return new Promise((r) =>
      W.fx({
        life: secs,
        step: (k) => {
          const e = 1 - (1 - k) ** 2;
          a.x = G.lerp(fx, x, e);
          a.z = G.lerp(fz, z, e);
        },
        end: r,
      }),
    );
  };
  const pose = (a, p) => {
    if (a.look) a.pose = p;
  };
  const jolt = (a, dir) => {
    if (G.bot) return;
    W.fx({ life: 0.22, step: (k) => (a.ox = Math.sin(k * 26) * 0.16 * (1 - k) + dir * 0.18 * Math.sin(k * 3.14)), end: () => (a.ox = 0) });
  };
  const SHAPE = {
    blade: 'slash',
    pierce: 'pierce',
    blunt: 'star',
    fire: 'flame',
    ice: 'ice',
    bolt: 'bolt',
    holy: 'beam',
    dark: 'claw',
    '': 'slash',
  };
  const hitFx = (t, el, big) => {
    const a = t.a,
      y = (a.y || 0) + (a.hh || 2) * (a.s || 1) * 0.48 + (a.lift || 0),
      c = COL[el],
      k = SHAPE[el],
      s = (big ? 3.4 : 2.3) * Math.max(1, Math.min(1.5, (a.hh * a.s) / 2.4));
    W.shape(k, a.x, ['flame', 'ice', 'bolt', 'beam'].includes(k) ? y + 0.25 : y, a.z + 0.3, c, {
      s,
      rot: k === 'slash' ? R().range(-0.8, 0.8) : k === 'star' ? R().range(0, 1) : 0,
      flip: t.side === 1,
      life: 0.34,
    });
    W.burst(a.x, y, a.z + 0.3, [c, 0xffffff], big ? 22 : 10, { speed: big ? 6 : 4 });
  };

  Fight.view = {
    refresh,
    say: async (t) => {
      await banner(t);
    },
    round: async () => refresh(),
    order: (b) => {
      const box = $('.order', root);
      if (!box || G.bot) return;
      box.replaceChildren(
        ...b.queue
          .filter((u) => u.hp > 0 && !u.down)
          .map((u, i) => {
            const d = UI.el(`<span class="${u.side ? 'foe' : 'pal'}${i ? '' : ' first'}" title="${esc(u.name)}"></span>`);
            d.append(UI.portrait(u.side ? foeFace(u) : faceOf(u)));
            return d;
          }),
      );
      refresh();
    },
    async start() {
      if (B.party.length > 1 && !G.bot) await wait(0.15);
    },
    async note(u, t) {
      pop(u, t, 'note');
      if (u.broken || /Dazed/.test(t)) pose(u.a, u.side ? 'hurt' : 'hurt');
      await wait(0.55);
    },
    async guard(u) {
      const a = u.a;
      Play.wish('speech');
      pose(a, 'cast');
      pop(u, '+Hype', 'hype');
      G.Au.sfx('guard');
      W.shape('ring', a.x, 1.1, a.z, 0x80c0ff, { s: 2.4, grow: 1, life: 0.4 });
      if (!G.bot) UI.live(R().pick(['here comes the flashback', 'monologue time', 'why does the enemy just wait', 'speech!']), {});
      const t = G.discover(G.save, G.S, 'internal-monologue-louder-than-the-action');
      if (t) UI.toast(t);
      await wait(0.5);
      pose(a, 'ready');
    },
    async flag(u) {
      Play.wish('flag');
      G.Au.sfx('flag');
      W.shape('flag', u.a.x, 3, u.a.z, 0xe04848, { s: 1.6, rise: 0.4, life: 1.1 });
      const l = R().pick([
        '"When this is over, I am going to open a small bakery."',
        '"I have never lost to somebody with that haircut."',
        '"There is a letter in my coat. Give it to my sister."',
        '"Go on ahead. I will catch up."',
        '"One more job, and then I retire."',
      ]);
      G.react?.('flag');
      await UI.say({ name: u.name, ...faceOf(u), text: l });
      UI.hush();
      const t = G.discover(G.save, G.S, 'death-flags');
      if (t) UI.toast(t);
      refresh();
    },
    async cast(u, s, id, boost) {
      if (boost >= 3) Play.wish('hype');
      pose(u.a, 'cast');
      G.Au.sfx('cast');
      W.burst(u.a.x, 0.4, u.a.z, [COL[s[1]], 0xffffff], 16, { speed: 2, up: 4, g: 1 });
      const big = boost >= 2 || s[2] >= 3;
      if (big) {
        W.want = { ...HOME, x: 19.6, z: 14.2, dist: 13, pitch: 0.2 };
        UI.live(boost >= 3 ? 'THE BUDGET WENT HERE' : 'oh this is the good bit', { big: 1 });
      }
      await banner(s[0]);
      if (big) W.want = { ...HOME };
    },
    async foeCast(u, name) {
      if (u.a.look) u.a.pose = 'cast';
      G.Au.sfx('cast');
      await banner(name, 'foe');
    },
    lie(u) {
      u.lieNow = 1;
      pose(u.a, 'ko');
    },
    async item(u, id) {
      pose(u.a, 'cast');
      G.Au.sfx('heal');
      await banner(D.ITEM[id].name);
      pose(u.a, 'ready');
    },
    revive(u) {
      pose(u.a, 'ready');
      W.burst(u.a.x, 1, u.a.z, [0xffe080, 0xffffff], 26, { up: 5 });
      pop(u, 'Up!', 'heal');
      refresh();
    },
    pop,
    async gacha(u, p) {
      G.Au.sfx('gacha');
      const c = D.RARITY[p[4]][1];
      W.shape('ring', u.a.x - 3, 1.6, u.a.z, parseInt(c.slice(1), 16), { s: 3.4, grow: 1.5, life: 0.8 });
      if (!G.bot) {
        const b = UI.el(`<div class="banner gacha" style="--c:${c}"><small>${p[0]}</small><span>${esc(G.cap(p[1]))}</span></div>`);
        root.append(b);
        await wait(1.2);
        b.remove();
      } else await wait(1.2);
      if (p[4] === 5) UI.live('a frog lol');
      if (p[4] === 1) UI.live('SSR!!!!!', { big: 1 });
    },
    async swing(u, ts, el, h, basic) {
      if (basic && h === 3 && !u.side) Play.wish('hype');
      const a = u.a,
        t = ts[0].a,
        melee = (basic || ['blade', 'blunt', 'pierce'].includes(el)) && ts.length === 1;
      if (!h) {
        u.moved = melee;
        if (melee) {
          pose(a, 's1');
          await slide(a, t.x + (u.side ? -1.5 : 1.5) * Math.max(1, t.s * 0.8), t.z + 0.12, 0.2);
        } else if (!u.side) await slide(a, a.hx - 1, a.hz, 0.12);
        else await slide(a, a.hx + 0.7, a.hz, 0.12);
      }
      pose(a, basic || melee ? 'atk' : 'cast');
      if (!a.look && !G.bot)
        W.fx({
          life: 0.2,
          step: (k) => {
            a.ox = (u.side ? 1 : -1) * Math.sin(k * 3.14) * 0.5;
          },
          end: () => (a.ox = 0),
        });
      G.Au.sfx('hit:' + (el || 'blade'));
      ts.forEach((x) => hitFx(x, el, ts.length === 1 && !basic));
      await wait(0.1);
    },
    reflect(u) {
      W.shape('ring', u.a.x, 1.2, u.a.z, 0xffffff, { s: 2.6, grow: 1 });
    },
    async hit(u, n, d) {
      const a = u.a;
      if (d.kind !== 'poison') {
        a.flash(1.6, d.weak ? 0xffffff : 0xffd0c0);
        jolt(a, u.side ? -1 : 1);
        if (u.hp > 0) pose(a, 'hurt');
      }
      pop(
        u,
        String(n),
        (d.crit ? 'crit ' : '') + (d.weak ? 'weak ' : '') + (u.side ? '' : 'ouch') + (d.kind === 'poison' ? ' poison' : ''),
      );
      if (d.weak && u.side) G.Au.sfx('weak');
      if (n > u.max * 0.3 || d.crit) {
        W.shake = Math.max(W.shake, G.save.opts.shake === false ? 0 : 0.7);
      }
      if (d.crit && R().chance(0.25)) UI.live(R().pick(['CRIT', '!!!!!', 'that had to hurt']));
      refresh();
      await wait(d.kind ? 0.25 : 0.16);
      const by = d.by;
      if (by && by !== u)
        setTimeout(
          () => {
            if (!by.a.gone && by.hp > 0 && !by.lieNow) {
              pose(by.a, 'ready');
              if (by.moved || by.a.x !== by.a.hx) slide(by.a, by.a.hx, by.a.hz, 0.18);
            }
          },
          G.bot ? 0 : 260 / Fight.speed,
        );
      if (u.hp > 0 && !u.broken)
        setTimeout(
          () => {
            if (!a.gone && u.hp > 0 && !u.lieNow) pose(a, 'ready');
          },
          G.bot ? 0 : 300 / Fight.speed,
        );
      await wait(0.12);
    },
    async broke(u, cancelled) {
      if (u.side) Play.wish('break');
      G.Au.sfx('break');
      UI.flash(0xffffff, 0.35);
      W.shake = Math.max(W.shake, 1);
      W.shape('ring', u.a.x, 1.3, u.a.z, 0xffe080, { s: 3.4, grow: 1.6, life: 0.5 });
      W.burst(u.a.x, 1.4, u.a.z, [0x90d0ff, 0xffffff, 0xffe080], 30, { speed: 7 });
      pose(u.a, 'hurt');
      if (!u.a.look) u.a.sy = 0.86;
      u.wasBroken = 1;
      refresh();
      await banner(cancelled ? 'Break! Attack cancelled' : 'Break!', 'brk');
      if (u.boss || R().chance(0.3)) UI.live(R().pick(['BREAK!!', 'GO GO GO', 'now!! hit it now', 'shields down']), { big: 1 });
    },
    recover(u) {
      u.a.sy = 1;
      pose(u.a, 'ready');
      refresh();
    },
    async die(u) {
      u.gone = 1;
      const a = u.a;
      plates.get(u)?.classList.add('gone');
      G.Au.sfx('die');
      W.burst(a.x, 1.2, a.z, [0xffffff, 0xb080ff, 0x8060d0], u.boss ? 60 : 22, { speed: u.boss ? 7 : 4, up: 3 });
      if (!G.bot)
        W.fx({
          life: u.boss ? 1 : 0.35,
          step: (k) => {
            a.sy = 1 - k;
            a.sx = 1 + k * 0.4;
          },
          end: () => {
            a.mesh.visible = false;
            a.shade.visible = false;
          },
        });
      refresh();
      if (u.boss && !(u.def.second && u.stage < 2)) {
        G.gameSpeed = 0.35;
        UI.flash(0xffffff, 0.8);
        W.shake = 1.4;
        await wait(1.1);
        G.gameSpeed = Fight.speed;
      } else await wait(0.2);
    },
    async fall(u) {
      pose(u.a, 'ko');
      if (!u.a.look) u.a.sy = 0.4;
      G.Au.sfx('fall');
      refresh();
      UI.live(R().pick([`${u.name.toUpperCase()} NOOO`, 'not them', 'press F', 'they will be fine. right?']));
      await wait(0.5);
    },
    async join(f) {
      addFoe(f);
      plate(f);
      refresh();
      G.Au.sfx('alert');
      W.burst(f.a.x, 1, f.a.z, 0xffffff, 16);
      await banner(`${f.name} joins in`, 'foe');
    },
    async speech(u, t) {
      W.want = { ...HOME, x: 14.4, z: 13.6, dist: 14, pitch: 0.22 };
      W.shake = 0.8;
      await UI.say(t[0] === '(' ? { text: G.fill(G.S, t.slice(1, -1)) } : { name: u.name, ...foeFace(u), text: G.fill(G.S, t) });
      UI.hush();
      W.want = { ...HOME };
    },
    async second(u) {
      G.Au.play('final');
      const a = u.a;
      a.sx = 1;
      a.sy = 1;
      a.mesh.visible = a.shade.visible = true;
      u.gone = 0;
      plates.get(u)?.classList.remove('gone');
      a.s *= 1.22;
      if (u.boss === 'demonlord' || u.boss === 'goddess') a.flash(2, 0xff4060);
      W.want = { ...HOME, x: 13.6, dist: 13.5, pitch: 0.2 };
      for (let i = 0; i < 3; i++) {
        W.shake = 1.2;
        W.burst(a.x, 1.5, a.z, [0xff5070, 0xffc080, 0xffffff], 30, { speed: 7 });
        UI.flash(0xffffff, 0.3);
        G.Au.sfx('thud');
        await wait(0.35);
      }
      refresh();
      await banner('A second health bar!', 'boss');
      UI.live('CALLED IT', { big: 1 });
      UI.live('every single time');
      W.want = { ...HOME };
    },
    async charge(u, name) {
      G.Au.sfx('charge');
      u.a.flash(1.4, 0xff4040);
      W.burst(u.a.x, 0.3, u.a.z, [0xff5050, 0xffb060], 30, { speed: 2.5, up: 5, g: 0 });
      refresh();
      await banner(`${u.name} is preparing ${name}`, 'warn');
      UI.live(R().pick(['GUARD', 'break it!! break it!!', 'uh oh', 'why is the music different']));
    },
    async big(u, name) {
      G.Au.sfx('big');
      W.want = { ...HOME, x: 16, dist: 15.5 };
      await banner(name, 'warn');
      W.shake = 1.6;
      UI.flash(0xffd0a0, 0.5);
      W.want = { ...HOME };
    },
    // ---------- what the player picks ----------
    choose: (u, b) =>
      new Promise((res) => {
        let boost = 0,
          off = null;
        const s = G.S,
          tip = $('.tip', root),
          A = u.a;
        slide(A, A.hx - 0.9, A.hz, 0.14);
        G.Au.sfx('turn');
        refresh();
        const finish = (a) => {
          off?.();
          off = null;
          tip.textContent = '';
          cmd.innerHTML = '';
          root.classList.remove('picking');
          for (const p of plates.values()) {
            p.classList.remove('aim');
            p.tabIndex = -1;
            p.onclick = null;
          }
          for (const r of rows.values()) {
            r.classList.remove('aim');
            r.onclick = null;
          }
          UI.wait(0).then(() => 0);
          G.spend(3);
          if (!['guard', 'attack', 'skill'].includes(a.type)) slide(A, A.hx, A.hz, 0.12);
          Fight.cancel = null;
          res({ ...a, boost });
        };
        Fight.cancel = () => finish(b.think(u));
        const live = b.alive(1),
          key = (a) => {
            if (a === 'more' || a === 'less') {
              bump(a === 'more' ? 1 : -1);
              return true;
            }
            if (a === 'auto' || a === 'speed') {
              Fight.toggle(a);
              return true;
            }
            return false;
          };
        const bump = (d) => {
          boost = clamp(boost + d, 0, Math.min(3, u.hype));
          paintHype();
          G.Au.sfx('hype' + boost);
          if (d > 0 && boost) W.burst(A.x, 0.5, A.z, [0xffb040, 0xffe080], 6 + boost * 6, { up: 3 + boost, speed: 2 });
        };
        const hypeRow = () =>
          `<div class="boost"><button class="less" aria-label="Less Hype"${boost ? '' : ' disabled'}>−</button><span>Hype ${[1, 2, 3].map((i) => `<i class="${i <= boost ? 'on' : i <= u.hype ? '' : 'no'}"></i>`).join('')}</span><button class="more" aria-label="More Hype"${boost < Math.min(3, u.hype) ? '' : ' disabled'}>+</button></div>`;
        const paintHype = () => {
            const h = $('.boost', cmd);
            if (h) {
              h.outerHTML = hypeRow();
              wireHype();
            }
          },
          wireHype = () => {
            $('.less', cmd).onclick = () => bump(-1);
            $('.more', cmd).onclick = () => bump(1);
          };
        const show = (html, back, o = {}) => {
          off?.();
          cmd.innerHTML = html;
          if ($('.boost', cmd)) wireHype();
          cmd.querySelectorAll('[data-tip]').forEach((q) => {
            const f = () => (tip.textContent = q.dataset.tip);
            q.onfocus = f;
            q.onmouseenter = f;
          });
          off = UI.nav(cmd, { back, key, ...o });
        };
        const aim = (list, mine, a, back) => {
          if (list.length === 1 && !mine) return finish({ ...a, target: list[0] });
          off?.();
          cmd.innerHTML = `<div class="title">Choose a target</div><button class="backb">Back</button>`;
          $('.backb', cmd).onclick = back;
          root.classList.add('picking');
          let i = Math.max(
              0,
              list.findIndex((t) => t.broken),
            ),
            els = list.map((t) => (mine ? rows : plates).get(t));
          const mark = () =>
            els.forEach((e, n) => {
              e.classList.toggle('aim', n === i);
              const t = list[n];
              t.a.flash(n === i ? 0.5 : 0, 0xffffff);
            });
          els.forEach((e, n) => {
            e.onclick = () => {
              finish({ ...a, target: list[n] });
            };
            e.onmouseenter = () => {
              i = n;
              mark();
            };
          });
          mark();
          const undo = () => {
            els.forEach((e) => {
              e.classList.remove('aim');
              e.onclick = null;
            });
            root.classList.remove('picking');
            back();
          };
          $('.backb', cmd).onclick = undo;
          off = UI.push((k) => {
            if (key(k)) return true;
            if (k === 'ok') {
              finish({ ...a, target: list[i] });
              return true;
            }
            if (k === 'back') {
              undo();
              return true;
            }
            if (['up', 'left'].includes(k)) {
              i = (i + els.length - 1) % els.length;
              mark();
              G.Au.sfx('move');
            }
            if (['down', 'right'].includes(k)) {
              i = (i + 1) % els.length;
              mark();
              G.Au.sfx('move');
            }
            return true;
          });
        };
        const main = () => {
          tip.textContent = '';
          const boss = b.foes.some((f) => f.boss),
            any = Object.values(b.items).some((n) => n > 0);
          show(
            `<div class="title">${esc(u.name)}</div>${hypeRow()}<button data-first data-a="attack" data-tip="Hit one enemy (${D.EL[u.el][0]}). Each Hype adds another hit."><span>Attack</span>${UI.icon(u.el)}</button><button data-a="skills" data-tip="Use a skill. Each Hype makes it 55% stronger."><span>Skills</span></button><button data-a="guard" data-tip="Talk about your feelings. Halves damage until your next turn, and gives 1 extra Hype and some mana."><span>Monologue</span></button><button data-a="items"${any ? '' : ' disabled'} data-tip="Use something from your bag."><span>Items</span></button><button data-a="flag"${b.flagUsed ? ' disabled' : ''} data-tip="Once a battle. Say something that gets people killed: +3 Hype and more damage dealt, but much more damage taken, for two turns."><span>Death flag</span></button>${boss ? '' : '<button data-a="flee" data-tip="Run away. It usually works."><span>Run</span></button>'}`,
            null,
          );
          cmd.querySelectorAll('[data-a]').forEach(
            (q) =>
              (q.onclick = () => {
                G.Au.sfx('pick');
                const k = q.dataset.a;
                if (k === 'attack') aim(live, false, { type: 'attack' }, main);
                else if (k === 'skills') skills();
                else if (k === 'items') items();
                else {
                  boost = 0;
                  finish({ type: k });
                }
              }),
          );
        };
        const skills = () => {
          show(
            `<div class="title">Skills <small>${u.pk.free ? 'free' : u.mp + ' mana'}</small></div>${hypeRow()}<div class="list">${u.skills
              .map((id, i) => {
                const k = D.SKILL[id],
                  ok = b.can(u, id);
                return `<button data-k="${id}"${i ? '' : ' data-first'}${ok ? '' : ' disabled'} data-tip="${esc(k[6])}${k[3] === 'all' ? ' Hits every enemy.' : ''}">${UI.icon(k[1])}<span>${esc(k[0])}</span><small>${k[5].cost ? k[5].cost + 'g' : k[5].once && u.once?.[id] ? 'used' : b.cost(u, id) || ''}</small></button>`;
              })
              .join('')}</div><button class="backb">Back</button>`,
            main,
          );
          $('.backb', cmd).onclick = main;
          cmd.querySelectorAll('[data-k]').forEach(
            (q) =>
              (q.onclick = () => {
                G.Au.sfx('pick');
                const id = q.dataset.k,
                  k = D.SKILL[id],
                  a = { type: 'skill', id };
                if (k[3] === 'one') aim(live, false, a, skills);
                else if (k[3] === 'ally')
                  aim(
                    b.party.filter((p) => !p.down),
                    true,
                    a,
                    skills,
                  );
                else finish(a);
              }),
          );
        };
        const items = () => {
          const list = Object.keys(D.ITEM).filter((id) => b.items[id] > 0);
          show(
            `<div class="title">Items</div><div class="list">${list.map((id, i) => `<button data-k="${id}"${i ? '' : ' data-first'} data-tip="${esc(D.ITEM[id].tip)}"><span>${esc(D.ITEM[id].name)}</span><small>×${b.items[id]}</small></button>`).join('')}</div><button class="backb">Back</button>`,
            main,
          );
          boost = 0;
          $('.backb', cmd).onclick = main;
          cmd.querySelectorAll('[data-k]').forEach(
            (q) =>
              (q.onclick = () => {
                G.Au.sfx('pick');
                const id = q.dataset.k,
                  it = D.ITEM[id],
                  a = { type: 'item', id };
                if (it.tgt === 'ally')
                  aim(
                    b.party.filter((p) => !p.down),
                    true,
                    a,
                    items,
                  );
                else if (it.tgt === 'down') {
                  const d = b.party.filter((p) => p.down);
                  if (!d.length) {
                    tip.textContent = 'Nobody needs that yet.';
                    return;
                  }
                  aim(d, true, a, items);
                } else finish(a);
              }),
          );
        };
        void s;
        main();
      }),
  };
  const foeFace = (f) => (f.a.look ? { look: f.a.look } : { px: f.a.o.px });

  // ---------- afterwards ----------
  const results = async (r, o) => {
    const s = G.S,
      st = r.stats;
    if (r.unhurt) Play.wish('clean');
    for (const u of B.party) if (!u.down) pose(u.a, 'win');
    G.Au.play(o.boss ? 'win' : null);
    if (!o.boss) G.Au.sfx('win');
    W.want = { ...HOME, x: 21, z: 14.4, dist: 14.5, pitch: 0.24 };
    $('.cmd', root).innerHTML = '';
    $('.order', root).replaceChildren();
    const goldUp = s.hero.pas?.gold || 1,
      gold = Math.round(r.gold * goldUp);
    s.gold += gold;
    const ups = G.gainXp(s, r.xp);
    let aud = 0;
    if (r.unhurt) aud += o.boss ? 2 : 0.4;
    if (st.breaks) aud += Math.min(o.boss ? 3 : 0.6, st.breaks * (o.boss ? 1 : 0.3));
    if (st.flagged) aud += 1.5;
    if (o.boss) aud += 1.5;
    if (st.hyped) aud += Math.min(1, st.hyped * 0.2);
    const met = r.result === 'win' && B.foes.find((f) => !f.boss && f.trope && !s.seen.includes(f.trope));
    if (met) UI.toast(G.discover(G.save, s, met.trope));
    const d = G.rate(s, aud);
    G.spend(o.boss ? 4 : 2);
    if (G.bot) {
      G.bot.fought?.(r, o, B);
      return;
    }
    const by = {};
    for (const u of ups) {
      const k = u.m.name;
      by[k] = by[k] || { lv: 0, learned: [] };
      by[k].lv = u.lv;
      by[k].learned.push(...u.learned);
    }
    const box = UI.el(
      `<button class="spoils${o.boss ? ' big' : ''}"><h3>${o.boss ? 'Boss defeated' : 'Victory'}</h3><p><b>${r.xp}</b> experience <b>${gold}</b> gold ${d >= 0.5 ? `<b>+${Math.round(d)}</b> audience` : ''}</p>${Object.entries(
        by,
      )
        .map(
          ([k, v]) =>
            `<p class="up"><b>${esc(k)}</b> reaches level ${v.lv}${v.learned.length ? `, and learns <b>${v.learned.map((x) => esc(D.SKILL[x][0])).join(', ')}</b>` : ''}</p>`,
        )
        .join('')}</button>`,
    );
    root.append(box);
    if (ups.length) G.Au.sfx('level');
    await new Promise((go) => {
      const off = UI.push((a) => {
        if (a === 'ok' || a === 'back') {
          off();
          go();
        } else if (a === 'speed' || a === 'auto') Fight.toggle(a);
        return true;
      });
      box.onclick = () => {
        off();
        go();
      };
      if (Fight.auto || !o.boss)
        setTimeout(
          () => {
            off();
            go();
          },
          ups.length ? 3200 : 1700,
        );
    });
    box.remove();
  };
})();
