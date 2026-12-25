{
  const F = globalThis.TruckFate, A = globalThis.TruckArt, S = globalThis.TruckAudio;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // World units: the road runs from -ROAD to ROAD, one lane is a third of that.
  const SEG = 200, SEGS = 165, ROAD = 2000, LANE = 2 / 3, CAM = 1700, FAR = SEG * SEGS;
  const CRUISE = 9000, FAST = 12500, SLOW = 5600, SPACING = 47000, SHIFT = 118; // SHIFT: seconds until dawn
  const HIT = 0.4, CLOSE = 0.63;

  // ---- Saved between visits ----
  const KEY = 'truck-kun.v1';
  const saved = { runs: 0, best: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { saved.runs = s.runs | 0; Object.assign(saved.best, s.best); } } catch { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private window */ } };

  // ---- Screen ----
  const cv = $('road'), g = cv.getContext('2d');
  let W, H, U, HZ, CX, quality = 1; // CX: where the middle of the road sits
  const glow = document.createElement('canvas'), gg = glow.getContext('2d');
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 1.75) * quality, cw = innerWidth, ch = innerHeight;
    cv.width = W = Math.max(2, Math.round(cw * d)); cv.height = H = Math.max(2, Math.round(ch * d));
    U = Math.min(H * 1.12, W * 1.35); frameUp();
    glow.width = Math.ceil(W / 8); glow.height = Math.ceil(H / 8);
  }
  // The title screen moves the truck out from behind the text.
  function frameUp() { const t = mode === 'title', wide = W > H; HZ = H * (wide ? 0.42 : t ? 0.27 : 0.47); CX = t && innerWidth > 900 ? W * 0.72 : W / 2; }
  addEventListener('resize', resize);
  const themes = A.PALETTES.map((p) => ({ p }));
  const theme = (i) => { const t = themes[i]; if (!t.sky) { t.sky = A.sky(t.p); t.line = A.skyline(t.p, i); t.props = A.props(t.p); } return t; };
  const cars = A.cars();

  // ---- State ----
  let mode = 'title', st, t = 0;
  resize();
  function fresh() {
    return { pos: 0, x: 0, vx: 0, speed: CRUISE, load: Array(6).fill(null), slot: 0, wave: 0, gate: null, nextZ: 0, cars: [], sparks: [], bits: [], pops: [],
      meter: 0, left: SHIFT, look: 0, fade: 1, prev: 0, shake: 0, face: 'drive', faceT: 0, honk: 0, spin: 0, combo: 0, tips: 0, fare: null, flash: 0, crashes: 0, offset: 0 };
  }
  st = fresh();
  const input = { left: false, right: false, up: false, down: false, touch: null };
  const front = () => st.pos + CAM;
  const setFace = (f, s = 1) => { st.face = f; st.faceT = s; };
  const laneOf = (x) => clamp(Math.round(x / LANE) + 1, 0, 2);

  // ---- The road's shape ----
  const curve = (z) => Math.sin(z / 61000) * 2.6 * Math.sin(z / 23000 + 1) + Math.sin(z / 97000) * 1.5;
  const hill = (z) => Math.sin(z / 19000) * 900 + Math.sin(z / 47000 + 2) * 1900;

  // ---- Rules in motion ----
  function banner(text, small) { const b = $('banner'); b.textContent = ''; b.append(small ? el('small', '', small) : '', text); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  let noteT = 0;
  function note(strong, text, secs = 3) { const n = $('note'); n.textContent = ''; if (strong) n.append(el('b', '', strong), ' '); n.append(text); n.style.opacity = text ? 1 : 0; noteT = secs; }

  function newGate() {
    const pull = st.meter >= 1, gate = F.rollGate(st.load, st.slot, st.wave, pull);
    if (gate.pulled) { st.meter = 0; note('Déjà vu.', 'One of these signs belongs to a story that already happened.'); }
    gate.z = st.nextZ; st.gate = gate; st.gateFrom = front();
    showGate();
    // Traffic and sparks on the way there.
    const a = front() + 12000, n = 3 + (st.slot > 2) + (st.slot > 4);
    for (let i = 0; i < n; i++) {
      const tractor = Math.random() < 0.06;
      st.cars.push({ z: a + i * 9500 + Math.random() * 3500, x: (Math.floor(Math.random() * 3) - 1) * LANE + (Math.random() - 0.5) * 0.26, v: tractor ? 1800 : 3600 + Math.random() * 1700, kind: tractor ? 4 : Math.floor(Math.random() * 4), dodge: 0 });
    }
    const lane = (Math.floor(Math.random() * 3) - 1) * LANE, drift = (Math.floor(Math.random() * 3) - 1) * LANE, z = front() + 15000 + Math.random() * 9000;
    for (let i = 0; i < 7; i++) st.sparks.push({ z: z + i * 1100, x: lerp(lane, drift, i / 6), i });
  }
  function showGate() {
    const s = F.slots[st.slot]; $('ask').textContent = `${s.name} ${st.wave + 1}/${F.WAVES}. ${s.ask}`;
    [...$('gate').children].forEach((d, i) => {
      const l = st.gate.lanes[i]; d.textContent = ''; d.className = `lane${l.keep ? ' keep' : ''}${l.dejavu ? ' vu' : ''}`;
      const tag = l.keep ? (l.dejavu ? 'Keep, déjà vu' : 'Keep') : l.dejavu ? 'Déjà vu' : '';
      if (tag) d.append(el('small', '', tag)); d.append(el('span', '', l.trope.name));
    });
    $('gate').classList.remove('off');
  }
  function passGate() {
    const { lanes } = st.gate, i = laneOf(st.x), l = lanes[i];
    if (!l.keep) {
      st.load[st.slot] = { ...l.trope, lane: i, dejavu: l.dejavu }; st.tips += l.dejavu ? 500 : 200;
      note(l.trope.name + '.', l.trope.text, 4);
      setFace(l.dejavu ? 'star' : 'happy', 1.2); S.scoop(l.dejavu); st.flash = 0.25;
      for (let k = 0; k < 26; k++) st.bits.push(bit(W / 2 + st.offset, HZ + U * 0.32, l.dejavu ? '#ffd23f' : A.LANES[i]));
    } else { st.load[st.slot].dejavu = l.dejavu; note('Kept.', l.trope.name, 2); S.stamp(); }
    $('gate').classList.add('off'); st.gate = null; drawLoad();
    if (++st.wave === F.WAVES) {
      st.wave = 0; st.slot++; S.layers(st.slot + 1);
      if (st.slot === 6) return toFinale();
      st.prev = st.look; st.look = st.slot; st.fade = 0; const s = F.slots[st.slot]; banner(s.kanji, s.ask);
    }
    st.nextZ += SPACING; st.wait = 0.55;
  }
  const bit = (x, y, color, v = 1) => { const a = Math.random() * Math.PI * 2, s = (120 + Math.random() * 520) * v * H / 720; return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 200 * H / 720, life: 0.5 + Math.random() * 0.6, color, r: (2 + Math.random() * 5) * H / 720 }; };

  function toFinale(late) {
    if (late) for (let i = 0; i < 6; i++) if (!st.load[i]) { const pool = F.pools[F.slots[i].id]; st.load[i] = { ...pool[Math.floor(Math.random() * pool.length)], lane: i % 3, rushed: true }; }
    st.slot = 6; st.gate = null; $('gate').classList.add('off'); drawLoad(); S.layers(6);
    st.prev = st.look; st.look = 5; st.fade = st.prev === 5 ? 1 : 0; st.cars.length = 0; st.sparks.length = 0;
    st.fare = { z: front() + 44000, t: Math.random() * 6 }; mode = 'finale';
    banner('お迎え', late ? 'Dawn! The goddess filled in the rest.' : 'Your passenger is waving. Line up and deliver.');
    $('ask').textContent = 'Line up with your passenger'; $('near').style.visibility = 'hidden';
  }
  const fareX = () => Math.sin(st.fare.t * 1.15) * LANE;

  function deliver() {
    const d = Math.abs(fareX() - st.x);
    st.grade = d < 0.2 ? 0 : d < 0.45 ? 1 : 2; st.tips += [3000, 1500, 0][st.grade] + Math.max(0, Math.round(st.left)) * 20;
    mode = 'warp'; st.warp = 0; S.deliver(); setFace(st.grade < 2 ? 'star' : 'hurt', 9); st.flash = 1;
    for (let k = 0; k < 90; k++) st.bits.push(bit(W / 2 + st.offset, HZ + U * 0.2, ['#fff', '#ffd23f', '#2ff3e0', '#ff4fa3'][k % 4], 1.7));
    banner(['Perfect delivery', 'Delivered', 'Missed'][st.grade], ['Straight through the portal.', 'A bit off centre. Still another world.', 'A second truck got them.'][st.grade]);
  }

  function crash(c) {
    c.fly = { x: c.sx ?? W / 2, y: c.sy ?? HZ, vx: (c.x - st.x || 0.1) * W * 1.6, vy: -H * 1.25, r: 0, k: c.sw ?? W * 0.15, life: 1.3 };
    st.speed *= 0.42; st.shake = 0.5; st.crashes++; st.combo = 0; st.meter = Math.max(0, st.meter - 0.15); setFace('hurt', 1.3); S.crash();
    note('Bonk.', 'That car is fine. It lives in the sky now.', 1.8);
    for (let k = 0; k < 18; k++) st.bits.push(bit(W / 2 + st.offset, HZ + U * 0.34, '#ffd23f'));
  }
  function honk() {
    if (mode !== 'drive' && mode !== 'finale' || st.honk > 0) return;
    st.honk = 1.4; setFace('honk', 0.6); S.horn();
    for (const c of st.cars) if (c.z > front() && c.z < front() + 17000 && Math.abs(c.x - st.x) < 0.5) c.dodge = c.x > 0.3 ? -1 : c.x < -0.3 ? 1 : (c.x >= st.x ? 1 : -1);
  }
  const fill = (n) => { const was = st.meter; st.meter = Math.min(1, st.meter + n); if (was < 1 && st.meter >= 1) note('Déjà vu is full.', 'The next sign bends toward a real story.', 2.5); };

  function step(dt) {
    t += dt;
    if (st.faceT > 0) { st.faceT -= dt; if (st.faceT <= 0) st.face = 'drive'; }
    st.shake = Math.max(0, st.shake - dt); st.flash = Math.max(0, st.flash - dt * 1.6); st.fade = Math.min(1, st.fade + dt * 0.8); st.honk = Math.max(0, st.honk - dt);
    if (noteT > 0 && (noteT -= dt) <= 0) $('note').style.opacity = 0;
    for (const b of st.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt * H / 720; b.life -= dt; }
    st.bits = st.bits.filter((b) => b.life > 0);
    const driving = mode === 'drive' || mode === 'finale';

    // Steering: hold a direction, or hold a spot on the screen. Let go and it settles into a lane.
    let want = 0;
    if (!driving) want = clamp(-st.x * 2, -1, 1);
    else if (input.touch != null) want = clamp((input.touch - st.x) * 6, -1, 1);
    else if (input.left !== input.right) want = input.left ? -1 : 1;
    else want = clamp(((laneOf(st.x) - 1) * LANE - st.x) * 3, -0.35, 0.35);
    st.vx = lerp(st.vx, want, 1 - Math.exp(-dt * 9)); st.x = clamp(st.x + st.vx * dt * 1.75, -0.92, 0.92);
    const goal = driving ? (input.up ? FAST : input.down ? SLOW : CRUISE) : mode === 'warp' ? 20000 : 5200;
    st.speed = lerp(st.speed, goal, 1 - Math.exp(-dt * 1.7));
    const before = front(); st.pos += st.speed * dt; const now = front();
    st.spin += curve(now) * st.speed * dt;

    for (const c of st.cars) {
      if (c.fly) { const f = c.fly; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += H * 0.7 * dt; f.r += 9 * dt; f.k *= 1 - dt * 1.4; f.life -= dt; if (f.life <= 0) { c.gone = true; st.pops.push({ x: clamp(f.x, 30, W - 30), y: clamp(f.y, HZ * 0.3, HZ), life: 0.6 }); } continue; }
      const was = c.z - before; c.z += c.v * dt; c.x = clamp(c.x + c.dodge * dt * 1.1, -0.8, 0.8);
      if (c.dodge && Math.abs(c.x) > 0.62) c.dodge = 0;
      const is = c.z - now, d = Math.abs(c.x - st.x);
      if (driving && was > -250 && is < 500 && is > -500 && d < HIT) crash(c);
      else if (driving && was > 0 && is <= 0 && d < CLOSE) { st.combo++; st.tips += 100 * st.combo; fill(0.15); S.close(); note('Close!', `${st.combo > 1 ? `${st.combo} in a row. ` : ''}The meter likes that.`, 1.2); for (let k = 0; k < 8; k++) st.bits.push(bit(W / 2 + st.offset + (c.x > st.x ? 1 : -1) * U * 0.14, HZ + U * 0.42, '#fff', 0.6)); }
    }
    st.cars = st.cars.filter((c) => !c.gone && (c.fly || c.z > st.pos + 300));
    for (const s of st.sparks) if (s.z <= now && s.z > before - 50 && Math.abs(s.x - st.x) < 0.3) { s.got = true; fill(0.04); st.tips += 10; S.spark(s.i); }
    st.sparks = st.sparks.filter((s) => !s.got && s.z > st.pos + 300);
    for (const p of st.pops) p.life -= dt; st.pops = st.pops.filter((p) => p.life > 0);

    if (mode === 'drive') {
      st.left -= dt;
      if (st.wait > 0 && (st.wait -= dt) <= 0) newGate();
      if (st.gate && now >= st.gate.z) passGate();
      if (mode === 'drive' && st.left <= 0) toFinale(true);
    } else if (mode === 'finale') { st.fare.t += dt; if (now >= st.fare.z) deliver(); }
    else if (mode === 'warp') { st.warp += dt; if (st.warp > 2.3) finish(); }
    if (driving || mode === 'warp') hud();
  }

  // ---- Drawing ----
  const yAt = [], xAt = [], sAt = [], clip = []; // one entry per segment line
  function draw() {
    const th = theme(st.look), old = theme(st.prev), p = th.p, shaking = st.shake > 0 && !calm.matches;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (shaking) g.translate((Math.random() - 0.5) * st.shake * H * 0.05, (Math.random() - 0.5) * st.shake * H * 0.05);
    const camX = st.x * ROAD * 0.72, camY = CAM + hill(front()), half = U / 2;
    st.offset = (st.x * ROAD - camX) / CAM * half;
    // Sky, cross-fading between looks
    const tilt = (hill(front() + 9000) - hill(front())) / 9000 * -half * 0.6, skyH = Math.max(HZ * 1.45, CX * 0.7), skyW = Math.max(CX * 2.04, skyH * 1280 / 560);
    const slide = st.spin / 26;
    const paintSky = (th, a) => { g.globalAlpha = a; const bottom = HZ + H * 0.09 + tilt * 0.5; g.fillStyle = th.p.sky[0]; g.fillRect(0, 0, W, bottom - skyH + 2); g.drawImage(th.sky, CX - skyW / 2, bottom - skyH, skyW, skyH);
      const lh = H * 0.17, lw = lh * 1600 / 260; let x = -(((slide * W / 1280) % lw) + lw) % lw; for (; x < W; x += lw) g.drawImage(th.line, x, HZ - lh * 0.93 + tilt * 0.5, lw + 1, lh); };
    if (st.fade < 1) paintSky(old, 1); paintSky(th, st.fade); g.globalAlpha = 1;

    // Project the road, near to far, keeping only what is not behind a hill.
    const first = Math.floor(st.pos / SEG) + 2; let dx = 0, cx = 0, top = H + 400; const buckets = [];
    let px, py, ps;
    for (let n = 0; n < SEGS; n++) {
      const wz = (first + n) * SEG, z = wz - st.pos, s = 1 / z;
      cx += dx; dx += curve(wz) * (wz > front() ? 1 : 0);
      const x = CX + (cx - camX) * s * half, y = HZ + (camY - hill(wz)) * s * half;
      xAt[n] = cx; yAt[n] = y; sAt[n] = s * half; clip[n] = top;
      if (n && y < top) {
        const r1 = ROAD * ps, r2 = ROAD * s * half, odd = Math.floor((first + n) / 4) % 2, y1 = Math.min(py, top + 1), dash = Math.floor((first + n) / 6) % 2;
        g.fillStyle = p.ground[odd]; g.fillRect(-60, y, W + 120, y1 - y + 1.5);
        const quad = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(px + a * r1, py); g.lineTo(px + b * r1, py); g.lineTo(x + b * r2, y); g.lineTo(x + a * r2, y); g.fill(); };
        const near = 1 - n / SEGS;
        quad(-1.06, 1.06, odd ? p.edge : '#fff'); quad(-1.015, 1.015, p.road[odd]);
        if (dash) { g.globalAlpha = 0.3 + near * 0.7; quad(-1 / 3 - 0.011, -1 / 3 + 0.011, '#fff'); quad(1 / 3 - 0.011, 1 / 3 + 0.011, '#fff'); g.globalAlpha = 1; }
        // Glowing grid beside the road
        const b = Math.floor(n / 14); const path = (buckets[b] ??= new Path2D());
        for (let k = 1; k < 13; k++) { const o = 1.06 + k * 0.72; for (const e of [-o, o]) { const xa = px + e * r1, xb = x + e * r2; if ((xa > -50 || xb > -50) && (xa < W + 50 || xb < W + 50)) { path.moveTo(xa, py); path.lineTo(xb, y); } } }
        if (odd !== Math.floor((first + n - 1) / 4) % 2) { path.moveTo(-60, y); path.lineTo(x - 1.06 * r2, y); path.moveTo(x + 1.06 * r2, y); path.lineTo(W + 60, y); }
      }
      if (y < top) top = y;
      px = x; py = y; ps = s * half;
    }
    g.strokeStyle = p.grid; buckets.forEach((b, i) => { g.globalAlpha = 0.75 * (1 - i / 13); g.lineWidth = Math.max(1, (3 - i * 0.4) * H / 900); g.stroke(b); }); g.globalAlpha = 1;

    // Everything standing on the road, far to near.
    const at = (wz, wx) => { const f = wz / SEG - first, n = Math.floor(f); if (n < 0 || n >= SEGS - 1) return null; const k = 1 / (wz - st.pos) * half, c = lerp(xAt[n], xAt[n + 1], f - n); return { x: CX + (c + wx - camX) * k, y: HZ + (camY - hill(wz)) * k, k, clip: clip[n], fog: clamp((SEGS - f) / 26, 0, 1) }; };
    const things = [];
    for (let n = SEGS - 2; n > 0; n--) {
      const i = first + n, list = p.props; if (i % 9) continue;
      const pick = Math.floor(A.rand(i) * list.length), pr = th.props[list[pick]];
      if (pr.span) { if (i % 18 === 0) things.push([i * SEG, () => stand(pr.img, i * SEG, 0, pr.ww, pr.wh)]); }
      else for (const side of [-1, 1]) if (A.rand(i + side * 7) > 0.22) things.push([i * SEG, () => stand(pr.img, i * SEG, side * (ROAD * 1.18 + pr.ww / 2 + A.rand(i + side) * 1500), pr.ww, pr.wh)]);
    }
    function stand(img, z, wx, ww, wh, lift = 0) {
      const q = at(z, wx); if (!q) return null; const w = ww * q.k, h = wh * q.k, y = q.y - lift * q.k;
      if (q.x + w < -w || q.x - w > W + w || y - h > q.clip) return q;
      g.globalAlpha = q.fog; const cut = y > q.clip; if (cut) { g.save(); g.beginPath(); g.rect(-60, -60, W + 120, q.clip + 60); g.clip(); }
      g.drawImage(img, q.x - w / 2, y - h, w, h); if (cut) g.restore(); g.globalAlpha = 1; return q;
    }
    for (const c of st.cars) if (!c.fly) things.push([c.z, () => { const q = stand(cars[c.kind], c.z, c.x * ROAD, 820, 757); if (q) { c.sx = q.x; c.sy = q.y; c.sw = 820 * q.k; } }]);
    for (const s of st.sparks) things.push([s.z, () => { const q = at(s.z, s.x * ROAD); if (!q || q.y > q.clip + 4) return; const r = 150 * q.k, y = q.y - (330 + Math.sin(t * 6 + s.i) * 60) * q.k; g.globalAlpha = q.fog; g.fillStyle = '#ffd23f'; star(q.x, y, r * 1.5); g.fillStyle = '#fff'; star(q.x, y, r * 0.7); g.globalAlpha = 1; }]);
    if (st.gate) things.push([st.gate.z, gantry]);
    if (st.fare && mode === 'finale') things.push([st.fare.z + 900, portal], [st.fare.z, waiting]);
    const z0 = front();
    things.sort((a, b) => b[0] - a[0]);
    let drawn = mode === 'title' && !st.showTruck;
    for (const [z, f] of things) { if (!drawn && z < z0) { drawn = true; me(); } if (z > st.pos + 420) f(); }
    if (!drawn) me();
    if (mode === 'title') me();

    function me() { A.truck(g, CX + st.offset, HZ + half + (calm.matches ? 0 : Math.abs(Math.sin(t * 21)) * H * 0.0022), 900 / CAM * half, { steer: st.vx, face: st.face === 'drive' && t % 3.4 < 0.13 ? 'blink' : st.face, load: st.load, t, slow: input.down || st.shake > 0 }); }
    function gantry() {
      const q = at(st.gate.z, 0); if (!q || q.y - 4000 * q.k > q.clip) return; const k = q.k, y = (h) => q.y - h * k; g.globalAlpha = q.fog;
      g.fillStyle = '#16041f'; for (const s of [-1, 1]) g.fillRect(q.x + s * 2250 * k - 60 * k, y(4000), 120 * k, Math.min(q.clip, q.y) - y(4000)); g.fillRect(q.x - 2310 * k, y(4000), 4620 * k, 170 * k);
      g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, 22 * k); g.strokeRect(q.x - 2310 * k, y(4000), 4620 * k, 170 * k);
      st.gate.lanes.forEach((l, i) => {
        const x = q.x + (i - 1) * LANE * ROAD * k, w = 1240 * k, c = A.LANES[i], on = i === laneOf(st.x);
        g.fillStyle = l.keep ? '#16041f' : c; g.fillRect(x - w / 2, y(3800), w, 1000 * k); g.strokeStyle = l.dejavu ? '#fff' : c; g.lineWidth = Math.max(1.5, (l.dejavu ? 60 : 34) * k); g.strokeRect(x - w / 2, y(3800), w, 1000 * k);
        g.fillStyle = l.keep ? c : '#16041f'; g.textAlign = 'center';
        if (w > 60) { g.font = `700 ${Math.max(9, 150 * k)}px "Chakra Petch",sans-serif`; const ls = A.wrap(g, l.trope.name, w * 0.92); ls.forEach((s, j) => g.fillText(s, x, y(3300) + (j - (ls.length - 1) / 2 + 0.35) * 165 * k)); }
        else { g.font = `${520 * k}px ${A.JP}`; g.fillText(F.slots[st.slot].kanji, x, y(3110)); }
        // Light curtain down to the road
        const f = g.createLinearGradient(0, y(2800), 0, q.y); f.addColorStop(0, c + (on ? 'aa' : '55')); f.addColorStop(1, c + '00'); g.fillStyle = f;
        if (q.y < q.clip + 2) g.fillRect(x - w / 2, y(2800), w, 2800 * k);
      }); g.globalAlpha = 1;
    }
    function waiting() { const q = at(st.fare.z, fareX() * ROAD); if (!q || q.y > q.clip + 2) return; g.fillStyle = '#fff'; const r = at(st.fare.z, 0); for (let i = 0; i < 8; i++) g.fillRect(r.x + (-ROAD + 130 + i * 500) * r.k, r.y - 30 * r.k, 260 * r.k, Math.max(2, 90 * r.k)); A.fare(g, q.x, q.y, Math.max(1100 * q.k, 5), t, looks()); }
    function portal() {
      const q = at(st.fare.z + 900, 0); if (!q) return; const r = 2500 * q.k, y = q.y - 1700 * q.k; g.save(); if (q.y > q.clip) { g.beginPath(); g.rect(0, 0, W, q.clip); g.clip(); }
      const f = g.createRadialGradient(q.x, y, 0, q.x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(0.35, '#a8f0ff'); f.addColorStop(0.75, '#7a5cffcc'); f.addColorStop(1, '#7a5cff00'); g.fillStyle = f; g.beginPath(); g.arc(q.x, y, r, 0, 7); g.fill();
      ['#ffd23f', '#ff4fa3', '#2ff3e0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = Math.max(1.5, 60 * q.k); g.setLineDash([r * 0.5, r * 0.14]); g.lineDashOffset = t * r * (i % 2 ? 0.8 : -0.8); g.beginPath(); g.arc(q.x, y, r * (0.78 + i * 0.09), 0, 7); g.stroke(); }); g.restore();
    }

    for (const c of st.cars) if (c.fly) { const f = c.fly; g.save(); g.translate(f.x, f.y - f.k / 2); g.rotate(f.r); g.drawImage(cars[c.kind], -f.k / 2, -f.k * 0.46, f.k, f.k * 0.92); g.restore(); }
    for (const q of st.pops) { g.fillStyle = '#fff'; star(q.x, q.y, Math.sin(q.life / 0.6 * Math.PI) * H * 0.05); }
    for (const b of st.bits) { g.globalAlpha = clamp(b.life * 2, 0, 1); g.fillStyle = b.color; g.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } g.globalAlpha = 1;
    if (p.rain && !calm.matches) { g.strokeStyle = 'rgba(200,255,220,.35)'; g.lineWidth = Math.max(1, H / 700); g.beginPath(); for (let i = 0; i < 70; i++) { const x = (A.rand(i) * 1.3 - ((t * 0.35 + A.rand(i + 50)) % 1) * 0.2) * W, y = ((A.rand(i + 9) + t * (1.4 + A.rand(i))) % 1) * H; g.moveTo(x, y); g.lineTo(x - W * 0.006, y + H * 0.04); } g.stroke(); }
    if (st.speed > 10200 && !calm.matches) { g.strokeStyle = `rgba(255,255,255,${clamp((st.speed - 10200) / 9000, 0, 0.7)})`; g.lineWidth = H / 420; g.beginPath(); for (let i = 0; i < 34; i++) { const a = A.rand(i) * 6.283, r = 0.35 + ((t * 2.2 + A.rand(i + 4)) % 1) * 0.6; g.moveTo(W / 2 + Math.cos(a) * r * W, HZ + Math.sin(a) * r * W); g.lineTo(W / 2 + Math.cos(a) * (r + 0.07) * W, HZ + Math.sin(a) * (r + 0.07) * W); } g.stroke(); }

    // Bloom: a small copy of the picture, added back on top.
    g.setTransform(1, 0, 0, 1, 0, 0); gg.globalCompositeOperation = 'copy'; gg.drawImage(cv, 0, 0, glow.width, glow.height);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.24; g.imageSmoothingQuality = 'high'; g.drawImage(glow, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
    if (st.flash > 0) { g.globalAlpha = st.flash * (calm.matches ? 0.2 : 0.7); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
    if (mode === 'warp') { g.globalAlpha = clamp((st.warp - 1.3) / 0.9, 0, 1); g.fillStyle = '#1b0b3f'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1;
  }
  function star(x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.fill(); }
  const looks = () => { const n = st.load[0]?.name || ''; return /office|accountant|doctor|teacher|bureau/i.test(n) ? 1 : /school|kid|child|prodig/i.test(n) ? 0 : /chef|foodie|yakuza|soldier/i.test(n) ? 2 : 3; };

  // ---- Panels ----
  function hud() {
    const c = $('clock'), s = Math.max(0, st.left); c.lastElementChild.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; c.classList.toggle('late', s < 20);
    $('meter').querySelector('i').style.width = `${st.meter * 100}%`; $('meter').classList.toggle('full', st.meter >= 1);
    if (st.gate) { $('near').firstElementChild.style.transform = `scaleX(${clamp((front() - st.gateFrom) / (st.gate.z - st.gateFrom), 0, 1)})`; [...$('gate').children].forEach((d, i) => d.classList.toggle('on', i === laneOf(st.x))); }
  }
  function drawLoad() {
    $('load').replaceChildren(...F.slots.map((s, i) => { const l = st.load[i], li = el('li', l ? (l.dejavu ? 'in vu' : 'in') : ''); li.append(el('i', '', '客書転能仲物'[i]), el('span', '', l ? l.name : s.name)); return li; }));
  }
  const pips = (hits) => { const b = el('span', 'pips'); b.setAttribute('aria-label', `${hits.filter(Boolean).length} of 6`); hits.forEach((h) => b.append(el('i', h ? 'y' : ''))); return b; };
  const show = (id) => { for (const s of ['title', 'result', 'log', 'paused']) $(s).hidden = s !== id; };

  function finish() {
    mode = 'result'; S.layers(2); $('hud').hidden = true; show('result'); $('result').scrollTop = 0;
    const m = F.matches(st.load), best = m[0], canon = best.count === 6; saved.runs++;
    for (const x of m) if (x.count > (saved.best[x.key] || 0)) saved.best[x.key] = x.count; save(); counts();
    $('result').classList.toggle('canon', canon);
    $('grade').textContent = `${['Perfect delivery', 'Delivered off centre', 'Missed, but a second truck got them'][st.grade]}. Tips: ¥${st.tips.toLocaleString('en')}`;
    $('verdict').textContent = canon ? `You recreated ${best.title}` : best.count === 5 ? `One trope away from ${best.title}` : best.count >= 3 ? `Legally distinct from ${best.title}` : 'An original work, somehow';
    $('blurb').textContent = canon ? 'All six tropes line up. The publisher will be in touch.' : best.count === 5 ? 'The lawyers are nervous. So close.' : best.count >= 3 ? `It shares ${best.count} of 6 tropes. Readers will say so in the comments.` : 'Nothing on the shelf matches this. Expect 14 volumes and an anime by spring.';
    $('rows').replaceChildren(...F.slots.map((s, i) => { const l = st.load[i], li = el('li', best.hits[i] && best.count > 2 ? 'hit' : ''), d = el('div'); d.append(el('b', '', l.name), el('p', '', l.rushed ? `${l.text} (Filled in by the goddess at dawn.)` : l.text)); li.append(el('em', '', s.name), d); return li; }));
    $('close').replaceChildren(...(canon ? [best] : m.slice(0, 3)).filter((x) => x.count > 1).map((x) => { const d = el('div'); d.append(el('span', '', x.title), pips(x.hits)); return d; }));
    A.cover($('cover'), st.load, canon ? best.title : '', saved.runs);
    st.slip = `Truck-kun: Night Shift\n${$('verdict').textContent}\n${F.slots.map((s, i) => `${s.name}: ${st.load[i].name}${best.hits[i] ? ' *' : ''}`).join('\n')}\nBest match: ${best.title}, ${best.count} of 6`;
    $('copy').textContent = 'Copy the slip'; $('again').focus({ preventScroll: true });
  }
  function counts() { $('total').textContent = F.keys.length; $('found').textContent = `${F.keys.filter((k) => saved.best[k] === 6).length}/${F.keys.length}`; }
  let back = 'title';
  function openLog() {
    back = mode === 'result' ? 'result' : 'title';
    const list = [...F.keys].sort((a, b) => (saved.best[b] || 0) - (saved.best[a] || 0));
    $('stories').replaceChildren(...list.map((k) => { const n = saved.best[k] || 0, li = el('li', n === 6 ? 'done' : ''); li.append(el('span', '', n >= 4 ? F.titles[k] : 'Unknown story'), pips(Array.from({ length: 6 }, (_, i) => i < n))); return li; }));
    show('log'); $('log').scrollTop = 0; $('closelog').focus({ preventScroll: true });
  }
  function start() {
    st = fresh(); st.nextZ = front() + SPACING; st.wait = 1.5; mode = 'drive'; frameUp(); input.touch = null;
    show(''); $('hud').hidden = false; $('gate').classList.add('off'); $('near').style.visibility = ''; $('ask').textContent = ''; $('note').style.opacity = 0; drawLoad(); hud(); S.start(); S.layers(1);
    banner(F.slots[0].kanji, F.slots[0].ask); document.activeElement?.blur?.();
  }
  let parked = null;
  function park() {
    if (mode !== 'drive' && mode !== 'finale') return; parked = mode; mode = 'paused'; S.pause(); input.touch = null;
    const m = F.matches(st.load)[0]; $('sofar').textContent = m.count ? `Loaded ${st.load.filter(Boolean).length} of 6. The best match so far is ${m.count === 1 ? 'one trope' : `${m.count} tropes`} deep into a real story.` : 'Nothing familiar on board yet.';
    show('paused'); $('resume').focus();
  }
  function unpark() { mode = parked; show(''); S.start(); document.activeElement?.blur?.(); }
  function toTitle() { mode = 'title'; frameUp(); st = fresh(); $('hud').hidden = true; show('title'); }

  // ---- Input ----
  const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
  const busy = () => mode === 'drive' || mode === 'finale';
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (busy()) {
      if (k) { input[k] = true; e.preventDefault(); }
      if (e.key === ' ') { e.preventDefault(); if (!e.repeat) honk(); }
    }
    if (!e.repeat && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) { if (busy()) park(); else if (mode === 'paused') unpark(); }
    if (!e.repeat && e.key.toLowerCase() === 'm') mute();
  });
  addEventListener('keyup', (e) => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) input[k] = false; });
  const aim = (e) => { input.touch = clamp((e.clientX / innerWidth - 0.5) * 2.4, -0.9, 0.9); };
  cv.addEventListener('pointerdown', (e) => { if (busy()) { cv.setPointerCapture(e.pointerId); aim(e); } });
  cv.addEventListener('pointermove', (e) => { if (input.touch != null) aim(e); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { input.touch = null; });
  addEventListener('blur', () => { input.left = input.right = input.up = input.down = false; input.touch = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (busy()) park(); else S.pause(); } });
  let quiet = false;
  function mute() { quiet = !quiet; S.mute(quiet); $('mute').textContent = quiet ? 'Sound off' : 'Sound on'; }
  $('mute').onclick = () => { mute(); $('mute').blur(); }; $('pause').onclick = park; $('horn').onclick = honk;
  $('go').onclick = $('again').onclick = start; $('openlog').onclick = $('log2').onclick = openLog; $('closelog').onclick = () => show(back);
  $('resume').onclick = unpark; $('quit').onclick = toTitle;
  $('copy').onclick = () => { const done = (m) => { $('copy').textContent = m; }; try { navigator.clipboard.writeText(st.slip).then(() => done('Copied'), () => done('Copy was blocked')); } catch { done('Copy was blocked'); } };

  // ---- Loop ----
  let last = 0, slowFrames = 0;
  function frame(now) {
    const ms = now - last; last = now;
    if (mode !== 'paused' && mode !== 'result' && !$('hud').dataset.hold) {
      step(Math.min(ms, 50) / 1000); draw();
      // Drop resolution on machines that cannot keep up.
      slowFrames = ms > 26 && ms < 200 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
      if (slowFrames > 45 && quality > 0.5) { quality -= 0.2; slowFrames = 0; resize(); }
    }
    requestAnimationFrame(frame);
  }
  counts(); drawLoad(); show('title'); requestAnimationFrame(frame);

  // For playtests: step the game by hand. Set hold to stop the clock.
  globalThis.TruckGame = { step, draw, start, input, honk, get mode() { return mode; }, get st() { return st; }, hold(on) { if (on) $('hud').dataset.hold = 1; else delete $('hud').dataset.hold; }, LANE, laneOf };
}
