// All pictures are drawn here as SVG: black, white and dot screentone, nothing else.

export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${[['t1', 6, 0.95], ['t2', 6, 1.6], ['t3', 6, 2.3], ['t4', 6, 3.1]].map(([id, s, r]) =>
    `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s}" height="${s}" fill="#fff"/><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="#111"/></pattern>`).join('')}
<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="5" height="5" fill="#fff"/><path d="M0 0V5" stroke="#111" stroke-width="2"/></pattern>
</defs></svg>`;

const K = '#111';
const TONE = { ink: K, dark: 'url(#t4)', mid: 'url(#t3)', soft: 'url(#t2)', pale: 'url(#t1)', white: '#fff' };
const r2 = (n) => Math.round(n * 10) / 10;

export function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function seeded(n) {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Focus lines: thin wedges that point at (cx, cy) and stop short of it.
export function burst(cx, cy, R, inner, n, seed, fill = K) {
  const rnd = seeded(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i + rnd() * 0.8) / n) * Math.PI * 2;
    const w = (0.12 + rnd() * 0.5) / n * 3;
    const r = inner * (0.9 + rnd() * 0.5);
    d += `M${r2(cx + Math.cos(a) * r)} ${r2(cy + Math.sin(a) * r)}L${r2(cx + Math.cos(a - w) * R)} ${r2(cy + Math.sin(a - w) * R)}L${r2(cx + Math.cos(a + w) * R)} ${r2(cy + Math.sin(a + w) * R)}Z`;
  }
  return `<path d="${d}" fill="${fill}"/>`;
}

// ---- People. Drawn in a 200 by 230 box, head around (100, 92). ----

const HAIR_BACK = {
  long: 'M52 84C42 20 158 20 148 84C156 130 160 180 152 214L48 214C40 180 44 130 52 84Z',
  hime: 'M50 84C44 22 156 22 150 84L154 206L46 206Z',
  drill: 'M52 84C44 24 156 24 148 84L146 124L54 124Z',
  bob: 'M46 92C36 22 164 22 154 92C158 122 152 138 140 144L60 144C48 138 42 122 46 92Z',
  twin: 'M52 84C44 24 156 24 148 84L142 118L58 118Z',
  spiky: 'M50 92L38 74L48 68L36 46L56 48L56 24L76 34L92 12L106 30L130 14L134 36L158 32L150 54L168 64L152 74L160 92L148 104L52 104Z',
  swept: 'M50 96C40 28 92 22 112 26C150 24 160 62 150 98Z',
  messy: 'M48 100C36 88 40 70 44 62C38 48 56 34 66 34C74 20 98 22 106 26C126 18 146 32 148 46C162 56 160 78 154 86C160 96 152 106 146 106L54 106Z',
};
const HAIR_FRONT = {
  long: 'M53 92C50 44 74 34 100 34C128 34 150 46 147 92C144 78 138 70 130 62C122 76 98 82 74 72C64 76 56 82 53 92Z',
  hime: 'M53 124L52 78C54 42 78 34 100 34C124 34 146 42 148 78L147 124L136 126L135 78L66 78L64 126Z',
  drill: 'M53 92C50 42 78 34 102 34C130 34 150 48 147 92C142 76 134 66 122 58C112 72 84 82 66 76C60 80 56 84 53 92Z',
  bob: 'M52 110C46 46 74 34 100 34C128 34 154 46 148 110C142 96 140 84 138 74L128 80L120 70L108 82L98 70L86 82L76 70L64 82C60 92 56 100 52 110Z',
  twin: 'M53 90C50 42 78 34 100 34C124 34 150 42 147 90C142 78 138 72 132 66L120 80L112 64L98 82L88 64L74 80L66 68C60 74 56 80 53 90Z',
  spiky: 'M52 98L48 70C54 44 76 34 100 34C128 34 148 46 152 70L148 98L140 74L130 88L122 62L108 90L98 62L84 88L76 64L64 86L60 74Z',
  swept: 'M52 98C46 50 72 32 104 34C136 34 152 56 148 98C146 80 140 70 130 64C108 74 84 70 72 56C68 72 58 80 52 98Z',
  messy: 'M52 100C46 80 50 60 60 50C74 34 126 32 140 48C152 60 152 82 148 100L142 82L132 92L130 72L116 92L106 72L96 94L88 72L74 90L72 74L60 90Z',
};

const eye = (x, kind, flip) => {
  const s = flip ? -1 : 1;
  const g = (d) => `<g transform="translate(${x} 100) scale(${s} 1)">${d}</g>`;
  if (kind === 'closed') return g(`<path d="M-12 1Q0 10 12 0" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M11 1l4 3" stroke="${K}" stroke-width="2"/>`);
  if (kind === 'tired') return g(`<path d="M-12 -2H12" stroke="${K}" stroke-width="3.6"/><path d="M-6 -1A6 7 0 0 0 6 -1Z" fill="${K}"/><path d="M-10 9Q0 14 10 8M-7 14Q0 18 8 13" fill="none" stroke="${K}" stroke-width="1.4"/>`);
  if (kind === 'sharp') return g(`<path d="M-12 1Q0 -9 14 -9L11 2Q2 9 -9 5Z" fill="#fff"/><path d="M-13 2Q0 -10 17 -11L13 -5Q0 -6 -13 2Z" fill="${K}"/><ellipse cx="2" cy="0" rx="5" ry="6.5" fill="url(#t4)" stroke="${K}" stroke-width="1.6"/><circle cx="2" cy="1" r="2.4" fill="${K}"/><circle cx="4" cy="-3" r="1.8" fill="#fff"/><path d="M-7 7Q2 11 10 4" fill="none" stroke="${K}" stroke-width="1.4"/>`);
  if (kind === 'round') return g(`<circle r="11" fill="#fff" stroke="${K}" stroke-width="2.6"/><circle r="3" fill="${K}"/>`);
  return g(`<ellipse rx="11.5" ry="13" cy="1" fill="#fff"/><ellipse cx="1" cy="2" rx="8.6" ry="11.4" fill="url(#t3)" stroke="${K}" stroke-width="1.8"/><path d="M-7.5 0A8.6 11.4 0 0 1 9.5 0Q1 5 -7.5 0Z" fill="${K}"/><ellipse cx="1" cy="3" rx="3.4" ry="5" fill="${K}"/><ellipse cx="5" cy="-4" rx="3.2" ry="4" fill="#fff"/><circle cx="-3" cy="9" r="1.9" fill="#fff"/><path d="M-13 -5Q-3 -17 12 -11L16 -6L12 -7Q-1 -12 -13 -5Z" fill="${K}"/><path d="M-6 14.6Q2 17 8 13" fill="none" stroke="${K}" stroke-width="1.4"/>`);
};

