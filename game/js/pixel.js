// Pixel art, drawn by code. A Px is a small grid of 0xRRGGBB numbers, -1 where empty.
(() => {
  const { clamp } = G;

  // ---------- colour ----------
  const toHsl = (c) => {
    const r = (c >> 16) / 255,
      g = ((c >> 8) & 255) / 255,
      b = (c & 255) / 255;
    const mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      l = (mx + mn) / 2,
      d = mx - mn;
    if (!d) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  };
  const toRgb = (h, s, l) => {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 1);
    l = clamp(l, 0, 1);
    const c = (1 - Math.abs(2 * l - 1)) * s,
      x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
      m = l - c / 2;
    const [r, g, b] = [
      [c, x, 0],
      [x, c, 0],
      [0, c, x],
      [0, x, c],
      [x, 0, c],
      [c, 0, x],
    ][Math.floor(h / 60) % 6];
    const q = (v) => Math.round((v + m) * 255);
    return (q(r) << 16) | (q(g) << 8) | q(b);
  };
  // Shadows drift towards violet, highlights towards yellow.
  const toward = (h, target, amount) => {
    const d = ((target - h + 540) % 360) - 180;
    return h + clamp(d, -amount, amount);
  };
  const ramps = new Map();
  const ramp = (c) => {
    if (Array.isArray(c)) return c;
    if (ramps.has(c)) return ramps.get(c);
    const [h, s0, l] = toHsl(c);
    const s = l > 0.8 ? s0 * 0.4 : s0; // near-white keeps soft grey shadows
    const r = [
      toRgb(toward(h, 255, 34), s * 0.9 + 0.06, l * 0.26),
      toRgb(toward(h, 255, 22), s * 0.95 + 0.03, l * 0.56),
      toRgb(toward(h, 255, 9), s, l * 0.79),
      c,
      toRgb(toward(h, 55, 12), s * 0.95, l + (1 - l) * 0.34),
      toRgb(toward(h, 55, 18), s * 0.8, l + (1 - l) * 0.68),
    ];
    ramps.set(c, r);
    return r;
  };
  const mix = (a, b, t) => {
    const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    return (f(16) << 16) | (f(8) << 8) | f(0);
  };

  // ---------- drawing ----------
  class Px {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.d = new Int32Array(w * h).fill(-1);
    }
    get(x, y) {
      return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x];
    }
    set(x, y, c) {
      x |= 0;
      y |= 0;
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    }
    rect(x, y, w, h, c) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    }
    // Rows of given widths around a centre line, shaded like a rounded thing lit from the upper left.
    rows(cx, y0, widths, col, o = {}) {
      const r = ramp(col),
        n = widths.length,
        lx = o.lx ?? 0.34,
        ly = o.ly ?? 0.22,
        base = o.base ?? 3.35,
        fall = o.fall ?? 2.5;
      widths.forEach((w, j) => {
        const x0 = Math.round(cx - w / 2) + (o.shift ? o.shift[j] || 0 : 0);
        for (let i = 0; i < w; i++) {
          const u = (i + 0.5) / w - lx,
            v = (j + 0.5) / n - ly;
          const t = base - Math.sqrt(u * u * (o.ux ?? 1.5) + v * v * (o.vy ?? 0.7)) * fall;
          this.set(x0 + i, y0 + j, r[clamp(Math.round(t), 1, o.max ?? 4)]);
        }
      });
    }
    ell(cx, cy, rx, ry, col, o = {}) {
      const r = ramp(col);
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
        for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
          const u = (x - cx) / rx,
            v = (y - cy) / ry;
          if (u * u + v * v > 1) continue;
          const d = Math.hypot(u + 0.38, v + 0.45);
          this.set(x, y, r[clamp(Math.round((o.base ?? 4.1) - d * (o.fall ?? 1.75)), 1, o.max ?? 4)]);
        }
    }
    poly(pts, col, o = {}) {
      const r = ramp(col),
        xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      for (let y = Math.floor(y0); y <= y1; y++)
        for (let x = Math.floor(x0); x <= x1; x++) {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [ax, ay] = pts[i],
              [bx, by] = pts[j];
            if (ay > y + 0.5 !== by > y + 0.5 && x + 0.5 < ((bx - ax) * (y + 0.5 - ay)) / (by - ay) + ax) inside = !inside;
          }
          if (!inside) continue;
          const u = (x - x0) / (x1 - x0 || 1),
            v = (y - y0) / (y1 - y0 || 1);
          this.set(x, y, o.flat != null ? r[o.flat] : r[clamp(Math.round((o.base ?? 4) - u * (o.ux ?? 1.2) - v * (o.vy ?? 1.6)), 1, 4)]);
        }
    }
    line(x0, y0, x1, y1, c, w = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n),
          y = Math.round(y0 + ((y1 - y0) * i) / n);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) this.set(x + a - (w >> 1), y + b - (w >> 1), c);
      }
    }
    // Dark edge around everything, tinted by whatever it touches.
    outline(strength = 0.3) {
      const src = this.d.slice(),
        at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : src[y * this.w + x]);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          if (at(x, y) !== -1) continue;
          const n = [at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)].find((c) => c !== -1);
          if (n !== undefined) this.d[y * this.w + x] = mix(0x140c1e, n, strength);
        }
      return this;
    }
    blit(src, dx, dy, flip) {
      for (let y = 0; y < src.h; y++)
        for (let x = 0; x < src.w; x++) {
          const c = src.d[y * src.w + x];
          if (c !== -1) this.set(dx + (flip ? src.w - 1 - x : x), dy + y, c);
        }
    }
    canvas(scale = 1) {
      const cv = document.createElement('canvas');
      cv.width = this.w;
      cv.height = this.h;
      const ctx = cv.getContext('2d'),
        im = ctx.createImageData(this.w, this.h);
      for (let i = 0; i < this.d.length; i++) {
        const c = this.d[i];
        if (c === -1) continue;
        im.data[i * 4] = c >> 16;
        im.data[i * 4 + 1] = (c >> 8) & 255;
        im.data[i * 4 + 2] = c & 255;
        im.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(im, 0, 0);
      if (scale === 1) return cv;
      const big = document.createElement('canvas');
      big.width = this.w * scale;
      big.height = this.h * scale;
      const b = big.getContext('2d');
      b.imageSmoothingEnabled = false;
      b.drawImage(cv, 0, 0, big.width, big.height);
      return big;
    }
  }
  G.Px = Px;
  G.color = { ramp, mix, toHsl, toRgb };

  // ---------- people ----------
  // 48x52 frames, feet at y=48, body centred on x=24.
  const FW = 48,
    FH = 52,
    CX = 24,
    FOOT = 48;
  const FRAMES = ['d0', 'd1', 'd2', 's0', 's1', 's2', 'u0', 'u1', 'u2', 'ready', 'atk', 'cast', 'hurt', 'ko', 'win'];
  G.FRAME = { FW, FH, FOOT, names: FRAMES, index: Object.fromEntries(FRAMES.map((n, i) => [n, i])) };

  // Hair. top: contour bumps, bang: fringe length per column (14), lock: side lock end, back: how far it falls behind.
  const HAIR = {
    short: { bump: [0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0], bang: [7, 5, 6, 4, 5, 3, 4, 5, 3, 4, 5, 4, 6, 7], lock: 5, back: 1 },
    spiky: { bump: [1, 3, 1, 4, 2, 5, 2, 4, 1, 5, 2, 3, 1, 1], bang: [8, 5, 7, 4, 6, 3, 5, 3, 6, 4, 5, 3, 6, 8], lock: 6, back: 2 },
    neat: { bump: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0], bang: [6, 5, 4, 4, 3, 3, 2, 2, 3, 4, 5, 5, 6, 6], lock: 4, back: 0 },
    messy: { bump: [2, 1, 3, 1, 2, 0, 3, 1, 2, 3, 0, 2, 1, 2], bang: [8, 7, 5, 7, 6, 4, 6, 5, 7, 4, 6, 5, 7, 8], lock: 7, back: 3 },
    bob: { bump: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0], bang: [7, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 7], lock: 11, back: 5, vol: 1 },
    long: {
      bump: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      bang: [8, 6, 4, 5, 3, 4, 3, 2, 4, 3, 5, 4, 6, 8],
      lock: 13,
      back: 17,
      vol: 1,
    },
    hime: {
      bump: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      bang: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
      lock: 14,
      back: 19,
      vol: 1,
    },
    wavy: {
      bump: [1, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 1, 1],
      bang: [8, 7, 5, 6, 4, 5, 3, 3, 5, 4, 6, 5, 7, 8],
      lock: 14,
      back: 15,
      vol: 2,
    },
    twin: {
      bump: [0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0],
      bang: [7, 5, 6, 4, 5, 4, 3, 4, 3, 5, 4, 5, 6, 7],
      lock: 9,
      back: 1,
      tie: 'twin',
    },
    pony: {
      bump: [0, 0, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 0, 0],
      bang: [7, 5, 4, 5, 3, 4, 2, 3, 4, 3, 5, 4, 6, 7],
      lock: 9,
      back: 0,
      tie: 'pony',
    },
    side: {
      bump: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      bang: [7, 6, 4, 5, 3, 4, 3, 2, 4, 3, 5, 4, 6, 7],
      lock: 8,
      back: 1,
      tie: 'side',
    },
    drill: {
      bump: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
      bang: [7, 6, 5, 4, 5, 3, 4, 3, 4, 5, 4, 5, 6, 7],
      lock: 7,
      back: 2,
      tie: 'drill',
    },
    bun: {
      bump: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
      bang: [6, 4, 3, 3, 2, 2, 2, 2, 2, 2, 3, 3, 4, 6],
      lock: 6,
      back: 0,
      tie: 'bun',
    },
    slick: { bump: [0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 0], bang: [4, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 4], lock: 4, back: 3 },
    eye: { bump: [0, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 0, 0], bang: [9, 11, 10, 11, 9, 7, 6, 4, 5, 3, 4, 4, 6, 7], lock: 8, back: 4 },
    bald: null,
  };
  G.HAIR = Object.keys(HAIR);

  const HEAD_TOP = 11; // first row of the skull
  // Skin gets warm hand-picked shadows; the general rule turns it orange.
  const skin = (c, lo, deep) => [mix(deep, 0x180c18, 0.45), deep, lo, c, mix(c, 0xffffff, 0.3), mix(c, 0xffffff, 0.6)];
  const skinTones = {
    fair: skin(0xffdfc6, 0xf3bfa2, 0xc98672),
    tan: skin(0xe6b48a, 0xcc9068, 0x9c6248),
    dark: skin(0xac7854, 0x8e5c42, 0x64403a),
    pale: skin(0xf6eaf0, 0xd8c4d4, 0xa890b0),
    grey: 0xb4b0c4,
    green: 0x9cc06c,
    blue: 0x9ab8e8,
    red: 0xd8706c,
    bone: 0xeee6cc,
    violet: 0xb79ad6,
  };

  function drawHair(p, look, view, bob, layer) {
    const st = HAIR[look.hair];
    if (!st) return;
    const r = ramp(look.hairColor),
      y0 = HEAD_TOP + bob,
      vol = st.vol || 0;
    const hem = y0 + 12 + st.back;
    const strand = (x, ya, yb, k) => {
      for (let y = ya; y <= yb; y++) {
        const t = y - ya;
        let tone = 3;
        if (k % 4 === 0 && t > 2) tone = 2;
        if (t > 9 && k % 3 !== 1) tone = 2;
        if (t >= 3 && t <= 4 && k % 5 !== 0) tone = 4;
        if (t === 3 && k % 5 === 2) tone = 5;
        if (y >= yb - 1) tone = 2;
        if (y >= yb && t > 3) tone = 1;
        p.set(x, y, r[tone]);
      }
    };
    if (layer === 'back') {
      if (view === 'u') return;
      if (st.back > 2) {
        const w = view === 's' ? 11 : 16 + vol * 2,
          cx = view === 's' ? CX - 3 : CX;
        for (let y = y0 + 4; y <= hem; y++) {
          const taper = y > hem - 4 ? hem - y : 4,
            ww = w - (4 - taper) * (st.back > 10 ? 1 : 2);
          for (let i = 0; i < ww; i++) p.set(cx - (ww >> 1) + i, y, r[(i + (y >> 2)) % 4 === 0 ? 1 : i < ww * 0.3 ? 2 : 1]);
        }
      }
      if (st.tie === 'twin' || st.tie === 'drill') {
        const xs = view === 's' ? [CX - 5] : [CX - 11, CX + 10];
        for (const x of xs)
          for (let i = 0; i < (st.tie === 'drill' ? 17 : 22); i++) {
            const w = st.tie === 'drill' ? [5, 6, 6, 5, 4][i % 5] - (i > 12 ? 1 + (i - 12) : 0) : i < 4 ? 3 + i : i > 17 ? 22 - i : 6;
            const sway = st.tie === 'twin' ? Math.round(Math.sin(i / 5) * 1.5) * (x < CX ? -1 : 1) : 0;
            for (let j = 0; j < w; j++)
              p.set(x - (w >> 1) + j + sway, y0 + 3 + i, r[st.tie === 'drill' && i % 5 === 4 ? 1 : j === 0 ? 4 : j < w * 0.6 ? 3 : 2]);
          }
        for (const x of xs) p.rect(x - 1, y0 + 2, 3, 2, look.trim ?? 0xd03050);
      }
      if (st.tie === 'pony' && view !== 'u') {
        const x = view === 's' ? CX - 9 : CX + 7;
        for (let i = 0; i < 20; i++) {
          const w = i < 3 ? 3 + i : i > 15 ? 20 - i : 5;
          for (let j = 0; j < w; j++)
            p.set(
              x - (w >> 1) + j - (view === 's' ? Math.round(Math.sin(i / 6) * 2) : -Math.round(i / 9)),
              y0 - 1 + i,
              r[j === 0 ? 4 : j < w * 0.6 ? 3 : 2],
            );
        }
      }
      return;
    }
    if (view === 'u') {
      for (let c = -1 - vol; c < 15 + vol; c++) {
        const e = c < 0 || c > 13,
          cc = clamp(c, 0, 13),
          edge = Math.min(cc, 13 - cc);
        const ya = y0 + (e ? 4 - vol : Math.max(0, 4 - edge * 1.6) - 2) - (e ? 0 : st.bump[cc]);
        strand(CX - 7 + c, Math.round(ya), hem - (st.back > 5 ? (edge < 2 ? 2 - edge : 0) : 0) - ((c * 7 + 28) % 3), c + 8);
      }
      if (st.tie === 'pony')
        for (let i = 0; i < 20; i++) {
          const w = i < 3 ? 3 + i : i > 15 ? 20 - i : 6;
          for (let j = 0; j < w; j++) p.set(CX - (w >> 1) + j, y0 + 1 + i, r[j === 0 ? 5 : j < w * 0.6 ? 4 : 3]);
        }
      if (st.tie === 'bun') p.ell(CX - 0.5, y0 - 1, 4, 4, look.hairColor);
      return;
    }
    if (view === 's') {
      for (let c = -1 - (vol ? 1 : 0); c < 14; c++) {
        const cc = clamp(c, 0, 13),
          edge = Math.min(cc, 13 - cc);
        const ya = y0 + Math.max(0, 4 - edge * 1.6) - 2 - st.bump[cc] + (c < 0 ? 2 : 0);
        let yb;
        if (c < 6) yb = y0 + 11 + Math.min(st.back, 3) - (c < 1 ? 2 : 0);
        else if (c < 8) yb = y0 + 5 + Math.min(st.lock, 9);
        else yb = y0 + st.bang[13 - (c - 8)] - (c === 13 ? 1 : 0);
        strand(CX - 7 + c, Math.round(ya), yb, c + 8);
      }
      if (st.tie === 'bun') p.ell(CX - 6, y0 + 1, 3.6, 3.6, look.hairColor);
      return;
    }
    for (let c = 0; c < 14; c++) {
      const edge = Math.min(c, 13 - c);
      strand(CX - 7 + c, Math.round(y0 + Math.max(0, 4 - edge * 1.6) - 2 - st.bump[c]), y0 + st.bang[c], c + 8);
    }
    for (const s of [0, 1])
      for (let i = 0; i < 2 + vol; i++) {
        const x = s ? CX + 7 - 1 + i : CX - 7 - i;
        const yb = y0 + 4 + st.lock - i * 2;
        for (let y = y0 + 3 + i; y <= yb; y++) p.set(x, y, r[y > yb - 2 ? 1 : i ? 2 : y - y0 === 5 ? 4 : s ? 2 : 3]);
      }
    if (st.tie === 'bun') p.ell(CX - 0.5, y0 - 3, 4, 3.4, look.hairColor);
    if (st.tie === 'side')
      for (let i = 0; i < 17; i++) {
        const w = i < 3 ? 2 + i : i > 12 ? 17 - i : 5;
        for (let j = 0; j < w; j++) p.set(CX + 7 + j - (i > 6 ? 1 : 0), y0 + 8 + i, r[j === 0 ? 4 : j < 3 ? 3 : 2]);
        if (i < 2) p.rect(CX + 7, y0 + 8 + i, 3, 1, look.trim ?? 0xd03050);
      }
  }

  function drawFace(p, look, view, bob, mood) {
    const sk = ramp(skinTones[look.skin] ?? look.skin ?? skinTones.fair),
      y = HEAD_TOP + bob,
      eye = ramp(look.eyes ?? 0x5080c0);
    if (view === 'u') {
      p.rows(CX, y, [8, 11, 13, 14, 14, 14, 14, 14, 13, 12, 10, 8], sk);
      return;
    }
    if (look.face === 'skull') {
      p.rows(CX, y, [8, 11, 13, 14, 14, 14, 14, 14, 13, 10, 9, 8], 0xeee6cc);
      const g = look.eyes ?? 0xff4030,
        dark = 0x2a1c28;
      for (const x of view === 's' ? [CX + 2] : [CX - 5, CX + 2]) {
        p.rect(x, y + 4, 3, 4, dark);
        p.set(x + 1, y + 5, g);
        p.set(x + 1, y + 6, g);
      }
      p.set(CX + (view === 's' ? 5 : -1), y + 8, dark);
      if (view !== 's') p.set(CX, y + 8, dark);
      for (let i = 0; i < 4; i++) p.set(CX - 3 + i * 2 + (view === 's' ? 2 : 0), y + 10, dark);
      return;
    }
    const lash = mix(ramp(look.hairColor ?? 0x302030)[0], 0x1a1020, 0.4),
      white = 0xffffff;
    const closed = mood === 'closed' || look.closedEyes;
    if (view === 's') {
      p.rows(CX + 1, y, [8, 11, 12, 13, 13, 13, 13, 13, 12, 10, 8, 6], sk, { lx: 0.6 });
      p.set(CX + 7, y + 7, sk[3]); // nose
      const ex = CX + 3;
      if (closed) {
        p.rect(ex, y + 6, 3, 1, lash);
      } else {
        p.rect(ex, y + 4, 3, 1, lash);
        p.set(ex, y + 5, white);
        p.set(ex + 1, y + 5, eye[1]);
        p.set(ex + 2, y + 5, eye[1]);
        p.set(ex, y + 6, white);
        p.set(ex + 1, y + 6, eye[3]);
        p.set(ex + 2, y + 6, eye[2]);
        p.set(ex + 1, y + 7, eye[4]);
        p.set(ex + 2, y + 7, eye[3]);
      }
      p.set(CX + 5, y + 9, sk[1]);
      if (look.beard) {
        const b = ramp(look.beard);
        p.rows(CX + 3, y + 8, [9, 10, 9, 7, 5, 3], b);
        p.set(CX + 6, y + 9, sk[1]);
      }
      if (look.blush) p.set(CX + 2, y + 8, 0xf09a98);
      if (look.glasses) {
        p.rect(ex - 1, y + 4, 1, 4, 0x303040);
        p.rect(ex - 1, y + 4, 5, 1, 0x303040);
        p.rect(ex - 1, y + 8, 5, 1, 0x303040);
        p.rect(ex - 5, y + 5, 4, 1, 0x303040);
      }
      if (look.mask) {
        p.rect(CX - 1, y + 3, 8, 5, look.mask);
        p.set(ex + 1, y + 5, 0xfff0a0);
      }
      return;
    }
    p.rows(CX, y, [8, 11, 13, 14, 14, 14, 14, 14, 13, 12, 10, 6], sk);
    for (const s of [0, 1]) {
      const x = s ? CX + 2 : CX - 4,
        out = s ? 1 : -1; // 2 wide eye with an outer lash
      if (look.patch && s) {
        p.rect(x - 1, y + 4, 4, 4, 0x241c2c);
        p.line(CX - 6, y + 2, x, y + 4, 0x241c2c);
        continue;
      }
      if (closed) {
        p.rect(x - (s ? 0 : 1), y + 6, 3, 1, lash);
        continue;
      }
      p.rect(x - (s ? 0 : 1), y + 4, 3, 1, lash);
      p.set(x + (s ? 1 : 0) + (s ? 1 : -1), y + 5, lash);
      p.set(x, y + 5, white);
      p.set(x + 1, y + 5, eye[1]);
      p.set(x, y + 6, eye[2]);
      p.set(x + 1, y + 6, eye[2]);
      p.set(x, y + 7, eye[4]);
      p.set(x + 1, y + 7, eye[3]);
      if (look.blush) (p.set(x + (s ? 2 : -1), y + 8, 0xf09a98), p.set(x + (s ? 1 : 0), y + 8, 0xf4b0a4));
      void out;
    }
    p.rect(CX - 1, y + 9, 2, 1, mood === 'open' ? 0x8a3040 : sk[1]);
    if (look.beard) {
      const b = ramp(look.beard);
      p.rows(CX, y + 8, [13, 12, 11, 9, 7, 5, 3], b);
      p.rect(CX - 2, y + 9, 4, 1, sk[1]);
    }
    if (look.scar) {
      p.line(CX + 3, y + 2, CX + 4, y + 9, 0xb05848);
    }
    if (look.glasses)
      for (const x of [CX - 6, CX + 1]) {
        p.rect(x, y + 4, 5, 1, 0x303040);
        p.rect(x, y + 8, 5, 1, 0x303040);
        p.rect(x, y + 4, 1, 5, 0x303040);
        p.rect(x + 4, y + 4, 1, 5, 0x303040);
        p.set(x + 1, y + 5, 0xe8f4ff);
      }
    if (look.mask) {
      p.rows(CX, y + 3, [14, 14, 13, 12, 10], look.mask);
      for (const x of [CX - 4, CX + 2]) p.rect(x, y + 5, 2, 1, 0x201020);
    }
  }

  function drawBody(p, look, view, pose, bob) {
    const o = look.outfit,
      top = ramp(o.top),
      bot = ramp(o.bottom ?? o.top),
      trim = o.trim ?? 0xe8c060,
      sk = ramp(skinTones[look.skin] ?? look.skin ?? skinTones.fair);
    const boots = ramp(o.boots ?? 0x4a3428),
      y = HEAD_TOP + 12 + bob,
      side = view === 's';
    const [la, lb] = pose.legs; // forward offset of each leg (side) or lift (front)
    const skirt = o.shape === 'robe' || o.shape === 'gown' || o.shape === 'skirt';
    const hip = y + 9,
      foot = FOOT;
    // legs
    const leg = (x, lift, tone, dx) => {
      for (let j = hip; j < foot - lift; j++) {
        const k = (j - hip) / (foot - hip),
          xx = x + Math.round(dx * k),
          boot = j >= foot - lift - (o.bootH ?? 4);
        const c = boot ? boots : o.shape === 'skirt' && !o.stockings ? sk : bot;
        for (let i = 0; i < 4; i++) p.set(xx + i, j, c[clamp((i === 0 ? 4 : i === 3 ? 2 : 3) - tone, 1, 4)]);
        if (boot && j === foot - lift - 1 && side) p.set(xx + 4, j, c[2]);
      }
    };
    if (side) {
      leg(CX - 3, Math.max(0, -lb), 1, lb * 1.0);
      leg(CX - 2, 0, 0, la * 1.0);
    } else {
      leg(CX - 5, la, 0, 0);
      leg(CX + 1, lb, 1, 0);
    }
    // torso
    const w = side ? 8 : 11;
    const widths = side ? [6, 8, 8, 8, 8, 7, 7, 8, 8, 8] : [8, 11, 11, 11, 10, 10, 9, 10, 10, 10];
    if (o.wide)
      widths.forEach((v, i) => {
        widths[i] = v + 2;
      });
    p.rows(CX, y, widths, top, { fall: 2.2, vy: 0.5 });
    if (o.shape === 'robe')
      p.rows(CX, hip - 1, side ? [9, 9, 10, 10, 11, 11, 11, 12, 12] : [11, 11, 12, 12, 13, 13, 13, 14, 14].map((v) => v), bot, {
        fall: 2.6,
        vy: 0.4,
      });
    if (o.shape === 'gown')
      p.rows(CX, hip - 2, side ? [9, 11, 13, 14, 15, 16, 17, 17, 17, 16] : [11, 13, 15, 17, 18, 19, 20, 20, 20, 19], bot, {
        fall: 2.6,
        vy: 0.4,
      });
    if (o.shape === 'skirt') p.rows(CX, hip - 1, side ? [9, 10, 11, 12, 12] : [11, 13, 14, 15, 15], bot, { fall: 2.6, vy: 0.3 });
    if (skirt) {
      // folds and hem
      const len = o.shape === 'robe' ? 9 : o.shape === 'gown' ? 10 : 5,
        y1 = hip - (o.shape === 'gown' ? 2 : 1);
      for (let j = 2; j < len; j++)
        for (const f of [-4, 1, 5]) {
          const x = CX + f + Math.round((f * j) / 14);
          if (p.get(x, y1 + j) !== -1) p.set(x, y1 + j, bot[f === 1 ? 2 : 1]);
        }
      for (let x = 0; x < FW; x++) if (o.hem !== false && p.get(x, y1 + len - 1) !== -1) p.set(x, y1 + len - 1, trim);
    }
    if (o.coat) {
      // open long coat
      const c = ramp(o.coat);
      if (view === 'u') p.rows(CX, y, [9, 12, 12, 12, 11, 11, 11, 12, 12, 13, 13, 14, 14, 14], c, { fall: 2.2 });
      else if (side)
        p.rows(CX - 1, y, [7, 8, 8, 8, 7, 7, 7, 8, 9, 9, 10, 10, 10, 10], c, {
          fall: 2.2,
          shift: [0, 0, 0, 0, 0, 0, 0, 0, -1, -1, -1, -2, -2, -2],
        });
      else
        for (const s of [-1, 1])
          for (let j = 0; j < 14; j++)
            for (let i = 0; i < (j < 2 ? 2 : j < 7 ? 3 : 4); i++)
              p.set(
                s < 0 ? CX - 6 - (j > 8 ? 1 : 0) + i : CX + 5 + (j > 8 ? 1 : 0) - i,
                y + j,
                c[i === 0 ? (s < 0 ? 3 : 1) : s < 0 ? 3 : 2],
              );
      if (view !== 'u' && !side) {
        p.line(CX - 4, y, CX - 2, y + 5, trim);
        p.line(CX + 3, y, CX + 1, y + 5, trim);
      }
    }
    if (o.apron && view !== 'u') {
      const a = ramp(0xf4f0f0);
      if (side) p.rows(CX + 3, y + 2, [3, 3, 3, 3, 3, 4, 5, 5, 5, 5, 5], a);
      else p.rows(CX, y + 1, [6, 6, 6, 6, 6, 8, 9, 10, 10, 10, 10, 9], a);
    }
    if (o.belt !== false && !o.apron && o.shape !== 'gown') {
      p.rect(CX - (w >> 1), y + 7, w - (side ? 0 : 1), 1, mix(o.belt ?? 0x5a3a20, 0x000000, 0.1));
      if (view !== 'u') p.set(CX + (side ? 2 : 0), y + 7, trim);
    }
    if (o.collar && view !== 'u') {
      if (side) p.rect(CX + 1, y, 3, 2, o.collar);
      else {
        p.line(CX - 3, y, CX - 1, y + 3, o.collar);
        p.line(CX + 2, y, CX, y + 3, o.collar);
      }
    }
    if (o.tie && view !== 'u') p.rect(CX + (side ? 3 : -1), y + 1, side ? 1 : 2, 5, o.tie);
    if (o.buttons && view === 'd') for (let i = 1; i < 7; i += 2) p.set(CX, y + i, trim);
    if (o.stripe) {
      if (side) p.line(CX, y + 1, CX, y + 8, o.stripe);
      else {
        p.line(CX - 5, y + 1, CX - 5, y + 8, o.stripe);
        p.line(CX + 4, y + 1, CX + 4, y + 8, o.stripe);
        if (view === 'd') p.line(CX, y, CX, y + 6, o.stripe);
      }
    }
    if (o.plate && view !== 'u') {
      p.line(CX - (side ? 1 : 3), y + 2, CX + (side ? 3 : 2), y + 2, top[5]);
      p.line(CX, y + 2, CX, y + 6, top[1]);
      p.rect(CX - 1, y + 3, 1, 3, top[4]);
    }
    if (o.gem != null && view !== 'u') {
      p.set(CX + (side ? 2 : 0), y + 2, o.gem);
      p.set(CX + (side ? 2 : -1), y + 2, o.gem);
    }
    // cape behind shoulders shows fully from the back
    if (o.cape && view === 'u') p.rows(CX, y - 1, [9, 12, 13, 13, 13, 14, 14, 14, 15, 15, 15, 16, 16, 16, 15], o.cape, { fall: 2.3 });
    if (o.fur) {
      const f = ramp(o.fur);
      p.rows(CX, y - 1, side ? [9, 10, 8] : [13, 14, 11], f);
    }
    return { y, hip };
  }

  function drawArm(p, look, view, pose, bob, which) {
    const o = look.outfit,
      sleeve = ramp(o.coat ?? o.sleeve ?? o.top),
      sk = ramp(skinTones[look.skin] ?? look.skin ?? skinTones.fair),
      glove = o.gloves ? ramp(o.gloves) : sk;
    const y = HEAD_TOP + 13 + bob,
      side = view === 's',
      a = pose.arms[which];
    const sx = side ? CX - 1 + (which ? 1 : -1) : which ? CX + 6 : CX - 7;
    // a: [dx, dy] of the hand from the shoulder
    const [dx, dy] = a,
      n = 9,
      back = side && which === 0;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        x = Math.round(sx + dx * k),
        yy = Math.round(y + dy * k),
        c = i >= n - 2 ? glove : o.bare && i > 2 ? sk : sleeve;
      const steep = Math.abs(dy) >= Math.abs(dx);
      for (let j = -1; j < 2; j++)
        p.set(steep ? x + j : x, steep ? yy : yy + j, c[clamp((j === -1 ? 4 : j === 0 ? 3 : 2) - (back ? 1 : 0), 1, 4)]);
    }
    if (o.pauldron && !back) p.ell(sx, y, side ? 3.2 : 2.8, 2.6, o.pauldron);
    return [sx + dx, y + dy];
  }

  const WEAPON = {
    sword: (p, x, y, ux, uy, c) => {
      for (let i = 2; i < 17; i++) {
        p.set(x + ux * i, y + uy * i, 0xf4f8ff);
        if (uy) p.set(x + ux * i + 1, y + uy * i, 0x9aa8c8);
        if (ux && !uy) p.set(x + ux * i, y + 1, 0x9aa8c8);
      }
      p.line(x + ux * 2 - uy * 2, y + uy * 2 - ux * 2, x + ux * 2 + uy * 2, y + uy * 2 + ux * 2, c ?? 0xe0b040);
      p.set(x, y, 0x5a3420);
      p.set(x + ux, y + uy, 0x5a3420);
    },
    great: (p, x, y, ux, uy, c) => {
      for (let i = 3; i < 21; i++)
        for (let j = -1; j < 4; j++) {
          const d = ux && uy;
          p.set(x + ux * i + (d ? j : -uy * j), y + uy * i + (d ? 0 : ux * j), j === -1 ? 0xf4f8ff : j > 1 ? 0x6c7690 : 0xb4c0d8);
        }
      p.line(x + ux * 3 - uy * 3, y + uy * 3 - ux * 3, x + ux * 3 + uy * 4, y + uy * 3 + ux * 4, c ?? 0x9a3040, 2);
    },
    dagger: (p, x, y, ux, uy) => {
      for (let i = 1; i < 8; i++) p.set(x + ux * i, y + uy * i, i < 2 ? 0x5a3420 : 0xf0f4ff);
    },
    staff: (p, x, y, ux, uy, c) => {
      p.line(x - ux * 9, y - uy * 9, x + ux * 11, y + uy * 11, 0x8a5a30, 1);
      p.line(x - ux * 9 + 1, y - uy * 9, x + ux * 11 + 1, y + uy * 11, 0x5c3a20, 1);
      p.ell(x + ux * 13, y + uy * 13, 3, 3, c ?? 0x60d0ff);
      p.set(x + ux * 13 - 1, y + uy * 13 - 1, 0xffffff);
    },
    spear: (p, x, y, ux, uy) => {
      p.line(x - ux * 10, y - uy * 10, x + ux * 14, y + uy * 14, 0x8a5a30);
      for (let i = 0; i < 6; i++) {
        const w = 2 - (i >> 1);
        for (let j = -w; j <= w; j++)
          p.set(x + ux * (14 + i) + (ux && uy ? j : -uy * j), y + uy * (14 + i) + (ux && uy ? 0 : ux * j), 0xe0e8f8);
      }
    },
    axe: (p, x, y, ux, uy) => {
      p.line(x - ux * 5, y - uy * 5, x + ux * 13, y + uy * 13, 0x7a4c28);
      for (let i = 8; i < 15; i++)
        for (let j = 0; j < 6 - Math.abs(i - 11); j++)
          p.set(x + ux * i + uy * -j - (uy ? 0 : 0), y + uy * i + ux * j, j > 3 ? 0xf0f4ff : 0x8c98b0);
    },
    hammer: (p, x, y, ux, uy) => {
      p.line(x - ux * 5, y - uy * 5, x + ux * 12, y + uy * 12, 0x7a4c28);
      for (let i = 11; i < 18; i++)
        for (let j = -5; j < 6; j++) {
          const c = i === 11 ? 0xd8dff0 : j > 3 ? 0x5c6680 : 0x929db8;
          p.set(x + ux * i - uy * j, y + uy * i + ux * j, c);
          if (ux && uy) p.set(x + ux * i - uy * j + 1, y + uy * i + ux * j, c);
        }
    },
    bow: (p, x, y) => {
      for (let i = -9; i <= 9; i++)
        (p.set(x + 4 - Math.round((i * i) / 20), y + i, 0xa06a38), p.set(x + 5 - Math.round((i * i) / 20), y + i, 0x6c4424));
      p.line(x, y - 9, x, y + 9, 0xe8e8f0);
    },
    book: (p, x, y, ux, uy, c) => {
      p.rect(x - 1, y - 4, 8, 6, c ?? 0x7a2c50);
      p.rect(x, y - 3, 6, 4, 0xf4ecd8);
      p.line(x + 3, y - 4, x + 3, y + 1, 0x5a2038);
    },
    fist: (p, x, y) => p.ell(x, y, 2.4, 2.4, 0xc04038),
    pan: (p, x, y, ux, uy) => {
      p.line(x, y, x + ux * 7, y + uy * 7, 0x40303a, 2);
      p.ell(x + ux * 12, y + uy * 12, 5, 5, 0x4a4858);
    },
    scythe: (p, x, y, ux, uy) => {
      p.line(x - ux * 8, y - uy * 8, x + ux * 14, y + uy * 14, 0x40303a);
      for (let i = 0; i < 13; i++)
        for (let j = 0; j < 3 - (i >> 2); j++)
          p.set(x + ux * 14 + i * (uy ? 1 : 0) + (ux ? -j : 0), y + uy * 14 + (uy ? j + ((i * i) >> 5) : i), 0xd8d0f0);
    },
    gun: (p, x, y) => {
      p.rect(x, y - 2, 9, 2, 0x5a6078);
      p.rect(x, y, 3, 3, 0x3a2c30);
      p.set(x + 9, y - 2, 0xffc060);
    },
    shield: (p, x, y) => {
      p.rows(x + 3, y - 7, [8, 10, 10, 10, 10, 10, 9, 8, 7, 5, 3], 0x5088a8);
      p.ell(x + 3, y - 3, 2, 2, 0x60ff90);
    },
  };

  function drawExtras(p, look, view, bob, layer) {
    const y = HEAD_TOP + bob,
      side = view === 's',
      back = view === 'u';
    const h = ramp(look.hairColor ?? 0x604030),
      sk = ramp(skinTones[look.skin] ?? look.skin ?? skinTones.fair);
    const ex = side ? [CX - 1] : [CX - 6, CX + 5];
    if (layer === 'behind') {
      if (look.tail && !back) tail(p, look, view, bob);
      if (look.wings) wings(p, look, view, bob);
      if (look.outfit.cape && view !== 'u') {
        const by = y + 12;
        p.rows(
          side ? CX - 4 : CX,
          by,
          side ? [6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 12] : [11, 13, 14, 15, 15, 16, 16, 17, 17, 18, 18, 18, 18, 17],
          look.outfit.cape,
          { base: 2.6 },
        );
      }
      return;
    }
    if (look.tail && back) tail(p, look, view, bob);
    for (const [k, x] of ex.entries()) {
      const s = k ? 1 : -1;
      if (look.ears === 'cat') {
        p.poly(
          [
            [x - 3, y + 1],
            [x + (side ? 0 : s), y - 7],
            [x + 4, y + 1],
          ],
          look.hairColor,
          { base: 3.6 },
        );
        p.line(x, y - 2, x + 1, y - 1, back ? h[2] : 0xf0a0a0, 1);
      }
      if (look.ears === 'wolf') {
        p.poly(
          [
            [x - 4, y + 2],
            [x - 1 + s, y - 9],
            [x + 4, y + 1],
          ],
          look.hairColor,
          { base: 3.6 },
        );
        if (!back) p.line(x, y - 4, x, y - 1, 0xf4e4d4, 2);
      }
      if (look.ears === 'fox') {
        p.poly(
          [
            [x - 4, y + 2],
            [x - 1 + s * 2, y - 11],
            [x + 4, y + 1],
          ],
          look.hairColor,
          { base: 3.6 },
        );
        p.rect(x - 1 + s * 2, y - 10, 2, 3, 0x3a2430);
        if (!back) p.line(x, y - 4, x, y - 1, 0xfff4e8, 2);
      }
      if (look.ears === 'rabbit') {
        p.rows(x, y - 14, [2, 4, 4, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4], look.hairColor);
        if (!back) p.rect(x, y - 12, 1, 9, 0xf0a8b0);
      }
      if (look.ears === 'elf') {
        if (side)
          p.poly(
            [
              [CX - 2, y + 6],
              [CX - 9, y + 3],
              [CX - 1, y + 9],
            ],
            sk,
            { base: 3.6 },
          );
        else
          p.poly(
            s < 0
              ? [
                  [CX - 6, y + 5],
                  [CX - 13, y + 3],
                  [CX - 6, y + 9],
                ]
              : [
                  [CX + 6, y + 5],
                  [CX + 13, y + 3],
                  [CX + 6, y + 9],
                ],
            sk,
            { base: 3.6 },
          );
      }
      const hc = look.hornColor ?? 0x4a3040;
      if (look.horns === 'demon')
        p.poly(
          s < 0 && !side
            ? [
                [x + 3, y],
                [x - 3, y - 3],
                [x - 4, y - 10],
                [x + 0, y - 5],
                [x + 6, y - 1],
              ]
            : [
                [x - 2, y],
                [x + 4, y - 3],
                [x + 5, y - 10],
                [x + 1, y - 5],
                [x - 5, y - 1],
              ],
          hc,
          { base: 3.5 },
        );
      if (look.horns === 'ram') {
        p.ell(x + s * 2, y + 4, 4, 4, hc);
        p.ell(x + s * 2, y + 4, 1.4, 1.4, h[1]);
      }
      if (look.horns === 'dragon')
        p.poly(
          s < 0 && !side
            ? [
                [x + 2, y],
                [x - 5, y - 9],
                [x + 4, y - 3],
              ]
            : [
                [x - 1, y],
                [x + (side ? -6 : 6), y - 9],
                [x - 3, y - 3],
              ],
          hc,
          { base: 3.8 },
        );
      if (look.horns === 'oni')
        p.poly(
          [
            [x + (side ? 4 : -s * 3) - 1, y - 1],
            [x + (side ? 4 : -s * 3) + 1, y - 7],
            [x + (side ? 4 : -s * 3) + 3, y - 1],
          ],
          hc,
          { base: 4 },
        );
    }
    const hat = look.hat,
      hc = look.hatColor ?? 0x4a3a78;
    if (hat === 'witch') {
      p.rows(CX, y - 1, [22, 26, 24], hc);
      p.rows(CX - 1, y - 14, [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 14], hc, { shift: [-5, -4, -4, -3, -2, -2, -1, -1, 0, 0, 0, 0, 0] });
      p.rect(CX - 7, y - 3, 14, 2, look.trim ?? 0xe8c060);
    }
    if (hat === 'crown') {
      p.rect(CX - 6, y - 2, 12, 3, 0xf0c040);
      p.rect(CX - 6, y, 12, 1, 0xa87820);
      for (const i of [-6, -2, 1, 5]) p.rect(CX + i, y - 5, 1, 3, 0xffe080);
      p.set(CX - 1, y - 1, 0xe03050);
      p.set(CX, y - 1, 0xe03050);
    }
    if (hat === 'tiara') {
      p.rect(CX - 5, y + 1, 10, 1, 0xffe080);
      p.rect(CX - 1, y - 2, 2, 3, 0xffe080);
      p.set(CX, y - 1, look.trim ?? 0x60c0ff);
    }
    if (hat === 'maid') {
      p.rows(CX, y - 1, [10, 13, 14], 0xfafafa);
      for (let i = -6; i < 7; i += 3) p.set(CX + i, y - 2, 0xffffff);
    }
    if (hat === 'helm') {
      const m = ramp(look.hatColor ?? 0xa0acc4);
      p.rows(CX, y - 3, [6, 10, 13, 15, 16, 16, 16, 16, 16, 16, 16, 15, 14, 12, 8], m);
      if (view !== 'u') {
        p.rect(side ? CX + 1 : CX - 6, y + 4, side ? 7 : 12, 2, 0x181020);
        if (look.eyes) for (const e of side ? [CX + 4] : [CX - 4, CX + 2]) p.rect(e, y + 4, 2, 1, look.eyes);
        for (let i = 0; i < 3; i++) p.set((side ? CX + 3 : CX - 3) + i * 2 + 1, y + 8, 0x181020);
      }
      if (look.plume) p.rows(CX - (side ? 3 : 0), y - 9, [3, 5, 6, 5, 4, 3], look.plume);
    }
    if (hat === 'hood') {
      const c = hc;
      if (back) p.rows(CX, y - 3, [7, 11, 14, 16, 17, 17, 17, 17, 17, 17, 17, 16, 15, 14, 13], c);
      else {
        p.rows(CX, y - 3, [7, 11, 14, 16, 16], c);
        for (const s of side ? [-1] : [-1, 1])
          for (let j = 0; j < 11; j++)
            for (let i = 0; i < (side ? 6 : 3); i++) p.set(CX + s * 8 + (s > 0 ? -1 - i + 1 : i), y + 2 + j, ramp(c)[i ? 1 : 3]);
        if (side) p.rect(CX + 5, y, 3, 2, ramp(c)[3]);
      }
    }
    if (hat === 'halo') {
      for (let a = 0; a < 40; a++) {
        const t = (a / 40) * Math.PI * 2;
        p.set(CX - 0.5 + Math.cos(t) * 8, y - 8 + Math.sin(t) * 2.2, Math.sin(t) > 0 ? 0xfff2a0 : 0xe0b850);
      }
    }
    if (hat === 'mitre') {
      p.rows(CX, y - 13, [2, 4, 6, 8, 10, 11, 12, 12, 13, 13, 14, 14, 14], 0xf4ecdc);
      p.rect(CX - 1, y - 10, 2, 10, 0xe0b040);
      p.rect(CX - 7, y - 2, 14, 2, 0xe0b040);
    }
    if (hat === 'cap') {
      p.rows(CX, y - 2, [8, 12, 14, 14], hc);
      if (!back) p.rect(side ? CX + 3 : CX - 6, y + 2, side ? 8 : 12, 1, ramp(hc)[1]);
    }
    if (hat === 'chef') {
      p.rows(CX, y - 11, [10, 14, 16, 16, 15, 14, 12, 12, 12, 13], 0xfafafa);
    }
    if (hat === 'band') p.rect(CX - 7, y + 1, 14, 2, look.trim ?? 0xd03040);
    if (hat === 'bear') {
      p.rows(CX, y - 4, [8, 12, 15, 17, 18, 18], hc);
      p.ell(CX - 7, y - 4, 3, 3, hc);
      p.ell(CX + 6, y - 4, 3, 3, hc);
      if (!back)
        for (let j = 0; j < 11; j++) {
          for (const s of side ? [CX - 8] : [CX - 9, CX + 7]) p.rect(s, y + 2 + j, 2, 1, ramp(hc)[2]);
        }
    }
    if (look.ahoge && HAIR[look.hair]) {
      p.line(CX, y - 4, CX + 2, y - 8, h[3]);
      p.line(CX + 2, y - 8, CX + 5, y - 7, h[4]);
    }
    if (look.ribbon) {
      const c = ramp(look.ribbon),
        rx = side ? CX - 6 : back ? CX - 1 : CX + 5,
        ry = back ? y + 4 : y - 1;
      p.poly(
        [
          [rx, ry],
          [rx - 5, ry - 3],
          [rx - 5, ry + 4],
        ],
        c,
      );
      p.poly(
        [
          [rx, ry],
          [rx + 6, ry - 3],
          [rx + 6, ry + 4],
        ],
        c,
      );
      p.set(rx, ry, c[5]);
    }
    if (look.flower && !back) {
      const c = look.flower;
      for (const [a, b] of [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ])
        p.set(CX + 5 + a, y + 1 + b, c);
      p.set(CX + 5, y + 1, 0xffe060);
    }
  }
  function tail(p, look, view, bob) {
    const y = HEAD_TOP + 21 + bob,
      col = look.tail === 'dragon' ? (look.hornColor ?? 0x408060) : look.hairColor,
      dir = view === 's' ? -1 : 1;
    const big = look.tail === 'fox' || look.tail === 'wolf';
    for (let i = 0; i < 15; i++) {
      const x = CX + dir * (view === 's' ? 3 + i * 0.75 : 4 + i * 0.7),
        yy = y + (look.tail === 'dragon' ? i * 0.5 : 4 - Math.sin(i / 5) * 8 + i * 0.35);
      const rr = look.tail === 'dragon' ? 3.4 - i * 0.2 : big ? 1.4 + Math.sin((i / 15) * Math.PI) * 3 : 1.1;
      p.ell(x, yy, rr, rr, big && i > 11 ? 0xfff0e0 : col, { base: 3.6 });
    }
  }
  function wings(p, look, view, bob) {
    const y = HEAD_TOP + 12 + bob,
      c = look.wingColor ?? (look.wings === 'angel' ? 0xf4f4ff : 0x5a2c48);
    for (const s of view === 's' ? [-1] : [-1, 1]) {
      const X = (v) => CX + s * v;
      if (look.wings === 'angel')
        for (let i = 0; i < 4; i++)
          p.poly(
            [
              [X(3), y + 1 + i],
              [X(20 - i * 3), y - 10 + i * 6],
              [X(18 - i * 3), y - 4 + i * 6],
              [X(3), y + 6 + i],
            ],
            c,
            { base: 4 - i * 0.4 },
          );
      else {
        p.poly(
          [
            [X(3), y],
            [X(13), y - 13],
            [X(22), y - 6],
            [X(20), y + 6],
            [X(16), y + 1],
            [X(13), y + 10],
            [X(9), y + 3],
            [X(4), y + 8],
          ],
          c,
          { base: 3.4 },
        );
        p.line(X(3), y, X(13), y - 13, ramp(c)[4]);
        p.line(X(13), y - 13, X(13), y + 8, ramp(c)[1]);
        p.line(X(13), y - 13, X(20), y + 5, ramp(c)[1]);
      }
    }
  }

  const POSES = {
    d0: {
      v: 'd',
      bob: 0,
      legs: [0, 0],
      arms: [
        [-1, 8],
        [1, 8],
      ],
    },
    d1: {
      v: 'd',
      bob: -1,
      legs: [2, 0],
      arms: [
        [-1, 6],
        [1, 9],
      ],
    },
    d2: {
      v: 'd',
      bob: -1,
      legs: [0, 2],
      arms: [
        [-1, 9],
        [1, 6],
      ],
    },
    u0: {
      v: 'u',
      bob: 0,
      legs: [0, 0],
      arms: [
        [-1, 8],
        [1, 8],
      ],
    },
    u1: {
      v: 'u',
      bob: -1,
      legs: [2, 0],
      arms: [
        [-1, 6],
        [1, 9],
      ],
    },
    u2: {
      v: 'u',
      bob: -1,
      legs: [0, 2],
      arms: [
        [-1, 9],
        [1, 6],
      ],
    },
    s0: {
      v: 's',
      bob: 0,
      legs: [0, 0],
      arms: [
        [1, 8],
        [0, 8],
      ],
    },
    s1: {
      v: 's',
      bob: -1,
      legs: [4, -4],
      arms: [
        [4, 7],
        [-4, 7],
      ],
    },
    s2: {
      v: 's',
      bob: -1,
      legs: [-4, 4],
      arms: [
        [-4, 7],
        [4, 7],
      ],
    },
    ready: {
      v: 's',
      bob: 1,
      legs: [3, -3],
      arms: [
        [5, 5],
        [5, 4],
      ],
      weapon: [1, -1],
    },
    atk: {
      v: 's',
      bob: 2,
      legs: [6, -5],
      arms: [
        [-4, 5],
        [9, 1],
      ],
      weapon: [1, 0],
      mood: 'open',
    },
    cast: {
      v: 's',
      bob: 0,
      legs: [1, -1],
      arms: [
        [4, -4],
        [6, -6],
      ],
      weapon: [0, -1],
      mood: 'open',
    },
    hurt: {
      v: 's',
      bob: 2,
      legs: [-2, 3],
      arms: [
        [-5, 4],
        [-3, 6],
      ],
      mood: 'closed',
    },
    ko: {
      v: 's',
      bob: 0,
      legs: [1, -1],
      arms: [
        [2, 7],
        [-2, 7],
      ],
      mood: 'closed',
    },
    win: {
      v: 'd',
      bob: -1,
      legs: [0, 0],
      arms: [
        [-1, 8],
        [3, -8],
      ],
      weapon: [0, -1],
      mood: 'open',
    },
  };

  G.drawPerson = (look, name) => {
    const pose = POSES[name],
      p = new Px(FW, FH),
      v = pose.v,
      b = pose.bob;
    const full = look.hat === 'helm';
    drawExtras(p, look, v, b, 'behind');
    if (!full) drawHair(p, look, v, b, 'back');
    const held = pose.weapon && look.weapon ? pose.weapon : null;
    const farArm = drawArm(p, look, v, pose, b, 0);
    if (v === 's' && look.weapon === 'shield' && held) WEAPON.shield(p, farArm[0] + 2, farArm[1]);
    drawBody(p, look, v, pose, b);
    if (v === 'u' && look.outfit.cape) {
      /* cape covers the arms */
    }
    if (held && v === 's') {
      const [x, y] = [CX + pose.arms[1][0], HEAD_TOP + 13 + b + pose.arms[1][1]];
      if (look.weapon !== 'shield') WEAPON[look.weapon]?.(p, x, y, held[0], held[1], look.weaponColor);
    }
    if (v !== 'u' || !look.outfit.cape) {
      if (v !== 's') drawArm(p, look, v, pose, b, 0);
      const hand = drawArm(p, look, v, pose, b, 1);
      if (held && v !== 's' && look.weapon !== 'shield') WEAPON[look.weapon]?.(p, hand[0], hand[1], held[0], held[1], look.weaponColor);
    }
    drawFace(p, look, v, b, pose.mood);
    if (!full) drawHair(p, look, v, b, 'front');
    drawExtras(p, look, v, b, 'front');
    p.outline();
    if (name === 'ko') {
      // lie down
      const q = new Px(FW, FH);
      for (let y = 0; y < FH; y++)
        for (let x = 0; x < FW; x++) {
          const c = p.get(x, y);
          if (c !== -1) q.set(FW - 1 - Math.round((y - 4) * 0.98), FH - 1 - (FW - 1 - x) + 13, c);
        }
      return q;
    }
    return p;
  };
  G.personSheet = (look) => {
    const sheet = new Px(FW * FRAMES.length, FH);
    FRAMES.forEach((n, i) => sheet.blit(G.drawPerson(look, n), i * FW, 0));
    return sheet;
  };
  // Head and shoulders for the dialogue box.
  G.portrait = (look) => {
    const p = G.drawPerson(look, 'd0'),
      q = new Px(34, 30);
    for (let y = 0; y < 30; y++)
      for (let x = 0; x < 34; x++) {
        const c = p.get(x + 7, y + 1);
        if (c !== -1) q.set(x, y, c);
      }
    return q;
  };
})();
