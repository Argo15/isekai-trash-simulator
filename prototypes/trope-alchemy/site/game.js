import * as G from './logic.js';
import { paintBrew, paintCottage, paintPlace, paintTrope, paintWorld } from './scenes.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const SAVE = 'trope-alchemy:v1';
const KIND = {
  crossing: { name: 'Crossing', place: 'The Crossroads', about: 'Ways out of the old life', line: 'It began with' },
  hero: { name: 'Hero', place: 'Lost Soul Meadow', about: 'Who arrives, and what as', line: 'The one who came' },
  gift: { name: 'Gift', place: 'The Cheat Orchard', about: 'Powers, menus and gear', line: 'What they were given' },
  company: { name: 'Company', place: 'Fellowship Farm', about: 'Friends, foes and monsters', line: 'Who they met' },
  land: { name: 'Land', place: 'Mapmaker’s Hill', about: 'Places and how they work', line: 'Where it happened' },
  turn: { name: 'Turn', place: 'The Plot Stream', about: 'What happens next', line: 'And then' },
};

let ix, s, view = 'cottage', filter = null, held = null, haul = [], busy = false, confirmReset = false, toastTimer;
const art = new Map(), worldArt = new Map();

const T = (id) => ix.byId.get(id);
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch { /* private window: play on without a save */ } };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const taleName = (key) => (s.found[key] ? ix.tale.get(key).title : ix.tale.get(key).nick);

function say(text) {
  $('toast').textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 4200);
}

function fillArt(root) {
  for (const el of root.querySelectorAll('canvas[data-trope]')) {
    const id = el.dataset.trope;
    if (!art.has(id)) art.set(id, paintTrope(T(id)));
    el.width = 176; el.height = 132;
    el.getContext('2d').drawImage(art.get(id), 0, 0);
  }
}
function worldCanvas(mix) {
  const key = Object.values(mix).join();
  if (!worldArt.has(key)) {
    worldArt.set(key, paintWorld(ix, mix));
    if (worldArt.size > 16) worldArt.delete(worldArt.keys().next().value);
  }
  return worldArt.get(key);
}
const drawWorld = (el, mix) => { el.width = 900; el.height = 560; el.getContext('2d').drawImage(worldCanvas(mix), 0, 0); };

const pic = (id) => `<canvas data-trope="${esc(id)}" aria-hidden="true"></canvas>`;
const face = (id) => `${pic(id)}<small>${KIND[T(id).kind].name}</small><span>${esc(T(id).name)}</span>`;
const hums = (id) => {
  const n = ix.talesOf.get(id)?.length ?? 0;
  return n ? `Belongs to ${n === 1 ? 'a real story' : `${n} real stories`}.` : 'Belongs to no real story in the almanac.';
};

