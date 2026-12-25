// Clay and cardboard: the materials, and a small model for every trope.
import * as THREE from 'three';
import { SLOTS } from './logic.js';

const slotColor = Object.fromEntries(SLOTS.map((s) => [s.id, s.color]));
export const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/* ---------- surfaces ---------- */
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
function texture(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const rand = (a, b) => a + Math.random() * (b - a);

// Thumbprints: patches of curved ridges, plus dents.
const thumbprints = texture(canvas(512, 512, (g, w) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 90; i++) {
    const r = rand(20, 60), x = rand(0, w), y = rand(0, w), d = g.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, Math.random() < 0.5 ? 'rgba(40,40,40,.35)' : 'rgba(220,220,220,.3)'); d.addColorStop(1, 'rgba(128,128,128,0)');
    g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 26; i++) {
    g.save(); g.translate(rand(0, w), rand(0, w)); g.rotate(rand(0, 6.3));
    g.beginPath(); g.ellipse(0, 0, 34, 46, 0, 0, 7); g.clip();
    g.lineWidth = 2.2; g.strokeStyle = 'rgba(50,50,50,.4)';
    for (let r = 4; r < 80; r += 6) { g.beginPath(); g.ellipse(0, 22, r * 0.8, r, 0, 0, 7); g.stroke(); }
    g.restore();
  }
}));

function kraft(base, fleck) {
  return canvas(512, 512, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 12) { g.fillStyle = `rgba(80,45,15,${rand(0.03, 0.08)})`; g.fillRect(0, y, w, 5); }
    for (let i = 0; i < 2600; i++) {
      g.strokeStyle = Math.random() < 0.5 ? fleck : 'rgba(255,240,210,.22)';
      const x = rand(0, w), y = rand(0, w), a = rand(-0.5, 0.5), l = rand(3, 13);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke();
    }
  });
}
const kraftMap = texture(kraft('#c79a64', 'rgba(90,55,20,.28)'));
const paperMap = texture(kraft('#f4efe4', 'rgba(120,100,70,.16)'));
kraftMap.colorSpace = paperMap.colorSpace = THREE.SRGBColorSpace;

// The cut edge of a sheet: a wave between two liners.
const flute = texture(canvas(128, 32, (g, w, h) => {
  g.fillStyle = '#6d4a26'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9b07a'; g.lineWidth = 5; g.beginPath();
  for (let x = 0; x <= w; x += 2) g.lineTo(x, h / 2 + Math.sin(x / w * Math.PI * 8) * h * 0.33);
  g.stroke();
  g.fillStyle = '#d9b07a'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
}));
flute.colorSpace = THREE.SRGBColorSpace;

export const clay = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, bumpMap: thumbprints, bumpScale: 2.2 });
const edge = new THREE.MeshStandardMaterial({ map: flute, roughness: 1 });
const sheets = new Map();
const sheet = (color) => {
  if (!sheets.has(color)) sheets.set(color, new THREE.MeshStandardMaterial({ map: color ? paperMap : kraftMap, color: color || '#ffffff', roughness: 1 }));
  return sheets.get(color);
};
// New random bump offset a few times a second: the "boil" of stop-motion clay.
export const boil = () => thumbprints.offset.set(Math.random(), Math.random());

// A sheet of cardboard. The thinnest side shows the corrugation. color paints the faces.
export function card(w, h, d, color) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const thin = Math.min(w, h, d);
  const mats = dims.map(([a, b], f) => {
    const cut = Math.min(a, b) === thin && thin < 0.3;
    for (let i = f * 4; i < f * 4 + 4; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      if (cut) a > b ? uv.setXY(i, u * a / (thin * 4), v) : uv.setXY(i, v * b / (thin * 4), u);
      else uv.setXY(i, u * a / 3, v * b / 3);
    }
    return cut ? edge : sheet(color);
  });
  return shadowed(new THREE.Mesh(g, mats));
}
// A flat cut-out from a list of points.
export function cutout(points, depth, color) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  return shadowed(new THREE.Mesh(g, [sheet(color), sheet(null)]));
}
const shadowed = (m) => { m.castShadow = m.receiveShadow = true; return m; };

/* ---------- modelling ---------- */
// Lumps: nudges points and tilts normals by the same soft noise, so nothing looks machine made.
const lump = (x, y, z) => Math.sin(x * 7 + y * 3) * Math.sin(y * 8 - z * 4) + Math.sin(z * 7 + x * 4) * 0.6;
function handmade(g, amount) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), m = new THREE.Vector3(), d = new THREE.Vector3(), e = 0.02;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); m.fromBufferAttribute(n, i);
    const f = lump(v.x, v.y, v.z);
    d.set(lump(v.x + e, v.y, v.z) - f, lump(v.x, v.y + e, v.z) - f, lump(v.x, v.y, v.z + e) - f).multiplyScalar(amount / e);
    v.addScaledVector(m, f * amount);
    m.sub(d.addScaledVector(m, -d.dot(m))).normalize();
    p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, m.x, m.y, m.z);
  }
  return g;
}
function softBox(w, h, d, r = 0.07) {
  const g = new THREE.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal;
  const half = new THREE.Vector3(w, h, d).multiplyScalar(0.5), v = new THREE.Vector3(), c = new THREE.Vector3();
  r = Math.min(r, half.x, half.y, half.z);
  const inner = half.clone().subScalar(r);
  const near = (x, H) => (Math.abs(x) / H > 0.9 ? Math.sign(x) * H : Math.abs(x) / H > 0.3 ? Math.sign(x) * (H - r) : 0);
  for (let i = 0; i < p.count; i++) {
    v.set(near(p.getX(i), half.x), near(p.getY(i), half.y), near(p.getZ(i), half.z));
    c.copy(v).clamp(inner.clone().negate(), inner);
    v.sub(c).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    c.addScaledVector(v, r);
    p.setXYZ(i, c.x, c.y, c.z);
  }
  return g;
}

