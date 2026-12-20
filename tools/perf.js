// How the game runs on a slow phone: Chromium at phone size with its CPU slowed down (devtools CPU throttling), through the heaviest moments:
// opening the diary (the sound starting up), her writing, the wings flight, the map being drawn, your route at the map gate, the chase, and page turns.
// For each: frames a second, the median / 95th percentile / worst frame, frames slower than 30 fps, stalls over 100 ms (long tasks). Then memory,
// with what the sound keeps (the felt piano's notes, the uke's strings, her decoded lines), and what one piano note costs to render.
//   node tools/perf.js [--rates 1,4,6] [--dev phone|small] [--html path] [--only flight,chase] [--json out.json]
// --net: instead, the first load and her voice over slow connections (fast 3G, slow 3G): load time, and for a player who resumes at a chapter,
//   whether each line is ready when she says it.
// Caveats: throttling slows the page's own thread (the game, and rendering the sound's buffers); drawing to the canvas happens elsewhere and isn't
// slowed, and a headless browser draws in software. So these are a guide to a phone, not a phone.
const { open } = require('./lib'); const fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes('--' + k);
const DEV = { phone: [390, 844, 3], small: [360, 640, 2] };
// __S: per frame, the game's own work (frame(), less the time spent inside drawImage, which in a headless browser is where the ink layer gets
// rasterised in software: on a phone that's the GPU's job). that's the part a slower phone CPU really stretches
const REC = `window.__F = []; window.__LT = []; window.__S = []; addEventListener('load', () => { const di = CanvasRenderingContext2D.prototype.drawImage; let acc = 0;
  CanvasRenderingContext2D.prototype.drawImage = function (...a) { const t = performance.now(), r = di.apply(this, a); acc += performance.now() - t; return r; };
  const f0 = window.frame; if (typeof f0 === 'function') window.frame = function (now) { acc = 0; const t = performance.now(); try { return f0(now); } finally { __S.push([t, performance.now() - t - acc]); } }; }); (function f(t) { __F.push(t); requestAnimationFrame(f); })(0);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) __LT.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (_) {}`;
const until = async (page, cond, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(cond)) return true; await page.waitForTimeout(100); } return false; };
const stats = (F, LT, t0, S) => { const sc = (S || []).filter(e => e[0] >= t0).map(e => e[1]).sort((a, b) => a - b), sq = p => sc.length ? +sc[Math.min(sc.length - 1, Math.floor(p * sc.length))].toFixed(1) : null; const f = F.filter(t => t >= t0), iv = []; for (let i = 1; i < f.length; i++) iv.push(f[i] - f[i - 1]); const s = [...iv].sort((a, b) => a - b), q = p => s.length ? +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1) : null;
  const lt = LT.filter(e => e[0] >= t0), span = f.length > 1 ? (f[f.length - 1] - f[0]) / 1000 : 0;
  return { fps: span ? +((f.length - 1) / span).toFixed(1) : 0, med: q(.5), p95: q(.95), worst: q(1), under30: iv.filter(x => x > 1000 / 30 + 1).length, frames: iv.length, over100: iv.filter(x => x > 100).length, long50: lt.length, longMax: lt.length ? Math.round(Math.max(...lt.map(e => e[1]))) : 0, js: { med: sq(.5), p95: sq(.95), worst: sq(1) } }; };
async function window_(page, secs, during) { const t0 = await page.evaluate('performance.now()'); if (during) await during(); const left = secs * 1000 - (await page.evaluate('performance.now()') - t0); if (left > 0) await page.waitForTimeout(left);
  const [F, LT, T, S, K] = await page.evaluate('[__F, __LT, T, __S, window.__KSN]'); return Object.assign(stats(F, LT, t0, S), { T: +T.toFixed(1) }, K != null ? { mainStrings: K } : {}); }
// the moments. each: a query to open with, how to get there (page units, game time), and how long to watch in real seconds
const MOMENTS = {
  open: { q: 'nosave', secs: 8, raw: true }, // tap to open: the cover, sndStart (the room, the noise beds), the prologue's voice decoding, the piano warming up
  writing: { q: 'nosave&seen=all', go: 'T = 8', secs: 5 },
  flight: { q: 'nosave&seen=all', pre: 'gate', go: 'const F = Object.values(FLIGHTS)[0]; T = F.grab - .8', secs: 13 },
  turn: { q: 'nosave&seen=all', pre: 'gate', go: "const t = TL.find(i => i.k === 'turn' && !i.leaf && i.t0 > T); T = t.t0 - .4", secs: 3 },
  map: { q: 'nosave&seen=all&ch=ch2', go: "T = TL.find(i => i.k === 'mus' && i.name === 'map').t0", secs: 8 },
  route: { q: 'nosave&seen=all&ch=ch2', go: 'T = GA.t0', secs: 7, draw: true }, // you draw a route at the map gate: doodle bea walks behind your finger
  chase: { q: 'nosave&seen=all&ch=ch2', pre: 'gate', go: "T = TL.find(i => i.k === 'mus' && i.name === 'chase').t0 - .8", secs: 18 },
  leaf: { q: 'nosave&seen=all&ch=ch1', go: "const t = TL.find(i => i.k === 'turn' && i.leaf) || TL.filter(i => i.k === 'turn').pop(); T = t ? t.t0 - .4 : T", secs: 3, pre: 'gates' },
};
async function solveGates(page, all) { for (let k = 0; k < (all ? 12 : 1); k++) { if (!(await page.evaluate('!!GA'))) return; await page.evaluate('T = Math.max(T, GA.t0)'); if (!(await until(page, 'DRAWMODE', 8000))) return;
  await page.evaluate('DBG.solveGate()'); await until(page, '!DRAWMODE', 8000); await page.waitForTimeout(300); } }