const MOUTH = {
  smile: `<path d="M90 126Q100 134 110 126" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`,
  flat: `<path d="M92 128H108" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`,
  open: `<path d="M87 122Q100 126 113 122Q111 139 100 139Q89 139 87 122Z" fill="${K}"/><path d="M93 134Q100 129 107 134Q100 141 93 134Z" fill="#fff"/>`,
  smirk: `<path d="M90 128Q102 131 113 122" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`,
  frown: `<path d="M91 130Q100 123 109 130" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`,
  shout: `<path d="M84 119H116L111 141H89Z" fill="${K}"/><path d="M86 119H114L113 124H87Z" fill="#fff"/>`,
  fang: `<path d="M88 124Q100 129 112 124Q109 135 100 135Q91 135 88 124Z" fill="${K}"/><path d="M105 126l3 6 2-7Z" fill="#fff"/>`,
};

const L = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const OUTFIT = {
  suit: `<path d="M22 230C24 184 58 170 82 164L100 182L118 164C142 170 176 184 178 230Z" fill="${K}"/><path d="M82 163L100 186L118 163L124 178L104 228H96L76 178Z" fill="#fff" ${L}/><path d="M95 186H105L108 226L100 232L92 226Z" fill="url(#t3)" ${L}/><path d="M78 168L70 196L92 230M122 168L130 196L108 230" fill="none" stroke="#fff" stroke-width="2"/>`,
  hoodie: `<path d="M20 230C22 184 56 172 80 166Q100 184 120 166C144 172 178 184 180 230Z" fill="url(#t2)" ${L}/><path d="M74 166Q60 184 82 196Q100 204 118 196Q140 184 126 166Q114 188 100 188Q86 188 74 166Z" fill="#fff" ${L}/><path d="M90 200V222M110 200V218" ${L}/>`,
  tracksuit: `<path d="M22 230C24 184 58 172 82 164Q100 178 118 164C142 172 176 184 178 230Z" fill="${K}"/><path d="M82 162L78 180L100 196L122 180L118 162Q100 178 82 162Z" fill="#fff" ${L}/><path d="M100 196V230" stroke="#fff" stroke-width="3"/><path d="M52 176L40 230M60 173L50 230M148 176L160 230M140 173L150 230" stroke="#fff" stroke-width="3"/>`,
  gown: `<path d="M30 230C34 196 60 188 74 184Q100 204 126 184C140 188 166 196 170 230Z" fill="url(#t3)" ${L}/><path d="M22 218Q24 184 56 180Q70 184 66 202Q46 204 40 226ZM178 218Q176 184 144 180Q130 184 134 202Q154 204 160 226Z" fill="#fff" ${L}/><path d="M68 190Q76 198 84 194Q92 204 100 200Q108 204 116 194Q124 198 132 190" fill="none" ${L}/><path d="M84 160Q100 168 116 160L115 168Q100 176 85 168Z" fill="${K}"/><path d="M100 172l5 8-5 8-5-8Z" fill="#fff" ${L}/>`,
  coat: `<path d="M16 230C22 186 52 176 76 166L100 196L124 166C148 176 178 186 184 230Z" fill="${K}"/><path d="M82 170L100 194L118 170L112 230H88Z" fill="url(#t2)" ${L}/><path d="M76 166L62 142L78 150L92 188ZM124 166L138 142L122 150L108 188Z" fill="${K}" stroke="#fff" stroke-width="1.6"/><path d="M50 184L60 230M150 184L140 230" stroke="#fff" stroke-width="1.6"/>`,
  armor: `<path d="M50 230V188Q100 168 150 188V230Z" fill="#fff" ${L}/><path d="M50 230V188Q70 180 84 178L74 230Z" fill="url(#t2)"/><path d="M100 176V230M66 204Q100 218 134 204" fill="none" ${L}/><path d="M56 224Q14 226 16 196Q26 166 66 172Q70 200 56 224ZM144 224Q186 226 184 196Q174 166 134 172Q130 200 144 224Z" fill="#fff" ${L}/><path d="M22 208Q40 214 62 204M178 208Q160 214 138 204" fill="none" ${L}/><path d="M20 200Q26 176 48 173Q32 184 32 206Z" fill="url(#t3)"/><path d="M78 160Q100 172 122 160V180Q100 192 78 180Z" fill="url(#t2)" ${L}/>`,
  apron: `<path d="M24 230C28 186 58 174 82 166Q100 180 118 166C142 174 172 186 176 230Z" fill="url(#t2)" ${L}/><path d="M72 230V192H128V230Z" fill="#fff" ${L}/><path d="M72 192L80 168M128 192L120 168" ${L}/><path d="M82 163L100 182L118 163L112 160H88Z" fill="#fff" ${L}/>`,
  uniform: `<path d="M26 230C30 186 60 174 82 166L100 190L118 166C140 174 170 186 174 230Z" fill="#fff" ${L}/><path d="M80 164L64 186L98 208L100 190ZM120 164L136 186L102 208L100 190Z" fill="${K}"/><path d="M70 186L96 202M130 186L104 202" stroke="#fff" stroke-width="2"/><path d="M100 200L84 220L98 216L100 230L102 216L116 220Z" fill="url(#t3)" ${L}/>`,
  robe: `<path d="M18 230C24 186 54 176 78 164L100 200L122 164C146 176 176 186 182 230Z" fill="#fff" ${L}/><path d="M78 164L100 200L122 164L134 172L106 230H94L66 172Z" fill="url(#t3)" ${L}/><path d="M42 188L52 230M158 188L148 230" ${L}/>`,
  kimono: `<path d="M20 230C26 186 56 176 80 162L104 206L92 230ZM180 230C174 186 144 176 120 162L84 216L90 230Z" fill="url(#t1)" ${L}/><path d="M80 162L104 204L98 212L70 170ZM120 162L86 214L94 218L130 170Z" fill="#fff" ${L}/><path d="M50 200l4 6 6-3-3 6 5 5-7 0-2 6-3-6-7 0 5-5-3-6 6 3ZM150 204l4 6 6-3-3 6 5 5-7 0-2 6-3-6-7 0 5-5-3-6 6 3Z" fill="${K}"/>`,
};

