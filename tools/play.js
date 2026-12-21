// Plays the whole game through like a player: at every gate it draws the mark the gate asks for (a tick, a strike, a route...) with the mouse,
// one mark at a time, and reports errors, chapters, gates and where the time goes.
//   node tools/play.js [--html path] [--speed fast|real] [--out dir] [--ch ch2] [--flags lies:2] [--miss] [--route name] [--seen] [--one]
// fast: holds Space (hold-to-skip, x3.2, which on a first read waits out her lines) except at gates. real: real time.
// --miss: draws one mark off target first at every gate (it should be kept as a stray, and not count).
// --route name: at a gate that offers test marks (GA.tries, page units), draws that one instead of the gate's own mark. 'none' draws nothing: she does it herself.
// --seen: as if every chapter had been read before (?seen=all): holding skips her lines too, so it's quicker. --one: stop when the chapter it started in ends.
// --extra file.js: run that script in the page before it opens (a chapter of its own: tools/toys-chapter.js registers 'toys', a page of each toy; --ch toys).
// a toy gate (RUB, PEEL, LIFT) is played by its own path: rubbed, a corner pulled half way, a flap lifted and let go. --route none: left alone, she does it.
// exits 1 on any page error, a gate that never opened, time that stopped moving, or a run that never reached its end.
const { open, timeline } = require('./lib'); const fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes('--' + k);
// the gate's own mark (DBG.gatePath), in screen pixels
const PATHS = `(() => { const L = LAY, R = ${JSON.stringify(arg('route') || '')}; if (R === 'none') return []; const T = R && GA.tries && GA.tries[R]; return (T ? [resample([].concat(...T), 2.4)] : DBG.gatePath(GA)).map(P => { const o = []; for (let i = 0; i < P.length; i += 2) o.push([P[i] * L.s + L.x, P[i + 1] * L.s + L.y]); return o; }); })()`;
async function drawPath(page, P) { await page.mouse.move(P[0][0], P[0][1]); await page.mouse.down(); for (let i = 1; i < P.length; i += 2) await page.mouse.move(P[i][0], P[i][1], { steps: 1 }); await page.mouse.move(P[P.length - 1][0], P[P.length - 1][1]); await page.mouse.up(); }
(async () => { const out = arg('out', '/tmp/play'); fs.mkdirSync(out, { recursive: true }); const q = [arg('ch') && 'ch=' + arg('ch'), arg('flags') && 'flags=' + arg('flags'), has('seen') && 'seen=all', 'nosave'].filter(Boolean).join('&'); let bad = [], firstCh = null;
  const g = await open({ html: arg('html'), query: q, start: !arg('extra') }); const { page } = g, fast = arg('speed', 'fast') === 'fast';
  if (arg('extra')) { await page.evaluate(fs.readFileSync(arg('extra'), 'utf8')); await page.mouse.click(195, 312); await page.waitForTimeout(300); }
  await page.evaluate('window.__GR = []; const o = openGate; openGate = function (g, r) { __GR.push({ id: g.id, kind: r.kind, hits: r.hits, places: r.places, strays: r.strays, timedOut: r.timedOut }); return o.apply(this, arguments); }'); // every gate's result as it opens (a gate that ends its chapter is gone from GATES a moment later)
  const before = await timeline(page); console.log('scheduled up to the first gate:', JSON.stringify({ TEND: before.TEND, gate: before.gate, chapters: before.chapters }));
  let held = false, reached = false; const hold = async on => { if (on !== held && fast) { held = on; await (on ? page.keyboard.down('Space') : page.keyboard.up('Space')); } };
  await hold(true); let lastPage = -1, lastCh = null, gates = 0, stuck = 0, lastT = -1; const t0 = Date.now(), wall = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  for (let i = 0; i < 4000; i++) { await page.waitForTimeout(250); const s = await page.evaluate(`({ T: +T.toFixed(1), p: CURPAGE, d: DRAWMODE, ch: DBG.chapter(), soon: !!GA && T > GA.t0 - 1.2, started, ended: ENDT < 1e8, contents: typeof atContents === 'function' && atContents() })`);
    if (s.contents) { console.log(`the end: waiting at the contents page at T=${s.T} (wall ${wall()})`); reached = true; break; } // the slice ends with the book open there
    if (s.ch !== lastCh) { if (has('one') && firstCh && s.ch !== firstCh) { console.log(`chapter ${firstCh} done: ${s.ch} starts at T=${s.T} (wall ${wall()})`); reached = true; break; } console.log(`chapter ${s.ch} at T=${s.T} (wall ${wall()})`); lastCh = s.ch; firstCh = firstCh || s.ch; }
    if (s.p !== lastPage) { await page.screenshot({ path: `${out}/page${s.p}-start.png` }); lastPage = s.p; }
    await hold(!s.soon && !s.d && !s.ended); // let go before a gate: Space held into a gate is your pen
    if (s.d) { gates++; const gi = await page.evaluate('({ id: GA.id, kind: GA.kind, targets: GA.targets.length, need: GA.need })'); await page.screenshot({ path: `${out}/gate${gates}-${gi.id}.png` });
      if (has('miss')) { await drawPath(page, [[60 * 1, 745], [90, 748], [120, 744]]); await page.waitForTimeout(1100); }
      const paths = await page.evaluate(PATHS); for (const P of paths) { await drawPath(page, P); await page.waitForTimeout(1000); } // a second between marks: each is its own mark
      for (let k = 0; k < (paths.length ? 40 : 260) && await page.evaluate('DRAWMODE'); k++) await page.waitForTimeout(250); // (nothing drawn: wait for her to do it herself)
      const res = await page.evaluate(`(() => { const i = __GR.findIndex(r => r.id === ${JSON.stringify(gi.id)}); if (i < 0) return null; const r = __GR.splice(0, i + 1).pop(); delete r.id; return r; })()`);
      if (!res) bad.push(`gate ${gi.id} never opened`); console.log(`gate ${gi.id} (${gi.kind}, ${gi.targets} targets, need ${gi.need}) at T=${s.T}: drew ${paths.length} mark(s) -> ${JSON.stringify(res)}`); await page.screenshot({ path: `${out}/gate${gates}-${gi.id}-after.png` }); }
    if (!s.started || (s.ended && i > 0 && await page.evaluate('T > ENDT + 4'))) { console.log(`the end at T=${s.T} (wall ${wall()})`); reached = true; break; }
    stuck = s.T === lastT && !s.d ? stuck + 1 : 0; lastT = s.T; if (stuck > 40) { console.log('STUCK: time is not moving at T=' + s.T); bad.push('stuck at T=' + s.T); break; } }
  if (!reached) bad.push('never reached the end');
  await hold(false); await page.screenshot({ path: `${out}/end.png` }); console.log('flags:', JSON.stringify(await page.evaluate('FLAGS')));
  console.log('errors:', g.errors.length ? g.errors.slice(0, 10) : 'none'); if (bad.length) console.log('FAILED:', bad.join('; ')); console.log('screens in', out); await g.close(); process.exit(g.errors.length || bad.length ? 1 : 0); })();
