// Plays the whole game through, scribbling at each gate like a player, and reports errors and where the time goes.
//   node tools/play.js [--html path] [--speed fast|real] [--out dir]
// fast: holds Space (the game's own fast-forward, x3.2) except at gates. real: plays in real time (about 4-5 minutes).
const { open, timeline, scribble } = require('./lib'); const fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
// where a player would scribble, in screen pixels: all over the bubbles, or along the blank line
const GATEBOX = `(() => { const L = LAY, ln = TL.find(i => i.k === 'text' && /tuesday was/.test(i.s)), b = GATE.kind === 'bub' ? [Math.min(...BUB.map(b => b.x)) + 4, Math.min(...BUB.map(b => b.y)) + 4, Math.max(...BUB.map(b => b.x + b.w)) - 4, Math.max(...BUB.map(b => b.y + b.h)) - 4] : [206, (ln ? ln.y : 466) - 22, 366, (ln ? ln.y : 466) - 4];
  return [b[0] * L.s + L.x, b[1] * L.s + L.y, (b[2] - b[0]) * L.s, (b[3] - b[1]) * L.s]; })()`;
(async () => { const out = arg('out', '/tmp/play'); fs.mkdirSync(out, { recursive: true }); const g = await open({ html: arg('html') }); const { page } = g, fast = arg('speed', 'fast') === 'fast';
  const before = await timeline(page); console.log('scheduled before any gate:', JSON.stringify({ M: before.M, turns: before.turns, TEND: before.TEND }));
  if (fast) await page.keyboard.down('Space'); let lastPage = -1, gates = 0, stuck = 0, lastT = -1; const t0 = Date.now();
  for (let i = 0; i < 400; i++) { await page.waitForTimeout(1000); const s = await page.evaluate(`({ T: +T.toFixed(1), p: CURPAGE, d: DRAWMODE, end: +Math.min(TEND, 1e6).toFixed(1), done: typeof DONE2 !== 'undefined' && T > DONE2 + 2 })`);
    if (s.p !== lastPage) { console.log(`page ${s.p} at T=${s.T} (wall ${((Date.now() - t0) / 1000).toFixed(0)}s)`); await page.screenshot({ path: `${out}/page${s.p}-start.png` }); lastPage = s.p; }
    if (s.d) { gates++; console.log(`gate at T=${s.T}: scribbling`); await page.screenshot({ path: `${out}/gate${gates}.png` }); if (fast) await page.keyboard.up('Space'); await scribble(page, ...(await page.evaluate(GATEBOX))); await page.waitForTimeout(3500); if (fast) await page.keyboard.down('Space'); }
    if (s.done) { console.log(`finished at T=${s.T} (wall ${((Date.now() - t0) / 1000).toFixed(0)}s)`); break; }
    stuck = s.T === lastT && !s.d ? stuck + 1 : 0; lastT = s.T; if (stuck > 8) { console.log('STUCK: time is not moving at T=' + s.T); break; } }
  await page.screenshot({ path: `${out}/end.png` }); console.log('errors:', g.errors.length ? g.errors.slice(0, 10) : 'none'); console.log('screens in', out); await g.close(); })();
