import * as THREE from 'three';
import { SLOTS, GRABS, truckload, judge, trashTitle, titleCase, pick } from './logic.js';
import { modelFor, card, cutout, Clay, boil } from './parts.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const slotById = Object.fromEntries(SLOTS.map((s) => [s.id, s]));

/* ---------- what the player keeps ---------- */
const KEY = 'trope-junkyard-1';
let kept = { best: {}, sound: true };
try { kept = { ...kept, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* a private window plays without a shelf */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* same */ } };

/* ---------- sound: a few thumps and squeaks ---------- */
let audio;
function noise(kind) {
  if (!kept.sound || !audio) return;
  const t = audio.currentTime, out = audio.createGain();
  out.connect(audio.destination);
  const tone = (type, f0, f1, len, vol, at = 0) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + len);
    g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
    o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len);
  };
  if (kind === 'drop') tone('sawtooth', 160, 70, 0.5, 0.05);
  if (kind === 'squish') { tone('sine', 220, 70, 0.16, 0.3); tone('triangle', 420, 120, 0.1, 0.08); }
  if (kind === 'thud') tone('sine', 120, 40, 0.18, 0.35);
  if (kind === 'bolt') for (let i = 0; i < 3; i++) tone('square', 900 - i * 60, 500, 0.05, 0.05, i * 0.09);
  if (kind === 'match') { tone('triangle', 520, 520, 0.16, 0.16); tone('triangle', 780, 780, 0.25, 0.16, 0.13); }
  if (kind === 'real') [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.4, 0.18, i * 0.13));
}
addEventListener('pointerdown', () => { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); }, { capture: true });
addEventListener('keydown', () => { audio ??= new (window.AudioContext || window.webkitAudioContext)(); }, { capture: true });

/* ---------- stage ---------- */
const canvasEl = $('yard');
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#2b7a7c');
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
const LOOK = new THREE.Vector3(0, 3.4, -1), FROM = new THREE.Vector3(0, 0.47, 1).normalize();

const sun = new THREE.DirectionalLight('#fff0d8', 2.7);
sun.position.set(-6, 12, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -8, far: 40 });
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 5;
scene.add(sun, new THREE.HemisphereLight('#d9f0ee', '#c79a64', 1.35));
const fill = new THREE.DirectionalLight('#ffe9cf', 0.9);
fill.position.set(3, 4, 14);
scene.add(fill);

const put = (o, x, y, z, rx = 0, ry = 0, rz = 0, parent = scene) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
const PIT = { x: 2.9, z0: -1.35, z1: 2.15 }, R = 0.5, HILL = { y: -5.1, r: 6 };

// Painted backdrop: hills of trash cut from sheets, a sun on a stick and hanging clouds.
put(card(60, 0.12, 34), 0, -0.06, -4);
put(card(60, 30, 0.1, '#3d9391'), 0, 14, -17);
for (const [z, h, color, seed] of [[-15, 4.6, '#5fa79c', 1], [-12, 2.9, '#e3c79c', 5], [-9, 1.3, null, 9]]) {
  const pts = [[-26, -0.5]];
  for (let x = -26; x <= 26; x += 1.3) pts.push([x, h * (0.45 + 0.3 * Math.sin(x * 0.31 + seed) + 0.17 * Math.sin(x * 1.3 + seed * 2)) + (Math.round(x * 7 + seed) % 3) * 0.16 + 0.8]);
  pts.push([26, -0.5]);
  put(cutout(pts, 0.14, color), 0, 0, z);
}
const disc = [...Array(28)].map((_, i) => { const r = i % 2 ? 1.25 : 1.6; return [Math.cos(i / 14 * Math.PI) * r, Math.sin(i / 14 * Math.PI) * r]; });
put(cutout(disc, 0.14, '#f2b632'), 6.2, 5.6, -15.6);
const clouds = [[-8.5, 6.3, -13.5, 1], [1.5, 6.6, -13, 0.8], [9.5, 6.4, -13, 0.9]].map(([x, y, z, s]) => {
  const puff = [];
  for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI; puff.push([Math.cos(a) * 2, Math.abs(Math.sin(a * 3)) * 0.35 + Math.sin(a) * 0.75]); }
  const c = put(cutout(puff, 0.12, '#fbf6ea'), x, y, z);
  c.scale.setScalar(s);
  return c;
});

// The pit
put(card(6.5, 0.75, 0.16), 0, 0.37, PIT.z1 + 0.15, -0.05);
put(card(6.5, 1.1, 0.16), 0, 0.55, PIT.z0 - 0.15);
put(card(0.16, 0.95, 3.7), -PIT.x - 0.15, 0.47, 0.4);
put(card(0.16, 0.95, 3.7), PIT.x + 0.15, 0.47, 0.4);
const mound = new THREE.Mesh(new THREE.SphereGeometry(HILL.r, 60, 40), new THREE.MeshStandardMaterial({ color: '#9b7248', roughness: 1, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 0, -1), PIT.z1 + 0.1)] }));
renderer.localClippingEnabled = true;
mound.position.y = HILL.y; mound.receiveShadow = true; scene.add(mound);
for (let i = 0; i < 34; i++) { // loose scraps, scenery only
  const s = card(0.3 + Math.random() * 0.5, 0.05, 0.25 + Math.random() * 0.4, pick([null, null, '#e8dcc2', '#cf6a4a', '#5fa79c']));
  const inside = i < 22, x = inside ? (Math.random() - 0.5) * 5 : (Math.random() < 0.5 ? -1 : 1) * (3.6 + Math.random() * 4), z = inside ? (Math.random() - 0.5) * 2.8 + 0.4 : Math.random() * 5 - 1;
  put(s, x, inside ? Math.max(0.03, HILL.y + Math.sqrt(HILL.r ** 2 - x * x - z * z)) + 0.02 : 0.03, z, Math.random() * 0.2, Math.random() * 3, Math.random() * 0.2);
}

