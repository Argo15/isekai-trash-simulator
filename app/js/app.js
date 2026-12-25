import { glyphs, hues } from './glyphs.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase();
const RARITY = ['', 'One of a kind', 'Rare', 'Uncommon', 'Common', 'Everywhere'];
const PAGE = 150;

const state = { q: '', common: 0, work: '', sort: 'book' };
let view = { cat: '', all: false }; // which page of the book is open
let shown = PAGE;
let book, tropes, byId, catById, subById, list = [];

const icon = (cat) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${glyphs[cat] || ''}</svg>`;
const hue = (cat) => `style="--h:${hues[cat] ?? 200}"`;
const pips = (n) => `<span class="rar"><span class="pips" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>${RARITY[n]}</span>`;
const plural = (n) => `${n.toLocaleString('en')} ${n === 1 ? 'trope' : 'tropes'}`;
const filtering = () => Boolean(state.q.trim() || state.common || state.work);

function matches() {
  const words = fold(state.q).split(/\s+/).filter(Boolean);
  return tropes.filter((t) =>
    (!state.common || t.common === state.common) &&
    (!state.work || t.seenIn.includes(state.work)) &&
    words.every((w) => t.find.includes(w)));
}

function sorted(items) {
  const by = { az: (a, b) => a.name.replace(/^\W+/, '').localeCompare(b.name.replace(/^\W+/, '')), common: (a, b) => b.common - a.common, rare: (a, b) => a.common - b.common }[state.sort];
  return by ? [...items].sort(by) : items;
}

const cardHtml = (t) => `<button type="button" class="trope" data-id="${t.id}" ${hue(t.category)}>
  <span class="plate"><span>No. ${t.no}</span>${icon(t.category)}</span><strong>${esc(t.name)}</strong><span class="t">${esc(t.text)}</span>${pips(t.common)}</button>`;

function groups(items) {
  if (state.sort !== 'book') return `<section><div class="cards">${items.map(cardHtml).join('')}</div></section>`;
  const out = [];
  for (const t of items) {
    if (out.at(-1)?.sub !== t.sub) out.push({ sub: t.sub, items: [] });
    out.at(-1).items.push(t);
  }
  return out.map((g) => {
    const s = subById[g.sub];
    const total = list.filter((t) => t.sub === g.sub).length;
    const title = view.cat ? s.name : `${s.cat.name}: ${s.name}`;
    return `<section id="s-${s.id}"><h3>${esc(title)}<small>${plural(total)}</small></h3><p>${esc(s.blurb)}</p><div class="cards">${g.items.map(cardHtml).join('')}</div></section>`;
  }).join('');
}

function contentsHtml() {
  return `<div class="contents"><h2>Contents</h2><p>${plural(tropes.length)} in ${book.categories.length} categories, drawn from ${Object.keys(book.works).length} series and the habits of the genre at large. <a href="#all">Read the whole book</a></p>
  <div class="toc">${book.categories.map((c) => `<div ${hue(c.id)}><h3><a href="#c-${c.id}"><i>${icon(c.id)}</i><span>${esc(c.name)}</span></a></h3><p>${esc(c.blurb)}</p>
    <ul>${c.subs.map((s) => `<li><a href="#s-${s.id}"><span>${esc(s.name)}</span><b>${s.count}</b></a></li>`).join('')}</ul></div>`).join('')}</div></div>`;
}

function render() {
  const found = matches();
  const counts = {};
  for (const t of found) counts[t.category] = (counts[t.category] || 0) + 1;
  const open = view.cat || view.all || filtering();
  document.body.classList.toggle('compact', Boolean(open));

  $('cats').innerHTML = `<a href="#all" style="--h:200"${open && !view.cat ? ' aria-current="page"' : ''}>${icon('beats')}<span>${filtering() ? 'All matches' : 'Whole book'}</span><b>${found.length}</b></a>` +
    book.categories.map((c) => `<a href="#c-${c.id}" ${hue(c.id)}${view.cat === c.id ? ' aria-current="page"' : ''}${counts[c.id] ? '' : ' class="none"'}>${icon(c.id)}<span>${esc(c.name)}</span><b>${counts[c.id] || 0}</b></a>`).join('');

  list = sorted(view.cat ? found.filter((t) => t.category === view.cat) : found);
  if (!open) { $('main').innerHTML = contentsHtml(); list = tropes; return; }

  const c = catById[view.cat];
  const about = [];
  if (state.q.trim()) about.push(`“${state.q.trim()}”`);
  if (state.common) about.push(RARITY[state.common]);
  if (state.work) about.push(book.works[state.work].title);
  const title = c ? c.name : filtering() ? 'Matches' : 'Whole book';
  const jumps = c && state.sort === 'book' ? c.subs.filter((s) => list.some((t) => t.sub === s.id)).map((s) => `<a href="#s-${s.id}">${esc(s.name)}</a>`).join('') : '';
  const clear = filtering() ? '<button type="button" id="clear">Clear search and filters</button>' : '';
  $('main').innerHTML = `<div class="band" ${c ? hue(c.id) : 'style="--h:200"'}>${icon(c ? c.id : 'beats')}<h2>${esc(title)}</h2>
    <p>${filtering() ? `${plural(list.length)} for ${esc(about.join(', '))}` : `${plural(list.length)}. ${esc(c ? c.blurb : 'Cover to cover.')}`}</p>
    ${jumps || clear ? `<div class="chips">${clear}${jumps}</div>` : ''}</div>` +
    (list.length ? groups(list.slice(0, shown)) : `<p class="empty">Nothing here matches. ${c && found.length ? `There are ${plural(found.length)} elsewhere in the book: <a href="#all">see all matches</a>.` : 'Try a shorter word, or clear the filters.'}</p>`) +
    (list.length > shown ? `<button type="button" class="more" id="more">Show ${Math.min(PAGE, list.length - shown)} more of ${(list.length - shown).toLocaleString('en')}</button>` : '');
}

/* Trope dialog */
function openCard(t) {
  const c = catById[t.category], s = subById[t.sub];
  const pool = list.includes(t) ? list : tropes;
  const at = pool.indexOf(t);
  const dlg = $('card');
  dlg.innerHTML = `<div class="art" ${hue(t.category)}>${icon(t.category)}<b>No. ${t.no}</b><button type="button" class="close" aria-label="Close">✕</button></div>
  <div class="info" ${hue(t.category)}><h2 id="cardname">${esc(t.name)}</h2><p>${esc(t.text)}</p>
    <dl><dt>Found in</dt><dd><a href="#s-${s.id}">${esc(c.name)}: ${esc(s.name)}</a></dd>
    <dt>Rarity</dt><dd>${pips(t.common)}</dd>
    ${t.seenIn.length ? `<dt>Seen in</dt><dd>${t.seenIn.map((k) => `<button type="button" data-work="${k}">${esc(book.works[k].title)}</button>`).join('')}</dd>` : ''}</dl>
    <div class="turn"><button type="button" data-go="${at > 0 ? pool[at - 1].id : ''}"${at > 0 ? '' : ' disabled'}>Previous</button><button type="button" data-go="${at < pool.length - 1 ? pool[at + 1].id : ''}"${at < pool.length - 1 ? '' : ' disabled'}>Next</button></div></div>`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}

/* The hash names the page: #contents, #all, #c-category, #s-subcategory or #t-trope. */
const pageHash = () => (view.cat ? `#c-${view.cat}` : view.all ? '#all' : '#contents');
let leaving = false; // true while the dialog closes because the page changed

