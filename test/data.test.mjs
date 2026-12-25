import test from 'node:test';
import assert from 'node:assert/strict';
import { build, parseCategory } from '../scripts/build-data.mjs';

const { works, categories, tropes } = build();

test('the book holds at least 1,000 tropes', () => assert.ok(tropes.length >= 1000, `${tropes.length}`));

test('every subcategory has at least ten tropes', () => {
  for (const c of categories) for (const s of c.subs) {
    const n = tropes.filter((t) => t.sub === s.id).length;
    assert.ok(n >= 10, `${c.name} / ${s.name} has ${n}`);
  }
});

test('subcategory ids are unique', () => {
  const ids = categories.flatMap((c) => c.subs.map((s) => s.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('no two tropes share a description', () => {
  const seen = new Map();
  for (const t of tropes) {
    assert.ok(!seen.has(t.text), `${t.name} and ${seen.get(t.text)}`);
    seen.set(t.text, t.name);
  }
});

test('every listed series is used by at least one trope', () => {
  const used = new Set(tropes.flatMap((t) => t.seenIn));
  assert.deepEqual(Object.keys(works).filter((k) => !used.has(k)), []);
});

test('mistakes in a list are reported with the line', () => {
  const bad = '# A | a | b\n## S | s\nName | 9 | text |';
  assert.throws(() => parseCategory(bad, 'x.txt', {}), /x\.txt:3 Commonness/);
  assert.throws(() => parseCategory('# A | a | b\n## S | s\nName | 3 | text | nope', 'x.txt', {}), /Unknown work "nope"/);
});
