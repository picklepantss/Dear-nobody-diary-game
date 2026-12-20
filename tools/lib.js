// Shared helpers for testing the game headless. Chromium + Playwright are pre-installed (require('playwright') works).
// Game time is the page's global T (seconds). Jump anywhere with page.evaluate('T = <expr>').
// Markers worth knowing: TL (the timeline: strokes, text, turns, calls, music...), TEND (end of what is scheduled), GA (the gate the game is
// waiting at, or will wait at next), GATES, CURPAGE, DRAWMODE (true while waiting at a gate), fast (true while the player holds to skip),
// M (the flight on this page: kend, grab, fly), FLAGS, KEPT, SAVE. window.DBG: chapter(), chapters(), classify(), gatePath(GA), solveGate().
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
// serve a folder over http (audio decoding and fetch behave as on the website)
function serve(dir) { return new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream' }); r.end(d); } }); }).listen(0, () => res(s)); }); }
// open the game and tap it open. o: { html, w, h, dpr, touch, mobile, init, wait, start (false: don't tap), args (extra chromium flags), rm (prefers-reduced-motion), adapt (let it lower its resolution if frames are slow),
//   query ('ch=ch2&flags=lies:2': the page's url parameters) }. page.reload() keeps localStorage (the save).
async function open(o = {}) { const html = path.resolve(o.html || path.join(ROOT, 'index.html')), srv = await serve(path.dirname(html));
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', ...(o.args || [])] });
  const page = await browser.newPage({ viewport: { width: o.w || 390, height: o.h || 780 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.mobile, reducedMotion: o.rm ? 'reduce' : 'no-preference' });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (o.init) await page.addInitScript(o.init);
  await page.goto(`http://localhost:${srv.address().port}/${path.basename(html)}${o.query ? '?' + o.query : ''}`); await page.waitForTimeout(o.wait || 1200);
  if (!o.adapt) await page.evaluate("if (typeof PACE !== 'undefined') PACE.drops = 99"); // the game draws less finely on a slow machine; screenshots stay full quality unless asked
  if (o.start !== false) { await page.mouse.click((o.w || 390) / 2, (o.h || 780) * .4); await page.waitForTimeout(300); }
  return { browser, page, errors, close: async () => { await browser.close(); srv.close(); } }; }
// everything the script has scheduled, for pacing work
const timeline = page => page.evaluate(`(() => { const r = v => v > 1e8 ? null : +v.toFixed(2); const o = {};
  o.chapters = CHSPAN.map(c => [c.id, r(c.t0)]); o.M = {}; for (const j in M) o.M[j] = r(M[j]);
  o.turns = TL.filter(i => i.k === 'turn').map(i => r(i.t0)); o.TEND = r(TEND); o.gate = GA ? { id: GA.id, t0: r(GA.t0), kind: GA.kind, done: GA.done } : null;
  o.text = TL.filter(i => i.k === 'text').map(i => [i.page, r(i.t0), r(i.t0 + (i.vo ? 0 : i.dur)), i.vo || '', i.s]); return o; })()`);
// scribble over a box like a player would (for the gates)
async function scribble(page, x0 = 60, y0 = 340, w = 270, h = 120) { await page.mouse.move(x0, y0); await page.mouse.down();
  for (let k = 1; k < 44; k++) await page.mouse.move(x0 + (k % 11) * w / 10, y0 + Math.floor(k / 11) * h / 4 + (k % 2) * h / 3, { steps: 2 }); await page.mouse.up(); }
// the same with a finger (real touch events, through the devtools protocol). needs open({ touch: true })
async function touchScribble(page, x0 = 60, y0 = 340, w = 270, h = 120) { const cdp = page.__cdp || (page.__cdp = await page.context().newCDPSession(page)), pt = k => ({ x: x0 + (k % 11) * w / 10, y: y0 + Math.floor(k / 11) * h / 4 + (k % 2) * h / 3 });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0)] });
  for (let k = 1; k < 44; k++) for (let s = 1; s <= 3; s++) { const a = pt(k - 1), b = pt(k); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (b.x - a.x) * s / 3, y: a.y + (b.y - a.y) * s / 3 }] }); await page.waitForTimeout(8); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
// a finger drawing along a path of screen points [[x, y], ...] (real touch events). needs open({ touch: true })
async function touchPath(page, P) { const cdp = page.__cdp || (page.__cdp = await page.context().newCDPSession(page)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: P[0][0], y: P[0][1] }] });
  for (let i = 1; i < P.length; i += 2) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: P[i][0], y: P[i][1] }] }); await page.waitForTimeout(6); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
// the same with a mouse
async function mousePath(page, P) { await page.mouse.move(P[0][0], P[0][1]); await page.mouse.down(); for (let i = 1; i < P.length; i += 2) await page.mouse.move(P[i][0], P[i][1]); await page.mouse.move(P[P.length - 1][0], P[P.length - 1][1]); await page.mouse.up(); }
// the mark the gate the game is waiting at asks for (DBG.gatePath), in screen pixels: one path per mark
const gatePaths = page => page.evaluate(`DBG.gatePath(GA).map(P => { const o = []; for (let i = 0; i < P.length; i += 2) o.push([P[i] * LAY.s + LAY.x, P[i + 1] * LAY.s + LAY.y]); return o; })`);
// put a finger down (on = true) or lift it
async function touchHold(page, x, y, on) { const cdp = page.__cdp || (page.__cdp = await page.context().newCDPSession(page)); await cdp.send('Input.dispatchTouchEvent', on ? { type: 'touchStart', touchPoints: [{ x, y }] } : { type: 'touchEnd', touchPoints: [] }); }
// lay images out in a grid and save one png
async function sheet(browser, files, out, cols = 6, width = 260) { const html = path.join(path.dirname(out), '.sheet.html');
  fs.writeFileSync(html, `<body style="margin:0;background:#444;display:grid;grid-template-columns:repeat(${cols},${width}px);gap:3px">${files.map(f => `<figure style="margin:0;color:#eee;font:11px sans-serif"><img src="file://${f}" width="${width}"><figcaption>${path.basename(f)}</figcaption></figure>`).join('')}</body>`);
  const q = await browser.newPage({ viewport: { width: cols * (width + 3), height: 200 } }); await q.goto('file://' + html); await q.waitForTimeout(500); await q.screenshot({ path: out, fullPage: true }); await q.close(); fs.unlinkSync(html); }
module.exports = { ROOT, open, timeline, scribble, touchScribble, touchHold, touchPath, mousePath, gatePaths, sheet, serve };
