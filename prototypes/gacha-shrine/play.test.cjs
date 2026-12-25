// Plays the page in a real browser: node play.test.cjs [folder for screenshots]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const out = process.argv[2], url = 'file://' + path.join(__dirname, 'index.html');
(async () => {
  const b = await chromium.launch();
  await Promise.all([['desktop', 1280, 760], ['phone', 390, 844], ['pane', 720, 800], ['small', 360, 640]].map(async ([name, width, height]) => {
    const p = await b.newPage({ viewport: { width, height } }), bad = []; p.on('pageerror', (e) => bad.push(e.message));
    const shot = (n) => out && p.screenshot({ path: `${out}/${name}-${n}.png` });
    await p.goto(url); await p.waitForTimeout(400); await shot('0help'); await p.click('#help [data-close]'); await p.waitForTimeout(200); await shot('1start');
    for (let i = 0; i < 6; i++) {
      await p.click('#pull-' + ['self', 'fortune', 'destiny'][i % 3]); await p.waitForSelector('#card[open]:not(.closed)'); if (i === 1) await shot('2card');
      await p.click(i === 4 ? '#burn' : '#hang');
    }
    assert.equal(await p.textContent('#coins'), '8');
    await p.reload(); assert.equal(await p.textContent('#coins'), '8', 'a reload keeps the life'); assert(await p.locator('.plaque.full').count() > 0);
    if (await p.isEnabled('#heaven')) await p.click('#heaven'); await p.waitForSelector('#live:enabled'); await p.waitForTimeout(100); await shot('3full');
    await p.click('#live'); for (let i = 0; i < 6; i++) { await p.waitForTimeout(1500); await shot('4scene' + i); await p.click('#next'); }
    assert(await p.isVisible('#verdict')); await shot('5verdict'); await p.click('#verdict-shelf'); await p.waitForTimeout(100); await shot('6shelf'); await p.click('#shelf [data-close]'); await p.click('#again');
    assert.equal(await p.textContent('#coins'), '14'); assert.equal(await p.locator('.plaque.full').count(), 0);
    // Hang a known story by hand and make sure the verdict names it.
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('isekai-gacha-shrine')), c = SHRINE_DATA.canon.find((x) => x.key === 'konosuba'); s.life = Object.fromEntries(Object.entries(c.need).map(([k, v]) => [k, v[0]])); s.life.place = 'floating-city'; localStorage.setItem('isekai-gacha-shrine', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(300); await shot('7known'); await p.click('#live'); await p.click('#skip'); assert.equal(await p.textContent('#verdict-title'), 'KonoSuba'); assert.match(await p.textContent('#stamp'), /7 of 8/); await shot('8known');
    await p.click('#again'); assert.match(await p.textContent('#shelf-count'), /^1/);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(wide <= 0, name + ' is too wide');
    assert.deepEqual(bad, []); console.log(name, 'ok');
  }));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
