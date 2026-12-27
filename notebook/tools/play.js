// Plays the page without waiting for it, and lays out what it looked like.
//   node notebook/tools/play.js idle                          how long it takes if nobody touches anything, and everything that happens
//   node notebook/tools/play.js look /tmp/a.png 0,5,20        somebody who goes looking. stills at those seconds
//   ...and at the end: phone (the default), small, or desk
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [who = 'idle', out, times, how = 'phone'] = process.argv.slice(2), T = (times || '').split(',').filter(Boolean).map(Number).sort((a, b) => a - b);
const SIZE = { phone: { viewport: { width: 393, height: 760 }, deviceScaleFactor: +process.env.X || 2 }, small: { viewport: { width: 375, height: 548 }, deviceScaleFactor: 2 }, desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } }[how];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(SIZE), bad = [];
  p.on('pageerror', e => bad.push(e.message + '\n' + (e.stack || '').split('\n').slice(1, 4).join('\n'))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text()); });
  await p.addInitScript(() => { window.TEST = 1; }); await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.evaluate(who => { const r = rng(5); let lx = 50, ly = 90, tx = 50, ty = 90, next = 0; window.PLAYER = () => { if (who === 'idle') return; Light.touch = true; if (who === 'look') { const q = Secret.all.find(q => !q.found && Pen.kind !== BIC) || Secret.all.find(q => !q.found && q.y); if (q && !Mom.on) { tx = 40; ty = q.y - 1; } else if (Mom.on) { Light.want = null; return; } else { Light.want = null; return; } } else if (Loop.t > next) { next = Loop.t + .3 + r() * 1.6; tx = r() * 100; ty = 8 + r() * 165; } lx = approach(lx, tx, 5, .0167); ly = approach(ly, ty, 5, .0167); Light.want = [lx, ly]; Light.moved = Loop.t; }; }, who);
  await p.evaluate(() => { for (let i = 0; i < 90; i++) Loop.step(1 / 60); }); const shots = []; let sheet = 0; const snap = async t => { await p.evaluate(() => { Loop.show(); Ink.gl.finish(); }); const f = `${out}.${shots.length}.png`; await p.screenshot({ path: f }); shots.push([f, t]); };
  while (T.length && T[0] < 0) { await snap('cover'); T.shift(); }
  await p.evaluate(() => { Cover.tap(50, 60); Loop.step(1 / 60); Loop.show(); window.T0 = Loop.t; });
  let t = 0, over = 0, wall = Date.now();
  while (t < 520 && !over) { const to = T.length ? Math.min(T[0], t + 20) : t + 20; const r = await p.evaluate(to => { while (Loop.t - T0 < to && !Cover.on) { PLAYER(); Loop.step(1 / 60); } return [Loop.t - T0, Cover.on, Story.part]; }, to); t = r[0]; if (T.length && t >= T[0] - .001) { await snap(T.shift()); if (!T.length && out) break; } over = r[1]; if (bad.length) break; }
  const log = await p.evaluate(() => Snd.log.map(([t, n]) => [+(t - T0).toFixed(1), n])); if (!out) for (const [a, n] of log) if (/^say|flip|flop|lamp|switch|tear|guitar|pull/.test(n)) console.log(String(a).padStart(6), n);
  console.log(who, how, 'reached', t.toFixed(1), 's', over ? '(and closed itself)' : '', 'in', ((Date.now() - wall) / 1000).toFixed(1), 's.', bad.length ? 'ERRORS:\n' + bad.slice(0, 3).join('\n') : 'no errors'); await b.close();
  if (shots.length) { const { execFileSync } = require('child_process'), n = shots.length, W = n === 1 ? SIZE.viewport.width * SIZE.deviceScaleFactor : how === 'desk' ? 640 : 393, cols = Math.min(n, how === 'desk' ? 3 : 5), a = []; for (const [f] of shots) a.push('-i', f); let g = shots.map((s, i) => `[${i}:v]scale=${W}:-2[v${i}]`).join(';'); const H = Math.round(SIZE.viewport.height * W / SIZE.viewport.width / 2) * 2; if (n > 1) g += ';' + shots.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${shots.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|')}:fill=black[o]`; else g = g.replace('[v0]', '[o]'); execFileSync('ffmpeg', ['-v', 'error', '-y', ...a, '-filter_complex', g, '-map', '[o]', '-frames:v', '1', out]); for (const [f] of shots) fs.unlinkSync(f); }
})();