function renderCottage() {
  const free = G.KINDS.filter((k) => !s.pot[k]).length;
  $('tags').innerHTML = G.KINDS.map((k, i) => {
    const x = s.pot[k], r = [-1.6, 1.1, -0.7, 1.4, -1.2, 0.9][i];
    return x
      ? `<button class="tag" style="--r:${r}deg" data-act="untag" data-v="${k}" aria-label="Take down ${esc(T(x.id).name)}"><b>${KIND[k].name}</b><div>${pic(x.id)}${esc(T(x.id).name)}</div>${x.pressed ? '<i class="pressed" title="From the almanac"></i>' : ''}</button>`
      : `<button class="tag empty" style="--r:${r}deg" data-act="filter" data-v="${k}"><b>${KIND[k].name}</b><span>The wind will choose</span></button>`;
  }).join('');
  const label = free === 6 ? 'Wild brew: all six at random' : free ? `Brew, and let the wind add ${free}` : 'Brew this world';
  $('brewbar').innerHTML = `<button class="go" data-act="brew" ${busy ? 'disabled' : ''}>${busy ? 'Stirring…' : label}</button>${free < 6 && !busy ? '<button class="quiet" data-act="empty">Take all down</button>' : ''}`;
  const pot = paintBrew(ix, s.pot);
  $('brew').getContext('2d').drawImage(pot, 0, 0);

  $('count').textContent = `${s.shelf.length} of ${G.SHELF} places used`;
  $('filters').innerHTML = [null, ...G.KINDS].map((k) => `<button class="quiet" data-act="filter" data-v="${k ?? ''}" aria-pressed="${filter === k}">${k ? KIND[k].name : 'All'}</button>`).join('');
  const shown = s.shelf.filter((x) => !filter || T(x.id).kind === filter);
  $('shelf').innerHTML = shown.map((x) => `<button class="card" draggable="true" data-act="hold" data-v="${x.uid}" aria-pressed="${held === x.uid}">${face(x.id)}</button>`).join('')
    || `<p class="none">${filter ? `No ${KIND[filter].name.toLowerCase()} on the shelf.` : 'The shelf is bare.'} <button class="quiet" data-act="go" data-v="gather">Go gathering</button></p>`;

  const item = s.shelf.find((x) => x.uid === held);
  $('hand').className = item ? 'held' : '';
  $('hand').innerHTML = item
    ? `${pic(item.id)}<div><h3>${esc(T(item.id).name)}</h3><small class="hums">${KIND[T(item.id).kind].name}, ${esc(ix.subs[T(item.id).sub].toLowerCase())}</small></div><p>${esc(T(item.id).text)}</p><p class="hums">${hums(item.id)}</p>
       <div class="row"><button class="go" data-act="pot" data-v="${item.uid}">Add to brew</button><button class="quiet" data-act="grindit" data-v="${item.uid}">To the mortar</button><button class="quiet" data-act="compost" data-v="${item.uid}">Compost</button><button class="quiet" data-act="hold" data-v="${item.uid}">Put back</button></div>`
    : `<h3>How to brew a world</h3><p>Pick up an ingredient to read it, then hang it over the cauldron. A brew needs one of each kind; the wind fills any gap at random.</p><p>The right six retell a real isekai. There are ${ix.tales.length} hidden in here.</p>`;

  const [a, b] = s.mortar, slot = (x, i, hint) => `<button data-act="unmortar" data-v="${i}" ${x ? '' : 'disabled'}>${x ? `${x.pressed ? 'Pressed: ' : ''}${esc(x.pressed ? taleName(x.pressed) : T(x.id).name)}` : hint}</button>`;
  const known = Object.keys(s.pressed).filter((k) => Object.keys(s.pressed[k]).length);
  $('mortar').innerHTML = `<h3>Mortar</h3><p>Grind two into one. The first decides the kind. The second passes on its story, about half the time.</p>
    <div class="bowl">${slot(a, 0, 'Kind')}<span>+</span>${slot(b, 1, 'Story')}</div>
    ${known.length ? `<label>Story from the almanac<select id="tune"><option value="">None</option>${known.map((k) => `<option value="${k}" ${b?.pressed === k ? 'selected' : ''}>${esc(taleName(k))} (${Object.keys(s.pressed[k]).length} of 6)</option>`).join('')}</select></label>` : ''}
    <button class="go" data-act="grind" ${a && b && s.grinds ? '' : 'disabled'}>${s.grinds ? `Grind (${s.grinds} left today)` : 'No grinding left today'}</button>`;
  fillArt($('cottage'));
}

function renderGather() {
  const full = s.shelf.length + G.HAUL > G.SHELF, off = full || !s.trips;
  $('haul').innerHTML = haul.length ? `<h3>You brought home</h3><div class="cards">${haul.map((id) => `<div class="card">${face(id)}</div>`).join('')}</div>` : '';
  $('gather').querySelector('.lead').textContent = full ? 'Your shelf is full. Brew, grind or compost something first.'
    : s.trips ? `Each trip brings home three ingredients, picked at random from that place. ${plural(s.trips, 'trip')} left today.` : 'It is getting dark. Brew something, and it will be morning.';
  if (!$('places').children.length) {
    $('places').innerHTML = G.KINDS.map((k) => `<button class="place" data-act="gather" data-v="${k}"><h3>${KIND[k].place}</h3><p>${KIND[k].name}. ${KIND[k].about}, ${ix.byKind[k].length} to find.</p></button>`).join('');
    G.KINDS.forEach((k, i) => $('places').children[i].prepend(paintPlace(k, i)));
  }
  for (const b of $('places').children) b.disabled = off;
  fillArt($('haul'));
}

