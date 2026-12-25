// Board shape and ball physics, in board units (560 x 720). No drawing here.
globalThis.Board = {
  W: 560, H: 720, CX: 280, CY: 280, R: 256, RAIL: 268, BALL: 8, CUP_Y: 640,
  SCREEN: { x: 280, y: 306, w: 118, h: 74, r: 26 }, // half width, half height, corner

  create({ onCup, onBonus, onLost, onPin = () => {}, rng = Math.random }) {
    const B = this, balls = [];
    const S = B.SCREEN;
    const cell = (B.R * 2) / 5;
    const cups = [0, 1, 2, 3, 4].map((i) => ({ x: 24 + cell * (i + 0.5), half: 31, open: false }));
    const bonus = { x: 280, y: 424, half: 19 };
    const wheels = [{ x: 92, y: 414, a: 0, v: 1.5 }, { x: 468, y: 414, a: 0.4, v: -1.5 }];
    const roof = [[S.x - S.w - 12, S.y - S.h + 6, S.x, S.y - S.h - 38], [S.x, S.y - S.h - 38, S.x + S.w + 12, S.y - S.h + 6]];

    const pins = [];
    for (let row = 0; row < 11; row++) {
      const y = 112 + row * 48;
      for (let c = -6; c <= 6; c++) {
        const x = 280 + c * 51.2 + (row % 2 ? 25.6 : 0);
        const edge = y < B.CY ? Math.hypot(x - B.CX, y - B.CY) : Math.abs(x - B.CX);
        if (edge > B.R - 13) continue;
        if (Math.abs(x - S.x) < S.w + 28 && y > S.y - S.h - 56 && y < S.y + S.h + 26) continue;
        if (Math.abs(x - bonus.x) < 36 && Math.abs(y - bonus.y) < 34) continue;
        if (wheels.some((w) => Math.hypot(x - w.x, y - w.y) < 50)) continue;
        pins.push({ x, y, r: 4, hit: 0 });
      }
    }

    const angleFor = (power) => Math.PI * (1.12 + 0.58 * power);
    function launch(power) {
      const p = Math.min(1, Math.max(0, power + (rng() - 0.5) * 0.07));
      balls.push({ rail: Math.PI * 0.72, stop: angleFor(p), x: 0, y: 0, vx: 0, vy: 0, age: 0, still: 0 });
    }

    // Push a ball out of a contact at depth d along normal n and bounce it. Returns the hit speed.
    function bounce(b, nx, ny, d, e, sx = 0, sy = 0) {
      b.x += nx * d; b.y += ny * d;
      const vn = (b.vx - sx) * nx + (b.vy - sy) * ny;
      if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; return -vn; }
      return 0;
    }
    function hitLine(b, x1, y1, x2, y2, r, e, surface) {
      const dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy)));
      const px = x1 + dx * t, py = y1 + dy * t;
      const ex = b.x - px, ey = b.y - py, len = Math.hypot(ex, ey) || 1e-6;
      if (len >= B.BALL + r) return 0;
      const [sx, sy] = surface ? surface(px, py) : [0, 0];
      return bounce(b, ex / len, ey / len, B.BALL + r - len, e, sx, sy);
    }

    function stepBall(b, dt) {
      if (b.rail !== undefined) {
        b.rail += dt * 5.2;
        b.x = B.CX + Math.cos(b.rail) * B.RAIL; b.y = B.CY + Math.sin(b.rail) * B.RAIL;
        if (b.rail < Math.PI) { b.x = B.CX - B.RAIL; b.y = B.CY + (Math.PI - b.rail) * 480; }
        if (b.rail >= b.stop) {
          const a = b.stop, r = B.R - B.BALL - 1, v = 50 + rng() * 40;
          b.x = B.CX + Math.cos(a) * r; b.y = B.CY + Math.sin(a) * r;
          b.vx = -Math.sin(a) * v; b.vy = Math.cos(a) * v; b.rail = undefined;
        }
        return;
      }
      b.age += dt;
      b.vy += 760 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      // walls and dome
      if (b.y < B.CY) {
        const ex = b.x - B.CX, ey = b.y - B.CY, len = Math.hypot(ex, ey);
        if (len > B.R - B.BALL) bounce(b, -ex / len, -ey / len, len - B.R + B.BALL, 0.35);
      } else if (b.x < B.CX - B.R + B.BALL) bounce(b, 1, 0, B.CX - B.R + B.BALL - b.x, 0.4);
      else if (b.x > B.CX + B.R - B.BALL) bounce(b, -1, 0, b.x - B.CX - B.R + B.BALL, 0.4);
      for (const p of pins) {
        const ex = b.x - p.x, ey = b.y - p.y, min = B.BALL + p.r;
        if (Math.abs(ey) > min || Math.abs(ex) > min) continue;
        const len = Math.hypot(ex, ey) || 1e-6;
        if (len < min) {
          const v = bounce(b, ex / len, ey / len, min - len, 0.52);
          b.vx += (rng() - 0.5) * 24;
          if (v > 40) { p.hit = 1; onPin(v); }
        }
      }
      for (const l of roof) hitLine(b, ...l, 4, 0.4);
      { // screen: a rounded box
        const qx = Math.abs(b.x - S.x) - S.w + S.r, qy = Math.abs(b.y - S.y) - S.h + S.r;
        const mx = Math.max(qx, 0), my = Math.max(qy, 0), len = Math.hypot(mx, my);
        const d = len - S.r - B.BALL;
        if (d < 0 && len > 0) bounce(b, mx / len * Math.sign(b.x - S.x), my / len * Math.sign(b.y - S.y), -d, 0.4);
      }
      for (const w of wheels) {
        if (Math.hypot(b.x - w.x, b.y - w.y) > 42) continue;
        for (let k = 0; k < 2; k++) {
          const a = w.a + k * Math.PI / 2, c = Math.cos(a) * 26, s = Math.sin(a) * 26;
          const before = [b.vx, b.vy];
          if (hitLine(b, w.x - c, w.y - s, w.x + c, w.y + s, 3, 0.4, (px, py) => [-(py - w.y) * w.v, (px - w.x) * w.v]))
            w.v = Math.max(-9, Math.min(9, w.v - ((b.x - w.x) * (b.vy - before[1]) - (b.y - w.y) * (b.vx - before[0])) * 0.0006));
        }
      }
      for (const c of cups) {
        for (const s of [-1, 1]) hitLine(b, c.x + s * c.half, B.CUP_Y, c.x + s * 27, B.CUP_Y + 44, 3, 0.25);
      }
      for (const s of [-1, 1]) hitLine(b, bonus.x + s * bonus.half, bonus.y, bonus.x + s * 14, bonus.y + 22, 2, 0.25);
      if (Math.hypot(b.vx, b.vy) < 14) b.still += dt; else b.still = 0;
      if (b.still > 0.5) { b.vx += (rng() - 0.5) * 220; b.vy -= 90; b.still = 0; }
    }

    function step(dt) {
      for (const w of wheels) { w.a += w.v * dt; w.v += (Math.sign(w.v || 1) * 1.2 - w.v) * dt * 0.6; }
      for (const c of cups) c.half += ((c.open ? 44 : 31) - c.half) * Math.min(1, dt * 8);
      for (const b of balls) stepBall(b, dt);
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        if (a.rail !== undefined || b.rail !== undefined) continue;
        const ex = b.x - a.x, ey = b.y - a.y, len = Math.hypot(ex, ey) || 1e-6;
        if (len >= B.BALL * 2) continue;
        const nx = ex / len, ny = ey / len, push = (B.BALL * 2 - len) / 2;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) { const k = vn * 0.8; a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny; }
      }
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.rail !== undefined) continue;
        let done = null;
        const cup = cups.findIndex((c) => Math.abs(b.x - c.x) < 28 && b.y > B.CUP_Y + 16 && b.y < B.CUP_Y + 50);
        if (cup >= 0) done = () => onCup(cup, b);
        else if (Math.abs(b.x - bonus.x) < 15 && b.y > bonus.y + 8 && b.y < bonus.y + 26) done = () => onBonus(b);
        else if (b.y > B.H + 12 || b.age > 25) done = () => onLost(b);
        if (done) { balls.splice(i, 1); done(); }
      }
    }
    function nudge(dir) { for (const b of balls) if (b.rail === undefined) { b.vx += dir * 170; b.vy -= 50; } }
    return { balls, cups, bonus, wheels, pins, roof, launch, step, nudge, angleFor };
  },
};