async function cpu(rates, dev) { const [w, h, dpr] = DEV[dev], only = arg('only'), rows = [];
  for (const rate of rates) for (const [name, m] of Object.entries(MOMENTS)) { if (only && !only.split(',').includes(name)) continue;
    const g = await open({ html: arg('html'), w, h, dpr, touch: true, mobile: true, adapt: true, start: false, init: REC, query: m.q }), { page } = g; const cdp = await page.context().newCDPSession(page);
    let r; try {
      if (m.raw) { await cdp.send('Emulation.setCPUThrottlingRate', { rate }); r = await window_(page, m.secs, () => page.touchscreen.tap(w / 2, h * .4)); }
      else { await page.touchscreen.tap(w / 2, h * .4); await until(page, 'started && T > .5'); if (m.pre) await solveGates(page, m.pre === 'gates');
        // a moment after a gate: the gate has to be done first (what follows it is only written then)
        await page.evaluate(m.go); await page.waitForTimeout(300); if (await page.evaluate("typeof SW !== 'undefined'")) await until(page, 'SW.ready', 4000);
        await page.evaluate('if (typeof ksData === \'function\') { window.__KSN = 0; if (!window.__KSW) { __KSW = ksData; ksData = function () { __KSN++; return __KSW.apply(this, arguments); }; } }'); // (mainStrings: strings worked out here, in a frame, because nobody asked for them ahead)
        await cdp.send('Emulation.setCPUThrottlingRate', { rate }); await page.waitForTimeout(1200); // (settle: the first throttled frames)
        if (m.draw) { if (!(await until(page, 'DRAWMODE', 8000))) throw new Error('no gate');
          const P = await page.evaluate(`(() => { const T = GA.tries && (GA.tries.wing || Object.values(GA.tries)[0]); const P = T ? resample([].concat(...T), 2.4) : DBG.gatePath(GA)[0]; const o = []; for (let i = 0; i < P.length; i += 2) o.push([P[i] * LAY.s + LAY.x, P[i + 1] * LAY.s + LAY.y]); return o; })()`);
          r = await window_(page, m.secs, async () => { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: P[0][0], y: P[0][1] }] });
            for (let i = 1; i < P.length; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: P[i][0], y: P[i][1] }] }); await page.waitForTimeout(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }); }
        else r = await window_(page, m.secs); }
      r.dpr = await page.evaluate('+DPR.toFixed(2)'); } catch (e) { r = { error: e.message.slice(0, 120) }; }
    r.errors = g.errors.length; const row = Object.assign({ rate: 'x' + rate, moment: name }, r); rows.push(row); console.log(JSON.stringify(row));
    if (name === 'chase' || (only && name === only.split(',').pop())) { // memory, at the end of the heaviest run: the JS heap, and what the sound holds in buffers
      const mem = await page.evaluate(`(() => { const ab = b => b && b.length ? b.length * b.numberOfChannels * 4 : 0, sum = o => Object.values(o).reduce((s, v) => s + ab(v && v.b ? v.b : v), 0);
        return { heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, pianoNotes: Object.keys(PNO).length, pianoMB: +(sum(PNO) / 1048576).toFixed(2),
          ukeStrings: Object.keys(KS).length, ukeMB: +(sum(KS) / 1048576).toFixed(2),
          waitingMB: +(([...Object.values(PNOD), ...Object.values(KSD).map(v => v.d)].reduce((s, d) => s + d.length * 4, 0)) / 1048576).toFixed(2), worker: !!SW.w, voiceLines: Object.keys(VOB).length, voiceMB: +(sum(VOB) / 1048576).toFixed(2), sampleRate: Snd.a && Snd.a.sampleRate }; })()`);
      const met = await cdp.send('Performance.enable').then(() => cdp.send('Performance.getMetrics')); const M = Object.fromEntries(met.metrics.map(x => [x.name, x.value]));
      mem.jsHeapTotalMB = +(M.JSHeapTotalSize / 1048576).toFixed(1); mem.nodes = M.Nodes; console.log('memory x' + rate + ':', JSON.stringify(mem)); rows.push(Object.assign({ rate: 'x' + rate, moment: 'memory' }, mem)); }
    await g.close(); }
  // what the sound worker takes off the page's thread, throttled: a piano note, a string, all 34 piano notes (pnoData / ksData are what it runs)
  for (const rate of rates) { const g = await open({ html: arg('html'), w: 390, h: 844, dpr: 3, touch: true, mobile: true, query: 'nosave' }), { page } = g; const cdp = await page.context().newCDPSession(page);
    await page.waitForTimeout(500); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const p = await page.evaluate(`(() => { const o = {}, sr = 48000, ms = t => +(performance.now() - t).toFixed(1); for (const n of [55, 72, 88]) { const t = performance.now(); pnoData(n, sr / 2); o['piano' + n] = ms(t); }
      for (const [n, k] of [[60, 'u'], [84, 'u'], [43, 'b'], [64, 'm']]) { const t = performance.now(); ksData(n, k, sr); o['string' + k + n] = ms(t); }
      const t = performance.now(); for (let n = 55; n <= 88; n++) pnoData(n, sr / 2); o.piano34 = Math.round(performance.now() - t); return o; })()`);
    const row = Object.assign({ rate: 'x' + rate, moment: 'sound render ms' }, p); rows.push(row); console.log(JSON.stringify(row)); await g.close(); }
  return rows; }