const EXTRA = {
  glasses: `<g fill="none" stroke="${K}" stroke-width="3"><rect x="62" y="88" width="33" height="25" rx="9"/><rect x="105" y="88" width="33" height="25" rx="9"/><path d="M95 98Q100 94 105 98"/></g>`,
  glare: `<g fill="#fff" stroke="${K}" stroke-width="3.4"><circle cx="78" cy="101" r="16"/><circle cx="122" cy="101" r="16"/><path d="M94 99Q100 95 106 99" fill="none"/></g><path d="M68 108L84 90M76 112L90 96M112 108L128 90M120 112L134 96" stroke="${K}" stroke-width="1.4"/>`,
  bags: `<path d="M68 119Q78 124 88 118M112 118Q122 124 132 119M71 124Q78 127 85 123M115 123Q122 127 129 124" fill="none" stroke="${K}" stroke-width="1.5"/>`,
  beard: `<path d="M56 104Q58 160 100 172Q142 160 144 104Q138 124 120 122Q100 112 80 122Q62 124 56 104Z" fill="#fff" ${L}/><path d="M70 130Q76 150 92 162M130 130Q124 150 108 162M100 140V166" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M92 130Q100 135 108 130" fill="none" ${L}/>`,
  wrinkles: `<path d="M60 112q4 4 3 8M140 112q-4 4-3 8M86 118q-6 8-4 14M114 118q6 8 4 14M84 62Q100 56 116 62" fill="none" stroke="${K}" stroke-width="1.6"/>`,
  crown: `<path d="M66 40L60 8L80 24L100 2L120 24L140 8L134 40Q100 30 66 40Z" fill="#fff" ${L}/><path d="M67 40Q100 30 133 40L132 32Q100 22 68 32Z" fill="url(#t3)"/>`,
  horns: `<path d="M62 48Q36 36 38 4Q50 26 78 36ZM138 48Q164 36 162 4Q150 26 122 36Z" fill="url(#t4)" ${L}/>`,
  cat: `<path d="M56 56L46 12L86 34ZM144 56L154 12L114 34Z" fill="${K}" ${L}/><path d="M58 44L54 24L74 35ZM142 44L146 24L126 35Z" fill="url(#t1)"/>`,
  elf: `<path d="M54 92L18 74Q28 104 56 112ZM146 92L182 74Q172 104 144 112Z" fill="#fff" ${L}/>`,
  hat: `<path d="M14 58Q100 22 186 58Q176 74 100 64Q24 74 14 58Z" fill="${K}"/><path d="M58 50Q70 0 128 -14Q118 0 122 8Q138 26 142 50Q100 38 58 50Z" fill="${K}"/><path d="M58 50Q100 38 142 50L140 40Q100 28 61 40Z" fill="#fff"/>`,
  halo: `<ellipse cx="100" cy="14" rx="42" ry="10" fill="none" stroke="${K}" stroke-width="7"/><ellipse cx="100" cy="14" rx="42" ry="10" fill="none" stroke="#fff" stroke-width="3"/>`,
  patch: `<path d="M50 74L150 118" stroke="${K}" stroke-width="3"/><path d="M106 90Q122 82 138 92Q138 114 122 118Q106 112 106 90Z" fill="${K}"/>`,
  scar: `<path d="M118 78L128 122M114 92L126 88M118 106L131 102" stroke="${K}" stroke-width="2.4"/>`,
  sweat: `<path d="M150 62Q160 78 151 83Q142 80 150 62Z" fill="#fff" stroke="${K}" stroke-width="2"/>`,
  bow: `<path d="M132 40L160 22L160 54ZM132 40L106 26L112 54Z" fill="${K}"/><circle cx="132" cy="40" r="6" fill="#fff" ${L}/>`,
  hood: `<path d="M36 176C20 20 180 20 164 176Q150 186 138 176C160 60 40 60 62 176Q50 186 36 176Z" fill="${K}"/>`,
  mask: `<path d="M56 86Q100 74 144 86Q142 116 118 114Q104 112 100 104Q96 112 82 114Q58 116 56 86Z" fill="${K}"/><path d="M66 96Q78 90 90 98Q78 106 66 96ZM134 96Q122 90 110 98Q122 106 134 96Z" fill="#fff"/>`,
  bun: `<circle cx="100" cy="24" r="20" fill="#fff" ${L}/><path d="M86 18Q100 30 114 18M74 12L126 34" fill="none" ${L}/>`,
};

