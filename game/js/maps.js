// Map generators. Each returns the plain object that world.js builds: heights, tiles, props, lamps, and named spots.
(() => {
  const M = (G.maps = {});
  const blank = (w, d, o = {}) => ({
    w,
    d,
    h: new Float32Array(w * d),
    t: Array(w * d).fill(o.fill || 'g'),
    solid: new Uint8Array(w * d),
    props: [],
    lamps: [],
    spots: {},
    ...o,
  });
  const idx = (m, x, z) => z * m.w + x;
  const inside = (m, x, z) => x >= 0 && z >= 0 && x < m.w && z < m.d;
  const block = (m, x, z, w = 1, d = 1) => {
    for (let j = Math.floor(z); j < z + d; j++) for (let i = Math.floor(x); i < x + w; i++) if (inside(m, i, j)) m.solid[idx(m, i, j)] = 1;
  };
  const lamp = (m, x, z, o = {}) => {
    m.props.push({ k: o.k || 'lamp', x, z });
    m.lamps.push({ x, y: (o.y ?? 2.55) + G.W.height(m, x, z), z, c: o.c || 0xffc070, i: o.i || 9, r: o.r || 7.5, flick: o.flick });
    block(m, x, z);
  };
  M.blank = blank;
  M.block = block;
  M.lamp = lamp;
  M.idx = idx;

  // ---------- land types ----------
  const B = (G.BIOME = {
    meadow: {
      name: 'plains',
      mood: 'day',
      weather: 'leaves',
      g: ['grass', [0x6aa84c]],
      lip: 0x6aa84c,
      p: ['dirt', [0xc09a68]],
      side: ['cliff', 0x9a7a5c],
      trees: [
        ['oak', [0x58983c, 1]],
        ['oak', [0x6cac48, 2]],
        ['oak', [0x4c8c44, 3]],
      ],
      small: [
        ['bush', [0x58983c]],
        ['rock', []],
      ],
      deco: [
        ['tuft', [0x78b454, 1], 6],
        ['tuft', [0x5c9c40, 2], 5],
        ['flower', [0xfff4f0, 0x5c9c40], 1.4],
        ['flower', [0xf4c040, 0x5c9c40], 1],
        ['flower', [0xe07098, 0x5c9c40], 0.7],
      ],
      water: 'blue',
    },
    forest: {
      name: 'forest',
      mood: 'morning',
      weather: 'motes',
      g: ['grass', [0x4c8444, 3]],
      lip: 0x4c8444,
      p: ['dirt', [0x9a7850, 4]],
      side: ['cliff', 0x7c6450],
      trees: [
        ['oak', [0x3c7440, 4]],
        ['pine', [0x2e6a50, 2]],
        ['oak', [0x4c8438, 5]],
        ['pine', [0x3a7a54, 5]],
      ],
      small: [
        ['bush', [0x3c7440]],
        ['rock', [0x7c8480]],
        ['shroom', [0xb84c50]],
      ],
      deco: [
        ['tuft', [0x5c9448, 3], 7],
        ['tuft', [0x3c7040, 4], 6],
        ['flower', [0xb0a0f0, 0x3c7040], 1],
      ],
      dense: 1.5,
      water: 'blue',
    },
    night: {
      name: 'dark forest',
      mood: 'night',
      weather: 'fireflies',
      g: ['grass', [0x44785c, 5]],
      lip: 0x44785c,
      p: ['dirt', [0x7c6c64, 5]],
      side: ['cliff', 0x6c6470],
      trees: [
        ['pine', [0x2c5c58, 7]],
        ['dead', []],
        ['oak', [0x30604c, 8]],
      ],
      small: [
        ['bush', [0x30604c]],
        ['rock', [0x74788c]],
        ['crystal', [0x60d0c0]],
      ],
      deco: [
        ['tuft', [0x4c8464, 5], 7],
        ['flower', [0x90d0ff, 0x3c7040], 1.2],
      ],
      dense: 1.4,
      water: 'night',
      glow: 0x60d0c0,
    },
    snow: {
      name: 'snowfield',
      mood: 'snow',
      weather: 'snow',
      g: ['snow', [0xe4ecf8]],
      lip: 0xf4f8ff,
      p: ['dirt', [0xb4b8c8, 6]],
      side: ['cliff', 0x8088a4],
      trees: [
        ['pine', [0x3c6c68, 2, true]],
        ['pine', [0x4a7c74, 9, true]],
        ['dead', [0x685c68]],
      ],
      small: [
        ['rock', [0xb8c4dc]],
        ['crystal', [0xa0dcff]],
      ],
      deco: [
        ['pebble', [0xb0bcd4], 1.5],
        ['tuft', [0xa8b8c8, 6], 1.5],
      ],
      water: 'ice',
      dense: 1.1,
    },
    desert: {
      name: 'desert',
      mood: 'haze',
      weather: 'sand',
      g: ['sand', [0xe8c484]],
      lip: null,
      p: ['sand', [0xd8ac70, 12]],
      side: ['cliff', 0xc08c5c],
      trees: [
        ['palm', []],
        ['rock', [0xc89468]],
      ],
      small: [
        ['rock', [0xc89468]],
        ['bone', []],
        ['barrel', []],
      ],
      deco: [
        ['tuft', [0xb8a850, 7], 1.6],
        ['pebble', [0xc09468], 1.6],
        ['bone', [], 0.25],
      ],
      water: 'blue',
      dense: 0.6,
    },
    cave: {
      name: 'cave',
      mood: 'cave',
      weather: 'motes',
      g: ['rock', [0x6c6484]],
      lip: null,
      p: ['dirt', [0x746478, 7]],
      side: ['cliff', 0x544c6c],
      trees: [
        ['crystal', [0x60b8ff]],
        ['rock', [0x6c6484]],
        ['crystal', [0xb070ff]],
      ],
      small: [
        ['rock', [0x6c6484]],
        ['shroom', [0x5078d8]],
        ['crystal', [0x60b8ff]],
      ],
      deco: [
        ['pebble', [0x7c7494], 2.5],
        ['bone', [], 0.3],
      ],
      water: 'night',
      dense: 0.7,
      glow: 0x60b8ff,
      enclosed: 3.2,
    },
    ruins: {
      name: 'ruins',
      mood: 'dusk',
      weather: 'leaves',
      g: ['grass', [0x7c9450, 8]],
      lip: 0x7c9450,
      p: ['cobble', [0xa8a090]],
      side: ['brick', 0x8c8478],
      trees: [
        ['oak', [0xb87c3c, 6]],
        ['oak', [0xc89848, 7]],
        ['column', [0xc8bca8, 96]],
      ],
      small: [
        ['statue', [0xa8a498]],
        ['rock', [0xa09888]],
        ['grave', []],
        ['column', [0xc8bca8, 60]],
      ],
      deco: [
        ['tuft', [0x98a454, 8], 5],
        ['pebble', [0xb0a898], 1.6],
      ],
      water: 'blue',
    },
    volcano: {
      name: 'volcano',
      mood: 'demon',
      weather: 'embers',
      g: ['rock', [0x54404c, 6]],
      lip: null,
      p: ['dirt', [0x6c5058, 8]],
      side: ['cliff', 0x443038],
      trees: [
        ['dead', [0x3c2c34]],
        ['rock', [0x5c4450]],
        ['crystal', [0xff7040]],
      ],
      small: [
        ['rock', [0x5c4450]],
        ['crystal', [0xff7040]],
        ['bone', []],
      ],
      deco: [['pebble', [0x6c5058], 2.5]],
      water: null,
      lava: true,
      glow: 0xff7030,
      dense: 0.8,
    },
    castle: {
      name: 'demon castle',
      mood: 'demon',
      weather: 'embers',
      g: ['metal', [0x4c4464]],
      lip: null,
      p: ['carpet', [0x8c2038]],
      side: ['brick', 0x4c4060],
      trees: [
        ['column', [0x5c5078, 120]],
        ['column', [0x5c5078, 120]],
        ['banner', [0x8c1838]],
      ],
      small: [
        ['torch', []],
        ['statue', [0x6c6484]],
        ['banner', [0x8c1838]],
      ],
      deco: [],
      water: null,
      dense: 0.45,
      glow: 0xff5060,
      enclosed: 3.4,
      torch: 1,
    },
    dungeon: {
      name: 'dungeon',
      mood: 'cave',
      weather: 'motes',
      g: ['cobble', [0x74748c, 5]],
      lip: null,
      p: ['cobble', [0x8c8898, 6]],
      side: ['brick', 0x64607c],
      trees: [
        ['column', [0x8c88a0, 110]],
        ['barrel', []],
        ['crate', []],
      ],
      small: [
        ['barrel', []],
        ['crate', []],
        ['torch', []],
        ['bone', []],
      ],
      deco: [
        ['pebble', [0x7c7c94], 1.2],
        ['bone', [], 0.3],
      ],
      water: 'night',
      dense: 0.4,
      glow: 0xffa050,
      enclosed: 3.2,
      torch: 1,
    },
    swamp: {
      name: 'swamp',
      mood: 'storm',
      weather: 'motes',
      g: ['grass', [0x687c44, 9]],
      lip: 0x687c44,
      p: ['dirt', [0x74644c, 9]],
      side: ['cliff', 0x5c5444],
      trees: [
        ['dead', [0x4c4844]],
        ['oak', [0x587040, 9]],
        ['shroom', [0x7c60a8]],
      ],
      small: [
        ['reed', []],
        ['shroom', [0x7c60a8]],
        ['rock', [0x747468]],
      ],
      deco: [
        ['tuft', [0x788c4c, 9], 6],
        ['reed', [], 1.6],
      ],
      water: 'swamp',
      wet: 1.8,
    },
    blossom: {
      name: 'blossom valley',
      mood: 'day',
      weather: 'petals',
      g: ['grass', [0x78b058, 10]],
      lip: 0x78b058,
      p: ['dirt', [0xcca878, 10]],
      side: ['cliff', 0xa08068],
      trees: [
        ['oak', [0xffc4dc, 11]],
        ['oak', [0xffd6e6, 12]],
        ['oak', [0xf8b0cc, 13]],
      ],
      small: [
        ['bush', [0x78b058]],
        ['rock', []],
        ['bush', [0xf0a0c0]],
      ],
      deco: [
        ['tuft', [0x88c064, 10], 6],
        ['flower', [0xffd0e4, 0x68a04c], 2.2],
        ['flower', [0xffffff, 0x68a04c], 1.4],
      ],
      water: 'blue',
    },
    beach: {
      name: 'beach',
      mood: 'day',
      weather: null,
      g: ['sand', [0xf4dca4, 14]],
      lip: null,
      p: ['sand', [0xe8c88c, 15]],
      side: ['cliff', 0xc8a478],
      trees: [
        ['palm', []],
        ['palm', []],
        ['rock', []],
      ],
      small: [
        ['rock', []],
        ['crate', []],
      ],
      deco: [
        ['pebble', [0xf0e0d0], 1.8],
        ['tuft', [0x98b858, 11], 1],
      ],
      water: 'blue',
      wet: 2,
      dense: 0.6,
    },
    glitch: {
      name: 'unloaded zone',
      mood: 'tokyo',
      weather: 'code',
      g: ['metal', [0x3c4878]],
      lip: null,
      p: ['metal', [0x5c78b8]],
      side: ['metal', 0x2c3464],
      trees: [
        ['crystal', [0x40e0ff]],
        ['crystal', [0xff50b0]],
      ],
      small: [
        ['crystal', [0x40e0ff]],
        ['crate', []],
      ],
      deco: [],
      water: 'night',
      dense: 0.6,
      glow: 0x40e0ff,
    },
    sky: {
      name: 'floating islands',
      mood: 'void',
      weather: 'motes',
      g: ['grass', [0x80c078, 12]],
      lip: 0x80c078,
      p: ['marble', [0xe4e0f0]],
      side: ['cliff', 0xb0a0a8],
      trees: [
        ['column', [0xf0ecf8, 110]],
        ['oak', [0x90c878, 14]],
        ['crystal', [0xc0a0ff]],
      ],
      small: [
        ['statue', [0xe0dcf0]],
        ['crystal', [0xc0a0ff]],
        ['bush', [0x80c078]],
      ],
      deco: [
        ['tuft', [0x98d08c, 12], 4],
        ['flower', [0xfff4c0, 0x68a04c], 1.5],
      ],
      water: null,
      dense: 0.6,
      glow: 0xc0a0ff,
      abyss: 1,
    },
  });
  const tilesFor = (b) => ({
    g: { tex: b.g[0], args: b.g[1], side: b.side, lip: b.lip },
    p: { tex: b.p[0], args: b.p[1], side: b.side, lip: b.lip },
    w: { tex: 'dirt', args: [0x5a6a70, 20], side: b.side, water: 1 },
    l: { tex: 'lava', args: [0], side: b.side },
  });

  // ---------- a field: a winding walk with side pockets ----------
  M.field = (biome, seed, o = {}) => {
    const b = B[biome],
      R = G.rng(seed),
      len = o.len || 58,
      d = 34,
      m = blank(len, d, { biome, seed, tiles: tilesFor(b), mood: o.mood || b.mood, weather: b.weather, water: b.water });
    const dist = new Float32Array(len * d).fill(99);
    const carve = (cx, cz, r) => {
      for (let z = Math.floor(cz - r - 3); z <= cz + r + 3; z++)
        for (let x = Math.floor(cx - r - 3); x <= cx + r + 3; x++)
          if (inside(m, x, z)) {
            const v = Math.hypot(x + 0.5 - cx, (z + 0.5 - cz) * 1.1) - r;
            if (v < dist[idx(m, x, z)]) dist[idx(m, x, z)] = v;
          }
    };
    // main path
    const mid = [],
      z0 = 19;
    let z = z0;
    const f1 = R.range(0.1, 0.16),
      f2 = R.range(0.2, 0.3),
      p1 = R.range(0, 6),
      p2 = R.range(0, 6);
    for (let x = 4; x < len - 4; x++) {
      z = z0 + Math.sin(x * f1 + p1) * 3.1 + Math.sin(x * f2 + p2) * 1.5;
      z = G.clamp(z, 13.5, 24);
      mid.push([x + 0.5, z]);
      carve(x + 0.5, z, 1.9 + Math.sin(x * 0.5 + p1) * 0.5);
    }
    const zAt = (x) => mid[G.clamp(Math.floor(x) - 4, 0, mid.length - 1)][1];
    // clearings and pockets
    const pockets = [],
      n = o.pockets ?? 4;
    for (let i = 0; i < n; i++) {
      const x = 9 + ((len - 20) * (i + 0.5)) / n + R.range(-2, 2),
        up = i % 2 ? 1 : -1,
        c = zAt(x),
        zz = G.clamp(c + up * R.range(4.2, 6), 8.5, 27.5);
      for (let t = 0; t <= 1; t += 0.12) carve(x + Math.sin(t * 3) * 0.8, G.lerp(c, zz, t), 1.05);
      carve(x, zz, 1.9);
      pockets.push({ x: x + 0.5, z: zz });
    }
    const camp = { x: len - 17, z: zAt(len - 17) };
    if (o.camp !== false) carve(camp.x, camp.z - 0.6, 3.6);
    const boss = { x: len - 7.5, z: zAt(len - 7.5) };
    carve(boss.x, boss.z, 3.7);
    const start = { x: 5.5, z: zAt(5.5) };
    carve(start.x, start.z, 2.4);
    // heights and ground
    const hn = (x, zz) => Math.sin(x * 0.31 + p1) * Math.cos(zz * 0.37 + p2) + Math.sin(x * 0.13 - zz * 0.2 + p2) * 0.8;
    for (let zz = 0; zz < d; zz++)
      for (let x = 0; x < len; x++) {
        const i = idx(m, x, zz),
          v = dist[i],
          north = zz < zAt(x),
          e = hn(x, zz);
        if (v <= 0) {
          m.t[i] = v < -0.55 ? 'p' : 'g';
          m.h[i] = 0;
          if (v < -1.1 && R.chance(0.03)) m.t[i] = 'g';
          continue;
        }
        m.solid[i] = 1;
        let step = v < 1.3 ? 0.5 : v < 3 ? 1 : v < 6 ? 1.5 + (e > 0.4 ? 0.5 : 0) : 2 + (e > 0.2 ? 0.5 : 0) + (e > 1 ? 0.5 : 0);
        if (b.enclosed) step = north ? Math.min(b.enclosed, 0.9 + v * 1.1) : Math.max(-0.5, 0.5 - v * 0.4);
        else if (!north) step = v < 1.3 ? 0.5 : v < 4 ? 0.5 : 0;
        if (b.abyss && v > 1.6) {
          m.t[i] = null;
          m.h[i] = -6;
          continue;
        }
        m.h[i] = step;
        const wet = Math.sin(x * 0.21 + p2 * 3) + Math.sin(zz * 0.33 + p1) * 0.7;
        if ((b.water || b.lava) && !(b.enclosed && north) && v > 0.7 && v < 9 && wet > 1.15 - (b.wet || 0) * 0.35) {
          m.t[i] = b.lava ? 'l' : 'w';
          m.h[i] = b.lava ? -0.25 : -0.9;
        }
        if (b.lava && v > 5 && !north) {
          m.t[i] = 'l';
          m.h[i] = -0.6;
        }
      }
    // a stream across the path with a bridge
    if (b.water && !b.enclosed && !b.abyss && R.chance(0.65)) {
      const bx = Math.round(len * R.range(0.34, 0.48));
      for (let zz = 0; zz < d; zz++) {
        const wx = bx + Math.round(Math.sin(zz * 0.4) * 1.2);
        for (let x = wx; x < wx + 3; x++) {
          const i = idx(m, x, zz),
            onPath = Math.abs(zz + 0.5 - zAt(x)) < 1.5;
          if (onPath || Math.abs(zz - Math.floor(zAt(bx + 1))) < 2) {
            m.t[i] = 'p';
            continue;
          }
          m.t[i] = 'w';
          m.h[i] = -0.9;
          m.solid[i] = 1;
        }
      }
      m.props.push({
        k: 'custom',
        x: bx + 1,
        z: zAt(bx + 1),
        fn: (mm, g, W) => {
          const zc = Math.floor(zAt(bx + 1));
          W.box(g, bx + 1.5, 0.02, zc + 0.5, 5, 0.12, 3.2, 'planks', [0xa87848]);
          for (const s of [-1.6, 1.6]) W.box(g, bx + 1.5, 0.12, zc + 0.5 + s, 5, 0.42, 0.14, 'planks', [0x8a5c38]);
        },
      });
      for (let x = bx - 1; x < bx + 5; x++) for (const s of [-2, 2]) block(m, x, Math.floor(zAt(bx + 1)) + s);
      m.bare = [bx - 1.6, bx + 4.6, zAt(bx + 1) - 2, zAt(bx + 1) + 2.4];
    }
    // trees and clutter on the banks
    const dens = b.dense || 1;
    for (let zz = 0; zz < d; zz++)
      for (let x = 0; x < len; x++) {
        const i = idx(m, x, zz),
          v = dist[i],
          t = m.t[i];
        if (!t || t === 'w' || t === 'l') continue;
        const north = zz < zAt(x),
          px = x + R.range(0.2, 0.8),
          pz = zz + R.range(0.2, 0.8);
        if (m.bare && x + 1 > m.bare[0] && x < m.bare[1] && zz + 1 > m.bare[2] && zz < m.bare[3]) continue;
        if (v > 0.9 && (north || v > 5.5)) {
          const pr = (v < 2.4 ? 0.11 : 0.17) * dens * (north ? 1 : 0.35);
          if (R.chance(pr)) {
            const [k, a] = R.pick(b.trees);
            m.props.push({
              k,
              a,
              x: px,
              z: pz,
              s: R.range(0.85, 1.2) * (north ? 1 : 0.8),
              flip: R.chance(0.5) && k !== 'banner',
              tone: R.range(0.92, 1.12),
            });
            if (k === 'crystal') m.lamps.push({ x: px, y: m.h[i] + 1, z: pz + 0.4, c: a[0], i: 5, r: 5, glow: 0 });
            continue;
          }
        }
        if (v > 0.2 && v < 3 && R.chance(0.075 * dens)) {
          const [k, a] = R.pick(b.small);
          if (k === 'torch' || (!north && (k === 'column' || k === 'statue' || k === 'banner'))) continue;
          m.props.push({
            k,
            a,
            x: px,
            z: pz,
            s: R.range(0.7, 1) * (k === 'shroom' ? 0.5 : 1),
            flip: R.chance(0.5),
            tone: R.range(0.85, 1.05),
          });
          if (k === 'crystal') m.lamps.push({ x: px, y: m.h[i] + 0.8, z: pz + 0.4, c: a[0], i: 4, r: 4.5, glow: 0 });
          continue;
        }
        if (t === 'g' || v > 0)
          for (const [k, a, n2] of b.deco)
            if (R.chance(n2 * 0.09))
              for (let q = 0; q < (k === 'tuft' ? 2 : 1); q++)
                m.props.push({
                  k,
                  a,
                  x: x + R.next(),
                  z: zz + R.next(),
                  s: R.range(0.75, 1.15),
                  flip: R.chance(0.5),
                  tone: R.range(0.85, 1.12),
                });
      }
    if (b.torch)
      for (let x = 6; x < len - 3; x += 6) {
        const zc = zAt(x);
        let zz = Math.floor(zc);
        while (zz > 0 && dist[idx(m, x, zz)] <= 0) zz--;
        m.props.push({ k: 'torch', x: x + 0.5, z: zz + 1.08, y: 0.95 });
        m.lamps.push({ x: x + 0.5, y: 2.2, z: zz + 1.3, c: b.glow, i: 9, r: 7, flick: 1 });
      }
    m.free = (x, zz) => inside(m, Math.floor(x), Math.floor(zz)) && !m.solid[idx(m, Math.floor(x), Math.floor(zz))];
    m.spots = {
      start,
      boss,
      camp,
      pockets,
      path: (t) => {
        const x = G.lerp(9, len - 22, t);
        return { x, z: zAt(x) };
      },
      exit: { x: len - 5, z: zAt(len - 5) },
    };
    m.name = b.name;
    return m;
  };

  // ---------- a town square with a street ----------
  const TOWN = (G.TOWN = {
    starter: {
      mood: 'day',
      style: 'timber',
      roofs: [0xb85840, 0xa84c3c, 0xc06c48],
      ground: ['grass', [0x6aa84c, 20]],
      lip: 0x6aa84c,
      road: ['cobble', [0xb8a890]],
      trees: [
        ['oak', [0x58983c, 1]],
        ['oak', [0x6cac48, 2]],
      ],
      flowers: 1,
      weather: 'leaves',
    },
    capital: {
      mood: 'day',
      style: 'stone',
      roofs: [0x4868a8, 0x40609c, 0x5878b8],
      ground: ['cobble', [0xa8a8b4, 9]],
      lip: null,
      road: ['cobble', [0xc4bcac, 11]],
      trees: [
        ['oak', [0x58983c, 3]],
        ['statue', [0xb8bcc8]],
      ],
      flowers: 1,
      castle: 1,
    },
    port: {
      mood: 'day',
      style: 'timber',
      roofs: [0x3c8c94, 0x4c9ca0, 0xb85840],
      ground: ['sand', [0xe8d4a4, 16]],
      lip: null,
      road: ['planks', [0xb08858]],
      trees: [
        ['palm', []],
        ['crate', []],
      ],
      sea: 1,
    },
    snow: {
      mood: 'snow',
      style: 'wood',
      roofs: [0xe4ecf8, 0xd4e0f0],
      ground: ['snow', [0xe8f0fa, 21]],
      lip: 0xf4f8ff,
      road: ['cobble', [0xa8b0c0, 12]],
      trees: [
        ['pine', [0x3c6c68, 2, true]],
        ['pine', [0x4a7c74, 9, true]],
      ],
      weather: 'snow',
    },
    desert: {
      mood: 'haze',
      style: 'sand',
      roofs: [0xc89c68],
      ground: ['sand', [0xe8c484, 17]],
      lip: null,
      road: ['sand', [0xd4a868, 18]],
      trees: [
        ['palm', []],
        ['palm', []],
      ],
      weather: 'sand',
    },
    demon: {
      mood: 'demon',
      style: 'dark',
      roofs: [0x5c3068, 0x4c2858],
      ground: ['cobble', [0x544c68, 13]],
      lip: null,
      road: ['cobble', [0x746484, 14]],
      trees: [
        ['dead', [0x4c3c4c]],
        ['crystal', [0xff70a0]],
      ],
      weather: 'embers',
    },
    elf: {
      mood: 'morning',
      style: 'wood',
      roofs: [0x5c8c4c, 0x6c9c54],
      ground: ['grass', [0x58984c, 22]],
      lip: 0x58984c,
      road: ['planks', [0xa88458, 9]],
      trees: [
        ['oak', [0x4c9450, 21]],
        ['oak', [0x60a858, 22]],
      ],
      flowers: 1,
      weather: 'motes',
      dense: 1,
    },
    east: {
      mood: 'day',
      style: 'wood',
      roofs: [0x505868, 0x485060],
      ground: ['grass', [0x78b058, 23]],
      lip: 0x78b058,
      road: ['cobble', [0xc8bca8, 15]],
      trees: [
        ['oak', [0xffc4dc, 11]],
        ['oak', [0xffd6e6, 12]],
      ],
      weather: 'petals',
    },
    academy: {
      mood: 'morning',
      style: 'stone',
      roofs: [0x3c5890, 0x34507c],
      ground: ['grass', [0x6cac50, 24]],
      lip: 0x6cac50,
      road: ['marble', [0xe0d8c8]],
      trees: [
        ['oak', [0x58983c, 1]],
        ['bush', [0x4c8c44]],
        ['statue', [0xc8ccd8]],
      ],
      flowers: 1,
      castle: 1,
      weather: 'leaves',
    },
    village: {
      mood: 'morning',
      style: 'wood',
      roofs: [0xc8a058, 0xb89048],
      ground: ['grass', [0x70ac50, 25]],
      lip: 0x70ac50,
      road: ['dirt', [0xc4a070, 22]],
      trees: [
        ['oak', [0x58983c, 1]],
        ['oak', [0x6cac48, 2]],
      ],
      weather: 'leaves',
      crops: 1,
    },
    ruinedTokyo: {
      mood: 'dusk',
      style: 'tokyo',
      roofs: [0x606878],
      ground: ['asphalt', [0x5c6070, 23]],
      lip: null,
      road: ['road', [0x50545f]],
      trees: [
        ['oak', [0x5c8c44, 26]],
        ['rock', [0x9098a0]],
        ['bush', [0x5c8c44]],
      ],
      weather: 'leaves',
    },
  });
  M.town = (kind, seed, o = {}) => {
    const k = TOWN[kind],
      R = G.rng(seed),
      w = 42,
      d = 32,
      m = blank(w, d, {
        seed,
        mood: o.mood || k.mood,
        weather: k.weather,
        water: 'blue',
        tiles: {
          g: { tex: k.ground[0], args: k.ground[1], side: ['cliff', 0x9a7a5c], lip: k.lip },
          p: { tex: k.road[0], args: k.road[1], side: ['cliff', 0x8a7a6c] },
          w: { tex: 'dirt', args: [0x5a6a70, 20], water: 1 },
          f: { tex: 'dirt', args: [0x7c5838, 24] },
        },
      });
    const street = 17;
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++) {
        const i = idx(m, x, z);
        if (Math.abs(z - street) < 2 || Math.hypot(x - 21, (z - street) * 1.25) < 5.6 || (Math.abs(x - 21) < 2 && z < street && z > 5))
          m.t[i] = 'p';
        if (z < 6) {
          m.h[i] = z < 3 ? 1 : 0.5;
          m.solid[i] = 1;
        }
        if (z > 23) {
          m.solid[i] = 1;
          m.h[i] = z > 25 ? (k.sea ? -0.9 : -0.5) : 0;
          if (k.sea && z > 25) m.t[i] = 'w';
        }
        if (x < 1 || x > w - 2) m.solid[i] = 1;
      }
    const spots = { doors: [], npc: [] };
    // back row
    const row = [];
    let x = 3.2;
    while (x < w - 4) {
      const hw = R.pick([4, 4.5, 5, 3.6]);
      if (x + hw > 18.4 && x < 23.6) {
        x = 23.8;
        continue;
      }
      if (x + hw > w - 2) break;
      row.push([x + hw / 2, hw]);
      x += hw + R.range(0.7, 1.6);
    }
    const signs = [
      [0xd04040, 'guild'],
      [0x4080d0, 'inn'],
      [0x50a050, 'shop'],
      [0xe0a030, 'smith'],
    ];
    row.forEach(([cx, hw], i) => {
      const hh = R.pick([2.6, 3.8, 3.8, 3]),
        dd = R.range(2.8, 3.8),
        z = 12.4 + (i % 2) * 0.5,
        s = signs[i];
      m.props.push({
        k: 'house',
        x: cx,
        z,
        w: hw,
        d: dd,
        h: hh,
        style: k.style,
        roof: R.pick(k.roofs),
        seed: (seed + i * 7) % 97,
        sign: s && s[0],
        flowers: k.flowers,
      });
      block(m, Math.floor(cx - hw / 2), Math.floor(z - dd), Math.ceil(hw) + 1, Math.ceil(dd));
      spots.doors.push({ x: cx, z: z + 0.7, kind: s?.[1] || 'home' });
      if (R.chance(0.7)) {
        const px = cx + (R.chance(0.5) ? -1 : 1) * (hw / 2 - 0.4);
        m.props.push({ k: R.pick(['barrel', 'crate', 'plant']), x: px, z: z + 0.45 });
        block(m, px, z + 0.45);
      }
    });
    if (k.castle) {
      for (const [cx, cw, ch] of [
        [21, 9, 6],
        [15.5, 3, 8],
        [26.5, 3, 8],
      ])
        m.props.push(
          cw > 5
            ? { k: 'wall', x: cx, z: 4, w: cw, h: ch, d: 2, c: kind === 'academy' ? 0xc8c0b4 : 0xb0b0c0 }
            : { k: 'tower', x: cx, z: 4.6, w: cw, h: ch, c: kind === 'academy' ? 0xc8c0b4 : 0xb0b0c0, roof: k.roofs[0] },
        );
    }
    // back trees
    for (let i = 0; i < (k.dense ? 46 : 30); i++) {
      const [q, a] = R.pick(k.trees);
      const xx = R.range(0, w),
        zz = R.range(0.3, 7.2);
      if (k.castle && Math.abs(xx - 21) < 8) continue;
      m.props.push({ k: q, a, x: xx, z: zz, s: R.range(0.9, 1.25), flip: R.chance(0.5), tone: R.range(0.8, 1.05) });
    }
    // middle of the square
    if (o.center !== 'none') {
      const c = o.center || (kind === 'ruinedTokyo' ? 'vending' : null) || R.pick(['fountain', 'fountain', 'well', 'statue']);
      m.props.push({ k: c, x: 21, z: street + 0.3, a: c === 'statue' ? [0xb8bcc8] : undefined });
      block(m, 19.8, street - 0.7, 2.6, 1.7);
    }
    for (const [sx, c] of [
      [14.5, 0xd04848],
      [27.5, 0x4878c0],
    ])
      if (kind !== 'ruinedTokyo' && R.chance(0.85)) {
        const sz = 14.9;
        m.props.push({ k: 'stall', a: [c], x: sx, z: sz });
        block(m, sx - 1.5, sz - 0.7, 3, 1);
        spots.stall = { x: sx, z: sz - 0.45, front: sz + 0.9 };
      }
    for (const lx of [8.5, 17, 25, 33.5]) {
      M.lamp(m, lx, 14.6 + (lx === 17 || lx === 25 ? 0.6 : 0));
      M.lamp(m, lx + 1, 22.6);
    }
    // front edge
    for (let i = 1; i < w - 1; i += 2) {
      if (R.chance(0.68)) m.props.push({ k: 'fence', a: [k.style === 'dark' ? 0x5c5068 : 0x9a7048], x: i + 0.5, z: 23.4 });
      else m.props.push({ k: R.pick(['bush', 'bush', 'barrel', 'crate']), x: i + 0.5, z: 23.3 });
    }
    for (let z = 0; z < d; z++)
      for (let xx = 0; xx < w; xx++) {
        const i = idx(m, xx, z);
        if (m.t[i] !== 'g' || k.ground[0] !== 'grass') continue;
        if (R.chance(0.5))
          m.props.push({
            k: 'tuft',
            a: [k.ground[1][0], 14],
            x: xx + R.next(),
            z: z + R.next(),
            s: R.range(0.7, 1.1),
            tone: R.range(0.9, 1.15),
          });
        if (R.chance(k.flowers ? 0.16 : 0.05))
          m.props.push({ k: 'flower', a: [R.pick([0xfff4f0, 0xf4c040, 0xe07098]), 0x5c9c40], x: xx + R.next(), z: z + R.next() });
      }
    if (k.crops)
      for (let q = 0; q < 2; q++)
        for (let z = 19; z < 23; z++)
          for (let xx = 0; xx < 7; xx++) {
            const X = q ? 32 + xx : 3 + xx;
            m.t[idx(m, X, z)] = 'f';
            m.props.push({ k: 'tuft', a: [q ? 0xd8b848 : 0x78b040, 30], x: X + 0.5, z: z + 0.7, s: 1.3 });
          }
    m.free = (a, b) => inside(m, Math.floor(a), Math.floor(b)) && !m.solid[idx(m, Math.floor(a), Math.floor(b))];
    for (const [a, b] of [
      [10, 16],
      [31, 16],
      [16, 20.4],
      [26.4, 20],
      [6, 19],
      [36, 18],
      [12, 21],
      [29, 21.4],
    ])
      spots.npc.push({ x: a + 0.5, z: b });
    m.spots = {
      ...spots,
      start: { x: 5, z: street + 0.5 },
      square: { x: 22.5, z: 19.9 },
      left: { x: 19.4, z: 18.7 },
      right: { x: 25.3, z: 19.6 },
      exit: { x: w - 2.5, z: street + 0.5 },
      north: { x: 21, z: 9 },
    };
    m.name = kind;
    m.town = kind;
    return m;
  };

  // ---------- rooms ----------
  const room = (w, d, floor, wall, o = {}) => {
    const m = blank(w, d, {
      mood: 'hall',
      rays: 0,
      tiles: {
        g: { tex: floor[0], args: floor[1], side: wall },
        p: { tex: (o.rug || ['carpet', [0xa82840]])[0], args: (o.rug || ['carpet', [0xa82840]])[1], side: wall },
        x: { tex: o.cap ? o.cap[0] : 'plaster', args: o.cap ? o.cap[1] : [0x2c2438], side: wall },
      },
      ...o,
    });
    const wh = o.wallH || 4;
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++)
        if (z < 3 || x < 1 || x >= w - 1) {
          const i = idx(m, x, z);
          m.t[i] = 'x';
          m.h[i] = z < 3 ? wh : x < 1 || x >= w - 1 ? wh * (z < 5 ? 1 : 0.35) : 0;
          m.solid[i] = 1;
        } else if (z >= d - 2) m.solid[idx(m, x, z)] = 1;
    m.free = (a, b) => inside(m, Math.floor(a), Math.floor(b)) && !m.solid[idx(m, Math.floor(a), Math.floor(b))];
    return m;
  };
  M.throne = (seed, o = {}) => {
    const dark = o.dark,
      m = room(24, 20, dark ? ['metal', [0x4c4464, 3]] : ['marble', [0xe4dcd0]], dark ? ['brick', 0x4c4060] : ['brick', 0xb8b0b8], {
        mood: dark ? 'demon' : 'hall',
        weather: dark ? 'embers' : 'motes',
        rug: ['carpet', [dark ? 0x6c1838 : 0xa82840]],
        seed,
      });
    for (let z = 3; z < 20; z++) for (let x = 10; x < 14; x++) m.t[idx(m, x, z)] = 'p';
    for (let z = 3; z < 6; z++) for (let x = 7; x < 17; x++) m.h[idx(m, x, z)] = 0.5;
    m.props.push({ k: 'throne', x: 12, z: 4.2, y: 0.5 });
    for (const x of [5, 19])
      for (const z of [6, 10, 14]) {
        m.props.push({ k: 'column', a: [dark ? 0x5c5078 : 0xe0dce8, 120], x, z });
        block(m, x - 0.5, z - 0.5);
        M.lamp(m, x + (x < 12 ? 1.4 : -1.4), z + 0.6, { k: 'torch', y: 1.3, c: dark ? 0xff5070 : 0xffb060, flick: 1, i: 7, r: 6 });
      }
    for (const x of [3.5, 8, 16, 20.5]) m.props.push({ k: 'window', x, z: 3, w: 1.1, h: 2.1, c: dark ? 0xff6080 : 0xfff0c0 });
    for (const x of [5.8, 18.2]) m.props.push({ k: 'banner', a: [dark ? 0x6c1838 : 0x3050a0], x, z: 3.05, y: 1.4 });
    m.spots = {
      throne: { x: 12, z: 5.2 },
      start: { x: 12, z: 15 },
      center: { x: 12, z: 9.5 },
      left: { x: 8.5, z: 8.5 },
      right: { x: 15.5, z: 8.5 },
    };
    m.name = dark ? "demon lord's hall" : 'throne room';
    return m;
  };
  M.inn = (seed, o = {}) => {
    const m = room(20, 17, ['planks', [0xa87848, 8]], ['planks', 0x8a5c3c], {
      mood: 'inn',
      weather: 'motes',
      wallH: 3.2,
      rug: ['carpet', [0x3c6c54]],
      seed,
    });
    for (let z = 9; z < 13; z++) for (let x = 7; x < 13; x++) m.t[idx(m, x, z)] = 'p';
    m.props.push({ k: 'block', x: 14.5, z: 5.6, w: 6, h: 1.05, d: 0.9, kind: 'planks', c: 0x9a6438, tc: 0xc89058, top: 'planks' });
    block(m, 11, 4, 8, 2);
    for (const x of [12.5, 14.5, 16.5]) m.props.push({ k: 'bookshelf', x, z: 3.1 });
    for (const [x, z] of [
      [4.5, 7.5],
      [4.5, 12],
      [15, 10.5],
    ]) {
      m.props.push({ k: 'table', x, z });
      block(m, x - 1, z - 0.6, 2, 1);
    }
    m.props.push({ k: 'block', x: 7.5, z: 3.6, w: 2.4, h: 2.6, d: 0.7, kind: 'brick', c: 0x8c7c78 });
    m.props.push({
      k: 'custom',
      x: 7.5,
      z: 4,
      fn: (mm, g, W) => {
        const f = W.creature(G.ART.fire(0), 7.5, 3.75, 'r', { map: mm, glow: 1.3, noShade: 1, squash: 0.12, speed: 4, y: 0 });
        f.s = 0.85;
      },
    });
    m.lamps.push({ x: 7.5, y: 1, z: 4.6, c: 0xff9040, i: 14, r: 9, flick: 1 });
    block(m, 6, 3, 3, 2);
    for (const x of [2.5, 17.5]) M.lamp(m, x, 6, { y: 1.6, k: 'torch', flick: 1, i: 7 });
    for (const x of [3.4, 10.4]) m.props.push({ k: 'window', x, z: 3, w: 1, h: 1.2, y: 1.3, c: 0x90b0ff });
    for (const [x, z] of [
      [1.6, 13],
      [18.3, 13],
    ])
      m.props.push({ k: 'plant', x, z });
    for (const x of [17.7, 18.4]) m.props.push({ k: 'barrel', x, z: 8 });
    m.spots = {
      start: { x: 10, z: 13 },
      counter: { x: 14.5, z: 4.6 },
      front: { x: 14.5, z: 6.8 },
      center: { x: 10, z: 10.5 },
      table: { x: 4.5, z: 9 },
      left: { x: 7, z: 9 },
      right: { x: 13, z: 9 },
    };
    m.name = 'inn';
    return m;
  };
  M.classroom = (seed) => {
    const m = room(20, 17, ['planks', [0xc89c68, 9]], ['plaster', 0xd8dcd0], { mood: 'dusk', weather: 'motes', wallH: 3.6, seed });
    m.props.push({ k: 'block', x: 10, z: 3.2, y: 1, w: 9, h: 1.7, d: 0.15, kind: 'plaster', c: 0x2c5c48 });
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 6; c++) {
        const x = 3.5 + c * 2.6,
          z = 7.5 + r * 2.2;
        m.props.push({ k: 'desk', x, z });
        block(m, x - 0.5, z - 0.4);
      }
    for (const x of [2.6, 17.4]) m.props.push({ k: 'window', x, z: 3, w: 1.6, h: 1.8, y: 1.2, c: 0xffb070 });
    m.spots = { start: { x: 10, z: 13 }, center: { x: 10, z: 5.6 }, left: { x: 7, z: 5.6 }, right: { x: 13, z: 5.6 } };
    m.name = 'classroom';
    return m;
  };
  M.hall = (seed) => {
    // academy hall or ballroom
    const m = room(24, 19, ['marble', [0xf0e4d0, 4]], ['plaster', 0xe0d0c0], {
      mood: 'hall',
      weather: 'motes',
      rug: ['carpet', [0x3c4c98]],
      seed,
      wallH: 4.4,
    });
    for (let z = 3; z < 17; z++) for (let x = 0; x < 24; x++) if (Math.hypot(x - 11.5, (z - 10) * 1.2) < 5) m.t[idx(m, x, z)] = 'p';
    for (const x of [3, 7, 17, 21]) (m.props.push({ k: 'column', a: [0xf0e8dc, 120], x, z: 4.2 }), block(m, x - 0.5, 3.5));
    for (const x of [5, 9.5, 14.5, 19]) m.props.push({ k: 'window', x, z: 3, w: 1.4, h: 2.6, y: 1, c: 0xffe8c0 });
    for (const x of [2.5, 21.5])
      for (const z of [8, 13]) {
        m.props.push({ k: 'plant', x, z });
        M.lamp(m, x, z + 1.6, { i: 7 });
      }
    for (const x of [4.4, 19.6]) {
      m.props.push({ k: 'table', x, z: 7 });
      block(m, x - 1, 6.4, 2, 1);
    }
    m.spots = { start: { x: 12, z: 14.5 }, center: { x: 12, z: 9 }, left: { x: 8.5, z: 9 }, right: { x: 15.5, z: 9 } };
    m.name = 'great hall';
    return m;
  };
  M.library = (seed) => {
    const m = room(20, 17, ['planks', [0x8a5c40, 10]], ['brick', 0x6c6078], {
      mood: 'inn',
      weather: 'motes',
      wallH: 4,
      rug: ['carpet', [0x4c3878]],
      seed,
    });
    for (let z = 6; z < 15; z++) for (let x = 8; x < 12; x++) m.t[idx(m, x, z)] = 'p';
    for (let x = 2; x < 19; x += 2.1) if (Math.abs(x - 10) > 1) m.props.push({ k: 'bookshelf', x, z: 3.1 });
    for (const x of [3.2, 5.4, 14.6, 16.8])
      for (const z of [8, 11.5]) {
        m.props.push({ k: 'bookshelf', x, z });
        block(m, x - 1, z - 0.6, 2, 1);
      }
    m.props.push({ k: 'table', x: 10, z: 7 });
    block(m, 9, 6.4, 2, 1);
    m.props.push({ k: 'window', x: 10, z: 3, w: 1.6, h: 2.6, y: 0.8, c: 0xb0c8ff });
    for (const x of [7.2, 12.8]) M.lamp(m, x, 6, { i: 10 });
    m.spots = { start: { x: 10, z: 13.5 }, center: { x: 10, z: 9 }, left: { x: 8.5, z: 9.4 }, right: { x: 11.8, z: 9.4 } };
    m.name = 'library';
    return m;
  };
  M.cell = (seed) => {
    const m = room(16, 14, ['cobble', [0x5c5c70, 7]], ['brick', 0x504c64], { mood: 'cave', weather: null, wallH: 3.6, seed });
    m.props.push(
      { k: 'bed', x: 3.4, z: 6 },
      { k: 'barrel', x: 13.5, z: 5 },
      { k: 'bone', x: 12, z: 8 },
      { k: 'window', x: 8, z: 3, w: 0.8, h: 0.9, y: 2, c: 0x90b0ff },
    );
    block(m, 2, 4, 2, 2);
    for (let i = 0; i < 14; i++) m.props.push({ k: 'block', x: 1.5 + i, z: 10.6, w: 0.1, h: 2.4, d: 0.1, kind: 'metal', c: 0x70748c });
    M.lamp(m, 12.4, 4.4, { k: 'torch', y: 1.6, flick: 1 });
    m.spots = { start: { x: 8, z: 7.4 }, center: { x: 8, z: 7 }, left: { x: 5.8, z: 7.4 }, right: { x: 10.4, z: 7.4 } };
    m.name = 'cell';
    return m;
  };
  M.white = (seed) => {
    // the place between lives
    const m = blank(26, 22, {
      mood: 'void',
      weather: 'motes',
      rays: 0,
      seed,
      tiles: {
        g: { tex: 'cloud', args: [0xf0ecff], side: ['cloud', 0xd8d0f8] },
        p: { tex: 'marble', args: [0xf4f0ff], side: ['marble', 0xd8d0f0] },
      },
    });
    for (let z = 0; z < 22; z++)
      for (let x = 0; x < 26; x++) {
        const i = idx(m, x, z),
          r = Math.hypot(x - 12.5, (z - 11) * 1.25);
        if (r < 6.4) {
          m.t[i] = 'p';
          m.h[i] = 0.5;
        } else {
          m.h[i] = Math.sin(x * 0.6) * Math.cos(z * 0.5) > 0.3 ? 0 : -0.5;
          m.solid[i] = 1;
        }
      }
    m.props.push({ k: 'rune', x: 13, z: 11.5, s: 7, c: 0xb8a0ff }, { k: 'desk', x: 13, z: 8.6, s: 1.5 });
    for (const [x, z] of [
      [8, 7.4],
      [18, 7.4],
      [7, 12],
      [19, 12],
    ]) {
      m.props.push({ k: 'column', a: [0xf4f0ff, 110], x, z, y: 0.5 });
      block(m, x - 0.5, z - 0.5);
    }
    block(m, 12, 8, 2, 1);
    m.free = (a, b) => inside(m, Math.floor(a), Math.floor(b)) && !m.solid[idx(m, Math.floor(a), Math.floor(b))];
    m.spots = {
      start: { x: 13, z: 14 },
      goddess: { x: 13, z: 7.8 },
      center: { x: 13, z: 11 },
      left: { x: 10, z: 11 },
      right: { x: 16, z: 11 },
    };
    m.name = 'the place between';
    return m;
  };
  M.tokyo = (seed) => {
    // the last night on Earth
    const R = G.rng(seed),
      w = 52,
      d = 30,
      m = blank(w, d, {
        mood: 'tokyo',
        weather: R.chance(0.6) ? 'rain' : null,
        seed,
        tiles: {
          g: { tex: 'brick', args: [0x8088a0, 3, 12, 24], side: ['plaster', 0x6c7084] },
          p: { tex: 'road', args: [0x4c5064], side: ['plaster', 0x5c6074] },
          a: { tex: 'asphalt', args: [0x4c5064, 21], side: ['plaster', 0x5c6074] },
          z: { tex: 'zebra', args: [0x4c5064] },
        },
      });
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++) {
        const i = idx(m, x, z);
        m.h[i] = 0.2;
        if (z >= 17 && z < 22) {
          m.h[i] = 0;
          m.t[i] = z === 19 ? 'p' : 'a';
          if (x >= 25 && x < 28) m.t[i] = 'z';
        }
        if (z < 12 || z > 24 || x < 2 || x > w - 3) m.solid[i] = 1;
      }
    let x = 1;
    let n = 0;
    while (x < w - 3) {
      const hw = R.pick([5, 6, 7]);
      const shop = n === 2 || n === 5;
      m.props.push({
        k: 'house',
        x: x + hw / 2,
        z: 12,
        w: hw,
        d: 5,
        h: shop ? 4.2 : R.pick([6, 7.5, 9]),
        style: 'tokyo',
        seed: R.int(1, 60),
        shop,
        wall: R.pick([0x787c90, 0x8c8490, 0x6c7488]),
      });
      if (shop) m.lamps.push({ x: x + hw / 2, y: 1.6, z: 13.6, c: 0xc8e0ff, i: 9, r: 9 });
      x += hw + 0.3;
      n++;
    }
    for (const lx of [6, 15, 24, 33, 42, 49]) {
      m.props.push({ k: 'streetlamp', x: lx, z: 16.4 });
      m.lamps.push({ x: lx + 0.7, y: 4.4, z: 16.8, c: 0xffe0b0, i: 22, r: 10 });
      block(m, lx, 16);
    }
    for (const lx of [10, 29, 46]) {
      m.props.push({ k: 'pole', x: lx, z: 24.6 });
    }
    for (const lx of [4, 20, 38]) m.props.push({ k: 'bush', a: [0x406858], x: lx, z: 15.2 });
    m.free = (a, b) => inside(m, Math.floor(a), Math.floor(b)) && !m.solid[idx(m, Math.floor(a), Math.floor(b))];
    m.spots = { start: { x: 6, z: 14.6 }, road: { x: 26.5, z: 19.5 }, cross: { x: 26.5, z: 15.4 } };
    m.name = 'home, more or less';
    return m;
  };
  M.road = (biome, seed) => {
    const m = M.field(biome, seed, { len: 30, pockets: 0, camp: false });
    m.spots.center = { x: 14, z: m.spots.path(0.5).z };
    const c = G.lerp(9, 8, 0.5);
    void c;
    const p = { x: 15, z: 19 };
    let bz = 19,
      best = -99;
    for (let z = 12; z < 26; z++) {
      let r = 0;
      while (m.free(15, z + r) && m.free(15, z - r) && r < 6) r++;
      if (r > best) {
        best = r;
        bz = z;
      }
    }
    p.z = bz;
    m.spots.center = p;
    m.spots.left = { x: p.x - 2.6, z: p.z };
    m.spots.right = { x: p.x + 2.6, z: p.z };
    m.spots.start = { x: p.x - 5, z: p.z };
    return m;
  };

  // ---------- where fights happen ----------
  M.arena = (biome, seed, o = {}) => {
    const b = B[biome] || B.meadow,
      R = G.rng(seed),
      w = 34,
      d = 26,
      m = blank(w, d, { seed, biome, tiles: tilesFor(b), mood: o.mood || b.mood, weather: b.weather, water: b.water });
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++) {
        const i = idx(m, x, z),
          back = 9 - z + Math.sin(x * 0.7 + seed) * 0.9,
          front = z - 20;
        m.h[i] = 0;
        if (Math.hypot((x - 17) * 0.62, z - 14.5) < 4.7 + Math.sin(x * 1.3) * 0.3) m.t[i] = 'p';
        if (b.abyss && (Math.abs(x - 17) > 11 || z < 7 || z > 20)) {
          m.t[i] = null;
          continue;
        }
        if (back > 0)
          m.h[i] = b.enclosed ? Math.min(5, 1 + back * 1.3) : back > 4.4 ? 2.5 : back > 2.2 ? 1.5 : 0.5 + (Math.sin(x) > 0.6 ? 0.5 : 0);
        if (front > 0) m.h[i] = -0.5;
        if (b.lava && (front > 0 || (Math.abs(x - 17) > 12 && z > 9))) {
          m.t[i] = 'l';
          m.h[i] = -0.4;
        }
        if (b.water && !b.enclosed && b.wet && x > 27 && z > 8) {
          m.t[i] = 'w';
          m.h[i] = -0.9;
        }
        const t = m.t[i];
        if (t !== 'g') continue;
        const px = x + R.next(),
          pz = z + R.next();
        if (back > 0.4 && R.chance(0.2 * (b.dense || 1))) {
          const [k, a] = R.pick(b.trees);
          m.props.push({ k, a, x: px, z: pz, s: R.range(0.9, 1.25), flip: R.chance(0.5), tone: R.range(0.8, 1.05) });
          if (k === 'crystal') m.lamps.push({ x: px, y: m.h[i] + 1, z: pz + 0.4, c: a[0], i: 6, r: 6, glow: 0 });
        } else if (back > -1.5 && R.chance(0.08)) {
          const [k, a] = R.pick(b.small);
          if (k !== 'torch') m.props.push({ k, a, x: px, z: pz, s: 0.9, tone: 0.95 });
        } else
          for (const [k, a, n] of b.deco)
            if (R.chance(n * 0.09))
              m.props.push({ k, a, x: px, z: pz, s: R.range(0.8, 1.1), tone: R.range(0.85, 1.1), flip: R.chance(0.5) });
      }
    if (b.torch || b.enclosed)
      for (const x of [8, 14, 20, 26]) {
        m.props.push({ k: 'torch', x, z: 9.6, y: 0.8 });
        m.lamps.push({ x, y: 2.2, z: 10.2, c: b.torch ? b.glow : 0x80b0ff, i: 10, r: 9, flick: 1 });
      }
    if (b.mood === 'night') {
      m.lamps.push({ x: 12, y: 3, z: 12, c: 0x80a0ff, i: 8, r: 11, glow: 0 }, { x: 22, y: 3, z: 12, c: 0x80a0ff, i: 8, r: 11, glow: 0 });
    }
    if (G.MOOD[m.mood]?.lamps)
      m.lamps.push(
        { x: 13, y: 3.2, z: 15.6, c: 0xfff0e0, i: 13, r: 9, glow: 0 },
        { x: 21, y: 3.2, z: 15.8, c: 0xfff0e0, i: 15, r: 9, glow: 0 },
      );
    m.rays = 3;
    return m;
  };
  // Places a story can ask for by name.
  M.byName = (name, seed) => {
    const [a, b] = name.split(':');
    if (a === 'town') return M.town(b || 'starter', seed);
    if (a === 'field') return M.field(b || 'meadow', seed);
    if (a === 'road') return M.road(b || 'meadow', seed);
    if (a === 'dark') return M.throne(seed, { dark: true });
    return M[a](seed);
  };
})();
