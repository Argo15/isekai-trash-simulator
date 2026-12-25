// The pixel stage: the shrine at dusk, the three machines, and the scenes a finished life plays through.
const RARITY = { 5: { name: 'Common', c: '#f4ead2', d: '#cbb994' }, 4: { name: 'Uncommon', c: '#7cc4b4', d: '#3f8a84' }, 3: { name: 'Rare', c: '#e8655a', d: '#a83232' }, 2: { name: 'Very rare', c: '#f4c64a', d: '#b9822a' }, 1: { name: 'One of a kind', c: '#f3a6d0', d: '#7a63c0' } };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function sky(g, pal, h) {
  const n = pal.length - 1, im = [];
  for (let y = 0; y < h; y++) {
    const t = y / h * n, i = Math.min(n - 1, Math.floor(t)), f = (t - i) * 16;
    g.r(0, y, g.w, 1, pal[i]);
    if (f > 1) { g.c.fillStyle = pal[i + 1]; for (let x = 0; x < g.w; x++) if (BAYER[(y % 4) * 4 + (x % 4)] < f) g.c.fillRect(x, y, 1, 1); }
  }
}
function ridge(g, base, amp, c, seed, step = 14) {
  const r = rnd(seed), pts = [[-4, g.h]]; let x = -4;
  while (x < g.w + step) { pts.push([x, base - amp * (0.25 + r() * 0.75)]); x += step * (0.6 + r()); pts.push([x, base - amp * r() * 0.35]); x += step * (0.4 + r()); }
  pts.push([g.w + 40, g.h]); g.p(pts, c);
}
function pines(g, base, c, seed, size = 16) {
  const r = rnd(seed);
  for (let x = -4; x < g.w + 8; x += size * (0.35 + r() * 0.4)) { const s = size * (0.7 + r() * 0.7); g.p([[x, base - s * 1.7], [x + s * 0.45, base - s * 0.5], [x - s * 0.45, base - s * 0.5]], c); g.p([[x, base - s], [x + s * 0.6, base + 2], [x - s * 0.6, base + 2]], c); }
}
function cloud(g, x, y, s, c, d) { g.e(x, y, 13 * s, 4 * s, d); g.e(x - 5 * s, y - 2 * s, 6 * s, 4 * s, c); g.e(x + 4 * s, y - 3 * s, 7 * s, 5 * s, c); g.e(x, y - 1, 12 * s, 3 * s, c); }
function speckle(g, y0, y1, cols, n, seed, w = 2) { const r = rnd(seed); for (let i = 0; i < n; i++) g.r(r() * g.w, y0 + r() * (y1 - y0), 1 + r() * w, 1, cols[Math.floor(r() * cols.length)]); }
function maple(g, x, y, s, seed) {
  const r = rnd(seed);
  g.p([[x - 4 * s, y], [x - 2 * s, y - 30 * s], [x + 3 * s, y - 30 * s], [x + 5 * s, y]], '#5a3228'); g.l(x, y - 24 * s, x - 14 * s, y - 40 * s, '#5a3228', 2); g.l(x, y - 24 * s, x + 14 * s, y - 42 * s, '#5a3228', 2);
  const blobs = Array.from({ length: 11 }, (_, i) => [x + Math.cos(i * 1.9) * 19 * s * r(), y - 44 * s + Math.sin(i * 1.9) * 13 * s, (9 + r() * 5) * s]);
  for (const [bx, by, br] of blobs) g.e(bx, by + 3, br * 1.15, br * 0.95, '#8c2433');
  for (const [bx, by, br] of blobs) g.e(bx, by, br * 1.1, br * 0.85, '#c93a30');
  for (const [bx, by, br] of blobs) for (let i = 0; i < br * 5; i++) { const a = r() * 6.3, k = Math.sqrt(r()) * br * 0.95; g.r(bx + Math.cos(a) * k - 1, by - 2 + Math.sin(a) * k * 0.7, 2, 1, r() < 0.55 ? '#e8653a' : r() < 0.5 ? '#f4a24a' : '#a82c32'); }
}
function stoneLantern(g, x, y) { const c = '#a79c8c', d = '#776b66'; g.r(x - 7, y - 4, 14, 4, d); g.r(x - 3, y - 20, 6, 16, c); g.r(x + 1, y - 20, 2, 16, d); g.r(x - 7, y - 23, 14, 3, c); g.r(x - 5, y - 32, 10, 9, c); g.r(x - 3, y - 30, 6, 6, '#ffd76a'); g.r(x - 1, y - 28, 2, 4, '#fff6cf'); g.p([[x - 10, y - 32], [x - 5, y - 38], [x + 5, y - 38], [x + 10, y - 32]], d); g.r(x - 2, y - 41, 4, 3, c); }

