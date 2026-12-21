// The engine's newer pieces, checked one by one in the real page (on pages built just for the test, after the game has loaded):
// the marker (MARK, MARKSAY), the pen on its own (HOVER, the waiting pen, put down and picked up), the leaf turn and beds across it, taped pieces
// (they cover old ink and lie under new), pages that stay (SHOW_PAGE), pencil notes, gates (hit, closeGate, until, help: false), the ring test
// for the circle search (the play spec's 1.7 marks), doodle gary's companion rules (a resting finger, a pen tip at a gate, hold-to-skip), and the
// contents page (CONTENTS_END, a reload opening there, REPLAY saving nothing), with a little test chapter of its own.
//   node tools/engine-test.js        prints a line per check, exits 1 if any fails
const { open } = require('./lib'); const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const TOYDIR = process.env.TOYDIR || ''; // (TOYDIR=folder: screenshots of each toy, before, during and after)
const checks = []; const ok = (name, pass, info) => { checks.push(!!pass); console.log((pass ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
const until = async (page, cond, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(cond)) return true; await page.waitForTimeout(100); } return false; };
const fresh = `resetAll(); CURCH = null; PI_(0);`; // a blank page to build on (the game has loaded and been tapped open)
(async () => {
  const g = await open({ query: 'nosave', w: 390, h: 844, dpr: 2, touch: true, mobile: true }), { page } = g; await until(page, 'started && T > .5');

  // ---- the marker ----
  const mk = await page.evaluate(`(() => { ${fresh} const a = MARK('beanpole', 62, 200), s = a.strokes;
    const order = s.every((it, i) => !i || it.t0 >= s[i - 1].t0);
    const tv0 = key => { const v = VO[key]; return tAt(voKeys(key, v.t), 0, false); };
    const b = MARKSAY('c120', 'the tank is empty.', 62, 300), v = b.voice, first = Math.min(...b.strokes.map(i => i.t0)), last = Math.max(...b.strokes.map(i => i.t0 + i.dur));
    const c = MARKSAY('p11', "it's a brand.", 62, 400), cv = c.voice, cf = Math.min(...c.strokes.map(i => i.t0)), cl = Math.max(...c.strokes.map(i => i.t0 + i.dur));
    const d = MARKSAY('c120', 'the tank is empty.', 62, 500, 0, { lead: .5, tail: 1, min: 4 }), df = Math.min(...d.strokes.map(i => i.t0)), dl = Math.max(...d.strokes.map(i => i.t0 + i.dur));
    return { silent: a.t1 - a.t0, tv0: tv0('c120'), n: s.length, order, w: a.w, pens: [...new Set(s.map(i => i.pen))], lead: v.t0 + tv0('c120') - first, tail: last - (v.t0 + v.dur), partStart: cf - cv.t0, partEnd: cl - (cv.t0 + cv.dur), lineD: cv.dur, slow: [d.voice.t0 + tv0('c120') - df, dl - df],
      mk2: MARK('SUNDAY. PLAN.', 62, 600, MARKO.s2).strokes[0].pen, width: MARKW('the tank is empty.') }; })()`);
  ok('MARK: silent marker at about 6 letters a second, strokes in order, the 4.0 marker', Math.abs(mk.silent - 8 / 6) < .1 && mk.order && mk.pens.join() === 'marker' && mk.n > 8, mk);
  ok('MARKSAY: the pen starts 0.3 s before her voice and finishes 0.45 s after it', Math.abs(mk.lead - .3) < .03 && Math.abs(mk.tail - .45) < .05, { lead: mk.lead, tail: mk.tail });
  ok("MARKSAY on the end of a line ('it's a brand.' in p11): the marker takes that part of the line's time", mk.partStart > mk.lineD * .4 && Math.abs(mk.partEnd - .45) < .06, { start: mk.partStart, end: mk.partEnd, line: mk.lineD });
  ok('MARKSAY: lead, tail and a minimum length are adjustable', Math.abs(mk.slow[0] - .5) < .03 && mk.slow[1] >= 3.9, mk.slow);
  ok('MARK at the second size uses the 3.3 marker; MARKW measures', mk.mk2 === 'mk2' && mk.width > 200 && mk.width < 300, { pen: mk.mk2, w: mk.width });

  // ---- the pen on its own ----
  const pn = await page.evaluate(`(() => { ${fresh} WRITE('a line she wrote', 62, 146, 23); const h = HOVER(50, 600, 3); W(.5); const d = DROP(280, 650); W(2); const gr = GRAB(280, 650); W(.3); WRITE('more', 62, 178, 23); W(3); LEAVE(); W(3); return { h: [h.t0, h.dur], d: [d.t0, d.dur], g: [gr.t0, gr.dur], tw: TL.find(i => i.k === 'text').t0 + TL.find(i => i.k === 'text').dur, end: TEND, pa: PENONLY }; })()`);
  const at = t => page.evaluate(`new Promise(r => requestAnimationFrame(() => { T = ${t}; requestAnimationFrame(() => r(PENXY && PENXY.map(v => Math.round(v)))); }))`); // one frame after the jump
  const h0 = await at(pn.h[0] + .1), h1 = await at(pn.h[0] + pn.h[1] - .2), dr = await at(pn.d[0] + pn.d[1] * .8), gr = await at(pn.g[0] + pn.g[1] - .12), lv = await at(pn.end - .5);
  ok('the pen alone is the default (no hand)', pn.pa === true);
  ok('HOVER: the pen holds at the spot for the full time asked (the trip there is extra)', h0 && h1 && Math.hypot(h0[0] - 50, h0[1] - 600) < 4 && Math.hypot(h1[0] - 50, h1[1] - 600) < 4, { h0, h1 });
  ok('put down: it lies on the page, and nothing is held (no empty hand)', dr === null, { dr });
  ok('picked up: it stands up where it lay', gr && Math.hypot(gr[0] - 280, gr[1] - 650) < 8, { gr });
  ok('she keeps it (LEAVE): it waits at least 58 below the last line it wrote, or in the margin', lv && (lv[1] >= 225 || lv[0] <= 52), { lv });

  // ---- turns, beds ----
  const tu = await page.evaluate(`(() => { ${fresh} BED('hum', .8); WRITE('one', 62, 146, 23); const a = TURN(); WRITE('two', 62, 146, 23); const b = TURN({ crumple: 1 }); W(1); return { a: a.leaf, b: b.leaf, ad: a.dur, t: a.t0 + a.dur + .5 }; })()`);
  await page.evaluate('T = ' + tu.t); await page.waitForTimeout(800);
  const hum = await page.evaluate(`(() => { let h = 0; for (const it of TL) if (it.k === 'bed' && it.name === 'hum' && T >= it.t0) h = it.level; return { level: h, gain: Snd.hum ? Snd.hum.gain.value : null }; })()`);
  ok('TURN() is a leaf turn (1.5 s); TURN({ crumple: 1 }) crumples', tu.a === true && tu.b === false && Math.abs(tu.ad - 1.5) < .01, tu);
  ok("a bed (BED('hum')) carries on across a leaf turn", hum.level === .8 && (hum.gain === null || hum.gain > .001), hum);

  // ---- taped pieces: over the ink before them, under the ink after ----
  const pc = await page.evaluate(`(() => { ${fresh} S('ink', [100, 300, 300, 300], pg({ w: 3, wob: 0 })); const P = PIECE({ x: 80, y: 260, w: 240, h: 120, rot: 0, col: '#f2dc6b', tape: [] }); S('ink', [100, 340, 300, 340], pg({ w: 3, wob: 0 })); W(1);
    ON(P, 'otis', 20, 100); W(1); return { end: TEND, boxes: PIECE({ x: 100, y: 500, w: 100, h: 60, rot: .05, boxes: [{ id: 'x', x: 10, y: 10 }] }).boxes }; })()`);
  await page.evaluate('T = ' + (pc.end + 1)); await page.waitForTimeout(500);
  const px = await page.evaluate(`(() => { const c = cvs.getContext('2d'), P = (x, y) => { const d = c.getImageData(Math.round(DPR * (LAY.x + x * LAY.s)), Math.round(DPR * (LAY.y + y * LAY.s)), 1, 1).data; return [d[0], d[1], d[2]]; }; return { under: P(200, 300), over: P(200, 340) }; })()`);
  const dark = p => p[0] + p[1] + p[2] < 250, yellow = p => p[0] > 200 && p[1] > 180 && p[2] < 160;
  ok('a taped piece covers the ink drawn before it', yellow(px.under), px.under);
  ok('ink drawn after a piece goes on top of it', dark(px.over), px.over);
  ok("a piece's tick boxes come back as gate targets", pc.boxes.length === 1 && pc.boxes[0].box[2] > pc.boxes[0].box[0], pc.boxes[0]);

  // ---- a page that stays, and pencil notes ----
  const kp = await page.evaluate(`(() => { ${fresh} KEEP_PAGE('sheet'); WRITE('the care sheet', 62, 146, 23); TURN(); const v = SHOW_PAGE('sheet', 260, 90, 110); WRITE('the next page', 62, 300, 23); W(2); const b = v.box([62, 120, 200, 150]); return { b, end: TEND }; })()`);
  await page.evaluate('T = ' + kp.end); await page.waitForTimeout(300);
  ok('SHOW_PAGE: a kept page shown small on a later one, with a box mapped onto it', kp.b[0] >= 255 && kp.b[2] < 380 && kp.b[3] - kp.b[1] < 20, kp.b);
  const nt = await page.evaluate(`(() => { noteAt('(he likes you. rude.)', 0, 0, { near: [120, 300] }); const n = NOTES[NOTES.length - 1], w = measure(n.text, n.size); const t = TL.find(i => i.k === 'text' && i.page === CURPAGE && i.s === 'the next page'), tw = measure(t.s, t.size);
    const over = n.x < t.x + tw && n.x + w > t.x && n.y - n.size < t.y + 6 && n.y > t.y - t.size; return { n: [n.x, n.y], over }; })()`);
  ok('noteAt: a pencil note near a point, never over her writing', !nt.over, nt);

  // ---- gates: hit, closeGate, until, help: false ----
  const gt = await page.evaluate(`(() => { ${fresh} WRITE('x', 62, 146, 23); window.__r = null; const g = GATE({ id: 't', kind: 'circle', targets: [{ id: 'a', box: [100, 300, 140, 330] }], hit: m => m.box[0] < 50 ? ['a'] : [], help: false, timeout: 99, then(res) { window.__r = res; W(1); } }); return g.t0; })()`);
  await page.evaluate('T = ' + gt); await until(page, 'DRAWMODE'); await page.evaluate("closeGate(GA)"); const cg = await until(page, '!!window.__r', 3000);
  const cr = await page.evaluate('window.__r && { closed: __r.closed, timedOut: __r.timedOut, hits: __r.hits }');
  ok('closeGate(g): the chapter ends a waiting gate; she does it herself (res.closed, res.timedOut)', cg && cr.closed && cr.timedOut && cr.hits.length === 1, cr);
  const gu = await page.evaluate(`(() => { ${fresh} window.__r = null; window.__go = false; const g = GATE({ id: 'u', kind: 'mark', until: () => window.__go, timeout: 99, then(res) { window.__r = res; W(1); } }); return g.t0; })()`);
  await page.evaluate('T = ' + gu); await until(page, 'DRAWMODE'); await page.waitForTimeout(400); const notYet = await page.evaluate('!window.__r'); await page.evaluate('window.__go = true'); const ug = await until(page, '!!window.__r', 3000);
  ok('until(g, now): the gate waits until it says so', notYet && ug);
  const gh = await page.evaluate(`(() => { ${fresh} window.__m = []; const g = GATE({ id: 'h', kind: 'circle', targets: [{ id: 'a', box: [100, 300, 140, 330] }], hit: (m) => RING.round(m.pts, [120, 315]) >= 13 ? ['a'] : [], help: false, timeout: 99, onMark: m => __m.push(m.hit.slice()), then() { W(1); } }); return g.t0; })()`);
  await page.evaluate('T = ' + gh); await until(page, 'DRAWMODE');
  const L = await page.evaluate('[LAY.x, LAY.y, LAY.s]'), sc = (x, y) => [L[0] + x * L[2], L[1] + y * L[2]], cdp = await page.context().newCDPSession(page);
  const draw = async P => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sc(...P[0])[0], y: sc(...P[0])[1] }] }); for (const p of P.slice(1)) { const q = sc(...p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: q[0], y: q[1] }] }); await page.waitForTimeout(12); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await draw([[200, 600], [260, 610], [300, 600]]); await page.waitForTimeout(1300); const stray = await page.evaluate('({ m: __m, adv: GA && GA.adv, misses: GA && GA.misses })');
  const ring = []; for (let a = 0; a <= 370; a += 10) ring.push([120 + 34 * Math.cos(a * Math.PI / 180), 315 + 30 * Math.sin(a * Math.PI / 180)]); await draw(ring); const hg = await until(page, '!DRAWMODE', 6000);
  ok('hit(mark, g): the gate decides what a mark landed on (a ring round the box, all of its ink outside it)', hg && stray.m[0].length === 0, stray);
  ok('help: false: a stray brings no aside forward', stray.adv === 0, stray);

  // ---- forgiving gates: any touch on or near a target counts, whatever its shape ----
  const fg = async (kind, P, extra) => { const t0 = await page.evaluate(`(() => { ${fresh} WRITE('x', 62, 146, 23); window.__r = null; const g = GATE(Object.assign({ id: 'f', kind: '${kind}', targets: [{ id: 'a', box: [100, 300, 220, 330] }, { id: 'b', box: [100, 460, 220, 490] }], timeout: 99, settle: .3, then(res) { window.__r = res; W(1); } }, ${extra || '{}'})); return g.t0; })()`);
    await page.evaluate('T = ' + t0); await until(page, 'DRAWMODE'); await draw(P); const done = await until(page, '!!window.__r', 4000); const r = await page.evaluate('window.__r && { hits: __r.hits, kind: __r.kind, strays: __r.strays }');
    const left = await page.evaluate('DRAWMODE && GA ? { marks: GA.marks.length, misses: GA.misses } : null'); if (!done) { await page.evaluate('closeGate(GA)'); await until(page, '!DRAWMODE', 3000); } return { done, r, left }; };
  const tap = (x, y) => [[x, y], [x + .4, y + .3]];
  let f = await fg('cross', tap(160, 315)); ok('a tap on a target counts (cross gate)', f.done && f.r.hits.join() === 'a' && f.r.kind === 'dot', f);
  f = await fg('cross', [[110, 312], [130, 322], [150, 314], [170, 320], [190, 316], [205, 318]].map(p => [p[0] + 0, p[1] - 0]).concat([[205, 318]]), '{ }'); ok('a squiggle along the word counts as crossing it (whatever its shape)', f.done && f.r.hits.includes('a'), f);
  const tk = []; for (let i = 0; i <= 8; i++) tk.push([150 + i * 1.5, 340 + i * 2]); for (let i = 1; i <= 14; i++) tk.push([162 + i * 2.4, 356 - i * 3.6]); // a tick just under box a, its corner 16 below it
  f = await fg('tick', tk); ok('a tick a little off the box (within 20) counts; reported as a tick', f.done && f.r.hits.join() === 'a', f);
  f = await fg('cross', tap(160, 600)); ok('a tap far from any target: no hit, the gate keeps waiting, nothing marked wrong', !f.done && f.left && f.left.misses === 1, f);
  f = await fg('tick', [[60, 280], [330, 500], [60, 500], [330, 280]]); ok('a big scribble over both: both count', f.done && f.r.hits.length === 2, f);
  // ---- toys ----
  const shot = async name => { if (!TOYDIR) return; try { require('fs').mkdirSync(TOYDIR, { recursive: true }); await page.screenshot({ path: TOYDIR + '/' + name + '.png' }); } catch (_) {} };
  const toy = async (build, P, o) => { o = o || {}; const t0 = await page.evaluate(`(() => { ${fresh} window.__r = null; ${build}; return GATES[GATES.length - 1].t0; })()`); await page.evaluate('T = ' + t0); await until(page, 'DRAWMODE');
    if (o.before) await shot(o.before); if (P === 'path') P = (await page.evaluate('DBG.gatePath(GA)'))[0].reduce((a, v, i, A) => (i % 2 ? a : a.concat([[A[i], A[i + 1]]])), []);
    if (P) { if (o.mid) await drawHold(P, async () => shot(o.mid)); else await draw(P); }
    const done = await until(page, '!!window.__r', o.wait || 6000); await page.waitForTimeout(o.settle || 2500); if (o.after) await shot(o.after); return { done, r: await page.evaluate('window.__r && { timedOut: __r.timedOut, helped: __r.helped, cov: __r.cov, peeled: __r.peeled, looked: __r.looked, hits: __r.hits }') }; };
  const drawHold = async (P, during) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sc(...P[0])[0], y: sc(...P[0])[1] }] }); for (const p of P.slice(1)) { const q = sc(...p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: q[0], y: q[1] }] }); await page.waitForTimeout(12); }
    await page.waitForTimeout(150); await during(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const PRINTS = `[[150, 430, 156, 422, 162, 430], [156, 422, 156, 414], [190, 470, 196, 462, 202, 470], [196, 462, 196, 454], [228, 440, 234, 432, 240, 440], [234, 432, 234, 424], [262, 486, 268, 478, 274, 486], [268, 478, 268, 470]]`;
  let tr = await toy(`WRITE('something walked here.', 62, 146, 23); RUB([110, 380, 310, 520], { reveal: ${PRINTS}, then(res) { window.__r = res; W(1); } })`, 'path', { before: 'rub-0', mid: 'rub-1', after: 'rub-2' });
  const rubPx = await page.evaluate(`(() => { const c = cvs.getContext('2d'), P = (x, y) => { const d = c.getImageData(Math.round(DPR * (LAY.x + x * LAY.s)), Math.round(DPR * (LAY.y + y * LAY.s)), 1, 1).data; return d[0] + d[1] + d[2]; }; return { rubbed: P(300, 400), print: P(156, 425) }; })()`);
  ok('RUB: rubbing back and forth reveals the hidden marks in graphite; the gate ends by itself', tr.done && !tr.r.timedOut && tr.r.cov >= .5 && rubPx.print < rubPx.rubbed, { r: tr.r, rubPx });
  tr = await toy(`RUB([110, 380, 310, 520], { reveal: ${PRINTS}, then(res) { window.__r = res; W(1); } })`, [[120, 400], [180, 410], [120, 420]], { settle: 4500, after: 'rub-helped' });
  ok('RUB: rub a little and stop: she rubs the rest (helped, not failed)', tr.done && tr.r.helped && !tr.r.timedOut, tr.r);
  tr = await toy(`RUB([110, 380, 310, 520], { reveal: ${PRINTS}, timeout: 1.5, then(res) { window.__r = res; W(1); } })`, null, { wait: 5000, settle: 4500, after: 'rub-auto' });
  ok("RUB: left alone, she does it herself (the 'none' path)", tr.done && tr.r.timedOut, tr.r);
  const UNDER = `ctx => { ctx.fillStyle = '#2a2521'; ctx.font = '22px ' + FONT; ctx.fillText('(gary was here)', 150, 470); }`, PC = `const P = PIECE({ x: 90, y: 330, w: 230, h: 170, rot: -.04, col: '#f2dc6b', rule: 'rgba(90,130,190,.4)', lines: [['LOST: one lizard', 18, 40, 20, 'print']] }); W(.5)`;
  tr = await toy(`${PC}; PEEL(P, { under: ${UNDER}, then(res) { window.__r = res; W(1); } })`, 'path', { before: 'peel-0', mid: 'peel-1', after: 'peel-2' });
  const rest = await page.evaluate('(() => { const t = PAGES[CURPAGE].toys[0]; return Math.round(Math.hypot(t.rest[0] - t.C[0], t.rest[1] - t.C[1])); })()');
  ok('PEEL: drag a corner past half way: it settles half-peeled, shows what was under it, and stays', tr.done && tr.r.peeled && rest > 60, { r: tr.r, rest });
  const t0p = await page.evaluate(`(() => { ${fresh} window.__r = null; ${PC}; PEEL(P, { then(res) { window.__r = res; W(1); } }); return GATES[GATES.length - 1].t0; })()`); await page.evaluate('T = ' + t0p); await until(page, 'DRAWMODE');
  const Cp = await page.evaluate('GA.toy.C'); await draw([[Cp[0] - 2, Cp[1] - 2], [Cp[0] - 20, Cp[1] - 20], [Cp[0] - 30, Cp[1] - 28]]); await page.waitForTimeout(900);
  const flop = await page.evaluate('({ waiting: DRAWMODE, res: !!window.__r, back: Math.round(Math.hypot(GA.toy.rest[0] - GA.toy.C[0], GA.toy.rest[1] - GA.toy.C[1])) })');
  ok('PEEL: let go too soon: it flops back, nothing counted, nothing wrong, still waiting', flop.waiting && !flop.res && flop.back === 0, flop); await page.evaluate('closeGate(GA)'); await until(page, '!DRAWMODE', 4000);
  tr = await toy(`WRITE('the next page?', 62, 146, 23); LIFT('br', { under: ctx => { ctx.fillStyle = '#2a2521'; ctx.font = '20px ' + FONT; ctx.fillText('sun', 330, 760); }, then(res) { window.__r = res; W(1); } })`, 'path', { mid: 'lift-corner-1', after: 'lift-corner-2' });
  const cornerBack = await page.evaluate('(() => { const t = PAGES[CURPAGE].toys[0]; return t.rest[0] === t.C[0] && t.rest[1] === t.C[1]; })()');
  ok("LIFT('br'): lift the page's corner to peek, and it drops back when you let go", tr.done && tr.r.looked && cornerBack, { r: tr.r, cornerBack });
  const SHOE = `[150, 470, 250, 470, 262, 440, 220, 430, 200, 400, 160, 402, 150, 470]`;
  tr = await toy(`S('ink', ${SHOE}, pg({ wob: 0 })); W(.3); LIFT({ poly: ${SHOE}, hinge: [150, 470, 250, 470], front: ctx => { ctx.strokeStyle = INK; ctx.lineWidth = 2.3; ctx.beginPath(); const p = ${SHOE}; ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); } }, { under: ctx => { ctx.fillStyle = '#2a2521'; ctx.font = '20px ' + FONT; ctx.fillText('a cricket', 168, 455); }, then(res) { window.__r = res; W(1); } })`, 'path', { mid: 'lift-flap-1', after: 'lift-flap-2' });
  ok('LIFT(flap): tip a drawn flap up on its hinge, look under, it drops back', tr.done && tr.r.looked, tr.r);
  tr = await toy(`LIFT('br', { timeout: 1.5, under: ctx => {}, then(res) { window.__r = res; W(1); } })`, null, { wait: 5000, settle: 3000 }); ok("LIFT: left alone, she lifts it herself (the 'none' path)", tr.done && tr.r.timedOut, tr.r);
  const kq = await page.evaluate(`(() => { ${fresh} window.__r = null; ${PC}; PEEL(P, { then(res) { window.__r = res; W(1); } }); return GATES[GATES.length - 1].t0; })()`); await page.evaluate('T = ' + kq); await until(page, 'DRAWMODE'); await page.keyboard.press('Space');
  ok('a key press at a toy: she does it for you', await until(page, '!!window.__r && __r.helped', 4000));
  // ---- TOYS: several toys live at once, in any order ----
  const TOYSET = `${PC}; window.__found = []; window.__fmT = []; window.__st = null; FREEMARK(m => __fmT.push(m.blob), { always: true });
    const R = RUB.make([110, 560, 300, 680], { id: 'prints', reveal: ${PRINTS}.map(P => P.map((v, i) => i % 2 ? v + 140 : v)) }), Pe = PEEL.make(P, { id: 'note', under: ${UNDER} }), Li = LIFT.make('bl', { id: 'corner' });
    TOYS([R, Pe, Li], { extra: [{ id: 'canal', box: [250, 120, 330, 160] }], IDLE, order: ['prints', 'note', 'corner'], onThing(id, res) { __found.push(id + (res.auto ? '*' : '')); WRITE(id, 250, 220 + __found.length * 22, 18); }, then(st) { window.__st = st.found.slice(); W(1); } })`;
  const pathOf = async id => (await until(page, 'DRAWMODE && GA && GA.multi', 20000), await page.evaluate(`toyPath(GA, GA.multi.find(t => t.id === '${id}'))`))[0].reduce((a, v, i, A) => (i % 2 ? a : a.concat([[A[i], A[i + 1]]])), []);
  await page.evaluate(`(() => { ${fresh} ${TOYSET.replace('IDLE', 'idle: 30')}; })()`); await page.evaluate('T = GATES[GATES.length - 1].t0'); await until(page, 'DRAWMODE');
  await draw(await pathOf('note')); const f1 = await until(page, '__found.length === 1', 15000); const again = await until(page, 'DRAWMODE && GA && GA.multi', 20000); await shot('toys-1');
  await draw(tap(290, 140)); const f2 = await until(page, '__found.length === 2', 15000); await until(page, 'DRAWMODE && GA && GA.multi', 20000);
  const bl3 = []; for (let a = 0; a <= 380; a += 30) bl3.push([200 + 9 * Math.cos(a * Math.PI / 180), 300 + 8 * Math.sin(a * Math.PI / 180)]); await draw(bl3); await page.waitForTimeout(1200);
  const fm3 = await page.evaluate('({ fm: __fmT.slice(), n: __found.length, waiting: DRAWMODE })');
  await draw(await pathOf('corner')); await until(page, '__found.length === 3', 15000); await until(page, 'DRAWMODE && GA && GA.multi', 20000); await draw(await pathOf('prints')); const fin = await until(page, '!!window.__st', 20000); await page.waitForTimeout(1500); await shot('toys-2');
  const ts = await page.evaluate('({ found: __found, st: __st })');
  ok('TOYS: a press on any toy takes it at once; each find is answered and the page waits again with the rest live', f1 && again && ts.found[0] === 'note', ts);
  ok('TOYS: a touch on an extra is a find at once', f2 && ts.found[1] === 'canal', ts);
  ok('TOYS: a blob on empty paper is your pencil: FREEMARK hears it (gary would), and it is no find', fm3.fm.length === 1 && fm3.fm[0] === true && fm3.n === 2 && fm3.waiting, fm3);
  ok('TOYS: done when every toy is found (in any order)', fin && ts.st.join() === 'note,canal,corner,prints', ts);
  await page.evaluate(`(() => { ${fresh} ${TOYSET.replace('IDLE', 'idle: .8')}; })()`); await page.evaluate('T = GATES[GATES.length - 1].t0');
  const none = await until(page, '!!window.__st', 45000), tn = await page.evaluate('({ found: __found, st: __st })');
  ok("TOYS: left alone, she does them herself, in order, to the same end (the 'none' path)", none && tn.found.join() === 'prints*,note*,corner*', tn);
  // ---- free marks ----
  const fm0 = await page.evaluate(`(() => { ${fresh} const t = WRITE('the shoe', 62, 300, 23); THING('shoe', t); window.__fm = []; FREEMARK(m => __fm.push({ thing: m.thing, kind: m.kind, blob: m.blob, c: m.c.map(Math.round) })); W(30); return TEND; })()`);
  await page.evaluate('T = 1'); await page.waitForTimeout(300); const sc0 = (x, y) => sc(x, y);
  await draw([[90, 330], [100, 322], [110, 332], [120, 322], [130, 334]]); await page.waitForTimeout(1200);
  const fms = await page.evaluate('__fm'); ok('FREEMARK: a doodle outside a gate is reported, with the named thing it is near', fms.length === 1 && fms[0].thing === 'shoe', fms);
  await page.evaluate(`(() => { ${fresh} LIZARD.show({ now: 1 }); WRITE('a cricket for gary', 62, 146, 23); W(40); })()`); await page.evaluate('T = .5');
  const gv = await until(page, 'LIZARD.state().visible && LIZARD.state().act === "rest" && T > 3', 15000), gc = await page.evaluate('LIZARD.state().center.map(Math.round)'), bc = [gc[0] + 120, gc[1] + 10], blob = [];
  for (let a = 0; a <= 380; a += 30) blob.push([bc[0] + 9 * Math.cos(a * Math.PI / 180), bc[1] + 8 * Math.sin(a * Math.PI / 180)]); await draw(blob);
  const went = await until(page, 'LIZARD.state().act === "visit"', 2500), gn = await until(page, `Math.hypot(LIZARD.state().nose[0] - ${bc[0]}, LIZARD.state().nose[1] - ${bc[1]}) < 20`, 6000);
  ok('gary: a small closed blob drawn near him is a cricket: he goes to it', gv && went && gn, { gc, bc, nose: await page.evaluate('LIZARD.state().nose.map(Math.round)') });
  ok('no errors (forgiving gates, toys, free marks)', !g.errors.length, g.errors.slice(0, 3));

  // ---- the ring test (the play spec, 1.3 and 1.7) on the built map's places ----
  const rg = await page.evaluate(`(() => {
    const PL_ = [{ id: 'house', box: [50, 262, 112, 330], anchors: [[73, 286], [87, 320]] }, { id: 'wing', box: [52, 455, 140, 522], anchors: [[75, 478], [100, 515]] }, { id: 'pond', box: [180, 545, 250, 615], anchors: [[210, 568], [214, 608]] },
      { id: 'bus', box: [290, 600, 368, 668], anchors: [[320, 626], [326, 660]] }, { id: 'deans', box: [280, 400, 365, 485], anchors: [[307, 422], [328, 478]] }, { id: 'canal', box: [60, 375, 140, 398], anchors: [[95, 387]] },
      ...[0, 1, 2, 3, 4, 5, 6].map(i => ({ id: 'canal', weak: true, box: [40 + i * 40 - 6, 398, 40 + i * 40 + 6, 410], anchors: [[40 + i * 40, 404]] }))];
    const hit = RING.hit(PL_), loop = (cx, cy, rx, ry, a0, a1, n) => arc(cx, cy, rx, ry, a0, a1, n || 40), mark = (...ss) => { const pts = [].concat(...ss); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]); } return hit({ pts, box: [x0, y0, x1, y1], strokes: ss.map(p => ({ pts: p })) }); };
    const C = [212, 588];
    return {
      closed: mark(loop(C[0], C[1], 46, 40, 0, 360)), gap100: mark(loop(C[0], C[1], 58, 54, 50, 310)), gap150: mark(loop(C[0], C[1], 58, 54, 75, 285)), half: mark(loop(C[0], C[1], 66, 68, 90, 270)), twice: mark(loop(C[0], C[1], 46, 40, 0, 720, 80)),
      brackets: mark(loop(C[0], C[1], 46, 40, 100, 260), loop(C[0], C[1], 46, 40, -80, 80)), square: mark([166, 548, 258, 546, 260, 630, 164, 632, 166, 548]),
      labelOnly: mark(loop(214, 608, 30, 14, 0, 360)), drawingOnly: mark(loop(210, 568, 24, 20, 0, 360)), deansPond: mark(loop(262, 520, 90, 110, 0, 360)),
      town: mark(loop(195, 470, 190, 260, 0, 360, 80)), lineToPond: mark([60, 700, 120, 650, 205, 590]), linePast: mark([120, 575, 300, 560]), crossWing: mark([70, 470, 120, 510], [120, 470, 70, 510]),
      ribbonDeans: mark(smooth([307, 395, 345, 410, 352, 450, 330, 490, 295, 480, 275, 440, 290, 405, 307, 395], true)), tiny: mark(loop(C[0], C[1], 8, 8, 0, 360)), tap0: mark([150, 720, 150.6, 720.6]), far: mark([20, 740, 160, 745]) }; })()`);
  const has = (r, id) => r.includes(id), only = (r, id) => r.length && r[0] === id;
  ok('ring: a closed ring round the pond', only(rg.closed, 'pond'), rg.closed); ok('ring: a C with a 100-degree gap counts', only(rg.gap100, 'pond'), rg.gap100); ok('ring: a C with a 150-degree gap, its middle on the pond: the pond (where you drew, not how)', only(rg.gap150, 'pond'), rg.gap150); ok('ring: a half circle by the pond: the pond', only(rg.half, 'pond'), rg.half);
  ok('ring: twice round', only(rg.twice, 'pond'), rg.twice); ok('ring: two strokes like brackets', only(rg.brackets, 'pond'), rg.brackets); ok('ring: a square', only(rg.square, 'pond'), rg.square);
  ok('ring: round the label only', only(rg.labelOnly, 'pond'), rg.labelOnly); ok('ring: round the drawing only', only(rg.drawingOnly, 'pond'), rg.drawingOnly);
  ok("ring: round DEAN'S and THE POND takes in both (the chapter picks the pond)", has(rg.deansPond, 'pond') && has(rg.deansPond, 'deans'), rg.deansPond); ok('ring: round the whole town takes in every place it goes round', rg.town.length >= 5, rg.town);
  ok('ring: a line ending on the pond', only(rg.lineToPond, 'pond'), rg.lineToPond); ok('ring: a line across the pond: the pond', only(rg.linePast, 'pond'), rg.linePast); ok('ring: a line far from every place: nothing', !rg.far.length, rg.far);
  ok('ring: a cross on the wing place', only(rg.crossWing, 'wing'), rg.crossWing); ok("ring: a ring that follows the ribbon round DEAN'S", only(rg.ribbonDeans, 'deans'), rg.ribbonDeans); ok('ring: a tap on the pond: the pond', only(rg.tiny, 'pond'), rg.tiny); ok('ring: a tap on empty paper: nothing', !rg.tap0.length, rg.tap0);
  ok('no errors (engine pieces)', !g.errors.length, g.errors.slice(0, 3)); await g.close();

  // ---- doodle gary: a resting finger, a pen tip at a gate, hold-to-skip ----
  const h = await open({ query: 'nosave&ch=ch1', w: 390, h: 844, dpr: 2, touch: true, mobile: true }), p2 = h.page; await until(p2, 'started && T > 1');
  await until(p2, 'LIZARD.state().visible && LIZARD.state().act === "rest" && !PENXY', 25000);
  const L2 = await p2.evaluate('[LAY.x, LAY.y, LAY.s]'), sc2 = (x, y) => [L2[0] + x * L2[2], L2[1] + y * L2[2]], c2 = await p2.context().newCDPSession(p2), st = () => p2.evaluate('LIZARD.state().act');
  const T0 = await p2.evaluate('T'), w0 = Date.now(); const [fx, fy] = sc2(300, 740); await c2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fx, y: fy }] });
  await p2.waitForTimeout(300); const a03 = await st(); await p2.waitForTimeout(700); const a10 = await st(); const rate = (await p2.evaluate('T') - T0) / ((Date.now() - w0) / 1000);
  await c2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  ok('gary: a finger still for 0.3 s does nothing yet; by 1 s he has set off', a03 !== 'come' && a10 === 'come', { a03, a10 });
  ok('gary: on a first read a resting finger with him on the page does not skip', rate < 1.5, { rate: +rate.toFixed(2) });
  await p2.evaluate('T = GA.t0'); await until(p2, 'DRAWMODE'); await p2.waitForTimeout(2500);
  if (await p2.evaluate('LIZARD.state().visible && GA && GA.pen !== false')) { // (ch1's care ticks were the gate he came to. round 3 cut them: its one gate now is the leave corner, with no pen and no gary, so these wait for the toy pages' own test)
  await until(p2, 'LIZARD.state().act === "rest"', 15000); await p2.waitForTimeout(400);
  const [gx, gy] = sc2(200, 640); const t1 = Date.now(); await c2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: gx, y: gy }] });
  const met = await until(p2, 'FLAGS.garyMet == 1', 7000), secs = (Date.now() - t1) / 1000; await p2.waitForTimeout(1200); await c2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p2.waitForTimeout(1500);
  const gs = await p2.evaluate('({ trust: FLAGS.garyTrust, note: NOTES.map(n => n.text), marks: GA ? GA.marks.length : null, misses: GA ? GA.misses : null, nose: LIZARD.state().nose.map(Math.round) })');
  ok('gary: a pen tip held still at a gate calls him; he gets there in under 6 s (0.8 s to set off, 4.5 s at most on the way)', met && secs < 6, { secs: +secs.toFixed(1) });
  ok('gary: the first time he reaches you, trust + 1 and her pencil says so', gs.trust === 1 && gs.note.includes('(he likes you. rude.)'), gs);
  ok('gary: the dot that called him is not a mark and not a stray', gs.marks === 0 && gs.misses === 0, gs);
  } else console.log('  skip: gary at a gate (ch1 has no gate with him on the page: round 3 cut the care ticks)');
  ok('no errors (gary)', !h.errors.length, h.errors.slice(0, 3)); await h.close();
  // ---- the contents page: the slice ends open there; a reload opens there; a replay saves nothing and comes back ----
  const reg = `CHAPTER('zz', { title: 'a test day', build() { WRITE('a test day', 62, 146, 23); W(3); CALL(() => { FLAGS.inzz = (FLAGS.inzz || 0) + 1; KEPT.zz = [[1, 2, 3, 4]]; }); W(1); CONTENTS_END(); } });
    CONTENTS(() => { WRITE('contents', 62, 146, 23); const a = TXT('a test day', 80, 300, 23, { mute: 1 }); GATE({ id: 'contents', kind: 'mark', pen: false, taps: true, targets: [{ id: 'zz', text: a }], aside: null, aside2: null, timeout: 1e6, waitMusic: null, then(res) { REPLAY(res.target || 'zz'); } }); });`;
  const c = await open({ query: 'fresh&ch=zz', w: 390, h: 844, dpr: 1, start: false }), p3 = c.page; await p3.evaluate(reg); await p3.mouse.click(195, 330);
  const save = () => p3.evaluate("localStorage.getItem('dearnobody.v1')");
  const end1 = await until(p3, 'atContents()', 30000), s1 = JSON.parse(await save() || '{}');
  ok('CONTENTS_END: the slice ends waiting at the contents page; the save says so and keeps the flags and strokes', end1 && s1.contents && s1.finished && s1.flags.inzz === 1 && s1.kept.zz && s1.seen.includes('zz') && s1.snaps.zz && !s1.snaps.zz.flags.inzz, { end1, contents: s1.contents, flags: s1.flags, seen: s1.seen });
  const raw1 = await save(), tp = await p3.evaluate('(() => { const t = GA.targets[0].box; return [LAY.x + (t[0] + t[2]) / 2 * LAY.s, LAY.y + (t[1] + t[3]) / 2 * LAY.s]; })()'); await p3.mouse.click(tp[0], tp[1]);
  const inR = await until(p3, 'REPLAYING === "zz" && DBG.chapter() === "zz"', 8000); await p3.waitForTimeout(300);
  const rs = await p3.evaluate('({ inzz: FLAGS.inzz || 0, skip: skipOK() })');
  ok('REPLAY(id): the chapter again from its start, with the flags it began with, and holding skips', inR && rs.inzz === 0 && rs.skip, rs);
  const back = await until(p3, 'atContents() && !REPLAYING', 30000), rb = await p3.evaluate('({ inzz: FLAGS.inzz, kept: !!KEPT.zz })');
  ok('a replay ends back at the contents page, with the book as it was, and nothing saved', back && rb.inzz === 1 && rb.kept && await save() === raw1, rb);
  await p3.evaluate("location.search = '?again=1'"); await p3.waitForTimeout(1500); await p3.evaluate(reg); await p3.mouse.click(195, 330);
  const re = await until(p3, 'atContents()', 10000), rr = await p3.evaluate('({ chs: CHSPAN.map(s => s.id), inzz: FLAGS.inzz, T: +T.toFixed(1) })');
  ok('after a reload the cover opens straight to the contents page', re && rr.chs.length === 1 && rr.chs[0] === null && rr.inzz === 1 && rr.T < 5, rr);
  ok('no errors (contents)', !c.errors.length, c.errors.slice(0, 3)); await c.close();
  const failed = checks.filter(c => !c).length; console.log(failed ? `${failed} of ${checks.length} checks FAILED` : `all ${checks.length} checks passed`); process.exit(failed ? 1 : 0);
})();
