// A small watercolour engine. Every shape is a wash: its edge wobbles, pigment pools at the rim,
// and colours multiply into the paper the way real washes do.
import { seeded } from './logic.js';

const N = 256;
function noise(seed, cells) {
  const rnd = seeded(seed), out = new Float32Array(N * N);
  let amp = 0.5, total = 0;
  for (let c = cells; c <= 64; c *= 2, amp *= 0.5) {
    const g = Float32Array.from({ length: c * c }, rnd);
    total += amp;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = (x / N) * c, fy = (y / N) * c, x0 = fx | 0, y0 = fy | 0;
      let u = fx - x0, v = fy - y0;
      u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const x1 = (x0 + 1) % c, y1 = (y0 + 1) % c;
      out[y * N + x] += amp * ((g[y0 * c + x0] * (1 - u) + g[y0 * c + x1] * u) * (1 - v) + (g[y1 * c + x0] * (1 - u) + g[y1 * c + x1] * u) * v);
    }
  }
  // Stretch to 0..1 so every noise uses its full range.
  let lo = 1, hi = 0;
  for (const v of out) { const w = v / total; if (w < lo) lo = w; if (w > hi) hi = w; }
  return out.map((v) => (v / total - lo) / (hi - lo));
}
const bloom = noise(1, 3), wobX = noise(2, 12), wobY = noise(3, 12), tooth = noise(4, 64);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Paths use absolute M L Q C Z only, so the numbers in them bound the shape.
function bounds(path) {
  const n = path.match(/-?\d*\.?\d+/g).map(Number);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
  }
  return [x0, y0, x1, y1];
}

export function oval(x, y, rx, ry = rx) {
  const a = rx * 0.5523, b = ry * 0.5523;
  return `M${x - rx} ${y} C${x - rx} ${y - b} ${x - a} ${y - ry} ${x} ${y - ry} C${x + a} ${y - ry} ${x + rx} ${y - b} ${x + rx} ${y} C${x + rx} ${y + b} ${x + a} ${y + ry} ${x} ${y + ry} C${x - a} ${y + ry} ${x - rx} ${y + b} ${x - rx} ${y} Z`;
}
export const box = (x, y, w, h) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
export const star = (x, y, r, n = 5, inner = 0.42) =>
  'M' + Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, q = i % 2 ? r * inner : r;
    return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(' L') + ' Z';

function blur(a, w, h, r) {
  if (r < 1) return a;
  const t = new Float32Array(a.length), out = new Float32Array(a.length), k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) { t[y * w + x] = s * k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = s * k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; }
  }
  return out;
}

export class Painter {
  constructor(w, h, seed = 1) {
    this.w = w; this.h = h;
    this.rnd = seeded(seed);
    this.buf = new Float32Array(w * h * 3).fill(1);
    this.mask = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    this.at(0, 0, 1);
  }

  // Places a drawing: x and y in pixels, s in pixels per unit. flip mirrors it.
  at(x, y, s, flip = false) { this.tx = x; this.ty = y; this.s = s; this.f = flip ? -1 : 1; return this; }
  within(x, y, s, draw, flip = false) {
    const old = [this.tx, this.ty, this.s, this.f];
    this.at(old[0] + x * old[2] * old[3], old[1] + y * old[2], old[2] * s, (old[3] < 0) !== flip);
    draw(this);
    [this.tx, this.ty, this.s, this.f] = old;
    return this;
  }