// ConeGeometry in three 0.169 drops faces when it has more than one height segment, so use a very sharp cylinder.
const point = (r, h, around, tall) => new THREE.CylinderGeometry(0.002, r, h, around, tall);

// A lump of clay being built up. Every call adds a piece; done() bakes them into one mesh.
export class Clay {
  constructor(amount = 0.016) { this.bits = []; this.amount = amount; }
  add(g, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale));
    g.applyMatrix4(m);
    handmade(g, this.amount);
    const flat = g.index ? g.toNonIndexed() : g, c = new THREE.Color(color), n = flat.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.bits.push(flat);
    return this;
  }
  ball(r, color, at, scale, rot) { return this.add(new THREE.SphereGeometry(r, 18, 13), color, at, rot, scale); }
  box(w, h, d, color, at, rot) { return this.add(softBox(w, h, d), color, at, rot); }
  roll(r1, r2, h, color, at, rot) { return this.add(new THREE.CylinderGeometry(r1, r2, h, 14, 3), color, at, rot); }
  cone(r, h, color, at, rot) { return this.add(point(r, h, 14, 3), color, at, rot); }
  ring(r, t, color, at, rot, scale) { return this.add(new THREE.TorusGeometry(r, t, 9, 22), color, at, rot, scale); }
  eyes(x, y, z, r = 0.075) {
    for (const s of [-1, 1]) this.ball(r, '#fffaf0', [s * x, y, z]).ball(r * 0.55, '#211c1a', [s * x, y, z + r * 0.7]);
    return this;
  }
  done() {
    const g = new THREE.BufferGeometry();
    for (const [key, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) {
      const arrays = this.bits.map((b) => b.attributes[key].array), out = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
      let o = 0;
      for (const a of arrays) { out.set(a, o); o += a.length; }
      g.setAttribute(key, new THREE.BufferAttribute(out, size));
    }
    return shadowed(new THREE.Mesh(g, clay));
  }
}

const SKIN = '#f3c39c', INK = '#2b2523', WHITE = '#fbf3e4', STEEL = '#aeb9bd', GOLD = '#f0b429', WOOD = '#8f5a33';
const HAIR = ['#2b2523', '#f0c04a', '#7a4a2a', '#e98aa8', '#5b7fc7', '#e8e4dc', '#b3392f', '#58a08a'];

