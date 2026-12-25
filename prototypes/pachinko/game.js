// Ties the rules, the board, the picture and the page together.
{
  const $ = (id) => document.getElementById(id);
  const KEY = 'soul-pachinko-1', DATA = window.PACHINKO, STAGES = Rules.STAGES;
  const TRUCK_LOAD = 40, SWAP_COST = 3, BONUS_PAY = 4, MAX_BALLS = 8;
  const game = Rules.create(DATA);
  const T = (id) => game.byId.get(id);
  const title = (key) => DATA.stories.find((s) => s.key === key).title;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const fresh = () => ({ souls: 40, life: 1, pulls: [], cups: [], power: 0.35, mute: false, honest: false, seen: [], best: {}, album: {}, trucks: 0 });
  let st = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old) st = { ...st, ...old };
    // Drop anything a changed catalogue no longer knows.
    if (!st.pulls.every((id, i) => T(id)?.stage === i) || st.pulls.length > 4) st.pulls = [];
    if (st.cups.length !== 5 || !st.cups.every((id) => T(id)?.stage === st.pulls.length)) st.cups = [];
  } catch { st = fresh(); }
  const seen = new Set(st.seen);
  function save() {
    st.seen = [...seen];
    try { localStorage.setItem(KEY, JSON.stringify({ ...st, souls: st.souls + board.balls.length })); } catch { /* play on without saving */ }
  }

  // ---- sound ----
  let audio, lastTick = 0;
  function tone(freq, at = 0, len = 0.12, type = 'square', vol = 0.05) {
    if (st.mute) return;
    try {
      audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + at;
      o.type = type; o.frequency.value = freq; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
    } catch { /* no audio here */ }
  }
  const tune = (notes, gap = 0.09) => notes.forEach((n, i) => tone(n, i * gap, 0.2));
  function tick(speed) { const now = performance.now(); if (now - lastTick > 35) { lastTick = now; tone(1700 + Math.random() * 900, 0, 0.04, 'triangle', Math.min(0.05, speed / 9000)); } }

  // ---- the machine ----
  const view = { t: 0, dt: 0, life: [], power: st.power, reach: false, truck: 0, flash: 0, flashText: '' };
  let lockout = 0, finishing = 0, ended = null;
  const board = Board.create({ onCup, onBonus, onLost: check, onPin: tick });
  const paint = Paint.create($('board'), board);

  function say(name, text) { const b = document.createElement('b'); b.textContent = name; $('ticker').replaceChildren(b, ' ' + text); }
  function flash(text) { view.flash = 1.1; view.flashText = text; }

  function deal() {
    st.cups = game.deal(st.pulls, st.honest);
    showCups();
  }
  function showCups() {
    const reach = game.reach(st.pulls), stage = st.pulls.length;
    const hot = st.cups.map((id) => !!reach && reach.some((s) => s.slots[stage].includes(id)));
    view.reach = !!reach;
    $('cups').replaceChildren(...st.cups.map((id, i) => {
      const li = document.createElement('li'), t = T(id);
      li.textContent = t.name; li.title = t.text; li.style.setProperty('--c', Paint.CUP[i]);
      li.classList.toggle('long', t.name.length > 26); li.classList.toggle('hot', hot[i]);
      return li;
    }));
    board.cups.forEach((c, i) => { c.open = hot[i]; });
  }
  function showLife() {
    view.life = st.pulls.map(T);
    $('lifeNo').textContent = `Life ${st.life}`;
    $('slots').replaceChildren(...STAGES.map((s, i) => {
      const li = document.createElement('li'), k = document.createElement('span'), b = document.createElement('b');
      const t = view.life[i];
      li.className = t ? '' : i === st.pulls.length ? 'wait now' : 'wait';
      k.textContent = s.name; b.textContent = t ? t.name : i === st.pulls.length ? 'Falling through the pins…' : 'Not yet';
      li.append(k, b); return li;
    }));
    const n = st.pulls.length, c = game.closest(st.pulls), many = c.stories.length;
    $('scent').textContent = n === 0 ? `Any of ${DATA.stories.length} real isekai could still happen.`
      : c.score === n ? `This life still fits ${many} real ${many === 1 ? 'story' : 'stories'}.`
      : c.score === 0 ? 'Nothing like this has ever been published.'
      : `No real story fits all of this. The closest shares ${c.score} of ${n}.`;
    showSouls();
  }
  function showSouls() { $('souls').textContent = st.souls; $('shuffle').disabled = st.souls <= SWAP_COST || !!ended; }
  function showAlbum() { $('albumCount').textContent = `${Object.keys(st.album).length} of ${DATA.stories.length}`; }

  function onCup(i) {
    if (lockout > 0 || ended) { st.souls++; showSouls(); return; } // landed while the pockets were turning
    const t = T(st.cups[i]), pay = game.cupPay(t);
    st.pulls.push(t.id); st.souls += pay; seen.add(t.id);
    board.cups[i].pop = 1; lockout = 0.7;
    say(t.name + '.', t.text);
    tune([660, 880, 1320]);
    if (st.pulls.length === 5) finish();
    else {
      deal();
      if (view.reach) { flash('リーチ!'); tune([523, 659, 784, 1047, 784, 1047], 0.11); } else flash(STAGES[st.pulls.length].ask);
    }
    showLife(); save(); check();
  }
  function onBonus() {
    const t = game.pick(game.pools[5]);
    seen.add(t.id); st.souls += BONUS_PAY;
    say(`Bonus: ${t.name}.`, `${BONUS_PAY} souls back. ${t.text}`); flash('Bonus!'); tune([988, 1319, 1568, 1976], 0.06);
    showSouls(); save();
  }

  function finish() {
    const pulls = [...st.pulls], { score, stories } = game.closest(pulls);
    const story = game.pick(stories), pay = Rules.LIFE_PAY[score];
    ended = { pulls, score, story, tied: stories.length, pay, first: score === 5 && !st.album[story.key] };
    st.souls += pay;
    for (const s of stories) st.best[s.key] = Math.max(st.best[s.key] || 0, score);
    if (score === 5) st.album[story.key] = (st.album[story.key] || 0) + 1;
    view.reach = false; board.cups.forEach((c) => { c.open = false; });
    // The saved game already holds the next life, so closing the page here loses nothing.
    st.pulls = []; st.life++; st.cups = game.deal([], st.honest); save();
    st.pulls = pulls; st.life--; finishing = 1.3;
  }

  const lower = (s) => s.replace(/^["“]|["”]$/g, '');
  function bookTitle(names) {
    const [a, b, c, d, e] = names.map(lower);
    return game.pick([
      () => `It Began With “${a}”, and Now I Am “${b}”?!`,
      () => `${b}, ${c}, and the Trouble With “${d}”`,
      () => `I Asked for a Normal Life and Got “${c}” and “${e}”`,
      () => `“${a}” Was Only Volume One: ${b} Meets ${d}`,
      () => `My New Life Has “${d}” and “${e}”, So I Would Like to Go Home`,
    ])();
  }
  function showResult() {
    const { pulls, score, story, tied, pay, first } = ended, win = score === 5;
    const box = $('result'); box.classList.toggle('jackpot', win);
    $('resKicker').textContent = win ? (first ? 'Jackpot! You recreated a real isekai' : 'Jackpot again! You recreated') : 'Straight to the bargain bin';
    $('resTitle').textContent = win ? story.title : bookTitle(pulls.map((id) => T(id).name));
    $('resLine').textContent = win ? story.line
      : score === 0 ? 'No real isekai shares a single one of these. You are a pioneer.'
      : `Closest real story: ${story.title}, ${score} of 5${tied > 1 && score < 3 ? `, tied with ${tied - 1} more` : ''}.`;
    $('resTropes').replaceChildren(...pulls.map((id, i) => {
      const li = document.createElement('li'); li.textContent = T(id).name;
      const fit = story.slots[i].includes(id); li.className = fit ? 'fit' : ''; li.ariaLabel = `${T(id).name}${fit ? ', fits' : ''}`; return li;
    }));
    $('resPay').textContent = pay ? `${pay} ${pay === 1 ? 'soul' : 'souls'} paid out.` : 'No souls paid out.';
    $('confetti').innerHTML = win ? Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${Paint.CUP[i % 5]};animation-delay:-${(i * 0.41) % 2.6}s"></i>`).join('') : '';
    tune(win ? [523, 659, 784, 1047, 784, 1047, 1319, 1568, 2093] : score >= 3 ? [523, 659, 784] : [392, 330, 262], win ? 0.13 : 0.12);
    showAlbum(); openedAt = performance.now(); box.showModal();
  }
  let openedAt = 0;
  function nextLife() {
    if (!ended) return;
    ended = null; st.pulls = []; st.life++; lockout = 0.3;
    deal(); showLife(); flash(STAGES[0].ask); save(); check();
  }

  // Out of souls: the truck brings more.
  function check() {
    if (st.souls > 0 || board.balls.length || ended) return;
    st.trucks++; st.souls = TRUCK_LOAD; view.truck = 1;
    say('Truck-kun delivers.', `${TRUCK_LOAD} fresh souls. That is delivery ${st.trucks}.`);
    tone(196, 0, 0.5, 'sawtooth', 0.07); tone(247, 0, 0.5, 'sawtooth', 0.07);
    showSouls(); save();
  }

  // ---- controls ----
  const holds = new Set();
  let wait = 0, nudgeWait = 0;
  const paused = () => !!document.querySelector('dialog[open]');
  function launch() {
    if (wait > 0 || st.souls < 1 || ended || board.balls.length >= MAX_BALLS) return;
    st.souls--; wait = 0.42; board.launch(st.power); tone(220, 0, 0.07, 'triangle', 0.08); showSouls();
  }
  function setPower(p) { st.power = view.power = Math.min(1, Math.max(0, p)); $('power').value = Math.round(st.power * 100); }
  function nudge(dir) { if (nudgeWait > 0 || paused()) return; nudgeWait = 0.8; board.nudge(dir); tone(110, 0, 0.1, 'square', 0.05); }
  function swap() {
    if (st.souls <= SWAP_COST || ended || lockout > 0) return;
    st.souls -= SWAP_COST; lockout = 0.3; deal(); showSouls(); tune([500, 700], 0.06); save();
  }
  function aim(e) {
    const r = $('board').getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * Board.W;
    let best = 0, gap = 1e9; // the power whose release point is right above the finger
    for (let p = 0; p <= 1; p += 0.01) { const d = Math.abs(Board.CX + Math.cos(board.angleFor(p)) * Board.R - x); if (d < gap) { gap = d; best = p; } }
    setPower(best);
  }
  const hold = (el, name, before) => {
    el.addEventListener('pointerdown', (e) => { if (e.button) return; el.setPointerCapture(e.pointerId); before?.(e); holds.add(name); launch(); });
    if (before) el.addEventListener('pointermove', (e) => { if (holds.has(name)) before(e); });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(x, () => holds.delete(name));
  };
  hold($('fire'), 'button'); hold($('board'), 'board', aim);
  $('fire').addEventListener('click', (e) => { if (e.detail === 0) launch(); });
  $('fire').addEventListener('contextmenu', (e) => e.preventDefault());
  $('power').addEventListener('input', (e) => setPower(e.target.value / 100));
  $('left').addEventListener('click', () => nudge(-1)); $('right').addEventListener('click', () => nudge(1));
  $('shuffle').addEventListener('click', swap);
  addEventListener('keydown', (e) => {
    if (paused() || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = e.target.closest?.('button, a'), slider = e.target.id === 'power';
    if (e.key === ' ' && (!onButton || onButton.id === 'fire')) { e.preventDefault(); holds.add('key'); if (!e.repeat) launch(); }
    else if (slider) return;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); nudge(e.key === 'ArrowLeft' ? -1 : 1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setPower(st.power + (e.key === 'ArrowUp' ? 0.04 : -0.04)); }
    else if (e.key.toLowerCase() === 's' && !e.repeat) swap();
  });
  addEventListener('keyup', (e) => { if (e.key === ' ') holds.delete('key'); });
  addEventListener('blur', () => holds.clear());

  // A player holding fire should not skip the ticket by accident.
  $('next').addEventListener('click', () => { if (performance.now() - openedAt > 600) $('result').close(); });
  $('result').addEventListener('cancel', (e) => { if (performance.now() - openedAt < 600) e.preventDefault(); });
  $('result').addEventListener('close', nextLife);
  for (const b of document.querySelectorAll('.close')) b.addEventListener('click', () => b.closest('dialog').close());
  $('openHelp').addEventListener('click', () => $('help').showModal());
  $('openAlbum').addEventListener('click', () => {
    $('albumNote').textContent = `${seen.size.toLocaleString('en')} of ${DATA.tropes.length.toLocaleString('en')} tropes pulled so far. Unfinished stories show your best match.`;
    const list = [...DATA.stories].sort((a, b) => (st.album[b.key] || 0) - (st.album[a.key] || 0) || (st.best[b.key] || 0) - (st.best[a.key] || 0));
    $('albumList').replaceChildren(...list.map((s) => {
      const li = document.createElement('li'), b = document.createElement('b'), x = document.createElement('small');
      const n = st.album[s.key], best = st.best[s.key] || 0;
      li.className = n ? 'got' : ''; b.textContent = n || best >= 3 ? title(s.key) : 'Unknown story';
      x.textContent = n ? `${s.line} Recreated ${n === 1 ? 'once' : n + ' times'}.` : best ? `Best match ${best} of 5` : 'No match yet';
      li.append(b, x); return li;
    }));
    $('album').showModal();
  });
  function showSound() { $('sound').textContent = st.mute ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', !st.mute); }
  $('sound').addEventListener('click', () => { st.mute = !st.mute; showSound(); save(); tone(880); });
  $('honest').addEventListener('change', (e) => { st.honest = e.target.checked; deal(); save(); });
  let sure = false;
  $('reset').addEventListener('click', () => {
    if (!sure) { sure = true; $('reset').textContent = 'Press again to clear souls, stories and tropes'; return; }
    const mute = st.mute; st = { ...fresh(), mute }; seen.clear(); board.balls.length = 0; $('honest').checked = false;
    setPower(st.power); deal(); showLife(); showAlbum(); save(); $('help').close();
  });
  $('help').addEventListener('close', () => { sure = false; $('reset').textContent = 'Start over and clear everything'; });
  addEventListener('visibilitychange', () => { holds.clear(); if (document.hidden && !ended) save(); });

  // ---- loop ----
  let last = performance.now(), owed = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused()) {
      owed += dt;
      while (owed > 1 / 120) { board.step(1 / 120); owed -= 1 / 120; }
      wait -= dt; nudgeWait -= dt; lockout -= dt;
      if (view.flash > 0) view.flash -= dt;
      if (view.truck > 0) view.truck -= dt / 1.8;
      if (holds.size) launch();
      if (finishing > 0 && (finishing -= dt) <= 0) {
        st.souls += board.balls.length; board.balls.length = 0; showSouls(); // souls still in the air come back
        showResult();
      }
    }
    view.t += dt; view.dt = dt; view.power = st.power;
    paint.frame(view);
    requestAnimationFrame(loop);
  }

  $('odds').textContent = `about 1 in ${Number((1 / game.honestOdds).toPrecision(2)).toLocaleString('en')} lives`;
  $('honest').checked = st.honest;
  setPower(st.power); showSound(); showAlbum();
  if (st.cups.length) showCups(); else deal();
  showLife();
  say(STAGES[st.pulls.length].ask, 'Hold Fire and find out.');
  new ResizeObserver(() => paint.resize()).observe($('board')); paint.resize();
  requestAnimationFrame(loop);
  globalThis.SoulPachinko = { get state() { return st; }, board, game, deal, showCups, showLife, setPower }; // for tests and the console
}