  // o.d pigment strength, o.wet soft edge in units, o.body how much it covers what is below,
  // o.fade [y at full strength, y at nothing] in units, o.edge rim strength, o.line ink width in units.
  wash(path, colour, o = {}) {
    const { w, h, mask, buf } = this;
    const { d = 0.85, wet = 0, body = 0, fade = null, edge = 0.55, line = 0 } = o;
    const wetPx = Math.round(wet * this.s), lineW = line * this.s;
    const pad = 8 + wetPx * 2 + lineW;
    let [ax, ay, bx, by] = bounds(path);
    const X = [ax, bx].map((v) => this.tx + v * this.s * this.f);
    const x0 = Math.max(0, Math.floor(Math.min(...X) - pad)), x1 = Math.min(w, Math.ceil(Math.max(...X) + pad));
    const y0 = Math.max(0, Math.floor(this.ty + ay * this.s - pad)), y1 = Math.min(h, Math.ceil(this.ty + by * this.s + pad));
    const bw = x1 - x0, bh = y1 - y0;
    if (bw < 1 || bh < 1) return this;

    mask.setTransform(1, 0, 0, 1, 0, 0);
    mask.clearRect(x0, y0, bw, bh);
    mask.setTransform(this.s * this.f, 0, 0, this.s, this.tx, this.ty);
    const p = new Path2D(path);
    if (line) { mask.lineWidth = Math.max(line, 0.9 / this.s); mask.lineCap = mask.lineJoin = 'round'; mask.stroke(p); } else mask.fill(p, 'evenodd');
    const px = mask.getImageData(x0, y0, bw, bh).data;

    const amp = line ? Math.min(3, this.s * 2) : Math.min(7, 2 + this.s * 2);
    const ox = (this.rnd() * N) | 0, oy = (this.rnd() * N) | 0;
    let m = new Float32Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = ((y + oy) & 255) * N + ((x + ox) & 255);
      const sx = Math.max(0, Math.min(bw - 1, Math.round(x + (wobX[i] - 0.5) * amp)));
      const sy = Math.max(0, Math.min(bh - 1, Math.round(y + (wobY[i] - 0.5) * amp)));
      m[y * bw + x] = px[(sy * bw + sx) * 4 + 3] / 255;
    }
    if (wetPx) m = blur(blur(m, bw, bh, wetPx), bw, bh, wetPx);
    const soft = line || wetPx ? null : blur(m, bw, bh, Math.max(2, Math.min(7, Math.round(Math.min(bw, bh) / 16))));

    const c = rgb(colour), k = [1 - c[0], 1 - c[1], 1 - c[2]];
    for (let y = 0; y < bh; y++) {
      let g = d;
      if (fade) {
        const u = ((y + y0 - this.ty) / this.s - fade[0]) / (fade[1] - fade[0]);
        g *= 1 - Math.max(0, Math.min(1, u));
      }
      for (let x = 0; x < bw; x++) {
        const i = y * bw + x, a = m[i];
        if (a < 0.004) continue;
        const n = ((y + oy) & 255) * N + ((x + ox) & 255), t = tooth[((y + y0) & 255) * N + ((x + x0) & 255)];
        let q;
        if (line) q = a * g * (0.62 + 0.6 * bloom[n]) * (0.7 + 0.5 * t);
        else q = g * a * (0.5 + 0.62 * bloom[n] + 0.22 * (t - 0.5)) + (soft ? g * edge * a * (1 - soft[i]) * 1.5 : 0);
        const o3 = ((y + y0) * w + x + x0) * 3;
        for (let j = 0; j < 3; j++) {
          let v = buf[o3 + j];
          if (body) v += (1 - v) * a * body;
          buf[o3 + j] = Math.max(0, v * (1 - Math.min(1.15, q) * k[j]));
        }
      }
    }
    return this;
  }

  ink(path, width = 1.4, colour = '#3a2f4a', d = 0.95) { return this.wash(path, colour, { line: width, d }); }
  // A filled shape that sits in front of the scene, with a pen line around it.
  form(path, colour, o = {}) { return this.wash(path, colour, { body: 0.94, ...o }).ink(path, o.pen ?? 1.3); }

  speckle(x, y, r, colour, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = this.rnd() * 6.28, q = Math.sqrt(this.rnd()) * r, z = 0.5 + this.rnd() * 1.8;
      this.wash(oval(x + Math.cos(a) * q, y + Math.sin(a) * q, z), colour, { d: 0.6 });
    }
    return this;
  }

  canvas() {
    const el = document.createElement('canvas');
    el.width = this.w; el.height = this.h;
    const g = el.getContext('2d'), img = g.createImageData(this.w, this.h), P = [253, 252, 248];
    for (let y = 0, i = 0, o = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, i += 3, o += 4) {
      const t = 0.985 + 0.015 * tooth[(y & 255) * N + (x & 255)];
      for (let j = 0; j < 3; j++) img.data[o + j] = this.buf[i + j] * P[j] * t;
      img.data[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return el;
  }
}