export function person(o) {
  const hair = TONE[o.tone || 'ink'];
  const edge = o.tone === 'ink' || !o.tone ? '#fff' : K;
  const back = o.hair !== 'bald' ? `<path d="${HAIR_BACK[o.hair]}" fill="${hair}" ${L}/>` : '';
  const tails = o.hair === 'twin' ? `<path d="M56 56Q12 50 18 120Q20 160 34 176Q34 130 58 92ZM144 56Q188 50 182 120Q180 160 166 176Q166 130 142 92Z" fill="${hair}" ${L}/>` : '';
  const drills = o.hair === 'drill' ? [44, 156].map((x) => [0, 1, 2, 3].map((i) => `<path d="M${x - 17 + i * 2.5} ${104 + i * 25}Q${x} ${92 + i * 25} ${x + 17 - i * 2.5} ${104 + i * 25}Q${x + 15 - i * 3} ${126 + i * 25} ${x} ${134 + i * 25}Q${x - 15 + i * 3} ${126 + i * 25} ${x - 17 + i * 2.5} ${104 + i * 25}Z" fill="${hair}" stroke="${edge === '#fff' ? '#fff' : K}" stroke-width="2"/>`).join('')).join('') : '';
  const front = o.hair !== 'bald' ? `<path d="${HAIR_FRONT[o.hair]}" fill="${hair}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M70 50Q84 40 104 41M112 42Q126 44 134 53" fill="none" stroke="${edge}" stroke-width="3" stroke-linecap="round"/>` : '';
  const ex = (o.extra || []);
  const under = ex.filter((e) => ['horns', 'elf', 'cat', 'bun'].includes(e)).map((e) => EXTRA[e]).join('');
  const over = ex.filter((e) => !['horns', 'elf', 'cat', 'bun'].includes(e)).map((e) => EXTRA[e]).join('');
  const kind = o.eyes || 'big';
  const angry = kind === 'sharp' ? 7 : kind === 'tired' ? -4 : 0;
  const brows = `<path d="M64 ${80 - angry / 2}Q76 ${74 - angry / 4} 91 ${80 + angry}M136 ${80 - angry / 2}Q124 ${74 - angry / 4} 109 ${80 + angry}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
  return `${back}${tails}${ex.includes('hood') ? '' : under}<path d="M86 134V166Q100 184 114 166V134Z" fill="#fff" ${L}/><path d="M86 144Q100 160 114 146V158Q100 168 86 154Z" fill="url(#t3)"/>
${OUTFIT[o.out || 'suit']}<path d="M55 84C52 52 148 52 145 84C146 118 126 142 100 153C74 142 54 118 55 84Z" fill="#fff" ${L}/>
<path d="M58 86Q100 66 142 86L143 78Q100 48 57 78Z" fill="url(#t2)"/>${eye(78, kind, true)}${eye(122, kind)}${brows}<path d="M100 111l-3 6 4 1" fill="none" stroke="${K}" stroke-width="1.8"/>
${MOUTH[o.mouth || 'smile']}${o.blush ? '<path d="M62 118l4-7M68 119l4-7M128 119l4-7M134 118l4-7" stroke="#111" stroke-width="1.5"/>' : ''}${front}${drills}${over}`;
}

export const PORTRAIT = {
  mameko: { hair: 'bob', tone: 'dark', eyes: 'big', mouth: 'open', out: 'uniform', extra: ['glasses'] },
  mimi: { hair: 'twin', tone: 'ink', eyes: 'big', mouth: 'fang', out: 'uniform', blush: true },
  kei: { hair: 'swept', tone: 'soft', eyes: 'tired', mouth: 'flat', out: 'suit', extra: ['bags'] },
  dark: { hair: 'spiky', tone: 'ink', eyes: 'sharp', mouth: 'smirk', out: 'coat', extra: ['patch'] },
  camellia: { hair: 'drill', tone: 'white', eyes: 'sharp', mouth: 'smirk', out: 'gown', extra: ['bow'] },
  tetsu: { hair: 'swept', tone: 'white', eyes: 'closed', mouth: 'smile', out: 'kimono', extra: ['bun', 'wrinkles'] },
  prof: { hair: 'bald', eyes: 'round', mouth: 'flat', out: 'robe', extra: ['beard', 'glare'] },
  nap: { hair: 'messy', tone: 'ink', eyes: 'tired', mouth: 'open', out: 'hoodie', extra: ['bags', 'sweat'] },
};
export const portrait = (id, change = {}) => `<svg viewBox="0 0 200 230" class="who" aria-hidden="true">${person({ ...PORTRAIT[id], ...change })}</svg>`;

// ---- Covers. Drawn in a 240 by 340 box from the five tropes. ----

const BODY = {
  slime: `<path d="M20 206C16 140 56 92 100 88C144 92 184 140 180 206Q100 226 20 206Z" fill="url(#t1)" stroke="${K}" stroke-width="4"/><path d="M150 204C164 160 140 116 116 100Q172 116 176 204Z" fill="url(#t3)"/><path d="M52 138Q60 112 84 106" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M62 164Q72 152 82 164M118 164Q128 152 138 164" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M92 176Q100 184 108 176" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
  skeleton: `<path d="M10 230C16 170 54 158 74 152H126C146 158 184 170 190 230Z" fill="${K}"/><path d="M60 150L40 116L78 134L100 176L122 134L160 116L140 150L108 230H92Z" fill="url(#t2)" ${L}/><path d="M50 78C46 14 154 14 150 78C152 100 140 108 134 112L130 140H70L66 112C60 108 48 100 50 78Z" fill="#fff" ${L}/><path d="M64 84Q78 70 94 84Q92 106 78 106Q64 104 64 84ZM136 84Q122 70 106 84Q108 106 122 106Q136 104 136 84ZM100 104l-6 12h12Z" fill="${K}"/><circle cx="80" cy="91" r="4" fill="#fff"/><circle cx="120" cy="91" r="4" fill="#fff"/><path d="M78 124V140M89 124V140M100 124V140M111 124V140M122 124V140M72 124H128" ${L}/>`,
  spider: `<g fill="none" stroke="${K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M70 150L30 100L6 160M66 164L20 142L2 206M72 180L30 184L16 228M130 150L170 100L194 160M134 164L180 142L198 206M128 180L170 184L184 228"/></g><ellipse cx="100" cy="112" rx="46" ry="42" fill="url(#t4)" ${L}/><path d="M80 92L100 112L80 132M120 92L100 112L120 132" stroke="#fff" stroke-width="5" fill="none"/><ellipse cx="100" cy="174" rx="42" ry="36" fill="${K}"/><circle cx="84" cy="172" r="12" fill="#fff"/><circle cx="116" cy="172" r="12" fill="#fff"/><circle cx="86" cy="174" r="5" fill="${K}"/><circle cx="114" cy="174" r="5" fill="${K}"/><circle cx="70" cy="156" r="4" fill="#fff"/><circle cx="130" cy="156" r="4" fill="#fff"/><path d="M90 194l5 10 5-9 5 9 5-10" fill="#fff"/>`,
  sword: `<g transform="rotate(14 100 120)"><path d="M84 -30L100 -56L116 -30V146H84Z" fill="#fff" ${L}/><path d="M100 -56L116 -30V146H100Z" fill="url(#t2)"/><path d="M100 -30V130" ${L}/><path d="M48 146Q100 132 152 146L148 164Q100 152 52 164Z" fill="${K}"/><path d="M90 160H110V212H90Z" fill="url(#hatch)" ${L}/><circle cx="100" cy="220" r="12" fill="#fff" ${L}/><circle cx="100" cy="150" r="8" fill="#fff"/><circle cx="100" cy="150" r="3.5" fill="${K}"/></g>`,
  vending: `<path d="M38 8H150L166 22V226H52L38 214Z" fill="${K}"/><rect x="38" y="8" width="112" height="206" fill="#fff" ${L}/><rect x="48" y="18" width="92" height="92" fill="url(#t1)" ${L}/>${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${54 + c * 21}" y="${24 + r * 29}" width="13" height="22" rx="3" fill="${TONE[['ink', 'mid', 'white', 'hatch'][(r + c) % 4]] || 'url(#hatch)'}" stroke="${K}" stroke-width="2"/>`).join('')).join('')}<rect x="48" y="180" width="60" height="24" rx="3" fill="${K}"/><rect x="118" y="124" width="20" height="40" fill="url(#t2)" ${L}/><path d="M62 134Q70 126 78 134M88 134Q96 126 104 134M76 148Q83 155 90 148" fill="none" ${L}/>`,
  goblin: `<path d="M50 230Q48 176 82 168H118Q152 176 150 230Z" fill="url(#hatch)" ${L}/><path d="M54 104L2 74Q12 122 58 136ZM146 104L198 74Q188 122 142 136Z" fill="url(#t2)" ${L}/><path d="M50 102C50 52 150 52 150 102C150 146 128 172 100 176C72 172 50 146 50 102Z" fill="url(#t2)" ${L}/><path d="M60 100L92 112Q88 126 74 124Q60 118 60 100ZM140 100L108 112Q112 126 126 124Q140 118 140 100Z" fill="#fff" ${L}/><circle cx="79" cy="115" r="4" fill="${K}"/><circle cx="121" cy="115" r="4" fill="${K}"/><path d="M72 142Q100 160 128 142L122 156Q100 168 78 156Z" fill="${K}"/><path d="M82 146l4 10 5-7ZM118 146l-4 10-5-7Z" fill="#fff"/>`,
  egg: `<path d="M100 34C150 34 172 120 168 160C164 206 134 224 100 224C66 224 36 206 32 160C28 120 50 34 100 34Z" fill="#fff" ${L}/><path d="M134 50C164 90 180 180 136 214C178 200 172 90 134 50Z" fill="url(#t3)"/><path d="M36 122L62 138L78 116L98 142L118 118L138 140L166 122" fill="none" ${L}/><path d="M66 152Q82 146 90 160Q78 168 66 152ZM134 152Q118 146 110 160Q122 168 134 152Z" fill="${K}"/><circle cx="82" cy="156" r="3" fill="#fff"/><circle cx="118" cy="156" r="3" fill="#fff"/>`,
  pig: `<path d="M34 224Q24 120 100 116Q176 120 166 224Z" fill="url(#t1)" ${L}/><path d="M56 70L38 30L80 48ZM144 70L162 30L120 48Z" fill="url(#t2)" ${L}/><ellipse cx="100" cy="100" rx="60" ry="54" fill="#fff" ${L}/><ellipse cx="100" cy="116" rx="24" ry="17" fill="url(#t2)" ${L}/><ellipse cx="92" cy="116" rx="4" ry="7" fill="${K}"/><ellipse cx="108" cy="116" rx="4" ry="7" fill="${K}"/><circle cx="72" cy="88" r="6" fill="${K}"/><circle cx="128" cy="88" r="6" fill="${K}"/>`,
};
const BODY_OF = {
  slime: 'slime', skeleton: 'skeleton', 'lonely-undead': 'skeleton', spider: 'spider', sword: 'sword', 'shield-armour-or-staff': 'sword',
  'weapon-dotes-on-its-wielder': 'sword', 'vending-machine': 'vending', smartphone: 'vending', goblin: 'goblin', 'dragon-egg': 'egg', 'reborn-as-an-egg': 'egg', pig: 'pig',
  'emotions-flattened-by-the-new-body': 'skeleton', 'evolution-choice-screen': 'spider', 'finally-gets-a-human-form': 'slime', 'eating-enemies-to-learn-skills': 'slime',
};

const stars = (seed, n, fill = '#fff') => { const r = seeded(seed); return Array.from({ length: n }, () => { const x = r() * 240, y = r() * 220, s = 1 + r() * 3.4; return `<path d="M${r2(x)} ${r2(y - s * 2)}L${r2(x + s / 2)} ${r2(y - s / 2)}L${r2(x + s * 2)} ${r2(y)}L${r2(x + s / 2)} ${r2(y + s / 2)}L${r2(x)} ${r2(y + s * 2)}L${r2(x - s / 2)} ${r2(y + s / 2)}L${r2(x - s * 2)} ${r2(y)}L${r2(x - s / 2)} ${r2(y - s / 2)}Z" fill="${fill}"/>`; }).join(''); };

const BACK = {
  'arrival-killed-by-traffic': (h) => `<rect width="240" height="340" fill="#fff"/>${burst(120, 150, 330, 96, 90, h)}<path d="M28 66H212V230H28Z" fill="#fff" ${L}/><path d="M42 78H198V140H42Z" fill="url(#t3)" ${L}/><path d="M60 138L96 80M78 138L114 80" stroke="#fff" stroke-width="7"/><path d="M28 158H212V214H28Z" fill="url(#t1)" ${L}/><path d="M78 166H162M78 178H162M78 190H162" ${L}/><circle cx="50" cy="180" r="17" fill="#fff" ${L}/><circle cx="190" cy="180" r="17" fill="#fff" ${L}/><path d="M22 214H218V234H22Z" fill="${K}"/>`,
  'arrival-other-ways-to-die': (h) => `<rect width="240" height="340" fill="url(#t4)"/><path d="M120 -20L10 340H230Z" fill="#fff"/><path d="M120 -20L60 340H180Z" fill="url(#t1)"/>${stars(h, 16)}<ellipse cx="120" cy="40" rx="46" ry="11" fill="none" stroke="${K}" stroke-width="9"/><ellipse cx="120" cy="40" rx="46" ry="11" fill="none" stroke="#fff" stroke-width="4"/>`,
  'arrival-summoned': (h) => `<rect width="240" height="340" fill="${K}"/>${stars(h, 18)}<g fill="none" stroke="#fff"><circle cx="120" cy="140" r="104" stroke-width="5"/><circle cx="120" cy="140" r="90" fill="#fff"/><g stroke="${K}"><circle cx="120" cy="140" r="84" stroke-width="2"/><path d="M120 56L193 182H47ZM120 224L47 98H193Z" stroke-width="3"/></g><circle cx="120" cy="140" r="98" stroke-width="7" stroke-dasharray="3 9 10 6"/></g>`,
  'arrival-doors-wells-and-mirrors': () => `<rect width="240" height="340" fill="url(#t4)"/><path d="M46 340V110Q46 26 120 26Q194 26 194 110V340Z" fill="#fff" ${L}/><path d="M62 340V112Q62 42 120 42Q178 42 178 112V340Z" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M62 190Q90 160 120 186Q150 158 178 184V340H62Z" fill="url(#t2)"/><circle cx="142" cy="92" r="17" fill="url(#t1)" stroke="${K}" stroke-width="2"/><path d="M46 110L10 96V340H46Z" fill="${K}"/>`,
  'arrival-into-the-game': () => `<rect width="240" height="340" fill="#fff"/><path d="${Array.from({ length: 13 }, (_, i) => `M0 ${i * 20}H240M${i * 20} 0V340`).join('')}" stroke="${K}" stroke-width=".8"/><path d="M120 14L196 96L176 104L190 150L120 214L50 150L64 104L44 96Z" fill="url(#t2)" ${L}/><path d="M78 96V60L88 48L98 60V78H108V40L120 18L132 40V78H142V60L152 48L162 60V96Z" fill="${K}"/><path d="M50 116H190M58 136H182M74 158H166" ${L}/><path d="M150 26H226V62H150Z" fill="#fff" ${L}/><path d="M158 38H190M158 50H212" ${L}/>`,
  'arrival-into-the-story': () => `<rect width="240" height="340" fill="url(#t3)"/><path d="M120 60Q70 24 0 40V236Q70 218 120 250Q170 218 240 236V40Q170 24 120 60Z" fill="#fff" ${L}/><path d="M120 60V250" ${L}/><path d="${Array.from({ length: 11 }, (_, i) => `M14 ${66 + i * 14}Q66 ${52 + i * 14} 106 ${80 + i * 14}M226 ${66 + i * 14}Q174 ${52 + i * 14} 134 ${80 + i * 14}`).join('')}" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="14 4 26 5"/>`,
  'arrival-the-place-between': (h) => `<rect width="240" height="340" fill="url(#t1)"/><circle cx="120" cy="110" r="84" fill="#fff"/>${burst(120, 110, 300, 92, 60, h)}<path d="M-10 250Q20 210 54 232Q84 196 120 226Q158 196 186 230Q220 208 250 250V340H-10Z" fill="#fff" ${L}/>${[24, 196].map((x) => `<path d="M${x} 70H${x + 22}V240H${x}Z" fill="#fff" ${L}/><path d="M${x - 6} 56H${x + 28}V72H${x - 6}Z" fill="#fff" ${L}/><path d="M${x + 14} 74V238" stroke="${K}" stroke-width="5"/>`).join('')}`,
  'arrival-first-five-minutes': () => `<rect width="240" height="340" fill="url(#t2)"/><circle cx="172" cy="64" r="38" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="106" cy="42" r="18" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M0 190L50 110L84 160L124 90L176 172L206 138L240 184V340H0Z" fill="url(#t3)" ${L}/><path d="${Array.from({ length: 9 }, (_, i) => `M${i * 30 - 14} 250L${i * 30} 176L${i * 30 + 14} 250Z`).join('')}M0 236H240V340H0Z" fill="${K}"/>`,
};

