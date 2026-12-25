// Draws the moving ASCII picture. Every cell is one character with a brightness from 1 (dim) to 4 (white hot).

const S = {
  human: String.raw`
   .--.
  / __ \
  |(oo)|
  _\__/_
 /|    |\
/ |=[]=| \
  | || |
  |_||_|
  /_][_\ `,
  office: String.raw`
   .--.
  /_  _\
  |-__-|
  _\~~/_
 / \\// \
|| |V | ||
|| |  | []
   |/\|
  _||||_ `,
  knight: String.raw`
    /\
   |==|     .
  .|__|.  _/|
 / |  | \/  |
|  |<>|  |##|
|__|  |__|##|
   |/\|  \  |
   ||||   \_|
  _||||_ `,
  child: String.raw`

     ,,
   .-''-.
  ( o  o )
   \ -- /
   /'--'\
  /|    |\
   |____|
    d  b `,
  lady: String.raw`
    .www.
  @/ _ _ \@
  @| - - |@
  @@\ ~ /@@
  @ /)_(\ @
   /|\V/|\
   \/   \/
   / . . \
  /_.'_'._\ `,
  lord: String.raw`
    ____
   /~~~~\
   |-  -|
   |_~~_|
  /\|\/|/\
 | [|::|] |
 |  |::|  |
  \_|/\|_/
    J  L `,
  elf: String.raw`
     .--.
  __/ ,, \__
  '-|(oo)|-'
     \__/  )
   _/|  |\_|\
  / \|==|  | )
     |/\|  |/
     ||||  )
    _||||_ `,
  demon: String.raw`
  \\      //
   \\.--.//
    |^  ^|
    |_vv_|
 /\_/|  |\_/\
/ /| |<>| |\ \
\/ | |  | | \/
   |/____\|
    _|  |_ `,
  bear: String.raw`
  .-.__.-.
  ( )    ( )
  /  .--.  \
 |  (o  o)  |
 |   \__/   |
  \_.----._/
 (_/      \_)
  |   ()   |
  (___/\___) `,
  slime: String.raw`



      .--""--.
    .'  _  _  '.
   /   (o)(o)   \
  |      __      |
  (              )
   '-.________.-' `,
  spider: String.raw`

   /\  .----.  /\
  /  \/ oooo \/  \
 / /\( o oo o )/\ \
/ /  \\  vv  //  \ \
 /  / '------' \  \
/  / /   ||   \ \  \
  / /          \ \
 / /            \ \ `,
  skeleton: String.raw`
    .-""-.
   / O  O \
   \  /\  /
  __|HHHH|__
 /##\____/##\
/ #|  ()  |# \
\ #|  /\  |# /
   | /##\ |
  /_/####\_\ `,
  goblin: String.raw`

 __  .--.  __
 \ \/ oo \/ /
  '-\ ww /-'   _
    _)--(_    ( )
   / |  | \___/ /
   \_|==|____/_/
     /  \
    _\  /_ `,
  wolf: String.raw`


  /\__/\
 ( o  o )________
  \_()_/         \~~.
     \            |  )
      | |----| | | ~'
      | |    | | |
      |_|    |_|_| `,
  dragon: String.raw`
        ___
  __--''o  \
 (__.--\    |   /|
   vv   |   | //||
       /   / // ||
   ___/   (_/__ ||
  (  / /      ''--.
   '(_(_________)  )
     ''      '' -'' `,
  ghost: String.raw`
    .--""--.
   /        \
  |  O    O  |
  |    __    |
  |   (__)   |
 /            \
 |            |
  \ /\  /\ /\/
   v  \/  v `,
  tree: String.raw`
     .-~~~-.
  .-~  ~~   ~-.
 (  ~   o  o   )
 (~     __   ~ )
  '-.~~    ~.-'
     '-|  |-'
       |  |
      /|  |\
   __/_|__|_\__ `,
  pig: String.raw`


   ^,___,^
  ( o   o )_____
  (  (oo)  )     \
   \_____/        )@
     |            |
     | |-----| |  |
     |_|     |_|_/ `,
  sword: String.raw`
      /\
     /||\
     ||||
     ||||
     ||||
     ||||
  .__||||__.
  '--.oo.--'
      ||
      () `,
  vending: String.raw`
 .___________.
 | OPEN  24h |
 |[8][8][8][8]
 |[o][o][o][o]
 |===========|
 | . . . .  $|
 |  ______ : |
 | |______|  |
 '-----------' `,
  house: String.raw`
        _
    ___| |__
   /\  | |  \
  /  \_______\
 /____\_______\
 | [] | [] [] |
 | __ |  o  o |
 ||  ||   --  |
 ||__||_______| `,
  book: String.raw`


     ____ ____
   .'    Y    '.
  /| ~~~ | ~~~ |\
 / | ~~~ | ~~~ | \
/  | ~~~ | ~~~ |  \
\__|_____|_____|__/
 \_______|_______/ `,
  // Others
  truck: String.raw`
  ______________________
 |                      |____
 |   ISEKAI  EXPRESS    |   \\
 |                      | []  \\__
 |   we always deliver  |_____|   |
 |______________________|    =|(O)|
 |___.--._______.--.___|_.--._|===]
     ( () )     ( () )    ( () )
      '--'       '--'      '--' `,
  small: String.raw`


   /\      /\
  /  \.--./  \
 |  \\    //  |
 |  (o)  (o)  |
  \   vvvv   /
   '-.____.-'
    //    \\ `,
  beast: String.raw`
   __        __
  /  \__/\__/  \
 / /\ O    O /\ \
 \/  \ \/\/ /  \/
   ___\____/___
  /  /|    |\  \
 /__/ |####| \__\
  VV  |    |  VV
     /_|  |_\ `,
  overlord: String.raw`
 |\    /\    /|
 | \__/##\__/ |
 |   _    _   |
  \  \0  0/  /
   \   /\   /
 /\ \_wwww_/ /\
/##\/|    |\/##\
\##/ |<<>>| \##/
 \/ /|####|\ \/
   /_|____|_\ `,
  noble: String.raw`
     ______
    [______]
    |  _ _|
    | -o-o|
    |  ~~~)
  ./|\_::_/|\.
 /  | |::| |  \
 |[$] |::| |  |
  \_|_|__|_|_/
     J    L `,
};
S.monster = S.beast;
export const SPRITES = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v.replace(/^\n/, '').split('\n').map((l) => l.trimEnd())]));