function closeCard() {
  if (!$('card').open) return;
  leaving = true;
  $('card').close();
}

function route(first) {
  const hash = decodeURIComponent(location.hash.slice(1));
  const kind = hash.slice(0, 2), id = hash.slice(2);
  if (kind === 't-' && byId[id]) {
    if (first) { view = { cat: byId[id].category, all: false }; render(); }
    openCard(byId[id]);
    return;
  }
  closeCard();
  const before = pageHash();
  const sub = kind === 's-' && subById[id];
  if (sub) view = { cat: sub.cat.id, all: false };
  else if (kind === 'c-' && catById[id]) view = { cat: id, all: false };
  else view = { cat: '', all: hash === 'all' };
  if (sub && state.sort !== 'book') { state.sort = 'book'; $('sort').value = 'book'; }
  if (view.cat === '' && !view.all && hash === 'contents' && filtering()) resetFilters();
  if (first || before !== pageHash() || sub || !view.cat) {
    if (before !== pageHash()) shown = PAGE;
    render();
  }
  if (sub) $(`s-${id}`)?.scrollIntoView();
  else if (!first && before !== pageHash()) toTop();
}

function toTop() {
  const y = $('bar').offsetTop;
  if (document.body.classList.contains('compact') || scrollY > y) scrollTo(0, 0);
  document.querySelector('#cats [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function resetFilters() {
  Object.assign(state, { q: '', common: 0, work: '' });
  syncControls();
}
function syncControls() {
  $('q').value = state.q; $('common').value = state.common; $('work').value = state.work; $('sort').value = state.sort;
}
function refresh() { shown = PAGE; render(); scrollTo(0, Math.min(scrollY, $('bar').offsetTop)); }

function bind() {
  $('q').addEventListener('input', (e) => { state.q = e.target.value; refresh(); });
  $('common').addEventListener('change', (e) => { state.common = +e.target.value; refresh(); });
  $('work').addEventListener('change', (e) => { state.work = e.target.value; refresh(); });
  $('sort').addEventListener('change', (e) => { state.sort = e.target.value; if (!view.cat && !filtering()) view.all = true; refresh(); });
  $('random').addEventListener('click', () => {
    const pool = list.length ? list : tropes;
    location.hash = `t-${pool[Math.floor(Math.random() * pool.length)].id}`;
  });
  $('main').addEventListener('click', (e) => {
    const card = e.target.closest('.trope');
    if (card) location.hash = `t-${card.dataset.id}`;
    else if (e.target.id === 'more') { shown += PAGE; const y = scrollY; render(); scrollTo(0, y); }
    else if (e.target.id === 'clear') { resetFilters(); refresh(); }
  });
  // A second tap on the same link does not change the hash, so handle it here.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
  });
  const dlg = $('card');
  dlg.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'), work = e.target.closest('[data-work]');
    if (e.target === dlg || e.target.closest('.close')) dlg.close();
    else if (go?.dataset.go) location.replace(`#t-${go.dataset.go}`);
    else if (work) {
      resetFilters();
      state.work = work.dataset.work; syncControls();
      view = { cat: '', all: true }; shown = PAGE;
      render(); dlg.close(); scrollTo(0, 0);
    }
  });
  dlg.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: 0, ArrowRight: 1 }[e.key];
    if (step !== undefined) dlg.querySelectorAll('[data-go]')[step].click();
  });
  dlg.addEventListener('close', () => {
    if (!leaving && location.hash.startsWith('#t-')) location.replace(pageHash());
    leaving = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && !dlg.open) { e.preventDefault(); $('q').focus(); }
  });
  addEventListener('hashchange', () => route());
}

