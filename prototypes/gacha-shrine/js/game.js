{
const C = ShrineCore, game = C.make(SHRINE_DATA), $ = (id) => document.getElementById(id);
const LABEL = { crossing: 'Crossing', soul: 'Soul', form: 'Form', gift: 'Gift', bond: 'Bond', encounter: 'Encounter', place: 'Place', fate: 'Fate' };
const STOCK = { self: 'Death, body', fortune: 'Gift, bond, foe', destiny: 'Place, fate' };
const SAVE = 'isekai-gacha-shrine', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh = () => ({ coins: C.COINS, incense: 0, life: {}, ring: false, pending: null });
const state = { ...fresh(), lives: 0, shelf: {}, sound: true, met: false };
try { Object.assign(state, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch { /* private window: play without a save */ }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* same */ } };
const T = (id) => game.byId.get(id), any = (a) => a[Math.floor(Math.random() * a.length)], wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
let busy = false;

// ---- Sound: two square waves and good intentions ----
let audio;
function beep(notes, len = 0.08, type = 'square') {
  if (!state.sound) return;
  try {
    audio ||= new AudioContext(); audio.resume();
    notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * len; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.045, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len * 1.8); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len * 2); });
  } catch { /* no audio here */ }
}
const JINGLE = { 5: [523, 659], 4: [523, 659, 784], 3: [523, 659, 784, 1047], 2: [523, 659, 784, 1047, 1319], 1: [523, 784, 1047, 1319, 1568, 2093] };

// ---- The goddess ----
const LINES = {
  hello: ['Welcome, deceased. One coin a pull. No refunds, no resurrections.', 'You again? Fine. Fourteen coins, eight plaques.', 'Reincarnation used to be a department. Now it is three machines and me.'],
  common: ['Ah. We have a warehouse of those.', 'A classic. By which I mean leftover stock.', 'Everybody gets one of those eventually.'],
  rare: ['Oh, that one is nearly out of print.', 'Careful with it. The paperwork alone took a century.', 'Do not tell the other souls I let that one out.'],
  burn: ['It burns better than it reads.', 'Incense, thank you. My favourite review.', 'Gone. Somebody in the next world just felt a chill.'],
  tie: ['Did you see that? The thread went tight.', 'Hm. I have read this one before.', 'That is starting to look like somebody else\'s book.'],
  ring: ['Ding. The next capsule knows where it belongs.'],
  broke: ['Out of coins. I can fill the bare plaques from the clearance bin.'],
  full: ['Eight plaques. Live it, or spend what is left and improve it.'],
  swap: ['Traded up. Or sideways. I only sell them.'],
};
const say = (k) => { $('say').textContent = any(LINES[k]); };

