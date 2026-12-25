// The rules of the machine, with no drawing in them, so tests and the odds script can run them too.
globalThis.Rules = {
  STAGES: [
    { name: 'How you left', ask: 'How does this life end?' },
    { name: 'Who you wake up as', ask: 'Who are you now?' },
    { name: 'Your edge', ask: 'What is your edge?' },
    { name: 'Who you meet', ask: 'Who do you meet?' },
    { name: 'What happens', ask: 'And then what?' },
  ],
  CUPS: 5,
  BAIT: [3, 4, 4, 4, 3],          // pockets per pull that the rigged machine fills from real stories
  LIFE_PAY: [0, 0, 1, 3, 12, 100], // souls paid for a finished life, by tropes shared with a real story

  // data: { tropes: [{ id, name, common, text, stage }], stories: [{ key, title, line, slots: [[id, ...] x5] }] }
  create(data, rng = Math.random) {
    const R = this;
    const byId = new Map(data.tropes.map((t) => [t.id, t]));
    const pools = [0, 1, 2, 3, 4, 5].map((s) => data.tropes.filter((t) => t.stage === s));
    const pick = (a) => a[Math.floor(rng() * a.length)];
    const shared = (story, pulls) => pulls.reduce((n, id, i) => n + story.slots[i].includes(id), 0);

    // The real stories that share the most with this life so far.
    function closest(pulls) {
      let score = 0, stories = [];
      for (const s of data.stories) {
        const n = shared(s, pulls);
        if (n > score) { score = n; stories = [s]; } else if (n === score) stories.push(s);
      }
      return { score, stories };
    }

    // Five tropes for the next pull. Any trope of the stage can appear, honest or not.
    function deal(pulls, honest) {
      const stage = pulls.length, out = new Set();
      if (!honest) {
        const { stories } = closest(pulls);
        for (let i = 0; i < R.BAIT[stage]; i++) out.add(pick(pick(stories).slots[stage]));
      }
      while (out.size < R.CUPS) out.add(pick(pools[stage]).id);
      const cups = [...out];
      // In reach, a story with a single answer gets it in two pockets.
      const near = honest ? null : reach(pulls);
      if (near) {
        const fits = (id) => near.some((s) => s.slots[stage].includes(id));
        if (cups.filter(fits).length === 1) cups[cups.findLastIndex((id) => !fits(id))] = cups.find(fits);
      }
      for (let i = cups.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [cups[i], cups[j]] = [cups[j], cups[i]];
      }
      return cups;
    }

    // Reach: three or more pulls, and all of them fit one real story.
    function reach(pulls) {
      const c = closest(pulls);
      return pulls.length >= 3 && pulls.length < 5 && c.score === pulls.length ? c.stories : null;
    }

    const cupPay = (t) => (t.common <= 2 ? 2 : 1); // rarer tropes pay more
    // Chance that five blind pulls spell a real story when nothing is rigged.
    const honestOdds = data.stories.reduce(
      (p, s) => p + s.slots.reduce((q, alt, i) => q * alt.length / pools[i].length, 1), 0);

    return { byId, pools, pick, closest, deal, reach, cupPay, honestOdds };
  },
};
