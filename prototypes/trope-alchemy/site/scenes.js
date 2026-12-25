import { Painter, box, oval, star } from './paint.js';
import { C, MOTIFS, heroLook, lookOf, props } from './motifs.js';
import { hash } from './logic.js';

const { tree, pine, house, tower, castle } = props;

export function paintTrope(t, w = 176, h = 132) {
  const seed = hash(t.id), p = new Painter(w, h, seed);
  const ground = [C.sky, C.blush, C.straw, C.dusk, '#bcd9b0', '#f3c9a0'][seed % 6];
  p.wash(oval(w / 2, h * 0.52, w * 0.44, h * 0.4), ground, { wet: 5, d: 0.62 });
  p.speckle(w / 2, h / 2, w * 0.46, ground, 7);
  const s = (h * 0.88) / 100;
  p.at(w / 2 - 50 * s, h * 0.07, s, false);
  MOTIFS[lookOf(t)](p);
  return p.canvas();
}

const SKIES = [
  ['#7fb7de', '#f8dfa0', C.straw], ['#5a63a8', '#f0a3a0', C.blush], ['#3b4684', '#8d7fc0', '#f4e3a4'],
  ['#8cc9c4', '#f6e6b4', '#fff0b0'], ['#e58d8a', '#f8d17c', C.honey], ['#8a93cf', '#f3c4d4', '#fff3c4'],
];

function hills(p, w, y, amp, colour, o = {}) {
  let path = `M-10 ${y}`;
  const n = 4, step = (w + 20) / n;
  for (let i = 0; i < n; i++) {
    const x = -10 + step * i, a = amp * (0.5 + p.rnd());
    path += ` C${x + step * 0.3} ${y - a} ${x + step * 0.7} ${y - a} ${x + step} ${y + (p.rnd() - 0.5) * amp * 0.5}`;
  }
  p.wash(`${path} L${w + 10} ${p.h + 10} L-10 ${p.h + 10} Z`, colour, { body: 0.75, ...o });
}

const LANDS = {
  town: (p) => { for (let i = 0; i < 9; i++) house(p, 20 + i * 96 + p.rnd() * 20, 225 + p.rnd() * 26, 1.15 + p.rnd() * 0.3, [C.milk, C.sand, C.blush][i % 3], [C.brick, C.brick, C.plum, C.indigo][i % 4]); tower(p, 610, 95, 2.1, C.milk, C.brick); },
  wild: (p) => { for (let i = 0; i < 9; i++) (i % 3 ? tree : pine)(p, -40 + i * 108 + p.rnd() * 30, 150 + p.rnd() * 50, 1.6 + p.rnd() * 0.8, i % 2 ? C.leaf : C.teal); },
  castle: (p) => { castle(p, 440, 70, 2.9); pine(p, 20, 210, 1.5); pine(p, 780, 220, 1.4); tree(p, 120, 240, 1.2); },
  school: (p) => { castle(p, 410, 90, 2.6, C.milk, C.teal); p.within(590, 160, 0.7, () => p.form(oval(50, 50, 18), C.straw).ink('M50 50 L50 38 M50 50 L58 54', 2)); tree(p, 40, 180, 1.8); tree(p, 740, 200, 1.6, '#e58aa6'); tree(p, 150, 235, 1.1, '#e58aa6'); },
  shop: (p) => { house(p, 400, 60, 3.3, C.milk, C.brick); p.at(0, 0, 1).form(box(362, 214, 96, 44), C.honey).ink('M380 214 L388 190 M440 214 L436 190', 2).ink('M376 232 L444 232 M384 244 L432 244', 3); house(p, 60, 200, 1.5, C.sand, C.plum); house(p, 720, 210, 1.5, C.blush, C.indigo); },
  beyond: (p) => { p.at(0, 0, 1); for (const [x, y, r] of [[250, 250, 100], [560, 200, 130], [790, 290, 70]]) { p.form(`M${x - r} ${y} Q${x} ${y - r * 0.25} ${x + r} ${y} C${x + r * 0.6} ${y + r * 0.5} ${x + r * 0.2} ${y + r * 0.7} ${x} ${y + r} C${x - r * 0.2} ${y + r * 0.6} ${x - r * 0.7} ${y + r * 0.5} ${x - r} ${y} Z`, C.plum); p.wash(`M${x - r} ${y} Q${x} ${y - r * 0.28} ${x + r} ${y} Q${x} ${y + r * 0.3} ${x - r} ${y} Z`, C.leaf, { body: 0.9 }); } tower(p, 500, 60, 1.35, C.milk, C.indigo); tree(p, 205, 145, 1); p.within(700, 10, 1.2, MOTIFS.planet); },
  ruin: (p) => { p.within(420, 120, 2.2, MOTIFS.stones); p.within(120, 210, 1.2, MOTIFS.stones); tree(p, 690, 170, 1.7); pine(p, 20, 210, 1.4); },
  cave: (p) => { p.within(400, 60, 3, MOTIFS.cave); pine(p, 60, 190, 1.6); p.within(740, 230, 1.2, MOTIFS.cave); },
};
const LAND_OF = (t) => t.sub === 'places-towns-and-cities' || t.sub === 'world-how-society-is-set-up' ? 'town' : t.sub === 'places-wilderness' || t.sub === 'world-magic-and-nature' ? 'wild'
  : t.sub === 'places-castles-and-grand-houses' ? 'castle' : t.sub === 'places-schools' ? 'school' : t.sub === 'places-out-of-this-world' || t.sub === 'world-rules-of-being-an-outsider' ? 'beyond'
  : t.sub === 'world-history-and-lore' ? 'ruin' : t.sub === 'system-dungeons' ? 'cave' : 'shop';