// A big-headed clay person. Options add hats, ears, horns and so on.
function person(k, c, h, o = {}) {
  const hair = o.hair || HAIR[h % HAIR.length], y = 0.16;
  k.cone(0.3, 0.55, o.dress || c, [0, -0.28, 0]).ball(0.09, SKIN, [-0.25, -0.2, 0.08]).ball(0.09, SKIN, [0.25, -0.2, 0.08]);
  k.ball(0.3, o.skin || SKIN, [0, y, 0]).ball(0.325, hair, [0, y + 0.07, -0.05], [1, 0.95, 0.95]);
  k.ball(0.265, o.skin || SKIN, [0, y - 0.05, 0.085]);
  k.ball(0.035, INK, [-0.1, y - 0.03, 0.34]).ball(0.035, INK, [0.1, y - 0.03, 0.34]).ball(0.03, '#e2705a', [0, y - 0.14, 0.33], [1.6, 0.7, 0.6]);
  k.ball(0.11, hair, [-0.14, y + 0.2, 0.2], [1.2, 0.7, 0.7]).ball(0.11, hair, [0.13, y + 0.2, 0.2], [1.2, 0.7, 0.7]);
  if (o.long) k.ball(0.17, hair, [-0.26, y - 0.18, -0.08], [0.7, 1.9, 0.8]).ball(0.17, hair, [0.26, y - 0.18, -0.08], [0.7, 1.9, 0.8]);
  if (o.ears) for (const s of [-1, 1]) k.cone(0.1, 0.24, hair, [s * 0.2, y + 0.38, -0.02], [0, 0, -s * 0.25]);
  if (o.elf) for (const s of [-1, 1]) k.cone(0.065, 0.28, SKIN, [s * 0.38, y, 0], [0, 0, -s * 1.45]);
  if (o.horns) for (const s of [-1, 1]) k.cone(0.07, 0.28, INK, [s * 0.19, y + 0.37, 0.02], [0, 0, -s * 0.45]);
  if (o.crown) crown(k, 0, y + 0.36, 0.16);
  if (o.halo) k.ring(0.17, 0.03, GOLD, [0, y + 0.47, 0], [1.4, 0, 0]);
  if (o.glasses) for (const s of [-1, 1]) k.ring(0.08, 0.018, INK, [s * 0.11, y - 0.03, 0.35]);
  if (o.hat) k.roll(0.36, 0.36, 0.04, c, [0, y + 0.25, 0]).cone(0.2, 0.36, c, [0.02, y + 0.42, 0], [0, 0, -0.2]);
  if (o.band) k.box(0.4, 0.07, 0.08, WHITE, [0, y + 0.27, 0.13]);
  if (o.holds) k.box(0.26, 0.2, 0.1, o.holds, [0.1, -0.2, 0.28], [0, 0.2, 0.15]);
}
function crown(k, x, y, r) {
  k.roll(r, r, 0.12, GOLD, [x, y, 0]);
  for (let i = 0; i < 5; i++) k.cone(0.05, 0.15, GOLD, [x + Math.cos(i * 1.257) * r * 0.85, y + 0.11, Math.sin(i * 1.257) * r * 0.85]);
}
function blade(k, c, x = 0, tilt = 0.6) {
  k.box(0.15, 0.8, 0.06, STEEL, [x + 0.12, 0.17, 0], [0, 0, -tilt]).box(0.4, 0.09, 0.12, c, [x - 0.13, -0.2, 0], [0, 0, -tilt]).roll(0.05, 0.05, 0.28, WOOD, [x - 0.24, -0.35, 0], [0, 0, -tilt]);
}
function house(k, c) {
  k.box(0.6, 0.45, 0.5, WHITE, [0, -0.2, 0]).add(point(0.56, 0.45, 4, 2), c, [0, 0.24, 0], [0, 0.785, 0]);
  k.box(0.14, 0.24, 0.05, WOOD, [0.1, -0.3, 0.26]).box(0.13, 0.13, 0.05, '#ffe08a', [-0.15, -0.16, 0.26]).box(0.1, 0.24, 0.1, WOOD, [0.2, 0.33, 0]);
}
function book(k, c) {
  k.box(0.68, 0.84, 0.05, c, [0, 0, 0.13]).box(0.68, 0.84, 0.05, c, [0, 0, -0.13]).box(0.6, 0.76, 0.22, WHITE, [0.02, 0, 0]).box(0.07, 0.84, 0.3, c, [-0.32, 0, 0]);
  k.ball(0.13, GOLD, [0.03, 0.08, 0.16], [1, 1, 0.3]);
}
function beast(k, fur, belly, o = {}) {
  k.ball(0.32, fur, [0, -0.17, -0.12], [0.95, 0.85, 1.15]).ball(0.27, fur, [0, 0.16, 0.15]).ball(0.13, belly, [0, 0.07, 0.37], [1, 0.75, 0.9]);
  k.ball(0.045, INK, [0, 0.12, 0.49]).eyes(0.11, 0.23, 0.36, 0.05);
  for (const s of [-1, 1]) {
    if (o.long) k.ball(0.09, fur, [s * 0.12, 0.52, 0.08], [0.8, 2.6, 0.6], [0, 0, -s * 0.15]);
    else k.cone(0.1, 0.22, fur, [s * 0.16, 0.42, 0.1], [0, 0, -s * 0.2]);
    k.ball(0.09, fur, [s * 0.17, -0.42, 0.14]).ball(0.09, fur, [s * 0.18, -0.42, -0.26]);
  }
  k.ball(0.11, o.tip || fur, [0.08, 0.05, -0.5], [0.8, 1.9, 0.8], [0.5, 0, 0]);
}
function blob(k, c) {
  k.ball(0.46, c, [0, -0.08, 0], [1.05, 0.82, 1.05]).cone(0.15, 0.25, c, [0, 0.33, 0]).eyes(0.15, 0.02, 0.41, 0.085);
  k.ball(0.05, '#d9574a', [0, -0.12, 0.47], [2, 0.7, 0.5]).ball(0.08, WHITE, [-0.2, 0.2, 0.26], [1, 0.6, 0.6]);
}
function dragon(k, c) {
  k.ball(0.32, c, [0, -0.17, -0.08], [1, 0.95, 1.1]).ball(0.17, '#f6dd9a', [0, -0.17, 0.2], [1, 1.2, 0.6]).ball(0.24, c, [0, 0.21, 0.14]).ball(0.15, c, [0, 0.14, 0.36], [1.1, 0.7, 1]);
  k.eyes(0.12, 0.33, 0.3, 0.06);
  for (const s of [-1, 1]) k.cone(0.05, 0.2, WHITE, [s * 0.13, 0.46, 0.05], [-0.4, 0, -s * 0.2]).ball(0.22, GOLD, [s * 0.4, 0.05, -0.2], [1, 1.2, 0.16], [0, s * 0.5, -s * 0.6]).ball(0.09, c, [s * 0.2, -0.43, 0.13]);
  k.cone(0.12, 0.45, c, [0, -0.3, -0.45], [-1.8, 0, 0]);
}
function bug(k, c) {
  k.ball(0.26, c, [0, -0.02, -0.2], [1, 0.9, 1.15]).ball(0.19, c, [0, -0.02, 0.17]).eyes(0.08, 0.06, 0.32, 0.07).ball(0.035, WHITE, [-0.05, -0.12, 0.33], [0.6, 1.6, 0.6]).ball(0.035, WHITE, [0.05, -0.12, 0.33], [0.6, 1.6, 0.6]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = 0.22 - i * 0.15, a = 0.4 - i * 0.27;
    k.roll(0.035, 0.035, 0.32, INK, [s * 0.3, 0.05, z + a * 0.2], [a, 0, -s * 1.0]).roll(0.03, 0.022, 0.4, INK, [s * 0.47, -0.08, z + a * 0.35], [a, 0, s * 0.28]);
  }
}
function skull(k) {
  k.ball(0.38, WHITE, [0, 0.08, 0], [1, 0.95, 1]).box(0.4, 0.26, 0.34, WHITE, [0, -0.28, 0.08]);
  for (const s of [-1, 1]) k.ball(0.11, INK, [s * 0.15, 0.04, 0.31]).ball(0.035, '#e2503a', [s * 0.15, 0.04, 0.42]);
  k.cone(0.05, 0.1, INK, [0, -0.1, 0.36]);
  for (let i = -1; i < 2; i++) k.box(0.02, 0.17, 0.03, INK, [i * 0.1, -0.31, 0.26]);
}
function truck(k, c) {
  k.box(0.44, 0.44, 0.62, WHITE, [0, 0.07, -0.18]).box(0.42, 0.36, 0.26, c, [0, 0.0, 0.29]).box(0.34, 0.14, 0.05, '#7fc4d6', [0, 0.08, 0.42]);
  for (const s of [-1, 1]) { k.ball(0.05, '#ffe08a', [s * 0.14, -0.1, 0.42]); for (const z of [-0.3, 0.28]) k.roll(0.12, 0.12, 0.09, INK, [s * 0.21, -0.2, z], [0, 0, 1.571]); }
}

