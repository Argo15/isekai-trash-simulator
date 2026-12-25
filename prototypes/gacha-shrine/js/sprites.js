// Every sprite is drawn here from a few hard-edged shapes, then lit and outlined pixel by pixel.
const INK = '#2a1420';
function Grid(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true });
  const g = {
    cv, c, w, h,
    r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    e(cx, cy, rx, ry, col) {
      c.fillStyle = col;
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
        const k = 1 - ((y + 0.5 - cy) / ry) ** 2; if (k <= 0) continue;
        const a = Math.round(cx - rx * Math.sqrt(k)), b = Math.round(cx + rx * Math.sqrt(k));
        if (b > a) c.fillRect(a, y, b - a, 1);
      }
    },
    p(pts, col) {
      c.fillStyle = col;
      const ys = pts.map((p) => p[1]), top = Math.floor(Math.min(...ys)), bot = Math.ceil(Math.max(...ys));
      for (let y = top; y < bot; y++) {
        const xs = [];
        pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], m = y + 0.5;
          if ((a[1] <= m) !== (b[1] <= m)) xs.push(a[0] + (m - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); });
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a, y, b - a, 1); }
      }
    },
    l(x0, y0, x1, y1, col, t = 1) {
      c.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
    },
    ring(cx, cy, rx, ry, col, t = 1) { const n = Math.ceil((rx + ry) * 4); c.fillStyle = col;
      for (let i = 0; i < n; i++) c.fillRect(Math.round(cx + Math.cos(i / n * 6.283) * rx), Math.round(cy + Math.sin(i / n * 6.283) * ry), t, t); },
  };
  return g;
}
// Light from the top left, shade to the bottom right, then a dark outline: the 16-bit look.
function finish(g, flat) {
  const { w, h, c } = g, im = c.getImageData(0, 0, w, h), d = im.data, src = new Uint8ClampedArray(d);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (on(x, y)) {
      if (flat) continue;
      const k = !on(x + 1, y + 1) || !on(x + 2, y + 2) || !on(x, y + 2) ? 0.74 : !on(x - 1, y - 1) ? 1.18 : 1;
      if (k !== 1) for (let j = 0; j < 3; j++) d[i + j] = src[i + j] * k;
      if (k < 1) d[i + 2] = Math.min(255, src[i + 2] * 0.85);
    } else if (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1)) { d[i] = 42; d[i + 1] = 20; d[i + 2] = 32; d[i + 3] = 255; }
  }
  c.putImageData(im, 0, 0);
  return g.cv;
}

const eyes = (g, x, y, gap = 6, c = INK) => { g.r(x, y, 2, 3, c); g.r(x + gap, y, 2, 3, c); g.r(x, y, 1, 1, '#fff'); g.r(x + gap, y, 1, 1, '#fff'); };

// People. Everyone in the game is this one doll in different clothes.
const HAIR = { black: '#3a3048', brown: '#8a4f2c', blond: '#f2c14e', silver: '#dfe6ee', pink: '#f291b0', red: '#cf3f34', blue: '#5b9bd8', green: '#6fae5a', grey: '#a5a3a0' };
function person(g, o) {
  const k = { hair: 'brown', coat: '#3f7f8c', trim: '#f4e3bd', skin: '#f6cda2', ...o }, h = HAIR[k.hair] || k.hair, x = 16;
  if (k.cape) g.p([[10, 17], [22, 17], [26, 30], [6, 30]], k.cape);
  if (k.wings) { g.p([[11, 18], [1, 9], [3, 22]], k.wings); g.p([[21, 18], [31, 9], [29, 22]], k.wings); }
  if (k.long) g.p([[7, 8], [25, 8], [26, 25], [6, 25]], h);
  if (k.tail) { g.e(26, 23, 4, 3, k.tail); g.e(28, 20, 2, 3, k.tail); }
  if (k.dress) g.p([[13, 18], [19, 18], [24, 30], [8, 30]], k.coat);
  else { g.r(12, 26, 3, 5, INK); g.r(17, 26, 3, 5, INK); g.p([[11, 18], [21, 18], [22, 27], [10, 27]], k.coat); }
  g.r(15, 18, 2, k.dress ? 11 : 8, k.trim); g.r(9, 19, 3, 6, k.coat); g.r(20, 19, 3, 6, k.coat); g.r(9, 25, 2, 2, k.skin); g.r(21, 25, 2, 2, k.skin);
  g.e(x, 11, 8, 7.5, k.skin);
  g.e(x, 6.5, 8.5, 5, h); g.r(7, 6, 3, 8, h); g.r(22, 6, 3, 8, h); g.p([[9, 8], [23, 8], [20, 12], [17, 9], [14, 12], [11, 9]], h);
  eyes(g, 12, 12); g.r(15, 17, 2, 1, '#b8604f');
  if (k.ears === 'cat') { g.p([[8, 6], [9, 0], [14, 3]], h); g.p([[24, 6], [23, 0], [18, 3]], h); g.r(10, 3, 1, 2, '#f7a6a0'); g.r(21, 3, 1, 2, '#f7a6a0'); }
  if (k.ears === 'elf') { g.p([[8, 11], [2, 9], [8, 14]], k.skin); g.p([[24, 11], [30, 9], [24, 14]], k.skin); }
  if (k.ears === 'rabbit') { g.r(10, 0, 3, 6, h); g.r(19, 0, 3, 6, h); }
  if (k.horns) { g.p([[9, 5], [5, 0], [12, 3]], '#e9d9b0'); g.p([[23, 5], [27, 0], [20, 3]], '#e9d9b0'); }
  if (k.crown) { g.r(11, 1, 10, 3, '#f2c14e'); g.r(11, 0, 2, 2, '#f2c14e'); g.r(15, 0, 2, 2, '#f2c14e'); g.r(19, 0, 2, 2, '#f2c14e'); }
  if (k.hat) { g.r(3, 5, 26, 2, k.hat); g.p([[9, 5], [23, 5], [18, 0], [14, 0]], k.hat); }
  if (k.halo) g.ring(16, 1, 6, 1, '#f9d65c');
  if (k.patch) { g.r(11, 11, 5, 4, INK); g.l(8, 9, 24, 14, INK); }
  if (k.glasses) { g.r(11, 12, 4, 3, '#fff'); g.r(17, 12, 4, 3, '#fff'); g.r(15, 13, 2, 1, INK); }
  if (k.mask) { g.e(16, 13, 6, 5, '#fff7e4'); eyes(g, 12, 12); g.r(12, 16, 8, 1, '#cf3f34'); }
  if (k.beard) g.p([[9, 14], [23, 14], [19, 22], [13, 22]], h);
  if (k.helm) { g.e(16, 9, 9, 9, k.helm); g.r(10, 10, 12, 3, INK); g.r(15, 6, 2, 11, k.trim); }
  if (k.sword) { g.l(26, 25, 29, 10, '#dfe6ee', 2); g.r(23, 24, 6, 2, '#b98232'); }
  if (k.shield) { g.p([[20, 18], [30, 18], [30, 25], [25, 30], [20, 25]], '#4f9a6a'); g.r(24, 20, 2, 7, '#f2c14e'); }
  if (k.staff) { g.l(27, 30, 27, 8, '#8a4f2c', 2); g.e(28, 7, 3, 3, '#e8553a'); }
  if (k.scar) g.l(20, 9, 20, 15, '#b8604f');
}