function shrineBack(W, H) {
  const g = Grid(W, H), cx = W >> 1, floor = H - 74;
  sky(g, ['#2f6f86', '#5aa39a', '#a9cfa0', '#f3dc9a', '#f6b465', '#ee8347'], floor);
  g.e(cx + Math.min(W * 0.3, 92), floor - 62, 20, 20, '#fff0bd');
  cloud(g, W * 0.12, 22, 1.4, '#fbe6bd', '#e9ac83'); cloud(g, W * 0.82, 14, 1.1, '#cfe3bb', '#8cc0a4'); cloud(g, W * 0.68, 40, 0.8, '#fbe6bd', '#e9ac83');
  ridge(g, floor, 58, '#6f9a90', 41, 30); ridge(g, floor + 2, 36, '#3f7a78', 77, 22); pines(g, floor + 3, '#28585a', 13, 17); pines(g, floor + 5, '#1c4448', 99, 12);
  // ground and path
  g.r(0, floor, W, H - floor, '#8d9a52'); speckle(g, floor, H, ['#a9b260', '#6f8146', '#c4b663', '#cf6a3a'], W * 1.6, 5, 3);
  g.p([[cx - 34, floor], [cx + 34, floor], [cx + 128, H], [cx - 128, H]], '#cdb891');
  for (let i = 0, y = floor + 3; y < H; i++, y += 4 + i * 1.5) { const k = (y - floor) / (H - floor), half = 34 + 94 * k; g.r(cx - half, y, half * 2, 1, '#a98f6c'); for (let j = -3; j <= 3; j++) g.r(cx + (j + (i % 2) / 2) * half / 3.2, y, 1, 4 + i * 1.5, '#a98f6c'); }
  // the hall
  const b = floor + 8, w = 76;
  g.r(cx - w, b - 5, w * 2, 6, '#8a7a70'); g.r(cx - w + 6, b - 9, w * 2 - 12, 4, '#b7a48c');
  g.r(cx - 62, b - 50, 124, 42, '#f3e3bd'); g.r(cx - 62, b - 50, 124, 6, '#c9a77c');
  g.r(cx - 24, b - 46, 48, 37, '#3a1a26'); g.r(cx - 20, b - 42, 40, 33, '#54243a'); g.e(cx, b - 28, 13, 13, '#e0a63a'); g.e(cx, b - 28, 10, 10, '#ffe59a');
  for (const x of [-64, -26, 21, 59]) { g.r(cx + x, b - 50, 5, 42, '#d9483b'); g.r(cx + x + 3, b - 50, 2, 42, '#a32c30'); g.r(cx + x, b - 11, 5, 3, '#3a2430'); }
  for (const x of [-54, -44, -34, 30, 40, 50]) { g.r(cx + x, b - 40, 6, 20, '#fff7e4'); g.r(cx + x + 2, b - 40, 1, 20, '#b98a5c'); g.r(cx + x, b - 31, 6, 1, '#b98a5c'); }
  g.p([[cx - 90, b - 46], [cx - 70, b - 58], [cx - 40, b - 76], [cx + 40, b - 76], [cx + 70, b - 58], [cx + 90, b - 46], [cx + 80, b - 47], [cx - 80, b - 47]], '#2c6468');
  for (let i = -11; i <= 11; i++) g.l(cx + i * 3.6, b - 75, cx + i * 7.4, b - 49, '#1f4b52'); g.p([[cx - 92, b - 48], [cx - 76, b - 51], [cx + 76, b - 51], [cx + 92, b - 48], [cx + 78, b - 46], [cx - 78, b - 46]], '#e0a63a');
  g.r(cx - 44, b - 80, 88, 5, '#1f4b52'); g.r(cx - 44, b - 80, 88, 1, '#5aa39a'); g.p([[cx - 40, b - 78], [cx - 48, b - 90], [cx - 34, b - 80]], '#e0a63a'); g.p([[cx + 40, b - 78], [cx + 48, b - 90], [cx + 34, b - 80]], '#e0a63a');
  // rope with paper
  for (let x = -26; x <= 26; x++) g.r(cx + x, b - 45 + Math.round(4 * (1 - (x / 26) ** 2)), 1, 3, x % 4 ? '#e9c987' : '#a87a42');
  for (const x of [-16, 0, 16]) { const y = b - 40; g.p([[cx + x - 2, y], [cx + x + 3, y], [cx + x, y + 4], [cx + x + 4, y + 4], [cx + x, y + 10], [cx + x, y + 5], [cx + x - 3, y + 5]], '#fffdf3'); }
  if (W > 290) { maple(g, cx - 122, floor + 14, 1.15, 8); maple(g, cx + 126, floor + 12, 1.25, 21); stoneLantern(g, cx - 92, floor + 26); stoneLantern(g, cx + 92, floor + 26); }
  if (W > 420) { maple(g, cx - 196, floor + 24, 1.5, 31); maple(g, cx + 204, floor + 22, 1.4, 55); stoneLantern(g, cx - 150, H - 22); stoneLantern(g, cx + 150, H - 22); }
  if (W <= 290) { maple(g, 4, floor + 10, 0.95, 8); maple(g, W - 4, floor + 10, 0.95, 21); }
  // the gate, close to us
  const tx = Math.min(cx - 9, 168), top = Math.max(2, floor - 98);
  for (const s of [-1, 1]) { const x = cx + s * tx; g.r(x - 6, top + 10, 12, H - top, '#d9483b'); g.r(x - 5, top + 10, 3, H - top, '#f0745a'); g.r(x + 3, top + 10, 3, H - top, '#9c2a30'); g.r(x - 8, H - 20, 16, 20, '#33222e'); }
  g.r(cx - tx - 14, top + 22, tx * 2 + 28, 7, '#c83c35'); g.r(cx - tx - 14, top + 27, tx * 2 + 28, 2, '#8c2433');
  g.p([[cx - tx - 30, top - 2], [cx - tx, top + 4], [cx + tx, top + 4], [cx + tx + 30, top - 2], [cx + tx + 25, top + 11], [cx - tx - 25, top + 11]], '#d9483b'); g.p([[cx - tx - 32, top - 6], [cx - tx, top], [cx + tx, top], [cx + tx + 32, top - 6], [cx + tx + 30, top], [cx + tx, top + 5], [cx - tx, top + 5], [cx - tx - 30, top]], '#33222e');
  g.r(cx - 11, top + 7, 22, 21, '#33222e'); g.r(cx - 9, top + 9, 18, 17, '#e0a63a'); g.r(cx - 5, top + 12, 10, 1, '#33222e'); g.r(cx - 1, top + 12, 2, 11, '#33222e'); g.r(cx - 6, top + 16, 12, 1, '#33222e'); g.r(cx - 4, top + 22, 8, 1, '#33222e');
  return g.cv;
}

