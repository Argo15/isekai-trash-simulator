import { STORIES } from './stories.js';
import { FORMS } from './events.js';
import { Life, prepare, SLOTS, FATES, STATS } from './engine.js';
import { arrivalScene, compose, foeSprite, SPRITES } from './art.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTS = ['blue', 'green', 'amber', 'rose'];
const KEY = 'status-window-1';

// What is kept between visits: settings, the best match for each record, and recent lives.
const save = { count: 0, best: {}, seen: [], lives: [], fate: 'drift', tint: 'blue', speed: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* a private window still plays fine */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };

let world, works, life, seen = new Set(save.seen);
let clock = 0, wait = 0, paused = false, rolling = null, endAt = null;
const view = { scene: 'earth', form: 'office', party: null, foe: null, fx: null, fxAge: 0, arrival: null, arrivalAge: 0, still: calm };

const num = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n.toLocaleString('en-GB'));
const oneIn = (log) => { // "1 in 4 billion", for chances far too small to print in full
  if (log < 6) return `1 in ${Math.max(1, Math.round(10 ** log)).toLocaleString('en-GB')}`;
  const names = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
  const k = Math.min(names.length - 1, Math.floor(log / 3) - 2);
  return `1 in ${Math.round(10 ** (log - (k + 2) * 3)).toLocaleString('en-GB')} ${names[k]}`;
};

// Hides a title and gives back letters as a life gets closer. The same letters return each time.
function masked(story, m) {
  const title = works[story.key];
  if (save.best[story.key] === 10 || m >= 10) return title;
  let s = title.length * 7919;
  return [...title].map((c) => { if (!/[\p{L}\p{N}]/u.test(c)) return c; s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648 < m / 11 ? c : '*'; }).join('');
}
const pips = (m) => `[${'#'.repeat(m)}${'.'.repeat(10 - m)}] ${m}/10`;

function born() {
  save.count++;
  life = new Life(world, { seed: (Math.random() * 2 ** 32) >>> 0, fate: save.fate });
  Object.assign(view, { scene: 'earth', form: 'office', party: null, foe: null, fx: null, arrival: null });
  rolling = null; endAt = null; wait = 1.2; $('reel').hidden = true; $('log').replaceChildren();
  addLog({ kind: 'chapter', text: `Life ${save.count}. ${life.name}, of Earth.` });
  addLog({ kind: 'system', text: 'Everything is normal. This will not last.' });
  draw();
}

function addLog({ text, kind }) {
  const log = $('log'), stick = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
  log.append(el('li', kind, text));
  if (stick) log.scrollTop = log.scrollHeight;
}
const fx = (name) => { view.fx = name; view.fxAge = 0; };

