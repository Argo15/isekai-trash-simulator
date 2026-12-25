import { Office, BOXES, WISHES, SUPPLIES, COMMON, noticeFor, PULL, FILING, OPEN, CLOSE, QUOTA } from './game.js';
import { PEOPLE, drawPerson } from './people.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const SAVE = 'reincarnation-office-1';
const RANKS = [[0, 'Temporary clerk'], [2, 'Clerk, second class'], [5, 'Clerk, first class'], [10, 'Senior clerk'], [20, 'Keeper of precedents'], [40, 'The goddess would like a word']];

let office, state, fresh = null;

const newState = () => ({
  day: 0, minute: OPEN, pay: 0, today: 0, filed: 0, total: 0, found: {}, best: {}, supplies: [],
  queue: shuffle(PEOPLE.map((_, i) => i)), person: 0, form: {}, box: null, tray: [], fluid: false,
  stage: 'morning', result: null, log: [],
});
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const has = (id) => state.supplies.includes(id);
const cost = () => (has('oil') ? PULL - 2 : PULL);
const person = () => PEOPLE[state.person];
const notice = () => noticeFor(state.day);
const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const title = () => RANKS.filter(([n]) => Object.keys(state.found).length >= n).pop()[1];
const full = () => BOXES.every((b) => state.form[b.id]);

function save() {
  try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* private browsing: play on without saving */ }
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    const known = s && Object.values(s.form).concat(s.tray).every((id) => office.slips.has(id));
    return known && PEOPLE[s.person] ? { ...newState(), ...s } : null;
  } catch { return null; }
}

// ---- sound ----
let audio, quiet = false;
function noise(length, pitch, volume) {
  if (quiet) return;
  try {
    audio ??= new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = pitch; gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
  } catch { /* no audio here */ }
}
const thump = () => noise(0.16, 260, 1.4);
const paper = () => noise(0.22, 4200, 0.12);
function bell() {
  if (quiet) return;
  noise(0.01, 8000, 0.05);
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = 1960; g.gain.setValueAtTime(0.12, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0005, audio.currentTime + 1.1);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 1.1);
}

