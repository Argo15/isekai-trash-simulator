// Saving, the frame loop, and the start.
(() => {
  const W = G.W,
    UI = G.UI,
    KEY = 'isekai-trash-story-rpg';
  const blank = () => ({
    v: 1,
    book: {},
    arcs: {},
    count: 0,
    story: null,
    shelf: [],
    done: [],
    legacy: null,
    opts: { music: 0.5, sfx: 0.6, text: 'normal', live: 1, shake: true, quality: 'auto', equip: true },
  });
  const adopt = (d) => {
    if (!d || d.v !== 1 || typeof d.book !== 'object') throw new Error('Not a save');
    const b = blank();
    G.save = { ...b, ...d, opts: { ...b.opts, ...d.opts } };
    for (const id in G.save.book) if (!G.T[id]) delete G.save.book[id];
  };
  G.store = () => {
    if (G.bot && !G.bot.store) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(G.save));
    } catch {
      /* private window: the save code still works */
    }
  };
  G.saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(G.save))));
  G.loadCode = (c) => {
    adopt(JSON.parse(decodeURIComponent(escape(atob(c.trim())))));
    G.store();
  };
  G.applyQuality = () => {
    const q = G.save.opts.quality;
    W.setQuality(q === 'auto' ? auto : +q);
  };
  let auto = 1,
    slow = 0,
    count = 0;

  UI.place = (name) => {
    if (G.bot || !name) return;
    const n = UI.el(`<div class="placename"><span>${G.esc(G.cap(name))}</span></div>`);
    document.querySelector('#layers').append(n);
    setTimeout(() => n.classList.add('out'), 2200);
    setTimeout(() => n.remove(), 2900);
  };
  G.gameSpeed = 1;
  let last = 0;
  const loop = (now) => {
    const real = Math.min(0.1, (now - last) / 1000 || 0.016),
      dt = Math.min(0.05, real) * G.gameSpeed;
    last = now;
    requestAnimationFrame(loop);
    if (document.hidden) return;
    G.frame?.(Math.min(0.05, real));
    W.update(dt);
    W.render();
    G.Fight.frame();
    if (G.save.opts.quality === 'auto' && auto > 0.5) {
      count++;
      if (real > 0.03) slow++;
      if (count > 90) {
        if (slow > 55) {
          auto = Math.max(0.5, auto - 0.2);
          G.applyQuality();
        }
        count = slow = 0;
      }
    }
  };
  const start = (data = {}) => {
    try {
      const raw = data.save || JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw) adopt(raw);
    } catch {
      /* start again */
    }
    G.save = G.save || blank();
    W.init(document.getElementById('stage'));
    G.applyQuality();
    addEventListener('resize', () => W.resize());
    const h = document.getElementById('hud');
    h.querySelector('.menub').onclick = () => UI.act('menu');
    h.querySelector('.bookb').onclick = () => UI.act('book');
    document.getElementById('hint').onclick = () => UI.act('ok');
    if (window.__bot) {
      window.__bot();
      return;
    }
    requestAnimationFrame(loop);
    G.Flow.title();
  };
  window.claude?.hot?.snapshot?.(() => ({ save: G.save }));
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
})();