function draw() {
  $('who').replaceChildren(...[
    ['Name', life.name], ['Race', FORMS[life.form].race], ['Level', life.has('Level one forever') ? '1 (still)' : life.level],
    ['Armour', `${'<>'.repeat(Math.max(0, life.armour)) || 'broken'} plot armour`],
  ].flatMap(([k, v]) => [el('dt', '', k), el('dd', '', v)]));
  $('bars').replaceChildren(...[['HP', life.hp / life.maxHp, `${num(life.hp)}/${num(life.maxHp)}`], ['EXP', life.exp, `${Math.round(life.exp * 100)}%`]].map(([k, v, t]) => {
    const d = el('div', 'bar'), i = el('i'); i.style.setProperty('--v', `${v * 100}%`); d.append(el('span', '', k), i, el('span', '', t)); return d;
  }));
  $('stats').replaceChildren(...[...STATS.map((s) => [s, life.stats[s]]), ['Gold', life.gold]].map(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', num(v))); return d; }));
  const near = life.resonance().slice(0, 3).filter((x) => x.m > 1 || life.pulls.length < 4);
  const top = near[0];
  $('slots').replaceChildren(...SLOTS.map((s, i) => {
    const p = life.pulls[i], hit = p && top && top.m > 1 && top.story.keys[i].includes(p);
    const li = el('li', p ? '' : i === life.pulls.length ? 'now' : 'empty');
    li.append(el('span', '', hit ? '*' : ' '), el('span', '', s.label), el('b', '', p ? p.name : i === life.pulls.length ? '???' : '......'));
    if (hit) li.title = 'Matches the closest record';
    return li;
  }));
  $('stirring').replaceChildren(...(near.length ? near.map(({ story, m }) => { const li = el('li'); li.append(el('div', 'masked', masked(story, m)), el('div', 'pips', pips(m))); return li; }) : [el('li', '', life.pulls.length ? 'Nothing yet. This life may be a new one.' : 'Waiting for the first chapter.')]));
  $('found').textContent = `${Object.values(save.best).filter((m) => m === 10).length}/${STORIES.length}`;
}

const stars = (t) => ['', 'one of a kind', 'rare', 'uncommon', 'common', 'everywhere'][t.common];

function showRoll(roll) {
  const pool = world.pools[roll.index];
  rolling = { roll, pool, age: 0, tick: 0, landed: false, spin: save.speed > 4 ? 0.35 : save.speed > 1 ? 0.7 : 1.7, hold: save.speed > 4 ? 0.35 : save.speed > 1 ? 1.4 : 5 };
  view.foe = null;
  $('reel').hidden = false; $('reel').classList.remove('landed');
  $('reel-slot').textContent = `Level ${roll.index + 1}: ${roll.slot.label}`; $('reel-odds').textContent = `${pool.length} tropes`; $('reel-text').textContent = '';
}
function land() {
  const { trope, p } = rolling.roll;
  rolling.landed = true; rolling.age = 0;
  $('reel').classList.add('landed');
  $('reel-name').textContent = trope.name; $('reel-up').textContent = ''; $('reel-down').textContent = '';
  $('reel-text').textContent = trope.text; $('reel-odds').textContent = `${stars(trope)}, ${oneIn(Math.log10(1 / p))}`;
  $('refuse').textContent = `Refuse (${life.prayers} left)`; $('refuse').disabled = life.prayers < 1;
}
function take() {
  if (!rolling?.landed) return;
  const { trope, slot } = rolling.roll;
  rolling = null; $('reel').hidden = true;
  life.accept();
  addLog({ kind: 'chapter', text: `Level ${life.level}. ${slot.label}: ${trope.name}` });
  if (slot.id === 'arrival') { view.arrival = arrivalScene(trope); view.arrivalAge = 0; }
  else { view.arrival = null; fx('level'); }
  if (slot.id === 'party') view.party = companion(trope);
  view.form = life.form; view.scene = life.scene;
  wait = slot.id === 'arrival' && save.speed === 1 ? 3.2 : 1; draw();
}
function refuse() {
  if (!rolling?.landed) return;
  const next = life.refuse(); if (!next) return;
  addLog({ kind: 'system', text: `You refuse [${rolling.roll.trope.name}]. Somebody upstairs sighs and rolls again.` });
  showRoll(next);
}
const companion = (t) => {
  const n = t.name;
  if (/spirit|ghost|immortal/i.test(n)) return 'ghost';
  if (/slime|puddle/i.test(n)) return 'slime'; if (/dragon/i.test(n)) return 'dragon'; if (/spider/i.test(n)) return 'spider'; if (/skeleton|undead/i.test(n)) return 'skeleton'; if (/goblin/i.test(n)) return 'goblin';
  if (/bear/i.test(n)) return 'bear'; if (/weapon/i.test(n)) return 'sword'; if (/elf/i.test(n)) return 'elf'; if (/demon|vampire|yandere/i.test(n)) return 'demon';
  if (t.sub === 'companions-animal-companions') return 'wolf'; if (/daughter|kid|twin|sister|child|frogs/i.test(n)) return 'child'; if (/knight|crusader|swordsman|golem/i.test(n)) return 'knight';
  if (/princess|maid|girl|queen|mother|priestess|duchess|goddess|kuudere/i.test(n)) return 'lady'; if (t.sub.startsWith('villainess') || /prince|king|butler|strategist|duke|emperor/i.test(n)) return 'lord';
  return 'human';
};

function next() {
  const s = life.step();
  if (s.type === 'roll') return showRoll(s);
  if (s.type === 'end') return finish(s);
  addLog(s);
  if (view.arrival && life.pulls.length > 1) view.arrival = null;
  if (s.fx === 'foe') { view.foe = foeSprite(s.foe); fx('foe'); }
  else if (s.fx) fx(s.fx);
  else if (view.foe) view.foe = null;
  // Reading time grows with the line, so long ones do not rush past.
  wait = s.kind === 'omen' ? 4 : s.kind === 'system' ? 0.7 : 1.1 + s.text.length * 0.018;
  draw();
}

const BANNER = {
  canon: ['  ___   _   _  _  ___  _  _ ', ' / __| /_\\ | \\| |/ _ \\| \\| |', '| (__ / _ \\| .` | (_) | .` |', ' \\___/_/ \\_\\_|\\_|\\___/|_|\\_|'],
};
function finish(e) {
  if (endAt !== null) return;
  for (const p of [...life.pulls, ...life.drops]) seen.add(p.name); for (const n of life.seen) seen.add(n);
  save.seen = [...seen];
  for (const { story, m } of life.resonance()) save.best[story.key] = Math.max(save.best[story.key] || 0, m);
  const canon = e.verdict === 'canon', real = e.story && works[e.story.key];
  const title = canon ? real : e.title;
  save.lives.unshift({ n: save.count, name: life.name, title, verdict: e.cancelled ? 'cancelled' : e.verdict, match: e.match }); save.lives.length = Math.min(30, save.lives.length); keep();
  if (canon) fx('canon');
  $('end').classList.toggle('canon', canon);
  $('end-art').textContent = (canon ? BANNER.canon : SPRITES[life.form]).join('\n');
  $('end-verdict').textContent = canon ? 'Ten out of ten. This life has already been written. It was:' : e.cancelled ? `Cancelled at volume ${life.level}. The novel would have been called:` : 'The novel of this life would be called:';
  $('end-title').textContent = title;
  const close = e.story ? masked(e.story, e.match) : '';
  $('end-text').textContent = canon ? e.story.epilogue
    : e.verdict === 'route' ? `So close. ${e.match} of 10 chapters match a real story: ${close}`
    : e.verdict === 'echo' ? `A legally distinct knock-off. ${e.match} of 10 chapters match a real story: ${close}`
    : 'No record matches. As far as anybody knows, this one is original.';
  $('end-facts').replaceChildren(...[['Chance of these ten', oneIn(e.odds)], ['Monsters beaten', num(life.wins)], ['Gold', num(life.gold)], ['Tropes seen, all lives', `${seen.size}/${world.tropes.length}`]].map(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); return d; }));
  draw(); endAt = canon ? 30 : save.speed > 4 ? 5 : 14; stayed = false; $('stay').hidden = false;
  if (!$('records').open) $('end').showModal();
}
let stayed = false;
function again() { $('end').close(); born(); }

