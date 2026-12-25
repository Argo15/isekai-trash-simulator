// The pause menu, the trope book, and the doors in town.
(() => {
  const D = G.D,
    UI = G.UI,
    { esc } = G,
    $ = UI.$,
    Menu = (G.Menu = {});
  const pct = (a, b) => `${Math.round((a / b) * 100)}%`;
  const statRow = (st, k) => `<span><small>${G.STAT[k]}</small><b>${st[k]}</b></span>`;
  const TABS = [
    ['party', 'Party'],
    ['gear', 'Gear'],
    ['book', 'Book of Tropes'],
    ['story', 'Story so far'],
    ['settings', 'Settings'],
  ];

  Menu.open = (tab = 'party') => {
    if (G.bot) return Promise.resolve();
    return new Promise((res) => {
      const s = G.S,
        tabs = s?.hero ? TABS : TABS.filter((t) => ['book', 'settings'].includes(t[0]));
      if (!tabs.some((t) => t[0] === tab)) tab = tabs[0][0];
      const box = UI.el(
          `<div class="menu"><nav role="tablist">${tabs.map((t) => `<button role="tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}<button class="shut" aria-label="Close">Close</button></nav><main></main></div>`,
        ),
        main = $('main', box);
      $('#layers').append(box);
      let off;
      const close = () => {
        off();
        box.remove();
        G.store();
        G.Play.refresh?.();
        res();
      };
      const show = (t) => {
        tab = t;
        box.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
        box.querySelector(`[data-tab=${t}]`).focus({ preventScroll: true });
        main.innerHTML = '';
        main.className = 'pg-' + t;
        main.scrollTop = 0;
        PAGE[t](main, show, close);
      };
      box.querySelectorAll('[data-tab]').forEach(
        (b) =>
          (b.onclick = () => {
            G.Au.sfx('page');
            show(b.dataset.tab);
          }),
      );
      $('.shut', box).onclick = close;
      off = UI.nav(box, {
        back: close,
        key: (a) => {
          if (a === 'less' || a === 'more') {
            const i = tabs.findIndex((t) => t[0] === tab);
            G.Au.sfx('page');
            show(tabs[(i + (a === 'more' ? 1 : tabs.length - 1)) % tabs.length][0]);
            return true;
          }
          return false;
        },
      });
      show(tab);
      G.Au.sfx('page');
    });
  };

  const PAGE = {
    party(main, show) {
      const s = G.S,
        all = [s.hero, ...s.crew];
      main.append(
        UI.el(
          `<p class="lead"><b>${esc(s.title)}</b><br>Up to three companions travel with you. ${s.crew.length > 3 ? 'The rest wait at the inn, and still learn a little.' : ''}</p>`,
        ),
      );
      const list = UI.el('<div class="people"></div>');
      main.append(list);
      for (const m of all) {
        const st = G.statsOf(m),
          on = m.id === 'hero' || s.active.includes(m.id),
          sk = G.skillsOf(m),
          nextSk =
            m.id === 'hero'
              ? null
              : [
                  [3, 1],
                  [6, 2],
                ].find(([lv]) => m.lv < lv);
        const c = UI.el(
          `<article class="person${on ? '' : ' away'}"><div class="pic"></div><header><h3>${esc(m.name)}</h3><small>${m.id === 'hero' ? `${esc(G.cap(m.role))}, level ${m.lv}` : `${G.cap(m.role)}, level ${m.lv} <span class="hearts" title="Friendship">${'♥'.repeat(m.bond)}${'♡'.repeat(3 - m.bond)}</span>`}</small>${UI.bar(m.xp / G.xpFor(m.lv), 'xp')}</header><div class="stats">${['hp', 'mp', 'atk', 'mag', 'def', 'spd'].map((k) => statRow(st, k)).join('')}</div><ul>${sk.map((id) => `<li>${UI.icon(D.SKILL[id][1])}<b>${esc(D.SKILL[id][0])}</b> ${esc(D.SKILL[id][6])}</li>`).join('')}${nextSk ? `<li class="later">Another skill at level ${nextSk[0]}</li>` : ''}${m.id !== 'hero' && m.bond < 2 ? '<li class="later">A special skill with two hearts of friendship</li>' : ''}${m.id === 'hero' && s.power && !D.POWER[s.power].skill ? `<li><b>${esc(G.T[s.power].name)}</b> ${esc(D.POWER[s.power].tip)}</li>` : ''}</ul>${m.id === 'hero' ? '' : `<button class="swap">${on ? 'Rest at the inn' : s.active.length < 3 ? 'Travel with you' : 'Party is full'}</button>`}</article>`,
        );
        $('.pic', c).append(UI.portrait(G.Play.face(s, m)));
        const b = $('.swap', c);
        if (b) {
          b.disabled = !on && s.active.length >= 3;
          b.onclick = () => {
            if (on) s.active = s.active.filter((x) => x !== m.id);
            else s.active.push(m.id);
            if (!s.active.includes(s.c1)) G.casting(s);
            show('party');
          };
        }
        list.append(c);
      }
    },
    gear(main, show) {
      const s = G.S;
      main.append(
        UI.el(
          `<div class="lead row"><p>${s.gold} gold. ${
            Object.entries(s.items)
              .filter((i) => i[1] > 0)
              .map(([k, n]) => `${D.ITEM[k].name} ×${n}`)
              .join(', ') || 'No items'
          }.</p><button class="best">Wear the best of everything</button></div>`,
        ),
      );
      $('.best', main).onclick = () => {
        G.autoEquip(s);
        G.Au.sfx('gain');
        show('gear');
      };
      const list = UI.el('<div class="people"></div>');
      main.append(list);
      for (const m of [s.hero, ...s.crew]) {
        const c = UI.el(
          `<article class="person"><div class="pic"></div><header><h3>${esc(m.name)}</h3></header><div class="slots">${[
            'weapon',
            'armour',
            'charm',
          ]
            .map((k) => {
              const g = m.gear[k];
              return `<button data-s="${k}"><small>${G.cap(k)}</small>${g ? `<b>${UI.gem(g.id)}${esc(g.name)}</b><span>${G.gearText(g)}</span>` : '<b class="none">Nothing</b>'}</button>`;
            })
            .join('')}</div></article>`,
        );
        $('.pic', c).append(UI.portrait(G.Play.face(s, m)));
        c.querySelectorAll('[data-s]').forEach(
          (b) =>
            (b.onclick = async () => {
              const k = b.dataset.s,
                opts = s.bag.filter((g) => g.slot === k).sort((a, q) => G.gearScore(m, q) - G.gearScore(m, a));
              const v = await UI.ask(
                `<h2>${G.cap(k)} for ${esc(m.name)}</h2><div class="list">${opts.map((g, i) => `<button data-v="${i}">${UI.gem(g.id)}<span><b>${esc(g.name)}</b><small>${G.gearText(g)}</small></span></button>`).join('') || '<p>Nothing else in the bag fits.</p>'}</div><div class="row">${m.gear[k] ? '<button data-v="off">Take it off</button>' : ''}<button data-v="no">Back</button></div>`,
                { back: 'no' },
              );
              if (v === 'no') return;
              if (m.gear[k]) s.bag.push(m.gear[k]);
              m.gear[k] = v === 'off' ? null : opts[+v];
              if (v !== 'off') s.bag.splice(s.bag.indexOf(opts[+v]), 1);
              G.Au.sfx('gain');
              show('gear');
            }),
        );
        list.append(c);
      }
    },
    book(main) {
      const save = G.save,
        all = Object.values(G.T),
        n = Object.keys(save.book).length,
        lv = G.savvy(save),
        next = G.SAVVY[lv];
      const counts = {};
      for (const t of all) {
        const c = (counts[t.common] = counts[t.common] || [0, 0]);
        c[1]++;
        if (save.book[t.id]) c[0]++;
      }
      main.append(
        UI.el(
          `<section class="lead"><h2>${n} of ${all.length.toLocaleString('en-GB')} tropes</h2><p class="rar">${[5, 4, 3, 2, 1].map((c) => `<span style="--c:${D.RARITY[c][1]}"><i class="gem"></i>${D.RARITY[c][0]} ${counts[c][0]}/${counts[c][1]}</span>`).join('')}</p><p>${lv ? `You are a <b>${G.SAVVY[lv - 1][1]}</b>. ` : ''}${next ? `At ${next[0]} tropes you become a <b>${next[1]}</b>. ${next[2]}` : 'There is nothing left to teach you.'}</p>${
            lv
              ? `<ul class="savvy">${G.SAVVY.slice(0, lv)
                  .map((l) => `<li><b>${l[1]}</b> ${l[2]}</li>`)
                  .join('')}</ul>`
              : ''
          }</section>`,
        ),
      );
      const wrap = UI.el('<div class="shelves"></div>'),
        info = UI.el('<aside class="info"><p>Every square is a trope. Coloured ones are yours. Pick one to read it.</p></aside>');
      main.append(info, wrap);
      G.DATA.cats.forEach(([, name], ci) => {
        const ts = all.filter((t) => t.cat === ci).sort((a, b) => a.common - b.common),
          got = ts.filter((t) => save.book[t.id]).length,
          sec = UI.el(
            `<section><h3>${esc(name)} <small>${got}/${ts.length}</small></h3><div class="cells">${ts.map((t) => `<button class="cell${save.book[t.id] ? ' got' : ''}" style="--c:${D.RARITY[t.common][1]}" data-t="${t.id}" aria-label="${save.book[t.id] ? esc(t.name) : 'Undiscovered'}"${save.book[t.id] ? '' : ' tabindex="-1"'}></button>`).join('')}</div></section>`,
          );
        wrap.append(sec);
      });
      const read = (b) => {
        const t = G.T[b.dataset.t],
          k = save.book[t.id];
        info.innerHTML = k
          ? `<small style="color:${D.RARITY[t.common][1]}">${D.RARITY[t.common][0]}</small><h3>${esc(t.name)}</h3><p>${esc(t.text)}</p><small>Found in ${k.n === 1 ? 'one story' : k.n + ' stories'}. First met in "${esc(k.s)}".</small>${
              t.seen.length
                ? `<small>As seen in ${t.seen
                    .slice(0, 4)
                    .map((w) => esc(G.DATA.works[w]))
                    .join(', ')}.</small>`
                : ''
            }`
          : `<small style="color:${D.RARITY[t.common][1]}">${D.RARITY[t.common][0]}</small><h3>???</h3><p>You have not met this one yet.</p>`;
      };
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('.cell');
        if (b) read(b);
      });
      wrap.addEventListener('focusin', (e) => {
        const b = e.target.closest('.cell');
        if (b) read(b);
      });
      wrap.addEventListener('mouseover', (e) => {
        const b = e.target.closest('.cell');
        if (b) read(b);
      });
    },
    story(main) {
      const s = G.S,
        by = {};
      for (const [se, ep, q, a, t] of s.log) {
        const k = `Season ${se}, episode ${ep}`;
        (by[k] = by[k] || []).push([q, a, t]);
      }
      main.append(
        UI.el(
          `<section class="lead"><h2>${esc(s.title)}</h2><p>${s.seen.length} tropes so far. ${s.deaths ? `You have died ${s.deaths} ${s.deaths === 1 ? 'time' : 'times'}.` : 'You have not died yet, apart from the once.'} ${s.stats.fights} fights, ${s.stats.breaks} shields broken.</p></section>`,
        ),
      );
      const keys = Object.keys(by);
      if (!keys.length) main.append(UI.el('<p class="empty">Nothing has happened yet. It is a very quiet first page.</p>'));
      for (const k of keys)
        main.append(
          UI.el(
            `<section class="past"><h3>${k}</h3>${by[k].map(([q, a, t]) => `<p>${esc(q)} <b style="color:${t ? G.colour(t) : 'inherit'}">${esc(a)}</b></p>`).join('')}</section>`,
          ),
        );
    },
    settings(main, show, close) {
      const o = G.save.opts,
        range = (k, label) =>
          `<label><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${o[k]}" data-o="${k}"></label>`,
        pick = (k, label, list) =>
          `<label><span>${label}</span><select data-o="${k}">${list.map(([v, t]) => `<option value="${v}"${String(o[k]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
      main.append(
        UI.el(
          `<section class="set">${range('music', 'Music')}${range('sfx', 'Sound effects')}${pick('text', 'Text speed', [
            ['normal', 'Normal'],
            ['fast', 'Fast'],
            ['instant', 'Instant'],
          ])}${pick('live', 'Viewers’ comments', [
            [1, 'On'],
            [0, 'Off'],
          ])}${pick('shake', 'Screen shake', [
            ['true', 'On'],
            ['false', 'Off'],
          ])}${pick('quality', 'Picture quality', [
            ['auto', 'Automatic'],
            [1, 'High'],
            [0.7, 'Medium'],
            [0.5, 'Low'],
          ])}<div class="keys"><h3>Controls</h3><p><b>Move</b> arrow keys, WASD, or tap the ground. <b>Act</b> E, Enter or Space. <b>Menu</b> M or Tab. <b>Book</b> B.</p><p><b>In battle</b> Q and R change your Hype, T switches auto, F changes speed.</p></div><h3>Save</h3><p>The game saves by itself in this browser. To move it somewhere else, copy the code below.</p><textarea rows="3" spellcheck="false" aria-label="Save code"></textarea><div class="row"><button class="copy">Copy save code</button><button class="load">Load the code above</button>${G.S?.hero ? '<button class="quit">Save and go to the title</button>' : ''}</div><p class="say" role="status"></p></section>`,
        ),
      );
      main.querySelectorAll('[data-o]').forEach(
        (i) =>
          (i.oninput = () => {
            const k = i.dataset.o,
              v = i.value;
            o[k] = k === 'shake' ? v === 'true' : ['text', 'quality'].includes(k) && isNaN(+v) ? v : k === 'text' ? v : +v;
            G.Au.volume();
            if (k === 'quality') G.applyQuality();
            G.store();
          }),
      );
      const ta = $('textarea', main),
        say = $('.say', main);
      ta.value = G.saveCode();
      $('.copy', main).onclick = async () => {
        ta.value = G.saveCode();
        ta.select();
        try {
          await navigator.clipboard.writeText(ta.value);
          say.textContent = 'Copied.';
        } catch {
          say.textContent = 'Select the text and copy it by hand.';
        }
      };
      $('.load', main).onclick = () => {
        try {
          G.loadCode(ta.value);
          say.textContent = 'Loaded.';
          location.reload();
        } catch {
          say.textContent = 'That is not a save code from this game.';
        }
      };
      const q = $('.quit', main);
      if (q)
        q.onclick = () => {
          G.quit = true;
          close();
          G.leave?.();
        };
    },
  };

  // ---------- town ----------
  const discover = (id) => {
    const t = G.discover(G.save, G.S, id);
    if (t) UI.toast(t);
  };
  Menu.shop = async () => {
    const s = G.S,
      lv = G.levelOf(s),
      R = G.rng(s.seed + s.season * 9 + s.ep),
      key = `${s.season}.${s.ep}`;
    if (s.shopKey !== key) {
      s.shopKey = key;
      s.stock = ['weapon', 'armour', 'charm'].map((k) => {
        const q = R.weighted([
            [2, 3],
            [3, 4],
            [4, 1.5],
          ]),
          g = G.makeGear(k, q, lv + 0.5, R, G.save);
        return { g, price: Math.round((26 + lv * 13) * (0.5 + q * 0.32)) };
      });
    }
    if (G.bot) {
      for (const x of [...s.stock])
        if (s.gold > x.price + 60) {
          s.gold -= x.price;
          s.bag.push(x.g);
          s.stock.splice(s.stock.indexOf(x), 1);
          discover(x.g.id);
          G.Play.wish('shop');
        }
      while (s.gold > 90 && (s.items.potion || 0) < 5) {
        s.gold -= 30;
        s.items.potion = (s.items.potion || 0) + 1;
      }
      G.autoEquip(s);
      return;
    }
    let msg = 'Take your time. Do not touch the mirror.';
    while (true) {
      const v = await UI.ask(
        `<h2>The shop <span class="purse">${s.gold} gold</span></h2><p class="msg">${esc(msg)}</p><div class="list two">${s.stock.map((x, i) => `<button data-v="g${i}"${s.gold < x.price ? ' disabled' : ''}>${UI.gem(x.g.id)}<span><b>${esc(x.g.name)}</b><small>${G.cap(x.g.slot)}. ${G.gearText(x.g)}</small></span><em>${x.price}</em></button>`).join('')}${Object.entries(
          D.ITEM,
        )
          .filter(([k]) => k !== 'elixir' || s.season > 1)
          .map(
            ([k, it]) =>
              `<button data-v="i${k}"${s.gold < it.price ? ' disabled' : ''}><span><b>${esc(it.name)}</b><small>${esc(it.tip)} You have ${s.items[k] || 0}.</small></span><em>${it.price}</em></button>`,
          )
          .join(
            '',
          )}</div><div class="row">${s.bag.length ? `<button data-v="sell">Sell spare gear (+${sellValue(s)} gold)</button>` : ''}<button data-v="no" data-first>Leave</button></div>`,
        { back: 'no', cls: 'wide' },
      );
      if (v === 'no') break;
      if (v !== 'sell') G.Play.wish('shop');
      if (v === 'sell') {
        s.gold += sellValue(s);
        s.bag = [];
        msg = 'I will not ask whose chest that was.';
        G.Au.sfx('gain');
      } else if (v[0] === 'g') {
        const x = s.stock.splice(+v.slice(1), 1)[0];
        s.gold -= x.price;
        s.bag.push(x.g);
        G.autoEquip(s);
        msg = `${x.g.name}? Brave. No refunds.`;
        G.Au.sfx('gain');
        discover(x.g.id);
      } else {
        const k = v.slice(1);
        s.gold -= D.ITEM[k].price;
        s.items[k] = (s.items[k] || 0) + 1;
        msg = `${D.ITEM[k].name}. Shake well.`;
        G.Au.sfx('gain');
        if (!G.save.book[D.ITEM[k].trope]) discover(D.ITEM[k].trope);
      }
      UI.hud();
    }
  };
  const sellValue = (s) => s.bag.reduce((n, g) => n + Math.round((8 + g.lv * 4) * (0.4 + g.q * 0.2)), 0);
  Menu.smith = async () => {
    const s = G.S;
    if (G.bot) return;
    let msg = 'Hmph.';
    while (true) {
      const list = G.party(s).filter((m) => m.gear.weapon),
        price = (g) => Math.round((40 + g.lv * 12) * (1 + (g.up || 0)));
      const v = await UI.ask(
        `<h2>The smithy <span class="purse">${s.gold} gold</span></h2><p class="msg">${esc(msg)}</p><div class="list">${
          list
            .map((m, i) => {
              const g = m.gear.weapon;
              return `<button data-v="${i}"${s.gold < price(g) || (g.up || 0) >= 3 ? ' disabled' : ''}>${UI.gem(g.id)}<span><b>${esc(g.name)}${g.up ? ' +' + g.up : ''}</b><small>${esc(m.name)}. ${G.gearText(g)}</small></span><em>${(g.up || 0) >= 3 ? 'Perfect' : price(g)}</em></button>`;
            })
            .join('') || '<p>You have no weapons for him to be rude about.</p>'
        }</div><div class="row"><button data-v="no" data-first>Leave</button></div>`,
        { back: 'no' },
      );
      if (v === 'no') return;
      const g = list[+v].gear.weapon;
      s.gold -= price(g);
      g.up = (g.up || 0) + 1;
      for (const k in g.st) g.st[k] = Math.round(g.st[k] * 1.15 + 1);
      msg = G.dice.pick([
        'That edge was a disgrace. Better.',
        'Do not thank me. It is embarrassing for both of us.',
        'There. Try hitting things with the SHARP side.',
      ]);
      G.Au.sfx('hit:blunt');
      UI.hud();
    }
  };
  Menu.inn = async () => {
    const s = G.S;
    const price = 10 + s.season * 10;
    const v = await UI.ask(
      `<h2>The inn <span class="purse">${s.gold} gold</span></h2><p class="msg">“We have got one room left. It has got one bed. It has always got one bed.”</p><div class="row"><button data-v="yes"${s.gold < price ? ' disabled' : ''}>Stay the night (${price} gold)</button><button data-v="no" data-first>Leave</button></div>`,
      { back: 'no' },
    );
    if (v !== 'yes') return;
    s.gold -= price;
    G.rest(s);
    await UI.fade(1, 0.6);
    G.Au.sfx('heal');
    await UI.wait(0.6);
    await UI.fade(0, 0.8);
    if (s.innKey !== s.season + '.' + s.ep && s.active.length) {
      s.innKey = s.season + '.' + s.ep;
      const c = G.crewOf(s, G.dice.pick(s.active));
      await G.Play.voice(c.id, 'tease');
      G.bond(s, c, 1);
      UI.note(`${c.name} likes you more`, 'bond');
    }
    UI.note('Everybody is rested', 'good');
  };
  Menu.bounty = async (thing) => {
    const s = G.S;
    if (thing?.done) {
      await UI.say({ text: 'The board is empty. Somebody has drawn a small face where the notice was.' });
      return;
    }
    const R = G.rng(s.seed + s.season * 3 + s.ep * 17),
      biome = R.pick(Object.keys(D.FOES).filter((b) => s.season > 1 || !['sky', 'glitch', 'castle'].includes(b))),
      id = R.pick(D.FOES[biome].filter((f) => D.FOE[f][2])),
      n = s.active.length ? 3 : 2,
      gold = Math.round(70 + G.levelOf(s) * 26);
    const v = await UI.ask(
      `<h2>Wanted</h2><p class="msg">${n} × <b>${esc(D.FOE[id][0])}</b>, tougher than usual. Last seen being tougher than usual.</p><p>Reward: ${gold} gold and a piece of good gear.</p><div class="row"><button data-v="yes" data-first>Take the job</button><button data-v="no">Not today</button></div>`,
      { back: 'no' },
    );
    if (v !== 'yes') return;
    const r = await G.Play.fight({ foes: Array.from({ length: n }, () => ({ id })), biome, up: 1.6 });
    if (r !== 'win') return;
    if (thing) thing.done = 1;
    G.Play.wish('bounty');
    const g = G.makeGear('any', 4, G.levelOf(s) + 1, G.dice, G.save);
    s.gold += gold;
    s.bag.push(g);
    G.autoEquip(s);
    UI.note(`+${gold} gold`, 'gold');
    await UI.say({
      text: `The reward is ${g.name}. ${G.cap(G.gearText(g))}. The receptionist looks relieved, and then looks at the damage to the road.`,
    });
    G.Play.showGear(g);
    discover('guild-registration');
  };
  void pct;
})();
