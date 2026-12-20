// The save, resuming, jumping to a chapter, the hold-to-skip rule, and voice loading (over http and from disk).
//   node tools/save-test.js        prints a line per check, fails if any fails
const { open, ROOT } = require('./lib'); const { chromium } = require('playwright'); const path = require('path');
const checks = []; const ok = (name, pass, info) => { checks.push(pass); console.log((pass ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const until = async (page, cond, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(cond)) return true; await page.waitForTimeout(100); } return false; };
const tapOpen = async page => { await page.mouse.click(195, 300); await page.waitForTimeout(400); };
(async () => {
  // 1. a fresh start saves at the prologue; finishing its gate and reaching ch1 saves ch1, with what you did
  const g = await open({ query: 'fresh' }), { page } = g;
  ok('fresh start saves the prologue', await until(page, `(JSON.parse(localStorage.getItem('dearnobody.v1')) || {}).ch === 'prologue'`));
  await page.evaluate('T = GA.t0'); await until(page, 'DRAWMODE'); await page.evaluate('DBG.solveGate()'); await until(page, '!DRAWMODE', 6000);
  await page.evaluate("T = CHSPAN.find(c => c.id === 'ch1').t0 + .1"); const s1 = await until(page, `(JSON.parse(localStorage.getItem('dearnobody.v1')) || {}).ch === 'ch1'`);
  const sv = await page.evaluate(`JSON.parse(localStorage.getItem('dearnobody.v1'))`); ok('reaching ch1 saves ch1, with the prologue\'s flags and kept stroke', s1 && sv.flags.prologueMark && Array.isArray(sv.kept.prologueStroke), { ch: sv.ch, flags: sv.flags, kept: Object.keys(sv.kept) });
  // 2. reload (the same page without ?fresh): the cover (with its ribbon), and a tap resumes at the start of ch1
  await page.goto(page.url().split('?')[0]); await page.waitForTimeout(800); ok('after a reload the diary is shut, with a save to go back to', await page.evaluate('!started && SAVE.ch === "ch1"'));
  await tapOpen(page); await until(page, 'T > 1.2'); const r = await page.evaluate('({ ch: DBG.chapter(), flags: FLAGS, kept: Object.keys(KEPT), page: CURPAGE, corner: PAGES[0] && PAGES[0].corner })');
  ok('it resumes at the start of ch1 with the flags and strokes', r.ch === 'ch1' && r.flags.prologueMark && r.kept.includes('prologueStroke') && /8 days/.test(r.corner), r);
  // 3. the first time through, holding can't cut her off; in a chapter you've read, it can
  await page.evaluate("T = TL.find(i => i.vo).t0 - .1"); await page.keyboard.down('Space'); const a0 = await page.evaluate('T'), w0 = Date.now(); let fastSeen = false; for (let i = 0; i < 10; i++) { await page.waitForTimeout(100); if (await page.evaluate('fast && TL.some(i => i.vo && T > i.t0 && T < i.t0 + VO[i.vo].d)')) fastSeen = true; }
  await page.keyboard.up('Space'); const rate = (await page.evaluate('T') - a0) / ((Date.now() - w0) / 1000); ok('first read: holding never skips through a voiced line', !fastSeen && rate < 1.5, { rate: +rate.toFixed(2) });
  await page.evaluate('SAVE.seen.push(DBG.chapter())'); await page.evaluate("T = TL.find(i => i.vo).t0 + .1"); await page.keyboard.down('Space'); const b0 = await page.evaluate('T'), v0 = Date.now(); await page.waitForTimeout(1000); await page.keyboard.up('Space');
  const rate2 = (await page.evaluate('T') - b0) / ((Date.now() - v0) / 1000); ok('a chapter read before: holding skips at x3.2', rate2 > 2.5, { rate: +rate2.toFixed(2) });
  ok('no errors (save, resume, skip)', !g.errors.length, g.errors.slice(0, 3)); await g.close();
  // 4. ?ch=ch2&flags=... jumps straight there, with those flags; the tally is on the page
  const h = await open({ query: 'ch=ch2&flags=lies:2,routePlaces:chip|pond&nosave' }); await until(h.page, 'T > 1.5');
  const j = await h.page.evaluate('({ ch: DBG.chapter(), lies: FLAGS.lies, places: FLAGS.routePlaces, tally: PAGES[0] && PAGES[0].lies0, corner: PAGES[0] && PAGES[0].corner })');
  ok('?ch=ch2&flags= jumps to ch2 with the flags (and the tally shows 2 marks)', j.ch === 'ch2' && j.lies >= 2 /* ch2 tells mom its own lie when it's built */ && j.places.join() === 'chip,pond' && j.tally === 2 && /7 days/.test(j.corner), j);
  ok('VAR and tpl read them', await h.page.evaluate("VAR('lies', { '0': 'none', '1': 'one', '2+': 'some' }) === 'some' && VAR('routePlaces', { 2: 'two', _: 'x' }) === 'two' && tpl('{routePlaces}') === 'chip, pond'"));
  // 5. voice for a later chapter: fetched and decoded over http (a placeholder is marked real for the test)
  await h.page.evaluate("VO.c201.ph = 0; voWant(['c201'])"); ok('over http a later chapter\'s line is fetched and decoded', await until(h.page, '!!VOB.c201', 8000));
  ok('no errors (jump)', !h.errors.length, h.errors.slice(0, 3)); await h.close();
  // 6. from disk (file://) fetch isn't allowed: the line loads into an <audio> element instead
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(ROOT, 'index.html') + '?ch=ch1&nosave'); await p.waitForTimeout(800); await tapOpen(p);
  await p.evaluate("VO.c101.ph = 0; voWant(['c101'])"); const el = await until(p, '!!VOEL.c101 && VOEL.c101.readyState >= 3', 8000);
  ok('from disk a later chapter\'s line plays through an <audio> element', el && await p.evaluate('VONET === false && playVo("c101") === true'), await p.evaluate('({ net: VONET, el: !!VOEL.c101, ready: VOEL.c101 && VOEL.c101.readyState })'));
  ok('from disk the prologue\'s own lines are inside the page', await p.evaluate("Object.keys(VOD).length > 0 && Object.keys(VOD).every(k => VO[k].ch === 'prologue')"));
  ok('no errors (from disk)', !errs.length, errs.slice(0, 3)); await b.close();
  console.log(checks.every(Boolean) ? 'all passed' : 'SOME FAILED'); process.exit(checks.every(Boolean) ? 0 : 1); })();
