// The page. Draws the current stage from the state, and passes clicks to the rules in game.js.
import { AUTHORS, COPY_COST, COPY_NET, LINES, MONTHS, PRINTS, SLOT_OF, UPGRADES, YEAR, makeRules } from './game.js';
import { DEFS, PANEL, cover, flash, hash, portrait, shop } from './art.js';
import { makeTitle, titleParts } from './titles.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => Math.round(n).toLocaleString('en-US');
const yen = (n) => `${n < 0 ? '−' : ''}¥${num(Math.abs(n))}`;
const KEY = 'slush-pile-1';

let rules, data;
let game = null;
let ui = { turn: [0, 0, 0], on: [true, true, true], title: '', print: PRINTS[1], started: false };
let looking = null; // the spine picked on the shelf

const T = (id) => rules.byId.get(id);
const author = (id) => AUTHORS.find((a) => a.id === id);
const draw = (lines, title) => cover(lines.map(T), title, '');
const dots = (n) => `<span class="dots" role="img" aria-label="${n} of 5 lines">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;

function tags(t) {
  return (t.category === game.craze ? '<span class="tag hot">craze</span>' : '')
    + (t.category === game.glut ? '<span class="tag cold">glut</span>' : '')
    + (t.common <= 2 ? '<span class="tag">odd</span>' : '');
}

// ---- The memory: how much of the real title comes back depends on how many lines fit. ----

function blurred(title, share) {
  return [...title].map((c, i) => (/[a-z0-9]/i.test(c) && (hash(title + i) % 100) / 100 > share ? '_' : c)).join('');
}

function memory(lines) {
  const near = rules.closest(lines);
  if (near.count < 2) return '';
  if (game.memories[near.key] && near.count < 5) {
    return `<div class="memory">${dots(near.count)}<p>This is drifting towards ${esc(rules.recipes.get(near.key).title)}, and you have published that already.</p></div>`;
  }
  const recipe = rules.recipes.get(near.key);
  const right = near.hits.map((h, s) => (h ? LINES[s].short.toLowerCase() : '')).filter(Boolean);
  let say;
  if (near.count === 5) say = '<h3>Do not touch a single word.</h3><p>You know this book. You know exactly how well it sold.</p>';
  else if (near.count === 2) say = `<h3>Have you read this before?</h3><p>Something about the ${right.join(' and the ')}. It is gone when you look straight at it.</p>`;
  else {
    const hints = near.hits.map((h, s) => (h ? '' : `<li>${LINES[s].short}: something from “${esc(data.subs[T(recipe.slots[s][hash(near.key + s) % recipe.slots[s].length]).sub])}”</li>`)).join('');
    say = `<h3>${esc(blurred(recipe.title, near.count === 3 ? 0.45 : 0.75))}</h3><p>It is on the tip of your tongue. The ${right.join(', ')} ${right.length > 1 ? 'are' : 'is'} right. The rest was different:</p><ul>${hints}</ul>`;
  }
  return `<div class="memory"><p>Déjà vu ${dots(near.count)}</p>${say}</div>`;
}

// ---- Stages ----

const stage = {
  start: () => `<div class="open">
    <section class="panel">${PANEL.night()}<h1>Slush Pile</h1><p class="caption">You edited light novels. Isekai, mostly. Hundreds of them.</p></section>
    <section class="panel">${PANEL.tilt()}<p class="caption">You never did fix that shelf.</p></section>
    <section class="panel">${PANEL.crash()}<p class="caption">Cause of death: unread submissions.</p></section>
    <section class="panel">${PANEL.office()}<div class="start"><p class="bubble">Boss, you fell asleep again! Three authors are here with something new. They call it “isekai”?</p><p class="caption">Same city, same desk. But in this world, nobody has written one yet.</p><button class="big" data-do="new">Open for business</button></div></section>
  </div>`,

  desk() {
    const broke = game.desk.every((p) => game.cash < author(p.author).fee + PRINTS[0] * COPY_COST);
    const words = game.news === 'loan'
      ? 'The bank gave us ¥1,500,000 and a very long look. It will not happen twice, boss.'
      : game.month === 0
        ? `Sign one of these, boss. Readers want <b>${esc(data.categories[game.craze])}</b> this month, and they are sick of <b>${esc(data.categories[game.glut])}</b>. If one of them feels strangely familiar to you, trust that feeling.`
        : `This month everybody wants <b>${esc(data.categories[game.craze])}</b>. Nobody can look at another book about <b>${esc(data.categories[game.glut])}</b>.`;
    const full = game.drawer.length >= rules.drawerSize(game);
    return `<section class="panel brief">${portrait('mameko', { mouth: game.news ? 'frown' : 'open' })}<p class="bubble">${words}</p></section>
    <div class="desk">${game.desk.map((p, i) => {
      const a = author(p.author);
      const near = rules.closest(p.lines);
      return `<article class="panel pitch"><div class="head">${portrait(a.id)}<div><h3>${esc(a.name)}</h3><p>${esc(a.note)}</p></div></div>
      <ol class="lines">${p.lines.map((id, s) => `<li><details><summary><small>${LINES[s].name}</small>${esc(T(id).name)}${tags(T(id))}</summary><p>${esc(T(id).text)}</p></details>
        <button class="cut" data-do="clip" data-a="${i}" data-b="${s}" ${game.clips < 1 || full || game.drawer.includes(id) ? 'disabled' : ''} aria-label="Clip ${esc(T(id).name)}">${game.drawer.includes(id) ? 'Kept' : 'Clip'}</button></li>`).join('')}</ol>
      ${near.count >= 2 ? `<div class="vu"><span>Déjà vu</span>${dots(near.count)}</div>` : ''}
      <div class="foot"><button class="big" data-do="sign" data-a="${i}" ${game.cash < a.fee + PRINTS[0] * COPY_COST ? 'disabled' : ''}>Sign for ${yen(a.fee)}</button></div></article>`;
    }).join('')}</div>
    <section class="panel pad"><div class="row"><h3>Your drawer</h3><p>${game.drawer.length ? game.drawer.map((id) => esc(T(id).name)).join(', ') : 'Empty. Clip a good line out of a pitch and use it in any later book.'}</p><span style="margin-left:auto">${game.clips} ${game.clips === 1 ? 'clip' : 'clips'} left this month</span></div></section>
    <section class="panel pad"><ul class="office">${UPGRADES.map((u) => `<li><h3>${u.name}</h3><p>${u.text}</p><button class="plain" data-do="buy" data-a="${u.id}" ${game.upgrades.includes(u.id) || game.cash < u.cost ? 'disabled' : ''}>${game.upgrades.includes(u.id) ? 'Bought' : `Buy for ${yen(u.cost)}`}</button></li>`).join('')}</ul></section>
    <div class="row"><button class="plain" data-do="skip">Publish nothing this month (rent is ${yen(rules.rent(game))})</button>${broke ? '<p>You cannot afford any of these authors.</p>' : ''}</div>`;
  },

  edit() {
    const { ms } = game;
    const a = author(ms.author);
    const guess = rules.expected(game, ms);
    return `<div class="edit"><section class="panel sheet"><header><h2>The red pen</h2><p>${ms.ink} ${ms.ink === 1 ? 'rewrite' : 'rewrites'} left</p></header>
    ${ms.lines.map((id, s) => {
      const t = T(id);
      const mine = game.drawer.filter((d) => SLOT_OF[T(d).category] === s);
      const offer = (o, note) => `<button class="offer" data-do="take" data-a="${o}"><b>${esc(T(o).name)}</b><small>${esc(T(o).text)}${tags(T(o))}${note}</small></button>`;
      return `<div class="line${ms.open === s ? ' struck' : ''}"><div><div><small>${LINES[s].name}</small><strong>${esc(t.name)}${tags(t)}</strong><small>${esc(t.text)}</small></div>
        <button class="pen" data-do="rewrite" data-a="${s}" ${ms.ink < 1 ? 'disabled' : ''} aria-label="Strike ${esc(t.name)}">Strike</button></div>
        ${ms.open === s || mine.length ? `<div class="offers">${ms.open === s ? ms.offers.map((o) => offer(o, '')).join('') + '<button class="offer keep" data-do="keep"><b>Leave it as it was</b></button>' : ''}${mine.map((o) => offer(o, '<br>From your drawer, no rewrite needed')).join('')}</div>` : ''}</div>`;
    }).join('')}
    <div class="pad row"><button class="big" data-do="title">Choose a title</button></div></section>
    <aside class="side">${memory(ms.lines)}<div class="frame">${draw(ms.lines, 'Title to come')}</div>
      <section class="panel pad"><h3>Mameko expects ${num(guess * 0.75)} to ${num(guess * 1.25)} readers</h3><ul class="factors"><li>People who trust your logo<b>${num(game.readers)}</b></li>${factors(rules.factors(game, ms))}</ul><p style="font-weight:400;margin-top:8px">Written by ${esc(a.name)}.</p></section></aside></div>`;
  },

  print() {
    const { ms } = game;
    const parts = titleParts(ms.lines, rules.byId);
    return `<div class="edit"><section class="panel pad"><h2 style="margin-bottom:14px">Name it</h2>
      ${parts.map((p, i) => `<div class="reel${ui.on[i] ? '' : ' off'}"><button data-do="turn" data-a="${i}" data-b="-1" aria-label="Previous phrase ${i + 1}">◀</button><span>${esc(p[((ui.turn[i] % p.length) + p.length) % p.length])}</span><button data-do="turn" data-a="${i}" data-b="1" aria-label="Next phrase ${i + 1}">▶</button><button data-do="toggle" data-a="${i}">${ui.on[i] ? 'Cut' : 'Use'}</button></div>`).join('')}
      <label for="title">Or write your own</label><input id="title" maxlength="160" autocomplete="off" value="${esc(ui.title)}">
      <div class="spine" aria-hidden="true"><i id="spine"></i></div><p id="length" style="font-weight:400"></p>
      <h2 style="margin:26px 0 10px">Print it</h2><div class="runs">${PRINTS.map((n) => `<button data-do="run" data-a="${n}" aria-pressed="${ui.print === n}" ${n * COPY_COST > game.cash ? 'disabled' : ''}>${num(n)}<small>${yen(n * COPY_COST)}</small></button>`).join('')}</div>
      <p style="font-weight:400;margin:10px 0 18px">A copy costs ${yen(COPY_COST)} to print and brings in ${yen(COPY_NET)} when it sells. Unsold copies are pulped.</p>
      <div class="row"><button class="big" data-do="publish">Send it to the shops</button><button class="plain" data-do="back">Back to the red pen</button></div></section>
      <aside class="side"><div class="frame" id="live"></div><section class="panel pad"><h3 id="guess"></h3><ul class="factors" id="why"></ul></section></aside></div>`;
  },

  result() {
    const r = game.result;
    const recipe = r.match && rules.recipes.get(r.match);
    const art = draw(r.lines, r.title);
    const total = r.income + r.backlist - r.printCost - r.fee - r.rent;
    const share = r.sold / r.print;
    const line = share >= 1 && r.demand > r.print * 1.5 ? `Sold out by lunch. ${num(r.demand - r.print)} people went home without one.`
      : share >= 1 ? 'Sold out. The shop is asking for a poster.'
        : share > 0.6 ? 'A decent day. The table is nearly clear.'
          : share > 0.3 ? 'The shop has moved it next to the stationery.' : 'Somebody picked one up, read the back and put it down.';
    const row = (label, n) => `<div><dt>${label}</dt><dd${n < 0 ? ' class="minus"' : ''}>${yen(n)}</dd></div>`;
    return `${r.found ? `<section class="panel reveal">${flash(hash(r.match))}<div>${art}<div><p>It was never yours. In another life you shelved this one yourself:</p><h2>${esc(recipe.title)}</h2><p>${esc(recipe.memory)}</p>
      <ol>${r.lines.map((id, s) => `<li>${LINES[s].short}: <b>${esc(T(id).name)}</b></li>`).join('')}</ol>
      <p style="margin-top:10px">${r.untouched ? 'You did not change a word. The author simply said it out loud.' : 'Here, it is yours.'} One blind pitch in ${num(1 / rules.odds(r.match))} would be this book.</p></div></div></section>` : ''}
    <section class="panel scene">${shop(r.sold, r.print, art)}<p class="caption">${line}</p></section>
    <div class="sums"><section class="panel pad"><p>${esc(r.title)}</p><p class="sold">${num(r.sold)}</p><p>sold, of ${num(r.print)} printed</p></section>
    <section class="panel pad"><dl class="ledger">${row('Copies sold', r.income)}${row('Older books', r.backlist)}${row('Printing', -r.printCost)}${row('Author', -r.fee)}${row('Rent', -r.rent)}<div class="sum"><dt>${MONTHS[r.month % 12]}</dt><dd${total < 0 ? ' class="minus"' : ''}>${yen(total)}</dd></div></dl></section></div>
    <section class="says">${reviews(r).map(([who, text, mark]) => `<div class="bubble up"><p>${text}</p><p>${who}, ${mark} out of 5</p></div>`).join('')}</section>
    <div class="row"><button class="big" data-do="next">On to ${MONTHS[(game.month + 1) % 12]}</button></div>`;
  },

  year() {
    const found = Object.keys(game.memories).length;
    const best = [...game.books].sort((a, b) => b.sold - a.sold)[0];
    const verdict = game.cash > 60000000 ? 'They are naming the station after you.' : game.cash > 25000000 ? 'You run the genre now.' : game.cash > 8000000 ? 'The lights stay on, and you bought a plant.' : 'You survived. In publishing, that is a win.';
    return `<section class="panel brief">${portrait('mameko', { eyes: 'closed', mouth: 'smile', blush: true })}<div class="bubble"><h2>One year, boss.</h2><p>${verdict}</p></div></section>
    <div class="sums"><section class="panel pad"><p>In the bank</p><p class="sold" style="font-size:clamp(34px,5vw,56px)">${yen(game.cash)}</p><p>${num(game.books.reduce((n, b) => n + b.sold, 0))} books sold, ${num(game.readers)} loyal readers</p></section>
    <section class="panel pad"><p>Real series remembered</p><p class="sold">${found} of ${data.recipes.length}</p><button class="plain" data-do="shelf" style="margin-top:8px">Look at the shelf</button></section></div>
    ${best ? `<section class="panel pad best"><div>${draw(best.lines, best.title)}</div><div><h3>Book of the year</h3><p>${esc(best.title)}</p><p>${num(best.sold)} copies, by ${esc(author(best.author).name)}</p></div></section>` : ''}
    <div class="row"><button class="big" data-do="stay">Keep publishing</button><button class="plain" data-do="new">Start a new publisher, keep the memories</button></div>`;
  },

  closed: () => `<section class="panel brief">${portrait('mameko', { mouth: 'frown', extra: ['glasses', 'sweat'] })}<div class="bubble"><h2>They took the desk, boss.</h2><p>The bank wants its money and the landlord wants the room. ${game.books.length} ${game.books.length === 1 ? 'book' : 'books'} in ${game.month} ${game.month === 1 ? 'month' : 'months'}. But you still remember what you remember.</p></div></section>
    <div class="row"><button class="big" data-do="new">Start again</button><button class="plain" data-do="shelf">Look at the shelf</button></div>`,
};

const factors = (list) => list.map((f) => `<li>${esc(f.label)}<b>×${f.x.toFixed(2)}</b></li>`).join('');

function reviews(r) {
  const t = r.lines.map(T);
  const n = hash(r.title + r.month);
  const q = (x) => `“${esc(x.name.replace(/["“”]/g, ''))}”`;
  const odd = t.find((x) => x.common <= 2);
  const usual = [...t].sort((a, b) => b.common - a.common)[0];
  const good = r.sold / r.print > 0.6 || r.match;
  const pick = (list, k) => list[(n >>> k) % list.length];
  return [
    ['Commuter on the Chuo line', odd
      ? pick([`I missed my stop at ${q(odd)}. I missed it again on the way back.`, `Who comes up with ${q(odd)}? Are they all right?`, `Bought it for ${q(odd)}. No regrets, some questions.`], 3)
      : pick([`Every single part of this was exactly what I expected. I read it twice.`, `Comfortable. Like a bath. Nothing happened that I did not see coming.`], 3), odd ? 4 : 3],
    ['Bookshop clerk', r.title.length > 110
      ? 'The title goes round the spine and onto the back. We shelve it sideways.'
      : r.title.length < 35 ? 'Customers keep asking what it is about. The title does not say. That is what titles are for.'
        : pick(['A customer read me the title and then did not need to buy it.', 'I put it by the till. The title did the rest.', 'My manager read the title out over the speakers. Twice.'], 5), good ? 5 : 2],
    ['Girl with nine volumes in her bag', r.match
      ? 'I do not know why I am crying. It feels like I have waited for this my whole life.'
      : usual.category === game.glut ? `${q(usual)} again. If I see one more I am taking up sports.`
        : pick([`${q(t[3])} is the best character and I will be writing letters about it.`, `When is volume two? I need to know about ${q(t[4])}.`, `I skipped to ${q(t[4])} and I would do it again.`], 7), r.match ? 5 : good ? 4 : 3],
  ];
}

// ---- Drawing ----

function bar() {
  $('bar').innerHTML = ui.started
    ? `<b>Slush Pile</b><span><em>${MONTHS[game.month % 12]}, year ${Math.floor(game.month / YEAR) + 1}</em></span><span><em>Funds</em> ${yen(game.cash)}</span><span><em>Readers</em> ${num(game.readers)}</span><button data-do="shelf">Memories ${Object.keys(game.memories).length} of ${data.recipes.length}</button>`
    : `<b>Second Life Bunko</b>${game ? '<button data-do="resume">Continue your publisher</button>' : ''}`;
}

function live() {
  const box = $('title');
  if (!box) return;
  const title = box.value;
  const n = title.trim().length;
  $('spine').style.width = `${(n / 160) * 100}%`;
  $('length').textContent = `${n} letters. ${n < 35 ? 'Too short: nobody can tell what happens in it.' : n < 60 ? 'Fine, but it could explain more.' : n <= 110 ? 'Just right. The title is the whole plot.' : 'It is climbing off the spine.'}`;
  $('live').innerHTML = draw(game.ms.lines, title);
  const guess = rules.expected(game, game.ms, title);
  $('guess').textContent = `Mameko expects ${num(guess * 0.75)} to ${num(guess * 1.25)} readers`;
  $('why').innerHTML = `<li>People who trust your logo<b>${num(game.readers)}</b></li>${factors(rules.factors(game, game.ms, title))}`;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ game, ui })); } catch { /* private window: play on without saving */ }
}