// ---- drawing ----
function drawScene() {
  const drawers = [];
  for (let c = 0; c < 3; c++) for (let r = 0; r < 4; r++) drawers.push(`<g transform="translate(${18 + c * 74} ${142 + r * 52})"><path d="M0 0H68V46H0Z" fill="#717c72"/><path d="M0 0H68V4H0Z" fill="#8a9589"/><path d="M20 9H48V20H20Z" fill="#ddd6c0"/><path d="M24 28H44V33H24Z" fill="#3f4842"/></g>`);
  const waiting = state.queue.slice(-3).map((i, n) => `<g transform="translate(${668 - n * 62} ${246 - n * 8}) scale(${0.52 - n * 0.06})" opacity="${0.75 - n * 0.16}">${drawPerson(PEOPLE[i].look)}</g>`).reverse().join('');
  const m = state.minute, hand = (deg, len, w) => `<path d="M0 6V-${len}" transform="rotate(${deg})" stroke="#262b29" stroke-width="${w}" stroke-linecap="round"/>`;
  $('scene').innerHTML = `
  <path d="M-400 0H1120V250H-400Z" fill="#8b9484"/><path d="M-400 250H1120V420H-400Z" fill="#59645a"/><path d="M-400 246H1120V254H-400Z" fill="#454e46"/>
  <path d="M-400 0H1120V22H-400Z" fill="#767f71"/>
  <g transform="translate(530 26)"><path d="M0 0H150V8H0Z" fill="#f2efd8"/><path d="M0 8H150L190 70H-40Z" fill="#fffbe0" opacity=".13"/></g>
  <path d="M10 134H244V360H10Z" fill="#4d574f"/>${drawers.join('')}
  <path d="M26 134V112H92V134ZM100 134V104H150V134Z" fill="#b99c62"/><path d="M30 118H88M104 112H146" stroke="#8a7140" stroke-width="3"/>
  <g transform="translate(470 74)"><circle r="42" fill="#3a423d"/><circle r="36" fill="#efead8"/>
    ${[...Array(12)].map((_, i) => `<path d="M0-32V-${i % 3 ? 28 : 24}" transform="rotate(${i * 30})" stroke="#262b29" stroke-width="3"/>`).join('')}
    ${hand(m / 2, 18, 5)}${hand((m % 60) * 6, 27, 3)}<circle r="4" fill="#b02a24"/></g>
  <g transform="translate(556 50)"><path d="M0 0H104V120H0Z" fill="#6b5836"/><path d="M7 7H97V113H7Z" fill="#a9b7ae"/>
    <svg x="7" y="7" width="90" height="106" viewBox="-78 -108 156 184"><circle cy="-20" r="66" fill="#d9c987"/><path d="M-52 80C-66-30-48-74 0-74S66-30 52 80Z" fill="#e8e0c4"/><path d="M-84 120C-80 70-50 58 0 58S80 70 84 120Z" fill="#c9d1c8"/><path d="M-32-20C-32-60 32-60 32-20 32 14 18 38 0 40-18 38-32 14-32-20Z" fill="#e6cbb0"/><path d="M-36-8C-34-48-10-54 6-52 26-50 36-36 36-8 22-20 8-32 2-42-8-24-26-20-36-8Z" fill="#e8e0c4"/><path d="M-19-2C-15 2-10 2-6-2M19-2C15 2 10 2 6-2M-9 18C-3 23 4 23 9 17" fill="none" stroke="#4a3a32" stroke-width="3" stroke-linecap="round"/></svg></g>
  <g>${waiting}</g>
  <g transform="translate(430 262) scale(1.18)"><g id="${fresh === 'caller' ? 'caller' : ''}">${drawPerson(person().look)}</g></g>
  <path d="M-400 372H1120V420H-400Z" fill="#7b6a4c"/><path d="M-400 366H1120V380H-400Z" fill="#a08c66"/>
  <path d="M-400 380H1120V385H-400Z" fill="#0002"/>
  <g transform="translate(596 366)"><ellipse rx="30" ry="6" fill="#3b423d"/><path d="M-24-3C-24-34 24-34 24-3Z" fill="#c1a650"/><path d="M8-24C18-20 22-12 22-4H14C14-12 12-18 8-24Z" fill="#8f7830"/><circle cy="-29" r="5" fill="#8f7830"/></g>
  <g transform="translate(250 366)"><path d="M-34 0H34L30-10H-30Z" fill="#2e3531"/><path d="M-8-10C-14-26-10-34-12-46H12C10-34 14-26 8-10Z" fill="#7d3b2c"/><circle cy="-52" r="13" fill="#93483a"/></g>
  <g transform="translate(308 344)"><path d="M0 22H56V16H0Z" fill="#ddd6c0"/><path d="M3 16H60V10H3Z" fill="#e5c3bb"/><path d="M-2 10H54V4H-2Z" fill="#e9e3d0"/></g>`;
}

const refs = (id) => (office.files.get(id) || []).map((s) => s.no);

function drawStatus() {
  $('status').innerHTML = `<span>Week ${Math.floor(state.day / 5) + 1}, <b>${DAYS[state.day % 5]} ${clock(state.minute)}</b></span><span>Filed today <b>${state.filed} of ${QUOTA}</b></span><span>Wages <b>${state.pay} obols</b></span>`;
  $('b-cabinet').textContent = `Cabinet ${Object.keys(state.found).length}/${office.stories.length}`;
}

function drawMachine() {
  const box = BOXES.find((b) => b.id === state.box);
  const late = state.minute >= CLOSE;
  const el = $('machine');
  if (!box) {
    el.innerHTML = `<div class="head"><h2>Slip machine</h2></div><p class="idle">${full()
      ? 'The form is complete. File it when you are happy with it.'
      : `Choose an empty box on the form to pull slips for it. A pull takes ${cost()} minutes.${late ? ' The office has closed, so finish this form with one pull per box.' : ''}`}</p>`;
    return;
  }
  const warm = new Set(Object.values(state.form).flatMap(refs));
  el.innerHTML = `<div class="head"><h2>${box.name}: stamp one slip</h2><button class="pull" id="again" ${late ? 'disabled' : ''}>${late ? 'Closed' : `Pull again, ${cost()} min`}</button></div>
  <div id="tray" style="--n:${state.tray.length}">${state.tray.map((id, i) => {
    const t = office.slips.get(id), nos = refs(id), n = notice();
    return `<button class="slip" data-slip="${id}" style="--i:${i}${fresh === 'tray' ? '' : ';animation:none'}"><strong>${esc(t.name)}</strong><span>${esc(t.text)}</span>
    ${n.bars?.(t) ? '<span class="bar">Not allowed today</span>' : ''}${WISHES[person().wish].test(t) ? '<span class="ask">What they asked for</span>' : ''}
    <small>${COMMON[t.common]}${nos.length ? `. See file${nos.length > 1 ? 's' : ''} ${nos.map((x) => `<span class="no ${warm.has(x) ? 'hot' : ''}">${x}</span>`).join(' ')}` : ''}</small></button>`;
  }).join('')}</div>`;
}

