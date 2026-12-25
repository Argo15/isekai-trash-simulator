// The life simulator. No screen code in here: the page and the tests both drive it.
import { FORMS, formOf, sceneOf, EVENTS, CHEAT_LINES, CONSEQUENCE, ENDINGS, FIGHT, NAMES } from './events.js';

// A life has ten chapters. Reaching each level rolls one trope for that chapter.
export const SLOTS = [
  { id: 'arrival', label: 'Arrival', subs: ['arrival-'] },
  { id: 'self', label: 'Former self', subs: ['heroes-who', 'heroes-personality'] },
  { id: 'vessel', label: 'New vessel', subs: ['bodies-', 'heroes-roles', 'heroes-how', 'villainess-starting'] },
  { id: 'cheat', label: 'Unique skill', subs: ['powers-', 'system-windows', 'system-levels', 'system-classes'] },
  { id: 'place', label: 'Location', subs: ['places-', 'system-dungeons'] },
  { id: 'party', label: 'Party', subs: ['companions-', 'villainess-dukes', 'locals-teachers', 'locals-royals'] },
  { id: 'work', label: 'Occupation', subs: ['making-', 'beats-building', 'system-the-adv', 'villainess-plot', 'system-dungeons'] },
  { id: 'turn', label: 'Turning point', subs: ['beats-rejected', 'beats-turning', 'beats-trials', 'beats-truths', 'beats-romance', 'events-festivals', 'events-society', 'events-battles', 'events-encounters'] },
  { id: 'nemesis', label: 'Nemesis', subs: ['villains-', 'creatures-mid', 'creatures-legends', 'villainess-heroines'] },
  { id: 'ending', label: 'Ending', subs: ['endings-'] },
];

// Smaller tropes that drop between chapters. They colour the life but no story needs them.
export const DROPS = {
  vessel: { label: 'Appearance', subs: ['looks-'] },
  place: { label: 'Local law', subs: ['world-'] },
  party: { label: 'New contact', subs: ['locals-guild', 'locals-ordinary', 'creatures-peoples', 'villainess-children'] },
  work: { label: 'Item', subs: ['items-'] },
  turn: { label: 'Side episode', subs: ['events-bath'] },
  nemesis: { label: 'Genre habit', subs: ['meta-'] },
};
export const MONSTERS = ['creatures-low'];

// How hard the world leans towards a story that has already been written.
export const FATES = {
  free: { label: 'Free will', pull: 0 },
  drift: { label: 'Drift', pull: 0.65 },
  destiny: { label: 'Destiny', pull: 0.85 },
};

const THEMES = [
  ['court', ['villainess-', 'places-castles', 'places-schools', 'events-society', 'bodies-reborn-as-somebody-awful', 'arrival-into-the-story', 'locals-royals']],
  ['game', ['system-', 'arrival-into-the-game']],
  ['slow', ['making-', 'places-shops', 'beats-building', 'companions-animal', 'companions-found', 'events-festivals']],
  ['wild', ['bodies-reborn-as-a-monster', 'bodies-reborn-as-an-object', 'creatures-', 'places-wilderness', 'system-dungeons']],
  ['grudge', ['beats-rejected', 'beats-turning', 'villains-bad', 'powers-forbidden', 'arrival-summoned']],
];
const inSubs = (t, subs) => subs.some((s) => t.sub.startsWith(s));
const themesOf = (t) => THEMES.filter(([, subs]) => inSubs(t, subs)).map(([n]) => n);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sorts the catalogue into the pools that each chapter draws from.
export function prepare(tropes, stories) {
  const byName = new Map(tropes.map((t) => [t.name, t]));
  for (const t of tropes) t.themes = themesOf(t);
  const pool = (subs) => tropes.filter((t) => inSubs(t, subs));
  const keyed = stories.map((s) => ({
    ...s,
    keys: s.chapters.map((names, i) => names.map((n) => {
      const t = byName.get(n);
      if (!t) throw new Error(`${s.key}: no trope called "${n}"`);
      if (!inSubs(t, SLOTS[i].subs)) throw new Error(`${s.key}: "${n}" cannot be rolled in ${SLOTS[i].id}`);
      return t;
    })),
  }));
  return {
    tropes, byName, stories: keyed,
    pools: SLOTS.map((s) => pool(s.subs)),
    drops: Object.fromEntries(Object.entries(DROPS).map(([k, d]) => [k, pool(d.subs)])),
    monsters: pool(MONSTERS),
  };
}