const PROP = {
  blade: `<g transform="translate(196 236) rotate(24)"><path d="M-8 -20V-150L0 -168L8 -150V-20Z" fill="#fff" ${L}/><path d="M0 -168L8 -150V-20H0Z" fill="url(#t3)"/><path d="M-26 -20H26V-10H-26Z" fill="${K}"/><path d="M-5 -10H5V26H-5Z" fill="url(#hatch)" ${L}/></g>`,
  orb: `<g transform="translate(198 196)">${burst(0, 0, 52, 26, 22, 9)}<circle r="24" fill="#fff" ${L}/><path d="M-14 -4Q0 -20 13 -5Q8 14 -6 12Z" fill="url(#t3)"/></g>`,
  window: `<g transform="translate(150 172) skewY(-6)"><rect width="88" height="74" fill="#fff" ${L}/><path d="M0 0H88V15H0Z" fill="${K}"/><path d="M9 27H44M9 39H60M9 51H34M9 63H52" ${L}/><path d="M62 27H79M70 39H79M50 51H79M62 63H79" stroke="${K}" stroke-width="5"/></g>`,
  potion: `<g transform="translate(200 220)"><path d="M-9 -46H9V-22L24 14Q26 26 14 26H-14Q-26 26 -24 14L-9 -22Z" fill="#fff" ${L}/><path d="M-17 -2H17L24 14Q26 26 14 26H-14Q-26 26 -24 14Z" fill="url(#t4)"/><path d="M-12 -54H12V-44H-12Z" fill="${K}"/><circle cx="-4" cy="-10" r="3" fill="${K}"/></g>`,
  guild: `<g transform="translate(150 160) rotate(7)"><path d="M0 0H72V88L36 74L0 88Z" fill="#fff" ${L}/><text x="36" y="56" text-anchor="middle" font-family="Dela Gothic One,Arial Black,sans-serif" font-size="46" fill="${K}">S</text></g>`,
};
const PROP_OF = { 'system-windows-and-numbers': 'window', 'system-levels-and-growth': 'window', 'powers-signature-cheats': 'window', 'powers-magic': 'orb', 'powers-combat-style': 'blade', 'powers-forbidden-and-second-forms': 'orb', 'system-classes-nobody-respects': 'guild', 'system-the-adventurers-guild': 'guild', 'system-dungeons': 'blade', 'items-weapons': 'blade', 'items-armour-and-clothing': 'blade', 'items-consumables': 'potion', 'items-artefacts': 'orb', 'items-vehicles-and-homes': 'orb' };

