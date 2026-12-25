// The things that get painted. Each motif fills a box of 100 by 100 units, standing on y = 96.
import { box, oval, star } from './paint.js';

export const C = {
  indigo: '#3b4a8c', dusk: '#7d86c4', sky: '#8fc0e0', teal: '#2f8f95', leaf: '#6f9c4a', moss: '#48703f', honey: '#f2b63c', straw: '#f5dc8c',
  rose: '#d9476f', blush: '#f3b2b8', plum: '#7a3f78', brick: '#c2573b', bark: '#85583c', sand: '#e3c79a', stone: '#9a9bad', night: '#2d3160', skin: '#f7cfae', milk: '#f1ece2', ink: '#3a2f4a',
};
const HAIR = ['#4a3728', '#33323f', '#e0a53a', '#c4533c', '#a9b4cf', '#e58aa6', '#5b79b8', '#7a4a86'];
const CLOTH = [C.indigo, C.rose, C.teal, C.moss, C.plum, C.brick, '#4d6fb0', '#b98a2f'];
const any = (p, list) => list[Math.floor(p.rnd() * list.length)];

function person(p, o = {}) {
  const hair = o.hair ?? any(p, HAIR), cloth = o.cloth ?? any(p, CLOTH);
  if (o.wings) p.form('M44 52 C20 26 4 30 2 44 C10 48 8 58 14 64 C24 62 34 62 44 60 Z', o.wings).form('M56 52 C80 26 96 30 98 44 C90 48 92 58 86 64 C76 62 66 62 56 60 Z', o.wings);
  if (o.long || o.dress) p.form('M34 24 C26 40 26 56 30 66 L70 66 C74 56 74 40 66 24 Z', hair);
  if (!o.dress) p.form('M41 78 L40 95 L48 95 L49 78 Z', C.bark).form('M51 78 L52 95 L60 95 L59 78 Z', C.bark);
  if (o.tail) p.form('M64 76 C84 82 88 66 82 56 C92 64 92 88 66 86 Z', hair);
  p.form(o.dress ? 'M50 46 C40 48 37 60 24 95 Q50 100 76 95 C63 60 60 48 50 46 Z' : 'M50 45 C38 47 33 62 29 83 Q50 89 71 83 C67 62 62 47 50 45 Z', cloth);
  p.wash('M54 48 C62 54 66 66 69 82 Q60 86 55 86 Z', C.night, { d: 0.32, edge: 0.1 });
  if (o.dress) p.wash('M30 80 Q50 88 70 80 L76 95 Q50 100 24 95 Z', C.honey, { d: 0.4 });
  if (o.beard) p.form('M37 32 C38 58 46 64 50 66 C54 64 62 58 63 32 Z', C.milk);
  if (o.ears === 'elf') p.form('M36 28 L20 21 L35 36 Z', C.skin).form('M64 28 L80 21 L65 36 Z', C.skin);
  p.form(oval(50, 29, 15, 15.5), o.skin ?? C.skin);
  if (!o.bald) p.form('M34 31 C31 8 69 8 66 31 C62 25 59 22 56 20 C52 26 42 26 34 31 Z', hair);
  if (o.ears === 'cat') p.form('M35 19 L34 3 L46 13 Z', hair).form('M65 19 L66 3 L54 13 Z', hair);
  if (o.horns) p.form('M37 17 C29 13 27 5 30 0 C32 7 38 9 43 12 Z', C.plum).form('M63 17 C71 13 73 5 70 0 C68 7 62 9 57 12 Z', C.plum);
  if (o.crown) p.form('M37 15 L35 1 L43 8 L50 0 L57 8 L65 1 L63 15 Q50 11 37 15 Z', C.honey);
  if (o.hat) p.form('M22 21 Q50 9 78 21 Q50 27 22 21 Z', cloth).form('M36 17 C42 2 50 -8 66 -10 C60 -4 62 8 64 17 Q50 13 36 17 Z', cloth);
  if (o.beard) p.ink('M42 40 Q50 36 58 40', 1.4);
  p.wash(oval(44, 31, 1.7, 2.3), C.ink, { d: 1.1 }).wash(oval(56, 31, 1.7, 2.3), C.ink, { d: 1.1 });
  p.wash(oval(40, 36, 3, 2), C.rose, { d: 0.35, wet: 0.6 }).wash(oval(60, 36, 3, 2), C.rose, { d: 0.35, wet: 0.6 }).ink('M47 37 Q50 39.5 53 37', 1);
  if (o.sword) p.form('M80 30 L84 26 L88 30 L87 74 L81 74 Z', C.stone).form(box(75, 73, 18, 4), C.honey).form(box(82, 77, 4, 11), C.bark);
}