function drawForm() {
  const p = person(), top = office.matches(state.form)[0], n = notice();
  const canClear = has('fluid') && !state.fluid;
  $('form').className = fresh === 'caller' ? '' : 'still';
  $('form').innerHTML = `<div class="sheet"><div class="top"><div><h2>Application for a new life</h2><dl>
    <dt>Name</dt><dd>${p.name}, ${p.age}</dd><dt>Occupation</dt><dd>${p.job}</dd><dt>Cause of death</dt><dd>${p.cause}</dd><dt>Asks for</dt><dd><b>${WISHES[p.wish].text}</b></dd></dl></div>
    <svg class="photo" viewBox="-70 -84 140 173" aria-hidden="true">${drawPerson(p.look, { halo: false })}</svg></div>
  <div class="boxes">${BOXES.map((b, i) => {
    const t = office.slips.get(state.form[b.id]);
    return `<div class="box ${state.box === b.id ? 'on' : ''} ${t && canClear ? 'undoable' : ''} ${t && n.bars?.(t) ? 'bad' : ''}"><button data-box="${b.id}" ${t || (state.box && state.box !== b.id) ? 'disabled' : ''}><span>${b.name}</span>${t ? `<b>${esc(t.name)}</b>` : `<em>${state.box === b.id ? 'Waiting for a slip' : state.box ? '' : 'Pull slips'}</em>`}</button>
    ${t && canClear ? `<button class="undo" data-clear="${b.id}">Clear</button>` : ''}${t ? `<i class="mark ${fresh === b.id ? 'new' : ''}" style="--r:${[-7, 4, -3, 6, -5, 3][i]}deg">Issued</i>` : ''}</div>`;
  }).join('')}</div>
  <div class="foot"><div>${top
    ? `<p>Closest file on record: <b>${top.story.no}</b>, ${top.n} of 6 boxes</p><div class="pips" aria-hidden="true">${BOXES.map((_, i) => `<i class="${i < top.n ? 'f' : ''}"></i>`).join('')}</div>`
    : '<p>No existing file resembles this form.</p>'}</div><button class="big" id="file" ${full() ? '' : 'disabled'}>File the form</button></div></div>`;
}