const FRIEND = {
  dragon: `<path d="M4 92Q-6 40 34 34L22 4L48 24L66 0L70 30Q104 38 106 62Q92 76 70 70Q78 84 74 104H8Z" fill="url(#t3)" ${L}/><path d="M56 42Q66 38 70 46Q62 52 56 42Z" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M104 62L74 64L78 72L84 64L90 72L95 64" fill="#fff" ${L}/><path d="M22 60Q30 72 26 100M36 62Q44 80 40 102" fill="none" ${L}/>`,
  wolf: `<path d="M4 104Q0 58 26 44L20 6L46 28L68 20L72 44L104 62Q104 74 88 76L66 78Q72 92 66 104Z" fill="#fff" ${L}/><path d="M4 104Q0 58 26 44L34 58L28 70L38 78L30 104Z" fill="url(#t2)"/><path d="M58 46L70 50L60 54Z" fill="${K}"/><path d="M96 58L106 62L98 69Z" fill="${K}"/><path d="M70 72L90 70" ${L}/>`,
  cat: `<path d="M12 104Q8 66 26 58L18 20L42 36H62L84 20L78 60Q94 70 90 104Z" fill="${K}"/><path d="M32 54Q40 46 47 54Q40 64 32 54ZM58 54Q66 46 73 54Q66 64 58 54Z" fill="#fff"/><path d="M40 50V60M66 50V60" stroke="${K}" stroke-width="3"/><path d="M48 66L53 71L58 66M6 62L26 66M6 74L26 72M98 62L80 66M98 74L80 72" stroke="#fff" stroke-width="2" fill="none"/>`,
  bird: `<path d="M8 104Q4 52 42 40Q46 16 66 18Q86 20 88 40L108 48L88 56Q92 104 60 104Z" fill="#fff" ${L}/><circle cx="70" cy="38" r="5" fill="${K}"/><path d="M16 78Q34 58 60 70Q48 96 18 94Z" fill="url(#t3)" ${L}/><path d="M52 18L48 2L62 12L72 0L72 18Z" fill="${K}"/>`,
  blob: `<path d="M8 104C4 66 30 46 54 46C80 46 104 66 100 104Z" fill="url(#t1)" ${L}/><circle cx="42" cy="78" r="5" fill="${K}"/><circle cx="68" cy="78" r="5" fill="${K}"/><path d="M50 88Q55 93 60 88" fill="none" ${L}/>`,
};
const PEOPLE = {
  girl: { hair: 'long', tone: 'soft', eyes: 'big', mouth: 'smile', out: 'robe', extra: ['elf'], blush: true },
  knight: { hair: 'swept', tone: 'white', eyes: 'sharp', mouth: 'flat', out: 'armor' },
  maid: { hair: 'hime', tone: 'ink', eyes: 'closed', mouth: 'smile', out: 'apron' },
  king: { hair: 'swept', tone: 'mid', eyes: 'sharp', mouth: 'flat', out: 'robe', extra: ['crown'] },
  demon: { hair: 'long', tone: 'white', eyes: 'sharp', mouth: 'smirk', out: 'coat', extra: ['horns'] },
  hood: { hair: 'bald', eyes: 'sharp', mouth: 'smirk', out: 'coat', extra: ['mask', 'hood'] },
  sage: { hair: 'bald', eyes: 'closed', out: 'robe', extra: ['beard'] },
  kid: { hair: 'bob', tone: 'white', eyes: 'big', mouth: 'open', out: 'hoodie', extra: ['cat'], blush: true },
};
const FRIEND_OF = {
  'companions-love-interests': 'girl', 'companions-party-members': 'knight', 'companions-found-family': 'kid', 'companions-followers-and-staff': 'maid',
  'villains-demon-lords': 'demon', 'villains-bad-heroes': 'knight', 'villains-rotten-nobles': 'king', 'villains-rivals-and-recurring-pests': 'knight', 'villains-the-people-behind-it': 'hood',
  'locals-guild-and-town': 'maid', 'locals-royals-who-are-fine-actually': 'king', 'locals-teachers-and-mentors': 'sage', 'locals-ordinary-people-big-reactions': 'girl',
  'creatures-peoples-of-the-realm': 'girl', 'creatures-low-level-monsters': 'blob', 'creatures-mid-bosses': 'wolf', 'creatures-legends': 'dragon', 'companions-animal-companions': 'cat',
};
const FRIEND_WORDS = [[/dragon/, 'dragon'], [/wolf|fenrir|hound|wolves/, 'wolf'], [/cat\b|catgirl|cat-/, 'cat'], [/bird|phoenix|sparrow|owl|griffin/, 'bird'], [/slime/, 'blob'], [/maid/, 'maid'], [/demon|vampire/, 'demon'], [/king|emperor|crown-prince/, 'king']];