// One storybook picture made of the six ingredients.
export function paintWorld(ix, mix) {
  const W = 900, H = 560, t = Object.fromEntries(Object.entries(mix).map(([k, id]) => [k, ix.byId.get(id)]));
  const seed = hash(Object.values(mix).join()), p = new Painter(W, H, seed);
  const [top, low, sun] = SKIES[seed % SKIES.length];
  p.wash('M26 30 Q440 12 876 26 Q890 200 878 400 L22 404 Q14 200 26 30 Z', top, { d: 0.95, fade: [20, 400], edge: 0.3 });
  p.wash('M24 180 Q440 170 880 180 L880 400 L22 400 Z', low, { d: 0.9, wet: 14 });
  p.wash(oval(690, 110, 74), sun, { body: 0.8, wet: 12, d: 0.6 }).wash(oval(690, 110, 42), sun, { body: 0.9, d: 0.8 });
  for (const [x, y, s] of [[330, 90, 1], [540, 150, 0.7], [800, 200, 0.8]]) p.wash(`M${x - 80 * s} ${y} C${x - 70 * s} ${y - 34 * s} ${x - 20 * s} ${y - 40 * s} ${x} ${y - 22 * s} C${x + 30 * s} ${y - 40 * s} ${x + 80 * s} ${y - 20 * s} ${x + 84 * s} ${y} Z`, '#ffffff', { body: 0.6, wet: 3 });
  hills(p, W, 330, 90, C.dusk, { d: 0.7 });
  hills(p, W, 380, 60, C.teal, { d: 0.55 });
  LANDS[LAND_OF(t.land)](p);
  p.at(0, 0, 1);
  hills(p, W, 420, 34, '#a9c274', { body: 0.95 });
  p.wash('M380 560 C420 500 520 470 470 424 L520 424 C590 470 560 510 600 560 Z', C.straw, { body: 0.8, d: 0.7 });
  hills(p, W, 520, 24, C.leaf, { body: 0.9 });
  p.within(70, 46, 1.45, MOTIFS[lookOf(t.crossing)]);
  p.wash(oval(262, 522, 96, 16), C.moss, { d: 0.6, wet: 4 }).wash(oval(668, 524, 100, 16), C.moss, { d: 0.6, wet: 4 });
  p.within(140, 285, 2.5, MOTIFS[heroLook(t.hero)]);
  p.within(545, 285, 2.5, MOTIFS[lookOf(t.company)], false);
  p.wash(oval(455, 318, 74), '#fff6d6', { body: 0.95, wet: 11, d: 0.5 });
  p.within(397, 260, 1.16, MOTIFS[lookOf(t.gift)]);
  p.within(412, 432, 1.1, MOTIFS[lookOf(t.turn)]);
  for (let i = 0; i < 26; i++) { const x = 30 + p.rnd() * 840, y = 508 + p.rnd() * 40; p.wash(oval(x, y, 3 + p.rnd() * 3), [C.rose, C.honey, '#ffffff', C.blush][i % 4], { body: 0.9 }); }
  return p.canvas();
}