function show(top) {
  bar();
  $('page').innerHTML = stage[ui.started ? game.stage : 'start']();
  live();
  save();
  if (top) window.scrollTo(0, 0);
}

function shelf() {
  const known = game?.memories || {};
  const r = looking && rules.recipes.get(looking);
  $('shelf').innerHTML = `<div class="top"><h2>Memory shelf</h2><button class="plain" data-do="close" style="color:#111">Close</button></div>
  <div class="pad about">${!r ? `<h3>${Object.keys(known).length} of ${data.recipes.length} remembered</h3><p>Every blank spine is a real isekai from your first life. Publish a book whose five lines all belong to one of them, and it comes back.</p>`
    : known[looking] ? `<h3>${esc(r.title)}</h3><p>${esc(r.memory)}</p><p>You published it as “${esc(known[looking].title)}”</p>`
      : `<h3>${esc(blurred(r.title, 0.12))}</h3><p>A blank spine. One blind pitch in ${num(1 / rules.odds(looking))} would be this book. A good editor can do better than that.</p>`}</div>
  <ul class="spines pad" style="padding-top:0">${data.recipes.map((x, i) => `<li><button data-do="spine" data-a="${x.key}" aria-pressed="${looking === x.key}" class="${known[x.key] ? 'got' : 'blank'}" aria-label="${known[x.key] ? esc(x.title) : `Blank spine ${i + 1}`}"><span>${known[x.key] ? esc(x.title) : i + 1}</span></button></li>`).join('')}</ul>
  ${game?.books.length ? `<div class="pad"><h3 style="margin-bottom:12px">Your list</h3><ul class="list">${[...game.books].reverse().slice(0, 24).map((b) => `<li>${draw(b.lines, b.title)}<p>${num(b.sold)} sold</p></li>`).join('')}</ul></div>` : ''}`;
}

