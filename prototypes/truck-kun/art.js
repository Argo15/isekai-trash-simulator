// Everything that gets drawn once and reused: skies, roadside things, cars, the truck and the covers.
{
  const TAU = Math.PI * 2, JP = '"Dela Gothic One","Hiragino Sans","Noto Sans JP",sans-serif';
  const LANES = ['#2ff3e0', '#ff4fa3', '#ffd23f']; // left, middle, right
  // One look per slot. sky runs from top to horizon.
  const PALETTES = [
    { name: 'Sunset expressway', sky: ['#1b0b3f', '#7a1f78', '#ff5a5f', '#ffb35c'], sun: ['#fff07a', '#ff3d81'], ground: ['#210b3d', '#260e45'], road: ['#1a1230', '#1e1536'], grid: '#ff4fa3', edge: '#2ff3e0', city: '#3b1257', lit: '#ffcf6b', props: ['palm', 'palm', 'pole'] },
    { name: 'Downtown', sky: ['#080a2a', '#1b1c6b', '#5a2bb5', '#e24bd0'], sun: ['#ffd6fb', '#b04bff'], ground: ['#0c0d2e', '#101238'], road: ['#12132b', '#161833'], grid: '#7a5cff', edge: '#ff4fa3', city: '#10123f', lit: '#5ff2ff', props: ['tower', 'vending', 'tower', 'lamp'] },
    { name: 'Bay bridge', sky: ['#021d33', '#04506b', '#0fa3a0', '#ffd08a'], sun: ['#ffffff', '#ff9d5c'], ground: ['#032f45', '#04384f'], road: ['#10222f', '#142937'], grid: '#25d8d0', edge: '#ffd23f', city: '#04364a', lit: '#ffe9b0', props: ['lamp', 'cable', 'lamp'] },
    { name: 'Storm pass', sky: ['#0a0f12', '#1b2f38', '#2f5a52', '#b7f04a'], sun: ['#f6ffd0', '#9be02a'], ground: ['#0d1a1c', '#102022'], road: ['#141a1d', '#181f22'], grid: '#8be04a', edge: '#ff7a3d', city: '#0f2326', lit: '#c8ff6b', props: ['pole', 'pine', 'pine', 'vending'], rain: true },
    { name: 'Thousand gates', sky: ['#22040f', '#6d0c22', '#d8302f', '#ff9a4d'], sun: ['#fff3d6', '#ff5533'], ground: ['#2a0713', '#310a18'], road: ['#210f18', '#27131d'], grid: '#ff4538', edge: '#ffd23f', city: '#3f0a18', lit: '#ffb35c', props: ['torii', 'lantern', 'pine'] },
    { name: 'Edge of the map', sky: ['#03030f', '#0f1450', '#3355d8', '#a8f0ff'], sun: ['#ffffff', '#7fd4ff'], ground: ['#0a0d33', '#0d123d'], road: ['#0f1433', '#131940'], grid: '#8fb4ff', edge: '#ffffff', city: '#0c1445', lit: '#d9f6ff', props: ['crystal', 'island', 'crystal'], moons: true },
  ];

  function canvas(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; draw(g, w, h); return c;
  }
  const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function neon(g, color, width, path, core = '#fff') {
    g.save(); g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = width * 4; g.lineWidth = width;
    g.beginPath(); path(g); g.stroke(); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = core; g.lineWidth = width * 0.35; g.stroke(); g.restore();
  }
  const rr = (g, x, y, w, h, r) => g.roundRect(x, y, w, h, r);

  function sun(g, x, y, r, [top, bottom], fade = false) {
    g.save(); g.shadowColor = bottom; g.shadowBlur = r * 0.5;
    const f = g.createLinearGradient(0, y - r, 0, y + r); f.addColorStop(0, top); f.addColorStop(1, bottom);
    // Bands get thicker towards the bottom.
    g.beginPath(); let a = y - r;
    for (let i = 0; i < 9; i++) { const cut = y - r * 0.1 + i * r * 0.13; g.rect(x - r * 1.6, a, r * 3.2, Math.max(0, cut - a)); a = cut + 2 + i * r * 0.011; }
    g.clip(); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  }
  const sky = (p) => canvas(1280, 560, (g, w, h) => {
    const f = g.createLinearGradient(0, 0, 0, h); p.sky.forEach((c, i) => f.addColorStop([0, 0.45, 0.8, 1][i], c));
    g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    for (let i = 0; i < 190; i++) { const y = rand(i + 9) ** 1.8 * h * 0.7; g.globalAlpha = (1 - y / h) * rand(i + 3) * 0.9; const s = rand(i) > 0.93 ? 3 : 1.5; g.fillRect(rand(i + 77) * w, y, s, s); }
    g.globalAlpha = 1;
    sun(g, w / 2, h * 0.74, 150, p.sun);
    if (p.moons) for (const [x, y, r, c] of [[300, 150, 62, '#ffd6fb'], [440, 95, 26, '#ff9ad5']]) {
      g.save(); g.shadowColor = c; g.shadowBlur = 40; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      g.shadowBlur = 0; g.globalAlpha = 0.18; g.fillStyle = '#5a2bb5'; for (const [a, b, q] of [[-0.3, -0.2, 0.25], [0.35, 0.3, 0.18], [0.1, -0.5, 0.12]]) { g.beginPath(); g.arc(x + a * r, y + b * r, q * r, 0, TAU); g.fill(); } g.restore();
    }
    if (p.rain) for (let i = 0; i < 7; i++) { // cloud shelf
      g.fillStyle = `rgba(8,14,17,${0.35 + i * 0.05})`; g.beginPath();
      for (let k = 0; k < 12; k++) g.ellipse(k * 120 + rand(i * 20 + k) * 80 - 20, 40 + i * 14 + rand(k + i) * 50, 110, 34, 0, 0, TAU); g.fill();
    }
  });
  // Skyline that tiles sideways.
  const skyline = (p, n) => canvas(1600, 260, (g, w, h) => {
    const ridge = (a) => h - 60 - (1 - Math.abs(Math.sin(a * 4))) * 78 - (1 - Math.abs(Math.sin(a * 11 + 1))) * (n > 3 ? 44 : 26);
    g.fillStyle = p.city;
    if (n === 0 || n >= 3) { // hills
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) { const a = x / w * TAU; g.lineTo(x, ridge(a)); }
      g.lineTo(w, h); g.fill();
      neon(g, p.grid, 2, () => { for (let x = 0; x <= w; x += 8) { const a = x / w * TAU; g[x ? 'lineTo' : 'moveTo'](x, ridge(a)); } }, p.lit);
    }
    if (n < 3) for (let x = 0, i = 0; x < w - 30; i++) {
      const bw = 34 + rand(i + n * 50) * 54, bh = (n === 1 ? 70 : 34) + rand(i * 3 + n) ** 2 * (n === 1 ? 170 : 90);
      g.fillStyle = p.city; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = p.lit;
      for (let yy = h - bh + 8; yy < h - 8; yy += 11) for (let xx = x + 6; xx < x + bw - 6; xx += 9) if (rand(xx * 3 + yy * 7) > 0.62) { g.globalAlpha = 0.35 + rand(xx + yy) * 0.6; g.fillRect(xx, yy, 4, 5); }
      g.globalAlpha = 1; x += bw + rand(i + 5) * 12;
    }
  });

  // Roadside things: [world width, world height, drawing]
  const SIGNS = ['異世界', '勇者', '酒場', '残業', '転生', '魔王', '温泉', '宿屋'];
  const prop = (w, h, ww, wh, draw) => ({ ww, wh, img: canvas(w, h, draw) });
  const props = (p) => ({
    palm: prop(260, 380, 2100, 3100, (g) => {
      neon(g, p.edge, 6, () => { g.moveTo(130, 378); g.quadraticCurveTo(150, 240, 126, 112); });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105), x = 126 + Math.cos(a) * 104, y = 128 + Math.sin(a) * 74 + Math.abs(i - 4) * 13; neon(g, '#ff4fa3', 5, () => { g.moveTo(126, 112); g.quadraticCurveTo((126 + x) / 2, y - 36, x, y + 18); }, '#ffd0e6'); }
    }),
    pole: prop(260, 420, 1900, 3300, (g) => {
      g.fillStyle = '#0c0718'; g.fillRect(122, 20, 14, 400); g.fillRect(40, 54, 180, 10); g.fillRect(60, 92, 140, 9); g.fillRect(140, 118, 32, 50);
      neon(g, p.grid, 3, () => { g.rect(122, 20, 14, 398); g.moveTo(40, 54); g.lineTo(220, 54); g.moveTo(60, 92); g.lineTo(200, 92); g.rect(140, 118, 32, 50); });
      g.fillStyle = p.lit; for (const x of [46, 86, 176, 210]) g.fillRect(x, 42, 6, 11);
    }),
    tower: prop(300, 620, 2900, 6200, (g) => {
      g.fillStyle = '#0a0b26'; g.fillRect(20, 30, 260, 590);
      g.fillStyle = p.lit; for (let y = 50; y < 600; y += 24) for (let x = 36; x < 170; x += 22) if (rand(x * y) > 0.45) { g.globalAlpha = 0.3 + rand(x + y) * 0.7; g.fillRect(x, y, 13, 11); }
      g.globalAlpha = 1; neon(g, p.grid, 4, () => g.rect(20, 30, 260, 600));
      const s = SIGNS[Math.floor(rand(p.name.length) * 8)];
      for (const [word, y, c] of [[s, 66, '#ff4fa3'], [SIGNS[(SIGNS.indexOf(s) + 3) % 8], 340, '#ffd23f']]) {
        const n = word.length; g.fillStyle = '#16041f'; g.fillRect(190, y, 74, n * 66 + 16); neon(g, c, 4, () => rr(g, 190, y, 74, n * 66 + 16, 8));
        g.font = `52px ${JP}`; g.textAlign = 'center'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 22;
        [...word].forEach((ch, i) => g.fillText(ch, 227, y + 58 + i * 66)); g.shadowBlur = 0;
      }
    }),
    vending: prop(180, 270, 850, 1280, (g) => {
      g.fillStyle = '#e8f7ff'; g.beginPath(); rr(g, 14, 14, 152, 250, 10); g.fill();
      g.fillStyle = '#ff3d5e'; g.fillRect(14, 170, 152, 84); g.fillStyle = '#0b2340'; g.fillRect(28, 30, 124, 128);
      ['#2ff3e0', '#ffd23f', '#ff4fa3', '#8be04a', '#ff7a3d', '#7a5cff', '#fff', '#2ff3e0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(38 + (i % 4) * 28, 42 + Math.floor(i / 4) * 58, 18, 40); });
      g.fillStyle = '#0b2340'; g.fillRect(40, 212, 100, 26); g.font = `22px ${JP}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('あなたも', 90, 200);
      neon(g, '#bff6ff', 4, () => rr(g, 14, 14, 152, 250, 10));
    }),
    lamp: prop(220, 460, 1700, 3600, (g) => { neon(g, p.grid, 6, () => { g.moveTo(60, 458); g.lineTo(60, 80); g.quadraticCurveTo(62, 36, 120, 34); g.lineTo(170, 34); }); g.save(); g.shadowColor = p.lit; g.shadowBlur = 40; g.fillStyle = p.lit; for (let i = 0; i < 3; i++) g.fillRect(126, 34, 62, 14); g.restore(); }),
    cable: prop(320, 640, 3000, 7200, (g) => { g.fillStyle = '#0a2d3f'; g.fillRect(140, 10, 40, 630); neon(g, p.edge, 5, () => g.rect(140, 10, 40, 640)); for (let i = 0; i < 7; i++) neon(g, '#ffffff', 2, () => { g.moveTo(160, 30 + i * 24); g.lineTo(0, 260 + i * 62); g.moveTo(160, 30 + i * 24); g.lineTo(320, 260 + i * 62); }); }),
    pine: prop(240, 380, 2100, 3400, (g) => { for (let i = 0; i < 4; i++) { const y = 40 + i * 78, w = 44 + i * 24; g.fillStyle = p.city; g.beginPath(); g.moveTo(120, y - 26); g.lineTo(120 + w, y + 86); g.lineTo(120 - w, y + 86); g.fill(); neon(g, p.grid, 4, () => { g.moveTo(120 - w, y + 86); g.lineTo(120, y - 26); g.lineTo(120 + w, y + 86); }); } neon(g, p.grid, 5, () => { g.moveTo(120, 360); g.lineTo(120, 380); }); }),
    lantern: prop(140, 300, 900, 1950, (g) => { g.fillStyle = '#4a0f1a'; g.fillRect(54, 130, 32, 170); g.fillRect(26, 40, 88, 90); g.save(); g.shadowColor = '#ffd23f'; g.shadowBlur = 40; g.fillStyle = '#ffe28a'; g.fillRect(42, 58, 56, 54); g.fillRect(42, 58, 56, 54); g.restore(); neon(g, '#ff7a3d', 4, () => { g.moveTo(10, 42); g.lineTo(70, 12); g.lineTo(130, 42); g.closePath(); g.rect(26, 42, 88, 88); }); }),
    crystal: prop(240, 420, 1900, 3400, (g) => { for (const [x, w, y, c] of [[70, 34, 150, '#ff9ad5'], [178, 30, 200, '#2ff3e0'], [122, 48, 30, '#8fb4ff']]) { g.fillStyle = c; g.globalAlpha = 0.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + 70); g.lineTo(x + w * 0.7, 420); g.lineTo(x - w * 0.7, 420); g.lineTo(x - w, y + 70); g.fill(); g.globalAlpha = 1; neon(g, c, 4, () => { g.moveTo(x - w * 0.7, 420); g.lineTo(x - w, y + 70); g.lineTo(x, y); g.lineTo(x + w, y + 70); g.lineTo(x + w * 0.7, 420); g.moveTo(x, y); g.lineTo(x + w * 0.1, 420); }); } }),
    island: prop(420, 620, 4600, 6800, (g) => { g.fillStyle = '#18206b'; g.beginPath(); g.moveTo(40, 130); g.lineTo(380, 130); g.lineTo(260, 260); g.lineTo(205, 330); g.lineTo(150, 240); g.fill(); neon(g, '#8fb4ff', 4, () => { g.moveTo(40, 130); g.lineTo(380, 130); g.lineTo(260, 260); g.lineTo(205, 330); g.lineTo(150, 240); g.closePath(); }); neon(g, '#ffd6fb', 4, () => { g.rect(180, 60, 60, 70); g.moveTo(170, 60); g.lineTo(210, 14); g.lineTo(250, 60); g.moveTo(205, 130); g.lineTo(205, 100); }); neon(g, '#2ff3e0', 3, () => { g.moveTo(330, 132); g.lineTo(330, 480); }); }),
    // The torii spans the whole road, so it is drawn centred.
    torii: { ...prop(700, 480, 7400, 5100, (g) => { g.fillStyle = '#c3202a'; g.fillRect(70, 90, 40, 390); g.fillRect(590, 90, 40, 390); g.fillRect(50, 130, 600, 34); g.beginPath(); g.moveTo(6, 30); g.quadraticCurveTo(350, 74, 694, 30); g.lineTo(676, 84); g.quadraticCurveTo(350, 116, 24, 84); g.fill(); neon(g, '#ff7a3d', 5, () => { g.moveTo(6, 30); g.quadraticCurveTo(350, 74, 694, 30); g.lineTo(676, 84); g.quadraticCurveTo(350, 116, 24, 84); g.closePath(); g.rect(50, 130, 600, 34); g.moveTo(110, 164); g.lineTo(110, 480); g.moveTo(590, 164); g.lineTo(590, 480); }, '#ffe0c0'); }), span: true },
  });

  function car(body, dark, kind) {
    return canvas(260, 240, (g) => {
      g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(130, 224, 116, 13, 0, 0, TAU); g.fill();
      if (kind === 'tractor') {
        g.fillStyle = '#17131f'; for (const x of [16, 184]) { g.beginPath(); rr(g, x, 100, 60, 128, 18); g.fill(); g.strokeStyle = '#4b4560'; g.lineWidth = 6; for (let y = 114; y < 222; y += 20) { g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 52, y + 8); g.stroke(); } }
        g.fillStyle = body; g.fillRect(76, 110, 108, 84); g.fillStyle = dark; g.fillRect(84, 26, 92, 84); g.fillStyle = '#ffe9b0'; g.fillRect(94, 38, 72, 56);
        neon(g, body, 5, () => { g.rect(76, 110, 108, 84); g.rect(84, 26, 92, 84); });
      } else {
        const top = kind === 'van' ? 24 : 58;
        g.fillStyle = '#0a0713'; g.fillRect(34, 184, 40, 42); g.fillRect(186, 184, 40, 42);
        g.fillStyle = dark; g.beginPath(); g.moveTo(kind === 'van' ? 34 : 62, top); g.lineTo(kind === 'van' ? 226 : 198, top); g.lineTo(232, 126); g.lineTo(28, 126); g.fill();
        g.fillStyle = body; g.beginPath(); rr(g, 20, 116, 220, 86, 16); g.fill();
        g.fillStyle = '#120a24'; g.beginPath(); g.moveTo(kind === 'van' ? 48 : 74, top + 12); g.lineTo(kind === 'van' ? 212 : 186, top + 12); g.lineTo(210, 112); g.lineTo(50, 112); g.fill();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(90, top + 12); g.lineTo(116, top + 12); g.lineTo(92, 112); g.lineTo(62, 112); g.fill();
        neon(g, body, 4, () => rr(g, 20, 116, 220, 86, 16));
        if (kind === 'taxi') { g.fillStyle = '#fff'; g.fillRect(102, 38, 56, 20); g.fillStyle = '#16041f'; g.font = `16px ${JP}`; g.textAlign = 'center'; g.fillText('空車', 130, 54); }
      }
      g.save(); g.shadowColor = '#ff2b3d'; g.shadowBlur = 26; g.fillStyle = '#ff5a5f';
      const y = kind === 'tractor' ? 176 : 138; for (let i = 0; i < 2; i++) { g.fillRect(34 + (kind === 'tractor' ? 48 : 0), y, 38, 14); g.fillRect(188 - (kind === 'tractor' ? 48 : 0), y, 38, 14); } g.restore();
      if (kind !== 'tractor') { g.fillStyle = '#fff'; g.fillRect(104, 162, 52, 24); g.fillStyle = '#1c7a4a'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText('49-42', 130, 180); }
    });
  }

  // The truck is a dekotora: a delivery truck decorated by somebody with a lot of light bulbs.
  const TRUCK = { w: 420, h: 520 };
  const truckBody = () => canvas(TRUCK.w, TRUCK.h, (g) => {
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(210, 500, 200, 16, 0, 0, TAU); g.fill();
    g.fillStyle = '#08060f'; for (const x of [44, 298]) { g.beginPath(); rr(g, x, 420, 78, 84, 12); g.fill(); }
    g.strokeStyle = '#2d2740'; g.lineWidth = 5; for (const x of [44, 298]) for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 20, 428); g.lineTo(x + i * 20, 498); g.stroke(); }
    // mirrors
    for (const x of [6, 386]) { g.fillStyle = '#2b1748'; g.beginPath(); rr(g, x, 150, 28, 62, 8); g.fill(); neon(g, '#2ff3e0', 3, () => rr(g, x, 150, 28, 62, 8)); }
    // box
    const b = g.createLinearGradient(36, 0, 384, 0); b.addColorStop(0, '#c9bfe8'); b.addColorStop(0.12, '#f6f1ff'); b.addColorStop(0.5, '#d8cdf2'); b.addColorStop(0.88, '#f6f1ff'); b.addColorStop(1, '#a99bd0');
    g.fillStyle = b; g.beginPath(); rr(g, 34, 62, 352, 350, 12); g.fill();
    g.fillStyle = '#3b1257'; g.beginPath(); g.moveTo(22, 72); g.lineTo(54, 22); g.lineTo(366, 22); g.lineTo(398, 72); g.fill();
    neon(g, '#ff4fa3', 5, () => { g.moveTo(22, 72); g.lineTo(54, 22); g.lineTo(366, 22); g.lineTo(398, 72); g.closePath(); });
    g.font = `30px ${JP}`; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.shadowColor = '#ff7a3d'; g.shadowBlur = 16; g.fillText('異世界運送', 210, 59); g.shadowBlur = 0;
    // face panel and doors
    g.fillStyle = '#120a24'; g.beginPath(); rr(g, 60, 90, 300, 142, 14); g.fill(); neon(g, '#7a5cff', 4, () => rr(g, 60, 90, 300, 142, 14));
    g.strokeStyle = '#6a5a94'; g.lineWidth = 4; g.beginPath(); g.moveTo(210, 246); g.lineTo(210, 410); g.stroke();
    g.fillStyle = '#6a5a94'; for (const x of [188, 222]) g.fillRect(x, 316, 10, 60);
    // waves on the doors
    g.save(); g.beginPath(); g.rect(36, 330, 348, 82); g.clip(); g.globalAlpha = 0.95;
    for (const [c, y] of [['#ff4fa3', 372], ['#7a5cff', 386], ['#2ff3e0', 400]]) { g.fillStyle = c; g.beginPath(); g.moveTo(34, 420); for (let x = 34; x <= 386; x += 4) g.lineTo(x, y + Math.sin(x / 19 + y) * 8); g.lineTo(386, 420); g.fill(); } g.restore();
    neon(g, '#2ff3e0', 4, () => rr(g, 34, 62, 352, 350, 12));
    // bumper
    g.fillStyle = '#2b1748'; g.beginPath(); rr(g, 24, 408, 372, 46, 10); g.fill(); neon(g, '#ffd23f', 4, () => rr(g, 24, 408, 372, 46, 10));
    g.fillStyle = '#ffd23f'; g.fillRect(168, 416, 84, 32); g.fillStyle = '#16041f'; g.font = `17px ${JP}`; g.fillText('転-1010', 210, 438);
  });
  const EYES = {
    happy: ['.###.', '#...#', '.....', '.....'], open: ['.##..', '.##..', '.##..', '.##..'], blink: ['.....', '.....', '#####', '.....'],
    hurtL: ['##...', '..##.', '..##.', '##...'], hurtR: ['...##', '.##..', '.##..', '...##'], star: ['..#..', '#####', '.###.', '##.##'], wide: ['.###.', '#...#', '#...#', '.###.'],
  };
  const MOUTHS = { smile: ['#....#', '.####.'], flat: ['......', '.####.'], o: ['.####.', '.####.'], wave: ['.#..#.', '#.##.#'], big: ['######', '.####.'] };
  const FACES = { drive: ['open', 'open', 'smile'], blink: ['blink', 'blink', 'smile'], happy: ['happy', 'happy', 'big'], hurt: ['hurtL', 'hurtR', 'wave'], star: ['star', 'star', 'big'], honk: ['wide', 'wide', 'o'] };

  let body;
  // x, y is the middle of the back bumper on the road, w the width on screen.
  function truck(g, x, y, w, { steer = 0, face = 'drive', load = [], t = 0, slow = false }) {
    body ??= truckBody();
    const k = w / 348;
    g.save(); g.translate(x, y); g.transform(1, steer * 0.02, -steer * 0.05, 1, 0, 0); g.scale(k, k); g.translate(-210, -500);
    g.drawImage(body, 0, 0);
    for (let i = 0; i < 14; i++) { g.fillStyle = (Math.floor(t * 7) + i) % 3 ? '#ff9d3d' : '#fffbe0'; g.beginPath(); g.arc(48 + i * 25, 76, 5, 0, TAU); g.fill(); }
    // LED face
    const [a, b, m] = FACES[face], px = 11, hue = face === 'hurt' ? '#ff5a5f' : face === 'star' ? '#ffd23f' : '#2ff3e0';
    g.fillStyle = hue;
    const dots = (rows, ox, oy) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') g.fillRect(ox + i * px, oy + j * px, px - 2, px - 2); }));
    const nod = Math.round(Math.sin(t * 3.5)) * 3 + steer * 14;
    dots(EYES[a], 92 + nod, 112); dots(EYES[b], 274 + nod, 112); dots(MOUTHS[m], 177 + nod, 176);
    // Six cargo lamps, one for each slot.
    for (let i = 0; i < 6; i++) { const lx = 62 + i * 50; g.fillStyle = load[i] ? (load[i].dejavu ? '#ffd23f' : LANES[load[i].lane ?? 0]) : '#3a3054'; g.beginPath(); rr(g, lx, 254, 44, 34, 7); g.fill(); g.fillStyle = load[i] ? '#16041f' : '#6a5a94'; g.font = `19px ${JP}`; g.textAlign = 'center'; g.fillText('客書転能仲物'[i], lx + 22, 278); }
    g.fillStyle = slow ? '#ff8a8a' : '#d4203a'; for (const lx of [36, 316]) { g.beginPath(); rr(g, lx, 420, 68, 22, 6); g.fill(); }
    if (slow) { g.globalAlpha = 0.35; g.fillStyle = '#ff2b3d'; for (const lx of [70, 350]) { g.beginPath(); g.arc(lx, 431, 60, 0, TAU); g.fill(); } }
    g.restore();
  }

  // The fare, waiting at the crossing with luggage and a sign. h is the height on screen.
  function fare(g, x, y, h, t, look = 0) {
    const k = h / 200; g.save(); g.translate(x, y); g.scale(k, k);
    const shirt = ['#2ff3e0', '#e8f7ff', '#ff7a3d', '#ffd23f'][look % 4], wave = Math.sin(t * 9) * 0.35;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(0, 0, 62, 8, 0, 0, TAU); g.fill();
    g.lineCap = 'round'; g.lineWidth = 17; g.strokeStyle = '#2b2350'; g.beginPath(); g.moveTo(-12, -58); g.lineTo(-14, -8); g.moveTo(12, -58); g.lineTo(15, -8); g.stroke();
    g.fillStyle = shirt; g.beginPath(); rr(g, -27, -122, 54, 70, 16); g.fill();
    if (look % 4 === 1) { g.fillStyle = '#ff3d5e'; g.fillRect(-4, -118, 8, 40); }
    g.strokeStyle = shirt; g.lineWidth = 14; g.beginPath(); g.moveTo(22, -110); g.lineTo(44, -142 + wave * 20); g.lineTo(48 + wave * 24, -172); g.moveTo(-22, -108); g.lineTo(-40, -74); g.stroke();
    g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(0, -146, 27, 0, TAU); g.fill(); g.beginPath(); g.arc(48 + wave * 24, -176, 9, 0, TAU); g.fill();
    g.fillStyle = '#1a0f33'; g.beginPath(); g.arc(0, -154, 28, Math.PI, TAU); g.fill(); g.beginPath(); g.moveTo(-28, -154); g.lineTo(-18, -138); g.lineTo(-8, -154); g.lineTo(4, -140); g.lineTo(12, -154); g.lineTo(28, -154); g.fill();
    g.fillRect(-11, -146, 5, 8); g.fillRect(8, -146, 5, 8); g.strokeStyle = '#1a0f33'; g.lineWidth = 3; g.beginPath(); g.arc(1, -133, 7, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#ff4fa3'; g.beginPath(); rr(g, -76, -52, 42, 50, 7); g.fill(); g.strokeStyle = '#ffd0e6'; g.lineWidth = 4; g.strokeRect(-64, -64, 18, 12);
    g.restore();
  }

  // Cover emblems, drawn in a 200 by 200 box around 0,0.
  const EMBLEMS = {
    slime: (g) => { neon(g, '#5ff2ff', 7, () => { g.moveTo(-84, 62); g.bezierCurveTo(-96, -10, -40, -30, -10, -76); g.bezierCurveTo(26, -30, 96, -10, 84, 62); g.quadraticCurveTo(0, 88, -84, 62); }); g.fillStyle = '#fff'; g.fillRect(-34, 0, 11, 26); g.fillRect(24, 0, 11, 26); neon(g, '#fff', 4, () => g.arc(0, 32, 13, 0.2, Math.PI - 0.2)); },
    skull: (g) => { neon(g, '#ffffff', 7, () => { g.moveTo(-36, 74); g.lineTo(-40, 40); g.bezierCurveTo(-100, 10, -80, -90, 0, -90); g.bezierCurveTo(80, -90, 100, 10, 40, 40); g.lineTo(36, 74); g.closePath(); g.moveTo(-12, 74); g.lineTo(-12, 52); g.moveTo(12, 74); g.lineTo(12, 52); }); g.fillStyle = '#ff3d5e'; for (const x of [-32, 32]) { g.beginPath(); g.arc(x, -14, 17, 0, TAU); g.fill(); } },
    monster: (g) => { neon(g, '#8be04a', 7, () => { g.moveTo(-70, 60); g.lineTo(-84, -20); g.lineTo(-56, -84); g.lineTo(-34, -40); g.lineTo(34, -40); g.lineTo(56, -84); g.lineTo(84, -20); g.lineTo(70, 60); g.quadraticCurveTo(0, 96, -70, 60); }); neon(g, '#fff', 5, () => { g.moveTo(-40, 34); for (let i = 0; i < 9; i++) g.lineTo(-40 + i * 10, i % 2 ? 50 : 34); }); g.fillStyle = '#ffd23f'; g.fillRect(-46, -10, 26, 12); g.fillRect(20, -10, 26, 12); },
    object: (g) => { g.rotate(0.5); neon(g, '#5ff2ff', 7, () => { g.moveTo(0, -104); g.lineTo(15, -80); g.lineTo(15, 36); g.lineTo(-15, 36); g.lineTo(-15, -80); g.closePath(); g.moveTo(0, -80); g.lineTo(0, 26); }); neon(g, '#ffd23f', 8, () => { g.moveTo(-44, 38); g.lineTo(44, 38); g.moveTo(0, 42); g.lineTo(0, 92); }); },
    noble: (g) => { neon(g, '#ffd23f', 7, () => { g.moveTo(-74, 20); g.lineTo(-84, -56); g.lineTo(-40, -16); g.lineTo(0, -84); g.lineTo(40, -16); g.lineTo(84, -56); g.lineTo(74, 20); g.closePath(); }); neon(g, '#ff4fa3', 6, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.moveTo(s * 80, 34 + i * 16); g.lineTo(s * 40, 44 + i * 16); } }); },
    minor: (g) => { neon(g, '#ffd23f', 6, () => { g.arc(0, -44, 30, 0, TAU); g.moveTo(-60, -52); g.lineTo(60, -52); }); neon(g, '#2ff3e0', 7, () => { g.moveTo(-34, 84); g.lineTo(-26, -2); g.lineTo(26, -2); g.lineTo(34, 84); }); neon(g, '#ff7a3d', 6, () => { g.moveTo(66, 88); g.lineTo(66, -80); g.lineTo(34, -72); }); },
    hero: (g) => { neon(g, '#ffffff', 6, () => g.arc(0, -56, 26, 0, TAU)); neon(g, '#ff3d5e', 7, () => { g.moveTo(-22, -26); g.quadraticCurveTo(-76, 30, -82, 88); g.lineTo(40, 80); g.lineTo(22, -26); g.closePath(); }); neon(g, '#5ff2ff', 7, () => { g.moveTo(58, 60); g.lineTo(84, -92); g.moveTo(40, 24); g.lineTo(84, 32); }); },
    changed: (g) => { for (const [x, c] of [[-26, '#ff4fa3'], [26, '#2ff3e0']]) neon(g, c, 6, () => { g.arc(x, -40, 32, 0, TAU); g.moveTo(x - 46, 84); g.quadraticCurveTo(x - 44, 8, x, 6); g.quadraticCurveTo(x + 44, 8, x + 46, 84); }); },
  };
  const emblemFor = (t) => /slime/i.test(t.name) ? 'slime' : /skeleton|undead|ghost|bones/i.test(t.name) ? 'skull' : { 'bodies-reborn-as-a-monster': 'monster', 'bodies-reborn-as-an-object': 'object', 'bodies-reborn-as-somebody-awful': 'noble', 'villainess-starting-positions': 'noble', 'bodies-reborn-as-somebody-minor': 'minor', 'heroes-roles-in-the-prophecy': 'hero' }[t.sub] || 'changed';

  function wrap(g, text, max) {
    const out = []; let line = '';
    for (const w of text.split(' ')) { const next = line ? `${line} ${w}` : w; if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next; }
    out.push(line); return out;
  }
  // A video cassette sleeve for the finished story.
  function cover(c, load, canonTitle, n) {
    const g = c.getContext('2d'), w = 330, h = 470, p = PALETTES[n % 6];
    g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    g.lineJoin = g.lineCap = 'round';
    const f = g.createLinearGradient(0, 0, 0, h * 0.72); p.sky.forEach((x, i) => f.addColorStop([0, 0.4, 0.8, 1][i], x)); g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.globalAlpha = rand(i); g.fillRect(rand(i + 5) * w, rand(i + 90) * h * 0.4, 1, 1); } g.globalAlpha = 1;
    sun(g, w / 2, h * 0.47, w * 0.33, p.sun);
    g.fillStyle = p.ground[0]; g.fillRect(0, h * 0.66, w, h);
    neon(g, p.grid, 2, () => { for (let i = 0; i < 8; i++) { const y = h * 0.66 + (i / 8) ** 2 * h * 0.34; g.moveTo(0, y); g.lineTo(w, y); } for (let i = -9; i <= 9; i++) { g.moveTo(w / 2 + i * 14, h * 0.66); g.lineTo(w / 2 + i * 70, h); } });
    g.save(); g.translate(w / 2, h * 0.46); g.scale(0.82, 0.82);
    g.fillStyle = 'rgba(10,4,28,.62)'; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.fill(); EMBLEMS[emblemFor(load[2])](g); g.restore();
    g.fillStyle = '#ff3d5e'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = `19px ${JP}`; g.textAlign = 'left'; g.fillText('VHS', 16, 27); g.textAlign = 'right'; g.fillText('異世界運送ビデオ', w - 16, 27);
    g.textAlign = 'center'; g.font = `24px ${JP}`;
    const lines = wrap(g, canonTitle || `${load[0].name} × ${load[2].name}`, w - 44), lh = 29, base = h - 74 - (lines.length - 1) * lh;
    g.fillStyle = 'rgba(12,4,30,.78)'; g.fillRect(0, base - 40, w, h);
    lines.forEach((l, i) => { g.fillStyle = canonTitle ? '#ffd23f' : '#fff'; g.fillText(l, w / 2, base + i * lh); });
    g.font = '600 16px "Chakra Petch",sans-serif'; g.fillStyle = '#2ff3e0'; wrap(g, load[5].name, w - 40).slice(0, 2).forEach((l, i) => g.fillText(l, w / 2, h - 40 + i * 20));
  }

  globalThis.TruckArt = { PALETTES, LANES, JP, canvas, rand, neon, sky, skyline, props, cars: () => [car('#ff4fa3', '#6b1450'), car('#2ff3e0', '#0f5a63'), car('#ffd23f', '#7a4d10', 'taxi'), car('#9d8bff', '#352a80', 'van'), car('#ff7a3d', '#7a2410', 'tractor')], truck, fare, cover, wrap };
}
