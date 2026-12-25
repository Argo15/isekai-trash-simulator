// The diorama: a pink cutting mat, blocks of stacked card, pop-up models and the hero walking over them.
{
  const T = THREE, P = Paper, W = World;
  const MAT = '#f2a3b3', MAT_LINE = '#fbd3da', BOARD = W.SIZE;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  function make(canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new T.Scene();
    scene.background = new T.Color(MAT);
    const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);

    // Paper grain, drawn once and multiplied over every colour.
    const grain = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), d = g.createImageData(128, 128);
      for (let i = 0; i < d.data.length; i += 4) { const v = 232 + Math.random() * 23; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0);
      g.globalAlpha = 0.12;
      for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#fff' : '#998'; g.beginPath(); const x = Math.random() * 128, y = Math.random() * 128; g.moveTo(x, y); g.lineTo(x + Math.random() * 14 - 7, y + Math.random() * 14 - 7); g.stroke(); }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
    })();
    const paper = new T.MeshLambertMaterial({ vertexColors: true, map: grain, side: T.DoubleSide });
    const fold = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 });
    const mesh = ({ geo, edge }) => {
      const m = new T.Mesh(geo, paper); m.castShadow = m.receiveShadow = true;
      m.add(new T.LineSegments(edge, fold));
      return m;
    };

    const lamps = (s) => {
      s.add(new T.HemisphereLight('#fff4ee', '#e7a3bd', 1.75));
      const sun = new T.DirectionalLight('#fff1d6', 2.3); sun.position.set(-5, 10, 3.5);
      s.add(sun, sun.target); return sun;
    };
    const sun = lamps(scene);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });

    // The mat: one big sheet, with the 7 by 7 board printed on it.
    {
      const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d'), u = S / (BOARD + 1);
      g.fillStyle = MAT; g.fillRect(0, 0, S, S);
      g.strokeStyle = MAT_LINE;
      for (let i = 0; i <= BOARD * 5; i++) { g.lineWidth = i % 5 ? 1 : 4; g.globalAlpha = i % 5 ? 0.45 : 1; const p = u / 2 + i * u / 5; g.beginPath(); g.moveTo(p, u / 2); g.lineTo(p, S - u / 2); g.moveTo(u / 2, p); g.lineTo(S - u / 2, p); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '700 26px sans-serif'; g.textAlign = 'center';
      for (let i = 0; i < BOARD; i++) g.fillText(i + 1, u + i * u, S - u / 6);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      const board = new T.Mesh(new T.PlaneGeometry(BOARD + 1, BOARD + 1), new T.MeshBasicMaterial({ map: t }));
      board.rotation.x = -Math.PI / 2; board.position.y = 0.001; scene.add(board);
      const shade = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#8c1f45', opacity: 0.3 }));
      shade.rotation.x = -Math.PI / 2; shade.position.y = 0.003; shade.receiveShadow = true; scene.add(shade);
    }
    // Tools left on the desk. The cover hides them to leave room for words.
    const props = new T.Group(); scene.add(props);
    {
      const k = P.kit;
      const pencil = mesh(P.custom('pencil', () => { k.tube('#f4c23d', 0.09, 0.09, 2.2, 0, 0, 0, 6); k.cone('#f3d9b0', 0.09, 0.24, 0, 2.2, 0, 6); k.cone('#2b2438', 0.035, 0.09, 0, 2.36, 0, 6); k.tube('#8f8d99', 0.095, 0.095, 0.16, 0, -0.1, 0, 6); k.tube('#d9412f', 0.085, 0.085, 0.16, 0, -0.26, 0, 6); }));
      pencil.rotation.set(Math.PI / 2, 0, 0.35); pencil.position.set(4.6, 0.09, -2.6); props.add(pencil);
      const scissors = mesh(P.custom('scissors', () => {
        for (const m of [-1, 1]) { k.ring('#2f6fb8', 0.24, 0.055, m * 0.3, 0.06, 0.85, [Math.PI / 2, 0, 0]); k.box('#dfe3ea', 0.12, 0.04, 1.6, m * 0.12, 0.04 + (m > 0 ? 0.04 : 0), -0.05, [0, m * 0.2, 0]); }
        k.tube('#8f8d99', 0.05, 0.05, 0.12, 0, 0.04, 0, 8);
      }));
      scissors.rotation.y = 0.9; scissors.position.set(-4.7, 0, 2.7); scissors.scale.setScalar(1.15); props.add(scissors);
      const scraps = [['#2fa39a', -2.4, -4.6, 0.4], ['#f4c23d', -3.1, -4.9, 1.2], ['#3b5b8c', 2.6, 4.7, 0.8], ['#e2533d', 3.2, 4.5, 2]];
      for (const [c, x, z, r] of scraps) { const s = mesh(P.custom('scrap' + c, () => k.cut(c, [[-0.3, -0.2], [0.35, -0.28], [0.1, 0.32]], 0, 0.02, 0, [-Math.PI / 2, 0, 0], 0.02))); s.position.set(x, 0.01, z); s.rotation.y = r; scene.add(s); }
    }

    const at = (x, z) => [x - (BOARD - 1) / 2, z - (BOARD - 1) / 2];
    const tiles = new Map(), world = new T.Group(); scene.add(world);
    let turn = 0, azimuth = Math.PI / 4, goalAz = Math.PI / 4;
    const front = () => { const a = Math.PI / 4 + turn * Math.PI / 2; return [Math.sign(Math.sin(a)), Math.sign(Math.cos(a))]; };

    // Small tween list. Anything here keeps the picture moving.
    const tweens = new Set();
    const tween = (ms, step, delay = 0) => new Promise((done) => {
      if (calm.matches) { step(1); done(); return; }
      tweens.add({ t0: performance.now() + delay, ms, step, done });
    });
    const pop = (t) => { const s = 1.9; return 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2; };
    const smooth = (t) => t * t * (3 - 2 * t);

    function tileGroup(t) {
      const g = new T.Group(), b = mesh(P.block(t.level)), m = mesh(P.model(P.modelFor(t.id && W.tropes.get(t.id))));
      m.position.y = P.topOf(t.level); g.add(b, m); g.userData = { block: b, model: m };
      return g;
    }
    function place(k, t, animate) {
      const old = tiles.get(k); if (old) world.remove(old.group);
      const g = tileGroup(t), [x, z] = k.split(',').map(Number), [px, pz] = at(x, z);
      g.position.set(px, 0, pz); g.userData.cell = [x, z]; face(g);
      world.add(g); tiles.set(k, { group: g, id: t.id });
      if (animate) {
        const { block, model } = g.userData;
        block.scale.y = 0.01; model.rotation.x = -Math.PI / 2; model.visible = false;
        tween(300, (v) => { block.scale.y = Math.max(0.01, pop(v)); });
        tween(420, (v) => { model.visible = true; model.rotation.x = -Math.PI / 2 * (1 - pop(v)); }, 220);
      }
    }
    // Models always look towards the viewer, so they turn with the camera.
    const face = (g) => { g.userData.model.rotation.order = 'YXZ'; g.userData.model.rotation.y = turn * Math.PI / 2 + 0.32; };

    // The hero, who takes the shape of whatever they were reborn as.
    const hero = new T.Group(); scene.add(hero);
    const FORMS = { slime: 0.62, spider: 0.62, skeleton: 0.5, dragon: 0.55, sword: 0.6, gown: 0.55, cat: 0.6, wolf: 0.5, pig: 0.55, vending: 0.5, book: 0.6, tree: 0.5, baby: 0.6, golem: 0.5, lich: 0.55, goblin: 0.5, coat: 0.55, whitehair: 0.55, saint: 0.55, knight: 0.55, elf: 0.55, maid: 0.55, screen: 0.5, shield: 0.55 };
    let form = '';
    const dolly = () => P.custom('token', () => { P.kit.doll(0, 0, 0.9, { coat: '#d9412f', hair: '#2b2438' }); P.kit.box('#fffdf6', 0.2, 0.06, 0.18, 0, 0.31, 0); });
    const marker = mesh(P.custom('marker', () => P.kit.cone('#d9412f', 0.09, 0.17, 0, 0, 0, 4, [Math.PI, 0, 0])));
    marker.castShadow = false; hero.add(marker);
    function dress(w) {
      const id = w.trail.find((i) => W.tropes.get(i).level === 2 && FORMS[P.modelFor(W.tropes.get(i))]);
      const next = id ? P.modelFor(W.tropes.get(id)) : 'doll';
      if (next === form) return false;
      form = next;
      if (hero.userData.body) hero.remove(hero.userData.body);
      const b = mesh(next === 'doll' ? dolly() : P.model(next)); b.scale.setScalar(next === 'doll' ? 1 : FORMS[next]);
      hero.add(b); hero.userData.body = b;
      marker.position.y = 0.62; b.rotation.y = azimuth;
      return true;
    }
    const spot = (w, [x, z]) => { const [px, pz] = at(x, z), [fx, fz] = front(), t = w.tiles[W.key(x, z)]; return new T.Vector3(px + fx * 0.27, P.topOf(t.level), pz + fz * 0.27); };

    // The red thread of fate runs through every tile walked so far.
    const thread = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ color: '#d9412f' })); thread.castShadow = true; scene.add(thread);
    function stitch(w) {
      const pts = (w.path || []).map((c) => spot(w, c).add(new T.Vector3(0, 0.03, 0)));
      thread.visible = pts.length > 1;
      if (!thread.visible) return;
      const path = new T.CurvePath();
      for (let i = 1; i < pts.length; i++) {
        // Up first, then over, so the thread lies on the steps and doesn't cut through them.
        const a = pts[i - 1], b = pts[i], rise = b.y - a.y;
        if (rise > 0.01) { const dir = new T.Vector3(b.x - a.x, 0, b.z - a.z).normalize(), [fx, fz] = front(); const s = dir.x * fx + dir.z * fz > 0 ? 0.24 : 0.76; const e = a.clone().addScaledVector(dir, s - 0.03); const u = e.clone(); u.y = b.y; path.add(new T.LineCurve3(a, e)); path.add(new T.LineCurve3(e, u)); path.add(new T.LineCurve3(u, b)); } else path.add(new T.LineCurve3(a, b));
      }
      thread.geometry.dispose(); thread.geometry = new T.TubeGeometry(path, pts.length * 14, 0.022, 5);
    }

    // Where a tile may go, and which tiles can be stepped on.
    const hints = new T.Group(); scene.add(hints);
    const square = (() => { const s = new T.Shape(); const r = 0.44; s.moveTo(-r, -r); s.lineTo(r, -r); s.lineTo(r, r); s.lineTo(-r, r); const h = new T.Path(); const q = 0.37; h.moveTo(-q, -q); h.lineTo(-q, q); h.lineTo(q, q); h.lineTo(q, -q); s.holes.push(h); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
    const wash = new T.PlaneGeometry(0.88, 0.88).rotateX(-Math.PI / 2);
    const mLine = new T.MeshBasicMaterial({ color: '#ffffff' }), mWash = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32 }), mGo = new T.MeshBasicMaterial({ color: '#d9412f' }), mHot = new T.MeshBasicMaterial({ color: '#2b2438' });
    let arrows = [], cursor = null;
    function hint(w, on) {
      hints.clear(); arrows = [];
      if (!on) return;
      for (const [x, z] of W.layable(w)) {
        const t = w.tiles[W.key(x, z)], [px, pz] = at(x, z), y = t ? P.topOf(t.level) + 0.01 : 0.01;
        const a = new T.Mesh(square, mLine); a.position.set(px, y, pz); hints.add(a);
        if (!t) { const b = new T.Mesh(wash, mWash); b.position.set(px, y, pz); hints.add(b); }
      }
      for (const [x, z] of W.walkable(w)) {
        const t = w.tiles[W.key(x, z)], [px, pz] = at(x, z), y = P.topOf(t.level) + 0.012;
        const a = new T.Mesh(square, mGo); a.position.set(px, y, pz); hints.add(a);
        const m = marker.clone(); m.scale.setScalar(1.7); m.position.set(px, y + 1.05, pz); m.userData.y = m.position.y; hints.add(m); arrows.push(m);
      }
      if (cursor) { const t = w.tiles[W.key(...cursor)], [px, pz] = at(...cursor); const c = new T.Mesh(square, mHot); c.scale.set(1.12, 1, 1.12); c.position.set(px, (t ? P.topOf(t.level) : 0) + 0.02, pz); hints.add(c); }
    }

    // The chosen tile, held just above the square it would go on.
    let held = null, heldId = null;
    function hold(id, cell) {
      if (heldId !== id) { if (held) scene.remove(held); held = null; heldId = id; if (id) { held = tileGroup({ id, level: W.tropes.get(id).level }); held.traverse((o) => { o.castShadow = false; }); scene.add(held); } }
      if (!held) return;
      held.visible = !!cell;
      if (cell) { const [px, pz] = at(...cell); held.position.set(px, 0.22, pz); face(held); }
    }

    let game = null, heroAt = null;
    function sync(w, { animate = true, hints: showHints = true } = {}) {
      const fresh = game?.seed !== w.seed || game?.box !== w.box;
      if (fresh) { for (const { group } of tiles.values()) world.remove(group); tiles.clear(); heroAt = null; }
      for (const [k, { group }] of tiles) if (!w.tiles[k]) { world.remove(group); tiles.delete(k); }
      for (const [k, t] of Object.entries(w.tiles)) if (!tiles.has(k) || tiles.get(k).id !== t.id) place(k, t, animate && !(fresh && t.id));
      game = w;
      const goal = spot(w, w.hero), hk = W.key(...w.hero);
      if (heroAt && heroAt !== hk && animate) {
        const from = hero.position.clone();
        tween(380, (v) => { const e = smooth(v); hero.position.lerpVectors(from, goal, e); hero.position.y = from.y + (goal.y - from.y) * Math.min(1, e * 1.6) + Math.sin(Math.PI * v) * 0.3; }).then(() => { stitch(w); if (dress(w)) tween(320, (v) => { hero.userData.body.scale.setScalar(pop(v) * (FORMS[form] || 1)); }); });
      } else { hero.position.copy(goal); stitch(w); dress(w); }
      heroAt = hk;
      hint(w, showHints && !w.over);
    }

    // Camera
    let pad = { top: 0, right: 0, bottom: 0, left: 0 }, span = 9.4, lift = 0.5;
    const middle = new T.Vector3();
    function aim() {
      const el = 0.62;
      camera.position.set(Math.sin(azimuth) * Math.cos(el) * 22, Math.sin(el) * 22, Math.cos(azimuth) * Math.cos(el) * 22).add(middle);
      camera.lookAt(middle);
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
      const iw = Math.max(80, w - pad.left - pad.right), ih = Math.max(80, h - pad.top - pad.bottom);
      const unit = Math.max(span / iw, span * 0.74 / ih);
      const cx = (pad.left + iw / 2) - w / 2, cy = (pad.top + ih / 2) - h / 2;
      camera.left = (-w / 2 - cx) * unit; camera.right = (w / 2 - cx) * unit;
      camera.top = (h / 2 + cy) * unit + lift; camera.bottom = (-h / 2 + cy) * unit + lift;
      camera.updateProjectionMatrix();
    }
    function resize() { renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); aim(); }
    // Keeps the built part of the world in the middle of the clear space, and never closer than "closest".
    function frame(p, closest, cover = false) {
      pad = p; lift = 0; props.visible = !cover;
      const b = new T.Box3();
      for (const { group } of tiles.values()) b.expandByPoint(group.position);
      if (game) for (const t of Object.values(game.tiles)) b.max.y = Math.max(b.max.y, P.topOf(t.level) + 0.8);
      const goal = b.isEmpty() ? new T.Vector3() : b.getCenter(new T.Vector3()), size = b.isEmpty() ? new T.Vector3() : b.getSize(new T.Vector3());
      const wide = Math.max(closest, (size.x + size.z) * 0.71 + 2.2, ((size.x + size.z) * 0.41 + size.y * 0.82 + 1.6) / 0.74);
      const from = middle.clone(), was = span, still = cover || !shown;
      shown = !cover;
      if (still || (from.distanceTo(goal) < 0.01 && Math.abs(was - wide) < 0.01)) { middle.copy(goal); span = wide; resize(); return; }
      const mine = ++framing;
      tween(500, (v) => { if (mine !== framing) return; middle.lerpVectors(from, goal, smooth(v)); span = was + (wide - was) * smooth(v); aim(); });
    }
    let shown = false, framing = 0;
    function rotate(d) {
      turn += d; const from = azimuth; goalAz = Math.PI / 4 + turn * Math.PI / 2;
      tween(420, (v) => { azimuth = from + (goalAz - from) * smooth(v); aim(); });
      for (const { group } of tiles.values()) face(group);
      if (hero.userData.body) hero.userData.body.rotation.y = goalAz;
      if (game) { hero.position.copy(spot(game, game.hero)); stitch(game); }
    }

    const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
    function pick(ev) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), camera);
      const hit = ray.intersectObjects([...tiles.values()].flatMap(({ group }) => [group.userData.block, group.userData.model]), false)[0];
      if (hit) return hit.object.parent.userData.cell;
      const p = ray.ray.intersectPlane(ground, new T.Vector3()); if (!p) return null;
      const c = [Math.round(p.x + (BOARD - 1) / 2), Math.round(p.z + (BOARD - 1) / 2)];
      return c.every((v) => v >= 0 && v < BOARD) ? c : null;
    }
    // Which way an arrow key points on the board, given how the camera is turned.
    const screenStep = (key) => { const a = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[key]; return [[0, -1], [1, 0], [0, 1], [-1, 0]][(a - turn + 400) % 4]; };

    // Card pictures use a second small renderer.
    const shots = new Map(); let studio;
    function picture(id) {
      if (shots.has(id)) return shots.get(id);
      if (!studio) {
        const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(300, 260, false);
        const s = new T.Scene(), c = new T.OrthographicCamera(-0.78, 0.78, 0.676, -0.676, 0.1, 20); c.position.set(4, 3.3, 4); c.lookAt(0, 0.27, 0);
        lamps(s); studio = { r, s, c };
      }
      const t = W.tropes.get(id), g = new T.Group(), m = mesh(P.model(P.modelFor(t))), b = mesh(P.custom('slab' + t.level, () => P.kit.box(P.COLOURS[t.level], 0.96, 0.14, 0.96, 0, -0.14, 0)));
      m.rotation.y = 0.32; g.add(b, m); studio.s.add(g); studio.r.render(studio.s, studio.c); studio.s.remove(g);
      const url = studio.r.domElement.toDataURL('image/png'); shots.set(id, url); return url;
    }

    let stopped = false;
    function draw(now = performance.now()) {
      for (const t of tweens) { const v = Math.min(1, (now - t.t0) / t.ms); if (v < 0) continue; t.step(v); if (v === 1) { tweens.delete(t); t.done(); } }
      const b = calm.matches ? 0 : Math.sin(now / 260) * 0.07;
      for (const m of arrows) { m.position.y = m.userData.y + b; m.rotation.y = calm.matches ? 0 : now / 700; }
      marker.position.y = 0.62 + b * 0.6;
      renderer.render(scene, camera);
    }
    function loop(now) { if (stopped) return; draw(now); requestAnimationFrame(loop); }
    new ResizeObserver(resize).observe(canvas); resize(); requestAnimationFrame(loop);

    return { sync, frame, rotate, pick, hold, picture, screenStep, draw, hint, stop() { stopped = true; }, setCursor(c) { cursor = c; if (game) hint(game, !game.over); } };
  }
  globalThis.Diorama = { make };
}
