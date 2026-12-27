// Plays the page without waiting for it, and lays out what it looked like. Put DAY=monday in front for the other page.
//   node trevor/tools/play.js idle                          nobody touches anything: how long it takes, and everything that happens
//   node trevor/tools/play.js idle /tmp/a.png 0,5,20        stills at those seconds
//   node trevor/tools/play.js pest /tmp/a.png 40,60 desk    somebody who can't leave him alone. also: random. also: small, desk, side
//   node trevor/tools/play.js "30:him>70,26@3 40:62,29"     at 30 seconds pick him up, carry him there, hold on for 3 seconds. at 40 tap there
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const DAY = Math.max(0, ["sunday", "monday", "tuesday"].indexOf(process.env.DAY));
const [who = 'idle', out, times, how = 'phone'] = process.argv.slice(2), T = (times || '').split(',').filter(Boolean).map(Number).sort((a, b) => a - b);
const SIZE = { phone: { viewport: { width: 393, height: 760 }, deviceScaleFactor: +process.env.X || 2 }, small: { viewport: { width: 375, height: 548 }, deviceScaleFactor: 2 }, side: { viewport: { width: 760, height: 393 }, deviceScaleFactor: 1 }, desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } }[how];
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(SIZE), bad = [];
  p.on('pageerror', e => bad.push(e.message + '\n' + (e.stack || '').split('\n').slice(1, 5).join('\n'))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text()); });
  await p.addInitScript(() => { window.TEST = 1; }); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')));
  await p.evaluate(require('./people.js'), [who, +process.env.SEED || 5]);
  // LOOK: it only gets drawn when there's somebody looking, so a whole night takes a few seconds
  await p.evaluate(() => { for (let i = 0; i < 90; i++) Loop.step(1 / 60); const A = Ink.awake, B = Ink.settle, C = Ink.more; window.LOOK = on => { if (on) { Ink.awake = A; Ink.settle = B; Ink.more = C; Ink.awake(Live.n); } else Ink.awake = Ink.settle = Ink.more = () => {}; }; }); const shots = []; const snap = async t => { await p.evaluate(() => { LOOK(true); Loop.show(); Ink.gl.finish(); LOOK(false); }); const f = `${out}.${shots.length}.png`; await p.screenshot({ path: f }); shots.push([f, t]); };
  while (T.length && T[0] < 0) { await snap('cover'); T.shift(); }
  await p.evaluate(day => { Keep.day = day; Cover.tap(50, 60); Loop.step(1 / 60); Loop.show(); window.T0 = Loop.t; LOOK(false); }, DAY);
  let t = 0, over = 0, wall = Date.now();
  while (t < 420 && !over) { const to = T.length ? Math.min(T[0], t + 20) : t + 20; const r = await p.evaluate(to => { while (Loop.t - T0 < to && !Story.over) { PLAYER(1 / 60); Loop.step(1 / 60); } return [Loop.t - T0, Story.over]; }, to); t = r[0]; while (T.length && (t >= T[0] - .001 || r[1])) { await snap(T.shift()); if (!T.length && out) { over = 2; break; } } over = over || r[1]; if (bad.length) break; }
  const log = await p.evaluate(() => Snd.log.map(([t, n]) => [+(t - T0).toFixed(1), n])); if (!out) for (const [a, n] of log) if (/^say|flip|lamp|tink|momlaugh|put/.test(n)) console.log(String(a).padStart(6), n);
  console.log(who, how, over === true ? 'finished at' : 'reached', t.toFixed(1), 's in', ((Date.now() - wall) / 1000).toFixed(1), 's.', bad.length ? 'ERRORS:\n' + bad.slice(0, 3).join('\n') : 'no errors'); await b.close(); if (bad.length) process.exitCode = 1;
  if (shots.length) { const { execFileSync } = require('child_process'), n = shots.length, W = n === 1 ? SIZE.viewport.width * SIZE.deviceScaleFactor : /desk|side/.test(how) ? 640 : 393, cols = Math.min(n, /desk|side/.test(how) ? 3 : 5), a = []; for (const [f] of shots) a.push('-i', f); let g = shots.map((s, i) => `[${i}:v]scale=${W}:-2[v${i}]`).join(';'); const H = Math.round(SIZE.viewport.height * W / SIZE.viewport.width / 2) * 2; if (n > 1) g += ';' + shots.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${shots.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|')}:fill=black[o]`; else g = g.replace('[v0]', '[o]'); execFileSync('ffmpeg', ['-v', 'error', '-y', ...a, '-filter_complex', g, '-map', '[o]', '-frames:v', '1', out]); for (const [f] of shots) fs.unlinkSync(f); }
})();