/* ---------- the story rack ---------- */
const rack = new THREE.Group();
put(rack, 0, 1.55, -2.75, -0.09);
put(card(6.5, 4.55, 0.12), 0, 2.45, -0.5, 0, 0, 0, rack);
for (const y of [0.2, 2.42, 4.68]) put(card(6.6, 0.12, 0.95), 0, y, 0, 0, 0, 0, rack);
for (const x of [-3.25, -1.08, 1.08, 3.25]) put(card(0.12, 4.5, 0.9), x, 2.43, 0, 0, 0, 0, rack);
function sign(w, h, px) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 1 }));
  mesh.write = (text, color, bg = '#f7efdf') => {
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = px, lines;
    for (; size > 20; size -= 3) {
      g.font = `400 ${size}px "Londrina Solid", "Arial Narrow", sans-serif`;
      lines = [''];
      for (const w of text.split(' ')) { const next = `${lines.at(-1)} ${w}`.trim(); if (g.measureText(next).width > c.width - 36 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next; }
      if (lines.length * size * 1.02 < c.height - 8 && lines.every((l) => g.measureText(l).width <= c.width - 20)) break;
    }
    lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * size + 3));
    map.needsUpdate = true;
  };
  return mesh;
}
const cubbies = {};
SLOTS.forEach((slot, i) => {
  const x = (i % 3 - 1) * 2.165, y = i < 3 ? 3.55 : 1.31;
  put(card(2.0, 2.1, 0.05, slot.color), x, y, -0.41, 0, 0, 0, rack);
  const label = put(sign(2.0, 0.52, 84), x, y - 0.93, 0.52, 0, 0, 0, rack);
  put(card(2.06, 0.56, 0.04), x, y - 0.93, 0.49, 0, 0, 0, rack);
  cubbies[slot.id] = { label, home: new THREE.Vector3(x, y + 0.16, 0.05), part: null };
});
// Six bulbs along the top: how many bolted parts come from one real story.
const bulbs = SLOTS.map((_, i) => {
  const mat = new THREE.MeshStandardMaterial({ color: '#8d8168', roughness: 0.4, emissive: '#ff9d1e', emissiveIntensity: 0 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), mat);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 12), new THREE.MeshStandardMaterial({ color: '#5b4a3a' })), (i - 2.5) * 0.62, 4.8, 0.3, 0, 0, 0, rack);
  put(b, (i - 2.5) * 0.62, 4.98, 0.3, 0, 0, 0, rack);
  return b;
});

/* ---------- crane ---------- */
const CRANE = { x: -4.5, z: -1.7, y: 8.7 };
const tower = new THREE.Group();
put(tower, CRANE.x, 0, CRANE.z);
for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) put(card(0.13, 8.5, 0.13, '#f2b632'), x, 4.25, z, 0, 0, 0, tower);
for (let i = 0; i < 9; i++) for (const z of [-0.36, 0.36]) put(card(0.95, 0.11, 0.05, '#f2b632'), 0, 0.6 + i, z, 0, 0, i % 2 ? 0.75 : -0.75, tower);
put(card(1.5, 0.3, 1.5), 0, 0.15, 0, 0, 0, 0, tower);
const jib = put(new THREE.Group(), 0, CRANE.y, 0, 0, 0, 0, tower);
put(card(9.8, 0.13, 0.13, '#f2b632'), 3.3, 0.35, 0, 0, 0, 0, jib);
for (const z of [-0.2, 0.2]) put(card(9.8, 0.13, 0.13, '#f2b632'), 3.3, 0, z, 0, 0, 0, jib);
for (let i = 0; i < 15; i++) put(card(0.62, 0.07, 0.05, '#d99a1f'), -1.1 + i * 0.62, 0.18, 0.2, 0, 0, i % 2 ? 0.6 : -0.6, jib);
put(card(0.9, 0.8, 0.8, '#d8432e'), -1.3, 0, 0, 0, 0, 0, jib);
put(card(0.75, 0.75, 0.75, '#fbf6ea'), 0, -0.35, 0, 0, 0, 0, jib);
const trolley = put(card(0.5, 0.16, 0.55, '#d8432e'), 3, -0.13, 0, 0, 0, 0, jib);
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), new THREE.MeshStandardMaterial({ color: '#efe3c8', roughness: 1 }));
rope.castShadow = true; scene.add(rope);
const claw = new THREE.Group();
scene.add(claw);
claw.add(new Clay().ball(0.25, '#d8432e', [0, 0.52, 0]).roll(0.09, 0.09, 0.2, '#aeb9bd', [0, 0.75, 0]).done());
const prongs = [0, 1, 2].map((i) => {
  const turn = put(new THREE.Group(), 0, 0.5, 0, 0, i * 2.094 + 0.5, 0, claw), hinge = put(new THREE.Group(), 0.16, 0, 0, 0, 0, 0, turn);
  put(card(0.13, 0.55, 0.2, '#aeb9bd'), 0.15, -0.2, 0, 0, 0, 0.7, hinge);
  put(card(0.13, 0.62, 0.2, '#aeb9bd'), 0.27, -0.62, 0, 0, 0, -0.3, hinge);
  return hinge;
});
const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 28), new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }));
ring.renderOrder = 5; scene.add(ring);

