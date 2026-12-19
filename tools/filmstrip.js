// Captures frames while the game plays, starting from a moment you name, and lays them out as one sheet.
//   node tools/filmstrip.js --from "M.grab - .5" --n 16 --every 300 --out /tmp/strip.png [--clip x,y,w,h] [--cols 8] [--dpr 1] [--html path]
// --from is any JS expression of the game's globals; frames are --every ms apart in real time.
const { open, sheet } = require('./lib'); const fs = require('fs'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => { const out = path.resolve(arg('out', '/tmp/strip.png')), dir = out.replace(/\.png$/, '') + '-frames'; fs.mkdirSync(dir, { recursive: true });
  const g = await open({ html: arg('html'), dpr: +arg('dpr', 1) }); const { page } = g; const clip = arg('clip') ? (([x, y, width, height]) => ({ x, y, width, height }))(arg('clip').split(',').map(Number)) : undefined;
  await page.evaluate(`T = ${arg('from', '0')}`); const files = [];
  for (let i = 0; i < +arg('n', 12); i++) { await page.waitForTimeout(+arg('every', 300)); const t = await page.evaluate('T.toFixed(2)'); const f = `${dir}/${String(i).padStart(2, '0')}_T${t}.png`; await page.screenshot({ path: f, clip }); files.push(f); }
  await sheet(g.browser, files, out, +arg('cols', 8), +arg('width', clip ? clip.width : 195)); console.log('sheet:', out, '| errors:', g.errors.length ? g.errors.slice(0, 5) : 'none'); await g.close(); })();