function hero(t, look, seed) {
  if (BODY_OF[t.id]) return BODY[BODY_OF[t.id]];
  const rnd = seeded(seed);
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const lady = /villainess|fiancee|princess|maid|stepsister|girl|saint|queen|witch|priestess|wife|librarian|heroine/.test(t.id);
  const o = lady
    ? { hair: pick(['drill', 'long', 'hime', 'twin']), tone: pick(['white', 'mid', 'ink', 'soft']), eyes: 'sharp', mouth: 'smirk', out: 'gown', extra: [] }
    : { hair: pick(['spiky', 'swept', 'messy', 'bob']), tone: pick(['ink', 'ink', 'dark', 'white']), eyes: pick(['big', 'sharp', 'big']), mouth: pick(['smile', 'smirk', 'shout', 'flat']), out: pick(['coat', 'armor', 'tracksuit', 'robe', 'hoodie']), extra: [] };
  const id = t.id;
  if (/office|salary|accountant|bureaucrat|handyman/.test(id)) Object.assign(o, { out: 'suit', eyes: 'tired', mouth: 'flat', extra: ['bags'] });
  if (/school|class|bullied|teacher/.test(id)) o.out = 'uniform';
  if (/shut-in|gamer/.test(id)) Object.assign(o, { out: 'tracksuit', hair: 'messy' });
  if (/chef|foodie|shopkeeper|farmer|hoe/.test(id)) o.out = 'apron';
  if (/saint|apostle|priest/.test(id)) Object.assign(o, { out: 'robe', eyes: 'closed', extra: ['halo'] });
  if (/demon|vampire/.test(id)) o.extra = ['horns'];
  if (/elf/.test(id)) o.extra = ['elf'];
  if (/king|queen|prince/.test(id)) o.extra = ['crown'];
  if (/witch|magic|mage/.test(id)) o.extra = ['hat'];
  if (/elderly|grand/.test(id)) o.extra = ['beard'];
  if (/assassin|hiding/.test(id)) o.extra = ['mask'];
  if (/book|librarian|prodigy|nerd|tactician/.test(id)) o.extra = ['glasses'];
  if (/terrified|crybaby|cautious|weak/.test(id)) Object.assign(o, { eyes: 'round', mouth: 'frown', extra: ['sweat'] });
  if (/white-hair/.test(id)) o.tone = 'white';
  return person(o);
}

const escape = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function wrap(text, width) {
  const rows = [''];
  for (const w of text.split(/\s+/)) {
    for (const part of w.length > width ? w.match(new RegExp(`.{1,${width}}`, 'g')) : [w]) {
      const last = rows.length - 1;
      if ((rows[last] + ' ' + part).trim().length <= width) rows[last] = (rows[last] + ' ' + part).trim();
      else rows.push(part);
    }
  }
  return rows.filter(Boolean);
}

export function cover(tropes, title, author, label = 'Book cover') {
  const [a, h, e, c, k] = tropes;
  const seed = hash(tropes.map((t) => t.id).join());
  const kind = FRIEND_WORDS.find(([re]) => re.test(c.id))?.[1] || FRIEND_OF[c.sub];
  const friend = FRIEND[kind]
    ? `<g transform="translate(2 176) scale(.86)">${FRIEND[kind]}</g>`
    : `<g transform="translate(-14 132) scale(.62)">${person(PEOPLE[kind])}</g>`;
  let width = 17;
  let rows = wrap(title || 'Untitled', width);
  while (rows.length > 5 && width < 40) rows = wrap(title, width += 2);
  const size = Math.min(26, 218 / (width * 0.61), 80 / rows.length / 1.04);
  const text = rows.map((r, i) => `<text x="120" y="${r2(254 + size * 0.8 + i * size * 1.04 + (82 - rows.length * size * 1.04) / 2)}" text-anchor="middle">${escape(r)}</text>`).join('');
  return `<svg viewBox="0 0 240 340" class="cover" role="img" aria-label="${escape(`${label}: ${title || 'untitled'}`)}"><rect width="240" height="340" fill="#fff"/>${BACK[a.sub](seed)}
<g transform="translate(${BODY_OF[h.id] ? 26 : 22} 42) scale(.98)">${hero(h, k, seed)}</g>${PROP[PROP_OF[e.sub]]}${friend}
<path d="M0 252L240 242V340H0Z" fill="#fff"/><path d="M0 252L240 242" stroke="${K}" stroke-width="4"/>
<g font-family="Reggae One,Dela Gothic One,Arial Black,sans-serif" font-size="${r2(size)}" fill="${K}">${text}</g>
<g transform="translate(8 8)"><rect width="26" height="60" fill="${K}" stroke="#fff" stroke-width="2"/><g fill="#fff" font-family="Reggae One,sans-serif" font-size="18" text-anchor="middle"><text x="13" y="20">転</text><text x="13" y="37">生</text><text x="13" y="54">本</text></g></g>
<rect x="1.5" y="1.5" width="237" height="337" fill="none" stroke="${K}" stroke-width="3"/></svg>`;
}

// ---- Panels ----

const box = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${inner}</svg>`;
const paper = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0H44V58H0Z" fill="#fff" stroke="${K}" stroke-width="2.4"/><path d="M7 11H37M7 19H37M7 27H30M7 35H37M7 43H22" stroke="${K}" stroke-width="2"/></g>`;
const stack = (x, y, n, w = 70) => Array.from({ length: n }, (_, i) => `<path d="M${x + ((i * 37) % 9) - 4} ${y - i * 9}h${w}v-9h-${w}Z" fill="${i % 4 === 2 ? 'url(#t2)' : '#fff'}" stroke="${K}" stroke-width="2"/>`).join('');
const sfx = (x, y, size, rot, text) => `<text transform="translate(${x} ${y}) rotate(${rot}) skewX(-8)" font-family="Reggae One,Dela Gothic One,sans-serif" font-size="${size}" fill="${K}" stroke="#fff" stroke-width="${size / 7}" paint-order="stroke" stroke-linejoin="round">${text}</text>`;

