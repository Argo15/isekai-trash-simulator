// Everything drawn over the world: dialogue, choices, cards, menus and input.
(() => {
  const D = G.D,
    { esc } = G,
    $ = (s, r = document) => r.querySelector(s);
  const UI = (G.UI = {});
  const el = (UI.el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  });
  UI.$ = $;

  // ---------- time ----------
  // All waiting goes through here, so the self-playing test can run the same game at speed. G.clock counts the seconds a person would need.
  G.clock = 0;
  G.tempo = 1;
  G.spend = (s) => (G.clock += s);
  UI.wait = (s) => {
    G.spend(s);
    return new Promise((r) => (G.bot ? setTimeout(r, 0) : setTimeout(r, (s * 1000) / G.tempo)));
  };

  // ---------- input ----------
  const KEY = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    KeyW: 'up',
    KeyS: 'down',
    KeyA: 'left',
    KeyD: 'right',
    Enter: 'ok',
    Space: 'ok',
    KeyE: 'ok',
    KeyZ: 'ok',
    Escape: 'back',
    KeyX: 'back',
    Backspace: 'back',
    Tab: 'menu',
    KeyM: 'menu',
    KeyB: 'book',
    Digit1: '1',
    Digit2: '2',
    Digit3: '3',
    Digit4: '4',
    KeyQ: 'less',
    KeyR: 'more',
    KeyF: 'speed',
    KeyT: 'auto',
  };
  UI.held = new Set();
  const stack = [];
  UI.push = (h) => {
    stack.push(h);
    return () => {
      const i = stack.indexOf(h);
      if (i >= 0) stack.splice(i, 1);
    };
  };
  UI.top = () => stack[stack.length - 1];
  UI.act = (a, e) => {
    const h = UI.top();
    return h ? h(a, e) : false;
  };
  addEventListener('keydown', (e) => {
    if (e.target.matches?.('input,textarea,select')) {
      if (e.key === 'Enter' && e.target.matches('input')) UI.act('ok', e);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const a = KEY[e.code];
    if (!a) return;
    if (['up', 'down', 'left', 'right'].includes(a)) UI.held.add(a);
    if (e.repeat && ['ok', 'back', 'menu', 'book', 'auto', 'speed'].includes(a)) {
      e.preventDefault();
      return;
    }
    G.Au?.wake();
    UI.act(a, e);
    e.preventDefault();
  });
  addEventListener('keyup', (e) => UI.held.delete(KEY[e.code]));
  addEventListener('blur', () => UI.held.clear());
  addEventListener('pointerdown', () => G.Au?.wake(), true);

  // Arrow keys move between whatever buttons are on screen; Enter presses the one in focus.
  UI.nav = (root, o = {}) => {
    const list = () => [...root.querySelectorAll('button:not([disabled]),input,select,a[href]')].filter((b) => b.offsetParent !== null);
    const focus = (b) => {
      if (!b) return;
      b.focus({ preventScroll: true });
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    const first = root.querySelector('[data-first]');
    if (!o.quiet)
      setTimeout(() => {
        if (!root.contains(document.activeElement)) focus(first || list()[0]);
      }, 0);
    const off = UI.push((a) => {
      if (o.key?.(a)) return true;
      const now = document.activeElement,
        all = list();
      if (a === 'back' || a === 'menu') {
        if (o.back) {
          G.Au?.sfx('back');
          o.back();
          return true;
        }
        return false;
      }
      if (a === 'ok') {
        if (root.contains(now) && now.click && now !== document.body) now.click();
        else focus(all[0]);
        return true;
      }
      if (/^[1-4]$/.test(a) && o.digits) {
        all[+a - 1]?.click();
        return true;
      }
      if (['up', 'down', 'left', 'right'].includes(a)) {
        if (!root.contains(now)) {
          focus(first || all[0]);
          return true;
        }
        const r = now.getBoundingClientRect(),
          cx = r.x + r.width / 2,
          cy = r.y + r.height / 2;
        let best,
          bs = 1e9;
        for (const b of all) {
          if (b === now) continue;
          const q = b.getBoundingClientRect(),
            dx = q.x + q.width / 2 - cx,
            dy = q.y + q.height / 2 - cy,
            along = { up: -dy, down: dy, left: -dx, right: dx }[a],
            side = Math.abs(a === 'up' || a === 'down' ? dx : dy);
          if (along < 6) continue;
          const s = along + side * 2.2;
          if (s < bs) {
            bs = s;
            best = b;
          }
        }
        if (best) {
          focus(best);
          G.Au?.sfx('move');
        }
        return true;
      }
      return false;
    });
    return off;
  };

  // ---------- pictures ----------
  UI.portrait = (m, scale = 3) => {
    // a face for a person, companion or creature
    const look = m.look || m,
      key = JSON.stringify(look) + (m.px ? 'px' + m.pxName : '');
    let c;
    if (m.px) {
      const p = m.px.canvas(1);
      c = document.createElement('canvas');
      c.width = 34;
      c.height = 30;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      const k = Math.min(1, 32 / p.width, 28 / p.height);
      x.drawImage(p, (34 - p.width * k) / 2, 30 - p.height * k, p.width * k, p.height * k);
    } else c = G.portrait(look).canvas(1);
    void key;
    void scale;
    c.className = 'face';
    return c;
  };
  const ICON = {
    blade: ['......22', '.....22.', '....22..', '1..22...', '.122....', '.31.....', '3.11....', '........'],
    pierce: ['......22', '.....222', '....222.', '...31...', '..31....', '.31.....', '31......', '........'],
    blunt: ['.2222...', '222222..', '222222..', '.2222...', '...31...', '...31...', '...31...', '...31...'],
    fire: ['...2....', '..22....', '..222.2.', '.22222..', '.221222.', '2211122.', '.21112..', '..222...'],
    ice: ['...2....', '.2.2.2..', '..222...', '222122..', '..222...', '.2.2.2..', '...2....', '........'],
    bolt: ['...222..', '..222...', '.222....', '.22222..', '...22...', '..22....', '.22.....', '.2......'],
    holy: ['...2....', '...2....', '.22222..', '...2....', '...2....', '...2....', '..222...', '........'],
    dark: ['..2222..', '.222....', '222.....', '222.....', '222.....', '.222...2', '..22222.', '...222..'],
  };
  const icons = {};
  UI.icon = (name) => {
    if (!icons[name]) {
      const c = document.createElement('canvas');
      c.width = c.height = 8;
      const x = c.getContext('2d'),
        base = '#' + D.EL[name][1].toString(16).padStart(6, '0');
      ICON[name].forEach((r, j) =>
        [...r].forEach((q, i) => {
          if (q === '.') return;
          x.fillStyle = q === '2' ? base : q === '1' ? '#fff' : '#9a7048';
          x.fillRect(i, j, 1, 1);
        }),
      );
      icons[name] = c.toDataURL();
    }
    return `<img class="el" src="${icons[name]}" alt="${D.EL[name][0]}" title="${D.EL[name][0]}">`;
  };
  UI.gem = (id) => `<i class="gem" style="--c:${G.colour(id)}"></i>`;
  UI.bar = (v, cls) => `<span class="bar ${cls}"><i style="width:${G.clamp(v * 100, 0, 100)}%"></i></span>`;

  // ---------- dialogue ----------
  const talk = $('#talk');
  UI.say = async ({ name, look, px, text, mood, bubble }) => {
    G.spend(Math.max(1.3, text.length / 15) + 0.35);
    if (G.bot) {
      G.bot.said?.(name, text);
      return;
    }
    void bubble;
    talk.className = name ? 'on' : 'on narr';
    const face = $('.pic', talk);
    face.replaceChildren();
    if (look || px) face.append(UI.portrait({ look, px }));
    $('.who', talk).textContent = name || '';
    const out = $('.words', talk);
    out.textContent = '';
    talk.dataset.mood = mood || '';
    $('.more', talk).hidden = true;
    const full = document.createElement('span');
    full.textContent = text;
    const chars = [...text];
    full.textContent = '';
    const shown = document.createElement('span'),
      rest = document.createElement('span');
    rest.className = 'ghost';
    out.append(shown, rest);
    let i = 0,
      done = false,
      go;
    const end = new Promise((r) => (go = r));
    const press = () => {
      if (!done) {
        i = chars.length;
        return;
      }
      go();
    };
    const off = UI.push((a) => {
      if (a === 'ok' || a === 'back') {
        press();
        return true;
      }
      if (a === 'menu' || a === 'book') return true;
      return false;
    });
    talk.onclick = press;
    UI.click = press;
    const speed = G.save.opts.text === 'fast' ? 5 : G.save.opts.text === 'instant' ? 999 : 2;
    let beat = 0;
    await new Promise((r) => {
      const step = () => {
        if (i < chars.length) {
          const c = chars[i - 1];
          if (!(speed < 9 && /[.,!?…]/.test(c || '') && beat++ < 5)) {
            i = Math.min(chars.length, i + speed);
            beat = 0;
            if (i % 6 < speed) G.Au?.sfx('blip', name);
          }
        }
        shown.textContent = chars.slice(0, i).join('');
        rest.textContent = chars.slice(i).join('');
        if (i >= chars.length) return r();
        setTimeout(step, 33);
      };
      step();
    });
    done = true;
    $('.more', talk).hidden = false;
    if (UI.skipping) go();
    await end;
    off();
    UI.click = null;
    talk.onclick = null;
    G.Au?.sfx('tick');
  };
  UI.hush = () => {
    talk.className = '';
  };

  // ---------- small notices ----------
  UI.toast = (t) => {
    if (!t) return;
    G.bot?.found?.(t);
    if (G.bot) return;
    const c = D.RARITY[t.common];
    const n = el(
      `<button class="toast" style="--c:${c[1]}"><i class="gem"></i><span><small>${t.fresh ? `New ${c[0].toLowerCase()} trope` : `Seen again, ${t.times} times now`}</small><b>${esc(t.name)}</b>${t.fresh ? `<em>${esc(t.text)}</em>` : ''}</span></button>`,
    );
    if (!t.fresh) n.classList.add('old');
    $('#toasts').append(n);
    G.Au?.sfx(t.fresh ? 'trope' + t.common : 'tick');
    const gone = () => {
      n.classList.add('out');
      setTimeout(() => n.remove(), 400);
    };
    n.onclick = gone;
    setTimeout(gone, t.fresh ? 5200 : 2600);
  };
  UI.note = (text, kind = '') => {
    if (G.bot) return;
    const n = el(`<div class="toast plain ${kind}"><span>${esc(text)}</span></div>`);
    $('#toasts').append(n);
    setTimeout(() => {
      n.classList.add('out');
      setTimeout(() => n.remove(), 400);
    }, 3200);
  };
  UI.gains = (list) => list.forEach((g) => UI.note(g.text, g.kind));
  let hintNow = '';
  UI.hint = (text) => {
    if (text === hintNow) return;
    hintNow = text;
    const h = $('#hint');
    h.hidden = !text;
    if (text) h.innerHTML = `<kbd>E</kbd> ${esc(text)}`;
  };
  // Viewers' comments drift across the top of the screen, the way they do on Japanese video sites.
  let lanes = [0, 0, 0, 0];
  UI.live = (text, o = {}) => {
    if (G.bot || !G.save.opts.live) return;
    const now = performance.now(),
      lane = lanes.findIndex((t) => t < now);
    if (lane < 0) return;
    const n = el(`<span class="${o.big ? 'big' : ''}">${esc(text)}</span>`);
    n.style.top = 0.4 + lane * 1.9 + 'em';
    $('#live').append(n);
    const w = n.offsetWidth,
      W = innerWidth,
      secs = 9;
    lanes[lane] = now + ((w + 40) / (W + w)) * secs * 1000;
    n.animate([{ transform: `translateX(${W}px)` }, { transform: `translateX(${-w}px)` }], { duration: secs * 1000 }).onfinish = () =>
      n.remove();
  };

  // ---------- the bar at the top ----------
  UI.hud = (on = true) => {
    const h = $('#hud');
    h.hidden = !on || !G.S;
    if (!on || !G.S) return;
    const s = G.S,
      r = Math.round(s.rating);
    $('.ep', h).textContent = s.season ? (s.prologue ? 'Prologue' : `Season ${s.season}, episode ${s.ep}`) : '';
    $('.goal', h).textContent = s.goal || '';
    const w = !s.prologue && G.wishInfo(s);
    $('.wants', h).innerHTML = w
      ? `<span${w.done ? ' class="done"' : ''}>Viewers want: ${esc(w.how)}${w.done ? '. Done' : w.need > 1 ? ` (${w.n}/${w.need})` : ''}</span>`
      : '';
    $('.aud b', h).textContent = r;
    $('.aud i i', h).style.width = r + '%';
    $('.aud', h).classList.toggle('hot', r >= 80);
    $('.aud', h).classList.toggle('cold', r < 30);
    $('.bookn', h).textContent = Object.keys(G.save.book).length;
    $('.gold', h).textContent = s.gold;
  };

  // ---------- choices ----------
  // options: [{ label, trope, hint:[], known, note }]. Returns the index, or 'twist'.
  UI.fork = (prompt, options, o = {}) => {
    UI.hush();
    G.spend(2.5 + options.reduce((n, x) => n + x.label.length, prompt.length) / 17);
    if (G.bot) {
      G.bot.forks?.(options);
      return Promise.resolve(G.bot.pick(options));
    }
    return new Promise((res) => {
      const box = $('#fork');
      talk.classList.add('up');
      box.innerHTML = `<p>${esc(prompt)}</p><div class="cards n${options.length}">${options
        .map((x, i) => {
          const t = x.trope && G.T[x.trope],
            c = t ? D.RARITY[t.common] : ['', '#cfd6dc'],
            known = t && (x.known ?? !!G.save.book[x.trope]);
          return `<button class="choice" style="--c:${c[1]}" data-i="${i}"><span class="key">${i + 1}</span><strong>${esc(x.label)}</strong><span class="what">${t ? `<i class="gem"></i><span>${known ? esc(t.name) : `Undiscovered <b>${c[0].toLowerCase()}</b> trope`}</span>` : ''}</span>${x.note ? `<em>${esc(x.note)}</em>` : ''}${x.hint?.length ? `<span class="chips">${x.hint.map((h) => `<u>${esc(h)}</u>`).join('')}</span>` : ''}</button>`;
        })
        .join(
          '',
        )}</div>${o.twist ? `<button class="twist"><b>Plot twist</b> Ignore the script and let something random happen (${o.twist} left)</button>` : ''}`;
      box.hidden = false;
      const off = UI.nav(box, { digits: true, quiet: true, key: (a) => (a === 'menu' || a === 'book' ? true : false) });
      G.Au?.sfx('fork');
      const pick = (v) => {
        off();
        if (v !== 'twist') box.querySelectorAll('.choice').forEach((b) => b.classList.toggle('taken', +b.dataset.i === v));
        G.Au?.sfx('pick');
        setTimeout(() => {
          box.hidden = true;
          box.innerHTML = '';
          talk.classList.remove('up');
          res(v);
        }, 260);
      };
      setTimeout(() => {
        box.querySelectorAll('.choice').forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
        const t = $('.twist', box);
        if (t) t.onclick = () => pick('twist');
      }, 180);
    });
  };

  // ---------- full-screen cards ----------
  const card = $('#card');
  let cardOff = null;
  UI.card = async (html, o = {}) => {
    // shows a card until a key press or the time runs out
    G.spend(o.read ?? 3);
    if (G.bot) {
      G.bot.card?.(html);
      return;
    }
    card.innerHTML = html;
    card.className = 'on ' + (o.cls || '');
    card.hidden = false;
    o.ready?.(card);
    let go;
    const end = new Promise((r) => (go = r));
    let ok = false;
    setTimeout(() => (ok = true), 350);
    cardOff = UI.push((a) => {
      if ((a === 'ok' || a === 'back') && ok) go();
      return true;
    });
    card.onclick = (e) => {
      if (ok && !e.target.closest('button,a')) go();
    };
    if (o.secs) setTimeout(go, o.secs * 1000);
    await end;
    cardOff();
    cardOff = null;
    card.onclick = null;
    if (!o.keep) {
      card.classList.add('out');
      await new Promise((r) => setTimeout(r, 350));
      card.hidden = true;
      card.className = '';
      card.innerHTML = '';
    }
  };
  // A panel with buttons. Each button's data-v is the answer.
  UI.ask = (html, o = {}) => {
    G.spend(o.read ?? 6);
    if (G.bot) {
      const vals = [...html.matchAll(/<button(?![^>]*disabled)[^>]*data-v="([^"]*)"/g)].map((m) => m[1]);
      return Promise.resolve(G.bot.answer(vals, o));
    }
    return new Promise((res) => {
      const p = el(`<div class="ask ${o.cls || ''}"><div class="panel">${html}</div></div>`);
      $('#layers').append(p);
      o.ready?.(p);
      const done = (v) => {
        off();
        p.classList.add('out');
        setTimeout(() => p.remove(), 200);
        res(v);
      };
      const off = UI.nav(p, { back: o.back !== undefined ? () => done(o.back) : null, digits: o.digits });
      p.addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]');
        if (b && !b.disabled) {
          G.Au?.sfx('pick');
          done(b.dataset.v);
        }
      });
    });
  };
  UI.typeName = (value, list) => {
    G.spend(8);
    if (G.bot) return Promise.resolve(value);
    return new Promise((res) => {
      const p = el(
          `<div class="ask"><form class="panel name"><h2>And your name was?</h2><input maxlength="14" value="${esc(value)}" aria-label="Your name"><div class="row"><button type="button" class="alt">Another one</button><button class="go">That is me</button></div></form></div>`,
        ),
        i = $('input', p);
      $('#layers').append(p);
      const done = () => {
        off();
        p.remove();
        res(i.value.trim() || value);
      };
      const off = UI.push((a) => {
        if (a === 'ok') done();
        return true;
      });
      $('.alt', p).onclick = () => {
        i.value = G.dice.pick(list);
      };
      $('form', p).onsubmit = (e) => {
        e.preventDefault();
        done();
      };
      i.focus();
      i.select();
    });
  };

  // ---------- fading ----------
  UI.fade = async (on, secs = 0.45, color = 0x000000) => {
    const u = G.W.u();
    G.spend(secs);
    if (u.fadeColor) u.fadeColor.value.set(color);
    const from = u.fade.value,
      to = on ? 1 : 0;
    if (G.bot || !G.W.map) {
      u.fade.value = to;
      return;
    }
    await new Promise((r) =>
      G.W.fx({
        life: secs / G.tempo,
        step: (k) => (u.fade.value = G.lerp(from, to, k)),
        end: () => {
          u.fade.value = to;
          r();
        },
      }),
    );
  };
  UI.flash = (c = 0xffffff, v = 1) => {
    const u = G.W.u();
    if (G.bot || !u.flash) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) v *= 0.35;
    u.flash.value = v;
    G.W.fx({ life: 0.5, step: (k) => (u.flash.value = v * (1 - k)), end: () => (u.flash.value = 0) });
    void c;
  };
})();