const S = {
  person: [32, 32, person],
  slime: [32, 32, (g, o) => { const c = o.c || '#5db7d6'; g.p([[16, 7], [24, 16], [28, 25], [25, 30], [7, 30], [4, 25], [8, 16]], c); g.e(16, 23, 12, 7, c); eyes(g, 11, 20, 8); g.r(10, 14, 3, 4, '#e8fbff'); g.r(14, 25, 4, 1, INK); }],
  skeleton: [32, 32, (g, o) => { if (o.robe) g.p([[8, 16], [24, 16], [28, 31], [4, 31]], o.robe); else { g.r(15, 18, 2, 9, '#efe6cc'); for (const y of [19, 22, 25]) g.r(11, y, 10, 1, '#efe6cc'); g.r(12, 27, 2, 4, '#efe6cc'); g.r(18, 27, 2, 4, '#efe6cc'); } g.e(16, 9, 8, 7, '#efe6cc'); g.r(12, 14, 8, 4, '#efe6cc'); g.e(12.5, 10, 2.5, 2.5, INK); g.e(19.5, 10, 2.5, 2.5, INK); g.r(12, 9, 1, 2, '#e8553a'); g.r(19, 9, 1, 2, '#e8553a'); g.r(14, 16, 1, 2, INK); g.r(17, 16, 1, 2, INK); }],
  spider: [32, 32, (g, o) => { const c = o.c || '#7c4a8c'; for (const s of [-1, 1]) for (const i of [0, 1, 2, 3]) { g.l(16 + s * 5, 19, 16 + s * (11 + i), 9 + i * 4, c, 2); g.l(16 + s * (11 + i), 9 + i * 4, 16 + s * 14, 17 + i * 4, c, 2); } g.e(16, 13, 6, 6, c); g.e(16, 22, 7, 6, c); g.r(12, 20, 2, 3, '#fff'); g.r(18, 20, 2, 3, '#fff'); g.r(13, 21, 1, 2, INK); g.r(19, 21, 1, 2, INK); g.r(15, 24, 1, 2, '#fff'); g.r(17, 24, 1, 2, '#fff'); }],
  sword: [32, 32, (g, o) => { g.p([[25, 2], [30, 2], [30, 7], [13, 23], [9, 19]], o.c || '#dbe7ef'); g.l(27, 4, 12, 19, '#fff'); g.l(6, 16, 15, 25, '#e0a63a', 3); g.l(8, 23, 3, 28, '#8a4f2c', 3); g.e(4, 29, 2.5, 2.5, '#cf3f34'); if (o.face) eyes(g, 17, 11, 4); }],
  vending: [32, 32, (g) => { g.r(7, 2, 18, 28, '#d9483b'); g.r(9, 4, 11, 15, '#fbf3dc'); ['#5db7d6', '#f2c14e', '#6fae5a', '#f291b0', '#5b9bd8', '#e8553a'].forEach((c, i) => g.r(10 + (i % 3) * 3, 6 + (i > 2) * 6, 2, 4, c)); g.r(22, 6, 2, 4, '#f2c14e'); g.r(10, 22, 12, 5, INK); g.r(12, 13, 1, 1, INK); }],
  dragon: [32, 32, (g, o) => { const c = o.c || '#c9473a'; g.p([[14, 14], [2, 3], [5, 20]], '#e88b4a'); g.p([[20, 14], [30, 3], [29, 18]], '#e88b4a'); g.e(16, 22, 8, 8, c); g.p([[22, 26], [31, 29], [22, 30]], c); g.e(16, 11, 7, 6, c); g.e(16, 24, 5, 6, '#f6d79a'); g.p([[10, 7], [8, 0], [13, 5]], '#f4e3bd'); g.p([[22, 7], [24, 0], [19, 5]], '#f4e3bd'); eyes(g, 12, 9); g.r(13, 14, 6, 1, INK); g.r(14, 15, 1, 1, '#fff'); g.r(18, 15, 1, 1, '#fff'); }],
  wolf: [32, 32, (g, o) => { const c = o.c || '#c9d2dc'; g.e(18, 21, 10, 6, c); g.r(10, 24, 3, 7, c); g.r(15, 25, 3, 6, c); g.r(24, 24, 3, 7, c); g.p([[25, 18], [31, 9], [30, 20]], c); g.e(10, 13, 7, 6, c); g.p([[4, 9], [4, 2], [9, 7]], c); g.p([[16, 9], [16, 2], [11, 7]], c); g.r(3, 14, 5, 4, '#fff7e4'); g.r(3, 14, 2, 2, INK); eyes(g, 7, 11, 5); }],
  cat: [32, 32, (g, o) => { const c = o.c || '#8f8896'; g.e(16, 24, 8, 7, c); g.e(16, 14, 9, 7, c); g.p([[7, 11], [8, 3], [14, 8]], c); g.p([[25, 11], [24, 3], [18, 8]], c); g.l(24, 28, 29, 20, c, 3); g.e(16, 25, 4, 5, '#fff7e4'); eyes(g, 11, 13, 8); g.r(15, 17, 2, 1, '#e88b8b'); }],
  rabbit: [32, 32, (g) => { const c = '#f3ede2'; g.r(10, 1, 4, 11, c); g.r(18, 1, 4, 11, c); g.r(11, 3, 2, 8, '#f3a9a4'); g.r(19, 3, 2, 8, '#f3a9a4'); g.e(16, 15, 8, 6, c); g.e(16, 25, 8, 6, c); eyes(g, 12, 14, 6, '#b3232b'); g.p([[15, 10], [18, 10], [16.5, 4]], '#e0a63a'); }],
  bird: [32, 32, (g, o) => { const c = o.c || '#f3d777'; g.e(16, 20, 10, 10, c); g.e(16, 9, 6, 6, c); g.p([[9, 9], [3, 12], [10, 13]], '#e8853a'); g.r(12, 8, 2, 3, INK); g.e(20, 20, 5, 6, '#e8b04a'); g.r(12, 29, 2, 3, '#e8853a'); g.r(18, 29, 2, 3, '#e8853a'); g.l(16, 3, 18, 0, '#e8553a', 2); }],
  toad: [32, 32, (g) => { const c = '#7fae4a'; g.e(16, 21, 13, 9, c); g.e(8, 11, 4, 4, c); g.e(24, 11, 4, 4, c); g.r(7, 10, 3, 3, '#fff'); g.r(23, 10, 3, 3, '#fff'); g.r(8, 11, 1, 2, INK); g.r(24, 11, 1, 2, INK); g.e(16, 25, 9, 5, '#e9e2a8'); g.r(7, 20, 18, 1, INK); g.r(14, 21, 5, 5, '#e88b8b'); }],
  brute: [32, 32, (g, o) => { const c = o.c || '#7f9e52'; g.e(16, 22, 12, 9, c); g.r(9, 26, 5, 6, '#7a4a2c'); g.r(18, 26, 5, 6, '#7a4a2c'); g.r(9, 22, 14, 5, '#7a4a2c'); g.e(16, 10, 8, 7, c); if (o.ears !== 0) { g.p([[8, 9], [1, 5], [8, 13]], c); g.p([[24, 9], [31, 5], [24, 13]], c); } if (o.horns) { g.p([[10, 5], [6, 0], [14, 3]], '#f4e3bd'); g.p([[22, 5], [26, 0], [18, 3]], '#f4e3bd'); } g.r(11, 9, 3, 2, '#f9d65c'); g.r(18, 9, 3, 2, '#f9d65c'); g.r(12, 13, 8, 2, INK); g.r(12, 12, 1, 3, '#fff'); g.r(19, 12, 1, 3, '#fff'); g.l(28, 26, 29, 12, '#8a5a34', 3); }],
  ghost: [32, 32, (g, o) => { const c = o.c || '#e4f3ec'; g.e(16, 13, 9, 10, c); g.p([[7, 13], [25, 13], [26, 30], [22, 26], [19, 31], [15, 26], [11, 31], [6, 27]], c); eyes(g, 12, 12, 7); g.e(16, 19, 2, 2, INK); }],
  golem: [32, 32, (g, o) => { const c = o.c || '#a79c8c'; g.r(9, 3, 14, 10, c); g.r(5, 14, 22, 11, c); g.r(1, 15, 5, 13, c); g.r(26, 15, 5, 13, c); g.r(8, 25, 6, 7, c); g.r(18, 25, 6, 7, c); g.r(12, 7, 3, 3, '#f9d65c'); g.r(18, 7, 3, 3, '#f9d65c'); g.e(16, 19, 3, 3, o.core || '#5db7d6'); }],
  whale: [32, 32, (g, o) => { const c = o.c || '#dfe6ee'; g.e(14, 18, 13, 9, c); g.p([[24, 17], [31, 8], [31, 22]], c); g.e(12, 23, 9, 4, '#aebccb'); g.r(6, 15, 2, 3, '#b3232b'); g.r(3, 21, 12, 1, INK); g.l(12, 8, 10, 3, '#8fd0e8', 2); g.l(13, 8, 16, 3, '#8fd0e8', 2); }],
  tortoise: [32, 32, (g) => { g.r(6, 25, 5, 6, '#7f9e52'); g.r(21, 25, 5, 6, '#7f9e52'); g.e(5, 20, 4, 4, '#7f9e52'); g.e(17, 21, 12, 8, '#8a5a34'); g.r(5, 25, 24, 2, '#e9d9b0'); g.p([[9, 14], [14, 6], [19, 13], [24, 9], [27, 16]], '#4f8a5a'); g.r(12, 10, 4, 4, '#f4e3bd'); g.p([[11, 10], [14, 6], [17, 10]], '#cf3f34'); g.r(3, 19, 2, 2, INK); }],
  plant: [32, 32, (g, o) => { g.r(14, 16, 5, 15, '#8a5a34'); g.p([[8, 31], [14, 26], [19, 26], [25, 31]], '#8a5a34'); g.e(16, 11, 13, 10, o.c || '#6fae5a'); g.e(9, 13, 5, 4, '#94c86a'); eyes(g, 12, 11, 7); }],
  cabbage: [32, 32, (g) => { g.p([[8, 14], [0, 7], [4, 20]], '#fff7e4'); g.p([[24, 14], [32, 7], [28, 20]], '#fff7e4'); g.e(16, 18, 10, 10, '#94c86a'); g.e(16, 19, 6, 8, '#c5e39a'); g.l(16, 10, 16, 27, '#6fae5a'); eyes(g, 11, 17, 8); }],
  demon: [32, 32, (g, o) => person(g, { hair: 'black', coat: '#54243f', trim: '#cf3f34', skin: o.skin || '#cdb6d6', horns: 1, cape: '#8c2433', wings: o.wings && '#54243f', ...o })],
  godeye: [32, 32, (g) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.l(16, 16, 16 + Math.cos(a) * 15, 16 + Math.sin(a) * 15, '#f2c14e', 2); } g.e(16, 16, 11, 7, '#fff7e4'); g.e(16, 16, 5, 6, '#cf3f34'); g.e(16, 16, 2, 4, INK); g.r(14, 12, 2, 2, '#fff'); }],
  wisp: [32, 32, (g) => { g.p([[16, 2], [22, 12], [25, 21], [21, 29], [11, 29], [7, 21], [10, 13]], '#8fdcd2'); g.p([[16, 11], [20, 19], [19, 27], [13, 27], [12, 19]], '#f1fff6'); eyes(g, 12, 19, 6); }],
  truck: [32, 32, (g) => { g.r(1, 5, 20, 19, '#fbf3dc'); g.r(1, 12, 20, 3, '#3f7f8c'); g.p([[21, 10], [27, 10], [31, 17], [31, 24], [21, 24]], '#d9483b'); g.p([[23, 12], [26, 12], [29, 17], [23, 17]], '#bfe6ee'); g.r(29, 19, 2, 2, '#f9d65c'); g.e(8, 25, 4, 4, INK); g.e(25, 25, 4, 4, INK); g.r(7, 24, 2, 2, '#a5a3a0'); g.r(24, 24, 2, 2, '#a5a3a0'); }],
  train: [32, 32, (g) => { g.r(6, 3, 20, 24, '#6fae5a'); g.r(6, 17, 20, 4, '#fbf3dc'); g.r(9, 6, 14, 8, '#bfe6ee'); g.r(8, 22, 3, 3, '#f9d65c'); g.r(21, 22, 3, 3, '#f9d65c'); g.l(9, 28, 5, 31, '#a5a3a0', 2); g.l(22, 28, 26, 31, '#a5a3a0', 2); g.r(3, 29, 26, 1, '#8a5a34'); }],
  door: [32, 32, (g, o) => { g.r(6, 2, 20, 29, '#8a5a34'); g.r(9, 5, 14, 26, o.c || '#8fdcd2'); g.p([[13, 31], [16, 10], [19, 31]], '#f1fff6'); g.r(20, 17, 2, 3, '#f2c14e'); }],
  gate: [32, 32, (g) => { g.r(2, 5, 28, 4, '#d9483b'); g.r(5, 12, 22, 3, '#d9483b'); g.r(7, 5, 4, 26, '#d9483b'); g.r(21, 5, 4, 26, '#d9483b'); g.r(2, 3, 28, 2, INK); g.e(16, 23, 4, 6, '#8fdcd2'); }],
  mirror: [32, 32, (g) => { g.e(16, 13, 11, 12, '#e0a63a'); g.e(16, 13, 8, 9, '#bfe6ee'); g.l(11, 14, 17, 7, '#fff', 2); g.r(14, 25, 4, 6, '#e0a63a'); g.r(9, 29, 14, 2, '#e0a63a'); }],
  well: [32, 32, (g) => { g.r(5, 19, 22, 11, '#a79c8c'); g.r(5, 23, 22, 1, '#7d7468'); g.r(12, 19, 1, 11, '#7d7468'); g.r(20, 19, 1, 11, '#7d7468'); g.e(16, 19, 11, 3, INK); g.e(16, 19, 6, 1.5, '#8fdcd2'); g.r(5, 7, 3, 13, '#8a5a34'); g.r(24, 7, 3, 13, '#8a5a34'); g.p([[1, 9], [16, 1], [31, 9]], '#cf3f34'); }],
  tornado: [32, 32, (g) => { for (let i = 0; i < 9; i++) g.r(3 + i * 1.6 + (i % 2) * 2, 2 + i * 3.2, 26 - i * 2.8, 2.6, i % 2 ? '#a5b7c2' : '#dfe6ee'); g.r(20, 18, 6, 5, '#cf3f34'); }],
  book: [32, 32, (g, o) => { g.p([[2, 7], [15, 10], [15, 28], [2, 25]], o.c || '#3f7f8c'); g.p([[30, 7], [17, 10], [17, 28], [30, 25]], o.c || '#3f7f8c'); g.p([[4, 5], [15, 8], [15, 25], [4, 22]], '#fff7e4'); g.p([[28, 5], [17, 8], [17, 25], [28, 22]], '#fff7e4'); for (const y of [11, 14, 17]) { g.r(6, y, 7, 1, '#b9a98a'); g.r(19, y, 7, 1, '#b9a98a'); } g.r(15, 8, 2, 20, '#8a5a34'); }],
  scroll: [32, 32, (g) => { g.r(6, 5, 20, 22, '#fbf0d0'); g.r(3, 3, 26, 4, '#d9483b'); g.r(3, 25, 26, 4, '#d9483b'); for (const y of [10, 13, 16, 19]) g.r(9, y, y % 2 ? 11 : 14, 1, '#8a5a34'); g.e(22, 21, 2.5, 2.5, '#cf3f34'); }],
  circle: [32, 32, (g) => { g.ring(16, 18, 14, 10, '#e8553a', 2); g.ring(16, 18, 9, 6, '#f2c14e', 1); g.l(16, 9, 26, 23, '#e8553a'); g.l(16, 9, 6, 23, '#e8553a'); g.l(3, 15, 29, 15, '#e8553a'); g.l(3, 15, 24, 25, '#e8553a'); g.l(29, 15, 8, 25, '#e8553a'); g.p([[13, 18], [19, 18], [21, 1], [11, 1]], '#fff2bd'); }],
  headset: [32, 32, (g) => { g.e(16, 14, 13, 11, '#4a5568'); g.r(4, 15, 24, 9, '#4a5568'); g.r(6, 15, 20, 7, '#5db7d6'); g.r(8, 16, 7, 1, '#fff'); g.r(13, 6, 6, 3, '#e8553a'); g.r(2, 24, 6, 5, '#8f8896'); g.r(24, 24, 6, 5, '#8f8896'); }],
  desk: [32, 32, (g) => { g.r(2, 16, 28, 4, '#a8693a'); g.r(4, 20, 4, 11, '#a8693a'); g.r(24, 20, 4, 11, '#a8693a'); g.r(5, 8, 9, 8, '#fff7e4'); g.r(6, 5, 9, 8, '#fbf0d0'); g.r(8, 8, 5, 1, '#8a5a34'); g.r(8, 10, 5, 1, '#8a5a34'); g.r(20, 11, 7, 5, '#cf3f34'); g.r(22, 7, 3, 4, '#8a4f2c'); }],
  bolt: [32, 32, (g) => { g.p([[18, 1], [6, 18], [14, 18], [10, 31], [26, 12], [18, 12], [23, 1]], '#f9d65c'); }],
  bed: [32, 32, (g) => { g.r(2, 9, 4, 21, '#8a5a34'); g.r(27, 15, 3, 15, '#8a5a34'); g.r(4, 18, 24, 8, '#5b9bd8'); g.r(6, 14, 8, 5, '#fff7e4'); g.e(11, 14, 4, 4, '#f6cda2'); g.r(17, 3, 5, 1, INK); g.l(21, 3, 17, 7, INK); g.r(17, 7, 5, 1, INK); }],
  moon: [32, 32, (g) => { g.e(12, 15, 11, 11, '#f6e6a8'); g.e(9, 12, 2, 2, '#dcc67e'); g.e(15, 19, 3, 3, '#dcc67e'); g.e(25, 7, 5, 5, '#f3a9a4'); }],
  window: [32, 32, (g) => { g.r(2, 4, 28, 23, '#1f5a78'); g.r(3, 5, 26, 21, '#2f87a8'); g.r(2, 4, 28, 4, '#f4e3bd'); [[11, 14, '#e8553a'], [15, 9, '#6fae5a'], [19, 18, '#f2c14e'], [23, 6, '#f291b0']].forEach(([y, w, c]) => { g.r(5, y, 4, 2, '#fff'); g.r(10, y, w, 2, c); }); }],
  star: [32, 32, (g, o) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, r = i % 2 ? 6 : 15; pts.push([16 + Math.cos(a) * r, 17 + Math.sin(a) * r]); } g.p(pts, o.c || '#f2c14e'); }],
  staff: [32, 32, (g) => { g.l(5, 28, 22, 9, '#8a5a34', 3); g.e(24, 7, 6, 6, '#d9483b'); g.e(23, 6, 2, 2, '#ffd9c0'); g.r(12, 5, 2, 2, '#f9d65c'); g.r(27, 18, 2, 2, '#f9d65c'); }],
  shield: [32, 32, (g) => { g.p([[3, 4], [29, 4], [29, 17], [16, 31], [3, 17]], '#4f9a6a'); g.p([[7, 8], [25, 8], [25, 16], [16, 26], [7, 16]], '#6fbf87'); g.e(16, 14, 4, 4, '#f2c14e'); }],
  gun: [32, 32, (g) => { g.r(3, 9, 26, 7, '#4a5568'); g.r(3, 8, 5, 2, '#4a5568'); g.p([[19, 15], [27, 15], [30, 28], [22, 28]], '#8a5a34'); g.ring(17, 18, 3, 3, '#4a5568'); g.r(1, 11, 3, 3, '#e8553a'); }],
  potion: [32, 32, (g, o) => { g.e(16, 21, 10, 10, '#d8eef0'); g.r(13, 4, 6, 9, '#d8eef0'); g.r(12, 1, 8, 4, '#8a5a34'); g.e(16, 23, 8, 7, o.c || '#e8553a'); g.r(9, 18, 14, 3, o.c || '#e8553a'); g.r(11, 17, 2, 5, '#fff'); }],
  phone: [32, 32, (g) => { g.r(9, 1, 14, 30, '#3a3048'); g.r(11, 4, 10, 21, '#8fdcd2'); ['#e8553a', '#f2c14e', '#6fae5a', '#5b9bd8'].forEach((c, i) => g.r(12 + (i % 2) * 5, 6 + (i > 1) * 5, 3, 3, c)); g.r(14, 27, 4, 2, '#a5a3a0'); }],
  hoe: [32, 32, (g) => { g.l(5, 29, 22, 6, '#a8693a', 3); g.p([[17, 3], [30, 7], [28, 15], [23, 9]], '#c9d2dc'); g.e(25, 26, 4, 3, '#6fae5a'); g.e(20, 28, 3, 2, '#94c86a'); }],
  crown: [32, 32, (g) => { g.p([[3, 9], [9, 16], [16, 4], [23, 16], [29, 9], [27, 27], [5, 27]], '#f2c14e'); g.r(5, 23, 22, 4, '#e0a63a'); g.e(16, 19, 2.5, 2.5, '#cf3f34'); g.r(9, 20, 2, 2, '#3f7f8c'); g.r(21, 20, 2, 2, '#3f7f8c'); }],
  coins: [32, 32, (g) => { for (const [x, y] of [[9, 27], [22, 27], [9, 23], [22, 23], [15, 19], [15, 15], [15, 11]]) { g.e(x + 1, y, 7, 3.5, '#f2c14e'); g.e(x + 1, y - 1, 4, 1.5, '#fbe39a'); } }],
  bowl: [32, 32, (g, o) => { g.p([[3, 15], [29, 15], [23, 28], [9, 28]], '#d9483b'); g.r(10, 27, 12, 3, '#d9483b'); g.e(16, 15, 13, 4, o.c || '#f0c777'); g.e(12, 14, 3, 2, '#fff7e4'); g.e(20, 15, 3, 1.5, '#6fae5a'); g.l(19, 13, 29, 2, '#8a5a34'); g.l(22, 13, 31, 4, '#8a5a34'); g.l(9, 9, 10, 3, '#fff'); g.l(14, 9, 13, 2, '#fff'); }],
  heart: [32, 32, (g, o) => { const c = o.c || '#e8556a'; g.e(10, 11, 7, 7, c); g.e(22, 11, 7, 7, c); g.p([[3, 13], [29, 13], [16, 30]], c); g.r(7, 8, 3, 3, '#ffd3d3'); if (o.broken) { g.l(16, 7, 12, 14, INK, 2); g.l(12, 14, 19, 19, INK, 2); g.l(19, 19, 16, 28, INK, 2); } }],
  castle: [32, 32, (g, o) => { const c = o.c || '#d8cbb2', d = o.d || '#cf3f34'; g.r(3, 14, 7, 16, c); g.r(22, 14, 7, 16, c); g.r(9, 18, 14, 12, c); g.r(12, 8, 8, 12, c); g.p([[2, 14], [6.5, 5], [11, 14]], d); g.p([[21, 14], [25.5, 5], [30, 14]], d); g.p([[11, 9], [16, 0], [21, 9]], d); g.r(14, 24, 4, 6, INK); g.r(15, 12, 2, 3, INK); g.r(6, 18, 1, 3, INK); g.r(25, 18, 1, 3, INK); }],
  house: [32, 32, (g, o) => { g.r(5, 14, 22, 16, '#fbf0d0'); g.p([[1, 15], [16, 2], [31, 15]], o.c || '#c9603a'); g.r(13, 20, 6, 10, '#8a5a34'); g.r(7, 18, 4, 4, '#5db7d6'); g.r(21, 18, 4, 4, '#5db7d6'); g.r(5, 14, 1, 16, '#8a5a34'); g.r(26, 14, 1, 16, '#8a5a34'); if (o.sign) { g.r(22, 9, 8, 6, '#f2c14e'); } }],
  tent: [32, 32, (g) => { g.p([[2, 28], [16, 5], [30, 28]], '#e0a63a'); g.p([[11, 28], [16, 13], [21, 28]], INK); g.l(16, 5, 16, 1, '#8a5a34', 2); g.p([[16, 1], [23, 3], [16, 6]], '#cf3f34'); }],
  city: [32, 32, (g, o) => { const c = o.c || '#7a8fa6'; g.r(2, 13, 7, 18, c); g.r(10, 4, 8, 27, c); g.r(19, 9, 6, 22, c); g.r(26, 16, 5, 15, c); for (let y = 7; y < 29; y += 4) for (const x of [4, 12, 15, 21, 28]) if (y > (x < 9 ? 14 : x < 18 ? 5 : x < 25 ? 11 : 17)) g.r(x, y, 1, 2, '#f9e08a'); }],
  forest: [32, 32, (g, o) => { const c = o.c || '#4f8a5a'; for (const [x, y, s] of [[8, 6, 1], [24, 5, 1], [16, 1, 1.2]]) { g.r(x - 1, 24, 3, 7, '#8a5a34'); g.p([[x, y], [x + 7 * s, y + 11], [x - 7 * s, y + 11]], c); g.p([[x, y + 7], [x + 8 * s, y + 21], [x - 8 * s, y + 21]], c); } }],
  cave: [32, 32, (g, o) => { g.p([[1, 31], [4, 13], [11, 4], [21, 3], [28, 12], [31, 31]], '#8d7f76'); g.p([[8, 31], [10, 17], [16, 12], [22, 17], [24, 31]], INK); g.p([[12, 30], [14, 22], [16, 30]], o.c || '#8fdcd2'); g.p([[17, 30], [19, 25], [21, 30]], o.c || '#8fdcd2'); }],
  mountain: [32, 32, (g, o) => { g.p([[0, 30], [12, 5], [20, 18], [24, 12], [32, 30]], o.c || '#5f8a8c'); g.p([[8, 13], [12, 5], [16, 12], [13, 14], [11, 12]], '#fff7e4'); if (o.lava) { g.p([[10, 8], [12, 3], [14, 8], [13, 18]], '#e8553a'); } }],
  sea: [32, 32, (g) => { g.p([[15, 3], [15, 19], [4, 19]], '#fff7e4'); g.p([[17, 6], [17, 19], [27, 19]], '#fbf0d0'); g.p([[4, 20], [28, 20], [23, 26], [9, 26]], '#8a5a34'); g.r(1, 25, 30, 5, '#3f87a8'); for (const x of [3, 11, 19, 27]) g.r(x, 25, 3, 1, '#bfe6ee'); }],
  ship: [32, 32, (g) => { g.p([[2, 18], [13, 12], [24, 11], [30, 17], [24, 22], [10, 23]], '#c9d2dc'); g.p([[12, 12], [6, 4], [18, 11]], '#d9483b'); g.p([[12, 22], [6, 30], [18, 22]], '#d9483b'); g.e(24, 16, 3, 2, '#5db7d6'); g.r(0, 16, 3, 4, '#f9a03a'); g.r(27, 4, 1, 1, '#fff'); g.r(4, 10, 1, 1, '#fff'); }],
  mecha: [32, 32, (g) => { g.r(11, 2, 10, 8, '#e4e6ea'); g.r(12, 5, 8, 2, '#5dd6b8'); g.p([[15, 3], [9, 0], [13, 4]], '#f2c14e'); g.p([[17, 3], [23, 0], [19, 4]], '#f2c14e'); g.r(8, 10, 16, 11, '#3f6fb0'); g.r(13, 12, 6, 4, '#cf3f34'); g.r(2, 10, 6, 7, '#e4e6ea'); g.r(24, 10, 6, 7, '#e4e6ea'); g.r(3, 17, 4, 7, '#e4e6ea'); g.r(25, 17, 4, 7, '#e4e6ea'); g.r(9, 21, 6, 10, '#e4e6ea'); g.r(17, 21, 6, 10, '#e4e6ea'); }],
  bath: [32, 32, (g) => { g.e(16, 23, 14, 7, '#a79c8c'); g.e(16, 22, 11, 5, '#8fdcd2'); for (const x of [9, 16, 23]) { g.l(x, 14, x + 2, 9, '#fff', 2); g.l(x + 2, 9, x, 3, '#fff', 2); } g.r(20, 19, 4, 2, '#fff7e4'); }],
  flower: [32, 32, (g, o) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; g.e(16 + Math.cos(a) * 8, 15 + Math.sin(a) * 8, 5.5, 5.5, o.c || '#f6b3c6'); } g.e(16, 15, 4, 4, '#f2c14e'); }],
  mug: [32, 32, (g) => { g.r(6, 9, 16, 21, '#e8a93a'); g.ring(24, 18, 4, 6, '#b9a98a', 2); g.e(10, 8, 5, 4, '#fff7e4'); g.e(18, 8, 5, 4, '#fff7e4'); g.r(6, 8, 16, 4, '#fff7e4'); g.r(9, 14, 2, 12, '#f9d98a'); g.r(15, 14, 2, 12, '#f9d98a'); }],
  loop: [32, 32, (g) => { g.ring(16, 16, 11, 11, '#7c4a8c', 4); g.p([[22, 1], [31, 9], [20, 13]], '#7c4a8c'); g.r(15, 9, 2, 8, '#fff7e4'); g.r(15, 15, 6, 2, '#fff7e4'); }],
  letter: [32, 32, (g) => { g.r(2, 7, 28, 19, '#fff7e4'); g.l(2, 7, 16, 18, '#b9a98a'); g.l(30, 7, 16, 18, '#b9a98a'); g.e(16, 18, 4, 4, '#cf3f34'); }],
  bubble: [32, 32, (g) => { g.r(2, 3, 28, 18, '#fff7e4'); g.p([[8, 20], [16, 20], [7, 30]], '#fff7e4'); g.r(7, 8, 18, 2, '#cf3f34'); g.r(7, 13, 12, 2, '#3a3048'); }],
  skull: [32, 32, (g) => { g.e(16, 13, 12, 11, '#efe6cc'); g.r(9, 20, 14, 9, '#efe6cc'); g.e(11, 14, 3.5, 3.5, INK); g.e(21, 14, 3.5, 3.5, INK); g.p([[15, 20], [17, 20], [16, 17]], INK); for (const x of [12, 16, 20]) g.r(x, 24, 1, 5, INK); }],
  crossed: [32, 32, (g) => { g.l(4, 4, 25, 25, '#dbe7ef', 3); g.l(27, 4, 6, 25, '#dbe7ef', 3); g.l(20, 28, 28, 20, '#e0a63a', 3); g.l(3, 20, 11, 28, '#e0a63a', 3); g.r(28, 27, 3, 4, '#8a4f2c'); g.r(1, 27, 3, 4, '#8a4f2c'); }],
  lantern: [32, 32, (g) => { g.r(11, 3, 10, 3, INK); g.e(16, 16, 10, 11, '#e8553a'); for (const y of [9, 13, 17, 21]) g.r(7, y, 18, 1, '#b8362c'); g.r(11, 26, 10, 2, INK); g.r(15, 28, 2, 4, '#f2c14e'); g.e(16, 16, 3, 5, '#f9d65c'); }],
  bee: [32, 32, (g) => { g.e(12, 9, 6, 5, '#e4f3ec'); g.e(21, 9, 6, 5, '#e4f3ec'); g.e(16, 19, 11, 8, '#f2c14e'); g.r(14, 11, 3, 16, INK); g.r(20, 12, 3, 14, INK); g.p([[26, 17], [31, 19], [26, 21]], INK); eyes(g, 7, 16, 4); }],
  pig: [32, 32, (g) => { g.e(17, 20, 12, 9, '#f3a9a4'); g.r(9, 26, 4, 5, '#e08f8c'); g.r(21, 26, 4, 5, '#e08f8c'); g.p([[7, 14], [6, 6], [13, 11]], '#f3a9a4'); g.p([[17, 12], [20, 6], [22, 13]], '#f3a9a4'); g.e(11, 21, 4, 3, '#e08f8c'); g.r(9, 20, 1, 2, INK); g.r(12, 20, 1, 2, INK); eyes(g, 8, 15, 7); }],
  egg: [32, 32, (g) => { g.e(16, 18, 10, 13, '#fbf0d0'); g.e(12, 14, 2, 2, '#cf3f34'); g.e(20, 20, 3, 3, '#cf3f34'); g.e(13, 24, 2, 2, '#cf3f34'); g.l(11, 9, 14, 12, INK); g.l(14, 12, 17, 8, INK); }],
  bear: [32, 32, (g) => { person(g, { hair: 'black', coat: '#b0703c', trim: '#f0d2a0' }); g.e(16, 6, 10, 6, '#b0703c'); g.e(7, 3, 3, 3, '#b0703c'); g.e(25, 3, 3, 3, '#b0703c'); g.r(6, 6, 4, 12, '#b0703c'); g.r(22, 6, 4, 12, '#b0703c'); g.r(12, 4, 2, 2, INK); g.r(18, 4, 2, 2, INK); g.e(8, 26, 3.5, 3.5, '#8a5a34'); g.e(24, 26, 3.5, 3.5, '#8a5a34'); }],
};