const UP = 6; // where the claw rests
const crane = { aim: new THREE.Vector3(0, 0, 0.6), at: new THREE.Vector3(0, UP, 0.6), sway: new THREE.Vector2(), y: UP, open: 0.55 };

/* ---------- truck and foreman ---------- */
const truck = put(new THREE.Group(), 16, 0, 0.6);
put(card(1.7, 1.9, 2.0, '#d8432e'), 2.5, 1.55, 0, 0, 0, 0, truck);
put(card(0.06, 0.8, 1.6, '#bfe3e2'), 3.37, 1.9, 0, 0, 0, 0, truck);
put(card(0.9, 0.75, 0.05, '#bfe3e2'), 2.6, 1.95, 1.03, 0, 0, 0, truck);
put(card(4.6, 0.25, 1.7), 1, 0.62, 0, 0, 0, 0, truck);
truck.add(new Clay(0.02).ball(0.3, '#fffaf0', [2.3, 2.75, 0.62]).ball(0.3, '#fffaf0', [2.95, 2.75, 0.62]).ball(0.14, '#211c1a', [2.24, 2.75, 0.87]).ball(0.14, '#211c1a', [2.89, 2.75, 0.87]).box(0.6, 0.09, 0.08, '#211c1a', [2.7, 1.2, 1.04]).done());
for (const x of [-0.7, 0.5, 2.5]) for (const z of [-0.95, 0.95]) put(new Clay(0.03).roll(0.46, 0.46, 0.3, '#2b2523', [0, 0, 0], [1.571, 0, 0]).roll(0.2, 0.2, 0.34, '#d3a970', [0, 0, 0], [1.571, 0, 0]).done(), x, 0.46, z, 0, 0, 0, truck);
const bed = put(new THREE.Group(), -1.2, 0.8, 0, 0, 0, 0, truck);
put(card(2.9, 0.12, 2), 1.4, 0, 0, 0, 0, 0, bed);
for (const z of [-1, 1]) put(card(2.9, 1.0, 0.1), 1.4, 0.5, z, 0, 0, 0, bed);
put(card(0.1, 1.0, 2), 2.8, 0.5, 0, 0, 0, 0, bed);

const foreman = put(new THREE.Group(), -3.9, 0.55, 2.1, 0, 0.45, 0);
put(card(1.05, 0.55, 0.9), -3.9, 0.27, 2.1, 0, 0.3);
{
  const fur = '#8c8a88', dark = '#37322f', pale = '#e9e1d2';
  foreman.add(new Clay(0.02).ball(0.4, fur, [0, 0.4, 0], [1, 1.1, 0.9]).ball(0.27, pale, [0, 0.36, 0.19], [1, 1.15, 0.8]).ball(0.12, dark, [-0.2, 0.05, 0.18], [1, 0.7, 1.4]).ball(0.12, dark, [0.2, 0.05, 0.18], [1, 0.7, 1.4]).ball(0.1, dark, [-0.4, 0.48, 0.16], [0.8, 1.9, 0.8], [0, 0, -0.5]).done());
  const tail = new Clay(0.02);
  for (let i = 0; i < 6; i++) tail.ball(0.17 - Math.abs(i - 2) * 0.012, i % 2 ? dark : fur, [0.42 + i * 0.1, 0.22 + i * 0.13, -0.2]);
  foreman.add(tail.done());
  foreman.arm = put(new Clay(0.02).ball(0.1, dark, [0, 0.2, 0.05], [0.8, 2, 0.8]).done(), 0.36, 0.55, 0.1, 0, 0, -0.9, foreman);
  foreman.head = put(new Clay(0.02).ball(0.4, fur, [0, 0.12, 0], [1.15, 0.9, 0.95]).ball(0.17, dark, [-0.19, 0.12, 0.25], [1.2, 0.85, 0.7]).ball(0.17, dark, [0.19, 0.12, 0.25], [1.2, 0.85, 0.7]).ball(0.15, pale, [0, -0.02, 0.36], [1, 0.8, 1]).ball(0.06, '#211c1a', [0, 0.03, 0.51]).eyes(0.18, 0.15, 0.36, 0.062)
    .ball(0.11, fur, [-0.33, 0.4, 0]).ball(0.11, fur, [0.33, 0.4, 0]).ball(0.32, '#f2b632', [0, 0.32, -0.02], [1.05, 0.72, 1.1]).roll(0.42, 0.42, 0.05, '#f2b632', [0, 0.32, 0.06]).done(), 0, 0.93, 0.05, 0, 0, 0, foreman);
}