const SHAPES = {
  truck, book, house, blob, dragon, bug, skull,
  sword: (k, c) => blade(k, c), wolf: (k) => beast(k, '#9aa7b5', WHITE, { tip: WHITE }), cat: (k) => beast(k, '#e39a4a', WHITE), rabbit: (k) => beast(k, '#f1e6d8', '#fff', { long: true }),
  pig: (k) => beast(k, '#f0a3ab', '#f7c1c4'),
  tractor: (k) => { k.box(0.34, 0.3, 0.5, '#5d9a4c', [0, -0.05, 0.12]).box(0.32, 0.36, 0.28, '#5d9a4c', [0, 0.08, -0.24]).roll(0.035, 0.035, 0.3, INK, [0.08, 0.24, 0.24]); for (const s of [-1, 1]) k.roll(0.23, 0.23, 0.12, INK, [s * 0.24, -0.2, -0.22], [0, 0, 1.571]).roll(0.1, 0.1, 0.14, GOLD, [s * 0.24, -0.2, -0.22], [0, 0, 1.571]).roll(0.13, 0.13, 0.1, INK, [s * 0.21, -0.29, 0.26], [0, 0, 1.571]); },
  train: (k, c) => { k.box(0.4, 0.42, 0.9, c, [0, 0, 0]).box(0.3, 0.16, 0.04, '#7fc4d6', [0, 0.08, 0.46]).box(0.42, 0.06, 0.92, WHITE, [0, -0.1, 0]); for (const s of [-1, 1]) for (const z of [-0.28, 0.28]) k.roll(0.09, 0.09, 0.07, INK, [s * 0.17, -0.25, z], [0, 0, 1.571]); },
  bolt: (k) => k.box(0.2, 0.46, 0.14, GOLD, [0.1, 0.24, 0], [0, 0, -0.45]).box(0.36, 0.14, 0.14, GOLD, [0.0, 0.02, 0]).cone(0.12, 0.5, GOLD, [-0.1, -0.24, 0], [0, 0, Math.PI - 0.45]),
  portal: (k, c) => { k.ring(0.38, 0.085, c).roll(0.35, 0.35, 0.04, '#bfe9e2', [0, 0, 0], [1.571, 0, 0]); for (let i = 0; i < 6; i++) k.ball(0.055, GOLD, [Math.cos(i * 1.047) * 0.38, Math.sin(i * 1.047) * 0.38, 0.08]); k.ring(0.18, 0.025, WHITE, [0, 0, 0.03]); },
  door: (k, c) => k.box(0.62, 0.94, 0.1, WOOD, [0, 0, -0.04]).box(0.48, 0.82, 0.1, c, [0, -0.02, 0.03]).box(0.34, 0.26, 0.05, WHITE, [0, 0.18, 0.08]).ball(0.05, GOLD, [0.17, -0.1, 0.11]),
  well: (k, c) => { k.roll(0.36, 0.38, 0.42, '#a3a39b', [0, -0.25, 0]).roll(0.27, 0.27, 0.03, INK, [0, -0.03, 0]); for (const s of [-1, 1]) k.roll(0.035, 0.035, 0.55, WOOD, [s * 0.3, 0.15, 0]); k.add(point(0.46, 0.25, 4, 2), c, [0, 0.48, 0], [0, 0.785, 0]); },
  headset: (k, c) => k.box(0.7, 0.36, 0.3, INK, [0, 0, 0.18]).box(0.58, 0.24, 0.05, c, [0, 0, 0.34]).ring(0.36, 0.055, STEEL, [0, 0, -0.08], [1.571, 0, 0], [1, 1, 1]).eyes(0.13, 0, 0.36, 0.06),
  tornado: (k) => { for (let i = 0; i < 6; i++) k.ring(0.08 + i * 0.065, 0.055, i % 2 ? '#8fa3ad' : '#c3d0d4', [Math.sin(i * 1.4) * 0.06, -0.45 + i * 0.17, 0], [1.571, 0.12, 0]); },
  hand: (k, c) => { k.box(0.36, 0.38, 0.16, SKIN, [0, -0.08, 0]).box(0.4, 0.16, 0.2, c, [0, -0.36, 0]); for (let i = 0; i < 4; i++) k.ball(0.055, SKIN, [-0.14 + i * 0.095, 0.24 + (i % 3 ? 0.05 : 0), 0], [1, 2.6, 1]); k.ball(0.06, SKIN, [0.24, -0.02, 0.02], [1, 2, 1], [0, 0, -0.8]); },
  tombstone: (k) => k.box(0.6, 0.6, 0.18, '#a9aba4', [0, -0.12, 0]).roll(0.3, 0.3, 0.18, '#a9aba4', [0, 0.18, 0], [1.571, 0, 0]).box(0.3, 0.06, 0.04, INK, [0, 0.16, 0.11]).box(0.07, 0.3, 0.04, INK, [0, 0.1, 0.11]).ball(0.2, '#7cae5a', [-0.25, -0.43, 0.1], [1.4, 0.5, 1]).ball(0.18, '#7cae5a', [0.26, -0.44, 0.1], [1.2, 0.5, 1]),
  vending: (k, c) => { k.box(0.6, 0.94, 0.42, c).box(0.44, 0.46, 0.05, '#d8f1f2', [-0.04, 0.17, 0.21]); ['#e2503a', GOLD, '#3f8fc4', '#6fae5b', WHITE, '#8a62b0'].forEach((x, i) => k.roll(0.05, 0.05, 0.15, x, [-0.18 + (i % 3) * 0.14, i < 3 ? 0.27 : 0.07, 0.25])); k.box(0.36, 0.12, 0.05, INK, [-0.04, -0.29, 0.21]); },
  shield: (k, c) => k.ball(0.45, c, [0, 0.05, 0], [0.9, 1, 0.24]).cone(0.3, 0.4, c, [0, -0.34, 0], [Math.PI, 0, 0]).ring(0.29, 0.04, GOLD, [0, 0.05, 0.08]).ball(0.12, '#4fb08c', [0, 0.05, 0.12]),
  egg: (k, c) => { k.ball(0.36, WHITE, [0, 0, 0], [1, 1.28, 1]); for (let i = 0; i < 6; i++) k.ball(0.08, c, [Math.sin(i * 2.2) * 0.3, -0.25 + i * 0.1, Math.cos(i * 2.2) * 0.3], [1, 1, 0.5], [0, i * 2.2, 0]); },
  phone: (k, c) => { k.box(0.46, 0.88, 0.12, INK).box(0.38, 0.68, 0.04, '#d8f1f2', [0, 0.03, 0.06]); [c, GOLD, '#e2503a', '#6fae5b', '#3f8fc4', '#8a62b0'].forEach((x, i) => k.box(0.1, 0.1, 0.04, x, [-0.12 + (i % 3) * 0.12, 0.22 - Math.floor(i / 3) * 0.15, 0.09])); },
  wand: (k, c) => { k.roll(0.045, 0.06, 0.8, WOOD, [-0.1, -0.15, 0], [0, 0, -0.35]).ball(0.17, c, [0.09, 0.32, 0]); for (let i = 0; i < 5; i++) k.cone(0.09, 0.2, GOLD, [0.09 + Math.cos(i * 1.257 + 0.3) * 0.2, 0.32 + Math.sin(i * 1.257 + 0.3) * 0.2, 0], [0, 0, i * 1.257 + 0.3 - 1.571]); },
  potion: (k, c) => k.ball(0.33, c, [0, -0.14, 0]).roll(0.1, 0.12, 0.3, '#d8f1f2', [0, 0.22, 0]).roll(0.12, 0.1, 0.12, WOOD, [0, 0.41, 0]).ring(0.12, 0.03, WHITE, [0, 0.14, 0], [1.571, 0, 0]).ball(0.08, WHITE, [-0.14, 0, 0.25], [1, 1.3, 0.5]),
  fire: (k) => k.ball(0.33, '#e2503a', [0, -0.15, 0]).cone(0.25, 0.62, '#e2503a', [0.03, 0.2, 0], [0, 0, -0.12]).cone(0.13, 0.4, '#e2503a', [-0.23, 0.08, 0], [0, 0, 0.3]).ball(0.22, GOLD, [0, -0.18, 0.17]).cone(0.13, 0.32, GOLD, [0.02, 0.06, 0.18]).eyes(0.09, -0.15, 0.36, 0.055),
  loop: (k, c) => k.ring(0.34, 0.09, c, [0, 0, 0]).cone(0.2, 0.28, c, [0.35, 0.02, 0.02], [0, 0, 0.2]).box(0.04, 0.24, 0.05, INK, [0, 0.1, 0]).box(0.18, 0.04, 0.05, INK, [0.07, 0, 0]),
  box: (k, c) => { k.box(0.72, 0.4, 0.5, WOOD, [0, -0.2, 0]).roll(0.25, 0.25, 0.72, c, [0, 0.03, 0], [0, 0, 1.571]).box(0.14, 0.18, 0.06, GOLD, [0, -0.04, 0.26]); for (const s of [-1, 1]) k.box(0.07, 0.42, 0.52, GOLD, [s * 0.27, -0.19, 0]); },
  scroll: (k, c) => k.box(0.6, 0.62, 0.07, WHITE).roll(0.09, 0.09, 0.76, c, [0, 0.35, 0], [0, 0, 1.571]).roll(0.09, 0.09, 0.76, c, [0, -0.35, 0], [0, 0, 1.571]).box(0.4, 0.045, 0.04, INK, [0, 0.15, 0.05]).box(0.32, 0.045, 0.04, INK, [-0.04, 0.03, 0.05]).box(0.38, 0.045, 0.04, INK, [-0.01, -0.09, 0.05]),
  gun: (k) => { for (const s of [-1, 1]) k.box(0.62, 0.15, 0.13, s > 0 ? INK : STEEL, [0.04, s * 0.17 + 0.08, s * 0.1], [0, 0, s * 0.2]).box(0.15, 0.3, 0.12, WOOD, [-0.22, s * 0.17 - 0.12, s * 0.1], [0, 0, s * 0.2 - 0.2]); },
  tank: (k) => { k.box(0.6, 0.2, 0.8, '#7d8a4e', [0, -0.14, 0]).ball(0.25, '#7d8a4e', [0, 0.07, -0.05], [1, 0.7, 1.1]).roll(0.055, 0.055, 0.55, '#66713e', [0, 0.1, 0.38], [1.571, 0, 0]); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) k.roll(0.13, 0.13, 0.13, INK, [s * 0.31, -0.25, i * 0.27], [0, 0, 1.571]); },
  hoe: (k, c) => k.roll(0.045, 0.045, 0.98, WOOD, [0, 0, 0], [0, 0, -0.5]).box(0.34, 0.16, 0.08, STEEL, [0.12, 0.4, 0.05], [0.3, 0, -0.5]).ball(0.09, c, [-0.23, -0.42, 0]),
  snake: (k) => { for (let i = 0; i < 9; i++) k.ball(0.1, i % 2 ? '#6fae5b' : '#94c96a', [Math.sin(i * 1.1) * 0.22, -0.42 + i * 0.08, Math.cos(i * 0.9) * 0.1]); k.ball(0.15, '#6fae5b', [0.05, 0.36, 0.1], [1.1, 0.8, 1.2]).eyes(0.07, 0.42, 0.22, 0.05).box(0.04, 0.02, 0.2, '#e2503a', [0.05, 0.31, 0.32]); },
  boot: (k, c) => { k.roll(0.17, 0.16, 0.5, c, [0, 0.12, -0.12]).ball(0.2, c, [0, -0.2, 0.08], [0.95, 0.75, 1.6]).box(0.36, 0.08, 0.66, WOOD, [0, -0.36, 0.05]); for (const s of [-1, 1]) k.ball(0.17, WHITE, [s * 0.24, 0.18, -0.2], [0.35, 0.8, 1.2], [-0.6, 0, 0]); },
  bird: (k, c, h) => { const f = h % 2 ? '#f2d071' : '#8fb7c9'; k.ball(0.36, f, [0, -0.08, -0.05], [1, 1, 1.1]).ball(0.23, f, [0, 0.3, 0.14]).cone(0.08, 0.2, '#e58a2e', [0, 0.27, 0.42], [1.571, 0, 0]).eyes(0.11, 0.37, 0.3, 0.05).ball(0.2, WHITE, [0, -0.1, 0.22], [1, 1.2, 0.7]); for (const s of [-1, 1]) k.ball(0.2, '#d99b45', [s * 0.34, -0.05, -0.08], [0.35, 1, 1.3]).roll(0.03, 0.03, 0.2, '#e58a2e', [s * 0.12, -0.46, 0]); },
  frog: (k) => k.ball(0.42, '#7cae5a', [0, -0.12, 0], [1.1, 0.8, 1]).ball(0.13, '#7cae5a', [-0.2, 0.24, 0.12]).ball(0.13, '#7cae5a', [0.2, 0.24, 0.12]).eyes(0.2, 0.26, 0.2, 0.08).ball(0.28, '#e9e2b4', [0, -0.2, 0.2], [1.1, 0.8, 0.9]).box(0.5, 0.035, 0.05, INK, [0, 0.03, 0.41]),
  whale: (k) => { k.ball(0.42, WHITE, [0, 0, 0.03], [0.95, 0.75, 1.15]).ball(0.33, '#c9d6da', [0, -0.12, 0.1], [0.95, 0.6, 1.15]).eyes(0.31, 0.05, 0.26, 0.05); for (const s of [-1, 1]) k.ball(0.17, WHITE, [s * 0.15, 0.17, -0.5], [1.2, 0.35, 0.8], [0, s * 0.5, 0]); k.cone(0.06, 0.24, '#8fb7c9', [0, 0.42, 0], [Math.PI, 0, 0]); },
  flag: (k, c) => k.roll(0.035, 0.035, 0.98, WOOD, [-0.24, 0, 0]).box(0.56, 0.38, 0.07, INK, [0.07, 0.26, 0]).ball(0.12, WHITE, [0.07, 0.28, 0.05], [1, 1, 0.5]).box(0.13, 0.08, 0.05, WHITE, [0.07, 0.17, 0.05]).ball(0.24, c, [-0.24, -0.44, 0], [1.2, 0.4, 1.2]),
  bill: (k, c) => { k.box(0.5, 0.72, 0.05, WHITE, [-0.06, 0.1, -0.1], [0, 0, 0.12]).box(0.32, 0.06, 0.03, '#e2503a', [-0.07, 0.27, -0.06], [0, 0, 0.12]).box(0.32, 0.04, 0.03, INK, [-0.05, 0.12, -0.06], [0, 0, 0.12]); for (let i = 0; i < 4; i++) k.roll(0.19, 0.19, 0.08, GOLD, [0.12 + (i % 2) * 0.03, -0.42 + i * 0.09, 0.16]); },
  demon: (k, c) => { k.ball(0.38, c, [0, -0.04, 0]).eyes(0.15, 0.04, 0.3, 0.09).box(0.36, 0.09, 0.08, WHITE, [0, -0.19, 0.31]); for (const s of [-1, 1]) k.cone(0.1, 0.4, WHITE, [s * 0.27, 0.4, 0], [0, 0, -s * 0.4]).box(0.2, 0.06, 0.07, INK, [s * 0.15, 0.17, 0.35], [0, 0, s * 0.4]).cone(0.04, 0.12, '#e2503a', [s * 0.1, -0.22, 0.36]); },
  goblin: (k) => { k.ball(0.35, '#86a94a', [0, 0.05, 0]).cone(0.3, 0.45, WOOD, [0, -0.32, -0.02]).eyes(0.13, 0.12, 0.29, 0.08).cone(0.07, 0.2, '#86a94a', [0, 0, 0.42], [1.571, 0, 0]).box(0.24, 0.05, 0.05, INK, [0, -0.14, 0.31]); for (const s of [-1, 1]) k.cone(0.1, 0.36, '#86a94a', [s * 0.44, 0.13, 0], [0, 0, -s * 1.35]); },
  eye: (k, c) => { k.ball(0.38, WHITE).ball(0.21, c, [0, 0, 0.24]).ball(0.11, INK, [0, 0, 0.39]).ball(0.4, c, [0, 0.1, -0.05], [1.04, 0.95, 1]); for (let i = -1; i < 2; i++) k.cone(0.05, 0.2, INK, [i * 0.2, 0.46, 0.08], [0.2, 0, -i * 0.4]); },
  castle: (k, c) => { k.box(0.56, 0.46, 0.4, '#b9b4a6', [0, -0.22, 0]).box(0.16, 0.26, 0.05, WOOD, [0, -0.31, 0.21]); for (const [x, y] of [[-0.32, 0], [0.32, 0], [0, 0.18]]) k.roll(0.13, 0.13, 0.66, '#cfcaba', [x, y - 0.1, 0]).cone(0.19, 0.3, c, [x, y + 0.37, 0]); },
  food: (k) => { k.ball(0.42, WHITE, [0, -0.32, 0], [1.1, 0.32, 1.1]); for (let i = 0; i < 6; i++) k.ball(0.15, i % 2 ? '#b3692c' : '#cc8238', [Math.cos(i * 1.2) * 0.19 * (i < 5), -0.12 + (i > 4) * 0.2, Math.sin(i * 1.2) * 0.19 * (i < 5)], [1.15, 0.9, 1]); k.ball(0.08, '#7cae5a', [0.2, 0.02, 0.2], [1.5, 0.4, 1]).ball(0.09, GOLD, [-0.25, -0.12, 0.26]); },
  heart: (k) => { for (const s of [-1, 1]) k.ball(0.24, '#e0566f', [s * 0.17, 0.13, 0], [1, 1, 0.75]); k.cone(0.37, 0.55, '#e0566f', [0, -0.17, 0], [Math.PI, 0, 0]).ball(0.07, WHITE, [-0.2, 0.22, 0.15]); },
  rings: (k) => k.ring(0.24, 0.055, GOLD, [-0.15, -0.05, 0], [0, 0.3, 0]).ring(0.24, 0.055, GOLD, [0.15, -0.05, 0], [0, -0.4, 0]).ball(0.11, '#bfe9e2', [-0.15, 0.24, 0]),
  plant: (k, c) => { k.roll(0.27, 0.2, 0.34, '#c46a3c', [0, -0.3, 0]).roll(0.03, 0.03, 0.4, '#6fae5b', [0, 0.05, 0]); for (let i = 0; i < 5; i++) k.ball(0.15, '#7cae5a', [Math.cos(i * 1.257) * 0.2, 0.08 + (i % 2) * 0.14, Math.sin(i * 1.257) * 0.2], [1.3, 0.45, 0.8], [0, -i * 1.257, 0.4]); k.ball(0.12, c, [0, 0.36, 0]); },
  trophy: (k, c) => { k.ball(0.27, GOLD, [0, 0.16, 0], [1, 1.1, 1]).roll(0.05, 0.05, 0.26, GOLD, [0, -0.18, 0]).box(0.44, 0.17, 0.34, c, [0, -0.38, 0]); for (const s of [-1, 1]) k.ring(0.12, 0.035, GOLD, [s * 0.29, 0.2, 0]); },
  crown: (k) => { crown(k, 0, -0.05, 0.36); for (let i = 0; i < 5; i++) k.ball(0.06, ['#e2503a', '#3f8fc4'][i % 2], [Math.sin(i * 1.257) * 0.37, -0.05, Math.cos(i * 1.257) * 0.37]); k.ball(0.3, '#b3392f', [0, 0.0, 0], [1, 0.8, 1]); },
  coins: (k, c) => { k.ball(0.32, '#d9bf8c', [-0.05, -0.12, -0.05], [1, 0.95, 1]).ball(0.13, '#d9bf8c', [-0.05, 0.25, -0.05]).ring(0.12, 0.035, c, [-0.05, 0.16, -0.05], [1.571, 0, 0]); for (let i = 0; i < 4; i++) k.roll(0.15, 0.15, 0.06, GOLD, [0.24 - i * 0.11, -0.4 + (i % 2) * 0.05, 0.28], [i * 0.3, 0, 0.1]); },
};

