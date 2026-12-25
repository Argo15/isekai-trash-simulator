import { POSITIONS } from './suits.js';
import { makeEngine, cutCost, HAND, WILL } from './engine.js';
import { paint } from './art.js';

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const SUIT_NAME = { swords: 'Swords', coins: 'Coins', cups: 'Cups', wands: 'Wands' };
const PIP = {
  swords: '<path d="M7 0l2 3v7h3v2H9v4H5v-4H2v-2h3V3z"/>', coins: '<path fill-rule="evenodd" d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 4l4 4-4 4-4-4z"/>',
  cups: '<path d="M1 1h14c0 6-2 9-6 9v3h4v3H3v-3h4v-3C3 10 1 7 1 1z"/>', wands: '<path d="M8 0l2 3 4 1-2 3 1 3-3 0v6H6v-6L3 10l1-3-2-3 4-1z"/>',
};
const pip = (k) => `<svg viewBox="0 0 16 16" aria-hidden="true">${PIP[k]}</svg>`;

const load = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
const [cards, stories] = await Promise.all([load('data/cards.json'), load('data/stories.json')]).catch((e) => {
  $('#app').innerHTML = '<p class="wait">The cards did not load. Run build.mjs, then reload the page.</p>';
  throw e;
});
const g = makeEngine(cards, stories);
const name = (id) => esc(g.card.get(id).name);
const art = (id) => `<canvas data-art="${id}|${g.card.get(id).art}" aria-hidden="true"></canvas>`;
const seed = () => crypto.getRandomValues(new Int32Array(1))[0];

// What the browser remembers: the reading in progress and the Book of True Fates.
const KEY = 'major-isekana-1';
const usable = (r) => r && r.v === 1 && [...(r.spread || []), ...(r.offer || []), ...(r.deck || []).map((d) => d.id)].every((id) => g.card.has(id));
let save = { run: null, book: {}, view: 'title' };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* private window */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* not kept */ } window.claude?.hot?.snapshot?.(() => save); };

let dealt = null;

/** Writes a finished spread into the book and says how close it came. */
function record(spread) {
  const all = g.matches(spread);
  for (const m of all) {
    if (m.n < 2) break;
    const b = save.book[m.key] ||= { best: 0, cards: {} };
    b.best = Math.max(b.best, m.n);
    m.hits.forEach((ok, i) => { if (ok) b.cards[i] = spread[i]; });
  }
  return all;
}

function cardFace(id, { c, tag = 'div', attrs = '', cls = '', lore = false, fx = true, extra = '' } = {}) {
  const t = g.card.get(id), k = g.suit(id), run = save.run;
  const it = c || { id, major: false, rev: false };
  const e = fx && run ? g.describe(g.effect(run, it)) : '';
  return `<${tag} class="card ${it.rev ? 'rev' : ''} ${it.major ? 'major' : ''} ${cls}" ${attrs}>
    ${fx ? `<span class="cost" title="Will">${g.cost(it)}</span>` : ''}${art(id)}
    <h3>${esc(t.name)}</h3>
    ${fx ? `<div class="meta"><span>${pip(k)} ${SUIT_NAME[k]}</span>${it.rev ? '<b>Reversed</b>' : ''}</div>` : ''}
    ${lore ? `<p>${esc(t.text)}</p>` : ''}${extra}
    ${e ? `<p class="fx">${e}</p>` : ''}</${tag}>`;
}
function spreadRow(spread) {
  return `<ol class="spread" aria-label="The spread">${POSITIONS.map((p, i) => `<li>
    <div class="slot ${spread[i] ? 'full' : i === spread.length ? 'now' : ''}" ${spread[i] ? `title="${name(spread[i])}"` : ''}>${spread[i] ? art(spread[i]) : NUM[i]}</div>
    <span>${spread[i] ? name(spread[i]) : p.name}</span></li>`).join('')}</ol>`;
}

