// The rules, with no drawing: what each gate offers, and which real story the load is turning into.
{
  const { slots, canon } = globalThis.TRUCK_STORIES;
  const { pools, titles } = globalThis.TRUCK_TROPES;
  const WAVES = 3;            // gates per slot
  const keys = Object.keys(canon);
  const pick = (list, rng) => list[Math.floor(rng() * list.length)];
  const fits = (key, slot, name) => canon[key][slot].includes(name);

  // Every series with how many picked tropes match it, best first.
  const matches = (load) => keys
    .map((key) => ({ key, title: titles[key], hits: load.map((t, i) => !!t && fits(key, i, t.name)) }))
    .map((m) => ({ ...m, count: m.hits.filter(Boolean).length }))
    .sort((a, b) => b.count - a.count);

  // The series the other slots point to most strongly. Empty until something matches.
  function leaders(load, slot) {
    const others = matches(load.map((t, i) => (i === slot ? null : t)));
    return others[0].count ? others.filter((m) => m.count === others[0].count).map((m) => m.key) : [];
  }

  // One gate: three lanes. The first gate of a slot offers three new tropes, later ones offer
  // two new tropes and a lane that keeps what is already loaded.
  // With `pull` (a full deja vu meter), one new trope comes from a story the load still fits.
  function rollGate(load, slot, wave, pull, rng = Math.random) {
    const pool = pools[slots[slot].id];
    const held = load[slot];
    const lead = leaders(load, slot);
    const lanes = held ? [{ trope: held, keep: true }] : [];
    let pulled = false;
    if (pull && lead.length && !(held && lead.some((k) => fits(k, slot, held.name)))) {
      const name = pick(canon[pick(lead, rng)][slot], rng);
      lanes.push({ trope: pool.find((t) => t.name === name), pulled: true });
      pulled = true;
    }
    while (lanes.length < 3) {
      const trope = pick(pool, rng);
      if (!lanes.some((l) => l.trope === trope)) lanes.push({ trope });
    }
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
    for (const l of lanes) l.dejavu = lead.some((k) => fits(k, slot, l.trope.name));
    return { slot, wave, lanes, pulled };
  }

  globalThis.TruckFate = { slots, pools, titles, keys, canon, WAVES, matches, leaders, rollGate };
}