export const STATS = ['STR', 'MAG', 'WIT', 'CHA', 'LUK'];
const SPECIAL = {
  'Strongest from the first page': 40, 'Maxed by accident': 60, 'Overpowered but clueless': 25, 'Overpowered and hiding it': 25,
  'Stat overflow': 99, 'Stats page that fills a page': 12, 'Truly weak and staying that way': 0.5, 'Level one forever': 0.6,
};
const REWINDS = ['Return by death', 'Save and load', 'The loop', 'Seventh time around'];

export class Life {
  constructor(world, { seed = 1, fate = 'drift' } = {}) {
    this.w = world; this.seed = seed; this.fate = fate; this.r = rng(seed);
    this.name = NAMES[Math.floor(this.r() * NAMES.length)];
    this.level = 0; this.exp = 0; this.gold = 0; this.pulls = []; this.drops = []; this.seen = new Set();
    this.stats = Object.fromEntries(STATS.map((s) => [s, 3 + Math.floor(this.r() * 5)]));
    this.maxHp = 30; this.hp = 30; this.armour = 3; this.prayers = 3; this.rewinds = 0;
    this.form = 'office'; this.scene = 'earth'; this.logOdds = 0; this.used = new Set(); this.refused = new Set();
    this.pending = null; this.queue = []; this.over = null; this.wins = 0;
  }

  has(name) { return this.pulls.some((p) => p.name === name) || this.drops.some((p) => p.name === name); }
  slot(id) { return this.pulls[SLOTS.findIndex((s) => s.id === id)]; }
  pick(list) { return list[Math.floor(this.r() * list.length)]; }

  matches(story, n = this.pulls.length) {
    let m = 0;
    for (let i = 0; i < n; i++) if (story.keys[i].includes(this.pulls[i])) m++;
    return m;
  }

  // Stories this life resembles, closest first.
  resonance() {
    return this.w.stories.map((story) => ({ story, m: this.matches(story) }))
      .filter((x) => x.m > 0).sort((a, b) => b.m - a.m);
  }

  // Chance of every trope for the next chapter. Used for the roll itself and for the odds shown to the player.
  odds() {
    const i = this.pulls.length;
    const pool = this.w.pools[i].filter((t) => !this.refused.has(t) && !this.pulls.includes(t));
    const heat = {};
    for (const p of this.pulls) for (const th of p.themes) heat[th] = (heat[th] || 0) + 1;
    const weight = pool.map((t) => t.common * (1 + 0.6 * t.themes.reduce((n, th) => n + (heat[th] || 0), 0)));
    const total = weight.reduce((a, b) => a + b, 0);
    const near = this.w.stories.map((s) => ({ keys: s.keys[i].filter((t) => pool.includes(t)), miss: i - this.matches(s) }))
      .filter((s) => s.keys.length && s.miss <= 2 && (i === 0 || s.miss < i));
    let q = 0; const lean = new Map();
    if (near.length && FATES[this.fate].pull) {
      const least = Math.min(...near.map((s) => s.miss));
      q = FATES[this.fate].pull * 0.6 ** least;
      const sum = near.reduce((n, s) => n + 0.3 ** s.miss, 0);
      for (const s of near) for (const t of s.keys) lean.set(t, (lean.get(t) || 0) + 0.3 ** s.miss / sum / s.keys.length);
    }
    return pool.map((t, k) => [t, (1 - q) * weight[k] / total + q * (lean.get(t) || 0)]);
  }

  roll() {
    const odds = this.odds();
    let x = this.r() * odds.reduce((n, [, p]) => n + p, 0), hit = odds[odds.length - 1];
    for (const o of odds) if ((x -= o[1]) <= 0) { hit = o; break; }
    this.pending = { type: 'roll', index: this.pulls.length, slot: SLOTS[this.pulls.length], trope: hit[0], p: hit[1] };
    return this.pending;
  }

  // Send the trope back. Three times a life, somebody up there listens.
  refuse() {
    if (!this.pending || this.prayers < 1) return null;
    this.prayers--; this.refused.add(this.pending.trope);
    return this.roll();
  }

  say(text, kind = 'life', extra) { this.queue.push({ type: 'log', text, kind, ...extra }); }