async function start(saved) {
  try {
    const get = async (path) => { const r = await fetch(path); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); };
    [book, tropes] = await Promise.all([get('data/index.json'), get('data/tropes.json')]);
  } catch (err) {
    console.error(err);
    $('main').innerHTML = '<p class="empty">The book did not load. Check your connection and reload the page. If you are running it from the repository, start it with <code>npm start</code>.</p>';
    return;
  }
  catById = Object.fromEntries(book.categories.map((c) => [c.id, c]));
  subById = Object.fromEntries(book.categories.flatMap((c) => c.subs.map((s) => [s.id, Object.assign(s, { cat: c, count: 0 })])));
  const uses = {};
  tropes.forEach((t, i) => {
    t.no = i + 1;
    const s = subById[t.sub];
    s.count++;
    for (const k of t.seenIn) uses[k] = (uses[k] || 0) + 1;
    t.find = fold([t.name, t.text, s.name, s.cat.name, ...t.seenIn.map((k) => book.works[k].title)].join(' '));
  });
  byId = Object.fromEntries(tropes.map((t) => [t.id, t]));
  $('tagline').textContent = `All ${tropes.length.toLocaleString('en')} things you can collect in Isekai Trash Simulator.`;
  $('work').insertAdjacentHTML('beforeend', Object.entries(book.works)
    .sort((a, b) => a[1].title.replace(/^The /, '').localeCompare(b[1].title.replace(/^The /, '')))
    .map(([k, w]) => `<option value="${k}">${esc(w.title)} (${uses[k] || 0})</option>`).join(''));
  if (saved?.state) { Object.assign(state, saved.state); syncControls(); }
  bind();
  route(true);
  globalThis.claude?.hot?.snapshot?.(() => ({ state }));
}

const hot = globalThis.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data);
