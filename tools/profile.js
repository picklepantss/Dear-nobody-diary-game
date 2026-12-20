// Where the time goes in one moment (the same moments as perf.js): a CPU profile of the page, summed by function (self time), top 25.
//   node tools/profile.js --moment flight [--rate 4] [--secs 8]
const { open } = require('./lib');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const until = async (page, cond, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(cond)) return true; await page.waitForTimeout(100); } return false; };
const GO = { // where each moment is (as in perf.js)
  open: ['nosave', null], writing: ['nosave&seen=all', 'T = 8'], flight: ['nosave&seen=all', 'T = Object.values(FLIGHTS)[0].grab - .8', 1],
  turn: ['nosave&seen=all', "T = TL.find(i => i.k === 'turn' && !i.leaf && i.t0 > T).t0 - .4", 1], map: ['nosave&seen=all&ch=ch2', "T = TL.find(i => i.k === 'mus' && i.name === 'map').t0"],
  chase: ['nosave&seen=all&ch=ch2', "T = TL.find(i => i.k === 'mus' && i.name === 'chase').t0 - .8", 1], gate: ['nosave&seen=all&ch=ch2', 'T = GA.t0'] };
(async () => { const mo = arg('moment', 'flight'), [q, go, pre] = GO[mo], rate = +arg('rate', 1), secs = +arg('secs', 8);
  const g = await open({ w: 390, h: 844, dpr: 3, touch: true, mobile: true, adapt: !!arg('adapt'), start: false, query: q }), { page } = g, cdp = await page.context().newCDPSession(page);
  if (go) { await page.touchscreen.tap(195, 340); await until(page, 'started && T > .5');
    if (pre) { await page.evaluate('T = GA.t0'); await until(page, 'DRAWMODE'); await page.evaluate('DBG.solveGate()'); await until(page, '!DRAWMODE'); await page.waitForTimeout(300); }
    await page.evaluate(go); await page.waitForTimeout(300); }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate }); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  if (!go) await page.touchscreen.tap(195, 340); await page.waitForTimeout(secs * 1000); const { profile } = await cdp.send('Profiler.stop');
  const dt = {}; for (let i = 0; i < profile.samples.length; i++) dt[profile.samples[i]] = (dt[profile.samples[i]] || 0) + (profile.timeDeltas[i] || 0);
  const by = {}; let tot = 0; for (const n of profile.nodes) { const t = (dt[n.id] || 0) / 1000; tot += t; const k = `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`; by[k] = (by[k] || 0) + t; }
  const idle = (by['(idle):0'] || 0) + (by['(program):0'] || 0); console.log(`${mo} x${rate}, ${secs}s: ${tot.toFixed(0)} ms sampled, busy ${(tot - (by['(idle):0'] || 0)).toFixed(0)} ms`);
  for (const [k, t] of Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, +arg('top', 25))) console.log(`${t.toFixed(0).padStart(7)} ms  ${k}`);
  // native calls (drawImage, fillText...) by the line of the game that made them
  const par = {}; for (const n of profile.nodes) for (const c of n.children || []) par[c] = n; const nat = {};
  for (const n of profile.nodes) { const t = (dt[n.id] || 0) / 1000; if (!t || n.callFrame.url || !n.callFrame.functionName || n.callFrame.functionName[0] === '(') continue; const p = par[n.id], k = `${n.callFrame.functionName} from ${p ? (p.callFrame.functionName || '(anon)') + ':' + (p.callFrame.lineNumber + 1) : '?'}`; nat[k] = (nat[k] || 0) + t; }
  console.log('native, by caller:'); for (const [k, t] of Object.entries(nat).sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(`${t.toFixed(0).padStart(7)} ms  ${k}`);
  console.log('errors:', g.errors.length ? g.errors.slice(0, 3) : 'none'); await g.close(); })();