/* ---------- the heap ---------- */
let heap = []; // { trope, mesh, p, v, turn, held }
const byIdMesh = new Map();
const spinAxis = new THREE.Vector3(), spin = new THREE.Quaternion();
let awake = 0;
function addPart(trope, x, y, z, vx = 0, vy = 0, vz = 0) {
  if (!byIdMesh.has(trope.id)) byIdMesh.set(trope.id, modelFor(trope));
  const mesh = byIdMesh.get(trope.id);
  mesh.scale.setScalar(1);
  scene.add(mesh);
  const part = { trope, mesh, p: new THREE.Vector3(x, y, z), v: new THREE.Vector3(vx, vy, vz), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.2)) };
  heap.push(part);
  awake = 260;
  return part;
}
const d = new THREE.Vector3();
function push(a, n, depth) { // out of a surface along n, losing speed into it and some along it
  a.p.addScaledVector(n, depth);
  const into = a.v.dot(n);
  if (into < 0) { a.v.addScaledVector(n, -into * 1.15); a.v.multiplyScalar(0.93); }
}
const LEFT = new THREE.Vector3(1, 0, 0), RIGHT = new THREE.Vector3(-1, 0, 0), BACK = new THREE.Vector3(0, 0, 1), FRONT = new THREE.Vector3(0, 0, -1), FLOOR = new THREE.Vector3(0, 1, 0);
function stepHeap(dt) {
  if (awake <= 0) return;
  awake--;
  for (const a of heap) {
    a.v.y -= 16 * dt;
    const dx = a.v.x * dt, dz = a.v.z * dt, len = Math.hypot(dx, dz);
    a.p.x += dx; a.p.y += a.v.y * dt; a.p.z += dz;
    if (len > 0.002) a.turn.premultiply(spin.setFromAxisAngle(spinAxis.set(dz / len, 0, -dx / len), len / R * 0.55));
  }
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < heap.length; i++) {
      const a = heap[i];
      for (let j = i + 1; j < heap.length; j++) {
        const b = heap[j], gap = d.subVectors(a.p, b.p).length();
        if (gap >= R * 2 || gap === 0) continue;
        d.divideScalar(gap);
        const half = (R * 2 - gap) * 0.45;
        a.p.addScaledVector(d, half); b.p.addScaledVector(d, -half);
        const rel = (a.v.x - b.v.x) * d.x + (a.v.y - b.v.y) * d.y + (a.v.z - b.v.z) * d.z;
        if (rel < 0) { a.v.addScaledVector(d, -rel * 0.52); b.v.addScaledVector(d, rel * 0.52); a.v.multiplyScalar(0.985); b.v.multiplyScalar(0.985); }
      }
      d.set(a.p.x, a.p.y - HILL.y, a.p.z);
      const h = d.length();
      if (h < HILL.r + R) push(a, d.divideScalar(h), HILL.r + R - h);
      if (a.p.y < R) push(a, FLOOR, R - a.p.y);
      if (a.p.x < -PIT.x + R) push(a, LEFT, -PIT.x + R - a.p.x);
      if (a.p.x > PIT.x - R && a.p.y < 3) push(a, RIGHT, a.p.x - PIT.x + R);
      if (a.p.z < PIT.z0 + R) push(a, BACK, PIT.z0 + R - a.p.z);
      if (a.p.z > PIT.z1 - R) push(a, FRONT, a.p.z - PIT.z1 + R);
    }
  }
}
function settle() { for (let i = 0; i < 400 && awake > 0; i++) stepHeap(1 / 60); }
// The part a claw coming straight down at (x, z) touches first.
function under(x, z) {
  let best = null, top = -1;
  for (const a of heap) {
    const off = Math.hypot(a.p.x - x, a.p.z - z);
    if (off > 0.72) continue;
    const y = a.p.y + Math.sqrt(0.72 ** 2 - off * off) * 0.9;
    if (y > top) { top = y; best = a; }
  }
  return best;
}

/* ---------- animation helpers ---------- */
const tweens = new Set();
const ease = (t) => t * t * (3 - 2 * t);
const tween = (sec, fn, curve = ease) => new Promise((done) => tweens.add({ t: 0, sec, fn, curve, done }));
const wait = (sec) => tween(sec, () => {});
let shake = 0;

/* ---------- play ---------- */
let yard, rig = {}, grabs = GRABS, busy = true, held = null, lastCount = 0, aimed = null, over = false;
const say = (text) => { $('bubble').textContent = text; foreman.wave = 1.2; };

function refresh() {
  $('grabs').textContent = `${grabs} ${grabs === 1 ? 'grab' : 'grabs'} left`;
  const full = SLOTS.every((s) => rig[s.id]);
  $('press').hidden = !full;
  $('drop').hidden = grabs === 0;
  $('auto').hidden = full;
  $('drop').disabled = $('auto').disabled = $('press').disabled = busy;
  $('drop').classList.toggle('main', !full);
  for (const s of SLOTS) cubbies[s.id].label.write(rig[s.id]?.name ?? s.label, rig[s.id] ? '#2b2019' : '#fff', rig[s.id] ? '#f7efdf' : s.color);
  const n = judge(yard, rig).count;
  bulbs.forEach((b, i) => { b.material.emissiveIntensity = i < n ? 0.75 : 0; b.material.color.set(i < n ? '#ffc35a' : '#8d8168'); });
  const real = Object.values(kept.best).filter((x) => x === 6).length;
  $('shelf-count').textContent = `${real}/${yard.stories.length}`;
}
function react() {
  const n = judge(yard, rig).count, filled = Object.keys(rig).length;
  if (n > lastCount) {
    if (n > 1) noise('match');
    say(['', 'That one fell off a real story. See the bulb?', 'Two of those came out of the same story.', 'Three that belong together. Keep digging.', 'Four! I know this smell. Do you?', 'Five bulbs. One more and it is the real thing.', 'All six. Press it. Press it now.'][n]);
  } else if (n < lastCount) say('You just pulled a bulb out.');
  else say(filled === 6 ? 'Rack is full. Press it, or keep swapping parts.' : pick(['No new bulb. Could still be good trash.', 'Bulbs stayed put. Nobody has tried that before.', 'That does not match, but I respect it.']));
  lastCount = n;
}