function renderAlmanac() {
  const known = (k) => Object.keys(s.pressed[k] ?? {}).length;
  const tales = [...ix.tales].sort((a, b) => !!s.found[b.key] - !!s.found[a.key] || known(b.key) - known(a.key));
  const seen = tales.filter((t) => known(t.key)), hidden = tales.length - seen.length, n = Object.keys(s.found).length;
  const oneIn = (n) => Number((1 / G.wildOdds(ix, n)).toPrecision(2)).toLocaleString('en'), odds = oneIn(6), four = oneIn(4);
  $('almanac').innerHTML = `<h2>Real stories, ${n} of ${tales.length} retold</h2>
    <p class="lead">Whenever a brew holds a piece of a real isekai, that piece is pressed here to keep. Hang the pieces you know, then hunt for the rest.${seen.length && hidden ? ` ${plural(hidden, 'more story').replace('storys', 'stories')} still hidden.` : ''}</p>
    <div id="tales">${seen.map((t) => {
      const got = s.pressed[t.key], done = s.found[t.key];
      return `<article class="tale ${done ? 'found' : ''}"><h3>${esc(done ? t.title : t.nick)}</h3><div class="dots" role="img" aria-label="${known(t.key)} of 6 pieces">${G.KINDS.map((k) => `<i class="${got[k] ? 'on' : ''}"></i>`).join('')}</div><p>${esc(done ? t.about : t.riddle)}</p>
        <ul>${G.KINDS.map((k) => `<li><i>${KIND[k].name}</i><span>${got[k] ? esc(T(got[k]).name) : '?'}</span></li>`).join('')}</ul><button class="quiet" style="color:var(--ink)" data-act="hang" data-v="${t.key}">Hang these up</button></article>`;
    }).join('') || '<p class="none">Nothing pressed yet. Brew a world and see what rings true.</p>'}</div>
    <h2>Worlds you have brewed</h2><div id="worlds">${s.worlds.slice(0, 12).map((w, i) => `<button data-act="open" data-v="${i}"><canvas width="900" height="560" aria-hidden="true"></canvas><span>${esc(titleOf(w))}</span></button>`).join('') || '<p class="none">None yet.</p>'}</div>
    <div class="odds"><h3>Could pure luck do it?</h3><p>Yes. Leave all six tags empty and the wind picks from ${ix.tropes.length.toLocaleString('en')} tropes with no help from anyone. A complete real story turns up about once in ${odds} wild brews. Four pieces of the same story turn up about once in ${four}.</p></div>
    <button class="quiet" data-act="reset">${confirmReset ? 'Tap again to erase everything' : 'Start a new cottage'}</button>`;
  // One picture per frame, so the page stays responsive.
  const waiting = [...$('worlds').querySelectorAll('canvas')].map((el, i) => [el, s.worlds[i].mix]);
  const next = () => { const job = waiting.shift(); if (job?.[0].isConnected) { drawWorld(...job); requestAnimationFrame(next); } };
  requestAnimationFrame(next);
}

const whole = (w) => w.hits.length === G.KINDS.length;
const titleOf = (w) => (whole(w) ? ix.tale.get(w.tale).title : w.title);

function openWorld(w, fresh = [], morning = false) {
  const t = w.tale && ix.tale.get(w.tale), n = w.hits.length;
  const verdict = whole(w)
    ? `<div class="verdict true"><h3>You retold a real story</h3><p>${esc(t.about)}</p></div>`
    : t ? `<div class="verdict"><h3>${plural(n, 'ingredient').replace(/^1 .*/, 'One ingredient')} ${n === 1 ? 'belongs' : 'belong'} to ${esc(taleName(w.tale))}</h3><p>${esc(t.riddle)}</p>${fresh.length ? `<p>New in the almanac: ${fresh.map((k) => esc(T(w.mix[k]).name)).join(', ')}.</p>` : ''}</div>`
      : '<div class="verdict"><h3>A world nobody has told before</h3><p>None of these belong to a real story in the almanac. This one is all yours.</p></div>';
  $('world').innerHTML = `<div class="spread"><div class="plate"><canvas width="900" height="560" role="img" aria-label="A painting of this world"></canvas>${verdict}</div>
    <div class="words"><h2 id="world-title">${esc(titleOf(w))}</h2><dl>${G.KINDS.map((k) => `<div class="${w.hits.includes(k) ? 'hit' : ''}"><dt>${KIND[k].line}${w.wind.includes(k) ? ' (blown in by the wind)' : ''}</dt><dd><b>${esc(T(w.mix[k]).name)}</b>. ${esc(T(w.mix[k]).text)}</dd></div>`).join('')}</dl>
    <div class="row"><button class="go" data-act="close" autofocus>${morning ? `Good morning, day ${s.day}` : 'Close the page'}</button>${t && !whole(w) ? `<button class="quiet" data-act="hang" data-v="${w.tale}">Hang up its pieces</button>` : ''}</div></div></div>`;
  drawWorld($('world').querySelector('canvas'), w.mix);
  $('world').showModal();
  $('world').scrollTop = 0;
}