const GROUNDS = {
  crossing: (p) => { p.wash('M-10 170 L410 130 L410 190 L-10 230 Z', C.stone, { body: 0.9 }).ink('M20 194 L70 189 M110 184 L160 179 M200 174 L250 169 M290 164 L340 159', 3, '#ffffff'); p.within(30, 80, 1.25, MOTIFS.truck); p.within(255, 40, 1.35, MOTIFS.door); },
  hero: (p) => { p.within(40, 78, 1.35, MOTIFS.human); p.within(140, 105, 1.1, MOTIFS.slime); p.within(245, 72, 1.4, MOTIFS.noble); },
  gift: (p) => { tree(p, 120, 14, 2); p.within(40, 120, 0.9, MOTIFS.potion); p.within(280, 90, 1.15, MOTIFS.relic); p.within(176, 40, 0.5, MOTIFS.ring); p.within(232, 70, 0.45, MOTIFS.bolt); p.within(140, 78, 0.45, MOTIFS.spell); },
  company: (p) => { house(p, 105, 0, 2, C.milk, C.brick); p.within(10, 100, 1.15, MOTIFS.elf); p.within(275, 105, 1.1, MOTIFS.wolf); },
  land: (p) => { castle(p, 130, 36, 1.55); pine(p, 15, 80, 1.3); tree(p, 300, 90, 1.2); },
  turn: (p) => { p.wash('M-10 150 C80 130 150 200 230 170 C300 150 350 180 410 160 L410 230 C340 240 290 215 220 232 C150 250 90 200 -10 220 Z', C.sky, { body: 0.95 }).ink('M40 176 Q60 170 80 180 M250 194 Q275 186 300 194', 2, C.indigo); p.within(60, 70, 1, MOTIFS.lantern); p.within(170, 100, 1, MOTIFS.heart); p.within(280, 80, 1.05, MOTIFS.letter); },
};
export function paintPlace(kind, i) {
  const p = new Painter(400, 260, 40 + i), [top, low] = SKIES[i];
  p.wash('M10 12 Q200 2 392 10 L388 180 L12 180 Z', top, { d: 0.9, fade: [0, 190] }).wash('M12 90 L390 90 L390 200 L12 200 Z', low, { wet: 10, d: 0.9 });
  hills(p, 400, 130, 50, C.dusk, { d: 0.6 });
  hills(p, 400, 178, 24, '#a9c274', { body: 0.95 });
  GROUNDS[kind](p);
  p.at(0, 0, 1);
  for (let j = 0; j < 12; j++) p.wash(oval(15 + p.rnd() * 370, 236 + p.rnd() * 18, 3), [C.rose, C.honey, '#ffffff'][j % 3], { body: 0.9 });
  return p.canvas();
}