const SKIN = { self: ['#d9483b', '#9c2a30', '#f0745a'], fortune: ['#2f8f8a', '#1c5c62', '#5cc0ae'], destiny: ['#e0a63a', '#a86e24', '#f9d678'] };
const MW = 50, MH = 74;
const machineArt = {};
function machine(id) {
  if (machineArt[id]) return machineArt[id];
  const g = Grid(MW, MH), [c, d, l] = SKIN[id], r = rnd(hash(id) % 9999 + 7);
  g.p([[1, 13], [9, 5], [41, 5], [49, 13]], d); g.r(8, 3, 34, 3, l); g.r(1, 12, 48, 3, '#33222e');
  g.r(5, 15, 40, 28, '#cfe9e4'); g.r(6, 16, 38, 26, '#a5d3d2');
  const cols = Object.values(RARITY);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const x = 9 + i * 6.4 + (row % 2) * 2 - 1, y = 38 - row * 5.4 - r() * 2, k = cols[Math.floor(r() * 5)]; if (x < 42 && y > 19) { g.e(x, y, 3.6, 3.6, INK); g.e(x, y, 2.8, 2.8, '#fffaf0'); g.c.save(); g.c.beginPath(); g.c.rect(0, Math.round(y), 60, 9); g.c.clip(); g.e(x, y, 2.8, 2.8, k.c); g.c.restore(); } }
  g.l(9, 18, 9, 30, '#fff', 2); g.r(12, 18, 2, 5, '#fff');
  g.r(3, 15, 3, 28, c); g.r(44, 15, 3, 28, c);
  g.r(3, 42, 44, 28, c); g.r(3, 42, 44, 2, l); g.r(43, 44, 4, 26, d); g.r(3, 66, 44, 4, d); g.r(6, 70, 7, 4, '#33222e'); g.r(37, 70, 7, 4, '#33222e');
  g.e(17, 54, 8, 8, d); g.e(17, 54, 6.5, 6.5, '#fff0c4'); g.r(30, 47, 11, 5, '#33222e'); g.r(34, 48, 3, 3, '#f4c64a');
  g.e(35, 61, 7.5, 6.5, '#33222e'); g.e(35, 62, 5, 4, '#54243a');
  return machineArt[id] = finish(g, true);
}
let deity;
function deityArt() {
  if (deity) return deity;
  const g = Grid(36, 48), h = '#f6efe2', x = 18;
  for (const a of [-1, 1]) { g.e(x + a * 13, 32, 5, 9, '#e8a04a'); g.e(x + a * 15, 25, 3, 4, '#fff7e4'); }
  g.p([[9, 12], [27, 12], [29, 38], [7, 38]], h);
  g.p([[13, 24], [23, 24], [28, 45], [8, 45]], '#d9483b'); g.p([[11, 23], [25, 23], [26, 34], [10, 34]], '#fffdf3'); g.p([[11, 24], [4, 35], [10, 37], [14, 28]], '#fffdf3'); g.p([[25, 24], [32, 35], [26, 37], [22, 28]], '#fffdf3'); g.l(15, 23, 18, 28, '#d9483b'); g.l(21, 23, 18, 28, '#d9483b'); g.r(10, 33, 16, 3, '#e0a63a');
  g.e(x, 15, 9, 8.5, '#f6cda2'); g.e(x, 9.5, 10, 6, h); g.r(8, 9, 3, 13, h); g.r(25, 9, 3, 13, h); g.p([[10, 10], [26, 10], [23, 15], [19, 12], [16, 15], [12, 13]], h);
  g.p([[9, 8], [8, 0], [15, 5]], '#e8a04a'); g.p([[27, 8], [28, 0], [21, 5]], '#e8a04a'); g.r(10, 3, 2, 3, '#fff7e4'); g.r(24, 3, 2, 3, '#fff7e4');
  g.r(12, 15, 5, 3, '#33222e'); g.r(19, 15, 5, 3, '#33222e'); g.r(17, 15, 2, 1, '#33222e'); g.r(13, 15, 2, 1, '#8fdcd2'); g.r(20, 15, 2, 1, '#8fdcd2'); g.r(16, 20, 4, 1, '#a8433c'); g.r(20, 19, 1, 1, '#a8433c');
  g.r(3, 33, 9, 6, '#f4c64a'); g.r(4, 35, 7, 1, '#8a5a34');
  return deity = finish(g);
}
function capsuleArt(common, size) {
  const g = Grid(size * 2 + 4, size * 2 + 4), k = RARITY[common], m = size + 2;
  g.e(m, m, size, size, '#fffaf0'); g.c.save(); g.c.beginPath(); g.c.rect(0, m, 99, 99); g.c.clip(); g.e(m, m, size, size, k.c); g.e(m - 1, m - 1, size - 2, size - 2, k.c); g.c.restore(); g.r(3, m - 1, size * 2 - 2, 2, k.d); g.r(m - size * 0.5, m - size * 0.6, Math.max(2, size * 0.25), Math.max(2, size * 0.25), '#fff');
  if (common === 1) for (let i = 0; i < 5; i++) g.r(m - size * 0.6 + i * size * 0.28, m + size * 0.35, 2, 2, ['#e8655a', '#f4c64a', '#7cc4b4', '#5b9bd8', '#fff'][i]);
  return finish(g);
}
const caps = {}; const capsule = (c, s) => caps[c + '-' + s] ||= capsuleArt(c, s);