const tree = (p, x, y, s, colour) => p.within(x, y, s, () => p.form(box(46, 62, 8, 34), C.bark).form('M50 4 C28 4 26 24 30 28 C12 30 14 58 34 60 C40 70 62 70 68 60 C88 58 88 32 70 28 C74 16 66 4 50 4 Z', colour ?? C.leaf).wash('M52 30 C66 30 80 40 72 56 C62 66 44 66 38 60 C56 58 60 44 52 30 Z', C.moss, { d: 0.45 }));
const pine = (p, x, y, s, colour) => p.within(x, y, s, () => p.form(box(46, 80, 8, 16), C.bark).form('M50 2 L68 34 L60 34 L78 60 L66 60 L86 84 L14 84 L34 60 L22 60 L40 34 L32 34 Z', colour ?? C.moss));
const house = (p, x, y, s, wall, roof) => p.within(x, y, s, () => p.form(box(22, 48, 56, 48), wall).wash(box(56, 48, 22, 48), C.dusk, { d: 0.25 }).form(box(62, 14, 9, 22), C.stone).form('M50 12 L90 52 L10 52 Z', roof).form('M42 96 L42 74 C42 64 58 64 58 74 L58 96 Z', C.bark).form(box(27, 58, 11, 12), C.honey).form(box(63, 58, 11, 12), C.honey));
const tower = (p, x, y, s, wall = C.sand, roof = C.indigo) => p.within(x, y, s, () => p.form(box(36, 34, 28, 62), wall).wash(box(53, 34, 11, 62), C.dusk, { d: 0.35 }).form('M50 -2 L72 36 L28 36 Z', roof).form('M46 60 L46 50 C46 45 54 45 54 50 L54 60 Z', C.night).ink('M50 -2 L50 -14', 1.4).form('M50 -14 L66 -10 L50 -5 Z', C.rose));
const castle = (p, x, y, s, wall = C.sand, roof = C.indigo) => p.within(x, y, s, () => {
  tower(p, 0, 0, 0.98, wall, roof); tower(p, -25, 24, 0.75, wall, roof); tower(p, 50, 24, 0.75, wall, roof);
  p.form('M16 96 L16 62 L24 62 L24 67 L32 67 L32 62 L40 62 L40 67 L48 67 L48 62 L56 62 L56 67 L64 67 L64 62 L72 62 L72 67 L80 67 L80 62 L86 62 L86 96 Z', wall).form('M40 96 L40 82 C40 70 60 70 60 82 L60 96 Z', C.bark);
});

