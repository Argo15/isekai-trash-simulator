import test from 'node:test';
import assert from 'node:assert/strict';
import { Office, BOXES, NOTICES, WISHES, noticeFor } from './public/game.js';
import { PEOPLE } from './public/people.js';
import { buildOffice } from './build.mjs';

const data = buildOffice();
const office = new Office(data);
const formFor = (s, n = 6) => Object.fromEntries(BOXES.slice(0, n).map((b) => [b.id, s.boxes[b.id][0]]));

test('every story can be recreated from slips the machine can issue', () => {
  for (const s of data.stories) {
    const top = office.matches(formFor(s))[0];
    assert.equal(top.n, 6, s.key);
    assert.equal(top.story.key, s.key, 'two stories share a full set of slips');
  }
});

test('any slip can come out of an empty machine, story or not', () => {
  for (const b of BOXES) {
    const { pool, total } = office.pools[b.id];
    let sum = 0;
    for (const { s, w } of pool) {
      const [id] = office.pull({}, b.id, { size: 1, rng: (() => { let first = true; return () => (first ? (first = false, (sum + w / 2) / total) : 0.5); })() });
      assert.equal(id, s.id);
      sum += w;
    }
  }
});

test('a pull gives different slips for the right box', () => {
  const form = formFor(data.stories[0], 3);
  for (let i = 0; i < 500; i++) {
    const tray = office.pull(form, 'plot', { size: 4, sticky: true });
    assert.equal(new Set(tray).size, 4);
    for (const id of tray) assert.equal(office.slips.get(id).box, 'plot');
  }
});

test('a story pays once in full, and a broken notice is fined', () => {
  const s = data.stories.find((x) => x.key === 'mushoku');
  const first = office.settle(formFor(s), 'rest', NOTICES[0], []);
  const again = office.settle(formFor(s), 'rest', NOTICES[0], ['mushoku']);
  assert.equal(first.story.key, 'mushoku');
  assert.ok(first.total > again.total);
  assert.ok(office.settle(formFor(s), 'rest', NOTICES.find((n) => n.id === 'fleet'), []).broken);
});

test('every request can be granted and every day has a notice', () => {
  for (const p of PEOPLE) assert.ok(data.slips.some(WISHES[p.wish].test), p.name);
  for (let day = 0; day < 60; day++) assert.ok(noticeFor(day), `day ${day}`);
});