function openRecords() {
  $('record-list').replaceChildren(...STORIES.map((s) => { const m = save.best[s.key] || 0; const li = el('li', m === 10 ? 'open' : ''); li.append(el('div', 'masked', masked(s, m)), el('div', 'pips', m === 10 ? 'Recreated' : `best ${pips(m)}`)); return li; }));
  $('lives').replaceChildren(...(save.lives.length ? save.lives.map((l) => { const li = el('li', '', `${l.title} `); li.append(el('small', '', `Life ${l.n}, ${l.name}. ${l.verdict === 'canon' ? 'A real story' : l.verdict === 'cancelled' ? 'Cancelled' : l.match >= 4 ? `${l.match}/10 of a real story` : 'Original'}.`)); return li; }) : [el('li', '', 'None yet. The first one is still going.')]));
  $('records').showModal();
}

// Picture
const art = $('art'), glow = $('glow'), pen = art.getContext('2d'), soft = glow.getContext('2d');
let cols = 84, rows = 25, cw = 10, ratio = 1, shades = [];
function size() {
  const w = art.parentElement.clientWidth, phone = innerWidth <= 660;
  ratio = Math.min(2, devicePixelRatio || 1); cols = phone ? 54 : Math.max(62, Math.min(92, Math.round(w / 9.5))); cw = w / cols; rows = phone ? Math.ceil(330 / cw / 1.9) : 24;
  const h = cw * 1.9 * rows;
  art.width = w * ratio; art.height = h * ratio; art.style.height = `${h}px`; glow.width = w / 3; glow.height = h / 3;
  const css = getComputedStyle(document.documentElement); shades = ['--p1', '--p1', '--p2', '--p3', '--p4'].map((v) => css.getPropertyValue(v));
}
function paint(t) {
  const g = compose(cols, rows, t, view), c = cw * ratio, h = c * 1.9;
  pen.clearRect(0, 0, art.width, art.height); pen.font = `${c * 2.45}px VT323, ui-monospace, monospace`; pen.textBaseline = 'middle'; pen.textAlign = 'center';
  for (let l = 1; l <= 4; l++) { pen.fillStyle = shades[l]; for (let i = 0; i < g.ch.length; i++) if (g.lv[i] === l && g.ch[i] !== ' ') pen.fillText(g.ch[i], (i % cols + 0.5) * c, (Math.floor(i / cols) + 0.5) * h); }
  soft.clearRect(0, 0, glow.width, glow.height); soft.drawImage(art, 0, 0, glow.width, glow.height);
}