  accept() {
    const { trope: t, p, index, slot } = this.pending;
    this.pending = null; this.pulls.push(t); this.seen.add(t.name); this.refused.clear();
    this.logOdds += Math.log10(1 / p); this.level = index + 1; this.exp = 0;
    const before = { ...this.stats };
    const boost = SPECIAL[t.name] ?? 1;
    const lean = { arrival: 'LUK', self: 'WIT', vessel: 'STR', cheat: 'MAG', place: 'WIT', party: 'CHA', work: 'WIT', turn: 'STR', nemesis: 'STR', ending: 'LUK' }[slot.id];
    for (const s of STATS) this.stats[s] = Math.max(1, Math.round((this.stats[s] + 1 + this.r() * 3 + (s === lean ? 4 + (5 - t.common) * 2 : 0)) * boost));
    this.maxHp = Math.max(20, Math.round((this.maxHp + 10 + this.r() * 6) * (boost < 1 ? 0.8 : Math.min(boost, 10))));
    this.hp = Math.min(this.maxHp, this.hp + Math.ceil(this.maxHp * 0.5));
    if (slot.id === 'vessel') {
      const old = this.form; this.form = formOf(t);
      this.scene = 'void';
      this.say(`Race changed: ${FORMS[old].race} to ${FORMS[this.form].race}.`, 'system');
    }
    if (slot.id === 'place') { this.scene = sceneOf(t); this.say(`Location updated: ${t.name}.`, 'system'); }
    if (REWINDS.includes(t.name)) { this.rewinds = 3; this.say('Death is now a suggestion. You can rewind three of them.', 'system'); }
    const up = STATS.map((s) => [s, this.stats[s] - before[s]]).filter(([, d]) => d).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
    this.say(up.map(([s, d]) => `${s} ${d > 0 ? '+' : ''}${d}`).join(', ') + '.', 'system');
    const line = CONSEQUENCE.find(([sub]) => sub === `${slot.id}:` || t.sub.startsWith(sub));
    if (line) this.say(this.fill(this.pick(line[1]), t), 'life');
    this.beat(this.level);
    if (slot.id === 'nemesis') this.boss(t);
    if (slot.id === 'ending') return this.finish(false);
    const drop = this.w.drops[slot.id];
    this.plan = index < 2 ? 1 : 5;
    this.done = 0;
    if (drop) {
      const d = this.pick(drop); this.drops.push(d); this.seen.add(d.name);
      this.dropAt = { d, label: DROPS[slot.id].label };
    }
    return this;
  }

  // While a life is close to a story, that story's own events start happening.
  beat(chapter) {
    const best = this.resonance()[0];
    if (best && best.story.beats[chapter] && best.m >= chapter * 0.7) this.say(best.story.beats[chapter], 'omen');
  }

  fill(text, t) {
    const f = FORMS[this.form], self = this;
    const name = (id) => { const x = self.slot(id); return x ? `[${x.name}]` : '[???]'; };
    return text.replace(/\{(\w+)\}/g, (_, k) => ({
      it: t ? `[${t.name}]` : '', name: this.name, cheat: name('cheat'), place: name('place'), party: name('party'), work: name('work'),
      nemesis: name('nemesis'), vessel: name('vessel'), self: name('self'), arrival: name('arrival'),
      move: f.move, hit: f.hit, rest: f.rest, race: f.race.toLowerCase(),
    })[k] ?? `{${k}}`);
  }

  hurt(share) {
    this.hp = Math.max(0, this.hp - Math.ceil(this.maxHp * share));
    if (this.hp > 0) return;
    if (this.rewinds > 0) {
      this.rewinds--; this.hp = this.maxHp;
      this.say(`You die. The clock runs backwards. You are standing there again. Rewinds left: ${this.rewinds}.`, 'warn', { fx: 'rewind' });
    } else if (--this.armour > 0) {
      this.hp = Math.ceil(this.maxHp / 2);
      this.say(`That should have killed you. Your plot armour cracks. ${this.armour} left.`, 'warn', { fx: 'crack' });
    } else this.finish(true);
  }

  // A line that has not been used in this life yet, if there is one left.
  fresh(list, t) {
    const unused = list.filter((l) => !this.used.has(l));
    const text = this.pick(unused.length ? unused : list);
    this.used.add(text);
    return this.fill(text, t);
  }

  power() { return STATS.reduce((n, s) => n + this.stats[s], 0); }

  fight() {
    const m = this.pick(this.w.monsters); this.seen.add(m.name);
    const x = this.power() / (30 + this.level * 13) * (0.35 + this.r() * 1.25);
    this.say(this.fresh(FIGHT.meet, m), 'fight', { fx: 'foe', foe: 'small' });
    if (x > 1.2) { this.wins++; this.gold += 12 * this.level; this.say(this.fresh(FIGHT.easy), 'life', { fx: 'hit' }); }
    else if (x > 0.72) { this.wins++; this.gold += 5 * this.level; this.say(this.fresh(FIGHT.hard), 'life', { fx: 'hit' }); this.hurt(0.3); }
    else { this.say(this.fresh(FIGHT.lost), 'warn', { fx: 'hurt' }); this.hurt(0.75); }
  }