function render() {
  const f = document.activeElement?.dataset, sel = f?.act && `[data-act="${f.act}"][data-v="${CSS.escape(f.v ?? '')}"]`;
  $('status').textContent = `Day ${s.day}. ${plural(s.trips, 'trip')} left, ${Object.keys(s.found).length} of ${ix.tales.length} stories.`;
  for (const v of ['cottage', 'gather', 'almanac']) {
    $(v).hidden = v !== view;
    $(`nav-${v}`).toggleAttribute('aria-current', v === view);
  }
  ({ cottage: renderCottage, gather: renderGather, almanac: renderAlmanac })[view]();
  if (sel && !document.activeElement?.dataset.act) document.querySelector(sel)?.focus({ preventScroll: true });
}

const go = (v) => { view = v; held = null; confirmReset = false; if (v !== 'gather') haul = []; scrollTo(0, 0); };

const ACTS = {
  go: (v) => go(v),
  filter: (v) => { filter = v && filter !== v ? v : null; },
  hold: (v) => { held = held === +v ? null : +v; },
  pot: (v) => { G.toPot(ix, s, +v); held = null; },
  untag: (v) => G.fromPot(s, v),
  empty: () => G.emptyThePot(s),
  grindit: (v) => { G.toMortar(s, +v); held = null; },
  unmortar: (v) => G.fromMortar(s, +v),
  compost: (v) => { say(`${T(G.compost(s, +v).id).name} went on the compost.`); held = null; },
  grind: () => {
    const r = G.grind(ix, s);
    if (!r) return;
    held = r.item.uid; filter = null;
    say(r.tune ? `It rings true! ${T(r.item.id).name} belongs to ${taleName(r.tune)}.` : `You ground out ${T(r.item.id).name}.`);
  },
  gather: (v) => { haul = (G.gather(ix, s, v) ?? []).map((x) => x.id); $('gather').scrollIntoView(); },
  hang: (v) => { G.hangPressed(s, v); $('world').close(); go('cottage'); },
  open: (v) => openWorld(s.worlds[+v]),
  close: () => $('world').close(),
  brew: async () => {
    if (busy) return;
    busy = true; held = null;
    $('stage').classList.add('brewing');
    render();
    $('stage').scrollIntoView({ block: 'nearest' });
    await new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 1300));
    busy = false;
    $('stage').classList.remove('brewing');
    const r = G.brew(ix, s);
    haul = [];
    openWorld(r.world, r.fresh, true);
  },
  reset: () => {
    if (!confirmReset) { confirmReset = true; return; }
    s = G.newGame(ix); worldArt.clear(); go('cottage');
  },
};
async function act(name, v) { await ACTS[name](v); save(); render(); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (b && s && (!busy || b.dataset.act === 'close')) act(b.dataset.act, b.dataset.v);
});
document.addEventListener('change', (e) => {
  if (e.target.id !== 'tune') return;
  if (e.target.value) G.pressedToMortar(s, e.target.value); else G.fromMortar(s, 1);
  save(); render();
});
document.addEventListener('dragstart', (e) => { const c = e.target.closest?.('.card[data-v]'); if (c) e.dataTransfer.setData('text/plain', c.dataset.v); });
for (const [id, name] of [['stage', 'pot'], ['mortar', 'grindit']]) {
  $(id).addEventListener('dragover', (e) => e.preventDefault());
  $(id).addEventListener('drop', (e) => {
    e.preventDefault();
    const uid = +e.dataTransfer.getData('text/plain');
    if (!busy && s.shelf.some((x) => x.uid === uid)) act(name, uid);
  });
}

async function start(carried) {
  try {
    const res = await fetch('data.json');
    if (!res.ok) throw new Error(res.status);
    ix = G.index(await res.json());
  } catch {
    $('loading').textContent = 'The ingredients did not arrive. Reload the page to try again.';
    return;
  }
  let raw = carried?.v ? carried : null;
  if (!raw) try { raw = JSON.parse(localStorage.getItem(SAVE)); } catch { /* no save */ }
  s = G.restore(ix, raw) ?? G.newGame(ix);
  $('painting').getContext('2d').drawImage(paintCottage(), 0, 0);
  $('loading').remove();
  save(); render();
}
window.claude?.hot?.snapshot(() => s);
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