export const PANEL = {
  night: () => box(620, 400, `<rect width="620" height="400" fill="${K}"/><path d="M330 30H590V230H330Z" fill="url(#t4)" stroke="#fff" stroke-width="5"/><path d="M460 30V230M330 130H590" stroke="#fff" stroke-width="5"/><circle cx="540" cy="76" r="22" fill="#fff"/><path d="${[340, 372, 398, 430, 470, 506, 540, 566].map((x, i) => `M${x} 226V${170 + (i * 29) % 40}h${22 + (i % 3) * 4}V226Z`).join('')}" fill="${K}"/><path d="${[346, 378, 436, 476, 512, 546].map((x, i) => `M${x} ${206 - (i % 2) * 8}h5v5h-5Z`).join('')}" fill="#fff"/>
<path d="M120 400L176 150H284L420 400Z" fill="url(#t1)"/><path d="M178 130L236 100L292 136L276 156L196 154Z" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M236 104V40H110V330" fill="none" stroke="#fff" stroke-width="7"/>
<path d="M0 316H620V400H0Z" fill="#fff"/><path d="M0 316H620" stroke="${K}" stroke-width="5"/><path d="M0 334H620V400H0Z" fill="url(#t2)"/>${stack(30, 318, 15)}${stack(486, 318, 22, 84)}${stack(400, 318, 9)}
<g transform="translate(190 140) scale(.88)">${person({ hair: 'messy', tone: 'ink', eyes: 'tired', mouth: 'flat', out: 'suit', extra: ['bags'] })}</g>${paper(330, 262, -12, 1.1)}`, 'An editor alone at a desk at night, between towers of manuscripts'),
  tilt: () => box(400, 400, `<rect width="400" height="400" fill="#fff"/>${burst(200, 210, 420, 130, 80, 5)}<g transform="rotate(17 200 380)"><rect x="110" y="14" width="190" height="370" fill="${K}"/>${[0, 1, 2, 3].map((r) => `<rect x="122" y="${28 + r * 88}" width="166" height="74" fill="url(#t3)"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${125 + i * 16}" y="${36 + r * 88 + ((i * 7 + r * 5) % 4) * 4}" width="14" height="${66 - ((i * 7 + r * 5) % 4) * 4}" fill="${['#fff', 'url(#t1)', K, '#fff', 'url(#hatch)'][(i + r * 2) % 5]}" stroke="${K}" stroke-width="2"/>`).join('')}`).join('')}</g>${paper(300, 210, 28)}${paper(330, 90, 50)}${sfx(14, 78, 58, -9, 'グラッ')}`, 'A bookcase full of unread manuscripts tips forward'),
  crash: () => box(400, 400, `<rect width="400" height="400" fill="${K}"/>${burst(200, 210, 430, 120, 100, 21, '#fff')}${[[60, 40, 30], [150, 20, -14], [250, 50, 22], [320, 130, 60], [40, 150, -30], [110, 120, 12], [210, 140, -8], [290, 230, 40], [30, 270, 18], [130, 240, -24], [220, 260, 10], [170, 190, 34]].map(([x, y, a]) => paper(x, y, a, 1.25)).join('')}<path d="M176 400V330Q166 300 176 296Q186 296 186 322L190 270Q194 260 202 268L204 318L212 272Q220 262 226 274L222 322L236 292Q246 286 248 298L234 352V400Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${sfx(24, 250, 116, -12, 'ドサッ')}`, 'An avalanche of paper. Only a hand sticks out'),
  office: () => box(760, 400, `<rect width="760" height="400" fill="#fff"/><path d="M40 30H330V220H40Z" fill="#fff" stroke="${K}" stroke-width="6"/><path d="M40 220V120L70 96L98 130L130 70L166 126L200 104L240 150L280 90L330 140V220Z" fill="url(#t1)"/><path d="${[52, 92, 128, 176, 214, 262, 296].map((x, i) => `M${x} 218V${150 + (i * 31) % 46}h28V218Z`).join('')}" fill="url(#t3)"/><path d="M185 30V220M40 124H330" stroke="${K}" stroke-width="6"/>
<path d="M0 282H760V400H0Z" fill="url(#t2)"/><rect x="556" y="40" width="180" height="250" fill="${K}"/>${[0, 1, 2].map((r) => `<rect x="566" y="${50 + r * 80}" width="160" height="68" fill="#fff"/>${Array.from({ length: r === 1 ? 3 : 1 }, (_, i) => `<rect x="${572 + i * 18}" y="${60 + r * 80}" width="15" height="58" fill="url(#t${(i % 3) + 1})" stroke="${K}" stroke-width="2"/>`).join('')}`).join('')}
<g transform="translate(372 62) scale(1.02)">${person({ ...PORTRAIT.mameko, mouth: 'shout' })}</g><path d="M50 288H620V320H50Z" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M70 320H100V400H70ZM570 320H600V400H570Z" fill="${K}"/>${stack(80, 290, 6, 90)}${stack(500, 290, 11, 74)}${paper(230, 236, 6, 0.95)}${paper(286, 238, -9, 0.95)}`, 'The same office by daylight. A junior editor shouts from behind the desk'),
};

// The shop on release day: the queue and the unsold pile both come from the real numbers.
export function shop(sold, print, art) {
  const fill = sold / print;
  const people = Math.max(0, Math.min(15, Math.round(Math.log10(Math.max(1, sold / 400)) * 7)));
  const left = Math.round((1 - fill) * 14);
  const mood = fill >= 1 ? 'ゴゴゴゴ' : fill > 0.6 ? 'ザワ ザワ' : 'しーん…';
  const fan = (i) => { const x = 330 + i * 27 + (i % 2) * 5; const h = 96 + ((i * 53) % 5) * 9; return `<path d="M${x} 372V${372 - h + 40}Q${x + 2} ${372 - h + 22} ${x + 14} ${372 - h + 22}Q${x + 6} ${372 - h - 4} ${x + 21} ${372 - h - 6}Q${x + 36} ${372 - h - 4} ${x + 28} ${372 - h + 22}Q${x + 40} ${372 - h + 22} ${x + 42} ${372 - h + 40}V372Z" fill="${['#111', 'url(#t3)', '#fff', 'url(#t2)'][i % 4]}" stroke="${i % 4 ? K : '#fff'}" stroke-width="2.4"/>`; };
  return box(760, 390, `<path d="M0 0H760V340H0Z" fill="url(#t1)"/>${fill >= 1 ? burst(520, 250, 620, 200, 90, 3, '#fff') : ''}<path d="M0 0H760V64H0Z" fill="${K}"/><path d="${Array.from({ length: 16 }, (_, i) => `M${i * 48} 64h24v26q-12 14-24 0Z`).join('')}" fill="${K}"/><path d="${Array.from({ length: 16 }, (_, i) => `M${i * 48 + 24} 64h24v26q-12 14-24 0Z`).join('')}" fill="#fff" stroke="${K}" stroke-width="2"/><text x="380" y="44" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="30" fill="#fff">BOOKS 本</text>
<path d="M0 336H760V390H0Z" fill="#fff" stroke="${K}" stroke-width="4"/>
<path d="M24 300H300V336H24Z" fill="${K}"/>${stack(188, 300, left, 96)}<g transform="translate(36 112) scale(.56)">${art.replace('class="cover"', 'width="240" height="340"')}</g>
${Array.from({ length: people }, (_, i) => fan(i)).join('')}${sfx(fill > 0.6 ? 380 : 400, 178, fill > 0.6 ? 66 : 50, -5, mood)}`, `The bookshop on release day: ${people ? `${people} people wait` : 'nobody waits'}, ${left ? 'and a pile is left over' : 'and the table is empty'}`);
}

export const flash = (seed) => box(1100, 520, `<rect width="1100" height="520" fill="${K}"/>${burst(550, 260, 900, 250, 150, seed, '#fff')}`, 'Focus lines');