const retitle = () => { ui.title = makeTitle(titleParts(game.ms.lines, rules.byId), ui.turn, ui.on); };

const act = {
  new() { game = rules.newGame(game?.memories); ui.started = true; show(true); },
  resume() { ui.started = true; show(true); },
  clip(a, b) { rules.clip(game, +a, +b); show(); },
  sign(a) { rules.sign(game, +a); show(true); },
  buy(a) { rules.buy(game, a); show(); },
  skip() { rules.skip(game); show(true); },
  rewrite(a) { rules.rewrite(game, +a); show(); },
  take(a) { rules.take(game, a); show(); },
  keep() { game.ms.open = null; game.ms.offers = []; show(); },
  title() {
    game.ms.open = null; game.ms.offers = [];
    const n = hash(game.ms.lines.join());
    Object.assign(ui, { turn: [n % 7, (n >>> 4) % 7, (n >>> 8) % 6], on: [true, true, true] });
    retitle();
    while (ui.print > PRINTS[0] && ui.print * COPY_COST > game.cash) ui.print = PRINTS[PRINTS.indexOf(ui.print) - 1];
    game.stage = 'print';
    show(true);
  },
  back() { game.stage = 'edit'; show(true); },
  turn(a, b) { ui.turn[a] += +b; ui.on[a] = true; retitle(); show(); },
  toggle(a) { ui.on[a] = !ui.on[a]; retitle(); show(); },
  run(a) { ui.print = +a; show(); },
  publish() { rules.publish(game, $('title').value.trim() || 'Untitled', ui.print); show(true); },
  next() { rules.next(game); show(true); },
  stay() { game.stage = 'desk'; show(true); },
  shelf() { looking = null; shelf(); $('shelf').showModal(); },
  spine(a) { looking = a; shelf(); $('shelf').scrollTop = 0; $('shelf').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); },
  close() { $('shelf').close(); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b || !rules) return;
  const { do: name, a, b: second } = b.dataset;
  act[name](a, second);
  // Drawing again replaces the button that was pressed, so give the focus back to its twin.
  if (!document.activeElement || document.activeElement === document.body) {
    $('page').querySelector(`[data-do="${name}"]${a ? `[data-a="${a}"]` : ''}${second ? `[data-b="${second}"]` : ''}`)?.focus({ preventScroll: true });
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'title') return;
  ui.title = e.target.value;
  live();
  save();
});

async function boot(kept) {
  $('defs').innerHTML = DEFS;
  try {
    data = await (await fetch('data/game.json')).json();
  } catch {
    $('page').innerHTML = '<p class="wait">The trope list did not load. Run “node build.mjs --serve” in this folder, or reload the page.</p>';
    return;
  }
  rules = makeRules(data);
  let old = kept?.game ? kept : null;
  if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch { /* nothing saved */ }
  if (old?.game?.version === 1) {
    game = old.game;
    ui = { ...ui, ...old.ui, started: Boolean(kept?.game && old.ui?.started) };
  }
  show();
}

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ game, ui }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
