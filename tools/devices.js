// Opens the game on several screens (phones by touch, desktops by mouse) and checks the things that break by device:
// the page fits, tap opens it, a held finger skips ahead and lets go, a moving one draws in pencil without skipping, the sound switch toggles,
// the first gate's mark lands under the finger and opens the gate. Saves a sheet of screens per device (doodle, writing, the gate, the hand, the flight).
//   node tools/devices.js [--out dir] [--dev phone,small,land,tablet,desk,hd] [--html path]
// (it opens with ?seen=all, so holding skips anything, the way it does in a chapter you've read before)
const { open, scribble, touchScribble, touchHold, touchPath, mousePath, gatePaths, sheet } = require('./lib'); const fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const DEV = { phone: [390, 844, 3, 1], small: [360, 640, 2, 1], land: [844, 390, 3, 1], tablet: [820, 1180, 2, 1], desk: [1440, 900, 2, 0], hd: [1920, 1080, 1, 0] }; // w, h, dpr, touch
(async () => { const out = arg('out', '/tmp/devices'); fs.mkdirSync(out, { recursive: true }); const only = arg('dev'); const rows = []; let bad = 0;
  for (const [name, [w, h, dpr, touch]] of Object.entries(DEV)) { if (only && !only.split(',').includes(name)) continue;
    const g = await open({ html: arg('html'), w, h, dpr, touch: !!touch, mobile: !!touch, start: false, query: 'seen=all&nosave' }); const { page } = g, ev = s => page.evaluate(s), shots = [];
    const shot = async tag => { const f = `${out}/${name}-${tag}.png`; await page.screenshot({ path: f }); shots.push(f); };
    const tap = (x, y) => touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y); const down = on => touch ? touchHold(page, w * .5, h * .6, on) : on ? page.mouse.move(w * .5, h * .6).then(() => page.mouse.down()) : page.mouse.up();
    await tap(w / 2, h * .4); await page.waitForTimeout(400); const r = { dev: `${name} ${w}x${h}@${dpr}${touch ? ' touch' : ''}`, opened: await ev('started') };
    const L = await ev('LAY'), scr = (x, y) => [L.x + x * L.s, L.y + y * L.s]; r.page = `${(390 * L.s).toFixed(0)}x${(780 * L.s).toFixed(0)}px`; r.canvas = await ev('cvs.width + "x" + cvs.height');
    await ev('T = 8'); await page.waitForTimeout(200); const T0 = await ev('T'), t0 = Date.now(); await down(true); await page.waitForTimeout(2000); const T1 = await ev('T'), t1 = Date.now(); await down(false); await page.waitForTimeout(400);
    r.skip = `x${((T1 - T0) / ((t1 - t0) / 1000)).toFixed(1)}`; r.letGo = !(await ev('fast'));
    await ev('T = 12'); await page.waitForTimeout(200); const d0 = await ev('T'), w0 = Date.now(), b = scr(60, 560); await (touch ? touchScribble(page, b[0], b[1], 200 * L.s, 90 * L.s) : scribble(page, b[0], b[1], 200 * L.s, 90 * L.s)); // drawing during the story: pencil on the page, no skip
    const d1 = await ev('[T, PL.filter(s => s.doodle).length, fast]'); r.doodle = d1[1] && !d1[2] ? `pencil, time x${((d1[0] - d0) / ((Date.now() - w0) / 1000)).toFixed(1)}` : 'no pencil'; await shot('a0-doodle');
    await ev('T = 6'); await page.waitForTimeout(250); await shot('a-writing');
    const sb = scr(340, 32), on0 = await ev('Snd.on'); await tap(sb[0], sb[1]); await page.waitForTimeout(150); const on1 = await ev('Snd.on'); await tap(sb[0], sb[1]); await page.waitForTimeout(150); r.soundSwitch = on0 !== on1 && on0 === (await ev('Snd.on'));
    await ev('T = GA ? GA.t0 - .5 : T'); await page.waitForTimeout(250); // (a frame first: DRAWMODE is last frame's)
    for (let i = 0; i < 40 && !(await ev('DRAWMODE && !!GA && T >= GA.t0')); i++) await page.waitForTimeout(250); await page.waitForTimeout(300);
    const P = (await gatePaths(page))[0], gid = await ev('GA.id'); await (touch ? touchPath(page, P) : mousePath(page, P)); await shot('d-gate');
    const st = await ev('(() => { const s = PL.find(s => !s.doodle && s.page === CURPAGE); return s && s.raw.slice(0, 2); })()'), want = [(P[0][0] - L.x) / L.s, (P[0][1] - L.y) / L.s]; // where the ink starts, against where the finger went down
    r.inkUnderFinger = st ? `${Math.hypot(st[0] - want[0], st[1] - want[1]).toFixed(1)} units off` : 'no ink';
    for (let i = 0; i < 20 && !(await ev(`GATES.some(g => g.id === '${gid}' && g.done) || !GATES.some(g => g.id === '${gid}')`)); i++) await page.waitForTimeout(250); r.gateOpened = await ev(`(GATES.find(g => g.id === '${gid}') || { done: true }).done`); r.mark = await ev(`(() => { const g = GATES.find(g => g.id === '${gid}'); return g && g.res ? g.res.kind : null; })()`);
    for (let i = 0; i < 30 && !(await ev('!!FLIGHTS[CURPAGE]')); i++) { await ev('T = Math.min(T + 1, GA ? GA.t0 : 1e9)'); await page.waitForTimeout(120); } // on to her flight
    if (await ev('!!FLIGHTS[CURPAGE]')) { await ev('T = FLIGHTS[CURPAGE].grab + 1.8'); await page.waitForTimeout(150); await shot('c-hand'); for (const f of [2.6, 4.6, 5.6]) { await ev(`T = FLIGHTS[CURPAGE].fly + ${f}`); await page.waitForTimeout(150); await shot('e-fly' + f); } } else r.flight = 'not reached';
    r.errors = g.errors.length ? g.errors.slice(0, 3) : 'none'; if (g.errors.length || !r.opened || !r.gateOpened || !r.soundSwitch || !r.letGo || r.doodle === 'no pencil') bad++;
    await sheet(g.browser, shots, `${out}/${name}.png`, shots.length, w > h ? 300 : 170); await g.close(); rows.push(r); console.log(JSON.stringify(r)); }
  console.log('sheets in', out); process.exit(bad ? 1 : 0); })();
