// Stills of a moment, to look at closely. Plays the diary from the start (fast) so every page is built, then steps through.
//   node tools/strip.js /tmp/a "WEDNESDAY.K.leap" "WEDNESDAY.K.land" 12 6 310
const { open, sheet } = require('./lib'); const fs = require('fs');
(async () => { const [,, out, from, to, n, cols, width] = process.argv; const g = await open({}); const { page } = g; const dir = out + '-f'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await page.evaluate('window.requestAnimationFrame = () => 0'); await page.waitForTimeout(200);
  console.log(await page.evaluate(`(() => { fast = false; OPENAT = -1e5; const now = performance.now() + 5000; let n = 0; const st = d => { last = now; T += d; draw(now); }; while (ENDT > 1e8 && n++ < 9000) st(.1); return JSON.stringify({ end: T, FERR, turns: TL.filter(i => i.k === 'turn').map(i => +i.t0.toFixed(1)) }); })()`));
  const a = await page.evaluate(from), b = await page.evaluate(to), files = [];
  for (let i = 0; i < +n; i++) { const t = a + (b - a) * i / (n - 1); await page.evaluate(`(() => { const t = ${t}, now = performance.now() + 5000; for (let j = 8; j >= 0; j--) { T = t - j * .03; last = now; draw(now); } })()`); const f = `${dir}/${String(i).padStart(2, '0')}_${t.toFixed(1)}.png`; await page.screenshot({ path: f }); files.push(f); }
  await sheet(g.browser, files, out + '.png', +cols || 8, +width || 230); console.log('errors', g.errors.slice(0, 5)); await g.close(); })();
