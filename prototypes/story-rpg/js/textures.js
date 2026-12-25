// Ground, wall and prop pixel art. 24 pixels to one world unit throughout.
(() => {
  const { Px } = G,
    { ramp, mix } = G.color;
  const S = 48; // ground tiles cover 2x2 units so the repeat is hard to spot

  // Wrap-around cell pattern: used for cobbles, rock and cracked ground.
  const cells = (n, seed, sx = 1, sy = 1) => {
    const r = G.rng(seed),
      pts = Array.from({ length: n }, () => [r.next() * S, r.next() * S, r.next()]);
    return (x, y) => {
      let a = 1e9,
        b = 1e9,
        best = pts[0],
        ox = 0,
        oy = 0;
      for (const p of pts) {
        let dx = Math.abs(p[0] - x),
          dy = Math.abs(p[1] - y);
        const rx = x - p[0],
          ry = y - p[1];
        if (dx > S / 2) dx = S - dx;
        if (dy > S / 2) dy = S - dy;
        const d = Math.hypot(dx * sx, dy * sy);
        if (d < a) {
          b = a;
          a = d;
          best = p;
          ox = rx > S / 2 ? rx - S : rx < -S / 2 ? rx + S : rx;
          oy = ry > S / 2 ? ry - S : ry < -S / 2 ? ry + S : ry;
        } else if (d < b) b = d;
      }
      return { edge: b - a, v: best[2], ox, oy };
    };
  };
  // Smooth wrap-around noise, 0..1.
  const noise = (seed, step) => {
    const r = G.rng(seed),
      n = S / step,
      g = Array.from({ length: n * n }, () => r.next()),
      f = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const X = x / step,
        Y = y / step,
        x0 = Math.floor(X),
        y0 = Math.floor(Y),
        u = f(X - x0),
        v = f(Y - y0),
        at = (a, b) => g[(((b % n) + n) % n) * n + (((a % n) + n) % n)];
      return G.lerp(G.lerp(at(x0, y0), at(x0 + 1, y0), u), G.lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), u), v);
    };
  };
  const fill = (fn) => {
    const p = new Px(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) p.d[y * S + x] = fn(x, y);
    return p;
  };
  const wrapSet = (p, x, y, c) => {
    p.d[(((y % S) + S) % S) * S + (((x % S) + S) % S)] = c;
  };

  const T = {
    grass(c, seed = 1) {
      const r = ramp(c),
        n = noise(seed, 12),
        m = noise(seed + 9, 6),
        R = G.rng(seed);
      const lo = mix(r[2], c, 0.35),
        hi = mix(c, r[4], 0.3);
      const p = fill((x, y) => {
        const v = n(x, y) * 0.65 + m(x, y) * 0.35 + ((x + y) % 2 ? 0.03 : 0);
        return v < 0.4 ? lo : v > 0.63 ? hi : c;
      });
      for (let i = 0; i < 190; i++) {
        const x = R.int(0, 47),
          y = R.int(0, 47),
          k = R.next();
        const t = k < 0.45 ? r[4] : k < 0.8 ? r[2] : hi;
        wrapSet(p, x, y, t);
        wrapSet(p, x, y - 1, t);
        if (k < 0.3) {
          wrapSet(p, x + 1, y - 2, t);
          wrapSet(p, x - 1, y, r[2]);
        }
      }
      return p;
    },
    dirt(c, seed = 2) {
      const r = ramp(c),
        n = noise(seed, 16),
        m = noise(seed + 3, 4),
        R = G.rng(seed),
        lo = mix(r[2], c, 0.62),
        hi = mix(c, r[4], 0.22);
      const p = fill((x, y) => {
        const v = n(x, y) * 0.7 + m(x, y) * 0.3 + ((x + y) % 2 ? 0.025 : 0);
        return v < 0.4 ? lo : v > 0.62 ? hi : c;
      });
      for (let i = 0; i < 90; i++) wrapSet(p, R.int(0, 47), R.int(0, 47), R.chance(0.5) ? r[2] : r[4]);
      for (let i = 0; i < 12; i++) {
        const x = R.int(0, 47),
          y = R.int(0, 47);
        wrapSet(p, x, y, r[4]);
        wrapSet(p, x + 1, y, r[4]);
        wrapSet(p, x + 2, y, c);
        wrapSet(p, x, y + 1, r[2]);
        wrapSet(p, x + 1, y + 1, r[2]);
        wrapSet(p, x + 2, y + 1, r[1]);
      }
      return p;
    },
    cobble(c, seed = 3, n = 26, gap = 1.5) {
      const r = ramp(c),
        f = cells(n, seed, 0.9, 1.15),
        R = noise(seed, 6),
        grout = mix(mix(r[2], 0x4a4650, 0.45), r[1], 0.35);
      return fill((x, y) => {
        const k = f(x, y);
        if (k.edge < gap) return grout;
        if (k.edge < gap + 1.1) return k.ox + k.oy < 0 ? r[4] : r[2];
        const t = k.v + R(x, y) * 0.5;
        return t < 0.5 ? mix(c, r[2], 0.55) : t > 1.05 ? mix(c, r[4], 0.45) : c;
      });
    },
    rock(c, seed = 4) {
      return T.cobble(c, seed, 12, 0.9);
    },
    cliff(c, seed = 5) {
      const r = ramp(c),
        f = cells(22, seed, 0.75, 1.5),
        n = noise(seed, 6);
      return fill((x, y) => {
        const k = f(x, y);
        if (k.edge < 1.2) return r[1];
        if (k.oy < -1.5 && k.edge < 4) return r[4];
        if (k.oy > 2) return r[2];
        return n(x, y) + k.v * 0.5 > 0.9 ? mix(c, r[4], 0.3) : c;
      });
    },
    brick(c, seed = 6, h = 8, w = 16) {
      const r = ramp(c),
        R = G.rng(seed),
        tone = Array.from({ length: 64 }, () => R.next()),
        n = noise(seed, 4);
      return fill((x, y) => {
        const row = Math.floor(y / h),
          ox = (x + (row % 2) * (w / 2)) % S,
          col = Math.floor(ox / w),
          bx = ox % w,
          by = y % h;
        if (by === h - 1 || bx === w - 1) return r[1];
        if (by === 0 || bx === 0) return r[4];
        if (by === h - 2) return r[2];
        const t = tone[(row * 7 + col) % 64] + n(x, y) * 0.3;
        return t < 0.35 ? mix(c, r[2], 0.6) : t > 0.95 ? mix(c, r[4], 0.35) : c;
      });
    },
    planks(c, seed = 7) {
      const r = ramp(c),
        R = G.rng(seed),
        tone = Array.from({ length: 6 }, () => R.next()),
        n = noise(seed, 4);
      return fill((x, y) => {
        const k = Math.floor(y / 8),
          by = y % 8,
          joint = (k * 19 + 11) % S;
        if (by === 7) return r[1];
        if (x === joint) return r[1];
        if (by === 0) return r[4];
        const g = n(x / 3, y * 2);
        return tone[k] + g * 0.6 < 0.55 ? mix(c, r[2], 0.5) : g > 0.75 ? r[4] : c;
      });
    },
    marble(c, seed = 8) {
      const r = ramp(c),
        n = noise(seed, 8),
        b = mix(c, r[2], 0.65),
        rb = ramp(b);
      return fill((x, y) => {
        const k = (Math.floor(x / 24) + Math.floor(y / 24)) % 2,
          q = k ? r : rb,
          bx = x % 24,
          by = y % 24;
        if (bx === 23 || by === 23) return q[1];
        if (bx === 0 || by === 0) return q[4];
        const v = Math.abs(n(x, y) - 0.5);
        return v < 0.03 ? q[4] : k ? c : b;
      });
    },
    carpet(c) {
      const r = ramp(c);
      return fill((x, y) => {
        const d = Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8);
        return d === 5 ? r[4] : d < 2 ? 0xe8c060 : (x + y) % 2 ? c : mix(c, r[2], 0.35);
      });
    },
    sand(c, seed = 9) {
      const r = ramp(c),
        n = noise(seed, 12),
        R = G.rng(seed);
      const p = fill((x, y) => {
        const w = Math.sin((y + n(x, y) * 14) * 0.52);
        return w > 0.78 ? mix(c, r[4], 0.55) : w < -0.8 ? mix(c, r[2], 0.45) : c;
      });
      for (let i = 0; i < 60; i++) wrapSet(p, R.int(0, 47), R.int(0, 47), R.chance(0.5) ? r[4] : r[2]);
      return p;
    },
    snow(c, seed = 10) {
      const r = ramp(c),
        n = noise(seed, 12),
        R = G.rng(seed);
      const p = fill((x, y) => {
        const v = n(x, y);
        return v < 0.35 ? mix(c, 0xa8c0e8, 0.35) : v > 0.7 ? 0xffffff : c;
      });
      for (let i = 0; i < 40; i++) wrapSet(p, R.int(0, 47), R.int(0, 47), R.chance(0.6) ? 0xffffff : mix(r[2], 0xa0b8e0, 0.5));
      return p;
    },
    lava(c, seed = 11) {
      const f = cells(16, seed);
      return fill((x, y) => {
        const k = f(x, y);
        return k.edge < 1.4 ? 0xffd050 : k.edge < 2.6 ? 0xff7020 : k.edge < 3.6 ? 0xa02818 : k.v > 0.5 ? 0x3a2028 : 0x2c1820;
      });
    },
    asphalt(c, seed = 12) {
      const r = ramp(c),
        R = G.rng(seed),
        n = noise(seed, 12);
      const p = fill((x, y) => (n(x, y) < 0.4 ? mix(c, r[2], 0.3) : c));
      for (let i = 0; i < 260; i++) wrapSet(p, R.int(0, 47), R.int(0, 47), R.chance(0.5) ? r[4] : r[1]);
      return p;
    },
    cloud(c, seed = 13) {
      const n = noise(seed, 16),
        m = noise(seed + 1, 8);
      return fill((x, y) => {
        const v = n(x, y) * 0.6 + m(x, y) * 0.4;
        return v < 0.38 ? mix(c, 0xb0b8f0, 0.5) : v > 0.6 ? 0xffffff : c;
      });
    },
    metal(c, seed = 14) {
      const r = ramp(c),
        n = noise(seed, 6);
      return fill((x, y) => {
        const bx = x % 24,
          by = y % 24;
        if (bx === 23 || by === 23) return r[1];
        if (bx === 0 || by === 0) return r[4];
        if ((bx === 3 || bx === 19) && (by === 3 || by === 19)) return r[5];
        return n(x, y) < 0.35 ? mix(c, r[2], 0.4) : c;
      });
    },
    roof(c, seed = 15) {
      const r = ramp(c),
        R = G.rng(seed),
        tone = Array.from({ length: 96 }, () => R.next());
      return fill((x, y) => {
        const row = Math.floor(y / 6),
          ox = (x + (row % 2) * 4) % S,
          col = Math.floor(ox / 8),
          bx = ox % 8,
          by = y % 6;
        if (by === 5 || (by === 4 && (bx === 0 || bx === 7))) return r[1];
        if (bx === 7) return r[2];
        if (by === 0) return r[2];
        if (bx < 3 && by < 3) return r[4];
        const t = tone[(row * 6 + col) % 96];
        return t < 0.25 ? mix(c, r[2], 0.6) : t > 0.85 ? mix(c, r[4], 0.4) : c;
      });
    },
    plaster(c, seed = 16) {
      const r = ramp(c),
        n = noise(seed, 8);
      return fill((x, y) => {
        const v = n(x, y);
        return v < 0.3 ? mix(c, r[2], 0.18) : v > 0.75 ? mix(c, r[4], 0.35) : c;
      });
    },
    road(c) {
      const p = T.asphalt(c, 21);
      for (let x = 0; x < 48; x++) for (let y = 21; y < 25; y++) if (x < 30) p.d[y * S + x] = 0xe8e4d8;
      return p;
    },
    zebra(c) {
      const p = T.asphalt(c, 22);
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (y % 16 < 8 && (x * 7 + y * 13) % 17) p.d[y * S + x] = 0xe8e4d8;
      return p;
    },
  };
  // A wall's top unit, with the ground cover hanging over the edge.
  T.lip = (sideC, topC, kind) => {
    const p = T[kind](sideC, 5),
      r = ramp(topC),
      R = G.rng(31);
    let h = 5;
    for (let x = 0; x < S; x++) {
      h = G.clamp(h + R.int(-2, 2), 3, 9);
      if (x > 43) h = Math.round(G.lerp(h, 5, (x - 43) / 5));
      for (let y = 0; y < h; y++) p.d[y * S + x] = y === h - 1 ? r[1] : y < 2 ? r[4] : x % 3 === 0 ? r[2] : topC;
      p.d[h * S + x] = mix(p.d[h * S + x], 0x100818, 0.45);
    }
    return p;
  };
  G.TEX = T;

  // ---------- billboards ----------
  // Many small leaf clumps, darker underneath and lighter towards the upper left.
  const canopy = (p, blobs, c, seed) => {
    const R = G.rng(seed),
      r = ramp(c),
      clumps = [];
    const y0 = Math.min(...blobs.map((b) => b[1] - b[2] * 0.82)),
      y1 = Math.max(...blobs.map((b) => b[1] + b[2] * 0.82)),
      x0 = Math.min(...blobs.map((b) => b[0] - b[2])),
      x1 = Math.max(...blobs.map((b) => b[0] + b[2]));
    for (const [x, y, q, k] of blobs) {
      p.ell(x, y, q, q * 0.82, mix(r[1], r[2], 0.3), { base: 3, fall: 0, max: 3 });
      const n = Math.round(q * q * 0.11) + 3;
      for (let i = 0; i < n; i++) {
        const a = R.next() * 6.283,
          d = Math.sqrt(R.next()) * (q - 2);
        clumps.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.82, R.range(q * 0.2, q * 0.34) + 1.5, k]);
      }
    }
    clumps.sort((a, b) => a[3] - b[3] || b[1] - a[1]);
    for (const [x, y, q] of clumps) {
      const v = (y - y0) / (y1 - y0),
        u = (x - x0) / (x1 - x0),
        t = v * 0.95 + u * 0.4 + R.range(-0.1, 0.1);
      const col = t < 0.3 ? mix(c, r[4], 0.55) : t < 0.55 ? c : t < 0.85 ? mix(c, r[2], 0.65) : mix(r[2], r[1], 0.45),
        hi = mix(col, r[4], 0.45),
        lo = mix(col, r[1], 0.5);
      for (let yy = Math.ceil(y - q * 0.8); yy <= y + q * 0.8; yy++)
        for (let xx = Math.ceil(x - q); xx <= x + q; xx++) {
          const a = (xx - x) / q,
            b = (yy - y) / (q * 0.8),
            d = a * a + b * b;
          if (d > 1) continue;
          p.set(xx, yy, a + b < -0.55 && d > 0.25 ? hi : a + b > 0.75 ? lo : col);
        }
    }
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++)
        if (p.get(x, y) !== -1 && R.chance(0.3) && [p.get(x - 1, y), p.get(x + 1, y), p.get(x, y + 1), p.get(x, y - 1)].includes(-1))
          p.set(x, y, -1); // ragged edge
  };
  const spr = (w, h, fn, line = true) => {
    const p = new Px(w, h);
    fn(p);
    return line ? p.outline(0.35) : p;
  };
  const B = {
    oak: (c = 0x4c8c44, s = 1) =>
      spr(92, 104, (p) => {
        p.poly(
          [
            [40, 60],
            [52, 60],
            [51, 90],
            [58, 102],
            [34, 102],
            [41, 90],
          ],
          0x6a4a34,
        );
        p.line(46, 70, 30, 54, 0x54382a, 3);
        p.line(47, 66, 62, 50, 0x54382a, 3);
        canopy(
          p,
          [
            [26, 50, 20, 0],
            [66, 50, 20, 0],
            [46, 58, 18, 0],
            [20, 38, 16, 1],
            [72, 36, 17, 1],
            [46, 42, 22, 1],
            [34, 24, 18, 2],
            [58, 22, 18, 2],
            [46, 14, 14, 2],
          ],
          c,
          s,
        );
      }),
    pine: (c = 0x2e6a50, s = 2, snow) =>
      spr(64, 112, (p) => {
        p.poly(
          [
            [28, 86],
            [37, 86],
            [39, 110],
            [26, 110],
          ],
          0x5c4030,
        );
        const r = ramp(c),
          R = G.rng(s);
        for (let k = 0; k < 6; k++) {
          const y0 = 4 + k * 15,
            w = 14 + k * 8;
          for (let j = 0; j < 24; j++) {
            const ww = Math.round((w * j) / 22 + 2);
            for (let x = -ww >> 1; x <= ww >> 1; x++) {
              const edge = j > 19 - ((x * 5 + k * 3) & 3);
              if (j > 21 - ((Math.abs(x) * 3 + k) % 5)) continue;
              p.set(
                32 + x,
                y0 + j,
                snow && j < 7 + ((x * 3) & 3)
                  ? x < 0
                    ? 0xffffff
                    : 0xd4e0f4
                  : edge
                    ? r[1]
                    : x < -ww * 0.15
                      ? R.chance(0.2)
                        ? r[4]
                        : c
                      : R.chance(0.15)
                        ? r[4]
                        : r[2],
              );
            }
          }
        }
      }),
    dead: (c = 0x5c4a50) =>
      spr(72, 90, (p) => {
        const r = ramp(c);
        p.poly(
          [
            [32, 40],
            [40, 40],
            [42, 78],
            [48, 88],
            [26, 88],
            [31, 76],
          ],
          c,
        );
        for (const [a, b, d, e, w] of [
          [36, 44, 18, 22, 4],
          [18, 22, 6, 16, 2],
          [18, 22, 16, 6, 2],
          [37, 42, 52, 20, 4],
          [52, 20, 66, 16, 2],
          [52, 20, 50, 4, 2],
          [36, 42, 35, 12, 3],
          [26, 32, 12, 34, 2],
          [46, 30, 60, 32, 2],
        ]) {
          p.line(a, b, d, e, r[2], w);
          p.line(a, b - 1, d, e - 1, r[4]);
        }
      }),
    palm: () =>
      spr(92, 100, (p) => {
        for (let i = 0; i < 64; i++) {
          const x = 40 + Math.sin(i / 30) * 9;
          p.rect(x, 98 - i, 7 - (i >> 5), 1, i % 7 < 2 ? 0x7a5434 : 0xa87c4c);
        }
        for (const [a, l, c] of [
          [3.5, 36, 0x3c8848],
          [-0.4, 36, 0x3c8848],
          [2.7, 40, 0x58a850],
          [0.4, 40, 0x58a850],
          [2.1, 26, 0x78c060],
          [1.1, 26, 0x78c060],
        ])
          for (let i = 0; i < l; i++) {
            const t = i / l,
              x = 50 + Math.cos(a) * i,
              y = 34 - Math.sin(a) * i * 0.6 + t * t * 26,
              w = Math.sin(t * Math.PI) * 7 + 1;
            for (let j = 0; j < w; j++) p.set(x, y + j, j === 0 ? mix(c, 0xffffff, 0.25) : (i + j) % 4 === 0 ? mix(c, 0x102020, 0.35) : c);
          }
        p.ell(48, 38, 3, 3, 0x8a5a34);
        p.ell(54, 39, 3, 3, 0x8a5a34);
      }),
    shroom: (c = 0x9058c8) =>
      spr(64, 76, (p) => {
        p.rows(
          32,
          30,
          Array.from({ length: 44 }, (_, i) => 12 + Math.round(Math.abs(i - 20) / 4)),
          0xe4dcec,
        );
        p.rows(32, 4, [14, 24, 32, 38, 43, 47, 50, 53, 55, 57, 58, 59, 60, 60, 60, 60, 60, 59, 58, 56, 52, 46, 36, 26], c);
        for (const [x, y, r] of [
          [18, 14, 4],
          [36, 9, 3],
          [47, 17, 4],
          [30, 20, 3],
        ])
          p.ell(x, y, r, r * 0.7, 0xf0e4ff);
      }),
    bush: (c = 0x4c8c44, s = 4) =>
      spr(40, 28, (p) =>
        canopy(
          p,
          [
            [12, 18, 9, 0],
            [28, 18, 9, 0],
            [20, 16, 11, 1],
            [14, 12, 7, 2],
            [26, 11, 8, 2],
          ],
          c,
          s,
        ),
      ),
    rock: (c = 0x8c8c98) =>
      spr(40, 30, (p) => {
        p.poly(
          [
            [2, 28],
            [6, 12],
            [16, 4],
            [28, 6],
            [36, 16],
            [38, 28],
          ],
          c,
        );
        p.poly(
          [
            [6, 12],
            [16, 4],
            [28, 6],
            [20, 14],
          ],
          mix(c, 0xffffff, 0.28),
        );
        p.poly(
          [
            [28, 6],
            [36, 16],
            [38, 28],
            [26, 28],
            [20, 14],
          ],
          mix(c, 0x181028, 0.3),
        );
        p.line(12, 14, 14, 24, ramp(c)[2]);
      }),
    crystal: (c = 0x60c8ff) =>
      spr(36, 44, (p) => {
        const r = ramp(c);
        for (const [x, y, w, h] of [
          [8, 20, 8, 22],
          [26, 16, 8, 26],
          [17, 3, 11, 39],
        ]) {
          p.poly(
            [
              [x - w / 2, y + h * 0.25],
              [x, y],
              [x + w / 2, y + h * 0.25],
              [x + w / 2, y + h],
              [x - w / 2, y + h],
            ],
            c,
          );
          p.poly(
            [
              [x - w / 2, y + h * 0.25],
              [x, y],
              [x, y + h],
              [x - w / 2, y + h],
            ],
            r[4],
          );
          p.line(x, y, x, y + h, r[5]);
          p.poly(
            [
              [x + w / 4, y + h * 0.15],
              [x + w / 2, y + h * 0.25],
              [x + w / 2, y + h],
              [x + w / 4, y + h],
            ],
            r[2],
          );
        }
      }),
    lamp: () =>
      spr(24, 66, (p) => {
        p.rect(11, 20, 3, 44, 0x3a3648);
        p.rect(11, 20, 1, 44, 0x5c5870);
        p.rect(8, 60, 9, 5, 0x3a3648);
        p.rect(6, 4, 13, 2, 0x3a3648);
        p.poly(
          [
            [8, 6],
            [17, 6],
            [16, 18],
            [9, 18],
          ],
          0xffe8a0,
        );
        p.rect(12, 6, 1, 12, 0xffffff);
        p.rect(8, 18, 9, 2, 0x3a3648);
        p.rect(10, 1, 5, 3, 0x3a3648);
      }),
    streetlamp: () =>
      spr(44, 104, (p) => {
        p.rect(8, 10, 4, 92, 0x687080);
        p.rect(8, 10, 1, 92, 0x98a0b0);
        p.rect(5, 96, 10, 6, 0x505868);
        p.line(10, 10, 32, 6, 0x687080, 3);
        p.rect(28, 5, 13, 4, 0x505868);
        p.rect(29, 9, 11, 2, 0xf4f8ff);
      }),
    torch: () =>
      spr(14, 34, (p) => {
        p.rect(5, 14, 4, 18, 0x6a4830);
        p.rect(3, 12, 8, 4, 0x8890a0);
        p.poly(
          [
            [3, 12],
            [7, 0],
            [11, 12],
          ],
          0xff9030,
          { flat: 3 },
        );
        p.poly(
          [
            [5, 12],
            [7, 5],
            [9, 12],
          ],
          0xffe880,
          { flat: 4 },
        );
      }),
    sign: () =>
      spr(30, 32, (p) => {
        p.rect(13, 14, 4, 17, 0x6a4830);
        p.rect(2, 4, 26, 13, 0x9a7048);
        p.rect(2, 4, 26, 1, 0xc89868);
        p.rect(2, 16, 26, 1, 0x5a3c28);
        for (const y of [8, 11]) p.rect(6, y, 17, 1, 0x4a3020);
      }),
    barrel: () =>
      spr(24, 28, (p) => {
        p.rows(12, 3, [16, 18, 19, 20, 20, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 20, 20, 19, 18, 17, 16, 14], 0x9a6438);
        for (const y of [7, 18]) p.rect(2, y, 20, 2, 0x6c7488);
        for (const x of [7, 12, 17]) p.line(x, 4, x, 23, 0x6a4028);
        p.ell(12, 4, 8, 2, 0xb88050);
      }),
    crate: () =>
      spr(26, 26, (p) => {
        p.rect(1, 1, 24, 24, 0xa87848);
        p.rect(1, 1, 24, 3, 0xc89868);
        p.rect(1, 22, 24, 3, 0x7a5030);
        p.rect(1, 1, 3, 24, 0xb88858);
        p.rect(22, 1, 3, 24, 0x7a5030);
        p.line(4, 5, 21, 21, 0x7a5030, 2);
        p.line(5, 5, 22, 21, 0xc89868);
      }),
    chest: () =>
      spr(30, 28, (p) => {
        p.poly(
          [
            [2, 14],
            [28, 14],
            [27, 26],
            [3, 26],
          ],
          0x9a5428,
        );
        p.poly(
          [
            [2, 14],
            [4, 4],
            [26, 4],
            [28, 14],
          ],
          0xb86c34,
        );
        for (const x of [5, 22]) p.rect(x, 4, 3, 22, 0xe8c050);
        p.rect(2, 13, 26, 2, 0xe8c050);
        p.rect(12, 11, 6, 7, 0xf8e080);
        p.rect(14, 14, 2, 3, 0x402010);
      }),
    chestOpen: () =>
      spr(30, 32, (p) => {
        p.poly(
          [
            [3, 2],
            [27, 2],
            [28, 12],
            [2, 12],
          ],
          0x6c3c20,
        );
        p.rect(2, 12, 26, 5, 0x281018);
        p.poly(
          [
            [2, 17],
            [28, 17],
            [27, 30],
            [3, 30],
          ],
          0x9a5428,
        );
        for (const x of [5, 22]) p.rect(x, 17, 3, 13, 0xe8c050);
        p.rect(2, 17, 26, 2, 0xe8c050);
      }),
    fire: (k = 0) =>
      spr(
        32,
        38,
        (p) => {
          p.line(4, 34, 27, 28, 0x6a4428, 4);
          p.line(5, 28, 27, 34, 0x8a5a34, 4);
          const s = [0, 2, -2][k];
          p.poly(
            [
              [6, 30],
              [9 + s, 14],
              [13, 20],
              [16 - s, 2],
              [21, 18],
              [25 + s, 12],
              [27, 30],
            ],
            0xf06020,
            { flat: 3 },
          );
          p.poly(
            [
              [10, 30],
              [13 + s, 18],
              [16 - s, 10],
              [20, 20],
              [23, 30],
            ],
            0xffa030,
            { flat: 3 },
          );
          p.poly(
            [
              [13, 30],
              [16 + s, 19],
              [20, 30],
            ],
            0xffe890,
            { flat: 4 },
          );
        },
        false,
      ),
    tent: () =>
      spr(76, 56, (p) => {
        p.poly(
          [
            [38, 4],
            [72, 52],
            [4, 52],
          ],
          0xd0b890,
        );
        p.poly(
          [
            [38, 4],
            [72, 52],
            [54, 52],
          ],
          0xa08860,
        );
        p.poly(
          [
            [38, 14],
            [50, 52],
            [26, 52],
          ],
          0x40303c,
        );
        p.poly(
          [
            [38, 14],
            [30, 52],
            [22, 52],
          ],
          0xe8d8b0,
        );
        p.line(38, 4, 38, 0, 0x6a4830, 2);
      }),
    grave: () =>
      spr(22, 28, (p) => {
        p.rows(11, 2, [8, 12, 14, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 18, 18, 18], 0x8c90a0);
        p.rect(10, 7, 2, 8, 0x505468);
        p.rect(7, 9, 8, 2, 0x505468);
      }),
    banner: (c = 0xb02838) =>
      spr(24, 60, (p) => {
        p.poly(
          [
            [2, 2],
            [22, 2],
            [22, 48],
            [12, 58],
            [2, 48],
          ],
          c,
        );
        p.rect(2, 2, 20, 2, 0xe8c060);
        p.ell(12, 24, 6, 6, 0xe8c060);
        p.ell(12, 24, 3, 3, c);
        p.rect(11, 30, 2, 10, 0xe8c060);
      }),
    statue: (c = 0xa0a4b4) =>
      spr(44, 84, (p) => {
        p.rect(6, 66, 32, 16, c);
        p.rect(6, 66, 32, 2, mix(c, 0xffffff, 0.4));
        p.rect(6, 79, 32, 3, mix(c, 0x181028, 0.4));
        p.rows(
          22,
          28,
          [
            12, 15, 16, 16, 15, 14, 14, 15, 16, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 22, 23, 23, 24, 24, 24, 24, 24, 24, 24, 24, 24,
            24, 24, 24, 24, 24, 24,
          ],
          c,
        );
        p.ell(22, 20, 7, 8, c);
        p.rect(31, 6, 3, 40, mix(c, 0xffffff, 0.3));
        p.rect(27, 34, 11, 2, c);
      }),
    stall: (c = 0xd04848) =>
      spr(76, 66, (p) => {
        p.rect(6, 20, 3, 44, 0x7a5434);
        p.rect(67, 20, 3, 44, 0x7a5434);
        p.rect(4, 42, 68, 20, 0x9a7048);
        p.rect(4, 42, 68, 3, 0xc89868);
        for (let i = 0; i < 9; i++) {
          const x = 2 + i * 8;
          p.rect(x, 6, 8, 18, i % 2 ? 0xf8f0e0 : c);
          p.ell(x + 4, 24, 4, 4, i % 2 ? 0xe8dcc8 : mix(c, 0x201020, 0.2));
        }
        p.rect(2, 4, 72, 3, mix(c, 0xffffff, 0.3));
        for (const [x, k] of [
          [14, 0xe05040],
          [22, 0xe8a030],
          [30, 0xe05040],
          [40, 0x78b848],
          [48, 0x78b848],
          [57, 0xf0d060],
        ])
          p.ell(x, 40, 4, 4, k);
      }),
    well: () =>
      spr(48, 60, (p) => {
        p.rows(24, 36, [36, 40, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 41, 40, 38, 34, 28], 0x9498a8);
        p.ell(24, 38, 16, 4, 0x182038);
        p.rect(8, 14, 3, 26, 0x7a5434);
        p.rect(37, 14, 3, 26, 0x7a5434);
        p.poly(
          [
            [24, 0],
            [46, 16],
            [2, 16],
          ],
          0xa85040,
        );
        p.rect(23, 16, 1, 12, 0xd8c8a0);
        p.rect(20, 27, 8, 7, 0x8a6040);
      }),
    bookshelf: () =>
      spr(50, 66, (p) => {
        p.rect(1, 1, 48, 64, 0x6a4428);
        p.rect(1, 1, 48, 3, 0x9a6c40);
        for (let r = 0; r < 4; r++) {
          p.rect(4, 6 + r * 15, 42, 12, 0x2c1a18);
          const R = G.rng(r + 5);
          for (let x = 5; x < 44;) {
            const w = R.int(2, 4),
              h = R.int(8, 11);
            p.rect(x, 18 + r * 15 - h, w, h, R.pick([0xb04040, 0x4068a8, 0x509060, 0xd0a040, 0x8050a0, 0xe0d8c8]));
            x += w + (R.chance(0.2) ? 2 : 0);
          }
        }
      }),
    throne: () =>
      spr(46, 72, (p) => {
        p.rows(
          23,
          2,
          [
            10, 18, 24, 28, 30, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
            32, 32, 32, 32, 32, 32, 32, 32,
          ],
          0xd8a838,
        );
        p.rect(12, 10, 22, 34, 0xa02034);
        p.rect(12, 10, 22, 2, 0xd04858);
        p.rect(4, 40, 38, 14, 0xb8283c);
        p.rect(4, 40, 38, 3, 0xe05868);
        for (const x of [2, 37]) {
          p.rect(x, 34, 7, 36, 0xd8a838);
          p.rect(x, 34, 2, 36, 0xffe080);
        }
        p.rect(9, 54, 28, 14, 0xa87c24);
        p.ell(23, 7, 4, 4, 0x60d0ff);
      }),
    vending: () =>
      spr(34, 58, (p) => {
        p.rect(2, 2, 30, 54, 0xd83848);
        p.rect(2, 2, 30, 2, 0xff8890);
        p.rect(28, 2, 4, 54, 0x9a2030);
        p.rect(5, 7, 21, 28, 0xeaf6ff);
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 5; i++)
            p.rect(6 + i * 4, 9 + r * 9, 3, 6, [0x40a0e0, 0xe0a030, 0x50b060, 0xe04050, 0x9060d0][(i + r * 2) % 5]);
        p.rect(6, 44, 19, 8, 0x301820);
        p.rect(20, 38, 5, 4, 0x80ffa0);
      }),
    manhole: () => spr(40, 12, (p) => p.ell(20, 6, 18, 5, 0x606878)),
    tuft: (c = 0x5c9c4c, s = 1) =>
      spr(
        16,
        14,
        (p) => {
          const r = ramp(c),
            R = G.rng(s);
          for (let i = 0; i < 8; i++) {
            const x = 2 + i * 1.6,
              h = R.int(5, 12),
              lean = R.int(-2, 2);
            for (let j = 0; j < h; j++) p.set(x + (lean * j) / h, 13 - j, j > h - 3 ? r[4] : j < 3 ? r[2] : c);
          }
        },
        false,
      ),
    flower: (c = 0xf0f0ff, g = 0x4c8c44) =>
      spr(
        14,
        16,
        (p) => {
          for (const [x, y] of [
            [4, 5],
            [9, 3],
            [11, 8],
          ]) {
            p.line(7, 15, x, y + 1, g);
            for (const [a, b] of [
              [0, -1],
              [1, 0],
              [0, 1],
              [-1, 0],
            ])
              p.set(x + a, y + b, c);
            p.set(x, y, 0xffd850);
          }
          p.set(5, 13, g);
          p.set(9, 12, g);
        },
        false,
      ),
    reed: () =>
      spr(
        16,
        30,
        (p) => {
          for (const [x, h] of [
            [4, 22],
            [8, 27],
            [12, 19],
          ]) {
            p.line(x, 29, x, 29 - h, 0x6a8a48);
            p.rect(x - 1, 29 - h, 2, 6, 0x7a4c2c);
          }
        },
        false,
      ),
    pebble: (c = 0x8c8c98) =>
      spr(12, 8, (p) => {
        p.ell(4, 5, 3, 2, c);
        p.ell(9, 6, 2, 1.5, c);
      }),
    bone: () =>
      spr(24, 18, (p) => {
        p.ell(8, 8, 6, 6, 0xeae2d0);
        p.rect(5, 7, 2, 3, 0x281820);
        p.rect(9, 7, 2, 3, 0x281820);
        p.line(12, 15, 22, 12, 0xeae2d0, 2);
        p.line(13, 11, 21, 16, 0xd8ccb8, 2);
      }),
    table: () =>
      spr(56, 34, (p) => {
        p.rect(2, 10, 52, 6, 0xb07c48);
        p.rect(2, 10, 52, 2, 0xd8a870);
        p.rect(2, 16, 52, 2, 0x6a4428);
        for (const x of [5, 46]) p.rect(x, 18, 5, 15, 0x7a5030);
        p.rect(12, 3, 5, 7, 0xe8c060);
        p.rect(24, 6, 12, 4, 0xf4f0e8);
        p.ell(30, 5, 4, 3, 0xc87840);
        p.rect(42, 4, 5, 6, 0x8a5a34);
      }),
    desk: () =>
      spr(34, 30, (p) => {
        p.rect(2, 8, 30, 4, 0xc89860);
        p.rect(2, 8, 30, 1, 0xe8c090);
        p.rect(4, 12, 26, 7, 0x9a7040);
        for (const x of [4, 27]) p.rect(x, 19, 3, 10, 0x687080);
      }),
    column: (c = 0xd8d4e0, h = 120) =>
      spr(34, h, (p) => {
        p.rows(17, 8, Array(h - 16).fill(22), c, { vy: 0, fall: 3 });
        for (const x of [9, 13, 18, 22]) p.line(x, 10, x, h - 10, ramp(c)[2]);
        p.rect(2, 0, 30, 4, mix(c, 0xffffff, 0.4));
        p.rect(4, 4, 26, 5, c);
        p.rect(4, h - 9, 26, 4, c);
        p.rect(2, h - 5, 30, 5, mix(c, 0x181028, 0.2));
      }),
    plant: () =>
      spr(26, 38, (p) => {
        for (const [x, y] of [
          [4, 6],
          [9, 1],
          [14, 0],
          [19, 3],
          [23, 9],
          [2, 14],
          [24, 16],
        ])
          p.line(13, 24, x, y, 0x4a9050, 3);
        p.rows(13, 24, [16, 16, 15, 14, 14, 13, 13, 12, 12, 11, 10], 0xb86840);
      }),
    bed: () =>
      spr(44, 52, (p) => {
        p.rect(2, 4, 40, 14, 0x8a5a34);
        p.rect(4, 14, 36, 36, 0xf4f0f8);
        p.rect(4, 26, 36, 24, 0x4878b8);
        p.rect(4, 26, 36, 3, 0xf4f0f8);
        p.rect(10, 15, 24, 9, 0xffffff);
        p.rect(4, 46, 36, 4, 0x2c4c80);
      }),
    fence: (c = 0x9a7048) =>
      spr(
        48,
        26,
        (p) => {
          for (const x of [2, 18, 34]) {
            p.rect(x, 2, 5, 23, c);
            p.rect(x, 2, 1, 23, mix(c, 0xffffff, 0.3));
            p.rect(x + 4, 2, 1, 23, ramp(c)[2]);
          }
          for (const y of [8, 17]) {
            p.rect(0, y, 48, 3, c);
            p.rect(0, y, 48, 1, mix(c, 0xffffff, 0.3));
          }
        },
        false,
      ),
    pole: () =>
      spr(60, 130, (p) => {
        p.rect(28, 4, 5, 124, 0x7c7884);
        p.rect(28, 4, 1, 124, 0xa8a4b0);
        p.rect(8, 14, 44, 3, 0x5c5864);
        p.rect(12, 24, 36, 3, 0x5c5864);
        for (const x of [10, 20, 40, 49]) p.rect(x, 10, 2, 4, 0xd8dce8);
        p.rect(33, 34, 9, 16, 0x6c7888);
      }),
    gate: (c = 0x9098a8) =>
      spr(96, 96, (p) => {
        const r = ramp(c);
        for (const x of [4, 72]) {
          p.rect(x, 14, 20, 80, c);
          p.rect(x, 14, 3, 80, r[4]);
          p.rect(x + 16, 14, 4, 80, r[2]);
          p.rect(x - 2, 8, 24, 6, r[4]);
          for (let i = 0; i < 9; i++) p.rect(x + 3 + (i % 2) * 4, 20 + i * 8, 8, 1, r[2]);
        }
        p.rect(20, 18, 56, 14, c);
        p.rect(20, 18, 56, 3, r[4]);
        p.rect(20, 29, 56, 3, r[1]);
        p.ell(48, 25, 6, 6, 0xe0b040);
      }),
    rune: (c = 0x80c0ff) => {
      const p = new Px(96, 96);
      for (const r of [46, 42, 30, 15])
        for (let i = 0; i < 400; i++) {
          const a = (i / 400) * 6.2832;
          p.set(48 + Math.cos(a) * r, 48 + Math.sin(a) * r, c);
        }
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 3; i++) {
          const a = i * 2.0944 + k * 1.0472 - 1.57,
            b = a + 2.0944;
          p.line(48 + Math.cos(a) * 42, 48 + Math.sin(a) * 42, 48 + Math.cos(b) * 42, 48 + Math.sin(b) * 42, c);
        }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 6.2832;
        p.rect(47 + Math.cos(a) * 36, 47 + Math.sin(a) * 36, 2, (i % 3) + 1, c);
      }
      return p;
    },
  };
  G.ART = B;

  // ---------- building fronts ----------
  // Returns the wall picture and a second picture of only the lit windows.
  G.facade = (wu, hu, o = {}) => {
    const w = Math.round(wu * 24),
      h = Math.round(hu * 24),
      p = new Px(w, h),
      g = new Px(w, h),
      st = o.style || 'timber',
      R = G.rng(o.seed || 1);
    const base = {
      timber: 'plaster',
      stone: 'brick',
      brick: 'brick',
      wood: 'planks',
      sand: 'plaster',
      dark: 'brick',
      ice: 'plaster',
      tokyo: 'plaster',
    }[st];
    const col =
      o.wall ??
      {
        timber: 0xf0e4cc,
        stone: 0x9c9cac,
        brick: 0xa8604c,
        wood: 0x9a7048,
        sand: 0xe0bc88,
        dark: 0x4c4060,
        ice: 0xc8e0f4,
        tokyo: 0x787c90,
      }[st];
    const t = G.TEX[base](col, 16 + ((o.seed || 0) % 5));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.d[y * w + x] = t.d[(y % 48) * 48 + (x % 48)];
    const beam = ramp(o.beam ?? (st === 'dark' ? 0x2c2038 : 0x6a4630)),
      bm = (x, y, ww, hh) => {
        p.rect(x, y, ww, hh, beam[3]);
        p.rect(x, y, ww, 1, beam[4]);
        p.rect(x, y + hh - 1, ww, 1, beam[1]);
      };
    if (st === 'timber' || st === 'wood') {
      bm(0, 0, w, 4);
      bm(0, h - 4, w, 4);
      for (let x = 0; x <= w - 4; x += Math.max(20, Math.floor((w - 4) / Math.max(1, Math.round(w / 34))))) {
        p.rect(x, 0, 4, h, beam[3]);
        p.rect(x, 0, 1, h, beam[4]);
        p.rect(x + 3, 0, 1, h, beam[1]);
      }
      p.rect(w - 4, 0, 4, h, beam[3]);
      if (h > 60) bm(0, h >> 1, w, 4);
    }
    if (st === 'stone' || st === 'dark') for (let y = 0; y < h; y += 16) for (const x of [0, w - 8]) p.rect(x, y, 8, 8, ramp(col)[4]);
    if (st !== 'tokyo') {
      p.rect(0, h - 6, w, 6, ramp(0x7c7c8c)[3]);
      p.rect(0, h - 6, w, 1, ramp(0x7c7c8c)[4]);
      for (let x = 5; x < w; x += 11) p.rect(x, h - 5, 1, 5, 0x50505f);
    }
    const lit = o.lit ?? 0xffd070,
      win = (x, y, ww = 13, hh = 15) => {
        p.rect(x - 2, y - 2, ww + 4, hh + 4, beam[2]);
        p.rect(x - 2, y - 2, ww + 4, 1, beam[4]);
        const on = R.chance(o.litChance ?? 0.75),
          c = on && o.night ? lit : 0x48688c;
        p.rect(x, y, ww, hh, c);
        if (!on || !o.night) {
          p.line(x + 2, y + hh - 4, x + ww - 4, y + 2, 0x90b8d8, 2);
          p.rect(x, y, ww, 1, 0x30486c);
        }
        p.rect(x + (ww >> 1), y, 1, hh, beam[2]);
        p.rect(x, y + (hh >> 1), ww, 1, beam[2]);
        p.rect(x - 3, y + hh + 2, ww + 6, 2, beam[4]);
        if (on) {
          g.rect(x, y, ww, hh, lit);
          g.rect(x + (ww >> 1), y, 1, hh, 0);
          g.rect(x, y + (hh >> 1), ww, 1, 0);
        }
        if (o.flowers && R.chance(0.7))
          for (let i = 0; i < ww + 4; i += 2) {
            p.rect(x - 2 + i, y + hh + 1, 2, 2, R.pick([0xf06080, 0xffd050, 0xf0f0ff, 0x60a050]));
          }
      };
    if (st === 'tokyo') {
      for (let y = 8; y < h - 40; y += 22)
        for (let x = 7; x < w - 14; x += 19) {
          const on = R.chance(o.litChance ?? 0.4),
            c = on ? R.pick([0xffe0a0, 0xe8f0ff, 0xffc878]) : 0x283048;
          p.rect(x, y, 12, 13, c);
          p.rect(x, y, 12, 1, 0x505468);
          p.rect(x + 6, y, 1, 13, 0x505468);
          if (on) g.rect(x, y, 12, 13, c);
        }
      if (o.shop) {
        p.rect(4, h - 38, w - 8, 34, 0xe8f4ff);
        g.rect(4, h - 38, w - 8, 34, 0xc8e0f8);
        for (let x = 6; x < w - 10; x += 9) {
          p.rect(x, h - 30, 7, 18, R.pick([0xe07050, 0x60a878, 0xe8c050, 0x5088c8]));
        }
        p.rect(2, h - 50, w - 4, 11, 0x2868c0);
        p.rect(2, h - 47, w - 4, 5, 0xffffff);
        g.rect(2, h - 47, w - 4, 5, 0xffffff);
        g.rect(2, h - 50, w - 4, 3, 0x3080f0);
      }
    } else {
      const dx = o.door === false ? -99 : Math.round(w * (o.doorAt ?? 0.5)) - 9,
        dh = 34;
      if (o.door !== false) {
        p.rect(dx - 3, h - dh - 3, 24, dh + 3, beam[2]);
        p.rect(dx - 3, h - dh - 3, 24, 1, beam[4]);
        const d = ramp(o.doorColor ?? 0x8a4a30);
        p.rect(dx, h - dh, 18, dh, d[3]);
        for (const x of [0, 6, 12, 17]) p.rect(dx + x, h - dh, 1, dh, d[2]);
        p.rect(dx, h - dh, 18, 1, d[4]);
        p.rect(dx + 14, h - 17, 2, 3, 0xf0d060);
      }
      const rows = h > 80 ? [12, h - 40] : [h > 50 ? h - 42 : 12];
      for (const y of rows) for (let x = 11; x < w - 20; x += 27) if (y < h - 60 || x + 18 < dx - 2 || x > dx + 23) win(x, y);
      if (o.sign) {
        const c = o.sign;
        p.rect(dx - 10, h - dh - 17, 38, 12, 0x6a4428);
        p.rect(dx - 10, h - dh - 17, 38, 1, 0xa87848);
        p.rect(dx - 8, h - dh - 15, 34, 8, 0xf0e0b8);
        p.ell(dx + 9, h - dh - 11, 3, 3, c);
        p.rect(dx - 4, h - dh - 12, 7, 2, 0x6a4428);
        p.rect(dx + 15, h - dh - 12, 7, 2, 0x6a4428);
      }
    }
    return { wall: p, glow: g };
  };
})();