export const MOTIFS = {
  // Crossings
  truck: (p) => p.form('M4 34 L58 34 L58 80 L4 80 Z', C.milk).wash('M4 58 L58 58 L58 66 L4 66 Z', C.rose).form('M58 46 L78 46 Q92 58 94 66 L94 80 L58 80 Z', C.sky).form('M66 52 L77 52 L86 65 L66 65 Z', C.milk).form(oval(24, 82, 11), C.night).form(oval(76, 82, 11), C.night).form(oval(24, 82, 4), C.stone).form(oval(76, 82, 4), C.stone).wash('M94 68 L100 62 L100 80 L94 76 Z', C.honey, { wet: 1 }),
  comet: (p) => p.wash('M8 8 C30 16 48 30 60 48 L46 60 C36 38 22 22 8 8 Z', C.sky, { wet: 1, d: 0.9 }).wash('M22 6 C44 18 58 32 66 50 L54 56 C46 36 36 18 22 6 Z', C.blush, { d: 0.8 }).form(star(62, 62, 26), C.honey).speckle(34, 40, 28, C.honey, 9),
  circle: (p) => { p.wash(oval(50, 72, 46, 20), C.sky, { wet: 2, d: 0.7 }); p.ink(oval(50, 72, 44, 18), 2.4, C.teal).ink(oval(50, 72, 34, 13), 1.6, C.teal).ink('M50 57 L78 77 L20 68 L80 67 L22 77 Z', 1.6, C.rose); for (const x of [18, 34, 50, 66, 82]) p.wash(`M${x - 3} 70 L${x - 1} ${26 - Math.abs(50 - x) * -0.3} L${x + 1} 26 L${x + 3} 70 Z`, C.honey, { d: 0.6, fade: [70, 24] }); },
  door: (p) => p.wash(oval(50, 54, 44, 44), C.straw, { wet: 4, d: 0.9 }).form('M22 96 L22 38 C22 2 78 2 78 38 L78 96 Z', C.stone).form('M31 96 L31 40 C31 14 69 14 69 40 L69 96 Z', C.sky).wash('M31 96 L31 74 Q50 62 69 78 L69 96 Z', C.leaf).form(oval(57, 40, 6), C.straw).form('M31 96 L31 40 C31 28 36 23 42 22 L42 100 Z', C.brick).wash(oval(39, 64, 2), C.honey, { body: 0.9 }),
  screen: (p) => p.form('M10 18 Q50 12 90 18 L90 70 Q50 74 10 70 Z', C.night).form('M16 24 Q50 19 84 24 L84 64 Q50 67 16 64 Z', C.sky).wash('M16 56 Q32 44 48 54 Q66 42 84 54 L84 64 Q50 67 16 64 Z', C.leaf).form(oval(64, 34, 5), C.honey).form('M42 72 L58 72 L64 90 L36 90 Z', C.stone).form('M24 90 L76 90 L80 96 L20 96 Z', C.stone),
  book: (p) => p.form('M50 34 C38 22 20 22 6 28 L6 84 C20 78 38 78 50 90 C62 78 80 78 94 84 L94 28 C80 22 62 22 50 34 Z', C.plum).form('M50 32 C40 22 24 20 11 25 L11 77 C24 72 40 74 50 84 Z', C.milk).form('M50 32 C60 22 76 20 89 25 L89 77 C76 72 60 74 50 84 Z', C.milk).ink('M18 36 Q32 32 43 40 M18 46 Q32 42 43 50 M18 56 Q32 52 43 60', 1.2).wash('M57 66 C62 46 78 40 83 62 Q70 60 57 66 Z', C.teal).wash(oval(74, 38, 5), C.honey),
  cloud: (p) => p.wash('M4 74 C-2 58 14 52 20 56 C20 38 44 34 50 48 C60 36 84 42 80 58 C98 56 102 78 86 80 L16 80 Q6 80 4 74 Z', C.sky, { body: 0.8, d: 0.5 }).form(box(30, 46, 40, 6), C.bark).form(box(34, 52, 5, 26), C.bark).form(box(61, 52, 5, 26), C.bark).form('M40 24 L60 24 L60 46 L40 46 Z', C.milk).ink('M44 30 L56 30 M44 35 L56 35 M44 40 L52 40', 1.1).wash(oval(50, 12, 12, 4), C.honey, { d: 0.9 }).ink(oval(50, 12, 12, 4), 1.4),
  moons: (p) => p.wash(oval(42, 44, 40), C.straw, { wet: 5, d: 0.7 }).form(oval(40, 46, 27), C.straw).wash(oval(33, 40, 6), C.sand, { d: 0.7 }).wash(oval(48, 56, 8, 6), C.sand, { d: 0.7 }).form(oval(80, 26, 12), C.blush).speckle(70, 70, 24, C.dusk, 8),
  // People
  human: (p) => person(p, { sword: p.rnd() < 0.5 }),
  scholar: (p) => person(p, { hat: true }),
  noble: (p) => person(p, { dress: true }),
  royal: (p) => person(p, { crown: true, cloth: C.rose, dress: p.rnd() < 0.5 }),
  elf: (p) => person(p, { ears: 'elf', long: true, hair: any(p, ['#e8c35a', '#a9b4cf', '#8db27a']), cloth: any(p, [C.moss, C.teal]) }),
  beast: (p) => person(p, { ears: 'cat', tail: true }),
  demon: (p) => person(p, { horns: true, cloth: C.night, hair: any(p, ['#a9b4cf', '#c4533c', '#33323f']) }),
  angel: (p) => person(p, { wings: C.milk, cloth: C.straw, long: true }),
  elder: (p) => person(p, { beard: true, hat: true, hair: '#a9b4cf' }),
  family: (p) => p.within(-10, 0, 0.95, () => person(p, { dress: true })).within(48, 40, 0.58, () => person(p)),
  villager: (p) => person(p, { cloth: any(p, [C.brick, '#b98a2f', C.moss]) }),
  // Creatures
  slime: (p) => p.wash(oval(50, 95, 42, 5), C.dusk, { wet: 2, d: 0.6 }).form('M8 82 C8 50 32 34 48 26 C54 34 92 48 92 82 C92 98 8 98 8 82 Z', C.sky).wash('M58 40 C78 52 88 66 84 88 Q66 94 50 93 C74 84 74 60 58 40 Z', C.indigo, { d: 0.4 }).wash(oval(30, 58, 6, 9), '#ffffff', { body: 0.85 }).wash(oval(38, 72, 3, 4.5), C.ink, { d: 1.1 }).wash(oval(62, 72, 3, 4.5), C.ink, { d: 1.1 }).ink('M44 80 Q50 85 56 80', 1.6),
  wolf: (p) => p.form('M74 70 C98 72 98 46 88 36 C108 48 104 88 74 86 Z', C.stone).form('M30 54 C40 44 72 46 78 62 L80 96 L69 96 L67 82 L45 82 L43 96 L32 96 Z', C.milk).wash('M44 66 C60 76 74 70 79 70 L80 96 L69 96 L67 82 L45 82 Z', C.dusk, { d: 0.5 }).form('M10 44 C10 28 22 20 34 20 C48 20 56 32 54 46 C52 60 42 66 32 66 C22 66 20 60 6 58 C4 52 6 46 10 44 Z', C.milk).form('M22 24 L20 2 L35 18 Z', C.stone).form('M40 20 L52 4 L53 28 Z', C.stone).wash(oval(27, 40, 2.4, 3), C.ink, { d: 1.1 }).wash(oval(7, 52, 4, 3), C.ink, { d: 1.1 }).ink('M12 58 Q20 62 27 56', 1.3),
  dragon: (p) => p.form('M50 44 C56 16 78 4 98 6 C90 16 94 22 86 28 C90 36 80 38 78 46 C70 46 62 50 56 58 Z', C.blush).form('M36 58 C54 46 80 54 82 72 C84 82 92 86 100 82 C94 98 76 98 68 90 L66 96 L56 96 L54 88 L42 88 L40 96 L30 96 L30 76 Z', C.brick).wash('M38 74 C50 82 66 82 78 72 C80 84 70 90 56 88 L38 88 Z', C.honey, { d: 0.7 }).form('M32 82 C24 68 28 54 32 46 C20 50 6 48 2 40 C4 28 18 22 32 24 L42 12 L42 28 C56 36 50 62 44 74 Z', C.brick).wash(oval(27, 34, 2.4, 3), C.ink, { d: 1.1 }).ink('M6 42 Q16 44 24 41', 1.3),
  monster: (p) => p.form('M18 96 C10 64 18 40 28 32 L20 10 L40 24 Q50 20 60 24 L80 10 L72 32 C84 42 90 66 82 96 Z', C.moss).wash('M56 24 C80 40 88 66 82 96 L60 96 C74 72 70 44 56 24 Z', C.night, { d: 0.35 }).form(oval(39, 46, 7), C.straw).form(oval(61, 46, 7), C.straw).wash(oval(40, 47, 2.5, 4), C.ink, { d: 1.1 }).wash(oval(60, 47, 2.5, 4), C.ink, { d: 1.1 }).form('M32 64 Q50 74 68 64 L62 78 Q50 84 38 78 Z', C.rose).form('M38 66 L42 75 L45 68 Z', C.milk).form('M62 66 L58 75 L55 68 Z', C.milk),
  // Gifts
  bolt: (p) => p.wash(oval(50, 50, 42), C.straw, { wet: 5, d: 0.9 }).form('M58 2 L22 56 L46 56 L36 98 L80 38 L54 38 Z', C.honey).wash('M58 2 L54 38 L80 38 L36 98 L46 56 L52 48 Z', C.brick, { d: 0.3 }).speckle(50, 50, 48, C.rose, 8),
  spell: (p) => p.wash(oval(50, 50, 46), C.dusk, { wet: 4, d: 0.6 }).ink(oval(50, 50, 43), 2.4, C.indigo).ink(oval(50, 50, 34), 1.5, C.indigo).ink('M50 16 L79.500 67 L20.500 67 Z M50 84 L20.500 33 L79.500 33 Z', 1.8, C.rose).form(star(50, 50, 13, 4), C.honey),
  window: (p) => p.form('M10 16 L90 12 L92 84 L8 86 Z', C.sky).wash('M10 16 L90 12 L90 26 L10 29 Z', C.indigo).ink('M18 40 L48 39 M18 51 L42 50 M18 62 L46 61 M18 73 L38 72', 2).form(box(54, 36, 30, 6), C.rose, { pen: 0.8 }).form(box(54, 47, 22, 6), C.honey, { pen: 0.8 }).form(box(54, 58, 28, 6), C.leaf, { pen: 0.8 }).form(box(54, 69, 16, 6), C.plum, { pen: 0.8 }),
  sword: (p) => p.wash(oval(50, 46, 34, 46), C.straw, { wet: 5, d: 0.6 }).form('M50 0 L58 12 L57 66 L43 66 L42 12 Z', C.stone).wash('M50 0 L58 12 L57 66 L50 66 Z', C.indigo, { d: 0.4 }).form('M26 64 Q50 72 74 64 L74 71 Q50 79 26 71 Z', C.honey).form(box(46, 74, 8, 16), C.bark).form(oval(50, 93, 5), C.rose),
  aura: (p) => p.wash('M50 0 C62 24 92 36 84 70 C80 90 62 98 50 98 C38 98 20 90 16 70 C8 40 34 30 50 0 Z', C.rose, { d: 0.8 }).wash('M52 26 C58 44 76 52 70 74 C66 88 58 92 50 92 C42 92 34 88 32 76 C28 56 48 48 52 26 Z', C.honey, { body: 0.7 }).ink('M50 0 C62 24 92 36 84 70 C80 90 62 98 50 98 C38 98 20 90 16 70 C8 40 34 30 50 0 Z', 1.4),
  cloak: (p) => p.form('M50 10 C36 10 32 20 30 28 C14 40 14 70 10 92 Q50 104 90 92 C86 70 86 40 70 28 C68 20 64 10 50 10 Z', C.teal).wash('M56 12 C74 22 84 50 90 92 Q74 98 62 98 C68 60 66 34 56 12 Z', C.night, { d: 0.4 }).form('M50 20 C42 20 40 28 40 34 Q50 42 60 34 C60 28 58 20 50 20 Z', C.night).form(oval(50, 45, 5), C.honey).ink('M50 50 L50 96 M34 48 Q28 70 28 92 M68 50 Q72 70 73 92', 1.2),
  potion: (p) => p.wash(oval(50, 66, 40, 34), C.blush, { wet: 4, d: 0.7 }).form('M42 14 L58 14 L58 40 C80 48 84 92 66 96 L34 96 C16 92 20 48 42 40 Z', C.milk).form('M26 64 Q38 58 50 64 Q62 70 74 63 C78 80 74 92 65 95 L35 95 C26 92 22 80 26 64 Z', C.rose).form(box(39, 5, 22, 11), C.bark).wash(oval(42, 78, 4), C.milk, { body: 0.6 }).wash(oval(58, 84, 3), C.milk, { body: 0.6 }),
  relic: (p) => p.form('M20 50 L80 50 L84 94 L16 94 Z', C.bark).form('M18 50 C18 24 82 24 82 50 Z', C.brick).wash('M22 46 Q50 34 78 46 L78 54 L22 54 Z', C.honey, { body: 0.8 }).form(box(43, 48, 14, 16), C.honey).wash(oval(50, 56, 2.5, 3.5), C.ink, { d: 1.1 }).speckle(50, 24, 26, C.honey, 8),
  ship: (p) => p.form('M12 34 C12 8 88 8 88 34 C88 54 12 54 12 34 Z', C.rose).wash('M38 15 C30 28 32 42 40 48 L60 48 C68 40 70 26 62 15 Z', C.straw, { body: 0.85 }).ink('M24 48 L30 72 M76 48 L70 72 M50 50 L50 72', 1.3).form('M20 70 L80 70 L72 92 L30 92 Z', C.bark).form('M80 74 L96 66 L96 88 L78 82 Z', C.sky).wash(oval(40, 80, 3.5), C.honey, { body: 0.8 }).wash(oval(54, 80, 3.5), C.honey, { body: 0.8 }),
  ring: (p) => p.wash(oval(50, 52, 42), C.blush, { wet: 5, d: 0.6 }).form(`${oval(50, 62, 32)} ${oval(50, 62, 22)}`, C.honey).form('M50 4 L70 18 L62 36 L38 36 L30 18 Z', C.teal).ink('M30 18 L70 18 M42 18 L50 36 L58 18', 1.1),
  hammer: (p) => p.form('M46 34 L56 34 L58 96 L44 96 Z', C.bark).form('M18 10 L72 10 Q86 14 90 26 L72 38 L18 38 Z', C.stone).wash('M18 26 L84 26 L72 38 L18 38 Z', C.night, { d: 0.4 }).ink('M44 80 L58 80 M44 86 L58 86', 1.2),
  // Turns
  pot: (p) => p.wash('M36 30 C26 18 42 14 36 0 C52 12 40 20 48 30 Z', C.dusk, { d: 0.5, wet: 1 }).wash('M58 30 C50 20 64 14 60 4 C72 14 62 20 68 30 Z', C.dusk, { d: 0.5, wet: 1 }).form('M12 44 L88 44 C90 80 78 96 50 96 C22 96 10 80 12 44 Z', C.teal).form(oval(50, 44, 39, 9), C.honey).wash(oval(38, 43, 5, 3), C.brick, { body: 0.8 }).wash(oval(58, 46, 6, 3), C.leaf, { body: 0.8 }).wash('M60 54 L86 50 C86 80 74 94 56 95 C70 84 68 66 60 54 Z', C.night, { d: 0.4 }),
  lantern: (p) => p.wash(oval(50, 52, 46), C.straw, { wet: 5, d: 1 }).ink('M50 0 L50 18', 1.6).form(box(36, 16, 28, 7), C.bark).form('M34 23 C10 36 10 72 34 84 L66 84 C90 72 90 36 66 23 Z', C.brick).wash('M44 23 C34 40 34 68 44 84 L56 84 C66 68 66 40 56 23 Z', C.honey, { body: 0.7 }).form(box(36, 84, 28, 6), C.bark).ink('M50 90 L50 100', 2.4, C.rose),
  heart: (p) => p.wash(oval(50, 50, 44), C.blush, { wet: 5, d: 0.8 }).form('M50 90 C14 62 4 44 10 28 C18 8 42 12 50 30 C58 12 82 8 90 28 C96 44 86 62 50 90 Z', C.rose).wash('M66 18 C92 22 92 50 50 90 C72 58 80 40 66 18 Z', C.plum, { d: 0.45 }).wash(oval(27, 34, 6, 8), '#ffffff', { body: 0.7 }),
  letter: (p) => p.form('M10 28 L90 22 L92 78 L12 84 Z', C.milk).form('M10 28 L52 58 L90 22 Z', C.sand).form(oval(52, 56, 10), C.rose).ink('M12 84 L42 52 M92 78 L62 50', 1.2),
  banner: (p) => p.form(box(18, 2, 5, 94), C.bark).form('M23 8 Q50 0 84 12 L72 32 L88 54 Q52 42 23 52 Z', C.rose).wash('M54 6 Q70 7 84 12 L72 32 L88 54 Q72 48 54 46 Z', C.plum, { d: 0.35 }).form(star(48, 28, 11), C.honey),
  crossed: (p) => p.form('M10 6 L22 10 L72 74 L64 80 L12 18 Z', C.stone).form('M90 6 L78 10 L28 74 L36 80 L88 18 Z', C.sky).form('M54 82 L76 62 L82 68 L60 88 Z', C.honey).form('M46 82 L24 62 L18 68 L40 88 Z', C.honey).form('M72 78 L78 72 L92 90 L86 96 Z', C.bark).form('M28 78 L22 72 L8 90 L14 96 Z', C.bark),
  rose: (p) => p.wash('M48 50 C52 66 48 82 50 98 L54 98 C54 82 57 66 52 50 Z', C.moss).form('M52 76 C62 60 80 60 86 66 C78 80 64 84 52 76 Z', C.leaf).form('M50 84 C38 70 22 74 16 80 C26 92 40 94 50 84 Z', C.leaf).form('M50 58 C26 60 18 40 24 24 C30 10 44 4 52 8 C68 2 82 18 78 34 C78 50 64 58 50 58 Z', C.rose).ink('M50 46 C38 44 36 28 48 24 C60 22 64 34 56 38 C50 40 48 34 52 32 M30 24 C28 40 38 50 50 52 M72 20 C74 36 68 46 58 50', 1.4),
  scroll: (p) => p.form('M22 14 L80 14 C74 34 74 64 80 86 L22 86 C28 64 28 34 22 14 Z', C.sand).form('M16 8 L86 8 C92 8 92 20 86 20 L16 20 C10 20 10 8 16 8 Z', C.brick).form('M16 80 L86 80 C92 80 92 92 86 92 L16 92 C10 92 10 80 16 80 Z', C.brick).ink('M36 32 L66 32 M36 42 L66 42 M36 52 L60 52', 1.4).form(star(60, 66, 8), C.rose),
  sprout: (p) => p.form('M14 96 C16 74 38 70 50 72 C66 70 86 76 88 96 Z', C.bark).wash('M48 74 C50 60 48 50 50 38 L54 38 C54 50 54 62 53 74 Z', C.moss).form('M51 44 C34 44 20 32 18 14 C38 12 52 24 51 44 Z', C.leaf).form('M53 40 C56 20 70 8 90 10 C88 32 74 42 53 40 Z', C.leaf).form(oval(74, 86, 6, 5), C.brick).form(oval(30, 88, 5, 4), C.honey),
  coins: (p) => { for (const [x, y] of [[30, 86], [30, 76], [66, 86], [66, 76], [66, 66], [66, 56], [48, 90]]) p.form(oval(x, y, 21, 8), C.honey); p.wash(oval(66, 56, 11, 4), C.brick, { d: 0.5 }).form('M40 6 L58 6 L54 16 C72 24 74 46 60 50 L36 50 C22 46 26 24 44 16 Z', C.sand).form(box(41, 14, 16, 5), C.rose); },
  mask: (p) => p.form('M12 14 C30 22 42 22 58 14 C62 50 54 76 36 80 C16 74 10 46 12 14 Z', C.milk).ink('M22 38 Q28 32 33 38 M41 38 Q46 32 51 38 M26 54 Q37 68 48 54', 2).form('M46 32 C62 38 74 38 90 30 C94 66 88 90 70 96 C52 90 44 66 46 32 Z', C.dusk).ink('M56 56 Q61 61 66 56 M74 56 Q79 61 84 56 M60 78 Q70 68 80 78', 2),
  sunset: (p) => p.form(oval(50, 50, 34), C.honey).wash('M0 62 C24 50 40 58 56 66 C74 56 90 58 100 64 L100 96 L0 96 Z', C.leaf, { body: 0.95 }).wash('M44 96 C52 84 44 76 54 66 L58 66 C54 78 66 84 64 96 Z', C.straw, { body: 0.95 }).ink('M14 26 Q19 20 23 26 Q27 20 32 26 M72 14 Q76 9 79 14 Q83 9 87 14', 1.4),
  house: (p) => house(p, 0, 0, 1, C.milk, C.brick),
  castle: (p) => castle(p, 12, 12, 0.8),
  tree: (p) => tree(p, 0, 0, 1),
  tower: (p) => tower(p, 0, 12, 0.88),
  planet: (p) => p.speckle(50, 50, 48, C.night, 12).form(oval(50, 50, 28), C.plum).wash('M24 42 Q50 52 76 40 L78 52 Q50 64 23 54 Z', C.blush, { d: 0.9 }).ink('M18 62 C-10 82 40 74 74 46 C104 20 90 18 74 28', 3, C.honey),
  stones: (p) => p.form('M10 96 L14 30 L32 26 L34 96 Z', C.stone).form('M66 96 L68 28 L86 32 L90 96 Z', C.stone).form('M4 28 L96 22 L94 8 L6 12 Z', C.stone).wash('M22 28 L32 26 L34 96 L24 96 Z M78 30 L86 32 L90 96 L80 96 Z', C.night, { d: 0.4 }).form(star(50, 58, 13, 4), C.honey),
  cave: (p) => p.form('M4 96 C4 50 24 10 52 8 C82 10 96 54 96 96 Z', C.stone).form('M24 96 C24 60 38 40 52 40 C66 40 78 62 78 96 Z', C.night).form('M34 96 L40 72 L48 96 Z', C.sky).form('M52 96 L60 64 L70 96 Z', C.blush),
};

