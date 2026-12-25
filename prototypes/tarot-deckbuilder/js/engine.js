// The rules, with no drawing. State is plain JSON, so it can be saved, restored and tested in Node.
import { POSITIONS, SUITS, suitOf } from './suits.js';

export const HAND = 5, WILL = 3, LIFE = 45;
// Cutting the deck for three new cards costs life, and more each time.
export const cutCost = (s) => 5 + 3 * s.cuts;
export const STEPS = ['draft', 'draft', 'trial', 'spoils', 'draft', 'trial', 'spoils', 'draft', 'trial', 'spoils',
  'draft', 'trial', 'spoils', 'draft', 'trial', 'draft', 'reveal'];
// How often a draft slot is filled from a story the spread still matches exactly.
const PULL_DRAFT = 0.2, PULL_DEAL = 0.34;
const FOES = [
  { hp: 30, hit: 7 }, { hp: 48, hit: 10 }, { hp: 72, hit: 12 }, { hp: 100, hit: 15 }, { hp: 134, hit: 17 },
];

export function makeEngine(cards, stories) {
  const card = new Map(cards.map((c) => [c.id, c]));
  const storyByKey = new Map(stories.map((s) => [s.key, s]));
  const pool = POSITIONS.map((_, i) => [...new Set(stories.flatMap((s) => s.cards[i]))]);
  const wild = POSITIONS.map((_, i) => cards.filter((c) => c.place === i).map((c) => c.id));
  const cliches = cards.filter((c) => c.common === 5);
  const beasts = cards.filter((c) => /Races/.test(c.cat) && c.place === 5).map((c) => c.id);
  const rotten = cards.filter((c) => /Villains/.test(c.cat)).map((c) => c.id);

  // mulberry32, with the seed kept in the state
  const rnd = (s) => {
    s.seed = (s.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const suit = (id) => suitOf[card.get(id).art];
  /** Stories whose every card so far has been laid in its own place. */
  const alive = (spread) => stories.filter((st) => spread.every((id, i) => st.cards[i].includes(id)));
  /** How many cards of the spread sit in the right place for each story, best first. */
  const matches = (spread) => stories
    .map((st) => ({ key: st.key, hits: st.cards.map((ok, i) => ok.includes(spread[i])) }))
    .map((m) => ({ ...m, n: m.hits.filter(Boolean).length }))
    .sort((a, b) => b.n - a.n);
  const related = (a, b) => { const t = card.get(b).ties; return card.get(a).ties.some((k) => t.includes(k)); };
  /** Largest number of laid cards that one story has in common with this one, in the right places. */
  const thread = (spread, id) => {
    const i = spread.length;
    return Math.max(0, ...stories.filter((st) => st.cards[i]?.includes(id))
      .map((st) => spread.filter((x, j) => st.cards[j].includes(x)).length));
  };

  function drawFate(s, taken = [], pull = PULL_DRAFT) {
    const i = s.spread.length;
    const free = (id) => !s.spread.includes(id) && !taken.includes(id);
    if (i > 0 && rnd(s) < pull) {
      const ok = alive(s.spread).flatMap((st) => st.cards[i]).filter(free);
      if (ok.length) return pick(s, ok);
    }
    const from = rnd(s) < 0.7 ? pool[i] : wild[i];
    return pick(s, from.filter(free));
  }
  function offerFate(s) { s.offer = []; while (s.offer.length < 3) s.offer.push(drawFate(s, s.offer)); }

  const cost = (c) => { const n = card.get(c.id).common; return n === 5 ? 0 : n >= 3 ? 1 : 2; };
  const BASE = { 5: 3, 4: 6, 3: 7, 2: 13, 1: 15 };
  function power(s, c) {
    let v = BASE[card.get(c.id).common] + s.spread.filter((id) => suit(id) === suit(c.id)).length;
    if (c.major) v = Math.round(v * 1.4);
    return v;
  }
  /** What the card does, as data. `rev` is whether it lies upside down. */
  function effect(s, c, rev = c.rev) {
    const v = power(s, c), k = suit(c.id), kin = s.trial?.kindle || 0;
    if (k === 'swords') return rev ? { hit: Math.round(v * 1.5) + kin, hurt: 2 } : { hit: v + kin };
    if (k === 'coins') return rev ? { bash: v * 2 + kin } : { ward: v };
    if (k === 'cups') return rev ? { weaken: Math.max(1, Math.round(v / 5)), draw: 1 } : { heal: Math.ceil(v / 2), draw: 1 };
    return rev ? { burn: Math.ceil(v / 2) } : { kindle: Math.max(1, Math.round(v / 4)) };
  }
  const SAY = {
    hit: (n) => `Strike for ${n}`, hurt: (n) => `lose ${n} life`, ward: (n) => `Gain ${n} ward`,
    bash: (n) => `Strike with your ward, up to ${n}`, heal: (n) => `Heal ${n}`, draw: (n) => `draw ${n}`,
    weaken: (n) => `Its blows weaken by ${n}`, burn: (n) => `Burn ${n}`, kindle: (n) => `All strikes +${n} this trial`,
  };
  const describe = (e) => Object.entries(e).map(([k, n]) => SAY[k](n)).join(', ') + '.';

  function newRun(seed) {
    const s = { v: 1, seed: seed | 0, step: 0, phase: 'draft', spread: [], deck: [], uid: 0, hp: LIFE, max: LIFE, offer: [], trial: null, trials: 0, cuts: 0, returned: false, dead: false };
    // Every soul starts as a heap of clichés: two of each suit, plus one more sword and coin.
    for (const k of ['swords', 'swords', 'swords', 'coins', 'coins', 'coins', 'cups', 'cups', 'wands', 'wands'])
      addCard(s, pick(s, cliches.filter((c) => suitOf[c.art] === k && !s.deck.some((d) => d.id === c.id))).id);
    // Two of the starters are plain good cards so the first trial is fair.
    for (const k of ['swords', 'coins']) addCard(s, pick(s, cards.filter((c) => c.common === 4 && suitOf[c.art] === k)).id);
    offerFate(s);
    return s;
  }
  function addCard(s, id, major = false) { s.deck.push({ uid: ++s.uid, id, major }); }

  function enter(s) {
    s.phase = STEPS[s.step];
    if (s.phase === 'draft') offerFate(s);
    if (s.phase === 'spoils') {
      s.offer = [];
      while (s.offer.length < 3) {
        const c = pick(s, cards);
        // Leans away from clichés, which the deck already has plenty of.
        if ((c.common === 5 && rnd(s) < 0.75) || s.offer.includes(c.id) || s.deck.some((d) => d.id === c.id)) continue;
        s.offer.push(c.id);
      }
    }
    if (s.phase === 'trial') startTrial(s);
  }
  const advance = (s) => { s.step++; enter(s); };

  function chooseFate(s, id) {
    if (s.phase !== 'draft' || !s.offer.includes(id)) return false;
    s.spread.push(id);
    addCard(s, id, true);
    advance(s);
    return true;
  }
  function cutDeck(s) {
    if (s.phase !== 'draft' || s.hp <= cutCost(s)) return false;
    s.hp -= cutCost(s);
    s.cuts++;
    offerFate(s);
    return true;
  }
  function takeSpoils(s, { add, burn } = {}) {
    if (s.phase !== 'spoils') return false;
    if (add) { if (!s.offer.includes(add)) return false; addCard(s, add); }
    if (burn) {
      if (s.deck.length <= HAND + 2) return false;
      const i = s.deck.findIndex((d) => d.uid === burn && !d.major);
      if (i < 0) return false;
      s.deck.splice(i, 1);
    }
    advance(s);
    return true;
  }

  function startTrial(s) {
    const f = FOES[s.trials], last = s.trials === FOES.length - 1;
    const id = last ? s.spread[5] : pick(s, (s.trials % 2 ? rotten : beasts).filter((x) => !s.spread.includes(x)));
    s.trial = { id, hp: f.hp, max: f.hp, base: f.hit, ward: 0, foeWard: 0, kindle: 0, burn: 0, weak: 0, turn: 0, will: WILL, turns: 1,
      draw: shuffle(s, s.deck.map((d) => ({ ...d }))), hand: [], disc: [], lastId: null, omen: false, last };
    s.check = null;
    s.check = JSON.stringify(s);
    beginTurn(s);
  }
  function drawCards(s, n, events) {
    const t = s.trial;
    for (; n > 0; n--) {
      if (!t.draw.length) { t.draw = shuffle(s, t.disc); t.disc = []; }
      const c = t.draw.pop();
      if (!c) return;
      c.rev = t.omen || rnd(s) < 0.35;
      t.hand.push(c);
      events?.push({ t: 'draw', uid: c.uid });
    }
  }
  function beginTurn(s) {
    const t = s.trial;
    Object.assign(t, { turn: t.turn + 1, will: WILL, turns: 1, ward: 0, lastId: null });
    const n = t.turn % 4, grow = Math.floor((t.turn - 1) / 4) * 3;
    const hit = Math.max(1, t.base + grow - t.weak);
    // Strike, double strike, brace, then a curse that turns the next hand upside down.
    t.intent = n === 1 ? { kind: 'strike', n: hit } : n === 2 ? { kind: 'double', n: Math.max(1, Math.round((t.base + grow) * 0.6) - t.weak) }
      : n === 3 ? { kind: 'brace', n: Math.max(1, Math.round(hit * 0.6)), ward: Math.round(t.base * 0.8) } : { kind: 'omen', n: Math.max(1, Math.round(hit * 0.8)) };
    drawCards(s, HAND - t.hand.length);
    t.omen = false;
  }
  function turnCard(s, uid) {
    const c = s.trial?.hand.find((x) => x.uid === uid);
    if (!c || s.trial.turns < 1) return false;
    s.trial.turns--;
    c.rev = !c.rev;
    return true;
  }
  const echoes = (s, c) => !!s.trial?.lastId && related(s.trial.lastId, c.id);

  /** Plays a card and returns what happened, in order, for the screen to act out. */
  function play(s, uid) {
    const t = s.trial, i = t?.hand.findIndex((x) => x.uid === uid) ?? -1;
    if (s.phase !== 'trial' || i < 0) return null;
    const c = t.hand[i], price = cost(c);
    if (price > t.will) return null;
    t.will -= price;
    t.hand.splice(i, 1);
    const ev = [];
    const times = echoes(s, c) ? 2 : 1;
    if (times === 2) ev.push({ t: 'echo' });
    for (let k = 0; k < times && t.hp > 0; k++) {
      const e = effect(s, c);
      if (e.bash) e.hit = Math.min(e.bash, t.ward + t.kindle);
      if (e.hit) {
        const soak = Math.min(t.foeWard, e.hit);
        t.foeWard -= soak; t.hp -= e.hit - soak;
        ev.push({ t: 'hit', n: e.hit - soak, soak });
      }
      if (e.hurt) { s.hp = Math.max(1, s.hp - e.hurt); ev.push({ t: 'hurt', n: e.hurt }); }
      if (e.ward) { t.ward += e.ward; ev.push({ t: 'ward', n: e.ward }); }
      if (e.heal) { const h = Math.min(e.heal, s.max - s.hp); s.hp += h; ev.push({ t: 'heal', n: h }); }
      if (e.weaken) { t.weak += e.weaken; t.intent.n = Math.max(1, t.intent.n - e.weaken); ev.push({ t: 'weaken', n: e.weaken }); }
      if (e.burn) { t.burn += e.burn; ev.push({ t: 'burn', n: e.burn }); }
      if (e.kindle) { t.kindle += e.kindle; ev.push({ t: 'kindle', n: e.kindle }); }
      if (e.draw) drawCards(s, e.draw, ev);
    }
    t.disc.push(c);
    t.lastId = c.id;
    if (t.hp <= 0) win(s, ev);
    return ev;
  }
  function win(s, ev) {
    ev.push({ t: 'win', id: s.trial.id });
    s.trials++;
    s.hp = Math.min(s.max, s.hp + 12);
    s.trial = null; s.check = null;
    advance(s);
  }
  function endTurn(s) {
    const t = s.trial;
    if (s.phase !== 'trial') return null;
    const ev = [];
    t.disc.push(...t.hand); t.hand = [];
    t.foeWard = 0;
    if (t.burn) {
      t.hp -= t.burn; ev.push({ t: 'hit', n: t.burn, burn: true }); t.burn = Math.floor(t.burn * 0.6);
      if (t.hp <= 0) { win(s, ev); return ev; }
    }
    const { kind, n, ward } = t.intent;
    for (let k = kind === 'double' ? 2 : 1; k > 0; k--) {
      const soak = Math.min(t.ward, n);
      t.ward -= soak; s.hp -= n - soak;
      ev.push({ t: 'blow', n: n - soak, soak });
    }
    if (kind === 'brace') t.foeWard = ward;
    if (kind === 'omen') { t.omen = true; ev.push({ t: 'omen' }); }
    if (s.hp <= 0) {
      s.hp = 0;
      if (!s.returned) { s.phase = 'fallen'; ev.push({ t: 'fallen' }); } else finishDead(s);
      return ev;
    }
    beginTurn(s);
    return ev;
  }
  function finishDead(s) { s.dead = true; s.trial = null; s.check = null; s.phase = 'reveal'; }
  /** Once per reading, a dead soul may go back to the start of the trial, whole. */
  function returnByDeath(s) {
    if (s.phase !== 'fallen' || !s.check) return false;
    const seed = s.seed, back = JSON.parse(s.check);
    Object.assign(s, back, { seed, returned: true, hp: s.max });
    s.check = null;
    shuffle(s, s.trial.draw);
    beginTurn(s);
    return true;
  }
  function acceptDeath(s) { if (s.phase !== 'fallen') return false; finishDead(s); return true; }

  /** Seven cards straight off the deck, no choices. */
  function dealSeven(seed) {
    const s = { seed: seed | 0, spread: [] };
    while (s.spread.length < 7) s.spread.push(drawFate(s, [], PULL_DEAL));
    return s.spread;
  }

  return { card, storyByKey, stories, suit, alive, matches, thread, related, cost, power, effect, describe, echoes, newRun, chooseFate, cutDeck,
    takeSpoils, turnCard, play, endTurn, returnByDeath, acceptDeath, dealSeven };
}
