// Plays the machine without a screen and prints how often things happen. Run: node prototypes/pachinko/odds.mjs [lives]
import './rules.js';
import './physics.js';
import { buildData } from './build.mjs';

const lives = +process.argv[2] || 1000;
const data = buildData();
const game = Rules.create(data);

// aim: 'blind' fires at random strengths, 'fan' aims at pockets that fit a real story.
function play(aim) {
  const hist = [0, 0, 0, 0, 0, 0], hits = [0, 0, 0, 0, 0];
  let fired = 0, paid = 0, bonus = 0, time = 0, pulls = [], done = 0, cups, flip = 0;
  const board = Board.create({
    onCup(i) {
      if (flip > 0) { paid++; return; }
      hits[i]++;
      const id = cups[i]; pulls.push(id); paid += game.cupPay(game.byId.get(id));
      if (pulls.length === 5) { const n = game.closest(pulls).score; hist[n]++; paid += Rules.LIFE_PAY[n]; pulls = []; done++; }
      flip = 0.7; set();
    },
    onBonus() { bonus++; paid += 4; }, onLost() {},
  });
  const set = () => { cups = game.deal(pulls, false); const r = game.reach(pulls); board.cups.forEach((c, i) => { c.open = !!r && r.some((s) => s.slots[pulls.length].includes(cups[i])); }); };
  set();
  for (let t = 0; done < lives; t++) {
    if (t % 60 === 0 && board.balls.length < 3) {
      let p = Math.random();
      if (aim === 'fan') {
        const { stories } = game.closest(pulls);
        const good = cups.map((id, i) => stories.some((s) => s.slots[pulls.length].includes(id)) ? i : -1).filter((i) => i >= 0);
        if (good.length) p = 0.1 + 0.2 * game.pick(good);
      }
      board.launch(p); fired++;
    }
    board.step(1 / 120); flip -= 1 / 120; time += 1 / 120;
  }
  const pc = (n) => (100 * n / lives).toFixed(1) + '%';
  console.log(`${aim}: real story ${pc(hist[5])}, four of five ${pc(hist[4])}, three ${pc(hist[3])}; ` +
    `${(fired / lives).toFixed(1)} souls fired and ${(paid / lives).toFixed(1)} paid per life, ${(time / lives).toFixed(0)} s; ` +
    `bonus ${(bonus / lives).toFixed(2)}; pockets ${hits.map((h) => (h / lives / 5 * 100).toFixed(0)).join('/')}`);
}
play('blind'); play('fan');
console.log(`honest machine: 1 life in ${Math.round(1 / game.honestOdds).toLocaleString('en')}`);