async function dumpLoad(saved) {
  busy = true; over = false; held = null; lastCount = 0; rig = {}; grabs = GRABS;
  $('controls').hidden = true; $('tag').hidden = true;
  for (const c of Object.values(cubbies)) c.part = null;
  for (const m of byIdMesh.values()) { m.removeFromParent(); m.geometry.dispose(); }
  byIdMesh.clear(); heap = [];
  refresh();
  if (saved) { // a reload of the page mid-game
    const find = (id) => yard.tropes.find((t) => t.id === id);
    saved.heap.map(find).filter(Boolean).forEach((t, i) => addPart(t, (i % 5 - 2) * 1.02, 1.6 + Math.floor(i / 15), (Math.floor(i / 5) % 3 - 1) * 1.02 + 0.4));
    settle();
    for (const t of saved.rig.map(find).filter(Boolean)) { heap = heap.filter((x) => x.trope !== t); const a = addPart(t, 0, 9, 0); heap.pop(); mount(a); }
    grabs = saved.grabs; lastCount = judge(yard, rig).count;
    truck.position.x = 5.6;
  } else {
    const load = truckload(yard);
    await tween(1.5, (t) => { truck.position.x = 16 - 11.6 * t; }, (t) => 1 - (1 - t) ** 3);
    await tween(0.6, (t) => { bed.rotation.z = -0.62 * t; });
    noise('thud');
    for (const t of load) {
      addPart(t, 2.3 - Math.random() * 0.7, 2.9 + Math.random() * 1.1, 0.4 + (Math.random() - 0.5) * 2, -2.5 - Math.random() * 4.5, 1 + Math.random() * 2, (Math.random() - 0.5) * 2);
      await wait(0.055);
    }
    await wait(0.9);
    await tween(0.9, (t) => { bed.rotation.z = -0.62 * (1 - t); truck.position.x = 4.4 + 1.2 * t; });
    settle();
  }
  say('Three real stories got shredded into that heap. Dig out six parts and bolt them on.');
  busy = false; $('controls').hidden = false;
  refresh();
}

const ON_RACK = new THREE.Euler(0.08, -0.32, 0); // turned a little, so depth shows
function mount(part) { // straight into its cubby
  const c = cubbies[part.trope.slot];
  c.part = part; rig[part.trope.slot] = part.trope;
  rack.add(part.mesh);
  part.mesh.position.copy(c.home); part.mesh.rotation.copy(ON_RACK); part.mesh.scale.setScalar(1.45);
}

async function grab(part) {
  noise('drop');
  await tween(0.25, (t) => { crane.open = 0.55 + 0.35 * t; });
  const from = crane.y;
  const to = () => part.p.y + 0.12;
  await tween(0.75, (t) => { crane.y = from + (to() - from) * t; }, (t) => t * t);
  noise('squish'); shake = 0.05;
  await tween(0.2, (t) => { crane.open = 0.9 - 0.62 * t; part.mesh.scale.set(1 + 0.1 * t, 1 - 0.12 * t, 1 + 0.1 * t); });
  heap = heap.filter((a) => a !== part);
  part.mesh.scale.setScalar(1);
  held = part; awake = 220;
  const low = crane.y;
  await tween(0.8, (t) => { crane.y = low + (UP - 0.6 - low) * t; });
}

async function bolt() {
  const part = held, slot = part.trope.slot, c = cubbies[slot], old = c.part;
  $('tag').hidden = true;
  held = null;
  if (old) fling(old, true);
  const from = part.mesh.position.clone(), q = part.mesh.quaternion.clone(), to = rack.localToWorld(c.home.clone()), upright = new THREE.Quaternion().setFromEuler(ON_RACK);
  crane.open = 0.8;
  await tween(0.55, (t) => {
    part.mesh.position.lerpVectors(from, to, t); part.mesh.position.z += Math.sin(t * Math.PI) * 1.4;
    part.mesh.quaternion.slerpQuaternions(q, upright, t); part.mesh.scale.setScalar(1 + 0.45 * t);
  });
  mount(part);
  noise('bolt'); shake = 0.06;
  tween(0.3, (t) => { const s = 1 + Math.sin(t * Math.PI) * 0.16; part.mesh.scale.set(1.45 * s, 1.45 / s, 1.45 * s); });
  react();
}
function fling(part, fromRack) {
  if (fromRack) part.mesh.getWorldPosition(part.p); else part.p.copy(part.mesh.position);
  const a = addPart(part.trope, part.p.x, part.p.y, Math.max(part.p.z, PIT.z0 + R));
  a.v.set((Math.random() - 0.5) * 3 - part.p.x * 0.8, 3, (0.4 - part.p.z) * 1.4);
}
async function toss() {
  $('tag').hidden = true;
  crane.open = 0.8;
  const p = held; held = null;
  fling(p);
  await wait(0.5); noise('thud');
}
const release = () => { busy = false; crane.open = 0.55; tween(0.4, (t) => { crane.y += (UP - crane.y) * t; }); $('controls').hidden = false; refresh(); };