// The cottage, 1400 by 620. The cauldron's mouth is at (700, 372) and stays empty: the brew is painted on its own.
export const MOUTH = { x: 700, y: 372, rx: 146, ry: 34 };
export function paintCottage() {
  const p = new Painter(1400, 620, 77);
  p.wash('M-20 -20 L1420 -20 L1420 500 L-20 500 Z', '#5d76b4', { d: 0.95, edge: 0 }).wash('M-20 200 L1420 200 L1420 520 L-20 520 Z', '#8a5a94', { d: 0.4, wet: 30 });
  p.wash(oval(700, 440, 330, 230), '#ffd98a', { body: 0.62, wet: 50, d: 0.9 });
  p.wash('M-20 486 L1420 486 L1420 640 L-20 640 Z', '#e9b04c', { body: 0.95, d: 0.85 });
  p.ink('M-10 486 L1410 486 M-10 528 L1410 530 M-10 578 L1410 574 M180 486 L120 620 M420 486 L390 620 M980 486 L1010 620 M1230 486 L1290 620', 2, C.bark, 0.6);
  p.form('M-20 -20 L1420 -20 L1420 30 Q700 22 -20 32 Z', C.bark).ink('M-10 8 Q400 2 800 10 M500 20 Q900 14 1410 18', 1.6);
  // Window on a hillside at dusk
  p.form('M120 460 L120 262 C120 172 380 172 380 262 L380 460 Z', C.bark);
  p.wash('M138 444 L138 264 C138 192 362 192 362 264 L362 444 Z', '#f0a3a0', { body: 1, d: 0.8 }).wash('M138 330 L138 264 C138 192 362 192 362 264 L362 330 Z', C.indigo, { d: 0.75, fade: [200, 330] });
  p.wash(oval(300, 266, 19), '#fff3c4', { body: 1, d: 0.6 }).wash(oval(332, 296, 9), C.blush, { body: 1 });
  p.wash('M138 390 C190 350 250 400 362 356 L362 444 L138 444 Z', C.teal, { body: 0.8 });
  castle(p, 172, 306, 0.72); pine(p, 288, 350, 0.75); pine(p, 316, 340, 0.85);
  p.at(0, 0, 1).form(box(245, 198, 9, 248), C.bark).form(box(138, 334, 224, 9), C.bark).form('M104 446 L396 446 L402 464 L98 464 Z', C.bark);
  p.within(330, 392, 0.62, MOTIFS.sprout);
  // A sleeping cat on the sill
  p.form('M128 448 C122 416 158 404 186 412 C216 412 236 430 230 448 Z', '#4a4562').form('M134 446 C124 440 126 422 138 420 L138 410 L147 419 L154 418 L161 408 L163 421 C172 430 168 446 156 448 Z', '#4a4562').ink('M137 434 Q141 437 145 434 M152 434 Q156 437 160 434', 1.4, '#ffe9b0').form('M228 440 C250 436 254 456 240 472 C236 478 230 474 234 468 C240 458 236 450 226 450 Z', '#4a4562');
  // Shelves
  for (const y of [276, 366, 456]) p.form(box(1016, y, 288, 11), C.bark);
  const jars = [C.rose, C.honey, C.teal, C.leaf, C.plum, C.brick, C.sky, C.straw];
  [[1030, 276], [1078, 276], [1126, 276], [1034, 366], [1186, 366], [1238, 366]].forEach(([x, y], i) => p.form(`M${x + 6} ${y - 46} L${x + 32} ${y - 46} C${x + 42} ${y - 38} ${x + 42} ${y - 8} ${x + 36} ${y} L${x + 2} ${y} C${x - 4} ${y - 8} ${x - 4} ${y - 38} ${x + 6} ${y - 46} Z`, C.milk).wash(`M${x - 1} ${y - 26} L${x + 39} ${y - 28} C${x + 41} ${y - 8} ${x + 38} ${y - 2} ${x + 35} ${y - 1} L${x + 3} ${y - 1} C${x - 2} ${y - 8} ${x - 2} ${y - 18} ${x - 1} ${y - 26} Z`, jars[i], { body: 0.6 }).form(box(x + 4, y - 55, 30, 10), C.bark));
  for (let i = 0; i < 7; i++) p.form(box(1182 + i * 16, 276 - 58 - (i * 37) % 18, 15, 58 + (i * 37) % 18), jars[(i * 3) % 8]);
  p.within(1088, 286, 0.8, MOTIFS.lantern);
  for (let i = 0; i < 6; i++) p.form(box(1030 + i * 17, 456 - 50 - (i * 23) % 16, 16, 50 + (i * 23) % 16), jars[(i * 5 + 1) % 8]);
  p.within(1160, 388, 0.7, MOTIFS.potion); p.within(1232, 392, 0.66, MOTIFS.relic);
  // Herbs
  for (const [x, c] of [[60, C.leaf], [452, C.plum], [946, C.rose], [1350, C.leaf]]) { p.ink(`M${x} 26 L${x} 72`, 2); for (let i = 0; i < 7; i++) { const a = (i - 3) * 7; p.wash(`M${x} 70 C${x + a} 90 ${x + a * 1.6 - 5} 124 ${x + a * 1.7} 148 C${x + a * 1.6 + 7} 124 ${x + a + 5} 90 ${x} 70 Z`, c, { body: 0.7 }); } p.form(box(x - 7, 66, 14, 8), C.brick); }
  // Fire, then the cauldron in front of it
  for (const [x, h, c] of [[600, 96, C.brick], [660, 120, C.honey], [735, 124, C.brick], [800, 100, C.honey], [700, 90, C.rose]]) p.wash(`M${x - 34} 582 C${x - 48} ${570 - h * 0.4} ${x - 6} ${560 - h * 0.6} ${x + 4} ${580 - h} C${x + 10} ${560 - h * 0.5} ${x + 48} ${570 - h * 0.4} ${x + 34} 582 Z`, c, { body: 0.75 });
  p.form('M560 570 L830 588 L826 604 L556 588 Z', C.bark).form('M570 594 L836 566 L842 580 L574 608 Z', C.bark);
  p.form('M588 540 L574 586 L590 588 L608 548 Z', C.night).form('M812 540 L826 586 L810 588 L792 548 Z', C.night);
  p.form('M548 372 C520 470 590 566 700 566 C810 566 880 470 852 372 Z', '#454a7c', { d: 1.05 });
  p.wash('M760 384 C800 470 760 540 690 564 C810 570 880 470 852 372 Z', C.night, { d: 0.7 }).wash('M574 410 C570 450 586 490 610 516 C594 480 590 440 596 410 Z', '#ffffff', { body: 0.4, wet: 3 });
  p.wash('M610 552 Q700 590 790 552 Q700 572 610 552 Z', C.honey, { body: 0.5, wet: 3 });
  p.form(oval(700, 372, 164, 44), '#565c94').form(oval(700, 372, 146, 34), C.night);
  p.form('M540 392 C500 392 500 440 542 436 L540 426 C518 428 518 404 542 404 Z', C.night).form('M860 392 C900 392 900 440 858 436 L860 426 C882 428 882 404 858 404 Z', C.night);
  p.within(664, 440, 0.72, (q) => q.ink('M50 14 L79.500 65 L20.500 65 Z', 2.4, '#f5dc8c').wash(star(50, 48, 17), C.straw, { body: 0.75 }));
  return p.canvas();
}

const BREW = { crossing: C.sky, hero: C.rose, gift: C.honey, company: C.leaf, land: C.teal, turn: C.plum };
export function paintBrew(ix, pot) {
  const p = new Painter(300, 76, 5), ids = Object.entries(pot).filter(([, x]) => x);
  p.wash(oval(150, 38, 144, 33), ids.length ? BREW[ids[0][0]] : '#7fc7c0', { d: 0.9 });
  ids.forEach(([k, x], i) => { const h = hash(x.id); p.wash(oval(60 + (h % 180), 26 + ((h >>> 8) % 24), 44 + (i * 7) % 20, 13), BREW[k], { body: 0.6, wet: 5, d: 0.95 }); });
  p.ink(`M70 34 Q110 20 150 34 Q190 48 232 34 M100 52 Q140 42 176 54`, 2.4, '#ffffff');
  return p.canvas();
}