export const foeSprite = (sub) => (sub === 'small' ? 'small' : /demon-lords|people-behind/.test(sub) ? 'overlord' : /nobles|heroes|rivals|heroines/.test(sub) ? 'noble' : /legends/.test(sub) ? 'dragon' : 'beast');

const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.ch = new Array(w * h).fill(' '); this.lv = new Uint8Array(w * h); }
  put(x, y, c, l = 2) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.ch[y * this.w + x] = c; this.lv[y * this.w + x] = l; }
  text(x, y, s, l = 2) { for (let i = 0; i < s.length; i++) this.put(x + i, y, s[i], l); }
  // Spaces inside a sprite's outline cover what is behind it; spaces outside do not.
  sprite(x, y, rows, l = 3, flip) {
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) => {
      const r = flip ? mirror(row.padEnd(w)) : row, a = r.search(/\S/);
      if (a < 0) return;
      const end = r.trimEnd().length;
      for (let i = a; i < end; i++) this.put(x + i, y + j, r[i], l);
    });
  }
}
const FLIP = { '/': '\\', '\\': '/', '(': ')', ')': '(', '[': ']', ']': '[', '<': '>', '>': '<' };
const mirror = (s) => [...s].reverse().map((c) => FLIP[c] ?? c).join('');

function stars(g, t, n, top = g.h - 6) {
  for (let i = 0; i < n; i++) {
    const tw = Math.sin(t * 1.5 + i * 2.1);
    g.put(hash(i) * g.w, hash(i + 90) * top, tw > 0.75 ? '+' : '.', tw > 0.75 ? 3 : 1);
  }
}
function moons(g) {
  const x = Math.round(g.w * 0.74);
  g.sprite(x, 1, [' .--.', '/ .  \\', '\\  o /', " '--'"], 2);
  g.sprite(x + 8, 3, ['.-.', "'-'"], 2);
}
function ground(g, c = '.,_\'"', off = 0) {
  const y = g.h - 3;
  for (let x = 0; x < g.w; x++) {
    g.put(x, y, '_', 2);
    for (let j = 1; j < 3; j++) { const h = hash(x + off + j * 311); if (h > 0.78) g.put(x, y + j, c[Math.floor(h * 97) % c.length], 1); }
  }
}