  boss(t) {
    const x = this.power() / (30 + 10 * 13) * (0.5 + this.r());
    this.say(this.fill('BOSS: {it}. The music changes.', t), 'fight', { fx: 'foe', foe: t.sub });
    this.say(this.fill(this.pick(['{party} takes the first blow for you.', 'You open with {cheat}. The boss has read about it.', 'You {hit}. The ground complains.'])), 'life', { fx: 'hit' });
    if (x > 0.62) { this.wins++; this.say(this.fill(this.pick(['It has a second health bar. You have {cheat}. It ends at dawn.', '{party} shouts your name at the right moment, and you win.'])), 'life', { fx: 'hit' }); this.beaten = true; }
    else { this.say('You lose badly, and live. It will be back.', 'warn', { fx: 'hurt' }); this.beaten = false; this.hurt(0.8); }
  }

  // One small thing that happens, chosen from what this hero can do, where they are and who is with them.
  happen() {
    const f = FORMS[this.form];
    const cheat = this.slot('cheat');
    const special = cheat && CHEAT_LINES[cheat.name];
    if (special && !this.used.has(special) && this.r() < 0.5) { this.used.add(special); return this.say(special, 'life'); }
    if (this.level >= 4 && this.r() < 0.25) return this.fight();
    const tags = new Set(['any', f.kind, this.form, this.scene, `lv${this.level}`, ...this.pulls.flatMap((p) => [p.sub, ...p.themes])]);
    const open = EVENTS.filter(([need, text]) => !this.used.has(text) && need.split(' ').every((n) => (n[0] === '!' ? !this.has2(tags, n.slice(1)) : this.has2(tags, n))));
    if (!open.length) return this.fight();
    // Lines that need more of this particular life are preferred over general ones.
    const w = open.map(([need]) => (need === 'any' ? 1 : 3)); let x = this.r() * w.reduce((a, b) => a + b, 0), i = 0;
    while ((x -= w[i]) > 0 && i < open.length - 1) i++;
    const [, text, gain] = open[i];
    this.used.add(text);
    if (gain) for (const [k, v] of Object.entries(gain)) { if (k === 'gold') this.gold = Math.max(0, this.gold + v); else this.stats[k] = Math.max(1, this.stats[k] + v); }
    this.say(this.fill(text) + (gain ? ` (${Object.entries(gain).map(([k, v]) => `${k === 'gold' ? 'G' : k} ${v > 0 ? '+' : ''}${v}`).join(', ')})` : ''), 'life');
  }
  has2(tags, n) { if (tags.has(n)) return true; for (const t of tags) if (n.endsWith('-') && t.startsWith(n)) return true; return false; }

  // The next thing to show: a log line, a roll to accept or refuse, or the end.
  step() {
    if (this.queue.length) return this.queue.shift();
    if (this.over) return { type: 'end', ...this.over };
    if (this.pending) return this.pending;
    if (this.level === 0 || this.done >= this.plan) return this.roll();
    if (this.dropAt && this.done === 2) {
      const { d, label } = this.dropAt; this.dropAt = null;
      return { type: 'log', kind: 'drop', text: `${label}: [${d.name}]. ${d.text}`, trope: d };
    }
    this.happen(); this.done++;
    this.exp = Math.min(1, this.done / this.plan);
    this.hp = Math.min(this.maxHp, this.hp + Math.ceil(this.maxHp * 0.04));
    return this.step();
  }

  finish(cancelled) {
    const ranked = this.resonance(), best = ranked[0];
    const m = best ? best.m : 0;
    const verdict = m === 10 ? 'canon' : m >= 7 ? 'route' : m >= 4 ? 'echo' : 'original';
    if (cancelled) this.say('Your plot armour breaks. The series is cancelled.', 'warn', { fx: 'crack' });
    else {
      const end = this.slot('ending');
      this.say(this.fill(this.pick(ENDINGS[end.sub]), end), 'life');
      if (verdict === 'canon') this.say(best.story.epilogue, 'omen');
    }
    this.over = { cancelled, verdict, match: m, story: best?.story ?? null, title: this.title(), odds: this.logOdds };
    return this;
  }

  title() {
    const n = (id, alt) => this.slot(id)?.name.replace(/^["“]|["”]$/g, '') ?? alt;
    const [v, c, w, p, t, a] = [n('vessel', 'Nobody'), n('cheat', 'No Skill'), n('work', 'a Nap'), n('party', 'Nobody'), n('turn', 'Chapter Eight'), n('arrival', 'I Died')];
    const options = [
      `I Got [${c}] in Another World, but All I Wanted Was [${w}]`,
      `Everyone Laughed at My [${c}] Until [${t}]`,
      `[${a}]? Never Mind That, I Have [${p}] Now`,
      `My New Life as [${v}] Is Mostly [${w}]`,
      `From [${a}] to [${t}]: The [${v}] Chronicles`,
      `[${v}] with [${c}] Would Like a Quiet Life, but [${p}] Disagrees`,
    ];
    return this.pick(options);
  }
}