// ---- Scenes for the life story ----
const PLACES = {
  field: { sky: ['#4aa3c9', '#8fd0dd', '#e4f2cf'], far: '#7fb8a0', ground: '#7fae4a', dots: ['#9cc75e', '#5f8f3f', '#f4e07a'], kind: 'hills' },
  town: { sky: ['#4a93b8', '#a5d6d6', '#fbe9c0'], far: '#7fa8a0', ground: '#c9a878', dots: ['#b08a5c', '#e0c494'], kind: 'houses' },
  castle: { sky: ['#5a8fc0', '#b9d8dd', '#fbe2c4'], far: '#8fa3b5', ground: '#a8b35e', dots: ['#c4c974', '#7f8f46'], kind: 'castle' },
  forest: { sky: ['#1f5a5a', '#3f8a74', '#a9cfa0'], far: '#2f6f5e', ground: '#3f6b3f', dots: ['#5a8a4a', '#2c4f34', '#e0a63a'], kind: 'pines' },
  cave: { sky: ['#1a1a2c', '#28324c', '#355a70'], far: '#2a2a40', ground: '#4a4258', dots: ['#6a6078', '#8fdcd2', '#332c44'], kind: 'cave' },
  waste: { sky: ['#6b2a40', '#b8503e', '#f0a45a'], far: '#7a3a44', ground: '#8f5a44', dots: ['#a8704e', '#5f3438'], kind: 'crags' },
  sea: { sky: ['#4aa3c9', '#a5dbe2', '#fdf0d0'], far: '#3f87a8', ground: '#eed9a0', dots: ['#d9bd7c', '#fff7e4'], kind: 'sea' },
  city: { sky: ['#2a3558', '#6a5a8a', '#f09a7a'], far: '#3a4468', ground: '#5a5a68', dots: ['#6f6f7c', '#4a4a58'], kind: 'city' },
  spirit: { sky: ['#24506a', '#3f9a9a', '#f6d79a'], far: '#2c6a7a', ground: '#8c3a3a', dots: ['#a84c44', '#6b2a32'], kind: 'lanterns' },
  digital: { sky: ['#10344a', '#1f6a80', '#5dd6b8'], far: '#164a60', ground: '#143c50', dots: ['#5dd6b8', '#2f87a8'], kind: 'grid' },
  space: { sky: ['#14182c', '#1f2a4c', '#3a4a7a'], far: '#2a3558', ground: '#7a7f92', dots: ['#949aac', '#5a6078'], kind: 'stars' },
  street: { sky: ['#26304e', '#4a5a80', '#d98a72'], far: '#343f60', ground: '#4c4c5a', dots: ['#5c5c6a', '#40404e'], kind: 'street' },
  hall: { sky: ['#54243a', '#7a3440', '#8c4a48'], far: '#3a1a26', ground: '#b08a6a', dots: ['#c9a27c', '#94704f'], kind: 'hall' },
  void: { sky: ['#f3ead2', '#fbf4e2', '#fffdf6'], far: '#e6d9ba', ground: '#fffdf6', dots: ['#e6d9ba', '#f0e4c8'], kind: 'clouds' },
  room: { sky: ['#2f3350', '#3a4064', '#4a5078'], far: '#262a44', ground: '#7a5a48', dots: ['#8a6a54', '#684a3c'], kind: 'room' },
  dusk: { sky: ['#3f6f86', '#a9b890', '#f6c265', '#ee8347', '#d9583f'], far: '#6b4a58', ground: '#6f6a3f', dots: ['#8a8248', '#54522f', '#e8853a'], kind: 'hills' },
};
function placeOf(t) {
  const s = t.name + ' ' + t.sub;
  return [[/bath|spirit|afterlife|gods|night|lantern/i, 'spirit'], [/space|void|titan|grey fog/i, 'space'], [/digital|game laws|steel castle|simulation|dying here/i, 'digital'], [/tokyo|modern|convenience|trains|japanese army|earth/i, 'city'], [/sea\b|port|water|lake|island|oasis|canal/i, 'sea'], [/cave|dungeon|mine|underground|ravine|tomb|slums|prison/i, 'cave'], [/forest|treehouse|trees|wood/i, 'forest'], [/demon|waste|volcano|desert|swamp|miasma|edge of|curse|sin/i, 'waste'], [/school|castle|palace|academy|throne|noble|empire|capital|grand houses|king/i, 'castle'], [/wilderness|meadow|plains|valley|magic-and-nature/i, 'field']].find(([re]) => re.test(s))?.[1] || 'town';
}
function crossingPlace(t) {
  const s = t.sub;
  return s.includes('traffic') ? 'street' : s.includes('summoned') ? 'hall' : s.includes('game') ? 'digital' : s.includes('between') ? 'void' : s.includes('other-ways') || s.includes('story') ? 'room' : s.includes('five') ? 'field' : 'forest';
}
const backs = {};
function backdrop(kind, W, H) {
  const key = kind + W + 'x' + H; if (backs[key]) return backs[key];
  const g = Grid(W, H), p = PLACES[kind], f = Math.round(H * 0.7), r = rnd(kind.length * 991 + 5);
  sky(g, p.sky, f);
  const k = p.kind;
  if (k === 'hills' || k === 'houses' || k === 'castle' || k === 'sea') { cloud(g, W * 0.2, H * 0.16, 1.6, '#fffaf0', '#d6e2d8'); cloud(g, W * 0.75, H * 0.1, 1.2, '#fffaf0', '#d6e2d8'); }
  if (k === 'hills') { if (kind === 'dusk') { g.e(W / 2, f - 14, 30, 30, '#ffe7a0'); } ridge(g, f, 46, p.far, 9, 26); ridge(g, f + 2, 24, kind === 'dusk' ? '#4f3a44' : '#5f9a6a', 33, 20); }
  if (k === 'houses') { ridge(g, f, 50, p.far, 9, 30); for (let x = -8; x < W; x += 34) { const h = sprite('house', { c: ['#c9603a', '#b8503e', '#d98a4a'][(x + 8) / 34 % 3] }), s = 1 + (((x + 8) / 34) % 2) * 0.5; g.c.imageSmoothingEnabled = false; g.c.drawImage(h, x, f - 32 * s + 3, 34 * s, 34 * s); } }
  if (k === 'castle') { ridge(g, f, 44, p.far, 9, 30); g.c.imageSmoothingEnabled = false; g.c.drawImage(sprite('castle', { d: '#3f6fb0' }), Math.round(W / 2 - 51), f - 99, 102, 102); pines(g, f + 3, '#4f7a4a', 5, 12); }
  if (k === 'pines') { pines(g, f - 6, '#2f7060', 3, 34); pines(g, f, '#1f5448', 8, 26); pines(g, f + 3, '#143c38', 12, 18); }
  if (k === 'cave') { ridge(g, f, 40, p.far, 9, 16); for (let i = 0; i < W / 14; i++) { const x = r() * W, l = 10 + r() * 34; g.p([[x - 6, 0], [x + 6, 0], [x, l]], '#141424'); } for (let i = 0; i < 9; i++) { const x = r() * W, s = 5 + r() * 12; g.p([[x, f + 4 - s * 2], [x + s * 0.5, f + 4], [x - s * 0.5, f + 4]], i % 2 ? '#5db7d6' : '#8fdcd2'); g.p([[x, f + 4 - s * 2], [x + s * 0.5, f + 4], [x, f + 4]], '#3f7f9c'); } }
  if (k === 'crags') { g.e(W * 0.72, H * 0.25, 15, 15, '#ffd98a'); ridge(g, f, 80, p.far, 19, 14); ridge(g, f + 2, 34, '#54283a', 44, 10); }
  if (k === 'sea') { g.r(0, f - 34, W, 40, p.far); speckle(g, f - 32, f, ['#8fd0e0', '#5fa8c4', '#dff4f4'], W, 6, 9); g.c.drawImage(sprite('sea'), Math.round(W * 0.7), f - 50); }
  if (k === 'city' || k === 'street') { for (const [c, m, sd] of [[p.far, 90, 3], [kind === 'street' ? '#262e4a' : '#2c3454', 62, 8]]) { const q = rnd(sd * 71); for (let x = -5; x < W; x += 16 + q() * 14) { const h = m * (0.4 + q() * 0.6), w = 14 + q() * 14; g.r(x, f - h, w, h + 2, c); for (let y = f - h + 5; y < f - 5; y += 6) for (let i = 3; i < w - 3; i += 5) if (q() < 0.4) g.r(x + i, y, 2, 3, '#f9d98a'); } } }
  if (k === 'lanterns') { ridge(g, f, 50, p.far, 9, 26); g.c.drawImage(sprite('gate'), Math.round(W / 2 - 51), f - 97, 102, 102); for (let x = 6; x < W; x += 22) g.c.drawImage(sprite('lantern'), x, 6 + Math.round(6 * Math.sin(x)), 20, 20); }
  if (k === 'grid') for (let i = 0; i < 60; i++) g.r(r() * W, r() * f, 2, 2 + r() * 8, i % 3 ? '#2f87a8' : '#8ff0d8');
  if (k === 'stars') { for (let i = 0; i < 120; i++) g.r(r() * W, r() * f, 1, 1, i % 4 ? '#fff' : '#f9d98a'); g.e(W * 0.75, H * 0.28, 24, 24, '#d98a5a'); g.ring(W * 0.75, H * 0.28, 38, 8, '#f3d9a0', 2); }
  if (k === 'hall') { for (let x = 10; x < W; x += 46) { g.r(x, 0, 12, f, '#94606a'); g.r(x + 9, 0, 3, f, '#6b3a4c'); g.r(x + 22, 20, 14, 40, '#f4c64a'); g.r(x + 24, 22, 10, 36, '#8fd0dd'); } }
  if (k === 'clouds') for (let i = 0; i < 9; i++) cloud(g, r() * W, f - 10 + r() * 30, 1 + r() * 1.5, '#fff', p.far);
  if (k === 'room') { g.r(W * 0.6, 22, 54, 44, '#8a6a54'); g.r(W * 0.6 + 3, 25, 48, 38, '#1f3a5c'); g.e(W * 0.6 + 36, 36, 6, 6, '#f6e6a8'); g.r(W * 0.6 + 26, 25, 2, 38, '#8a6a54'); g.r(16, f - 60, 40, 62, '#684a3c'); for (let y = 0; y < 4; y++) for (let i = 0; i < 7; i++) g.r(19 + i * 5, f - 56 + y * 15, 4, 11, ['#cf3f34', '#e0a63a', '#3f7f8c', '#fbf0d0'][(i + y) % 4]); }
  g.r(0, f, W, H - f, p.ground); speckle(g, f + 2, H, p.dots, W * 1.2, 11, 4);
  if (k === 'street') { for (let x = -10; x < W; x += 40) g.r(x, f + (H - f) * 0.45, 22, 3, '#f3ead2'); g.r(0, f, W, 3, '#8a8a98'); }
  if (k === 'grid') { for (let i = -12; i <= 12; i++) g.l(W / 2 + i * 14, f, W / 2 + i * 44, H, '#5dd6b8'); for (let y = f, d = 3; y < H; y += d, d *= 1.5) g.r(0, y, W, 1, '#5dd6b8'); }
  if (k === 'hall') g.p([[W / 2 - 22, f], [W / 2 + 22, f], [W / 2 + 60, H], [W / 2 - 60, H]], '#b8362c');
  return backs[key] = g.cv;
}