const SCENES = {
  earth(g, t) {
    stars(g, t, 14, 6);
    for (let i = 0, x = 0; x < g.w; i++) {
      const w = 7 + Math.floor(hash(i) * 6), h = 6 + Math.floor(hash(i + 40) * (g.h - 10));
      for (let y = g.h - 3 - h; y < g.h - 3; y++) for (let k = 0; k < w; k++) {
        const edge = k === 0 || k === w - 1, lit = k % 2 && (y + i) % 2 && hash(i * 77 + k * 13 + y * 5) > 0.55;
        g.put(x + k, y, y === g.h - 3 - h ? '_' : edge ? '|' : lit ? '"' : ' ', lit && !edge ? 2 : 1);
      }
      x += w + 1;
    }
    ground(g, '-');
    for (let x = Math.floor(-t * 6) % 8; x < g.w; x += 8) g.text(x, g.h - 1, '----', 2);
  },
  void(g, t) {
    for (let i = 0; i < 70; i++) {
      const a = hash(i) * 6.28, d = ((hash(i + 7) + t * 0.12) % 1) ** 1.6;
      g.put(g.w / 2 + Math.cos(a) * d * g.w * 0.6, g.h / 2 + Math.sin(a) * d * g.h * 0.7, d > 0.6 ? '*' : d > 0.25 ? '+' : '.', d > 0.6 ? 2 : 1);
    }
  },
  town(g, t) {
    stars(g, t, 22, 8); moons(g);
    for (let i = 0, x = -3; x < g.w; i++) {
      const w = 10 + 2 * Math.floor(hash(i + 3) * 4), h = 3 + Math.floor(hash(i + 21) * 3), y = g.h - 3 - h, r = Math.floor(w / 2);
      for (let k = 0; k < r; k += 1) { const yy = y - Math.floor(k / 2) - 1; for (let q = x + k; q < x + w - k; q++) g.put(q, yy, q === x + k ? '/' : q === x + w - k - 1 ? '\\' : (q + yy) % 3 ? ' ' : '^', 1); if (Math.floor(k / 2) > 2) break; }
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const e = k === 0 || k === w - 1, win = j === 1 && (k === 3 || k === w - 4);
        const on = Math.sin(t * 0.3 + i * 5 + k) > -0.5;
        g.put(x + k, y + j, e ? '|' : j === 0 ? '=' : win ? '#' : ' ', win && on ? 3 : 1);
      }
      x += w + 1;
    }
    ground(g);
  },
  castle(g, t) {
    stars(g, t, 26, 9); moons(g);
    const c = Math.round(g.w * 0.45), base = g.h - 3;
    const tower = (x, w, h) => {
      for (let y = base - h; y < base; y++) for (let k = 0; k < w; k++) { const lit = k === Math.floor(w / 2) && (base - y) % 4 === 2; g.put(x + k, y, y === base - h ? (k % 2 ? '_' : 'n') : k === 0 || k === w - 1 ? '|' : lit ? '#' : (k + y) % 5 ? ' ' : ':', lit ? 3 : 1); }
    };
    tower(c - 22, 45, 6); tower(c - 26, 9, 10); tower(c + 18, 9, 10); tower(c - 7, 15, 12); tower(c - 3, 7, 15);
    const f = Math.floor(t * 3) % 2; g.text(c, base - 17, f ? '|>>' : '|~>', 2); g.put(c, base - 16, '|', 2);
    ground(g, ':.');
  },
  forest(g, t) {
    stars(g, t, 16, 6); moons(g);
    for (let i = 0; i < g.w / 5; i++) {
      const x = i * 5 + hash(i) * 4, h = 6 + Math.floor(hash(i + 60) * 8), near = i % 3 === 0 ? 2 : 1, sway = Math.sin(t + i) > 0.7 ? 1 : 0;
      for (let j = 0; j < h; j++) { const w = Math.floor(j * 0.55) + 0; for (let k = -w; k <= w; k++) g.put(x + k + (j < 2 ? sway : 0), g.h - 4 - h + j, k === -w ? '/' : k === w ? '\\' : (k + j * 3 + i) % 4 ? ' ' : '*', near); }
      g.put(x, g.h - 4, '|', near);
    }
    ground(g, ',\'"w');
    for (let i = 0; i < 6; i++) if (Math.sin(t * 2 + i * 9) > 0.3) g.put(hash(i + 5) * g.w + Math.sin(t * 0.7 + i) * 4, g.h - 7 + Math.cos(t * 0.9 + i) * 2, 'o', 3);
  },
  dungeon(g, t) {
    for (let y = 0; y < g.h - 3; y++) for (let x = 0; x < g.w; x++) {
      if (y % 3 === 0) { if (hash(x + y * 9) > 0.35) g.put(x, y, '_', 1); } else if (y % 3 === 2 && (x + (Math.floor(y / 3) % 2) * 5) % 10 === 0) g.put(x, y, '|', 1);
    }
    for (const x of [0.1, 0.36, 0.64, 0.9]) {
      const cx = Math.round(g.w * x);
      for (let i = 0; i < 26; i++) { const a = i * 0.7; const r = 1 + (i % 4) + Math.sin(t * 9 + i) * 0.4; g.put(cx + Math.cos(a) * r * 1.8, 6 + Math.sin(a) * r * 0.8, '.', 2); }
      g.put(cx, 5, '^(,'[Math.floor(t * 8 + x * 10) % 3], 4); g.put(cx, 6, ')', 4); g.put(cx, 7, 'Y', 2); g.put(cx, 8, '|', 2);
    }
    ground(g, '.o_');
  },
  school(g, t) {
    stars(g, t, 14, 5); moons(g);
    const w = Math.min(g.w - 8, 58), x = Math.round((g.w - w) / 2) - 2, base = g.h - 3, h = 9;
    for (let y = base - h; y < base; y++) for (let k = 0; k < w; k++) {
      const win = (base - y) % 3 === 2 && k % 6 > 1 && k % 6 < 5;
      g.put(x + k, y, y === base - h ? '=' : k === 0 || k === w - 1 ? '|' : win ? '#' : ' ', win && hash(k * 3 + y) > 0.45 ? 2 : 1);
    }
    g.sprite(x + Math.round(w / 2) - 5, base - h - 6, ['     A', '    / \\', '   / _ \\', '  | (' + (Math.floor(t) % 2 ? '/' : '|') + ') |', '  |  -  |', '  |     |'], 2);
    ground(g);
  },
  shop(g, t) {
    for (let r = 0; r < 3; r++) {
      const y = 4 + r * 4; for (let x = 2; x < g.w - 2; x++) g.put(x, y, '=', 1);
      for (let x = 4; x < g.w - 6; x += 5) { const it = [[' _ ', '(_)'], [' ! ', '[_]'], [' , ', '{_}'], ['.-.', '|_|'], [' o ', '/_\\']][Math.floor(hash(x + r * 50) * 5)]; g.text(x, y - 2, it[0], 1); g.text(x, y - 1, it[1], hash(x * 3 + r) > 0.7 ? 2 : 1); }
    }
    for (const x of [0.2, 0.8]) { const cx = Math.round(g.w * x + Math.sin(t + x * 9) * 0.8); g.put(g.w * x, 0, '|', 2); g.sprite(cx - 2, 1, [' .-.', '(' + (Math.sin(t * 6 + x) > 0 ? '***' : '*+*') + ')', " '-'"], 3); }
    ground(g, '-=');
  },
  sky(g, t) {
    stars(g, t, 60, g.h); moons(g);
    for (let i = 0; i < 5; i++) { const x = ((hash(i) * g.w * 1.4 + t * (1 + i * 0.6)) % (g.w + 20)) - 14; g.text(x, 5 + i * 3, ['.-~~~-.', '~-.__.-~', '_.-~~-._'][i % 3], 1); }
    const y = g.h - 3; const m = g.w / 2, r = Math.min(g.w * 0.46, 40);
    for (let x = -r; x <= r; x++) { g.put(m + x, y, '_', 2); const d = Math.round((1 - (x / r) ** 2) * 2.4); for (let j = 1; j <= d; j++) g.put(m + x, y + j, hash(x * 3 + j) > 0.5 ? '#' : '%', 1); }
  },
  sea(g, t) {
    stars(g, t, 24, 8); moons(g);
    for (let y = 10; y < g.h - 3; y++) for (let x = 0; x < g.w; x++) { const v = Math.sin(x * 0.35 + t * (1.5 - y * 0.05) + y * 2); if (v > 0.55) g.put(x, y, v > 0.93 ? '^' : '~', v > 0.93 ? 2 : 1); }
    g.sprite(Math.round(g.w * 0.3 + Math.sin(t * 0.3) * 4), 5 + Math.round(Math.sin(t) * 0.6), ['    |\\', '    | \\', '    |__\\', ' ___|____', ' \\_____/'], 2);
    for (let x = 0; x < g.w; x++) g.put(x, g.h - 3, '=', 2);
    for (let x = 3; x < g.w; x += 9) g.put(x, g.h - 2, '|', 1);
  },
  peaks(g, t) {
    stars(g, t, 24, 7); moons(g);
    for (let l = 0; l < 2; l++) for (let x = 0; x < g.w; x++) {
      const f = (q) => Math.round(g.h - 6 - Math.abs(Math.sin(q * 0.09 + l * 2)) * (11 - l * 5) - Math.abs(Math.sin(q * 0.31 + l)) * 2);
      const y = f(x), n = f(x + 1); g.put(x, y, n < y ? '/' : n > y ? '\\' : '_', 2 - (l ? 0 : 1) || 1);
      for (let j = y + 1; j < g.h - 3; j++) g.put(x, j, l === 0 && j - y < 3 && hash(x + j) > 0.5 ? "'" : ' ', 1);
    }
    for (let i = 0; i < 30; i++) g.put((hash(i) * g.w + t * 5 + Math.sin(t + i) * 2) % g.w, (hash(i + 31) * g.h + t * 2.5) % (g.h - 3), '*', i % 4 ? 1 : 2);
    ground(g, '.*');
  },
};