const cache = new Map();
function sprite(name, o = {}) {
  const key = name + JSON.stringify(o);
  if (!cache.has(key)) { const [w, h, draw] = S[name]; const g = Grid(w + 2, h + 2); g.c.translate(1, 1); draw(g, o); cache.set(key, finish(g)); }
  return cache.get(key);
}

// Trope to picture. First pattern that fits the trope's name wins; otherwise the plaque decides.
const P = (o) => ['person', o];
const LOOK = [
  // crossing
  [/truck|traffic|bus /i, ['truck']], [/train|commuter|platform/i, ['train']], [/bicycle|swerved/i, ['truck']],
  [/vending/i, ['vending']], [/bookshelf|book fanatic|librar|paper and printing|grimoire|novel|story i|the only reader|book that/i, ['book']],
  [/log out|headset|servers|online got|beta tester|game|digital|simulation|\bmain$|joke character/i, ['headset']],
  [/circle under|summon.*ritual|summoned|summoning|two saints|circles/i, ['circle']], [/\bwell at/i, ['well']], [/tornado/i, ['tornado']],
  [/gate in|\btorii|shrine steps/i, ['gate']], [/mirror/i, ['mirror']], [/wardrobe|door|tunnel|rabbit hole|elevator|portal|passage/i, ['door']],
  [/lightning|thunder/i, ['bolt']], [/overwork|illness|sleep|unfamiliar ceiling|coma|fever|hospital|lap pillow/i, ['bed']],
  [/white void|paperwork|desk|terms and|clerk|accountant|office/i, ['desk']], [/moon/i, ['moon']], [/baby|child genius/i, ['egg']],
  // bodies and people
  [/bear /i, ['bear']], [/puddle of|slime/i, ['slime']], [/skeleton labour|skeleton|lich|undead|skull|necroman/i, ['skeleton', { robe: '#54243f' }]],
  [/ridiculously handsome/i, P({ hair: 'blond', coat: '#3f6fb0', cape: '#cf3f34' })],
  [/spider/i, ['spider']], [/goblin/i, ['brute', { c: '#8fb04e' }]], [/orc\b|orcs|ogre/i, ['brute', { c: '#b98a6a' }]], [/minotaur|\boni\b/i, ['brute', { c: '#b8503e', horns: 1, ears: 0 }]],
  [/dragon egg|as an egg/i, ['egg']], [/dragon in human|dragonkin/i, P({ hair: 'red', long: 1, horns: 1, dress: 1, coat: '#8c2433' })], [/storm dragon/i, ['dragon', { c: '#4a5f9a' }]], [/dragon|wyvern|basilisk|hydra|chimera|serpent|leviathan/i, ['dragon']],
  [/fenrir|wolf|wolves|hound|dog\b/i, ['wolf']], [/nine-tailed|fox/i, ['wolf', { c: '#e8a04a' }]], [/catgirl|cat folk/i, P({ hair: 'red', ears: 'cat', tail: '#cf3f34', coat: '#6fae5a' })], [/\bcat\b|kitten/i, ['cat']],
  [/rabbit folk/i, P({ hair: 'silver', ears: 'rabbit', coat: '#7c4a8c' })], [/rabbit/i, ['rabbit']], [/bird|phoenix|griffin|sparrow|owl |crow |winged folk/i, ['bird']], [/toad|frog/i, ['toad']], [/cabbage|mandrake/i, ['cabbage']],
  [/whale|kraken|merfolk|fish/i, ['whale']], [/tortoise/i, ['tortoise']], [/treant|tree\b|plant folk|mushroom/i, ['plant']], [/\bbee|bees/i, ['bee']], [/\bpig|boar/i, ['pig']], [/ghost|spirit(?! contract)|soul/i, ['ghost']],
  [/golem|doll|fortress|machine/i, ['golem']], [/mecha|robot|tank/i, ['mecha']], [/being x|bored god|goddess who is the true|administrator|system itself|fate, correct|the author|orb of/i, ['godeye']],
  [/one covered eye/i, P({ hair: 'pink', coat: '#3a3048', trim: '#fff7e4', dress: 1 })], [/silver hair/i, P({ hair: 'silver', long: 1, coat: '#e4dff0', trim: '#7c4a8c' })], [/white hair/i, P({ hair: '#f4f4f0', coat: '#3a3048', patch: 1 })], [/black hair/i, P({ hair: 'black', coat: '#4a5568' })],
  [/pink hair/i, P({ hair: 'pink', long: 1, dress: 1, coat: '#fbf0d0' })], [/red hair/i, P({ hair: 'red', long: 1 })], [/blue hair|blue-haired/i, P({ hair: 'blue', long: 1, hat: '#8a5a34' })], [/green hair/i, P({ hair: 'green', long: 1, ears: 'elf' })], [/golden hair|blond/i, P({ hair: 'blond', coat: '#3f6fb0', crown: 1 })],
  [/longcoat|shadowed|shadow/i, P({ hair: 'black', coat: '#2f2a3c', trim: '#4a4560', cape: '#2f2a3c' })], [/eyepatch/i, P({ hair: 'black', patch: 1, coat: '#cf3f34', hat: '#54243f' })], [/wizard hat|\bwitch|\bmage\b|wizard/i, P({ hair: 'brown', long: 1, hat: '#54243f', coat: '#cf3f34', staff: 1 })],
  [/tracksuit/i, P({ hair: 'black', coat: '#4f8a5a', trim: '#fff7e4' })], [/business suit|bureaucrat/i, P({ hair: 'black', coat: '#4a5568', trim: '#fff7e4' })], [/maid/i, P({ hair: 'silver', dress: 1, coat: '#3a3048', trim: '#fff7e4' })], [/butler/i, P({ hair: 'grey', coat: '#2f2a3c', trim: '#fff7e4', beard: 0 })],
  [/priest|saint|nun|holy maiden|healer/i, P({ hair: 'blond', long: 1, dress: 1, coat: '#fff7e4', trim: '#e0a63a', staff: 1 })], [/glasses/i, P({ hair: 'black', glasses: 1, coat: '#3f6fb0' })], [/mask/i, P({ hair: 'black', mask: 1, coat: '#54243f' })], [/ahoge|bedhead|sleepy eyes/i, P({ hair: 'blue', coat: '#4a5568' })],
  [/villainess|drill|queen bee|duchess|noble girl/i, P({ hair: 'blond', long: 1, dress: 1, coat: '#8c2433', trim: '#f2c14e' })], [/princess|queen|neglected/i, P({ hair: 'pink', long: 1, dress: 1, crown: 1, coat: '#5b9bd8' })], [/demon lord|demon/i, ['demon', {}]], [/\bking|emperor|prince\b/i, P({ hair: 'grey', crown: 1, cape: '#cf3f34', coat: '#3f6fb0' })],
  [/elf archer|elves|\belf\b/i, P({ hair: 'green', long: 1, ears: 'elf', coat: '#6fae5a' })], [/dwarf|dwarves|blacksmith/i, P({ hair: 'red', beard: 1, coat: '#8a5a34' })], [/vampire/i, P({ hair: 'blond', long: 1, dress: 1, coat: '#2f2a3c', trim: '#cf3f34', wings: '#54243f' })], [/halo|angel|goddess/i, P({ hair: 'blue', long: 1, dress: 1, coat: '#fff7e4', halo: 1 })],
  [/shield/i, ['shield']], [/knight|crusader|full plate|dullahan/i, P({ helm: '#c9d2dc', coat: '#a5b0bd', sword: 1, cape: '#3f6fb0' })], [/uniform|soldier|officer/i, P({ hair: 'blond', coat: '#6b7a52', hat: '#4d5a3a' })], [/gothic/i, P({ hair: 'black', long: 1, dress: 1, coat: '#2f2a3c', trim: '#cf3f34' })],
  [/horns/i, P({ hair: 'black', horns: 1, coat: '#54243f' })], [/tattoo|crest on|contract\b.*tattoo/i, P({ hair: 'black', coat: '#3f6fb0', sword: 1 })], [/corrupt lord|church|judge|noble/i, P({ hair: 'grey', coat: '#7c4a8c', trim: '#f2c14e', cape: '#54243f' })],
  // gifts
  [/katana|sword|blade|dual wield|excalibur|knife|devour/i, ['sword', {}]], [/pistol|gun\b|rocket/i, ['gun']], [/potion|elixir|medicine|poison|pharmac|drink|chemist/i, ['potion']], [/smartphone|phone/i, ['phone']], [/farm|hoe\b|crop|vegetable|harvest|garden|herb/i, ['hoe']],
  [/stat|status|level|skill|system|appraisal|friend list|minimap|quest|guild card|experience/i, ['window']], [/money|coin|debt|merchant|shopping|trade|market|tax|invoice|gold/i, ['coins']], [/return by death|loop|save and load|regress|again|commutes|time/i, ['loop']], [/magic|chant|mana|spell|staff|barrier|enchant/i, ['staff']], [/titles|crown|coronation|becomes the king/i, ['crown']], [/ship\b|airship|space empire/i, ['ship']],
  // places and fates
  [/castle|capital|academy|school|throne|palace|tomb|tower|empire/i, ['castle']], [/bath|hot spring/i, ['bath']], [/forest|woods|wilderness|great plains/i, ['forest']], [/cave|dungeon|ravine|mine\b|abyss|labyrinth|underground/i, ['cave']], [/mountain|valley|volcano|snow|wasteland|continent/i, ['mountain']], [/sea|port|beach|water|island|lake/i, ['sea']], [/tokyo|modern|japanese army|city|capital/i, ['city']], [/village|house|home|town|\bshop|inn\b|nation|cottage|mansion|apothecary/i, ['house']], [/tent|camp|travel|exile/i, ['tent']],
  [/mayonnaise|curry|rice|karaage|hamburger|pudding|pizza|soup|ramen|bread|food|hungry|cook|chocolate|eating|cutlet|pancake|bento|miso|cake/i, ['bowl']], [/beer|tavern|drinking|drunk|pub/i, ['mug']], [/broken|rejected|divorce|goddess crying|betray|dies|breakdown|death flags|executed/i, ['heart', { broken: 1 }]], [/kiss|love|married|marriage|wedding|harem|confession|proposal|jealous|fianc/i, ['heart']], [/letter|message|notes|evidence/i, ['letter']], [/festival|lantern|parade/i, ['lantern']],
  [/battle|war\b|duel|combat|tournament|revenge|siege|raid|cavalry|army|stampede|charge/i, ['crossed']], [/^"/, ['bubble']], [/dead|death|corpse|grave/i, ['skull']], [/dream|becomes|world/i, ['star']], [/flower|blossom|sakura/i, ['flower']],
];
const hash = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const COATS = ['#3f7f8c', '#cf3f34', '#6fae5a', '#7c4a8c', '#e0a63a', '#3f6fb0', '#8a5a34'];
function doll(t) {
  const h = hash(t.id), hair = Object.keys(HAIR), o = { hair: hair[h % hair.length], coat: COATS[(h >> 4) % COATS.length] };
  if (h & 256) o.long = 1; if (h & 512) o.dress = o.long; if (h & 1024) o.cape = COATS[(h >> 11) % COATS.length]; if ((h >> 5) % 5 === 0) o.sword = 1;
  return ['person', o];
}
function lookOf(t) {
  const places = LOOK.slice(LOOK.findIndex(([re]) => re.source.startsWith('castle')));
  const hit = (t.plaque === 'place' && places.find(([re]) => re.test(t.name))) || LOOK.find(([re]) => re.test(t.name));
  if (hit) return hit[1];
  switch (t.plaque) {
    case 'crossing': return ['wisp'];
    case 'soul': case 'form': case 'bond': return doll(t);
    case 'encounter': return t.sub.startsWith('villains') ? ['demon', { hair: Object.keys(HAIR)[hash(t.id) % 9] }] : ['brute', { c: ['#7f9e52', '#8d7fae', '#b98a6a', '#5f8a8c'][hash(t.id) % 4] }];
    case 'gift': return ['star', {}];
    case 'place': return ['castle', { d: COATS[hash(t.id) % COATS.length] }];
    default: return ['scroll'];
  }
}
const picture = (t) => sprite(...lookOf(t));
// Only living things walk through the story; a trope that is an idea is acted by a doll.
const ACTORS = new Set(['person', 'slime', 'skeleton', 'spider', 'sword', 'vending', 'dragon', 'wolf', 'cat', 'rabbit', 'bird', 'toad', 'brute', 'ghost', 'golem', 'whale', 'tortoise', 'plant', 'cabbage', 'demon', 'godeye', 'mecha', 'bee', 'pig', 'egg', 'bear', 'book']);
const actor = (t) => { const l = lookOf(t); return ACTORS.has(l[0]) ? sprite(...l) : sprite(...(t.plaque === 'encounter' ? ['demon', {}] : doll(t))); };