// First match wins. A string is a shape above; an object is options for a clay person.
const RULES = [
  [/tractor/i, 'tractor'], [/\btruck|vehicle|motorbike|carriage|camper|bus full/i, 'truck'], [/\btrain\b/i, 'train'], [/vending|energy drink/i, 'vending'],
  [/lightning|gravity|"i am atomic"/i, 'bolt'], [/bookshelf|novel|\bbook|story i|author|paper|librar|grimoire|narrat|timelines/i, 'book'],
  [/headset|log out|tester|game world|servers|display|login|character creation|dying here/i, 'headset'], [/tornado|falling/i, 'tornado'], [/\bwell\b/i, 'well'],
  [/gate |door|wardrobe|commut|boss room/i, 'door'], [/pushed|push\b|hand|contract tattoo/i, 'hand'], [/\bstabbed|dual wield|sword|blade|katana|duel|trial by combat|knife/i, 'sword'],
  [/tanya|devout|grown man/i, { hair: '#f0c04a', dress: '#4f6147' }], [/skelet|undead|skull|necro|lich|tomb/i, 'skull'], [/slime/i, 'blob'], [/spider|bee\b|bees|insect/i, 'bug'],
  [/rabbit/i, 'rabbit'], [/fenrir|wolf|headed hound/i, 'wolf'], [/cat\b|catgirl|cat folk|kitten|fox/i, 'cat'], [/\bpig\b|\bboar\b|orc\b|orcs/i, 'pig'], [/dragon|wyvern|hydra|basilisk|lizard|serpent/i, 'dragon'],
  [/bird|\bcrow\b|\bowl\b|sparrow|phoenix|griffin|winged/i, 'bird'], [/toad|frog/i, 'frog'], [/whale|leviathan|kraken/i, 'whale'], [/goblin|kobold|hobbit/i, 'goblin'], [/snake/i, 'snake'],
  [/shield|armour/i, 'shield'], [/egg/i, 'egg'], [/smartphone|online|shopping|phone|message|menu|window|stats? |status|system|screen/i, 'phone'],
  [/return by|loop|again|regress|time|hourglass|youth/i, 'loop'], [/pistol|gun\b|launcher/i, 'gun'], [/\btank|army|\bwar\b|tactics|cavalry|fortress|artillery/i, 'tank'],
  [/explosion|flame|fire|\brage/i, 'fire'], [/farm|\bhoe\b|\bfield|harvest/i, 'hoe'], [/boots|speed/i, 'boot'], [/debt|invoice|\bprice|\bcost/i, 'bill'], [/death flag|flag/i, 'flag'],
  [/item box|storage|chest|dungeon|labyrinth|loot/i, 'box'], [/potion|poison|mana|elixir|holy water|bath|hot spring/i, 'potion'], [/\bchant|magic|spell|spirit|curse|elements/i, 'wand'],
  [/goddess/i, { halo: 1, hair: '#6fb6d9', long: 1, dress: '#f4f0e6' }], [/saint|priest/i, { halo: 1, long: 1 }], [/god\b|void|clouds|world admin|being x|eye/i, 'eye'],
  [/\belf|half-elf/i, { elf: 1, hair: '#f0dc8a', long: 1, dress: '#6fae5b' }], [/demon|devil|oni\b|ogre|villain|archbishop/i, { horns: 1, long: 1, hair: '#b3392f', dress: '#4a3a52' }], [/maid/i, { band: 1, dress: '#3a3a44', long: 1 }],
  [/princess|queen|lady|duchess|noble girl/i, { crown: 1, long: 1 }], [/\bking\b|prince|emperor|tyrant|duke/i, { crown: 1 }], [/tutor|witch|mage/i, { hat: 1, long: 1 }],
  [/office|salary|accountant|pharmacist|otaku|programmer|strategist/i, { glasses: 1 }], [/beast|\btail|\bears?\b/i, { ears: 1 }],
  [/karaage|cook|food|\beating|bread|\brice|curry|mayonnaise|meal|ramen|pudding|chocolate|octopus|pizza|foodie|cutlet/i, 'food'],
  [/wedding|married|marriage|engagement|proposal/i, 'rings'], [/\blove|harem|kiss|lap pillow|confession|romance|affection/i, 'heart'], [/castle|steel|\bnation|capital|fortress|throne/i, 'castle'],
  [/village|house|cottage|mansion|home|stable|town|city|inn\b|quiet life|\bshop\b|café/i, 'house'], [/garden|crop|forest|seed|vegetable/i, 'plant'], [/money|trade|gold|wages|fund|sell|coin|merchant/i, 'coins'],
];
const SPARE = {
  exit: ['portal', 'tombstone', 'portal', 'door'], hero: [{}, { long: 1 }, { glasses: 1 }, {}, { holds: '#c79a64' }], cheat: ['wand', 'scroll', 'fire', 'potion', 'bolt'],
  pal: [{ long: 1 }, { ears: 1 }, {}, { elf: 1, long: 1 }, { hat: 1 }], foe: ['demon', 'demon', { horns: 1 }, 'goblin', 'flag'], goal: ['trophy', 'crown', 'castle', 'plant', 'scroll'],
};

export const shapeFor = (trope) => RULES.find(([re]) => re.test(trope.name))?.[1] ?? SPARE[trope.slot][hash(trope.id) % SPARE[trope.slot].length];

export function modelFor(trope) {
  const h = hash(trope.id), color = slotColor[trope.slot], k = new Clay(), shape = shapeFor(trope);
  if (typeof shape === 'string') SHAPES[shape](k, color, h); else person(k, color, h, shape);
  return k.done();
}
