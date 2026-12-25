// Everything painted on the canvas: the board once, then balls, pins and the centre screen each frame.
globalThis.Paint = {
  CUP: ['#ff3b8d', '#ff8a00', '#ffd400', '#1fc46b', '#2f7bff'],

  create(canvas, board) {
    const B = Board, { W, H, SCREEN: S } = B, g = canvas.getContext('2d'), TAU = Math.PI * 2;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let scale = 1, back = null;
    const circle = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); };
    const ell = (c, x, y, rx, ry, fill, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); };
    const poly = (c, pts, fill) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); };
    const grad = (c, x0, y0, x1, y1, ...stops) => { const q = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => q.addColorStop(i / (stops.length - 1), s)); return q; };
    const fieldPath = (c, R) => { c.beginPath(); c.moveTo(B.CX - R, H); c.lineTo(B.CX - R, B.CY); c.arc(B.CX, B.CY, R, Math.PI, TAU); c.lineTo(B.CX + R, H); c.closePath(); };

    function flower(c, x, y, r, petal, heart, turn = 0) {
      for (let i = 0; i < 5; i++) {
        const a = turn + i * TAU / 5;
        ell(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.4, petal, a);
        ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72 - r * 0.06, r * 0.26, r * 0.13, 'rgba(255,255,255,.55)', a);
      }
      circle(c, x, y, r * 0.27, heart);
      ell(c, x - r * 0.07, y - r * 0.09, r * 0.1, r * 0.06, '#fff');
    }

    function paintBack() {
      back = document.createElement('canvas');
      back.width = canvas.width; back.height = canvas.height;
      const c = back.getContext('2d'); c.scale(scale, scale);
      fieldPath(c, 280); c.fillStyle = grad(c, 0, 0, W, 0, '#fff', '#c9d3e6', '#fff', '#aebbd6', '#fff'); c.fill();
      fieldPath(c, B.R + 3); c.fillStyle = '#7d1557'; c.fill();
      c.save(); fieldPath(c, B.R); c.clip();
      c.fillStyle = grad(c, 0, 0, 0, H, '#19c8ee', '#5fe3ea', '#fff3a8'); c.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i += 2) { // sunburst from behind the screen
        const a = i * TAU / 24, b = a + TAU / 24;
        poly(c, [[280, 300], [280 + Math.cos(a) * 700, 300 + Math.sin(a) * 700], [280 + Math.cos(b) * 700, 300 + Math.sin(b) * 700]], 'rgba(255,255,255,.26)');
      }
      circle(c, 280, 300, 168, '#ff4f9a'); circle(c, 280, 300, 154, '#ffe11f');
      // sea of candy waves
      [['#ff9fcb', 560], ['#ff6fb1', 600], ['#ff3b8d', 645]].forEach(([col, y], k) => {
        for (let x = -30 + k * 24; x < W + 60; x += 72) { circle(c, x, y + 40, 48, col); circle(c, x, y + 40, 32, 'rgba(255,255,255,.35)'); circle(c, x, y + 40, 18, col); }
        c.fillStyle = col; c.fillRect(0, y + 60, W, H);
      });
      flower(c, 74, 262, 50, '#ff5fa8', '#ffe11f', 0.2); flower(c, 488, 262, 50, '#fff', '#ff8a00', 0.7);
      flower(c, 128, 556, 40, '#fff', '#ffcf00', 0.4); flower(c, 436, 556, 40, '#ffe11f', '#ff3b8d', 0.1);
      flower(c, 170, 112, 34, '#fff', '#ff3b8d', 0.9); flower(c, 392, 112, 34, '#ff8a00', '#fff', 0.3);
      // gloss
      ell(c, 170, 96, 180, 40, 'rgba(255,255,255,.22)', -0.5);
      c.restore();
      // screen housing: a shrine roof over a chrome frame
      const r = board.roof;
      poly(c, [[r[0][0] - 12, r[0][1] + 16], [r[0][0] - 6, r[0][1] - 3], [280, r[0][3] - 4], [r[1][2] + 6, r[1][3] - 3], [r[1][2] + 12, r[1][3] + 16]], grad(c, 0, r[0][3], 0, r[0][1] + 16, '#ff5a4a', '#d8123f'));
      c.strokeStyle = '#ffe11f'; c.lineWidth = 4; c.beginPath(); c.moveTo(r[0][0] - 6, r[0][1] - 1); c.lineTo(280, r[0][3] - 2); c.lineTo(r[1][2] + 6, r[1][3] - 1); c.stroke();
      circle(c, 280, r[0][3] + 24, 13, '#ffe11f'); circle(c, 280, r[0][3] + 24, 8, '#d8123f');
      c.beginPath(); c.roundRect(S.x - S.w, S.y - S.h, S.w * 2, S.h * 2, S.r);
      c.fillStyle = grad(c, 0, S.y - S.h, 0, S.y + S.h, '#fff', '#ffd400', '#ff8a00', '#ffe97a'); c.fill();
    }

    function resize() {
      const w = canvas.clientWidth || W, d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * d); canvas.height = Math.round(w * d * H / W);
      scale = canvas.width / W; paintBack();
    }

    // ---- the centre screen ----
    const SKY = { places: ['#7fd8ff', '#d8fff2'], beats: ['#ff9d5c', '#ffe08a'], events: ['#4b2fb0', '#ff7ab8'], making: ['#ffd98a', '#fff6d6'], world: ['#58c6a5', '#e6ffd0'], endings: ['#ff8fb8', '#fff0c0'], villainess: ['#ffb3d6', '#fff'] };
    function hills(c, col, y, amp) { c.beginPath(); c.moveTo(-130, 80); for (let x = -130; x <= 130; x += 10) c.lineTo(x, y + Math.sin(x / 34 + amp) * amp); c.lineTo(130, 80); c.fillStyle = col; c.fill(); }

    function scenery(cat, t) {
      const [a, b] = SKY[cat] || ['#26327e', '#6f8df5'];
      g.fillStyle = grad(g, 0, -70, 0, 70, a, b); g.fillRect(-120, -80, 240, 160);
      if (!SKY[cat]) { // the void between lives
        for (let i = 0; i < 26; i++) { const x = ((i * 53 + t * 6 * (1 + i % 3)) % 240) - 120; circle(g, x, (i * 37) % 130 - 66, 1 + i % 3 * 0.6, 'rgba(255,255,255,.85)'); }
        ell(g, 0, 60, 90, 16, 'rgba(255,255,255,.28)'); return;
      }
      if (cat === 'events') for (let i = 0; i < 3; i++) for (let k = 0; k < 10; k++) { const r = 8 + (t * 18 + i * 9) % 26, q = k * TAU / 10; circle(g, -70 + i * 70 + Math.cos(q) * r, -34 + (i % 2) * 16 + Math.sin(q) * r, 2, ['#ffe11f', '#fff', '#5ff0ff'][i]); }
      hills(g, cat === 'making' ? '#8fd14f' : '#58c26b', 26, 7);
      if (cat === 'making') for (let i = -5; i < 6; i++) { g.fillStyle = '#c98a3c'; g.fillRect(i * 24, 44, 12, 30); }
      else { // a castle
        g.fillStyle = '#fff'; g.fillRect(34, -14, 56, 46); g.fillRect(28, -30, 14, 62); g.fillRect(82, -30, 14, 62);
        g.fillStyle = '#d5dcf5'; g.fillRect(66, -14, 24, 46); g.fillRect(90, -30, 6, 62);
        poly(g, [[24, -30], [35, -52], [46, -30]], '#ff3b8d'); poly(g, [[78, -30], [89, -52], [100, -30]], '#ff3b8d'); poly(g, [[44, -14], [62, -38], [80, -14]], '#2f7bff');
        g.beginPath(); g.arc(62, 24, 9, Math.PI, 0); g.lineTo(71, 34); g.lineTo(53, 34); g.fillStyle = '#7d1557'; g.fill();
      }
      hills(g, '#2fa65a', 48, 5);
    }

    const BODY = { 'bodies-reborn-as-a-monster': '#58d66b', 'bodies-reborn-as-an-object': '#b9c6dd', 'bodies-reborn-as-somebody-awful': '#c56bff', 'bodies-reborn-as-somebody-minor': '#ffb45c', 'bodies-changed-body-same-person': '#ff8fc0' };
    function soul(life, t, mood) {
      const [, who, edge] = life;
      const hop = calm.matches ? 0 : Math.abs(Math.sin(t * (mood === 'reach' ? 9 : 3))) * -5;
      ell(g, 0, 56, 26, 6, 'rgba(60,10,70,.28)');
      g.save(); g.translate(0, 24 + hop); g.scale(1.22, 1.22);
      if (edge) { // an aura, a status window or a sword
        if (edge.cat === 'powers' || edge.cat === 'villainess') for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; poly(g, [[Math.cos(a - .2) * 24, Math.sin(a - .2) * 24], [Math.cos(a) * 41, Math.sin(a) * 41], [Math.cos(a + .2) * 24, Math.sin(a + .2) * 24]], i % 2 ? '#ffe11f' : '#ff8a00'); }
        if (edge.cat === 'items') { g.save(); g.translate(28, -4); g.rotate(0.35); g.fillStyle = '#eef6ff'; g.fillRect(-4, -36, 8, 36); poly(g, [[-4, -36], [0, -44], [4, -36]], '#eef6ff'); g.fillStyle = '#9fb4d8'; g.fillRect(0, -36, 4, 36); g.fillStyle = '#ffb800'; g.fillRect(-10, 0, 20, 5); g.fillStyle = '#7d1557'; g.fillRect(-3, 5, 6, 11); g.restore(); }
        if (edge.cat === 'system') { g.fillStyle = 'rgba(25,110,255,.9)'; g.fillRect(26, -32, 40, 34); g.strokeStyle = '#bff4ff'; g.lineWidth = 1.5; g.strokeRect(28, -30, 36, 30); g.fillStyle = '#fff'; [18, 28, 12, 24].forEach((w, i) => g.fillRect(31, -26 + i * 6, w, 3)); }
      }
      const col = who ? BODY[who.sub] || '#fff' : '#fff';
      const blob = () => { g.beginPath(); g.moveTo(-23, 22); g.bezierCurveTo(-30, -14, -18, -30, 0, -30); g.bezierCurveTo(18, -30, 30, -14, 23, 22); if (who) g.quadraticCurveTo(0, 30, -23, 22); else { g.quadraticCurveTo(15, 30, 8, 21); g.quadraticCurveTo(0, 32, -8, 21); g.quadraticCurveTo(-15, 30, -23, 22); } };
      blob(); g.fillStyle = col; g.fill();
      g.save(); blob(); g.clip(); ell(g, 20, 6, 14, 34, 'rgba(70,20,110,.2)'); ell(g, -10, -20, 9, 5, 'rgba(255,255,255,.8)', -0.5); g.restore();
      blob(); g.strokeStyle = '#4a0a4e'; g.lineWidth = 2.6; g.stroke();
      if (!who) { g.strokeStyle = '#ffd400'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -39, 14, 4.5, 0, 0, TAU); g.stroke(); }
      else if (who.cat === 'heroes' || who.cat === 'looks') { // hero hair
        poly(g, [[-25, -6], [-28, -26], [-14, -32], [-8, -43], [2, -34], [14, -41], [16, -30], [28, -22], [25, -6], [17, -17], [9, -10], [2, -19], [-7, -10], [-14, -18]], who.cat === 'looks' ? '#ff5fa8' : '#2b2350');
      } else if (who.cat === 'villainess' || who.sub.endsWith('awful')) { // drills and a tiara
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ell(g, s * (27 - i), -10 + i * 11, 8 - i * 1.6, 7, i % 2 ? '#ffc400' : '#ffe11f', s * 0.4);
        poly(g, [[-15, -26], [-17, -42], [-7, -34], [0, -46], [7, -34], [17, -42], [15, -26]], '#ffd400'); circle(g, 0, -33, 3.4, '#ff3b8d');
      } else if (who.sub.endsWith('monster')) for (const s of [-1, 1]) poly(g, [[s * 9, -27], [s * 20, -43], [s * 21, -20]], '#fff3c4');
      else { ell(g, 0, -26, 31, 7, '#e0a63c'); ell(g, 0, -31, 16, 10, '#f7cb62'); } // straw hat
      const blink = (t % 4) < 0.12;
      for (const s of [-1, 1]) { ell(g, s * 9, -3, 3.6, blink ? 0.7 : 5, '#4a0a4e'); if (!blink) circle(g, s * 9 - 1.2, -5, 1.4, '#fff'); ell(g, s * 16, 5, 4.4, 2.6, 'rgba(255,60,130,.55)'); }
      g.beginPath(); if (mood === 'reach') { g.ellipse(0, 7, 5, 6, 0, 0, TAU); g.fillStyle = '#c4124f'; g.fill(); } else { g.arc(0, 3, 5, 0.2, Math.PI - 0.2); g.lineWidth = 2.2; g.stroke(); }
      g.restore();
    }
    function friend(tr, t) {
      const y = 40 + (calm.matches ? 0 : Math.sin(t * 4 + 1) * 2);
      g.save(); g.translate(-72, y); g.strokeStyle = '#4a0a4e'; g.lineWidth = 2.2;
      const bad = tr.cat === 'villains', beast = tr.cat === 'creatures';
      ell(g, 0, 20, 20, 4, 'rgba(60,10,70,.28)');
      if (tr.cat === 'companions') for (const s of [-1, 1]) { poly(g, [[s * 5, -13], [s * 15, -25], [s * 17, -6]], '#ffb45c'); g.stroke(); }
      if (bad) for (const s of [-1, 1]) poly(g, [[s * 6, -14], [s * 21, -27], [s * 15, -6]], '#ffe11f');
      g.beginPath(); g.ellipse(0, 2, 19, 17, 0, 0, TAU); g.fillStyle = bad ? '#7a2bd0' : beast ? '#19c8ee' : tr.cat === 'companions' ? '#ffb45c' : '#ffd9b8'; g.fill(); g.stroke();
      ell(g, -7, -7, 6, 3, 'rgba(255,255,255,.7)', -0.5);
      for (const s of [-1, 1]) ell(g, s * 6, 1, 2.4, 3.6, '#4a0a4e');
      if (bad) { g.beginPath(); g.moveTo(-11, -6); g.lineTo(-3, -2); g.moveTo(11, -6); g.lineTo(3, -2); g.stroke(); }
      g.beginPath(); g.arc(0, 6, 3.4, 0.1, Math.PI - 0.1); g.stroke();
      g.restore();
    }
    function truck(x) {
      g.save(); g.translate(x, 30); g.strokeStyle = '#4a0a4e'; g.lineWidth = 2.4;
      g.fillStyle = '#fff'; g.fillRect(-62, -46, 74, 62); g.strokeRect(-62, -46, 74, 62); g.fillStyle = '#ff3b8d'; g.fillRect(-61, -16, 72, 10);
      g.beginPath(); g.roundRect(12, -30, 36, 46, 8); g.fillStyle = '#2f7bff'; g.fill(); g.stroke();
      g.beginPath(); g.roundRect(22, -24, 22, 18, 4); g.fillStyle = '#d6f6ff'; g.fill(); g.stroke();
      ell(g, 47, 4, 5, 6, '#ffe11f');
      for (const w of [-42, 28]) { circle(g, w, 18, 12, '#33203f'); circle(g, w, 18, 5, '#c9d3e6'); }
      g.restore();
    }
    function words(s, y, size, fill, edge = '#fff') {
      g.font = `${size}px "Dela Gothic One", "Hiragino Kaku Gothic StdN", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = size * 0.28; g.strokeStyle = edge; g.strokeText(s, 0, y); g.fillStyle = fill; g.fillText(s, 0, y);
    }
    function screen(v) {
      g.save(); g.translate(S.x, S.y);
      g.beginPath(); g.roundRect(-S.w + 9, -S.h + 9, S.w * 2 - 18, S.h * 2 - 18, S.r - 7); g.clip();
      scenery(v.life[4]?.cat, v.t);
      if (v.reach) for (let i = 0; i < 16; i += 2) { const a = i * TAU / 16 + (calm.matches ? 0 : v.t * 0.7), b = a + TAU / 16; poly(g, [[0, 10], [Math.cos(a) * 190, 10 + Math.sin(a) * 190], [Math.cos(b) * 190, 10 + Math.sin(b) * 190]], i % 4 ? '#ffe11f' : '#ff3b8d'); }
      soul(v.life, v.t, v.reach ? 'reach' : '');
      if (v.life[3]) friend(v.life[3], v.t);
      if (v.truck > 0) { truck(-190 + (1 - v.truck) * 380); }
      if (v.reach) words('リーチ!', -34, 30, '#e3003f');
      else if (v.flash > 0) words(v.flashText, -38, 19, '#e3003f');
      ell(g, -50, -58, 70, 14, 'rgba(255,255,255,.3)', -0.1);
      g.restore();
    }

    function ball(b) {
      ell(g, b.x + 3, b.y + 5, 8, 7, 'rgba(80,10,80,.25)');
      circle(g, b.x, b.y, 8.4, '#8fa2c8'); circle(g, b.x - 0.8, b.y - 1, 7, '#e8effb'); circle(g, b.x - 2.6, b.y - 3, 2.8, '#fff');
      ell(g, b.x - 2, b.y + 0.8, 1, 1.7, '#4a0a4e'); ell(g, b.x + 2.4, b.y + 0.8, 1, 1.7, '#4a0a4e');
    }

    function frame(v) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.setTransform(scale, 0, 0, scale, 0, 0);
      // where the next soul leaves the rail
      const a = board.angleFor(v.power), ax = B.CX + Math.cos(a) * B.RAIL, ay = B.CY + Math.sin(a) * B.RAIL;
      g.save(); g.translate(ax, ay); g.rotate(a); poly(g, [[-26, 0], [-4, -12], [-4, 12]], '#e3003f'); circle(g, 2, 0, 8, '#e3003f'); circle(g, 0, -2, 3, '#ffb3c8'); g.restore();
      for (const p of board.pins) {
        circle(g, p.x + 2, p.y + 3, 4, 'rgba(80,10,80,.22)');
        if (p.hit > 0) { circle(g, p.x, p.y, 4 + p.hit * 8, `rgba(255,255,255,${p.hit * 0.7})`); p.hit -= v.dt * 5; }
        circle(g, p.x, p.y, 4.2, '#c77a00'); circle(g, p.x - 0.6, p.y - 0.8, 3.2, '#ffd84a'); circle(g, p.x - 1.3, p.y - 1.6, 1.1, '#fff');
      }
      for (const w of board.wheels) {
        g.save(); g.translate(w.x, w.y); g.rotate(w.a);
        for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(6, -12, 20, -14, 29, 0); g.closePath(); g.fillStyle = i % 2 ? '#fff' : '#ff3b8d'; g.fill(); g.strokeStyle = '#7d1557'; g.lineWidth = 1.6; g.stroke(); }
        circle(g, 0, 0, 6, '#ffd400'); circle(g, -1.5, -1.5, 2, '#fff'); g.restore();
      }
      const b = board.bonus;
      poly(g, [[b.x - b.half - 2, b.y - 2], [b.x + b.half + 2, b.y - 2], [b.x + 15, b.y + 24], [b.x - 15, b.y + 24]], '#7d1557'); // meta pocket
      g.save(); g.translate(b.x, b.y + 36); g.font = '700 13px "M PLUS Rounded 1c", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#7d1557'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText('Bonus', 0, 2); g.fillText('Bonus', 0, 2); g.restore();
      for (let i = 0; i < 5; i++) { circle(g, 232 + i * 24, 397, 8, '#7d1557'); circle(g, 232 + i * 24, 397, 5.5, v.life[i] ? '#ff2e88' : '#fff3a8'); } // pulls so far
      g.lineCap = 'round'; g.strokeStyle = '#ffd400'; g.lineWidth = 5; g.beginPath(); g.moveTo(b.x - b.half, b.y); g.lineTo(b.x - 14, b.y + 22); g.lineTo(b.x + 14, b.y + 22); g.lineTo(b.x + b.half, b.y); g.stroke();
      board.cups.forEach((c) => {
        const y = B.CUP_Y;
        poly(g, [[c.x - 27, y + 10], [c.x + 27, y + 10], [c.x + 27, H], [c.x - 27, H]], '#5c0d49');
      });
      for (const x of board.balls) ball(x);
      board.cups.forEach((c, i) => {
        const col = Paint.CUP[i], y = B.CUP_Y;
        g.beginPath(); g.roundRect(c.x - 32, y + 30, 64, H, 10); g.fillStyle = col; g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.roundRect(c.x - 26, y + 35, 9, 34, 5); g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c.x + s * 27, y + 46); g.lineTo(c.x + s * c.half, y); g.lineWidth = 11; g.strokeStyle = '#7d1557'; g.stroke(); g.lineWidth = 7.5; g.strokeStyle = c.open ? '#fff' : col; g.stroke(); circle(g, c.x + s * c.half, y, 5, '#ffe11f'); }
        if (c.pop > 0) { g.globalAlpha = c.pop; g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(c.x, y + 14, 30 + (1 - c.pop) * 40, 0, TAU); g.stroke(); g.globalAlpha = 1; c.pop -= v.dt * 1.6; }
      });
      screen(v);
    }
    return { resize, frame };
  },
};