// Short cut-scenes for the first chapter, by how the hero left Earth.
const ARRIVALS = {
  truck(g, t) { SCENES.earth(g, t); g.sprite(Math.round(g.w * 0.68), g.h - 11, SPRITES.office, 3); const x = -36 + Math.min(1, t / 2.4) ** 2 * (g.w * 0.68 + 4); g.sprite(x, g.h - 11, SPRITES.truck, t % 0.3 > 0.1 ? 4 : 3); for (let i = 0; i < 22; i++) g.put(x + 36 + i, g.h - 6 + Math.round((hash(i + Math.floor(t * 12)) - 0.5) * i * 0.3), '-', i < 8 ? 3 : 1); if (t > 2.4 && t < 3.1) flash(g, 1 - (t - 2.4) / 0.7); },
  circle(g, t) { SCENES.void(g, t * 0.4); const cx = g.w / 2, cy = g.h - 6; for (const [r, s, d] of [[26, 0.6, 1], [19, -0.9, 1], [10, 1.4, 1]]) for (let i = 0; i < r * 3; i++) { const a = i / (r * 3) * 6.283 + t * s * 0.4; g.put(cx + Math.cos(a) * r * d, cy + Math.sin(a) * r * 0.2, '<>+x=*#%'[(i * 7) % 8], Math.sin(a * 3 + t * 4) > 0 ? 4 : 2); } for (let i = 0; i < 40; i++) { const h = (hash(i) * 14 + t * 6) % 14; g.put(cx + (hash(i + 9) - 0.5) * 46, cy - h, '|', h > 8 ? 1 : 2); } g.sprite(cx - 5, cy - 9, SPRITES.office, 3); },
  game(g, t) { SCENES.void(g, t); const x = Math.round(g.w / 2) - 18; const n = Math.min(24, Math.floor(t * 9)); g.sprite(x, 5, ['.----------------------------------.', '|  WORLD  LOGIN                    |', '|----------------------------------|', '|  user  > ' + '*'.repeat(8) + '                |', '|  body  > not found               |', '|                                  |', '|  [' + '#'.repeat(n) + '.'.repeat(24 - n) + ']      |', '|                                  |', '|  log out: ........  (greyed out) |', "'----------------------------------'"], 3); },
  door(g, t) { SCENES.forest(g, t); const w = 9, h = 13, x = Math.round(g.w / 2) - w, y = g.h - 3 - h; for (let j = 0; j < h; j++) for (let k = 0; k <= w * 2; k++) { const e = j === 0 || k === 0 || k === w * 2; const v = Math.sin(k * 0.7 + t * 3) + Math.cos(j * 0.9 - t * 2); g.put(x + k, y + j, e ? '#' : ' .:*'[Math.max(0, Math.min(3, Math.floor(v + 2)))], e ? 3 : v > 0.6 ? 4 : 2); } g.sprite(x - 15, g.h - 11, SPRITES.office, 3); },
  bed(g, t) { stars(g, t, 10, 5); const y = 8, dead = t > 2.6; for (let x = 0; x < g.w; x++) { const p = (x + Math.floor(t * 14)) % 22; const b = !dead && p > 9 && p < 14; g.put(x, y + (b ? [0, -3, 2, -1, 0][p - 9] : 0), b ? '|' : '_', dead ? 4 : 3); } g.sprite(Math.round(g.w / 2) - 16, g.h - 8, ['|                              |', '|   (-_-)  ___________________  |', '|__.-----.\'                   \'.|', '|________|_____________________||', '|                              |'], 3); ground(g, '-'); if (dead && t < 3.2) flash(g, 1 - (t - 2.6) / 0.6); },
  desk(g, t) { for (let i = 0; i < 16; i++) g.text(hash(i) * g.w, hash(i + 4) * g.h, '.', 1); g.sprite(Math.round(g.w / 2) - 14, g.h - 12, ['          _.-._', "        .'     '.", '        | ^   ^ |   (__)', '         \\  o  /', '    ______|   |____________', '   |  NEXT PLEASE    [ ]  |', '   |_______________________|', '   ||                     ||', '   ||                     ||'], 3); g.text(g.w / 2 - 11, 3, 'now serving: ' + (8814062 + Math.floor(t * 3)), 2); },
  book(g, t) { SCENES.void(g, t); const x = Math.round(g.w / 2) - 19; g.sprite(x, 6, ['  _________________ _________________', ' /  ~~~~~ ~~~ ~~~~ Y  ~~~~ ~~~~~ ~~~ \\', '|   ~~~ ~~~~~ ~~   |  ~~ ~~~~~ ~~~~   |', '|   ~~~~~~ ~~~~~   |  ~~~~~ ~~ ~~~~   |', '|   ~~ ~~~~ ~~~~   |                  |', '|   ~~~~~ ~~ ~~~   |   and then you   |', '|   ~~~ ~~~~ ~~~   |   woke up here.  |', ' \\_________________|_________________/'], 3); for (let i = 0; i < 12; i++) g.put(x + 20 + hash(i) * 16 + Math.sin(t + i) * 2, 6 - ((t * 3 + hash(i + 3) * 7) % 7), 'aeghkt'[i % 6], 2); },
};
export const arrivalScene = (t) => {
  const s = t.sub.replace('arrival-', '');
  if (s.startsWith('killed')) return 'truck'; if (s === 'summoned') return 'circle'; if (s === 'into-the-game') return 'game';
  if (s.startsWith('doors')) return 'door'; if (s === 'into-the-story') return 'book'; if (s.startsWith('the-place')) return 'desk';
  return s.startsWith('other') ? 'bed' : 'door';
};