const found = () => Object.values(save.book).filter((b) => b.best === 7).length;
const view = {
  title() {
    const fan = ['skull-for-a-head', 'the-one-true-hero', 'mysterious-masked-swordsman', 'slime', 'truck-kun'].filter((id) => g.card.has(id));
    return `<section class="title"><div><h1>The Major Isekana</h1>
      <p>Somebody has just been hit by a truck. Lay seven cards to decide where they wake up, what they become and what they have to fight. Lay the right seven and you will have dealt a real isekai.</p>
      <div class="row">${save.run ? '<button class="gold" data-do="resume">Continue the reading</button><button data-do="begin">Start a new soul</button>' : '<button class="gold" data-do="begin">Begin a reading</button>'}
      <button data-do="seven">Deal seven at random</button></div>
      <div class="row"><button class="bare" data-do="book">Book of True Fates, ${found()} of ${stories.length}</button><button class="bare" data-do="help">How it works</button></div></div>
      <div class="fan">${fan.map((id) => cardFace(id, { fx: false })).join('')}</div></section>`;
  },
  draft(s) {
    const i = s.spread.length, price = cutCost(s), laid = Math.max(0, ...stories.map((st) => s.spread.filter((x, j) => st.cards[j].includes(x)).length));
    return `${spreadRow(s.spread)}<div class="mid"><h2>${NUM[i]}. ${POSITIONS[i].name}</h2><p>${POSITIONS[i].ask}</p></div>
      <div class="three deal">${s.offer.map((id) => {
        const n = g.thread(s.spread, id);
        const note = n ? `<p class="knot">Tied to ${n === i ? (n === 1 ? 'the card' : `all ${n} cards`) : `${n} of the ${i} cards`} already laid</p>` : '';
        return cardFace(id, { c: { id, major: true }, tag: 'button', attrs: `data-do="fate" data-id="${id}"`, cls: n ? 'tied' : '', lore: true, extra: note });
      }).join('')}</div>
      <div class="row mid"><button data-do="cut" ${s.hp <= price ? 'disabled' : ''}>Cut the deck for three new cards, costs ${price} life</button>
      ${i > 1 ? `<span>${laid > 1 ? `The best thread so far runs through ${laid} of ${i} cards.` : 'No known story runs through these cards yet.'}</span>` : ''}</div>`;
  },
  trial(s) {
    const t = s.trial, c = g.card.get(t.id), it = t.intent;
    const next = { strike: `Next, it strikes for ${it.n}`, double: `Next, it strikes twice for ${it.n}`, brace: `Next, it strikes for ${it.n} and braces behind ${it.ward} ward`, omen: `Next, it strikes for ${it.n} and turns your next hand upside down` }[it.kind];
    const marks = [t.foeWard && `Ward ${t.foeWard}`, t.burn && `Burning for ${t.burn}`, t.weak && `Blows weakened by ${t.weak}`].filter(Boolean).join(', ');
    const tip = s.trials === 0 && t.turn < 4 ? ['Ward soaks up the blow it is about to land. Free cards cost no will, so play them all.', 'Two cards tied by a red thread, played in a row, make the second one happen twice.', 'You may turn one card over each turn. Reversed cards do something else.'][t.turn - 1] : '';
    return `<section class="foe"><div class="card" id="foe">${art(t.id)}</div><div>
      <h2>${esc(c.name)}</h2><p class="lore">${t.last ? 'The shadow you laid yourself. ' : ''}${esc(c.text)}</p>
      <div class="meter" role="img" aria-label="Its doom: ${t.hp} of ${t.max}"><i style="width:${100 * t.hp / t.max}%"></i><b>${t.hp} of ${t.max}</b></div>
      <p class="next">${next}</p><p class="marks">${marks}</p></div></section>
      <div class="you" id="you"><div class="meter"><i style="width:${100 * s.hp / s.max}%"></i><b>Life ${s.hp} of ${s.max}</b></div>
        <span>Ward <b>${t.ward}</b></span>${t.kindle ? `<span>Strikes <b>+${t.kindle}</b></span>` : ''}
        <span class="row">Will <span class="will" role="img" aria-label="${t.will} of ${WILL}">${'◆'.repeat(t.will)}<s>${'◆'.repeat(WILL - t.will)}</s></span></span>
        <button class="gold" data-do="end">End turn</button></div>
      ${tip ? `<p class="mid">${tip}</p>` : ''}
      <div class="hand">${t.hand.map((h, i) => `<div>${cardFace(h.id, { c: h, tag: 'button', attrs: `data-do="play" data-uid="${h.uid}" ${g.cost(h) > t.will ? 'aria-disabled="true"' : ''}`, cls: `${g.echoes(s, h) ? 'tied' : ''} ${g.cost(h) > t.will ? 'poor' : ''}`, extra: g.echoes(s, h) ? '<p class="knot">Tied: happens twice</p>' : '' })}
        <button class="turn" data-do="turn" data-uid="${h.uid}" ${t.turns ? '' : 'disabled'} aria-label="Turn ${name(h.id)} over">Turn over</button></div>`).join('') || '<p>Your hand is empty. End the turn.</p>'}</div>`;
  },
  spoils(s) {
    const minor = s.deck.filter((d) => !d.major);
    return `<div class="mid"><h2>The trial is passed</h2><p>Your soul rests and heals to ${s.hp} life. Take one trope into the deck, or burn one out of it.</p></div>
      <div class="three deal">${s.offer.map((id) => cardFace(id, { tag: 'button', attrs: `data-do="take" data-id="${id}"`, lore: true })).join('')}</div>
      <div class="mid"><h3 style="font-size:26px;margin-bottom:10px">Or burn one of these</h3><div class="chips">${minor.map((d) => `<button data-do="burn" data-uid="${d.uid}" ${s.deck.length <= HAND + 2 ? 'disabled' : ''} title="${esc(g.describe(g.effect(s, d, false)))}">${pip(g.suit(d.id))} ${name(d.id)}</button>`).join('')}</div>
      <button class="bare" data-do="skip" style="margin-top:12px">Take nothing</button></div>`;
  },
  fallen(s) {
    return `${spreadRow(s.spread)}<div class="verdict" style="margin-block:auto"><h2>The soul has died again</h2>
      <p>${esc(g.card.get(s.trial.id).name)} was too much for them. Once in every reading, a soul may wake at its last checkpoint with full life and the smell of the thing that killed it.</p>
      <div class="row mid"><button class="gold" data-do="return">Return by death</button><button data-do="accept">Accept the bad end</button></div></div>`;
  },
  reveal(s) { return reading(s.spread, s.dead); },
  seven() { return reading(dealt, false, true); },
};