const Stage = {
  cv: null, W: 0, H: 0, k: 1, mode: 'shrine', shake: {}, drop: null, story: null, still: false,
  init(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.leaves = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.03 + Math.random() * 0.04, p: i })); this.t0 = performance.now(); },
  resize(w, h) {
    const d = Math.max(1, window.devicePixelRatio || 1);
    this.k = Math.max(1, Math.floor(Math.min(h / 155, w / 190) * d)) / d; this.W = Math.ceil(w / this.k); this.H = Math.ceil(h / this.k);
    this.cv.width = this.W; this.cv.height = this.H; this.cv.style.width = this.W * this.k + 'px'; this.cv.style.height = this.H * this.k + 'px';
    this.back = shrineBack(this.W, this.H); for (const key in backs) delete backs[key];
  },
  machineX(i) { return Math.round(this.W / 2 + (i - 1) * Math.min(Math.max(76, 102 / this.k), this.W / 3.15)); },
  machineBase() { return this.H - Math.round(48 / this.k) - 3; },
  draw(now) {
    const t = (now - this.t0) / 1000, c = this.c; c.imageSmoothingEnabled = false;
    if (this.mode === 'story' && this.story) this.drawStory(c, t); else this.drawShrine(c, t);
  },
  blit(im, x, y, s = 1, flip) { const c = this.c, w = im.width * s, h = im.height * s; c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1); c.drawImage(im, -Math.round(w / 2), -Math.round(h), Math.round(w), Math.round(h)); c.restore(); },
  shadow(x, y, r) { this.c.fillStyle = 'rgba(42,20,32,.35)'; for (let i = -2; i <= 2; i++) { const w = r * Math.sqrt(1 - (i / 3) ** 2); this.c.fillRect(Math.round(x - w), Math.round(y + i), Math.round(w * 2), 1); } },
  drawShrine(c, t) {
    const { W, H } = this, still = this.still ? 0 : 1;
    c.drawImage(this.back, 0, 0);
    ['self', 'fortune', 'destiny'].forEach((id, i) => {
      const x = this.machineX(i), y = this.machineBase(), sh = this.shake[id] > t ? Math.round(Math.sin(t * 70) * 1.6) * still : 0;
      this.shadow(x, y - 1, 26); this.blit(machine(id), x + sh, y);
      const a = this.shake[id] > t ? t * 14 : 0.6, kx = x - 8 + sh, ky = y - 20; c.fillStyle = '#33222e';
      for (let j = -5; j <= 5; j++) c.fillRect(Math.round(kx + Math.cos(a) * j) - 1, Math.round(ky + Math.sin(a) * j) - 1, 2, 2);
    });
    // The goddess on duty sits on the middle machine.
    this.blit(deityArt(), W / 2, this.machineBase() - MH + 10 + Math.round(Math.sin(t * 2) * still));
    if (this.drop) { const d = this.drop, p = Math.min(1, (t - d.t) / 0.55), y = this.machineBase(); this.blit(capsule(d.common, 6), this.machineX(d.i) + 10 + p * 6, y + 2 - Math.abs(Math.sin(p * 7)) * 12 * (1 - p)); }
    if (still) for (const l of this.leaves) { l.y += l.v / 60; if (l.y > 1.05) { l.y = -0.05; l.x = Math.random(); } const x = (l.x * W + Math.sin(t + l.p) * 9 + t * 5) % W; c.fillStyle = ['#e8653a', '#c93a30', '#f4a24a'][l.p % 3]; const f = Math.sin(t * 4 + l.p) > 0; c.fillRect(Math.round(x), Math.round(l.y * H), f ? 3 : 2, f ? 2 : 3); }
  },
  // story = { scene: 0..5, start: seconds, life: { plaque: trope } }
  drawStory(c, t) {
    const { W, H, story: s } = this, L = s.life, e = t - s.start, f = Math.round(H * 0.7) + 14, big = W < 260 ? 1.5 : 2, still = this.still, mid = W / 2;
    const bob = still ? 0 : Math.round(Math.sin(t * 5) * 1.4), hero = actor(L.form), friend = actor(L.bond), foe = actor(L.encounter), home = placeOf(L.place);
    const flash = (at, len = 0.35, col = '#fffdf3') => { const k = 1 - (e - at) / len; if (!still && e > at && k > 0) { c.globalAlpha = k; c.fillStyle = col; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } };
    const rays = (x, y, col) => { c.fillStyle = col; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + (still ? 0 : t * 0.4); for (let q = 22; q < 62; q += 3) c.fillRect(Math.round(x + Math.cos(a) * q), Math.round(y + Math.sin(a) * q), 2, 2); } };
    const float = (im, x, y, k) => this.blit(im, x, y + (still ? 0 : Math.round(Math.sin(t * 2.4) * 3)), k);
    if (s.scene === 0) {
      const where = crossingPlace(L.crossing), p = still ? 1 : Math.min(1, e / 1.1); c.drawImage(backdrop(where, W, H), 0, 0);
      if (where === 'street') { this.shadow(mid + 30, f, 14); if (p < 1) this.blit(doll(L.soul) && sprite(...doll(L.soul)), mid + 30, f, big); else float(sprite('wisp'), mid + 34, f - 40 - Math.min(30, (e - 1) * 9), big); this.blit(picture(L.crossing), -40 + p * (mid + 34), f + 8, big * 1.4); flash(1.05, 0.6); }
      else { rays(mid, f - 36, PLACES[where].dots.at(-1)); this.shadow(mid, f, 24); this.blit(picture(L.crossing), mid, f, big * 1.4); if (e > 0.8) float(sprite('wisp'), mid + 52, f - 30, big * 0.8); flash(0.8, 0.5); }
    } else if (s.scene === 1) {
      c.drawImage(backdrop('field', W, H), 0, 0); rays(mid, f - 30, '#fff2bd'); this.shadow(mid, f, 24);
      if (e < 0.9 && !still) float(sprite('wisp'), mid, f - 8, big); else this.blit(hero, mid, f + bob, big * 1.3); flash(0.8, 0.6);
    } else if (s.scene === 2) {
      c.drawImage(backdrop(home, W, H), 0, 0); this.shadow(mid - 24, f, 20); this.blit(hero, mid - 24, f + bob, big); rays(mid + 36, f - 44, '#f9d65c'); float(picture(L.gift), mid + 36, f - 26, big * 0.9);
    } else if (s.scene === 3) {
      const bd = backdrop(home, W, H), walk = still ? 0 : Math.round(e * 14) % (W * 2); c.save(); c.drawImage(bd, -walk, 0); c.translate(W - walk + W, 0); c.scale(-1, 1); c.drawImage(bd, 0, 0); c.restore(); if (walk > W) c.drawImage(bd, W * 2 - walk, 0);
      this.shadow(mid - 34, f, 18); this.shadow(mid + 30, f, 18); this.blit(hero, mid - 34, f + bob, big); this.blit(friend, mid + 30, f - bob, big); if (e > 1) float(sprite('heart'), mid - 2, f - 62, 0.6);
    } else if (s.scene === 4) {
      c.drawImage(backdrop('waste', W, H), 0, 0); const jab = still ? 0 : Math.max(0, Math.sin(t * 3)) * 9, hx = mid - W * 0.24, fx = mid + W * 0.2;
      this.shadow(hx, f, 18); this.shadow(hx - 24, f - 8, 14); this.shadow(fx, f, 36); this.blit(friend, hx - 24, f - 8 - bob, big * 0.8); this.blit(hero, hx + jab, f + bob, big); this.blit(foe, fx + (jab > 7 ? 2 : 0), f + 4, big * 1.8, true);
      if (jab > 5) { c.fillStyle = '#fff'; for (let i = 0; i < 16; i++) c.fillRect(Math.round(fx - 30 + i * 2.4), Math.round(f - 66 + i * 3), 3, 2); }
    } else {
      c.drawImage(backdrop('dusk', W, H), 0, 0); this.shadow(mid - 30, f, 18); this.shadow(mid + 30, f, 18); this.blit(hero, mid - 30, f + bob, big); this.blit(friend, mid + 30, f - bob, big); rays(mid, f - 78, '#fff2bd'); float(picture(L.fate), mid, f - 74, big * 0.9);
    }
    flash(0, 0.3, '#2a1420');
  },
};