function showTag(t) {
  const s = slotById[t.slot];
  $('tag').style.setProperty('--c', s.color);
  $('tag-slot').textContent = s.label;
  $('tag-name').textContent = t.name;
  $('tag-text').textContent = t.text;
  $('tag-swap').textContent = rig[t.slot] ? `Replaces ${rig[t.slot].name}` : '';
  $('controls').hidden = true; $('tag').hidden = false;
  $('bolt').focus({ preventScroll: true });
}
async function drop() {
  if (busy || over || !grabs) return;
  const part = under(crane.at.x, crane.at.z);
  if (!part) return say('Nothing under the claw. Aim at the heap.');
  busy = true; refresh();
  await grab(part);
  grabs--;
  showTag(part.trope);
}
async function choose(keepIt) {
  if (!held || $('tag').hidden) return;
  await (keepIt ? bolt() : toss());
  if (!grabs && SLOTS.some((s) => !rig[s.id])) { say('Out of grabs. I will fill the gaps with whatever is closest.'); await wait(1.2); return decide(); }
  if (!grabs) say('Out of grabs. Time to press it.');
  release();
}
// Blind luck: the crane fills every empty slot with a random part of the right kind.
async function decide() {
  if (over) return;
  busy = true; $('controls').hidden = true;
  for (const s of SLOTS) {
    if (rig[s.id]) continue;
    const part = pick(heap.filter((a) => a.trope.slot === s.id));
    crane.aim.set(part.p.x, 0, part.p.z);
    await wait(0.45);
    crane.aim.set(part.p.x, 0, part.p.z);
    await grab(part);
    await bolt();
    crane.y = UP - 0.6; crane.open = 0.55;
  }
  release();
}

/* ---------- pressing the story ---------- */
function coverArt() {
  const W = 640, H = 800, stage = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);
  stage.background = new THREE.Color('#2b7a7c');
  const light = sun.clone(); light.castShadow = false;
  stage.add(light, new THREE.HemisphereLight('#e6f4f2', '#a8794a', 1.4));
  const s = slotById;
  put(cutout(disc, 0.1, '#f2b632'), 0, 1.1, -2.4, 0, 0, 0, stage).scale.setScalar(1.35);
  put(cutout([[-5, -4], [-5, -0.5], [-3, 0.3], [-1.4, -0.5], [0.4, 0], [2, -0.7], [3.4, 0.2], [5, -0.6], [5, -4]], 0.1), 0, -0.5, -1.6, 0, 0, 0, stage);
  put(cutout([[-5, -4], [-5, -1.2], [-2, -0.9], [0, -1.35], [2.4, -0.95], [5, -1.4], [5, -4]], 0.1, '#d8432e'), 0, -0.3, -0.7, 0, 0, 0, stage);
  const spots = { goal: [0.05, 1.75, -1, 1.55, 0], foe: [1.22, 0.75, -0.5, 1.6, -0.3], exit: [-1.25, 0.95, -0.5, 1.45, 0.35], pal: [-0.98, -0.62, 0.5, 1.35, 0.3], cheat: [1.02, -0.62, 0.5, 1.25, -0.25], hero: [0, -0.25, 0.9, 1.95, 0] };
  for (const id in spots) { const [x, y, z, k, ry] = spots[id]; const m = new THREE.Mesh(cubbies[id].part.mesh.geometry, cubbies[id].part.mesh.material); put(m, x, y, z, 0.05, ry, 0, stage); m.scale.setScalar(k); }
  cam.position.set(0, 0.45, 9.6); cam.lookAt(0, 0.12, 0);
  const ratio = renderer.getPixelRatio(), size = renderer.getSize(new THREE.Vector2());
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.render(stage, cam);
  const url = canvasEl.toDataURL('image/jpeg', 0.9);
  renderer.setPixelRatio(ratio); renderer.setSize(size.x, size.y, false);
  renderer.render(scene, camera);
  return url;
}
async function press() {
  if (busy || over || SLOTS.some((s) => !rig[s.id])) return;
  busy = over = true; $('controls').hidden = true;
  say('Stand back.');
  await tween(0.5, (t) => { rack.scale.set(1 + 0.03 * t, 1 + 0.05 * t, 1); });
  noise('thud'); shake = 0.35;
  await tween(0.14, (t) => { rack.scale.set(1.03 + 0.05 * t, 1.05 - 0.2 * t, 1); });
  await tween(0.45, (t) => { rack.scale.set(1.08 - 0.08 * t, 0.85 + 0.15 * t, 1); });
  showResult();
}
function showResult() {
  const { count, story, match } = judge(yard, rig), real = count === 6;
  $('cover-art').src = coverArt();
  $('cover-title').textContent = real ? story.title : trashTitle(rig);
  $('stamp').textContent = real ? 'Genuine' : count >= 4 ? 'Knock-off' : 'Trash';
  $('stamp').classList.toggle('real', real);
  const missing = SLOTS.filter((s) => !match.includes(s.id));
  const tell = story && missing.length ? yard.tropes.find((t) => t.id === story.parts[missing[0].id][0]) : null;
  $('verdict').textContent = real ? 'You dug up a real one' : count >= 4 ? `${count} of 6 parts of a real story` : count >= 2 ? 'Traces of a real story' : 'Pure, original trash';
  $('verdict-text').textContent = real ? `These six parts are ${story.title}. It goes on the shelf.`
    : count >= 4 ? `This is ${story.title} with the wrong parts in it. Under “${missing[0].label}”, the real one has ${tell.name}.`
    : count >= 2 ? `${count} parts match ${story.title}. The rest is all yours.` : 'As far as this yard knows, nobody has published this yet.';
  $('receipt').replaceChildren(...SLOTS.map((s) => {
    const li = document.createElement('li'), b = document.createElement('b'), small = document.createElement('small');
    if (count >= 2 && match.includes(s.id)) { const i = document.createElement('i'); i.textContent = 'matches'; li.append(i); }
    b.textContent = rig[s.id].name; small.textContent = `${s.label}. ${rig[s.id].text}`;
    li.append(b, small);
    return li;
  }));
  if (story && count >= 2) { kept.best[story.key] = Math.max(kept.best[story.key] || 0, count); keep(); }
  refresh();
  if (real) noise('real');
  $('result').showModal();
  $('result').scrollTop = 0;
}
function showShelf() {
  const rows = yard.stories.map((s) => ({ title: s.title, n: kept.best[s.key] || 0 })).sort((a, b) => b.n - a.n);
  $('spines').replaceChildren(...rows.map(({ title, n }) => {
    const li = document.createElement('li'), name = document.createElement('span'), b = document.createElement('b');
    name.textContent = n ? title : 'Still in the trash'; b.textContent = n === 6 ? 'Recovered' : n ? `${n}/6` : '';
    li.className = n === 6 ? 'real' : n ? 'some' : '';
    li.append(name, b);
    return li;
  }));
  $('shelf').showModal();
}