let last = 0, lastPaint = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const stop = paused || $('records').open;
  if (!stop) {
    clock += dt; view.fxAge += dt; view.arrivalAge += dt;
    if (rolling) {
      rolling.age += dt; rolling.tick -= dt;
      if (!rolling.landed) {
        if (rolling.tick <= 0) {
          const any = () => rolling.pool[Math.floor(Math.random() * rolling.pool.length)].name;
          $('reel-up').textContent = $('reel-name').textContent; $('reel-name').textContent = $('reel-down').textContent || any(); $('reel-down').textContent = any();
          rolling.tick = calm ? 9 : 0.05 + 0.2 * (rolling.age / rolling.spin) ** 3;
        }
        if (rolling.age >= rolling.spin) land();
      } else { $('accept').style.setProperty('--left', Math.max(0, 1 - rolling.age / rolling.hold)); if (rolling.age >= rolling.hold) take(); }
    } else if (endAt !== null) {
      if (!$('end').open) $('end').showModal();
      if (!stayed) { endAt -= dt; $('again').textContent = `Reincarnate (${Math.max(0, Math.ceil(endAt))})`; if (endAt <= 0) again(); }
    } else { wait -= dt * save.speed; if (wait <= 0) next(); }
  }
  if (now - lastPaint > (calm ? 500 : 80)) { lastPaint = now; paint(calm ? 0 : clock); }
}

function controls() {
  document.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.speed === save.speed));
  document.querySelectorAll('[data-fate]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.fate === save.fate));
  $('pause').setAttribute('aria-pressed', paused); $('pause').textContent = paused ? 'Resume' : 'Pause';
  document.documentElement.dataset.tint = save.tint; size(); paint(clock); keep();
}
const HINT = { free: 'Pure chance. Real stories can still happen, about never.', drift: 'Now and then the world leans towards a story it knows.', destiny: 'The world pulls hard towards stories that already exist.' };
for (const [k, f] of Object.entries(FATES)) { const b = el('button', '', f.label); b.dataset.fate = k; b.title = HINT[k]; $('fates').append(b); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.speed) { save.speed = +b.dataset.speed; paused = false; controls(); }
  if (b.dataset.fate) { save.fate = b.dataset.fate; if (life) life.fate = save.fate; addLog({ kind: 'system', text: HINT[save.fate] }); controls(); }
});
$('pause').onclick = () => { paused = !paused; controls(); };
$('tint').onclick = () => { save.tint = TINTS[(TINTS.indexOf(save.tint) + 1) % TINTS.length]; controls(); };
$('accept').onclick = take; $('refuse').onclick = refuse; $('again').onclick = again;
$('stay').onclick = () => { stayed = true; $('again').textContent = 'Reincarnate'; $('stay').hidden = true; };
$('end').addEventListener('cancel', (e) => { e.preventDefault(); again(); });
$('open-records').onclick = openRecords; $('close-records').onclick = () => $('records').close();
document.addEventListener('keydown', (e) => {
  if (e.target.closest('dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); $('pause').click(); }
  if (e.key === 'r') refuse(); if (e.key === 'a') take();
});
new ResizeObserver(() => { size(); paint(clock); }).observe(art.parentElement);

const [tropes, titles] = await Promise.all(['tropes', 'works'].map((f) => fetch(`data/${f}.json`).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); })));
works = titles; world = prepare(tropes, STORIES);
document.fonts?.load('20px VT323').catch(() => {});
controls(); born(); requestAnimationFrame(frame);
