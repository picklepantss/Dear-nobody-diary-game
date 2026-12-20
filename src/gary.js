// ---------- doodle gary: the lizard she drew in her margin ----------
// he isn't on one page, he lives in the book. on every new page he walks in from the binding and sits on the red margin line, head up,
// and blinks. he comes to your finger (slowly and warily at first, closer as he trusts you), never to her pen (he gets out of its way),
// and when the real one goes, so does he: the margin is just empty. docs/ENGINE.md ("Doodle Gary") has the API: everything is LIZARD.* (GARY is the engine's: the lizard on the cover label at the end).
// he is drawn every frame by a LAYERS hook (under her strokes and her writing), on whatever page is open, on the wall clock, so he is
// alive at a gate while her clock is stopped. scripted things (where he runs, when he's gone) are on the timeline, like everything else.
// export: LIZARD   (the build gives every module and chapter its own scope: this is the one name the chapters get from here)
const LIZARD = (() => {
  const LINE = 47, SLOTS = [214, 310, 406, 502, 598, 694], UP = -Math.PI / 2, HOME = 406, CAP = 6;
  const G = { bn: -1 };
  const wall = () => performance.now() / 1000;
  function reset() { Object.assign(G, { bn: BOOTN, sc: 1, leaveTo: null, mode: 'off', page: -1, x: LINE, y: HOME, a: UP, my: 1, myT: 1, v: 0, ph: 0, step: 0, homeY: HOME, pin: null, enter: null,
    act: 'rest', go: true, gt: 0, blinkAt: 0, blinkTo: 0, look: 0, touchT: 0, trusted: {}, stopN: 30, still: 0, flee: null, penAway: 0, sulk: 0, sulkAt: null, path: null,
    ink: null, seen: new WeakSet(), freeze: 0, idle: 0, lastF: 0, savedCh: SAVE.ch, born: 0, walks: 0, slowBl: 0 }); }
  // ---- his shape: an anole from above, the way you'd doodle one: pointed head, eyes on the sides, four bent legs with toes, a long tail. facing +x, about 58 long ----
  const K = .95, NOSE = 25 * K;
  const SIDE = [[25, 0], [22.5, 2.5], [18.5, 4.4], [14, 4.2], [11, 3.1], [8, 4], [3.5, 5.9], [-2, 6.3], [-8, 5.3], [-12, 3.1], [-18, 1.9], [-26, 1.15], [-34, .55], [-40, 0]]; // (fuller than a twig: a lizard has a belly)
  const LEGS = [[3, 1, [6, 9.5], [10, 10.5]], [-8, -1, [-11.5, 9.5], [-7.5, 11.8]], [3, -1, [6, 9.5], [10, 10.5]], [-8, 1, [-11.5, 9.5], [-7.5, 11.8]]]; // [x at the body, phase, knee, foot] (two diagonal pairs)
  const halfW = x => { for (let i = 1; i < SIDE.length; i++) if (SIDE[i][0] <= x) { const [x0, y0] = SIDE[i - 1], [x1, y1] = SIDE[i]; return lerp(y1, y0, (x - x1) / (x0 - x1)); } return 0; }; // how wide he is at x (legs start just outside the line, not on it: a stroke over a stroke shows a seam)
  const mk = (id, P, pen, w, e) => Object.assign({ id: 33000 + id, pts: resample(wob(P, .35, 33000 + id * 13, true), 1.6), p: PENS[pen], pen, w, solid: 1 }, e);
  // o: ph (where his legs are in a step), step (0 standing .. 1 walking), bl (eyes shut), tw (tail swing), look (head turned, radians), br (breath)
  function parts(o) { o = o || {}; const st = o.step || 0, ph = o.ph || 0, look = o.look || 0, br = 1 + (o.br || 0) * .045;
    const spine = x => x > 10 ? 0 : (Math.sin(x * .13 - ph) * 1.6 * st + (x < -12 ? (o.tw || 0) * Math.pow((-12 - x) / 28, 1.6) * 9 : 0)); // the s-bend of a lizard walking, and his tail
    const at = (x, y) => { let X = x, Y = y + spine(x); if (x > 10) { const c = Math.cos(look), s = Math.sin(look), dx = x - 10; X = 10 + dx * c - y * s; Y = dx * s + y * c; } return [X * K, Y * K]; };
    const out = []; for (const [x, y] of SIDE) out.push(...at(x, y * (x < 9 && x > -13 ? br : 1))); for (let i = SIDE.length - 2; i > 0; i--) out.push(...at(SIDE[i][0], -SIDE[i][1] * (SIDE[i][0] < 9 && SIDE[i][0] > -13 ? br : 1)));
    const ps = [mk(1, smooth(out, true), 'ink', 1.3, { fill: PAPER })];
    LEGS.forEach(([x0, phs, kn, ft], i) => { const sd = i < 2 ? 1 : -1, sw = Math.sin(ph + (phs > 0 ? 0 : Math.PI)) * 3.2 * st, lift = Math.max(0, Math.cos(ph + (phs > 0 ? 0 : Math.PI))) * st;
      const b = at(x0, sd * (halfW(x0) + .7)), k = at(kn[0] + sw * .5, sd * (kn[1] + .8 - lift * 1.2)), f = at(ft[0] + sw, sd * (ft[1] + 1 - lift * 1.5)), dir = x0 > 0 ? 1 : -1;
      const toe = (dx, dy) => [f[0] + dx * K, f[1] + sd * dy * K];
      ps.push(mk(2 + i, [...b, ...k, ...f, ...toe(2.4 * dir, .9), ...f, ...toe(2.2 * dir, 2.6), ...f, ...toe(.6 * dir, 3.1)], 'ink', 1.1)); });
    for (const sd of [1, -1]) { const e = at(17, sd * 1.85); ps.push(o.bl ? mk(sd > 0 ? 7 : 8, [e[0] - 1.4, e[1], e[0] + 1.4, e[1]], 'ink', .75, { clean: 1 }) : { dot: [e[0], e[1], 1.25], id: sd > 0 ? 33007 : 33008 }); } // (well inside his outline, both of them: so you see both shut)
    return ps; }
  // a point of his (his own space) on the page
  const toW = (lx, ly, g) => { g = g || G; const c = Math.cos(g.a), s = Math.sin(g.a); return [g.x + lx * c - ly * s, g.y + lx * s + ly * c]; };
  const center = () => toW(0, 0), nose = () => toW(NOSE * G.sc, 0);
  const CALM = () => ({ flee: null, penAway: 0, sulk: 0, sulkAt: null, touchT: 0, leaveTo: null }); // nothing left over from before: no flight from a pen that's gone, no sulk
  // ---- where he sits: on the margin line, head up, between two holes; never where something's written ----
  function busy(cur, y) { for (const it of TL) { if (it.page !== cur) continue; let b = null;
      if (it.k === 'text') b = [it.x - 4, it.y - it.size * .8, it.x + measure(it.s, it.size) + 4, it.y + it.size * .3];
      else if (it.k === 'stroke' && it.layer === 'page' && it.pts && !it.gary && it.p.al > 0) { b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < it.pts.length; i += 2) { b[0] = Math.min(b[0], it.pts[i]); b[1] = Math.min(b[1], it.pts[i + 1]); b[2] = Math.max(b[2], it.pts[i]); b[3] = Math.max(b[3], it.pts[i + 1]); } }
      if (b && b[0] < LINE + 16 && b[2] > LINE - 26 && b[1] < y + 26 && b[3] > y - 26) return true; } return false; } // (writing that starts at the margin, beside him, counts)
  const slot = (cur, want) => [...SLOTS].sort((a, b) => Math.abs(a - want) - Math.abs(b - want)).find(y => !busy(cur, y)) || want;
  function homeAt(cur) { if (G.pin) return G.pin; return { x: LINE, y: G.hy != null && G.hyPage === cur ? G.hy : (G.hyPage = cur, G.hy = slot(cur, G.homeY)), a: UP, my: 1 }; }
  // a new page: he isn't on it until it's there. then he comes in from the binding, the way he went out of the last one
  function arrive(cur) { let te = T; for (const it of TL) if (it.k === 'turn' && it.page === cur - 1) te = it.t0 + it.dur;
    const h = (G.pin = null, homeAt(cur)), slow = G.walks++ < 4; Object.assign(G, { page: cur, enter: { t: Math.max(te, T) + (slow ? 1.1 : .6), slow, heard: !slow }, x: -36, y: h.y + 44, a: -.55, my: 1, myT: 1, v: 0, act: 'enter', path: null, stopN: 30, sc: 1 }, CALM()); }
  // (the first few pages he comes in slowly, with a little scratch of feet on paper, and when he's on his line he blinks: so you see him. after that he just comes)
  // ---- your finger (or a mouse over the page) ----
  const F = { down: false, hover: false, p: null, mt: 0, v: 0, gary: false };
  const nearMe = (p, r) => { if (!p || !visible()) return false; const c = center(); return Math.hypot(p[0] - c[0], p[1] - c[1]) < r; };
  cvs.addEventListener('pointerdown', e => { if (!e.isPrimary || !started) return; F.down = true; F.p = pagePt(e); F.mt = performance.now(); F.v = 0; F.hover = e.pointerType === 'mouse';
    F.gary = !DRAWMODE && nearMe(F.p, 80); if (F.gary) setTimeout(holdOff, 0); }); // a finger held out to him isn't asking to skip, and isn't drawing
  addEventListener('pointermove', e => { if (!e.isPrimary || !started) return; const p = pagePt(e), t = performance.now(); if (F.p) F.v = F.v * .5 + Math.hypot(p[0] - F.p[0], p[1] - F.p[1]) / Math.max(4, t - F.mt) * 1000 * .5; F.p = p; F.mt = t; F.hover = e.pointerType === 'mouse'; });
  const lift = e => { if (e && e.isPrimary === false) return; F.down = false; F.gary = false; }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  cvs.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') F.hover = false; });
  function holdOff() { if (F.gary && F.down && HOLDAT && !DRAWMODE) { HOLDAT = 0; HOLDPT = HOLD0 = HOLDC = null; } }
  const finger = () => F.p && !(DRAWMODE && PRESS) && (F.down || (F.hover && performance.now() - F.mt < 5000)) ? F.p : null; // (not while you're drawing with the pen: he waits till you lift it)
  // ---- moving: a lizard goes in little bursts, stops, looks, goes again ----
  const angd = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  const turnTo = (want, dt, rate) => { const d = angd(G.a, want); G.a += clamp(d, -rate * dt, rate * dt); return Math.abs(d); };
  function moveTo(t, sp, wary, dt) { const dx = t.x - G.x, dy = t.y - G.y, d = Math.hypot(dx, dy); let moved = 0;
    if (d > 1.2) { const want = Math.atan2(dy, dx), off = turnTo(want, dt, d < 8 ? 4 : 9);
      if (wary) { G.gt -= dt; if (G.gt <= 0) { G.go = !G.go; G.gt = G.go ? .28 + Math.random() * .3 : .2 + Math.random() * (d < 50 ? .9 : .5); } } else G.go = true;
      G.v = lerp(G.v, G.go && off < 1.1 ? Math.min(sp, d * 5 + 10) : 0, 1 - Math.exp(-dt * 16)); moved = Math.min(d, G.v * dt);
      if (d < 7) { G.x += dx / d * moved; G.y += dy / d * moved; } else { G.x += Math.cos(G.a) * moved; G.y += Math.sin(G.a) * moved; }
      if (Math.abs(Math.cos(G.a)) > .3) G.myT = Math.sign(Math.cos(G.a)); }
    else { G.v = lerp(G.v, 0, 1 - Math.exp(-dt * 14)); if (t.a != null) { turnTo(t.a, dt, 3.2); if (t.my) G.myT = t.my; } }
    G.ph += moved / (4.2 * G.sc); G.step = lerp(G.step, clamp(G.v / 22, 0, 1), 1 - Math.exp(-dt * 12)); return d; }
  // ---- trust ----
  const trust = () => clamp(+FLAG('garyTrust') || 0, 0, CAP);
  const setTrust = n => { FLAGS.garyTrust = clamp(n, 0, CAP); };
  // ---- one frame of him ----
  function live(dt, now, cur) { const tr = trust(), f = finger(), c = center(); G.lastF = f ? now : G.lastF;
    if (F.down && F.gary) holdOff();
    if (G.act === 'path') return runPath();
    if (G.act === 'enter') { const E = G.enter; if (T < E.t && !DRAWMODE) return false; /* (her clock stopped at a gate: he comes in anyway) */ if (!E.heard) { E.heard = 1; if (Snd.a && Snd.on && !fast) try { swell(0, .5, 2400, 3400, 1.1, .03); nz(.18, .05, 'bandpass', 2600, 1.4, .02); nz(.42, .04, 'bandpass', 2900, 1.4, .016); } catch (_) {} } // scritch, scritch
      const h = homeAt(cur); if (moveTo(h, E.slow ? 32 : 52, true, dt) < 1.5 && Math.abs(angd(G.a, h.a)) < .05) { G.act = 'rest'; G.enter = null; if (E.slow) { G.blinkAt = now + .5; G.slowBl = 1; } } return true; }
    if (G.act === 'leave') { const L = G.leaveTo || (G.leaveTo = { x: -44, y: G.y + 30 }); if (moveTo(L, 90, false, dt) < 3 || G.x < -34) { G.mode = 'gone'; G.leaveTo = null; return false; } return true; } // off the side, and gone
    if (G.pin && G.pin.stay) { G.touchT = 0; moveTo(G.pin, 46, false, dt); return true; } // told to stay: he sits where he is put, and doesn't come to anyone
    // scribbled on: off behind the nearest word, back turned, and he trusts you a bit less
    for (const s of PL) if (s.page === cur && !G.seen.has(s) && (s !== PL[PL.length - 1] || (!PRESS && !DOODLE))) { G.seen.add(s); let n = 0; for (let i = 2; i < s.pts.length; i += 2) if (Math.hypot(s.pts[i] - c[0], s.pts[i + 1] - c[1]) < 22) n += Math.hypot(s.pts[i] - s.pts[i - 2], s.pts[i + 1] - s.pts[i - 1]);
      if (n > 34) { G.sulk = now + 7; G.sulkAt = hideSpot(cur, c); if (n > 90) setTrust(tr - 1); G.touchT = 0; } }
    // her pen: out of its way. he never goes to her pen
    const pen = PENXY && !(FLCUR && T > M.kend) && now > G.born + 2.5 ? PENXY : null, dp = pen ? Math.hypot(pen[0] - c[0], pen[1] - c[1]) : 1e9;
    if (dp < 42 && !G.flee) { const inM = Math.abs(G.x - LINE) < 9, dir = G.y >= pen[1] ? 1 : -1, ok = v => v > 110 && v < 744, y1 = G.y + dir * 84, y = ok(y1) ? y1 : G.y - dir * 84; // a short scurry along the line, away from it
      G.flee = inM ? { x: LINE, y, a: UP, my: 1 } : { x: clamp(G.x + (c[0] - pen[0]) / dp * 70, 30, 370), y: clamp(G.y + (c[1] - pen[1]) / dp * 70, 100, 740) }; }
    if (G.flee) { G.penAway = dp > 64 ? G.penAway + dt : 0; moveTo(G.flee, 200, false, dt); if (G.penAway > .9) { G.flee = null; G.hy = null; } else return true; } // (and then home: or the nearest clear bit of it)
    if (G.sulk > now) { moveTo(G.sulkAt, 140, false, dt); return true; }
    // your finger: he comes. how close, and how quick, is how much he trusts you
    const reach = 130 + 30 * tr; let df = 1e9; if (f) df = Math.hypot(f[0] - c[0], f[1] - c[1]);
    if (f && df < reach && now > G.freeze) { if (F.v > 420 && df < 110) { G.freeze = now + .7; G.v = 0; if (tr < 1 && G.act === 'approach') { G.x -= Math.cos(G.a) * 6; G.y -= Math.sin(G.a) * 6; } return true; } // too quick: he freezes (and, if he hardly knows you, flinches)
      if (G.act !== 'approach') { G.act = 'approach'; G.stopN = [30, 22, 14, 8][Math.min(3, tr)]; G.still = 0; }
      const nn = nose(), dn = Math.hypot(f[0] - nn[0], f[1] - nn[1]); G.still = F.v < 40 ? G.still + dt : 0;
      if (dn < G.stopN + 3 && G.still > Math.max(.5, 1.8 - .45 * tr) && G.stopN > 3) { G.stopN = Math.max(3, G.stopN - 7); G.still = 0; } // and then, if you stay still, a bit closer
      const th = Math.atan2(f[1] - c[1], f[0] - c[0]), my = Math.cos(th) >= 0 ? 1 : -1, g = { x: 0, y: 0, a: th, my }, o = toW(NOSE * G.sc, 0, g), tx = f[0] - Math.cos(th) * G.stopN - o[0], ty = f[1] - Math.sin(th) * G.stopN - o[1];
      moveTo({ x: tx, y: ty, a: th, my }, 30 + 16 * tr, tr < 3, dt); if (dn > G.stopN + 6) turnTo(th, dt, 2);
      if (dn < 9 && F.v < 60) { G.touchT += dt; if (G.touchT > .9 && !G.trusted[cur]) { G.trusted[cur] = 1; setTrust(tr + 1); FLAGS.garyMet = (+FLAGS.garyMet || 0) + 1; } } else G.touchT = 0;
      return true; }
    G.touchT = 0;
    if (G.act === 'approach' && now - G.lastF < 1.4) { G.v = lerp(G.v, 0, .2); return true; } // you've gone. he waits a moment
    const h = homeAt(cur); G.act = 'rest'; moveTo(h, 46, true, dt); return true; }
  function hideSpot(cur, c) { let best = null, bd = 240; for (const it of TL) if (it.k === 'text' && it.page === cur && T >= it.t0 + it.dur && it.s.trim().length > 2) { const w = measure(it.s, it.size), x = it.x + Math.min(w / 2, 40) - 20, y = it.y - it.size * .2, d = Math.hypot(x - c[0], y - c[1]); if (d < bd) { bd = d; best = { x, y: it.y - 2 }; } }
    return best || { x: LINE, y: slot(cur, G.y < 400 ? 600 : 214), a: UP, my: 1 }; }
  // a run along a line somebody drew (ch2). his position is the timeline's, so it keeps time with the page
  function runPath() { const R = G.path, u = clamp((T - R.t0) / R.dur, 0, 1), e = R.ease ? sm(u, 0, 1) : u, s = e * R.L; let i = 1; while (i < R.cum.length - 1 && R.cum[i] < s) i++;
    const k = (s - R.cum[i - 1]) / Math.max(1e-6, R.cum[i] - R.cum[i - 1]), P = R.P, x = lerp(P[2 * i - 2], P[2 * i], k), y = lerp(P[2 * i - 1], P[2 * i + 1], k);
    const j0 = Math.max(0, i - 3), j1 = Math.min(P.length / 2 - 1, i + 2), a = Math.atan2(P[2 * j1 + 1] - P[2 * j0 + 1], P[2 * j1] - P[2 * j0]);
    const moved = Math.hypot(x - G.x, y - G.y); G.x = x; G.y = y; if (R.sc1 != null) G.sc = lerp(R.sc0, R.sc1, e); G.a = G.a + angd(G.a, a) * .5; if (Math.abs(Math.cos(a)) > .3) G.myT = Math.sign(Math.cos(a)); G.ph += moved / (4.2 * G.sc); G.step = u < 1 ? 1 : lerp(G.step, 0, .2); G.v = moved * 60;
    if (u >= 1) { G.act = 'rest'; G.pin = { x, y, a: G.a, my: G.myT, stay: R.stay }; Object.assign(G, CALM()); } return true; }
  // the save keeps what he thinks of you at the start of each chapter (you can win him over between the chapter's start and its save)
  function savePatch() { if (SAVE.ch !== G.savedCh) { G.savedCh = SAVE.ch; if (SAVE.ch && FLAGS.garyTrust != null) { SAVE.flags.garyTrust = FLAGS.garyTrust; if (FLAGS.garyMet) SAVE.flags.garyMet = FLAGS.garyMet; writeSave(); } } }
  const visible = () => G.mode === 'live' && G.page === CURPAGE && !(G.act === 'enter' && T < G.enter.t && !DRAWMODE);
  function render(boil, now) { const id = G.idle; if (now > G.blinkAt) { G.blinkTo = now + (G.slowBl ? .42 : .13); G.slowBl = 0; G.blinkAt = now + 2.4 + Math.random() * 3.6 + (G.touchT > .3 ? -1.5 : 0); } // (a slow one, when he's meant to be seen doing it)
    const f = finger(), lk = f && G.act === 'approach' ? clamp(angd(G.a, Math.atan2(f[1] - G.y, f[0] - G.x)), -.55, .55) : Math.sin(now * .31) * Math.sin(now * .17 + 1) * .3 * id; G.look = lerp(G.look || 0, lk, 1 - Math.exp(-(G.dt || .016) * 7)); // he looks at things
    const ps = parts({ ph: G.ph, step: G.step, bl: now < G.blinkTo || (G.touchT > .5 && G.touchT < .85), tw: (Math.sin(now * 1.15) * .35 + (G.touchT > .3 ? Math.sin(now * 9) * .5 : 0)) * id, look: G.look, br: Math.sin(now * 2.1) * id });
    let tot = 0, left = 1e9; if (G.ink) { for (const e of ps) tot += e.pts ? e.pts.length : 8; left = clamp((now - G.ink.t) / G.ink.d, 0, 1) * tot; }
    ctx.save(); ctx.translate(G.x, G.y); ctx.rotate(G.a); if (G.sc !== 1) ctx.scale(G.sc, G.sc); const wk = G.sc > 1 ? Math.pow(G.sc, -.6) : 1; // (drawn bigger, not with a fatter pen)
    for (const e of ps) { const n = e.pts ? e.pts.length : 8, fr = clamp(left / n, 0, 1); left -= n; if (fr <= 0) break;
      if (e.dot) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(e.dot[0], e.dot[1], e.dot[2], 0, TAU); ctx.fill(); continue; }
      if (e.fill && fr >= 1) { ctx.fillStyle = e.fill; ctx.beginPath(); ctx.moveTo(e.pts[0], e.pts[1]); for (let i = 2; i < e.pts.length; i += 2) ctx.lineTo(e.pts[i], e.pts[i + 1]); ctx.closePath(); ctx.fill(); }
      if (wk !== 1) e.w *= wk; drawStroke(e, fr, boil); }
    ctx.restore(); if (G.ink && now - G.ink.t > G.ink.d) G.ink = null; }
  LAYERS.push((boil, Tn, nowMs, cur, turn) => { if (G.bn !== BOOTN) reset(); const now = nowMs / 1000, dt = G.dt = clamp(now - (G.wt || now), 0, .1); G.wt = now; F.v *= Math.exp(-dt * 5); savePatch();
    if (turn && !turn.snap) return; // the picture of the page that's going: he isn't on it. he's already on the next one
    if (G.mode !== 'live') return; if (G.page !== cur && G.act !== 'path') arrive(cur);
    G.my += clamp(G.myT - G.my, -dt * 9, dt * 9); G.idle = lerp(G.idle, G.v < 3 ? 1 : 0, 1 - Math.exp(-dt * 2));
    if (live(dt, now, cur) === false) return; if (G.mode === 'live' && G.page === cur) render(boil, now); });
  // ---- the script's side: all of these go on the timeline (like SAY), except the ones that just look ----
  const at = fn => CALL(() => { if (G.bn !== BOOTN) reset(); fn(); });
  const flat = P => Array.isArray(P[0]) ? [].concat(...P) : P.slice();
  return {
    // she draws him with her pen (on the margin line, at o.y: one of the slots between the holes, 406 if not given), and when the last line is down he's alive. he blinks.
    // o.x, o.a: anywhere on the page, heading a (he's pinned there till told otherwise); o.scale: his size (1 the margin's); o.stay: he sits still there; o.speed: how quick the pen is;
    // o.blink: seconds from coming alive to his first blink, a slow one you can see (else a quick one at .6 s).
    // moves the timeline on by the drawing (about 2 s). returns { t: when he comes alive, strokes }
    draw(o) { o = o || {}; const X = o.x || LINE, Y = o.y || HOME, A = o.a == null ? UP : o.a, k = o.scale || 1, c = Math.cos(A) * k, s = Math.sin(A) * k;
      const ps = parts({}).map(e => e.dot ? e : Object.assign({}, e, { fill: e.fill })), its = drawIn(ps, (x, y) => [X + x * c - y * s, Y + x * s + y * c], { speed: o.speed || 1, sc: Math.pow(k, .4) });
      W(.12); const t = TEND; its.forEach(it => { it.off = t; it.gary = 1; }); // (his own lines don't count as something written in his spot)
      at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, x: X, y: Y, a: A, my: 1, myT: 1, act: 'rest', enter: null, homeY: o.x ? G.homeY : Y, hy: o.x ? null : Y, hyPage: CURPAGE, pin: o.x ? { x: X, y: Y, a: A, my: 1, stay: !!o.stay } : null, idle: 0, blinkAt: wall() + (o.blink || .6), slowBl: o.blink ? 1 : 0, v: 0, step: 0, born: wall(), sc: k }, CALM()); });
      return { t, strokes: its }; },
    // he's in the book from now on: if he isn't on this page yet he walks in (o.now: he's just there, on his line)
    show(o) { o = o || {}; at(() => { if (G.mode === 'live' && G.page === CURPAGE) return; G.mode = 'live'; G.pin = null; Object.assign(G, CALM(), { sc: 1 });
      if (o.now) Object.assign(G, { page: CURPAGE, x: LINE, y: slot(CURPAGE, G.homeY), a: UP, my: 1, myT: 1, act: 'rest', enter: null }); else G.page = -1; }); },
    // he's gone: from now on he isn't on any page (o.walk: he walks off the side of this one first)
    gone(o) { at(() => { Object.assign(G, CALM()); if (o && o.walk && visible()) { G.act = 'leave'; G.pin = null; G.path = null; } else G.mode = 'gone'; }); },
    // where he sits from now on: a slot on the margin line (y), or anywhere on this page ({ x, y, a }: a his heading, -PI/2 is head up; my: 1 feet to his right of travel, -1 the other side; stay: he doesn't come to your finger)
    home(h) { at(() => { Object.assign(G, CALM()); if (G.act === 'path') G.act = 'rest'; if (typeof h === 'number') { G.homeY = h; G.hy = null; G.pin = null; } else G.pin = Object.assign({ a: UP, my: 1 }, h); }); },
    // he's just there, at (x, y) heading a (o.ink: he inks himself in, no hand, over about a second, with the scratch of a pen; o.stay: he stays put, and doesn't come to your finger; o.scale: his size, 1 is the margin's, about 58 long. a new page puts him back to 1)
    at(x, y, a, o) { o = o || {}; at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, x, y, a: a == null ? 0 : a, my: o.my || 1, myT: o.my || 1, act: 'rest', enter: null, pin: { x, y, a: a == null ? 0 : a, my: o.my || 1, stay: !!o.stay }, v: 0, idle: 1, blinkAt: wall() + 1, sc: o.scale || 1, path: null }, CALM());
      if (o.ink) { G.ink = { t: wall(), d: o.inkd || .9 }; if (Snd.a && !fast) swell(0, G.ink.d, 2900, 3300, .9, .05); } }); },
    // he runs along a path (points [x, y, ...] or [[x, y], ...]) from now, over dur seconds of the page's time, and stays where it ends.
    // o.ease (start and stop gently), o.stay (and then sits still there), o.wait (the timeline waits for him), o.scale (his size from now on; left out, it stays as it was); o.scaleTo: he grows or shrinks to this along the way
    path(pts, dur, o) { o = o || {}; const P = resample(flat(pts), 2), cum = [0]; for (let i = 2; i < P.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
      at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, act: 'path', enter: null, pin: null, path: { P, cum, L: cum[cum.length - 1], t0: T, dur, ease: !!o.ease, stay: !!o.stay, sc0: G.sc, sc1: o.scaleTo } }, CALM()); if (o.scale != null) G.sc = o.scale; G.path.sc0 = G.sc; G.x = P[0]; G.y = P[1]; G.a = Math.atan2(P[3] - P[1], P[2] - P[0]); });
      if (o.wait) W(dur); },
    trust(n) { at(() => setTrust(trust() + (n == null ? 1 : n))); },  // garyTrust + n, at this moment
    // looking (any time, e.g. in a PROP or CALL): where he is now, and whether you can see him
    state: () => ({ mode: G.mode, act: G.act, page: G.page, visible: visible(), x: G.x, y: G.y, a: G.a, center: center(), nose: nose(), trust: trust(), scale: G.sc }),
    near: (x, y, r) => nearMe([x, y], r || 30),
    parts };
})();