// ---- Drawing the page ----
const put = (cv, im) => { cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); };
const pic = (t) => { const cv = document.createElement('canvas'); put(cv, picture(t)); return cv; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

C.MACHINES.forEach((m, i) => {
  const b = el('button'), s = el('span', '', m.name); b.id = 'pull-' + m.id; s.append(el('small', '', STOCK[m.id])); b.append(s);
  b.setAttribute('aria-label', `Pull the ${m.name} machine for one coin. It holds ${m.stock.join(', ')} tropes.`); b.onclick = () => pull(i); $('machines').append(b);
});
for (const p of C.PLAQUES) { const s = el('div', 'slot'), b = el('button', 'plaque'); s.id = 'slot-' + p; b.onclick = () => showCard(T(state.life[p]), true); s.append(b); $('plaques').append(s); }
for (let i = 0; i < C.BELL; i++) $('incense').append(el('i'));
put($('coin-pic'), sprite('coins'));

function refresh() {
  const th = game.thread(state.life), full = C.PLAQUES.every((p) => state.life[p]), won = Object.values(state.shelf).filter((n) => n >= C.RECREATED).length;
  for (const p of C.PLAQUES) {
    const s = $('slot-' + p), b = s.firstChild, t = state.life[p] && T(state.life[p]), tied = !!th && th.hits.includes(p);
    s.className = 'slot' + (tied ? ' tied' : ''); b.className = 'plaque' + (t ? ' full' : '') + (tied ? ' tied' : ''); b.disabled = !t;
    b.replaceChildren(...(t ? [pic(t), el('span', '', t.name)] : [el('b', '', LABEL[p]), el('span', '', 'bare')]));
    b.setAttribute('aria-label', `${LABEL[p]}: ${t ? t.name : 'bare'}${tied ? ', on the red thread' : ''}`);
  }
  $('coins').textContent = state.coins;
  [...$('incense').children].forEach((e, i) => { e.className = i < state.incense ? 'lit' : ''; });
  const ready = state.incense >= C.BELL && !!th && th.n < 8 && !state.ring;
  $('bell').disabled = !ready && !state.ring; $('bell').className = 'small' + (state.ring ? ' rung' : ready ? ' ready' : ''); $('bell-label').textContent = state.ring ? 'Bell is ringing' : 'Ring the bell';
  $('bell').setAttribute('aria-label', `Ring the bell. ${state.incense} of ${C.BELL} incense.`);
  $('thread').replaceChildren(...(th ? [el('b', '', `${th.n} plaques share a red thread.`), ` ${th.n >= C.RECREATED ? 'You know this story.' : 'Find what else it ties.'}`] : ['No red thread yet. Two plaques from one story will tie it.']));
  C.MACHINES.forEach((m) => { $('pull-' + m.id).disabled = busy || state.coins < 1; });
  $('live').disabled = !full || busy; $('heaven').disabled = full || busy; $('heaven').textContent = state.coins ? 'Let heaven decide' : 'Fill the bare plaques';
  $('shelf-count').textContent = `${won}/${game.canon.length}`; $('sound').textContent = state.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', state.sound);
  save();
}

// ---- Pulling ----
async function pull(i) {
  if (busy || state.coins < 1) return;
  busy = true; state.coins--;
  const m = C.MACHINES[i], t = game.draw(state.life, m.stock, state.ring); state.ring = false; state.pending = t.id; refresh();
  const now = () => (performance.now() - Stage.t0) / 1000;
  Stage.shake[m.id] = now() + 0.55; beep([196, 220, 196, 247], 0.1);
  await wait(560); Stage.drop = { i, common: t.common, t: now() }; beep([392, 330, 262], 0.09);
  await wait(620); Stage.drop = null; await reveal(t);
}
async function reveal(t) {
  busy = true; const k = RARITY[t.common]; $('burst').style.setProperty('--c', k.c); $('burst').style.setProperty('--d', k.d);
  showCard(t, false); $('card').classList.add('closed'); put($('card-pic'), capsule(t.common, 14)); $('card').focus();
  await wait(t.common <= 2 ? 850 : 480); put($('card-pic'), picture(t)); $('card').classList.remove('closed'); beep(JINGLE[t.common]); $('hang').focus();
}
let shown;
function showCard(t, reading) {
  shown = reading ? null : t; const k = RARITY[t.common], old = state.life[t.plaque] && T(state.life[t.plaque]);
  $('burst').style.setProperty('--c', k.c); $('burst').style.setProperty('--d', k.d); put($('card-pic'), picture(t)); $('card').classList.remove('closed');
  $('card-kind').textContent = `${LABEL[t.plaque]}, ${k.name.toLowerCase()}`; $('card-name').textContent = t.name; $('card-text').textContent = t.text;
  const note = $('card-note'); note.className = ''; note.textContent = '';
  if (!reading) {
    const was = game.rank(state.life)[0].n, will = game.rank({ ...state.life, [t.plaque]: t.id })[0].n;
    if (will > was && will >= 2) { note.className = 'tug'; note.textContent = 'A red thread pulls tight around it.' + (old ? ` It would replace ${old.name}.` : ''); }
    else if (old) note.textContent = `Hanging there now: ${old.name}.` + (will < was ? ' Swapping would cut the red thread.' : '');
  }
  $('burn').hidden = reading; $('burn').textContent = `Burn for ${C.INCENSE[t.common]} incense`; $('hang').textContent = reading ? 'Put it back' : old ? 'Swap it in' : 'Hang it';
  $('card').showModal();
}
const smoke = (t) => { state.incense = Math.min(C.BELL, state.incense + C.INCENSE[t.common]); };
function settle(keep) {
  const t = shown; $('card').close(); if (!t) return;
  shown = null; state.pending = null; busy = false;
  const was = game.rank(state.life)[0].n, old = state.life[t.plaque];
  if (keep) { if (old) smoke(T(old)); state.life[t.plaque] = t.id; beep([330, 494], 0.07); } else { smoke(t); beep([220, 165, 110], 0.09, 'sawtooth'); }
  const now = game.rank(state.life)[0].n, full = C.PLAQUES.every((p) => state.life[p]);
  if (now > was && now >= 2) say('tie'); else if (full) say('full'); else if (!state.coins) say('broke'); else if (!keep) say('burn'); else if (old) say('swap'); else say(t.common <= 2 ? 'rare' : 'common');
  refresh(); const next = full && !state.coins ? $('live') : document.activeElement === document.body ? C.MACHINES.map((m) => $('pull-' + m.id)).find((b) => !b.disabled) : null; next?.focus({ preventScroll: true });
}
$('hang').onclick = () => { if (!$('card').classList.contains('closed')) settle(true); };
$('burn').onclick = () => { if (!$('card').classList.contains('closed')) settle(false); };
$('card').addEventListener('cancel', (e) => { if (shown) e.preventDefault(); });
$('bell').onclick = () => { if (state.ring || $('bell').disabled) return; state.incense -= C.BELL; state.ring = true; beep([1319, 1568, 1319, 1047], 0.18, 'triangle'); say('ring'); refresh(); };
$('heaven').onclick = async () => {
  if (busy) return; busy = true; refresh();
  const bare = C.PLAQUES.filter((p) => !state.life[p]).sort(() => Math.random() - 0.5);
  for (const p of bare) { state.life[p] = game.draw(state.life, [p]).id; beep([392 + 60 * C.PLAQUES.indexOf(p)], 0.06); refresh(); await wait(230); }
  busy = false; say('full'); refresh(); $('live').focus({ preventScroll: true });
};

// ---- Living ----
const SCENES = [
  [['crossing', 'How it ended']], [['soul', 'Who you were'], ['form', 'What you woke up as']], [['place', 'Where you landed'], ['gift', 'What they gave you']],
  [['bond', 'Who walked with you']], [['encounter', 'Who stood in the way']], [['fate', 'What it is remembered for']],
];
let scene = -1, typing = 0;
function play(n) {
  scene = n; if (n >= SCENES.length) return judge();
  const life = Object.fromEntries(C.PLAQUES.map((p) => [p, T(state.life[p])]));
  Stage.mode = 'story'; Stage.story = { scene: n, start: (performance.now() - Stage.t0) / 1000, life };
  $('machines').hidden = $('say').hidden = $('rack').hidden = true; $('tale').hidden = false;
  const lines = SCENES[n].map(([p, lead]) => { const d = el('p'); d.append(`${lead}:`, el('b', '', life[p].name), el('span', '', life[p].text)); return d; });
  $('tale-text').replaceChildren(...lines); $('next').textContent = n === SCENES.length - 1 ? 'Hear the verdict' : 'Next'; $('next').focus({ preventScroll: true });
  beep(n === 4 ? [147, 156, 147, 156, 196] : n === 5 ? [523, 494, 440, 392, 523] : [330, 392, 494], 0.11);
  if (!still) { const spans = lines.map((d) => d.lastChild), full = spans.map((s) => s.textContent), id = ++typing; let k = 0; spans.forEach((s) => { s.style.visibility = 'hidden'; });
    const step = () => { if (id !== typing) return; k += 2; let left = k; spans.forEach((s, i) => { const show = Math.max(0, Math.min(full[i].length, left)); left -= full[i].length; const rest = el('span', '', full[i].slice(show)); rest.style.visibility = 'hidden'; s.style.visibility = ''; s.replaceChildren(full[i].slice(0, show), rest); }); if (left < 0) setTimeout(step, 24); }; step(); }
}
$('live').onclick = () => { if (!$('live').disabled) play(0); };
$('next').onclick = () => play(scene + 1); $('skip').onclick = () => play(SCENES.length);
$('screen').onclick = () => { if (Stage.mode === 'story') play(scene + 1); };

const VERDICT = {
  perfect: ['Perfect recreation', 'Eight plaques out of eight. This is not inspired by it, this is it. Lawyers have been summoned to another world.'],
  recreated: ['Already published', 'Same bones, same story. The goddess slides a paperback across the counter without a word.'],
  knockoff: ['Legally distinct', 'Close enough that the forum will argue about it for years.'],
  original: ['An original work', 'Nobody has written this one. The goddess would like you to consider why.'],
};
function ownTitle(l) {
  const n = (p) => T(l[p]).name.replace(/^"|"$/g, '').replace(/(^|[ -])(?!(?:a|an|the|of|in|on|at|to|for|and|with|from|by|is|who|that) )([a-z])/g, (_, a, b) => a + b.toUpperCase());
  return any([() => `${n('crossing')}, and Now I Have ${n('gift')} in Another World`, () => `${n('form')} of the ${n('place')}: ${n('fate')}`, () => `My ${n('gift')} Is Useless, but ${n('bond')} Follows Me Anyway`, () => `${n('soul')} vs. ${n('encounter')} ~${n('fate')}~`])();
}
function judge() {
  typing++; const v = game.verdict(state.life), known = v.grade !== 'original', [stamp, text] = VERDICT[v.grade], c = v.canon;
  state.lives++; state.shelf[c.key] = Math.max(state.shelf[c.key] || 0, v.n); state.done = true;
  $('stamp').textContent = `${stamp}, ${v.n} of 8`; $('stamp').className = v.grade;
  $('verdict-title').textContent = v.grade === 'original' ? ownTitle(state.life) : v.grade === 'knockoff' ? `Not quite ${c.title}` : c.title;
  $('verdict-text').textContent = text;
  $('verdict-rows').replaceChildren(...C.PLAQUES.map((p) => { const t = T(state.life[p]), hit = known && v.hits.includes(p), li = el('li', hit ? 'hit' : ''), d = el('div', '', t.name); d.prepend(el('small', '', hit ? `${LABEL[p]}, as published` : LABEL[p])); if (known && !hit) d.append(el('small', '', `The original: ${T(c.need[p][0]).name}`)); li.append(pic(t), d); return li; }));
  beep(known ? [523, 659, 784, 1047, 784, 1047, 1319] : [392, 370, 349, 330], known ? 0.12 : 0.2); save(); refresh(); $('verdict').showModal(); $('verdict').scrollTop = 0;
}
function rebirth() {
  if ($('verdict').open) $('verdict').close(); Object.assign(state, fresh(), { done: false }); busy = false; scene = -1;
  Stage.mode = 'shrine'; $('machines').hidden = $('say').hidden = $('rack').hidden = false; $('tale').hidden = true; say('hello'); refresh();
}
$('again').onclick = rebirth; $('verdict').addEventListener('cancel', (e) => { e.preventDefault(); rebirth(); });

// ---- The shelf ----
const POSE = { konosuba: ['encounter'], rezero: ['fate'], mushoku: ['crossing'], arifureta: ['gift', 1], shield: ['gift'], tanya: ['crossing'], sao: ['gift'], ngnl: ['fate'], bookworm: ['soul', 1], farming: ['gift'], campfire: ['bond'], gate: ['crossing'], inuyasha: ['crossing'], spirited: ['place'], zero: ['crossing'], loghorizon: ['place'], grimgar: ['encounter'], assassin: ['soul'], hellmode: ['encounter'], tbate: ['bond'], alice: ['crossing'], oz: ['crossing'], bakarina: ['form'] };
function openShelf() {
  $('statues').replaceChildren(...game.canon.map((c) => { const n = state.shelf[c.key] || 0, [p, i = 0] = POSE[c.key] || ['form'], li = el('li', n >= C.RECREATED ? 'won' : n >= C.KNOCKOFF ? 'met' : ''); li.append(pic(T(c.need[p][i])), el('i', '', `${n} of 8`), n >= C.KNOCKOFF ? c.title : 'Unknown story'); return li; }));
  $('shelf').showModal(); $('shelf').scrollTop = 0;
}
$('shelf-open').onclick = $('verdict-shelf').onclick = openShelf; $('help-open').onclick = () => $('help').showModal();
$('sound').onclick = () => { state.sound = !state.sound; refresh(); beep([660]); };
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });
$('help').addEventListener('close', () => { state.met = true; save(); });

// ---- Go ----
Stage.init($('screen')); Stage.still = still;
const fit = () => {
  const r = $('stage').getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; Stage.resize(r.width, r.height);
  C.MACHINES.forEach((m, i) => { const b = $('pull-' + m.id), w = Math.max(98, MW * Stage.k + 14); b.style.width = w + 'px'; b.style.left = Stage.machineX(i) * Stage.k - w / 2 + 'px'; b.style.height = Math.min(r.height - 8, (MH + 3) * Stage.k + 44) + 'px'; });
  Stage.draw(performance.now());
};
const watchStage = new ResizeObserver(fit); watchStage.observe($('stage'));
const loop = (now) => { Stage.draw(now); requestAnimationFrame(loop); };
say('hello'); if (state.done) Object.assign(state, fresh(), { done: false }); refresh(); fit(); requestAnimationFrame(loop);
if (state.pending) reveal(T(state.pending)); else if (!state.met) $('help').showModal();
}