/* ---------- controls ---------- */
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.1), hit = new THREE.Vector3(), mouse = new THREE.Vector2();
const aimAt = (x, z) => crane.aim.set(clamp(x, -PIT.x + 0.3, PIT.x - 0.3), 0, clamp(z, PIT.z0 + 0.3, PIT.z1 - 0.2));
function point(e) {
  if (busy) return;
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  ray.setFromCamera(mouse, camera);
  // Point at the part you can see; fall back to the ground plane.
  let near = null, dist = Infinity;
  for (const a of heap) if (ray.ray.intersectSphere(new THREE.Sphere(a.p, 0.48), hit)) { const l = hit.distanceTo(camera.position); if (l < dist) { dist = l; near = a; } }
  if (near) aimAt(near.p.x, near.p.z); else if (ray.ray.intersectPlane(plane, hit)) aimAt(hit.x, hit.z);
}
canvasEl.addEventListener('pointermove', point);
canvasEl.addEventListener('pointerdown', point);
canvasEl.addEventListener('click', (e) => { if (e.pointerType !== 'touch') drop(); });
const keys = new Set();
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key.startsWith('Arrow')) { keys.add(e.key); e.preventDefault(); }
  if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); drop(); }
});
addEventListener('keyup', (e) => keys.delete(e.key));
$('drop').onclick = drop; $('auto').onclick = () => { if (!busy) decide(); }; $('press').onclick = press;
$('bolt').onclick = () => choose(true); $('toss').onclick = () => choose(false);
$('again').onclick = () => $('result').close();
$('result').addEventListener('close', () => { say('Here comes another one.'); truck.position.x = 16; dumpLoad(); });
$('shelf-open').onclick = showShelf; $('shelf-close').onclick = () => $('shelf').close();
const soundLabel = () => { $('sound').textContent = kept.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', kept.sound); };
$('sound').onclick = () => { kept.sound = !kept.sound; keep(); soundLabel(); };
soundLabel();

/* ---------- drawing ---------- */
function resize() {
  const w = innerWidth, h = innerHeight, tan = Math.tan(camera.fov * Math.PI / 360), aspect = w / h;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  camera.aspect = aspect;
  const bar = Math.min(150, h * 0.2), room = h - bar;
  const dist = Math.max(9.9 / 2 / tan * (h / room), 8.3 / 2 / (tan * aspect) + 1.5);
  camera.position.copy(LOOK).addScaledVector(FROM, dist);
  camera.lookAt(LOOK);
  camera.setViewOffset(w, h, 0, Math.round(bar * 0.42), w, h);
}
addEventListener('resize', resize);

const spot = new THREE.Vector3();
let last = 0, lag = 0, frame12 = 0, frame8 = 0, tick = 0;
function advance(dt) {
  for (const t of [...tweens]) {
    t.t += dt;
    const k = Math.min(1, t.t / t.sec);
    t.fn(t.curve(k));
    if (k === 1) { tweens.delete(t); t.done(); }
  }
  if (!busy) {
    const v = 3.4 * dt;
    if (keys.size) aimAt(crane.aim.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * v, crane.aim.z + ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * v);
  }
  // Crane follows the aim; the claw lags behind it on the rope.
  const s = Math.min(1, dt * 7), ox = crane.at.x, oz = crane.at.z;
  crane.at.x += (crane.aim.x - crane.at.x) * s; crane.at.z += (crane.aim.z - crane.at.z) * s;
  crane.sway.x += ((crane.at.x - ox) / Math.max(dt, 0.001) * -0.05 - crane.sway.x) * Math.min(1, dt * 6);
  crane.sway.y += ((crane.at.z - oz) / Math.max(dt, 0.001) * -0.05 - crane.sway.y) * Math.min(1, dt * 6);
  lag = Math.min(lag + dt, 0.1);
  while (lag >= 1 / 60) { stepHeap(1 / 60); lag -= 1 / 60; }
  shake = Math.max(0, shake - dt * 0.6);
  foreman.wave = Math.max(0, (foreman.wave || 0) - dt);
}
function pose(dt) {
  const { x, z } = crane.at, wx = x + crane.sway.x, wz = z + crane.sway.y;
  const jx = x - CRANE.x, jz = z - CRANE.z;
  jib.rotation.y = -Math.atan2(jz, jx);
  trolley.position.x = Math.hypot(jx, jz);
  claw.position.set(wx, crane.y, wz);
  claw.rotation.set(crane.sway.y * 0.4, 0, -crane.sway.x * 0.4);
  prongs.forEach((p) => { p.rotation.z = crane.open - 0.35; });
  const top = CRANE.y - 0.2, foot = crane.y + 0.8;
  rope.position.set((x + wx) / 2, (top + foot) / 2, (z + wz) / 2);
  rope.scale.y = top - foot;
  rope.rotation.set((z - wz) / (top - foot), 0, -(x - wx) / (top - foot));
  if (held) { held.mesh.position.set(wx, crane.y - 0.12, wz); held.mesh.quaternion.copy(held.turn); }

  aimed = busy ? null : under(x, z);
  ring.visible = !!aimed;
  if (aimed) { ring.position.copy(aimed.p); ring.quaternion.copy(camera.quaternion); }
  const text = aimed ? aimed.trope.name : 'Aim at the heap';
  if ($('aim').textContent !== text) $('aim').textContent = text;

  // Everything made of clay moves twelve times a second, like it is being nudged by hand.
  frame12 += dt; frame8 += dt;
  if (frame12 > 1 / 12) {
    frame12 = 0; tick++;
    for (const a of heap) { a.mesh.position.copy(a.p); a.mesh.quaternion.copy(a.turn); }
    if (!calm.matches) {
      const w = foreman.wave > 0;
      foreman.head.rotation.set(Math.sin(tick * (w ? 1.1 : 0.12)) * (w ? 0.1 : 0.04), Math.sin(tick * 0.07) * 0.25, Math.sin(tick * 0.5) * (w ? 0.08 : 0.015));
      foreman.arm.rotation.z = w ? -1.0 + Math.sin(tick * 1.3) * 0.5 : -2.5;
      clouds.forEach((c, i) => { c.rotation.z = Math.sin(tick * 0.06 + i * 2) * 0.025; });
      if (truck.position.x > 5.7 || bed.rotation.z) truck.position.y = (tick % 2) * 0.05;
    }
  }
  if (frame8 > 1 / 7 && !calm.matches) { frame8 = 0; boil(); }

  // The foreman's speech: over his head, or under the pit on a narrow screen.
  const narrow = innerWidth < 700, b = $('bubble');
  spot.set(-3.9, narrow ? -0.35 : 2.55, narrow ? 2.6 : 2.1).project(camera);
  const bx = (spot.x + 1) / 2 * innerWidth, by = (1 - spot.y) / 2 * innerHeight;
  b.style.translate = `${Math.round(clamp(bx - b.offsetWidth / 2, 10, innerWidth - b.offsetWidth - 10))}px ${Math.round(clamp(narrow ? by : by - b.offsetHeight, 70, innerHeight))}px`;
}
function draw(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  advance(dt); pose(dt);
  const j = calm.matches ? 0 : shake * 0.3;
  scene.position.set((Math.random() - 0.5) * j, (Math.random() - 0.5) * j, 0);
  renderer.render(scene, camera);
}

/* ---------- start ---------- */
resize();
window.yard = { async run(sec) { for (let t = 0; t < sec; t += 1 / 30) { advance(1 / 30); await null; await null; await null; } }, get grabs() { return grabs; }, get heap() { return heap; }, get rig() { return rig; }, get busy() { return busy; }, crane, under, screen: (p) => { const v = p.clone().project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; } };
try {
  const [res] = await Promise.all([fetch('yard.json'), Promise.race([document.fonts.load('40px "Londrina Solid"'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {})]);
  yard = await res.json();
  renderer.setAnimationLoop(draw);
  const begin = (data) => dumpLoad(data?.heap?.length ? data : null);
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => (busy || over ? {} : { heap: heap.map((a) => a.trope.id), rig: SLOTS.map((s) => rig[s.id]?.id).filter(Boolean), grabs }));
  if (hot?.ready) hot.ready(begin); else begin(hot?.data);
} catch (err) {
  console.error(err);
  $('bubble').textContent = 'The truck never came: the trope list did not load. Reload to try again.';
}