function show(html, onClose) {
  const d = $('paper');
  d.innerHTML = `<div class="doc">${html}</div>`;
  d.onclose = () => { d.onclose = null; onClose?.(); };
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

function render() {
  drawStatus(); drawScene(); drawMachine(); drawForm();
  $('says').textContent = person().line;
  fresh = null;
  save();
}

// ---- papers ----
const noticeBox = () => `<div class="rule"><h3>${notice().title}</h3><p>${notice().text}</p></div>`;

function morning() {
  const first = state.day === 0;
  show(`<h2>${first ? 'Welcome to Window 7' : `${DAYS[state.day % 5]}'s notice`}</h2>
  ${first ? `<p>You decide how the dead are reborn. The machine decides what you have to work with.</p>
  <ul><li>Choose a box on the form, then stamp one of the slips that drops out.</li>
  <li>Slips carry file numbers. Each file is a real isekai, and its name stays sealed until you find it.</li>
  <li>Match the same file in five of the six boxes and you have recreated that story. Head Office insists this never happens.</li></ul>` : ''}
  ${noticeBox()}<p>File at least ${QUOTA} forms before 17:00.</p><button class="big" data-close autofocus>Open the window</button>`, () => {
    state.stage = 'desk'; bell(); fresh = 'caller'; render();
  });
}

const lifeTitle = (n) => {
  const t = (id) => n(id).name;
  const f = state.form;
  return `${t(f.how)}, ${t(f.who)}: My New Life With ${t(f.gift)}`;
};

function outcome() {
  const r = state.result, name = (id) => office.slips.get(id);
  const story = office.stories.find((s) => s.key === r.story);
  const near = office.stories.find((s) => s.key === r.closest);
  show(`${story ? `<div class="folder"><i class="mark" style="--r:-4deg">Already happened</i><p>File ${story.no}, ${r.n} of 6 boxes${r.isNew ? '' : ', found before'}</p><h2>${esc(story.title)}</h2><p>${esc(story.blurb)}</p></div>`
    : `<h2>${esc(lifeTitle(name))}</h2>`}
  <dl class="life">${BOXES.map((b) => { const t = name(state.form[b.id]); return `<dt>${b.name}</dt><dd><b class="${near?.boxes[b.id].includes(t.id) && r.n > 2 ? 'hit' : ''}">${esc(t.name)}</b>${esc(t.text)}</dd>`; }).join('')}</dl>
  ${!story && r.n > 2 ? `<p>File ${near.no} was the closest, with ${r.n} of 6 boxes.</p>` : ''}
  <div class="pay">${r.lines.map((l) => `<p><span>${esc(l.text)}</span><span>${l.amount}</span></p>`).join('')}<p class="sum"><span>Paid, in obols</span><span>${r.total}</span></p></div>
  <button class="big" data-close autofocus>${state.minute >= CLOSE ? 'Close the window' : 'Call the next applicant'}</button>`, next);
}

function evening() {
  const missed = Math.max(0, QUOTA - state.filed), friday = state.day % 5 === 4;
  const count = Object.keys(state.found).length;
  show(`<h2>${friday ? 'Weekly review' : 'The office is closed'}</h2>
  ${friday ? `<p>Grade: <b>${title()}</b>. You have filed ${state.total} forms and recreated ${count} of ${office.stories.length} real stories.</p>` : ''}
  <div class="pay">${state.log.map((l) => `<p><span>${esc(l.name)}${l.title ? `, ${esc(l.title)}` : ''}</span><span>${l.total}</span></p>`).join('')}
  ${missed ? `<p><span>${missed} short of the quota</span><span>-${missed * 80}</span></p>` : ''}<p class="sum"><span>Today, in obols</span><span>${state.today - missed * 80}</span></p></div>
  <div class="shop"><h3>Supplies cupboard: you have ${state.pay} obols</h3>${SUPPLIES.map((s) => `<div><p><b>${s.name}</b><br>${s.text}</p><button data-buy="${s.id}" ${has(s.id) || state.pay < s.price ? 'disabled' : ''}>${has(s.id) ? 'On your desk' : `Buy, ${s.price}`}</button></div>`).join('')}</div>
  <button class="big" data-close autofocus>Come back ${friday ? 'on Monday' : 'tomorrow'}</button>`, () => {
    Object.assign(state, { day: state.day + 1, minute: OPEN, today: 0, filed: 0, log: [], stage: 'morning' });
    seat(); render(); morning();
  });
}

function cabinet() {
  const n = Object.keys(state.found).length;
  show(`<div class="row"><h2>Precedent cabinet</h2><button class="big" data-close autofocus>Shut the drawer</button></div>
  <p>${n} of ${office.stories.length} real stories recreated. A sealed file opens when a form matches five of its six boxes.</p>
  <ul class="files">${office.stories.map((s) => (state.found[s.key]
    ? `<li class="got"><span>${s.no}</span><div><b>${esc(s.title)}</b><p>${esc(s.blurb)}</p></div></li>`
    : `<li><span>${s.no}</span><div><b>Sealed</b><p>${state.best[s.key] ? `Best form so far: ${state.best[s.key]} of 6 boxes` : 'No form has come close'}</p></div></li>`)).join('')}</ul>
  <button class="plain" data-reset>Hand in your notice and start again</button>`);
}

// ---- actions ----
function seat() {
  if (!state.queue.length) state.queue = shuffle(PEOPLE.map((_, i) => i).filter((i) => i !== state.person));
  state.person = state.queue.pop();
  Object.assign(state, { form: {}, box: null, tray: [], fluid: false, result: null });
}
function pull(box) {
  state.box = box;
  state.minute = Math.min(CLOSE, state.minute + cost());
  state.tray = office.pull(state.form, box, { size: has('tray') ? 4 : 3, sticky: has('jam') });
  fresh = 'tray'; paper(); render();
  document.querySelector('.slip')?.focus({ preventScroll: true });
}
function stamp(id) {
  state.form[state.box] = id;
  fresh = state.box;
  state.box = null; state.tray = [];
  thump(); render();
  (full() ? $('file') : document.querySelector('.box > button:not(:disabled)'))?.focus({ preventScroll: true });
}
function file() {
  if (state.stage !== 'desk' || !full()) return;
  const p = person(), r = office.settle(state.form, p.wish, notice(), Object.keys(state.found));
  for (const { story, n } of office.matches(state.form)) state.best[story.key] = Math.max(n, state.best[story.key] || 0);
  const isNew = !!r.story && !state.found[r.story.key];
  if (r.story) state.found[r.story.key] = (state.found[r.story.key] || 0) + 1;
  state.result = { lines: r.lines, total: r.total, n: r.n, story: r.story?.key, closest: r.closest?.key, isNew };
  state.pay += r.total; state.today += r.total; state.filed++; state.total++;
  state.log.push({ name: p.name, title: r.story?.title, total: r.total });
  state.minute = Math.min(CLOSE, state.minute + FILING);
  state.stage = 'outcome';
  thump(); if (r.story) setTimeout(bell, 200);
  render(); outcome();
}
function next() {
  if (state.minute >= CLOSE) {
    state.pay = Math.max(0, state.pay - Math.max(0, QUOTA - state.filed) * 80);
    state.stage = 'evening'; save(); evening();
    return;
  }
  seat(); state.stage = 'desk'; fresh = 'caller'; bell(); render();
}

function resume() {
  render();
  ({ morning, outcome, evening })[state.stage]?.();
}

$('machine').onclick = (e) => {
  const slip = e.target.closest('[data-slip]');
  if (slip) stamp(slip.dataset.slip);
  else if (e.target.closest('#again')) pull(state.box);
};
$('form').onclick = (e) => {
  const box = e.target.closest('[data-box]'), clear = e.target.closest('[data-clear]');
  if (box && !state.box) pull(box.dataset.box);
  else if (clear) {
    if (state.box) return;
    delete state.form[clear.dataset.clear];
    state.fluid = true; paper(); render();
  } else if (e.target.closest('#file')) file();
};
$('paper').onclick = (e) => {
  if (e.target.closest('[data-close]')) $('paper').close();
  const buy = e.target.closest('[data-buy]'), reset = e.target.closest('[data-reset]');
  if (buy) {
    state.pay -= SUPPLIES.find((s) => s.id === buy.dataset.buy).price;
    state.supplies.push(buy.dataset.buy);
    thump(); drawStatus(); save(); evening();
  }
  if (reset) {
    if (!reset.dataset.sure) { reset.dataset.sure = 1; reset.textContent = 'This empties the cabinet. Press again to confirm'; return; }
    state = newState(); seat();
    render(); morning();
  }
};
$('b-notice').onclick = () => show(`<h2>${DAYS[state.day % 5]}'s notice</h2>${noticeBox()}<p>File at least ${QUOTA} forms before 17:00. Each one you miss costs 80 obols.</p><button class="big" data-close autofocus>Back to work</button>`);
$('b-cabinet').onclick = cabinet;
$('b-sound').onclick = (e) => {
  quiet = !quiet;
  e.target.textContent = quiet ? 'Sound off' : 'Sound on';
  e.target.setAttribute('aria-pressed', !quiet);
};
addEventListener('keydown', (e) => {
  if ($('paper').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (state?.box && /^[1-4]$/.test(e.key) && state.tray[e.key - 1]) stamp(state.tray[e.key - 1]);
  else if (state?.box && e.key === 'r' && state.minute < CLOSE) pull(state.box);
});

try {
  const res = await fetch('data.json');
  if (!res.ok) throw new Error(res.status);
  office = new Office(await res.json());
  state = load();
  if (!state) { state = newState(); seat(); }
  resume();
} catch (err) {
  console.error(err);
  $('says').textContent = 'The filing room is not answering. Reload the page to try again.';
}