// ---------- the network ----------
const NETS = { 'fast 3G': { latency: 562, downloadThroughput: 1.44e6 / 8, uploadThroughput: 675e3 / 8 }, 'slow 3G': { latency: 2000, downloadThroughput: 400e3 / 8, uploadThroughput: 400e3 / 8 }, '4G': { latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 } };
async function net() { const rows = [], size = fs.statSync(require('path').join(require('./lib').ROOT, 'index.html')).size; console.log(`index.html: ${(size / 1024).toFixed(0)} KB`);
  for (const [nm, c] of Object.entries(NETS)) {
    // the first load: from asking for the page to the cover drawn and ready to tap
    const { chromium } = require('playwright'), lib = require('./lib'), path = require('path'), srv = await lib.serve(path.resolve(arg('html') ? path.dirname(arg('html')) : lib.ROOT));
    const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }), errs = []; page.on('pageerror', e => errs.push(e.message));
    const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', Object.assign({ offline: false }, c));
    const url = `http://localhost:${srv.address().port}/index.html`, t0 = Date.now(); await page.goto(url + '?nosave', { waitUntil: 'load', timeout: 120000 }); const load = (Date.now() - t0) / 1000;
    await until(page, 'fontsReady', 30000); const ready = (Date.now() - t0) / 1000;
    // a player who comes back to a chapter: her lines for it start loading as it opens. is each one decoded by the time she says it? (the lines up to the first gate: what's written so far)
    const res = {};
    for (const ch of ['ch1', 'ch2']) { await page.goto(url + '?nosave&ch=' + ch, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(300); await page.touchscreen.tap(195, 340); const w0 = Date.now();
      await until(page, 'started && T > .2'); const lines = await page.evaluate(`TL.filter(i => i.vo && VO[i.vo].ch === '${ch}').map(i => [i.vo, +i.t0.toFixed(1)])`), seen = {};
      for (let i = 0; i < 600 && Object.keys(seen).length < lines.length; i++) { const r = await page.evaluate(`Object.keys(VOB).concat(Object.keys(VOEL))`); for (const k of r) if (seen[k] == null) seen[k] = (Date.now() - w0) / 1000; await page.waitForTimeout(250); }
      const late = lines.filter(([k, t]) => seen[k] == null || seen[k] > t), first = lines[0];
      res[ch] = { lines: lines.length, firstLine: first ? `${first[0]} said at ${first[1]}s, ready at ${seen[first[0]] != null ? seen[first[0]].toFixed(1) + 's' : 'never'}` : null, allReady: Math.max(...Object.values(seen)).toFixed(1) + 's', late: late.length, lateLines: late.slice(0, 6).map(([k, t]) => `${k}@${t}s ready ${seen[k] != null ? seen[k].toFixed(1) : '-'}s`) }; }
    // a first read: the next chapter's lines load while you play this one. how long after the tap until all of chapter 1's are in (the prologue takes minutes)
    await page.goto(url + '?nosave', { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(300); await page.touchscreen.tap(195, 340); const p0 = Date.now();
    const all1 = await until(page, "Object.keys(VO).filter(k => VO[k].ch === 'ch1' && !VO[k].ph).every(k => VOB[k] || VOEL[k])", 180000), next = all1 ? +((Date.now() - p0) / 1000).toFixed(1) : 'not in 180 s';
    const row = { net: nm, loadS: +load.toFixed(1), readyS: +ready.toFixed(1), resume: res, ch1VoiceLoadedDuringPrologueS: next, errors: errs.length }; rows.push(row); console.log(JSON.stringify(row)); await b.close(); srv.close(); }
  return rows; }
(async () => { const rows = has('net') ? await net() : await cpu((arg('rates', '1,4,6')).split(',').map(Number), arg('dev', 'phone'));
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(rows, null, 1)); process.exit(0); })();
