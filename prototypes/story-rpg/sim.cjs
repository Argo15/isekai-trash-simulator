// Fights every season's battles with the auto player and prints how close they are.
// node prototypes/story-rpg/sim.cjs [runs]
for (const f of ['util', 'content-rules', 'battle-core']) require(`./js/${f}.js`);
const D = G.D,
  runs = +process.argv[2] || 60,
  R = G.rng(42);
G.foeLevel = (season, ep) => 1 + (season - 1) * 7 + (ep - 1) * 1.75;
const make = (id, lv) => {
  const life = R.pick(Object.keys(D.LIFE));
  if (id === 'hero') {
    const l = D.LIFE[life],
      [hp, mp, atk, mag, def, spd] = l.mods,
      p = R.pick(Object.values(D.POWER));
    return {
      id,
      name: 'Hero',
      lv,
      xp: 0,
      mods: { hp, mp, atk, mag, def, spd },
      el: l.el,
      skills: [l.skill, ...(p.skill ? [p.skill] : [])],
      pas: p.pas,
      plus: {},
      gear: {},
      bond: 0,
    };
  }
  const c = D.CREW[id],
    [hp, mp, atk, mag, def, spd] = c.mods;
  return { id, name: id, lv, xp: 0, mods: { hp, mp, atk, mag, def, spd }, el: c.el, plus: {}, gear: {}, bond: 0 };
};
const bosses = {
  1: ['goblinking', 'minotaur', 'general', 'demonlord'],
  2: ['empire', 'sandworm', 'fortress', 'minister'],
  3: ['dragon', 'fallen', 'gamemaster', 'truck'],
};
(async () => {
  const T = {};
  for (let k = 0; k < runs; k++) {
    const crew = R.shuffle(Object.keys(D.CREW).filter((c) => c !== 'goddess'));
    let party = [make('hero', 1)];
    for (let s = 1; s <= 3; s++)
      for (let e = 1; e <= 4; e++) {
        const lv = G.foeLevel(s, e),
          key = `S${s}E${e}`,
          t = (T[key] = T[key] || { mob: [0, 0, 0, 0], boss: [0, 0, 0, 0], lv: 0, n: 0 });
        if (s === 1 && e < 4) party.push({ ...make(crew[e], party[0].lv) });
        party.forEach((p) => {
          p.bond = Math.min(3, Math.floor((s - 1) * 1.2 + e / 3));
          const g = 1 + lv * 0.55;
          p.gear = {
            w: { st: { atk: Math.round(2 + g * 1.2), mag: Math.round(2 + g * 1.2) } },
            a: { st: { def: Math.round(1 + g), hp: Math.round(6 + g * 6) } },
          };
          p.plus = p.id === 'hero' ? { atk: lv, mag: lv, def: lv * 0.6, hp: lv * 5 } : {};
        });
        const fight = async (foes, L, kind) => {
          const b = new G.Battle({
            party: party.slice(0, 4),
            foes,
            lv: L,
            items: { potion: 3, feather: 1 },
            gold: 200,
            auto: () => true,
            rng: R,
          });
          const r = await b.run();
          const q = t[kind];
          q[0]++;
          q[1] += r.result === 'win' ? 1 : 0;
          q[2] += b.round;
          q[3] += b.party.reduce((n, p) => n + p.hp / p.max, 0) / b.party.length;
          for (const p of party) {
            p.xp += r.xp * (p.pas?.xp || 1);
            while (p.xp >= G.xpFor(p.lv)) {
              p.xp -= G.xpFor(p.lv);
              p.lv++;
            }
          }
        };
        for (let i = 0; i < 4; i++)
          await fight(
            Array.from({ length: Math.min(3, R.int(1, 2) + (party.length > 2 ? 1 : 0)) }, () => ({
              id: R.pick(
                D.FOES[
                  R.pick(s === 1 ? ['meadow', 'forest', 'cave'] : s === 2 ? ['ruins', 'swamp', 'volcano'] : ['sky', 'glitch', 'castle'])
                ],
              ),
            })),
            lv,
            'mob',
          );
        await fight([{ boss: bosses[s][e - 1] }], lv + 0.6, 'boss');
        t.lv += party[0].lv;
        t.n++;
      }
  }
  for (const k in T) {
    const t = T[k],
      f = (q) => `win ${((100 * q[1]) / q[0]).toFixed(0)}% rounds ${(q[2] / q[0]).toFixed(1)} left ${((100 * q[3]) / q[0]).toFixed(0)}%`;
    console.log(k, 'hero lv', (t.lv / t.n).toFixed(1), '| mobs', f(t.mob), '| boss', f(t.boss));
  }
})();