function flash(g, a) { for (let i = 0; i < g.ch.length; i++) if (hash(i * 3.3) < a) { g.ch[i] = '#@*'[i % 3]; g.lv[i] = 4; } }

// What to draw: { scene, arrival, form, party, foe, fx, fxAge, wake }
export function compose(w, h, t, v) {
  const g = new Grid(w, h);
  if (v.arrival) { ARRIVALS[v.arrival](g, v.arrivalAge); return g; }
  (SCENES[v.scene] ?? SCENES.void)(g, t);
  const base = v.scene === 'void' ? h - 5 : h - 2;
  const age = v.fxAge, hero = SPRITES[v.form];
  let hx = Math.round(w * (v.foe ? 0.2 : 0.42)), bob = Math.sin(t * 2.2) > 0.6 ? 1 : 0;
  if (v.fx === 'hit' && age < 0.35) hx += 4;
  if (v.fx === 'hurt' && age < 0.6) hx -= 3 + (Math.floor(age * 20) % 2) * 2;
  const heroLv = v.fx === 'hurt' && age < 0.6 && Math.floor(age * 12) % 2 ? 1 : 4;
  if (v.party) {
    const p = SPRITES[v.party]; const px = hx - (w > 70 ? 17 : 12);
    g.sprite(px, base - p.length - (Math.sin(t * 2.2 + 2) > 0.6 ? 1 : 0), p, 2);
  }
  g.sprite(hx, base - hero.length - (v.still ? 0 : bob), hero, heroLv);
  if (v.scene === 'void') for (let i = -8; i < 16; i++) g.put(hx + 2 + i, base, '-', 1);
  if (v.foe) {
    const f = SPRITES[v.foe]; const fx = Math.round(w * 0.66) + (v.fx === 'hit' && age < 0.4 ? 2 : 0);
    if (!(v.foeGone && t * 10 % 2 < 1)) g.sprite(fx, base - f.length - (Math.sin(t * 3) > 0.5 ? 1 : 0), f, v.fx === 'hit' && age < 0.25 ? 4 : 3, v.foe === 'dragon' ? false : true);
    if (v.fx === 'hit' && age < 0.45) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, r = age * 26; g.put(fx + 7 + Math.cos(a) * r, base - 5 + Math.sin(a) * r * 0.45, '*x+'[i % 3], 4); }
  }
  if (v.fx === 'level' && age < 1.1) for (let i = 0; i < 90; i++) { const x = hx + 5 + (hash(i) - 0.5) * 16, y = base - ((hash(i + 8) * h + age * 26) % h); g.put(x, y, i % 3 ? '|' : '^', age < 0.6 ? 4 : 2); }
  if (v.fx === 'crack' && age < 0.8) for (let i = 0; i < w; i++) g.put(i, h / 2 + Math.sin(i * 0.9) * 2 + (hash(i) - 0.5) * 3, 'X/\\'[i % 3], 4);
  if (v.fx === 'rewind' && age < 1.4) for (let y = 0; y < h; y++) if (hash(y + Math.floor(age * 18)) > 0.5) { const s = Math.floor(hash(y * 5 + Math.floor(age * 18)) * 14); const row = g.ch.slice(y * w, y * w + w); for (let x = 0; x < w; x++) g.ch[y * w + x] = row[(x + s) % w]; }
  if (v.fx === 'canon') { const n = Math.min(1, age / 1.6); for (let i = 0; i < 120; i++) { const a = i * 2.4, r = n * (8 + (i % 30) * 1.6); g.put(w / 2 + Math.cos(a + t * 0.3) * r * 1.3, h / 2 + Math.sin(a + t * 0.3) * r * 0.42, '*+.'[i % 3], i % 4 ? 2 : 4); } }
  return g;
}
