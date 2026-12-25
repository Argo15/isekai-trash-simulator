// Everything between the rules (engine.js) and the picture (scene.js): cards, buttons, books and the shelf.
{
  const W = World, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const store = {
    get(k, or) { try { return JSON.parse(localStorage.getItem('fold-a-world.' + k)) ?? or; } catch { return or; } },
    set(k, v) { try { localStorage.setItem('fold-a-world.' + k, JSON.stringify(v)); } catch { /* the shelf just won't be remembered */ } },
  };
  const scene = Diorama.make($('stage'));
  let w = null, before = null, chosen = 0, hover = null, cursor = null, fate = 0, opened = false;
  let lastByFate = false, tries = 0, playId = 0;
  let shelf = store.get('shelf', []).filter((k) => W.recipes[k]), box = store.get('box', 'mixed');
  if (!['mixed', 'loose'].includes(box)) box = 'mixed';
  const newSeed = () => (Math.random() * 2 ** 31) | 0;
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const inList = (l, c) => c && l.some((x) => same(x, c));
  const onCover = () => document.body.classList.contains('title');

  // Leaves room for the panels, so the board sits in the clear part of the window.
  function fit() {
    const wide = innerWidth > 760;
    if (onCover()) scene.frame(wide ? { top: 20, bottom: 20, left: Math.min(innerWidth * 0.3, 420), right: 0 } : { top: 0, bottom: $('cover').offsetHeight + 20, left: 0, right: 0 }, 5, true);
    else scene.frame({ top: wide ? 40 : 84, bottom: $('dock').offsetHeight + 4, left: 0, right: 0 }, wide ? 7 : 5.6);
  }

  function hintText() {
    const walks = W.walkable(w);
    if (fate) return 'Fate is laying the tiles.';
    if (w.over) return 'The walk is over.';
    if (w.left <= 0) return 'No tiles left. Walk on if you can.';
    if (!w.trail.length && !walks.length) return 'Choose a tile, then a white square next to the hero.';
    if (walks.length) return 'Red squares can be walked onto. Walk, or lay another tile first.';
    return `Next step: level ground, or chapter ${w.level + 1}, ${W.CHAPTERS[w.level + 1].toLowerCase()}.`;
  }

  function show(animate = true) {
    scene.sync(w, { animate, hints: !fate && !onCover() });
    if (onCover()) return;
    $('steps').innerHTML = [1, 2, 3, 4, 5, 6].map((l) => `<li class="${l <= w.level ? 'k' + l : ''} ${l === w.level ? 'now' : ''}" style="height:${16 + l * 6}px" title="${W.CHAPTERS[l]}">${l}</li>`).join('');
    const es = W.echoes(w);
    $('echoes').innerHTML = '<h2>Sounds familiar</h2>' + (es.length ? es.slice(0, 3).map((e) =>
      `<div class="echo"><b title="${esc(e.title)}">${esc(e.title)}</b><div class="pips" role="img" aria-label="${e.count} of 6 chapters">${e.told.map((t, i) => `<i class="${t ? 'k' + (i + 1) : ''}"></i>`).join('')}</div></div>`).join('')
      : '<p>Real stories your walk resembles will show up here.</p>');
    chosen = Math.min(chosen, Math.max(0, w.hand.length - 1));
    const lead = new Set(es.slice(0, 3).map((e) => e.key));
    $('hand').innerHTML = w.over ? '<div class="row"><button class="main" data-after="again">Build a world</button><button data-after="book">Read the book</button></div>' : w.hand.map((id, i) => {
      const t = W.tropes.get(id), stories = [...t.stories].sort((a, b) => lead.has(b) - lead.has(a));
      const seen = stories.length ? `<b>${esc(short(stories[0]))}</b>${stories.length > 1 ? ` and ${stories.length - 1} more` : ''}` : '';
      return `<button class="card ${i === chosen ? 'on' : ''}" data-card="${i}" aria-pressed="${i === chosen}"><img alt="" src="${scene.picture(id)}"><span class="n k${t.level}">${t.level} ${W.CHAPTERS[t.level]}</span><strong>${esc(t.name)}</strong><small><span class="t">${esc(t.text)} </span>${seen}</small></button>`;
    }).join('');
    $('left').textContent = `${w.left} ${w.left === 1 ? 'tile' : 'tiles'} left`;
    $('hint').textContent = hintText();
    $('undo').disabled = !before || !!fate; $('redraw').disabled = w.left < 2 || !!w.over || !!fate;
    fit(); ghost();
    if (w.over && !opened) { opened = true; const run = w; setTimeout(() => { if (run === w && !onCover()) openBook(); }, 1300); }
  }
  // Series names are long. The part before a subtitle is enough on a card.
  const short = (k) => { const t = W.recipes[k].title; const s = t.split(/: | -|, /)[0]; return s.length > 34 ? s.slice(0, 32).trim() + '…' : s; };
  function ghost() {
    const c = cursor || hover, ok = !fate && w && !w.over && !onCover() && inList(W.layable(w), c);
    scene.hold(ok ? w.hand[chosen] : null, ok ? c : null);
    $('stage').style.cursor = ok || (w && !fate && !onCover() && inList(W.walkable(w), c)) ? 'pointer' : '';
  }

  function act(cell) {
    if (!w || fate || w.over || onCover() || !cell) return;
    const copy = JSON.stringify(w);
    if (W.walk(w, ...cell) || W.lay(w, chosen, ...cell)) { before = copy; hover = null; show(); return; }
    $('hint').textContent = tellWhy(cell);
  }
  function tellWhy(cell) {
    const t = w.tiles[W.key(...cell)];
    if (t?.walked) return 'The hero never walks the same tile twice.';
    const near = Math.max(Math.abs(cell[0] - w.hero[0]), Math.abs(cell[1] - w.hero[1])) <= 1;
    if (!near) return 'Too far. Tiles go on the squares around the hero.';
    return 'That does not fit there.';
  }

  function start(seed = newSeed()) {
    stopFate(); document.body.classList.remove('title');
    w = W.create(seed, box); before = null; chosen = 0; opened = false; cursor = null; scene.setCursor(null);
    show();
  }
  let kept = null;
  function carryOn() { document.body.classList.remove('title'); ({ w, before } = kept); opened = false; lastByFate = false; show(false); }
  function cover() {
    stopFate(); kept = w && !w.over && w.trail.length && !lastByFate ? { w, before } : null;
    document.body.classList.add('title'); $('book').close();
    $('carry').hidden = !kept;
    // A finished world for the cover: the fullest of a few hundred random ones.
    let best = null;
    for (let i = 0, s = newSeed(); i < 400; i++) {
      const g = W.create(s + i, 'mixed'), r = dice(s + i);
      for (let n = 0; n < 200 && !g.over; n++) if (!W.apply(g, W.botMove(g, 'fate', r))) break;
      if (g.over === 'told' && (!best || Object.keys(g.tiles).length + g.trail.length > Object.keys(best.tiles).length + best.trail.length)) best = g;
    }
    w = best; before = null; opened = true;
    $('coverShelf').textContent = shelf.length ? `Your shelf: ${shelf.length} of ${W.storyKeys.length} real stories rebuilt` : `${W.storyKeys.length} real stories are hiding in the box`;
    scene.setCursor(null); scene.hold(null); show(false); fit();
  }
  const dice = (s) => { let a = s | 0; return () => { a = (a * 1664525 + 1013904223) | 0; a ^= a >>> 15; return (a >>> 0) / 4294967296; }; };

  // Fate plays by the same rules and picks at random.
  function play(seed, onEnd) {
    start(seed); const r = dice(seed), run = ++playId; fate = run; show();
    const step = () => {
      if (fate !== run) return;
      if (w.over || !W.apply(w, W.botMove(w, 'fate', r))) { fate = 0; show(); return; }
      show(); setTimeout(step, 620);
    };
    setTimeout(step, 900);
  }
  const stopFate = () => { fate = 0; };
  // Throws worlds away until one is a real story, then shows that one from the start.
  function hunt(button) {
    const LIMIT = 30000; let n = 0; const base = newSeed();
    const chunk = () => {
      const until = performance.now() + 30;
      while (performance.now() < until && n < LIMIT) {
        n++; const seed = (base + n) | 0, g = W.create(seed, box), r = dice(seed);
        for (let i = 0; i < 200 && !g.over; i++) if (!W.apply(g, W.botMove(g, 'fate', r))) break;
        if (W.rebuilt(g).length) { $('book').close(); play(seed); tries = n; return; }
      }
      if (!$('book').open) return;
      if (n >= LIMIT) { button.textContent = `${n.toLocaleString()} worlds, no real story`; return; }
      button.textContent = `${n.toLocaleString()} worlds thrown away`; setTimeout(chunk);
    };
    button.disabled = true; chunk();
  }

  function openBook() {
    const es = W.echoes(w), full = W.rebuilt(w), near = full[0] || es[0], isNew = full.filter((e) => !shelf.includes(e.key));
    // Fate's finds are fun to see, but only your own walks fill the shelf.
    if (isNew.length && !lastByFate) { shelf.push(...isNew.map((e) => e.key)); store.set('shelf', shelf); }
    const r = near && W.recipes[near.key];
    const verdict = full.length ? `You walked through the plot of <b>${esc(near.title)}</b>, one chapter at a time.`
      : w.over === 'paused' ? `The hero ran out of ground before the ending, so the series is on hiatus.${near ? ` It was starting to look like <b>${esc(near.title)}</b>${/[!?]$/.test(near.title) ? '' : '.'}` : ''}`
      : near && near.count > 1 ? `An original story. The closest real one is <b>${esc(near.title)}</b>, with ${near.count} of 6 chapters.` : 'An original story, like nothing on the shelf.';
    const count = lastByFate && tries ? `<p class="small">Fate folded ${tries.toLocaleString()} ${tries === 1 ? 'world' : 'worlds'} to get this one.</p>` : '';
    const rows = [1, 2, 3, 4, 5, 6].map((l) => {
      const mine = w.trail.map((id) => W.tropes.get(id)).filter((t) => t.level === l), hit = near?.told[l - 1];
      return `<li><span class="n k${l}" title="${W.CHAPTERS[l]}">${l}</span><div>${mine.map((t) => `<p><b>${esc(t.name)}</b>${esc(t.text)}</p>`).join('') || '<p>Not written yet.</p>'}</div>${r ? `<div class="real ${hit ? 'hit' : ''}"><p>${hit ? `<b>Matched by ${esc(W.tropes.get(hit).name)}</b>` : ''}${esc(r.chapters[l - 1].plot)}</p></div>` : ''}</li>`;
    }).join('');
    $('book').innerHTML = `${full.length ? '<p class="stamp">This one is real</p>' : ''}<h2 id="bookTitle">${esc(W.bookTitle(w))}</h2><p class="verdict">${verdict}</p>${count}
      <ol class="told">${r ? `<li class="head"><span></span><span>Your world</span><span>${esc(near.title)}</span></li>` : ''}${rows}</ol>
      <div class="row"><button class="main" id="again">Build a world</button>${lastByFate ? '<button id="hunt">Let fate try until one is real</button>' : ''}<button id="look">Look at the world</button><button id="toShelf">Shelf, ${shelf.length} of ${W.storyKeys.length}</button></div>`;
    if (!$('book').open) $('book').showModal();
    $('book').scrollTop = 0;
    $('again').onclick = () => { $('book').close(); lastByFate = false; start(); };
    $('look').onclick = () => { $('book').close(); $('hint').textContent = 'Turn the mat to look around.'; };
    $('toShelf').onclick = openShelf;
    if ($('hunt')) $('hunt').onclick = (e) => hunt(e.target);
  }

  function openShelf() {
    const spine = ['k1', 'k2', 'k3', 'k4', 'k5'];
    $('shelf').innerHTML = `<h2 id="shelfTitle">Real stories you rebuilt</h2><ul class="books">${W.storyKeys.map((k, i) => shelf.includes(k) ? `<li class="${spine[i % 5]}">${esc(W.recipes[k].title)}</li>` : `<li class="no">${esc(short(k))}</li>`).join('')}</ul><p class="small">Grey ones are still out there. The shelf is kept in this browser.</p><button class="main" data-close>Close</button>`;
    $('shelf').showModal();
  }

  $('play').onclick = () => { lastByFate = false; start(); if (!store.get('seenRules', false)) { store.set('seenRules', true); $('help').showModal(); } };
  $('watch').onclick = () => { lastByFate = true; tries = 0; play(newSeed()); };
  $('coverShelf').onclick = openShelf;
  $('home').onclick = cover;
  $('carry').onclick = carryOn;
  $('rules').onclick = () => $('help').showModal();
  $('turn').onclick = () => { scene.rotate(1); };
  $('redraw').onclick = () => { const copy = JSON.stringify(w); if (W.redraw(w)) { before = copy; show(); } };
  $('undo').onclick = () => { if (before) { w = JSON.parse(before); before = null; opened = false; show(); } };
  $('hand').onclick = (e) => {
    const after = e.target.closest('[data-after]')?.dataset.after;
    if (after === 'again') { lastByFate = false; start(); return; }
    if (after === 'book') { openBook(); return; }
    const c = e.target.closest('.card'); if (c && !fate) { chosen = +c.dataset.card; show(); $('hand').children[chosen]?.focus({ preventScroll: true }); }
  };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) e.target.closest('dialog').close(); });
  for (const b of document.querySelectorAll('[name=box]')) { b.checked = b.value === box; b.onchange = () => { box = b.value; store.set('box', box); }; }

  const stage = $('stage');
  stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const c = scene.pick(e); if (cursor) { cursor = null; scene.setCursor(null); } if (!same(c, hover)) { hover = c; ghost(); } });
  stage.addEventListener('pointerleave', () => { hover = null; ghost(); });
  stage.addEventListener('click', (e) => { hover = null; act(scene.pick(e)); });
  addEventListener('keydown', (e) => {
    if (onCover() || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if ('123'.includes(e.key) && w.hand[e.key - 1] && !fate) { chosen = e.key - 1; show(); }
    else if (e.key.startsWith('Arrow')) {
      e.preventDefault(); const [a, b] = scene.screenStep(e.key), c = cursor || w.hero, n = [c[0] + a, c[1] + b];
      if (n.every((v) => v >= 0 && v < W.SIZE)) { cursor = n; scene.setCursor(cursor); ghost(); }
    } else if (e.key === 'Enter' && cursor && !e.target.closest('button')) act(cursor);
    else if (e.key === 'r') scene.rotate(1);
    else if (e.key === 'u') $('undo').click();
  });
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);

  // A republish of the hosted copy reloads the page; this carries the world in progress across.
  const hot = window.claude?.hot;
  const boot = (d) => {
    if (d?.w?.tiles && !d.fate) { document.body.classList.remove('title'); w = d.w; before = d.before; opened = !!w.over; show(false); } else cover();
  };
  hot?.snapshot(() => (onCover() ? {} : { w, before, fate: !!fate }));
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);

  globalThis.FoldAWorld = { scene, start, play, hunt, get world() { return w; }, act, show };
}