// The picture for each part of the catalogue.
export const LOOK = {
  'arrival-killed-by-traffic': 'truck', 'arrival-other-ways-to-die': 'comet', 'arrival-summoned': 'circle', 'arrival-doors-wells-and-mirrors': 'door', 'arrival-into-the-game': 'screen', 'arrival-into-the-story': 'book', 'arrival-the-place-between': 'cloud', 'arrival-first-five-minutes': 'moons',
  'heroes-who-you-were-on-earth': 'human', 'heroes-personality': 'human', 'heroes-roles-in-the-prophecy': 'royal', 'heroes-how-strong-you-start': 'human',
  'bodies-reborn-as-a-monster': 'slime', 'bodies-reborn-as-an-object': 'sword', 'bodies-reborn-as-somebody-awful': 'demon', 'bodies-reborn-as-somebody-minor': 'villager', 'bodies-changed-body-same-person': 'noble',
  'looks-hair': 'elf', 'looks-eyes-and-faces': 'mask', 'looks-outfits': 'cloak', 'looks-accessories-and-marks': 'ring', 'looks-body-types-and-silhouettes': 'human', 'villainess-starting-positions': 'noble',
  'powers-signature-cheats': 'bolt', 'powers-magic': 'spell', 'powers-combat-style': 'crossed', 'powers-forbidden-and-second-forms': 'aura',
  'system-windows-and-numbers': 'window', 'system-levels-and-growth': 'bolt', 'system-classes-nobody-respects': 'hammer', 'system-the-adventurers-guild': 'house', 'system-dungeons': 'cave',
  'items-weapons': 'sword', 'items-armour-and-clothing': 'cloak', 'items-consumables': 'potion', 'items-artefacts': 'relic', 'items-vehicles-and-homes': 'ship',
  'companions-love-interests': 'elf', 'companions-party-members': 'human', 'companions-animal-companions': 'wolf', 'companions-found-family': 'family', 'companions-followers-and-staff': 'villager',
  'villains-demon-lords': 'demon', 'villains-bad-heroes': 'human', 'villains-rotten-nobles': 'royal', 'villains-rivals-and-recurring-pests': 'scholar', 'villains-the-people-behind-it': 'angel',
  'locals-guild-and-town': 'villager', 'locals-royals-who-are-fine-actually': 'royal', 'locals-teachers-and-mentors': 'elder', 'locals-ordinary-people-big-reactions': 'villager',
  'creatures-peoples-of-the-realm': 'beast', 'creatures-low-level-monsters': 'slime', 'creatures-mid-bosses': 'monster', 'creatures-legends': 'dragon',
  'villainess-dukes-and-other-leading-men': 'royal', 'villainess-heroines-and-rivals': 'noble', 'villainess-children-and-family': 'family',
  'places-towns-and-cities': 'house', 'places-wilderness': 'tree', 'places-castles-and-grand-houses': 'castle', 'places-schools': 'tower', 'places-shops-inns-and-eateries': 'house', 'places-out-of-this-world': 'planet',
  'world-how-society-is-set-up': 'scroll', 'world-magic-and-nature': 'tree', 'world-history-and-lore': 'stones', 'world-why-it-feels-like-japan': 'lantern', 'world-rules-of-being-an-outsider': 'scroll',
  'beats-rejected': 'letter', 'beats-turning-the-tables': 'crossed', 'beats-building-a-life': 'house', 'beats-trials': 'banner', 'beats-truths': 'scroll', 'beats-romance-in-motion': 'heart',
  'events-festivals-and-holidays': 'lantern', 'events-bath-beach-and-downtime': 'sunset', 'events-society-occasions': 'mask', 'events-battles': 'crossed', 'events-encounters': 'door',
  'villainess-plot-machinery': 'rose',
  'making-food-that-changes-everything': 'pot', 'making-inventions-from-home': 'hammer', 'making-running-a-territory': 'banner', 'making-the-slow-life': 'sprout', 'making-trade-and-money': 'coins',
  'meta-titles-and-covers': 'book', 'meta-narration-and-structure': 'scroll', 'meta-lines-you-have-heard-before': 'letter', 'meta-running-gags': 'mask', 'meta-subversions': 'mask', 'meta-anime-staples': 'screen',
  'endings-the-way-back': 'door', 'endings-final-battles': 'banner', 'endings-after-the-story': 'sunset',
};
// Tropes whose name promises a particular picture.
const BY_NAME = [
  [/\bslime/i, 'slime'], [/dragon|wyvern/i, 'dragon'], [/wolf|fenrir|dog/i, 'wolf'], [/\bcat\b|catgirl|rabbit folk|beastman/i, 'beast'], [/\belf|elves/i, 'elf'], [/demon lord|\boni\b|vampire/i, 'demon'],
  [/skeleton|goblin|orc|spider|golem|minotaur|behemoth/i, 'monster'], [/castle|palace/i, 'castle'], [/tower/i, 'tower'], [/forest|trees/i, 'tree'], [/potion|elixir/i, 'potion'], [/sword|katana/i, 'sword'],
  [/princess|king\b|queen|prince\b/i, 'royal'], [/saint|goddess|angel/i, 'angel'], [/wizard|witch|mage\b/i, 'scholar'], [/villainess|lady|maid|bride/i, 'noble'], [/truck/i, 'truck'], [/magic circle/i, 'spell'], [/festival|fireworks/i, 'lantern'],
];
const FITS = {
  hero: ['slime', 'dragon', 'wolf', 'beast', 'elf', 'demon', 'monster', 'royal', 'angel', 'scholar', 'noble', 'sword', 'tree'],
  company: ['slime', 'dragon', 'wolf', 'beast', 'elf', 'demon', 'monster', 'royal', 'angel', 'scholar', 'noble'],
  crossing: ['truck'], gift: ['potion', 'sword', 'spell', 'dragon', 'slime'], land: ['castle', 'tower', 'tree', 'lantern'], turn: ['lantern', 'potion', 'sword', 'castle'],
};
export const lookOf = (t) => BY_NAME.find(([re, m]) => re.test(t.name) && FITS[t.kind].includes(m))?.[1] ?? LOOK[t.sub];
// In a world's picture the hero has to be somebody, even when the trope is a hairstyle or a coat.
export const heroLook = (t) => ({ mask: 'human', cloak: 'scholar', ring: 'human' })[lookOf(t)] ?? lookOf(t);

export const props = { tree, pine, house, tower, castle };
