// Plays whole stories in a real browser, with random choices and the auto battler, and reports how long they take a person.
// npm run playtest -- [stories] [seed]      (needs Playwright)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright'); // require also finds a global install
const [stories, seed] = [+process.argv[2] || 3, +process.argv[3] || 1],
  root = fileURLToPath(new URL('../game', import.meta.url));
const server = http.createServer((q, r) => {
  try {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    r.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'text/html');
    r.end(fs.readFileSync(f));
  } catch {
    r.statusCode = 404;
    r.end();
  }
});
const inPage = ({ stories, seed }) => {
  window.__bot = () => {
    const G = globalThis.G,
      D = G.D,
      R = (G.dice = G.rng(seed)),
      out = (window.report = { done: false, eps: [], ends: [], errors: [], fights: [], choices: 0, unhelpful: 0 });
    let last = 0,
      n = 0;
    G.save.opts.live = 0;
    const bad = (e) => {
      out.errors.push(String(e?.stack || e).slice(0, 600));
      out.done = true;
    };
    addEventListener('unhandledrejection', (e) => bad(e.reason));
    addEventListener('error', (e) => bad(e.error || e.message));
    const after = G.Flow.after;
    G.Flow.after = async (s, eps) => {
      out.eps.push({
        st: n + 1,
        s: s.season,
        e: s.ep,
        arc: s.arcs[s.season - 1],
        mins: +((G.clock - last) / 60).toFixed(1),
        rating: Math.round(s.rating),
        seen: s.epSeen.length,
        book: Object.keys(G.save.book).length,
        lv: s.hero.lv,
        crew: s.crew.length,
        gold: s.gold,
        deaths: s.deaths,
      });
      last = G.clock;
      return after(s, eps);
    };
    G.bot = {
      crash: bad,
      pick: (o) => {
        out.choices++;
        return R.int(0, o.length - 1);
      },
      answer: (v) => {
        if (v.includes('new') && v.includes('book')) {
          if (n >= stories) {
            out.done = true;
            return new Promise(() => 0);
          }
          return v.includes('go') && R.chance(0.7) ? 'go' : 'new';
        }
        if (v.includes('on')) return R.chance(0.85) ? 'on' : 'new';
        for (const k of ['go', 'yes']) if (v.includes(k)) return k;
        return R.pick(v);
      },
      fought: (r, o, b) =>
        out.fights.push({
          boss: o.boss,
          lv: Math.round(o.lv),
          rounds: b.round,
          left: +(b.party.reduce((t, p) => t + p.hp / p.max, 0) / b.party.length).toFixed(2),
          size: b.party.length,
        }),
      finished: (s, how) => {
        n++;
        out.ends.push({ title: s.title, how, tropes: s.seen.length, deaths: s.deaths, like: G.closest(s).title });
      },
      vote: (s, c, ok) => (out.votes = [...(out.votes || []), [s.season, Math.round(s.rating), +c.toFixed(2), ok]]),
      async walk({ things, foes, over, doing, hit }) {
        await 0;
        const end = things.find((t) => t.boss || t.exit),
          list = R.shuffle(things.filter((t) => (t !== end && t.bot !== undefined ? t.bot : t !== end))).sort((a, b) => a.x - b.x),
          mobs = foes.filter(() => R.chance(0.75));
        try {
          for (const t of list) {
            while (mobs.length && mobs[0].x < t.x && !over()) await hit(mobs.shift());
            if (over()) return;
            if (!t.gone && t.act) await doing(t);
          }
          while (mobs.length && !over()) await hit(mobs.shift());
          if (!end) while (!over()) await doing(R.pick(things));
          if (!over()) await doing(end);
          if (!over()) bad('stuck: nothing here ends the walk');
        } catch (e) {
          bad(e);
        }
      },
    };
    setInterval(() => {
      try {
        G.W.update(0.2);
      } catch (e) {
        bad(e);
      }
    }, 20);
    G.Flow.title().catch(bad);
  };
};
(async () => {
  await new Promise((r) => server.listen(0, r));
  const b = await chromium.launch(),
    p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.route(/fonts\.g/, (r) => r.abort());
  p.on('pageerror', (e) => console.log('ERROR', e.message, (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await p.addInitScript(inPage, { stories, seed });
  await p.goto(`http://localhost:${server.address().port}/index.html`);
  const t0 = Date.now();
  while (Date.now() - t0 < 55000 + stories * 25000) {
    if (await p.evaluate(() => window.report?.done)) break;
    await new Promise((r) => setTimeout(r, 400));
  }
  const r = await p.evaluate(() => window.report);
  await b.close();
  server.close();
  for (const e of r.eps)
    console.log(
      `story ${e.st} S${e.s}E${e.e} ${e.arc.padEnd(10)} ${String(e.mins).padStart(5)} min  audience ${e.rating}  tropes ${e.seen}  book ${e.book}  lv ${e.lv}  crew ${e.crew}  gold ${e.gold}  deaths ${e.deaths}`,
    );
  for (const e of r.ends) console.log('END', JSON.stringify(e));
  console.log('votes', JSON.stringify(r.votes));
  const f = (l) =>
    `${l.length} fights, ${(l.reduce((n, x) => n + x.rounds, 0) / l.length).toFixed(1)} rounds, ${Math.round((100 * l.reduce((n, x) => n + x.left, 0)) / l.length)}% health left`;
  if (r.fights.length) console.log('ordinary:', f(r.fights.filter((x) => !x.boss)), '| bosses:', f(r.fights.filter((x) => x.boss)));
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s, ${r.choices} choices, finished: ${r.done}`);
  for (const e of r.errors) console.log('ERROR', e);
  process.exit(r.errors.length || !r.done ? 1 : 0);
})();