function lightNovel(spread) {
  const q = (i) => `“${name(spread[i]).replace(/&#34;|[“”]/g, '')}”`;
  const h = [...spread.join('')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 3;
  return [`It Began With ${q(0)} and Now I’m Stuck With ${q(2)} in Another World`,
    `${q(3)} Is My Only Cheat, but ${q(4)} Won’t Leave Me Alone!`,
    `All I Wanted Was ${q(6)}, So Why Is ${q(5)} the Final Boss?!`][h];
}
function reading(spread, dead, dealtOut) {
  const top = g.matches(spread)[0], st = g.storyByKey.get(top.key), exact = top.n === 7;
  const head = exact ? `<div class="verdict true"><p>A true fate. All seven cards are in their places.</p><h2>${esc(st.title)}</h2><p>${esc(st.plot)}</p></div>`
    : dead ? `<div class="verdict"><h2>A bad end, ${spread.length} cards in</h2><p>The remaining places stay face down. Nobody will adapt this one.</p></div>`
    : `<div class="verdict"><p>No book in this world tells this story yet. Its title would be:</p><h2>${lightNovel(spread)}</h2></div>`;
  const near = !exact && top.n >= 2 ? `<section class="near"><h3 style="font-size:28px">${top.n >= 5 ? 'So close to' : 'The nearest true story was'} ${esc(st.title)}</h3><p>${top.n} of its seven cards were in place.</p>
    <ul>${st.cards.map((ok, i) => `<li><span>${POSITIONS[i].name}</span><span>${top.hits[i] ? `<b>${name(spread[i])}</b>` : spread[i] ? `<s>${name(spread[i])}</s> ${top.n >= 4 ? `should have been <b>${ok.map(name).join('</b> or <b>')}</b>` : 'was the wrong card'}` : 'never laid'}</span></li>`).join('')}</ul></section>` : '';
  return `${head}<ol class="seven">${POSITIONS.map((p, i) => `<li style="--i:${i}"><span class="place">${p.name}</span>${spread[i] ? cardFace(spread[i], { fx: false, lore: true }) : '<div class="back"></div>'}</li>`).join('')}</ol>
    ${near}<div class="row mid">${dealtOut ? '<button class="gold" data-do="seven">Deal seven more</button><button data-do="begin">Begin a full reading</button>' : '<button class="gold" data-do="begin">Read another soul</button><button data-do="seven">Deal seven at random</button>'}
    <button class="bare" data-do="book">Book of True Fates, ${found()} of ${stories.length}</button><button class="bare" data-do="home">Title</button></div>
    ${dealtOut ? '<p class="mid">With no choices at all, a true story turns up about once in 580 deals.</p>' : ''}`;
}

function drawBook() {
  $('#book').innerHTML = `<header><h2 id="book-title">Book of True Fates</h2><button class="gold" data-do="shut">Close</button></header>
    <p>${stories.length} real stories are hidden in the deck. Each mark is a place where you have already laid the right card.</p>
    ${stories.map((st) => { const b = save.book[st.key] || { best: 0, cards: {} }, ok = b.best === 7;
      return `<details class="${ok ? 'found' : ''}"><summary><span>${esc(st.title)}</span><span class="dots" role="img" aria-label="${Object.keys(b.cards).length} of 7 cards known">${POSITIONS.map((_, i) => `<i class="${b.cards[i] ? 'on' : ''}"></i>`).join('')}</span></summary>
      <ul>${ok ? `<li><b>Told in full.</b> ${esc(st.plot)}</li>` : ''}${POSITIONS.map((p, i) => `<li>${p.name}: ${b.cards[i] && g.card.has(b.cards[i]) ? `<b>${name(b.cards[i])}</b>` : 'not found yet'}</li>`).join('')}</ul></details>`; }).join('')}`;
}

function render(focus) {
  const s = save.run, v = save.view === 'run' && s ? s.phase : save.view === 'seven' && dealt ? 'seven' : 'title';
  $('#bar').innerHTML = v === 'title' ? '' : `<strong>The Major Isekana</strong><div class="row">
    ${save.view === 'run' && v !== 'trial' && v !== 'reveal' ? `<span>Life ${s.hp} of ${s.max}</span><span>Deck ${s.deck.length}</span>` : ''}
    <button class="bare" data-do="book">Book</button><button class="bare" data-do="help">Help</button><button class="bare" data-do="home">Title</button></div>`;
  $('#app').innerHTML = view[v](s);
  $('#app').dataset.view = v;
  paint($('#app'));
  if (focus) ($(focus) || $('[data-do=end]'))?.focus({ preventScroll: true });
  store();
}

function float(where, text, good) {
  const r = $(where)?.getBoundingClientRect(); if (!r) return;
  const el = document.createElement('span'), n = $('#floats').childElementCount;
  el.textContent = text; if (good) el.className = 'good';
  el.style.left = `${Math.min(innerWidth - 60, Math.max(60, r.left + r.width / 2 + (n % 3 - 1) * 46))}px`; el.style.top = `${Math.max(60, r.top + r.height / 3 + (n % 4) * 30)}px`;
  el.addEventListener('animationend', () => el.remove());
  $('#floats').append(el);
}
function act(ev) {
  if (!ev) return;
  const said = [];
  for (const e of ev) {
    if (e.t === 'hit') { float('#foe', e.n ? `−${e.n}` : 'Blocked'); $('#foe')?.classList.add('hit'); said.push(`It takes ${e.n}.`); }
    if (e.t === 'blow') { float('#you', e.n ? `−${e.n} life` : 'Warded', !e.n); if (e.n) $('#you')?.classList.add('hit'); said.push(e.n ? `You lose ${e.n} life.` : 'Your ward holds.'); }
    if (e.t === 'echo') { float('.hand', 'Twice!', true); said.push('The thread holds. It happens twice.'); }
    if (e.t === 'ward') float('#you', `+${e.n} ward`, true);
    if (e.t === 'heal' && e.n) float('#you', `+${e.n} life`, true);
    if (e.t === 'kindle') float('#you', `Strikes +${e.n}`, true);
    if (e.t === 'burn') float('#foe', `Burn +${e.n}`, true);
    if (e.t === 'weaken') float('#foe', 'Weakened', true);
    if (e.t === 'omen') said.push('Your next hand comes upside down.');
    if (e.t === 'win') said.push('The trial is passed.');
  }
  $('#say').textContent = said.join(' ');
}

const settle = (top = true) => { if (save.run.phase === 'reveal') record(save.run.spread); render(); if (top) scrollTo(0, 0); };
const doing = {
  begin() { save.run = g.newRun(seed()); save.view = 'run'; settle(); },
  resume() { save.view = 'run'; render(); },
  home() { if (save.run?.phase === 'reveal') save.run = null; save.view = 'title'; render(); scrollTo(0, 0); },
  seven() { dealt = g.dealSeven(seed()); record(dealt); save.view = 'seven'; if (save.run?.phase === 'reveal') save.run = null; render(); scrollTo(0, 0); },
  book() { drawBook(); $('#book').showModal(); }, shut() { $('#book').close(); }, help() { $('#help').showModal(); },
  fate(d) { if (g.chooseFate(save.run, d.id)) settle(); },
  cut() { if (g.cutDeck(save.run)) render('[data-do=cut]'); },
  take(d) { if (g.takeSpoils(save.run, { add: d.id })) settle(); },
  burn(d) { if (g.takeSpoils(save.run, { burn: +d.uid })) settle(); },
  skip() { if (g.takeSpoils(save.run)) settle(); },
  turn(d) { if (g.turnCard(save.run, +d.uid)) render(`[data-do=play][data-uid="${+d.uid}"]`); },
  play(d) {
    const at = $('.hand')?.scrollLeft || 0, ev = g.play(save.run, +d.uid);
    if (!ev) { $('#say').textContent = 'Not enough will.'; return; }
    const over = save.run.phase !== 'trial';
    settle(over);
    if (!over) { $('.hand').scrollLeft = at; ($('.hand [data-do=play]') || $('[data-do=end]')).focus({ preventScroll: true }); }
    act(ev);
  },
  end() { const ev = g.endTurn(save.run); if (!ev) return; settle(save.run.phase !== 'trial'); act(ev); $('[data-do=end]')?.focus({ preventScroll: true }); },
  return() { if (g.returnByDeath(save.run)) settle(); },
  accept() { if (g.acceptDeath(save.run)) settle(); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) doing[b.dataset.do](b.dataset); });
document.addEventListener('keydown', (e) => {
  if (save.view !== 'run' || save.run?.phase !== 'trial' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.toLowerCase() === 'e') { doing.end(); return; }
  const n = /^Digit([1-9])$/.exec(e.code), c = n && save.run.trial.hand[n[1] - 1];
  if (c) doing[e.shiftKey ? 'turn' : 'play']({ uid: c.uid });
});

function start(kept) {
  if (kept?.book) save = { ...save, ...kept };
  if (!usable(save.run)) save.run = null;
  if (save.view !== 'run' || !save.run) save.view = 'title';
  render();
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
