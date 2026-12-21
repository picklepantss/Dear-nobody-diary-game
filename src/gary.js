// ---------- doodle gary: the lizard she drew in her margin ----------
// he isn't on one page, he lives in the book. on every new page he walks in from the binding and sits on the red margin line, head up,
// and blinks. he comes to your finger (slowly and warily at first, closer as he trusts you), never to her pen (he gets out of its way),
// and when the real one goes, so does he: the margin is just empty. docs/ENGINE.md ("Doodle Gary") has the API: everything is LIZARD.* (GARY is the engine's: the lizard on the cover label at the end).
// he is drawn every frame by a LAYERS hook (under her strokes and her writing), on whatever page is open, on the wall clock, so he is
// alive at a gate while her clock is stopped. scripted things (where he runs, when he's gone) are on the timeline, like everything else.
// export: LIZARD   (the build gives every module and chapter its own scope: this is the one name the chapters get from here)
const LIZARD = (() => {
  const LINE = 47, SLOTS = [214, 310, 406, 502, 598, 694], UP = -Math.PI / 2, HOME = 406, CAP = 6, MS = 1.4; // MS: his size in the margin (a proper lizard, not a squiggle)
  const G = { bn: -1 };
  const wall = () => performance.now() / 1000;
  function reset() { Object.assign(G, { bn: BOOTN, sc: MS, leaveTo: null, mode: 'off', page: -1, x: LINE, y: HOME, a: UP, my: 1, myT: 1, v: 0, ph: 0, step: 0, homeY: HOME, pin: null, enter: null,
    act: 'rest', go: true, gt: 0, blinkAt: 0, blinkTo: 0, look: 0, touchT: 0, trusted: {}, stopN: 30, still: 0, flee: null, penAway: 0, sulk: 0, sulkAt: null, path: null,
    ink: null, seen: new WeakSet(), freeze: 0, idle: 0, lastF: 0, savedCh: SAVE.ch, born: 0, walks: 0, slowBl: 0, coming: false, fs: 0, noticed: 0, byAt: null, peek: 0, curl: 0, fid: null, habitAt: 0, visit: null, shy: false, gait: 0 }); }
  // ---- his shape: the one design (the rulebook's model sheet). from above, the way a kid draws one: eyes that stick out of his head, an open body
  // shaded in pencil (he's brown), four bent legs with three toes, and a tail that curls. facing +x. in the margin (scale MS) he's about 95 long (68 at scale 1) and 38 across the feet ----
  const K = .8, NOSE = 31 * K;
  const TOP = [31, 0, 29, -3.6, 24, -6.2, 18, -6.6, 13, -5.2, 9, -6.8, 2, -8.8, -6, -8.6, -13, -6.4, -19, -4, -27, -2.6], BOT = [-27, 2.6, -19, 4, -13, 6.4, -6, 8.6, 2, 8.8, 9, 6.8, 13, 5.2, 18, 6.6, 24, 6.2, 29, 3.6, 31, 0];
  const TAILA = [-27, -2.6, -35, -1.6, -42, -2.4, -48, -6, -50, -12, -46, -17, -40, -17, -37, -13, -39, -9.5, -42, -10.5], TAILB = [-27, 2.6, -36, 3, -45, 1.4, -52, -4, -54.5, -12, -51, -19, -44, -22, -37, -20, -33.5, -14.5, -35.5, -8.5, -40, -6.5, -42, -10.5];
  const LEGS = [[8, 11, 14, 17, 17.5, 1, 0], [-11, -15.5, 14.5, -10.5, 19.5, 1, 1]]; // [x at the body, knee x, y, foot x, y, toes forward, pair] (two diagonal pairs: front left with back right)
  const BROWN = hatch([13, -5, 9, -6.4, 2, -8.2, -6, -8, -13, -6, -19, -3.6, -19, 3.6, -13, 6, -6, 8, 2, 8.2, 9, 6.4, 13, 5], 2.6, 1.05, 5, 1.2); // his pencil shading, worked out once
  const mk = (id, P, pen, w, e) => Object.assign({ id: 33000 + id, pts: resample(wob(P, .3, 33000 + id * 13, true), 1.4), p: PENS[pen], pen, w, solid: 1 }, e);
  // o: ph (where his legs are in a step), step (0 standing .. 1 walking), bl (eyes shut), tw (tail swing), look (head turned, radians), br (breath)
  function parts(o) { o = o || {}; const st = o.step || 0, ph = o.ph || 0, look = o.look || 0, br = 1 + (o.br || 0) * .05, tw = o.tw || 0;
    const spine = x => x > 10 ? 0 : Math.sin(x * .13 - ph) * 1.6 * st; // the s-bend of a lizard walking
    const head = (x, y) => { if (x <= 10) return [x, y]; const c = Math.cos(look), s = Math.sin(look), dx = x - 10; return [10 + dx * c - y * s, dx * s + y * c]; };
    const at = (x, y) => { const b = x < 10 && x > -22 ? br : 1, [X, Y] = head(x, y * b); return [X * K, (Y + spine(x)) * K]; };
    const tb = spine(-27), tail = (x, y) => { const d = Math.hypot(x + 27, y), r = tw * .42 * Math.pow(Math.min(1, d / 28), 1.4), c = Math.cos(r), s = Math.sin(r), dx = x + 27; return [(-27 + dx * c - y * s) * K, (dx * s + y * c + tb) * K]; };
    const map = (P, f) => { const q = []; for (let i = 0; i < P.length; i += 2) q.push(...f(P[i], P[i + 1])); return q; };
    const ps = [mk(1, smooth(map(TOP.concat(BOT.slice(2, -2)), at), true), 'ink', 1, { fill: PAPER })];
    ps.push(mk(9, map(BROWN, at), 'pencil', 1.5, { clean: 1 }));
    ps.push(mk(10, smooth(map(TAILA, tail)), 'ink', .9), mk(11, smooth(map(TAILB, tail)), 'ink', .9));
    for (const sd of [1, -1]) {
      LEGS.forEach(([bx, kx, ky, fx, fy, d, pair], j) => { const p0 = ph + ((pair + (sd > 0 ? 0 : 1)) % 2 ? Math.PI : 0), sw = Math.sin(p0) * 3.2 * st, lift = Math.max(0, Math.cos(p0)) * st, i = (sd > 0 ? 0 : 2) + j;
        const b = at(bx, sd * 7.2), k = at(kx + sw * .5, sd * (ky - lift * 1.2)), f = at(fx + sw, sd * (fy - lift * 1.5));
        ps.push(mk(2 + i, smooth([...b, ...k, ...f]), 'ink', .9)); [[4.5, -1.2], [4.2, 2], [1.6, 4.2]].forEach(([tx, ty], n) => ps.push(mk(40 + i * 3 + n, [...f, f[0] + tx * d * K, f[1] + sd * ty * K], 'fine', 1))); });
      const e0 = sd > 0 ? -30 : 30, e1 = sd > 0 ? 210 : -210; ps.push(mk(sd > 0 ? 7 : 8, map(arc(20.5, sd * 6.6, 3.1, 3.1, e0, e1, 10), at), 'ink', .85)); // the eye, sticking out
      const pu = at(21, sd * 7); ps.push(o.bl ? mk(sd > 0 ? 12 : 13, [pu[0] - 1.7, pu[1] + sd * .3, pu[0] + 1.7, pu[1] + sd * .3], 'fine', .8, { clean: 1 }) : { dot: [pu[0], pu[1], .95], id: sd > 0 ? 33014 : 33015 }); }
    for (const sd of [1, -1]) { const n = at(28.2, sd * 1.4); ps.push({ dot: [n[0], n[1], .42], id: sd > 0 ? 33016 : 33017 }); } // nostrils
    return ps; }
  // a point of his (his own space) on the page
  const toW = (lx, ly, g) => { g = g || G; const c = Math.cos(g.a), s = Math.sin(g.a); return [g.x + lx * c - ly * s, g.y + lx * s + ly * c]; };
  const center = () => toW(0, 0), nose = () => toW(NOSE * G.sc, 0);
  const CALM = () => ({ flee: null, penAway: 0, sulk: 0, sulkAt: null, touchT: 0, leaveTo: null, coming: false, visit: null, peek: 0 }); // nothing left over from before: no flight from a pen that's gone, no sulk
  // ---- where he sits: on the margin line, head up, between two holes; never where something's written ----
  function busy(cur, y) { for (const it of TL) { if (it.page !== cur) continue; let b = null;
      if (it.k === 'text') b = [it.x - 4, it.y - it.size * .8, it.x + measure(it.s, it.size) + 4, it.y + it.size * .3];
      else if (it.k === 'stroke' && it.layer === 'page' && it.pts && !it.gary && it.p.al > 0) { b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < it.pts.length; i += 2) { b[0] = Math.min(b[0], it.pts[i]); b[1] = Math.min(b[1], it.pts[i + 1]); b[2] = Math.max(b[2], it.pts[i]); b[3] = Math.max(b[3], it.pts[i + 1]); } }
      if (b && b[0] < LINE + 16 && b[2] > LINE - 26 && b[1] < y + 64 && b[3] > y - 40) return true; } return false; } // (writing that starts at the margin, beside him, counts)
  const slot = (cur, want) => [...SLOTS].sort((a, b) => Math.abs(a - want) - Math.abs(b - want)).find(y => !busy(cur, y)) || want;
  function homeAt(cur) { if (G.pin) return G.pin; return { x: LINE, y: G.hy != null && G.hyPage === cur ? G.hy : (G.hyPage = cur, G.hy = slot(cur, G.homeY)), a: UP, my: 1 }; }
  // a new page: he isn't on it until it's there. then he comes in from the binding, the way he went out of the last one
  function arrive(cur) { let te = T; for (const it of TL) if (it.k === 'turn' && it.page === cur - 1) te = it.t0 + it.dur;
    const h = (G.pin = null, homeAt(cur)), slow = G.walks++ < 4; Object.assign(G, { page: cur, enter: { t: Math.max(te, T) + (slow ? 1.1 : .6), slow, heard: !slow }, x: -36, y: h.y + 44, a: -.55, my: 1, myT: 1, v: 0, act: 'enter', path: null, stopN: 30, sc: MS }, CALM()); }
  // (the first few pages he comes in slowly, with a little scratch of feet on paper, and when he's on his line he blinks: so you see him. after that he just comes)
  // ---- your finger (or a mouse over the page) ----
  const F = { down: false, hover: false, p: null, mt: 0, v: 0, gary: false, d0: null, moved: 0 };
  const nearMe = (p, r) => { if (!p || !visible()) return false; const c = center(); return Math.hypot(p[0] - c[0], p[1] - c[1]) < r; };
  cvs.addEventListener('pointerdown', e => { if (!e.isPrimary || !started) return; F.down = true; F.p = pagePt(e); if (!DRAWMODE && G.mode === 'live' && nearMe(F.p, 38)) G.tap = performance.now() / 1000; F.d0 = F.p; F.moved = 0; F.mt = performance.now(); F.v = 0; F.hover = e.pointerType === 'mouse';
    F.gary = !DRAWMODE && nearMe(F.p, 80); if (F.gary) setTimeout(holdOff, 0); }); // a finger held out to him isn't asking to skip, and isn't drawing
  addEventListener('pointermove', e => { if (!e.isPrimary || !started) return; const p = pagePt(e), t = performance.now(); if (F.p) F.v = F.v * .5 + Math.hypot(p[0] - F.p[0], p[1] - F.p[1]) / Math.max(4, t - F.mt) * 1000 * .5; F.p = p; if (F.down && F.d0) F.moved = Math.max(F.moved, Math.hypot(p[0] - F.d0[0], p[1] - F.d0[1])); F.mt = t; F.hover = e.pointerType === 'mouse'; });
  const lift = e => { if (e && e.isPrimary === false) return; F.down = false; F.gary = false; }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  cvs.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') F.hover = false; });
  function holdOff() { if (F.gary && F.down && HOLDAT && !DRAWMODE) { HOLDAT = 0; HOLDPT = HOLD0 = HOLDC = null; } }
  const finger = () => { if (!F.p) return null; if (DRAWMODE && PRESS) return F.down && F.moved < 6 ? F.p : null; /* drawing: only a pen tip held still calls him */ return F.down || (F.hover && performance.now() - F.mt < 6000) ? F.p : null; }; // (a mouse parked for 6 s is nobody's)
  // ---- moving: a lizard goes in little bursts, stops, looks, goes again ----
  const angd = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  const turnTo = (want, dt, rate) => { const d = angd(G.a, want); G.a += clamp(d, -rate * dt, rate * dt); return Math.abs(d); };
  function moveTo(t, sp, wary, dt) { const dx = t.x - G.x, dy = t.y - G.y, d = Math.hypot(dx, dy); let moved = 0;
    if (d > 1.2) { const want = Math.atan2(dy, dx), off = turnTo(want, dt, d < 8 ? 4 : 9);
      if (wary) { G.gt -= dt; if (G.gt <= 0) { G.go = !G.go; G.gt = G.gait ? (G.go ? .35 + Math.random() * .15 : .2) : G.go ? .28 + Math.random() * .3 : .2 + Math.random() * (d < 50 ? .9 : .5); } } else G.go = true; // (coming to you: bursts of .35-.5 s, stops of .2)
      G.v = lerp(G.v, G.go && off < 1.1 ? Math.min(sp, d * 5 + 10) : 0, 1 - Math.exp(-dt * 16)); moved = Math.min(d, G.v * dt);
      if (d < 7) { G.x += dx / d * moved; G.y += dy / d * moved; } else { G.x += Math.cos(G.a) * moved; G.y += Math.sin(G.a) * moved; }
      if (Math.abs(Math.cos(G.a)) > .3) G.myT = Math.sign(Math.cos(G.a)); }
    else { G.v = lerp(G.v, 0, 1 - Math.exp(-dt * 14)); if (t.a != null) { turnTo(t.a, dt, 3.2); if (t.my) G.myT = t.my; } }
    G.ph += moved / (4.2 * G.sc); G.step = lerp(G.step, clamp(G.v / 22, 0, 1), 1 - Math.exp(-dt * 12)); return d; }
  // ---- trust ----
  const trust = () => clamp(+FLAG('garyTrust') || 0, 0, CAP);
  const setTrust = n => { FLAGS.garyTrust = clamp(n, 0, CAP); };
  // ---- one frame of him (the companion rules: the play spec, section 4; docs/ENGINE.md, "Doodle Gary") ----
  // a finger (or a pen tip at a gate) still for .35 s: he looks up at it and blinks. still for .8 s: he comes, from anywhere on the page, in little bursts, and
  // lies along the nearest word to it (or stops with his nose 24 from it). it moves: he stops and watches; still again .4 s: he carries on. he gets there:
  // that's him reaching you (trust + 1, once a page; the first time in the game, a slow blink, his tail curls, and her pencil says so).
  // her pen near him: he runs under the nearest "gary" she's written, tail out, and peeks out when it's gone. in the pauses he does small things.
  const STILL = 40, NOTICE = .35, SETOFF = .8, RESUME = .4, AFTER = 2.5, NOTE_TXT = '(he likes you. rude.)', HINT_TXT = '(he comes if you hold still.)';
  // the one hint, in her pencil like a gate's aside: once in the game, and never once he has reached you. not in the prologue (he can't reach you there)
  // where her pencil note goes: near him, on clear paper, and not on him either
  function noteSpot(text, size, p) { const w = measure(text, size), cur = CURPAGE, boxes = inkBoxes(cur), c = center(), R = 46 * G.sc; boxes.push([c[0] - R, c[1] - R, c[0] + R, c[1] + R]);
    for (const [dx, dy] of [[-w / 2, -40], [-w / 2, 52], [30, -44], [30, 58], [-w - 30, -44], [-w - 30, 58], [-w / 2, -72], [-w / 2, 84], [40, 0], [-w - 40, 0]]) { const x = p[0] + dx, y = p[1] + dy;
      if (x > 54 && x + w < PW - 8 && y - size > 86 && y < PH - 34 && !boxes.some(b => b[0] < x + w && b[2] > x && b[1] < y + 4 && b[3] > y - size)) return [x, y]; }
    return null; }
  function noteBy(text, p, o) { const at = noteSpot(text, o.size, p); if (at) noteAt(text, at[0], at[1], o); else noteAt(text, 0, 0, Object.assign({ near: p }, o)); }
  function hintNow(delay) { if (G.shy || (G.pin && G.pin.stay) || +FLAGS.garyMet || FLAGS.garyHint || !visible()) return false; FLAGS.garyHint = 1; noteBy(HINT_TXT, center(), { delay: delay || 0, size: 22 }); return true; }
  function wordsOn(cur) { const out = []; for (const it of TL) if (it.k === 'text' && it.page === cur && T >= it.t0 + it.dur && it.s.trim()) { ctx.font = it.size + 'px ' + FONT; let x = it.x; for (const w of it.s.split(/(\s+)/)) { const ww = ctx.measureText(w).width; if (w.trim()) out.push({ w: w.replace(/[^a-z']/gi, '').toLowerCase(), x0: x, x1: x + ww, y: it.y - it.size * .32, size: it.size }); x += ww; } } return out; }
  // her writing on this page (words, marker lines, pencil notes), as boxes: he never settles on any of it (the playtest: he sat on "i said ok." and hid it)
  function inkBoxes(cur) { const out = []; for (const it of TL) { if (it.page !== cur || T < it.t0) continue;
      if (it.k === 'text' && it.s.trim()) out.push([it.x - 3, it.y - it.size * .8, it.x + measure(it.s, it.size) + 3, it.y + it.size * .3]);
      else if (it.k === 'stroke' && (it.pen === 'marker' || it.pen === 'mk2') && it.pts) { const b = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < it.pts.length; k += 2) { b[0] = Math.min(b[0], it.pts[k]); b[1] = Math.min(b[1], it.pts[k + 1]); b[2] = Math.max(b[2], it.pts[k]); b[3] = Math.max(b[3], it.pts[k + 1]); } out.push([b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3]); } }
    for (const n of NOTES) if (n.page === cur) out.push([n.x - 2, n.y - n.size, n.x + measure(n.text, n.size) + 2, n.y + 4]); return out; }
  function clearAt(x, y, a, boxes) { const c = Math.cos(a), s = Math.sin(a), L = G.sc, P = [[NOSE * L, 0], [-44 * K / .8 * L, 0], [0, 9 * L], [0, -9 * L], [NOSE * L * .5, 7 * L], [-20 * L, 6 * L], [NOSE * L * .5, -7 * L], [-20 * L, -6 * L], [12 * L, 13 * L], [12 * L, -13 * L], [-9 * L, 14 * L], [-9 * L, -14 * L], [-28 * L, 0], [-35 * L, -15 * L], [-43 * L, -10 * L]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
    for (const [px, py] of P) { if (px < 16 || px > PW - 8 || py < 92 || py > PH - 40) return false; for (const b of boxes) if (px > b[0] && px < b[2] && py > b[1] && py < b[3]) return false; } return true; }
  // a clear place for him near point p, facing q (his nose 20 to 110 from q, the nearest first): on blank paper, never on a word
  function clearNear(p, q, cur) { const boxes = inkBoxes(cur), L = NOSE * G.sc;
    for (const r of [0, 18, 30, 44, 60, 78, 98, 120]) for (let k = 0; k < (r ? 16 : 1); k++) { const t = k / 16 * TAU + (p[0] < G.x ? Math.PI : 0), nx = p[0] + Math.cos(t) * r, ny = p[1] + Math.sin(t) * r;
      const a = q ? Math.atan2(q[1] - ny, q[0] - nx) : 0, cx = nx - Math.cos(a) * L, cy = ny - Math.sin(a) * L; if (q && Math.hypot(q[0] - nx, q[1] - ny) < 18) continue; if (clearAt(cx, cy, a, boxes)) return { x: cx, y: cy, a, my: Math.cos(a) >= 0 ? 1 : -1 }; }
    return null; }
  function spotFor(f, cur) { // where he settles for a finger at f: on clear paper beside it, his nose about 24 from it, looking at you (never under your fingertip, never on her writing)
    const th = Math.atan2(f[1] - G.y, f[0] - G.x), L = NOSE * G.sc, near = [f[0] - Math.cos(th) * 24, f[1] - Math.sin(th) * 24];
    return clearNear(near, f, cur) || { x: f[0] - Math.cos(th) * (24 + L), y: f[1] - Math.sin(th) * (24 + L), a: th, my: Math.cos(th) >= 0 ? 1 : -1 }; }
  function garyWord(cur, pen) { let best = null, bd = 1e9; for (const w of wordsOn(cur)) if (w.w === 'gary' && Math.hypot((w.x0 + w.x1) / 2 - pen[0], w.y - pen[1]) >= 80) { const d = Math.hypot((w.x0 + w.x1) / 2 - G.x, w.y - G.y); if (d < bd) { bd = d; best = w; } } // (his tail sticks out from under it)
    return best ? { x: best.x1 - NOSE * G.sc + 2, y: best.y + 1, a: 0, my: 1 } : null; }
  function reached(now, cur, at) { G.coming = false; G.act = 'by'; G.slowBl = 1; G.blinkAt = now; G.curl = now; if (Snd.a && Snd.on && !fast) try { nz(.05, .02, 'bandpass', 2400, 1.4, .012); nz(.2, .02, 'bandpass', 2500, 1.4, .01); } catch (_) {} // two tiny pats
    if (G.shy) return; const tr = trust(); if (!G.trusted[cur]) { G.trusted[cur] = 1; setTrust(tr + 1); }
    if (!(+FLAGS.garyMet)) { FLAGS.garyMet = 1; let wait = .6; for (const it of TL) if (it.vo && VO[it.vo] && T >= it.t0 && T < it.t0 + VO[it.vo].d) wait = Math.max(wait, Math.min(4, it.t0 + VO[it.vo].d - T)); // (not over her voice)
      noteBy(NOTE_TXT, at || nose(), { delay: wait, size: 22 }); } else FLAGS.garyMet = +FLAGS.garyMet + 0; }
  function live(dt, now, cur) { const tr = trust(), f = finger(), c = center(); G.lastF = f ? now : G.lastF; G.fs = f && F.v < STILL ? (G.fs || 0) + dt : 0;
    if (F.down && F.gary) holdOff();
    if (G.tap) { const t = G.tap; G.tap = 0; if (now - t < .5 && F.p && !G.coming && G.act !== 'path' && !(G.pin && G.pin.stay) && G.act !== 'enter') { // a tap on him: a flinch, a little skitter away, and he looks at you
        const c0 = center(), d = Math.max(1, Math.hypot(c0[0] - F.p[0], c0[1] - F.p[1])); G.x += (c0[0] - F.p[0]) / d * 7; G.y += (c0[1] - F.p[1]) / d * 7; G.freeze = now + .45; G.blinkAt = now + .15; G.v = 0;
        if (Snd.a && Snd.on && !fast) try { nz(0, .04, 'bandpass', 2700, 1.4, .014); nz(.07, .03, 'bandpass', 3000, 1.4, .011); } catch (_) {}
        setTimeout(() => { if (!F.down && !G.coming) hintNow(); }, 1300); } }
    if (G.act === 'path') return runPath();
    if (G.act === 'enter') { const E = G.enter; if (T < E.t && !DRAWMODE) return false; /* (her clock stopped at a gate: he comes in anyway) */ if (!E.heard) { E.heard = 1; if (Snd.a && Snd.on && !fast) try { swell(0, .5, 2400, 3400, 1.1, .03); nz(.18, .05, 'bandpass', 2600, 1.4, .02); nz(.42, .04, 'bandpass', 2900, 1.4, .016); } catch (_) {} } // scritch, scritch
      const h = homeAt(cur); if (moveTo(h, E.slow ? 32 : 52, true, dt) < 1.5 && Math.abs(angd(G.a, h.a)) < .05) { G.act = 'rest'; G.enter = null; if (E.slow) { G.blinkAt = now + .5; G.slowBl = 1; } } return true; }
    if (G.act === 'leave') { const L = G.leaveTo || (G.leaveTo = { x: -44, y: G.y + 30 }); if (moveTo(L, 90, false, dt) < 3 || G.x < -34) { G.mode = 'gone'; G.leaveTo = null; return false; } return true; } // off the side, and gone
    if (G.pin && G.pin.stay) { G.coming = false; moveTo(G.pin, 46, false, dt); return true; } // told to stay: he sits where he is put, and doesn't come to anyone
    // scribbled on: off behind the nearest word, back turned, and he trusts you a bit less
    for (const s of PL) if (s.page === cur && !G.seen.has(s) && (s !== PL[PL.length - 1] || (!PRESS && !DOODLE))) { G.seen.add(s); let n = 0; for (let i = 2; i < s.pts.length; i += 2) if (Math.hypot(s.pts[i] - c[0], s.pts[i + 1] - c[1]) < 22) n += Math.hypot(s.pts[i] - s.pts[i - 2], s.pts[i + 1] - s.pts[i - 1]);
      if (n > 34) { G.sulk = now + 7; G.sulkAt = hideSpot(cur, c); if (n > 90) setTrust(tr - 1); G.coming = false; } }
    // her pen: under the nearest "gary" (or along the margin), and out again when it's been gone a while. he never goes to her pen
    const pen = PENXY && !(FLCUR && T > M.kend) && now > G.born + 2.5 ? PENXY : null, dp = pen ? Math.hypot(pen[0] - c[0], pen[1] - c[1]) : 1e9;
    if (dp < 60 && !G.flee) { G.coming = false; const gw = garyWord(cur, pen); if (gw) G.flee = Object.assign(gw, { tuck: 1 }); else { const inM = Math.abs(G.x - LINE) < 9, dir = G.y >= pen[1] ? 1 : -1, ok = v => v > 110 && v < 744, y1 = G.y + dir * 84, y = ok(y1) ? y1 : G.y - dir * 84;
      G.flee = inM ? { x: LINE, y, a: UP, my: 1 } : { x: clamp(G.x + (c[0] - pen[0]) / dp * 70, 30, 370), y: clamp(G.y + (c[1] - pen[1]) / dp * 70, 100, 740) }; } G.peek = 0; }
    if (G.flee) { G.penAway = dp > 90 ? G.penAway + dt : 0; moveTo(G.flee, 200, false, dt);
      if (G.penAway > .9 && G.flee.tuck && !G.peek) { G.peek = now; G.flee = Object.assign({}, G.flee, { x: G.flee.x + 6 }); } // he peeks
      if (G.penAway > (G.flee.tuck ? 2.1 : .9)) { G.flee = null; G.hy = null; G.peek = 0; } else return true; }
    if (G.sulk > now) { moveTo(G.sulkAt, 140, false, dt); return true; }
    // your finger (or a pen tip held still at a gate)
    if (f && now > G.freeze && F.v > 420 && Math.hypot(f[0] - c[0], f[1] - c[1]) < 110) { G.freeze = now + .7; G.v = 0; if (tr < 1 && G.coming) { G.x -= Math.cos(G.a) * 6; G.y -= Math.sin(G.a) * 6; } return true; } // too quick: he freezes (and, if he hardly knows you, flinches)
    if (now < G.freeze) return true;
    if (f && G.fs >= NOTICE && !G.noticed) { G.noticed = 1; G.blinkAt = now; } if (!f || G.fs < NOTICE) G.noticed = 0;
    if (f && G.fs >= SETOFF && !G.coming && (G.act !== 'by' || Math.hypot(f[0] - (G.byAt || f)[0], f[1] - (G.byAt || f)[1]) > 30)) { G.coming = true; G.act = 'come'; G.spot = null; G.gt = 0; G.go = true; G.comeD = Math.hypot(f[0] - c[0], f[1] - c[1]);
      if (DRAWMODE && PRESS) { const s = PL[PL.length - 1]; if (s && s.gate) s.garyCall = 1; } } // (the dot your pen left calling him isn't a mark)
    if (G.coming && f) { if (!G.spot || G.spot.page !== cur || Math.hypot(f[0] - G.spot.f[0], f[1] - G.spot.f[1]) > 20) G.spot = { f: f.slice(), page: cur, t: spotFor(f, cur) }; let t = G.spot.t; /* (worked out once for where your finger is: not chased frame to frame) */ if (G.shy) { const h = homeAt(cur), d = Math.hypot(t.x - h.x, t.y - h.y), fd = Math.hypot(f[0] - h.x, f[1] - h.y), m = Math.min(60, Math.max(0, fd - 30 - NOSE)); t = d > m ? { x: h.x + (t.x - h.x) / d * m, y: h.y + (t.y - h.y) / d * m, a: Math.atan2(f[1] - h.y, f[0] - h.x), my: 1 } : t; } // the prologue: he only edges toward you
      const d = Math.hypot(t.x - G.x, t.y - G.y); if (G.fs < RESUME && F.v >= STILL) { G.v = lerp(G.v, 0, 1 - Math.exp(-dt * 14)); turnTo(Math.atan2(f[1] - c[1], f[0] - c[0]), dt, 3); return true; } // you moved: he stops and watches
      G.gait = 1; const left = moveTo(t, Math.max(110, (G.comeD || d) / 3.4) / .68, true, dt); G.gait = 0; // 110 a second on the move (faster for a long way: never over 4.5 s), stops included
      if (left < 2 && Math.abs(angd(G.a, t.a)) < .1) { G.byAt = f.slice(); reached(now, cur, nose()); } return true; }
    if (G.coming && !f) { G.coming = false; G.act = 'by'; }
    if (G.act === 'by') { if (f) G.lastF = now; if (now - G.lastF < AFTER) { G.v = lerp(G.v, 0, .2); return true; } G.act = 'rest'; } // you've gone: he stays a moment, looking about
    if (G.act === 'visit') { const V = G.visit; if (V.i < V.via.length) { const p = V.via[V.i]; if (moveTo(p, V.speed, true, dt) < 2) { if (!V.held) V.held = now; if (now - V.held >= (p.hold || 0)) { V.i++; V.held = 0; } } return true; }
      if (moveTo(V.to, V.speed, true, dt) >= 2) return true; if (!V.at) { V.at = now; if (V.cricket) { G.curl = now; G.blinkAt = now; } if (V.reach) { reached(now, cur, nose()); G.act = 'visit'; G.lastF = now; } } if (V.dur != null && now - V.at > V.dur) { G.act = 'rest'; G.visit = null; } return true; }
    const h = homeAt(cur); G.act = 'rest'; moveTo(h, 46, true, dt); habit(now, cur); return true; }
  // in the pauses (nothing being written for a second, and not the first second of a voiced line), every 4-7 s: one small thing
  function habit(now, cur) { const busyPen = TL.some(it => it.page === cur && (it.k === 'text' || it.k === 'stroke') && T >= it.t0 - .2 && T < it.t0 + it.dur + 1), voiceStart = TL.some(it => it.vo && T >= it.t0 && T < it.t0 + 1);
    if (busyPen || voiceStart || G.v > 3) { G.habitAt = Math.max(G.habitAt || 0, now + 1); return; } if (!G.habitAt) G.habitAt = now + 4 + Math.random() * 3; if (now < G.habitAt) return;
    G.habitAt = now + 4 + Math.random() * 3; const k = ['look', 'tail', 'steps', 'throat'][Math.random() * 4 | 0]; G.fid = { k, t: now };
    if (k === 'look') { const ws = wordsOn(cur); const w = ws[ws.length - 1]; G.fid.to = w ? Math.atan2(w.y - G.y, (w.x0 + w.x1) / 2 - G.x) : null; }
    if (k === 'steps' && !G.pin) { G.hy = clamp(G.y + (Math.random() < .5 ? -1 : 1) * 10, 120, 740); G.hyPage = cur; } }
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
    const f = finger(), fresh = f && now - F.mt / 1000 < 1.5, pen = PENXY && Math.hypot(PENXY[0] - G.x, PENXY[1] - G.y) < 260 ? PENXY : null, fi = G.fid && now - G.fid.t < 1.4 ? G.fid : null; // he looks at your touch (any, anywhere), else her nib, else about
    const lk = f && (fresh || G.coming || G.act === 'by') ? clamp(angd(G.a, Math.atan2(f[1] - G.y, f[0] - G.x)), -.55, .55) : pen ? clamp(angd(G.a, Math.atan2(pen[1] - G.y, pen[0] - G.x)), -.45, .45) : fi && fi.k === 'look' && fi.to != null ? clamp(angd(G.a, fi.to), -.5, .5) : Math.sin(now * .31) * Math.sin(now * .17 + 1) * .3 * id; G.look = lerp(G.look || 0, lk, 1 - Math.exp(-(G.dt || .016) * 7)); // he looks at things
    const ps = parts({ ph: G.ph, step: G.step, bl: now < G.blinkTo, tw: (Math.sin(now * 1.15) * .35 + (fi && fi.k === 'tail' ? Math.sin((now - fi.t) * 9) * .9 * (1 - (now - fi.t) / 1.4) : 0)) * id + (now - G.curl < .9 ? Math.sin((now - G.curl) / .9 * Math.PI) * 1.4 : 0), look: G.look, br: Math.sin(now * 2.1) * id + (fi && fi.k === 'throat' && now - fi.t < .5 ? Math.sin((now - fi.t) * 38) * 1.2 : 0) });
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
  SKIPBLOCK.push(() => visible()); // on a first read, a resting finger with him on the page is calling him, not skipping
  // what you draw near him outside a gate (FREEMARK): a small closed blob is a cricket (he goes straight to it, and his tail flicks); a scribble near him
  // is somewhere to hide (he goes and sits under it a while). (a scribble on him is the sulk, above.)
  FREEMARK(m => { if (G.mode !== 'live' || !visible() || m.page !== CURPAGE || G.shy) return; const c = center(), d = Math.hypot(m.c[0] - c[0], m.c[1] - c[1]); if (d < 28) return;
    const go = (to, o) => { G.pin = null; G.coming = false; G.visit = Object.assign({ to: Object.assign({ a: 0, my: 1 }, to), via: [], i: 0, at: 0, held: 0 }, o); G.act = 'visit'; G.blinkAt = wall(); };
    if (m.blob && d < 220) { const a = Math.atan2(m.c[1] - c[1], m.c[0] - c[0]); go({ x: m.c[0] - Math.cos(a) * (NOSE + 6) * G.sc, y: m.c[1] - Math.sin(a) * (NOSE + 6) * G.sc, a }, { speed: 170, dur: 3.5, cricket: 1 }); }
    else if (m.kind === 'scribble' && m.size >= 30 && d < 170) go({ x: m.c[0], y: m.c[1], a: G.a }, { speed: 150, dur: 5, hide: 1 }); }, { always: true });
  // ---- the script's side: all of these go on the timeline (like SAY), except the ones that just look ----
  const at = fn => CALL(() => { if (G.bn !== BOOTN) reset(); fn(); });
  const flat = P => Array.isArray(P[0]) ? [].concat(...P) : P.slice();
  return {
    // she draws him with her pen (on the margin line, at o.y: one of the slots between the holes, 406 if not given), and when the last line is down he's alive. he blinks.
    // o.x, o.a: anywhere on the page, heading a (he's pinned there till told otherwise); o.scale: his size (1 the margin's); o.stay: he sits still there; o.speed: how quick the pen is;
    // o.blink: seconds from coming alive to his first blink, a slow one you can see (else a quick one at .6 s).
    // moves the timeline on by the drawing (about 2 s). returns { t: when he comes alive, strokes }
    draw(o) { o = o || {}; const X = o.x || LINE, Y = o.y || HOME, A = o.a == null ? UP : o.a, k = o.scale || MS, c = Math.cos(A) * k, s = Math.sin(A) * k;
      const ps = parts({}).map(e => e.dot ? e : Object.assign({}, e, { fill: e.fill })), its = drawIn(ps, (x, y) => [X + x * c - y * s, Y + x * s + y * c], { speed: o.speed || 1, sc: Math.pow(k, .4) });
      W(.12); const t = TEND; its.forEach(it => { it.off = t; it.gary = 1; }); // (his own lines don't count as something written in his spot)
      at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, x: X, y: Y, a: A, my: 1, myT: 1, act: 'rest', enter: null, homeY: o.x ? G.homeY : Y, hy: o.x ? null : Y, hyPage: CURPAGE, pin: o.x ? { x: X, y: Y, a: A, my: 1, stay: !!o.stay } : null, idle: 0, blinkAt: wall() + (o.blink || .6), slowBl: o.blink ? 1 : 0, v: 0, step: 0, born: wall(), sc: k }, CALM()); });
      return { t, strokes: its }; },
    // he's in the book from now on: if he isn't on this page yet he walks in (o.now: he's just there, on his line)
    show(o) { o = o || {}; at(() => { if (G.mode === 'live' && G.page === CURPAGE) return; G.mode = 'live'; G.pin = null; Object.assign(G, CALM(), { sc: MS });
      if (o.now) Object.assign(G, { page: CURPAGE, x: LINE, y: slot(CURPAGE, G.homeY), a: UP, my: 1, myT: 1, act: 'rest', enter: null }); else G.page = -1; }); },
    // he's gone: from now on he isn't on any page (o.walk: he walks off the side of this one first)
    gone(o) { at(() => { Object.assign(G, CALM()); if (o && o.walk && visible()) { G.act = 'leave'; G.pin = null; G.path = null; } else G.mode = 'gone'; }); },
    // where he sits from now on: a slot on the margin line (y), or anywhere on this page ({ x, y, a }: a his heading, -PI/2 is head up; my: 1 feet to his right of travel, -1 the other side; stay: he doesn't come to your finger)
    home(h) { at(() => { Object.assign(G, CALM()); if (G.act === 'path') G.act = 'rest'; if (typeof h === 'number') { G.homeY = h; G.hy = null; G.pin = null; } else G.pin = Object.assign({ a: UP, my: 1 }, h); }); },
    // he's just there, at (x, y) heading a (o.ink: he inks himself in, no hand, over about a second, with the scratch of a pen; o.stay: he stays put, and doesn't come to your finger; o.scale: his size, MS (1.4) is the margin's. a new page puts him back to MS)
    at(x, y, a, o) { o = o || {}; at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, x, y, a: a == null ? 0 : a, my: o.my || 1, myT: o.my || 1, act: 'rest', enter: null, pin: { x, y, a: a == null ? 0 : a, my: o.my || 1, stay: !!o.stay }, v: 0, idle: 1, blinkAt: wall() + 1, sc: o.scale || MS, path: null }, CALM());
      if (o.ink) { G.ink = { t: wall(), d: o.inkd || .9 }; if (Snd.a && !fast) swell(0, G.ink.d, 2900, 3300, .9, .05); } }); },
    // he runs along a path (points [x, y, ...] or [[x, y], ...]) from now, over dur seconds of the page's time, and stays where it ends.
    // o.ease (start and stop gently), o.stay (and then sits still there), o.wait (the timeline waits for him), o.scale (his size from now on; left out, it stays as it was); o.scaleTo: he grows or shrinks to this along the way
    path(pts, dur, o) { o = o || {}; const P = resample(flat(pts), 2), cum = [0]; for (let i = 2; i < P.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]));
      at(() => { Object.assign(G, { mode: 'live', page: CURPAGE, act: 'path', enter: null, pin: null, path: { P, cum, L: cum[cum.length - 1], t0: T, dur, ease: !!o.ease, stay: !!o.stay, sc0: G.sc, sc1: o.scaleTo } }, CALM()); if (o.scale != null) G.sc = o.scale; G.path.sc0 = G.sc; G.x = P[0]; G.y = P[1]; G.a = Math.atan2(P[3] - P[1], P[2] - P[0]); });
      if (o.wait) W(dur); },
    trust(n) { at(() => setTrust(trust() + (n == null ? 1 : n))); },  // garyTrust + n, at this moment
    // shy(on): he only edges toward a finger (60 at most, stopping 30 short) and can't reach you (the prologue). shy(false): the full rules
    shy(on) { at(() => { G.shy = on !== false; }); },
    // hint(): if you haven't coaxed him yet (and haven't had the hint), her pencil says how, once: (he comes if you hold still.)
    hint() { at(() => hintNow()); },
    // visit(to, o): on his own, he leaves the margin for a word or a place and sits there (to: a TXT/SAY item and o.word, or { x, y, a }). o.via: [{ x, y, hold }] stops on the way;
    // o.unmet: only if he has never reached you (the care sheet walk). o.on: he may sit on the writing (else beside it, on clear paper). o.speed (70); o.dur: then home (left out: he stays till your finger, her pen or a new page moves him). your finger and her pen still come first
    visit(to, o) { o = o || {}; at(() => { if (G.mode !== 'live' || (o.unmet && +FLAGS.garyMet)) return; let p = to; if (to && to.k === 'text') { ctx.font = to.size + 'px ' + FONT; const i = o.word ? to.s.toLowerCase().indexOf(o.word.toLowerCase()) : 0, x0 = to.x + ctx.measureText(to.s.slice(0, Math.max(0, i))).width, w = ctx.measureText(o.word || to.s).width; p = { x: x0 + w / 2 - NOSE * G.sc * .4, y: to.y - to.size * .32, a: 0, my: 1 }; } if (!o.on && p && p.x != null) { const cur = CURPAGE, nz0 = [p.x + Math.cos(p.a || 0) * NOSE * G.sc, p.y + Math.sin(p.a || 0) * NOSE * G.sc], b = inkBoxes(cur); if (!clearAt(p.x, p.y, p.a || 0, b)) { const q = clearNear(nz0, nz0, cur); if (q) p = q; } } // (he sits beside the word, looking at it)
      G.pin = null; G.visit = { to: Object.assign({ a: 0, my: 1 }, p), via: (o.via || []).map(v => Object.assign({}, v)), i: 0, speed: o.speed || 70, dur: o.dur, at: 0, held: 0 }; G.act = 'visit'; }); },
    // reach(x, y): he steps over to (x, y), puts his nose on it and looks up at you: that counts as reaching you (the care sheet's tick)
    reach(x, y) { at(() => { if (G.mode !== 'live') return; G.visit = { to: { x: x - NOSE * G.sc, y, a: 0, my: 1 }, via: [], i: 0, speed: 70, at: 0, held: 0, reach: 1 }; G.act = 'visit'; }); },
    // looking (any time, e.g. in a PROP or CALL): where he is now, and whether you can see him
    state: () => ({ mode: G.mode, act: G.act, page: G.page, visible: visible(), x: G.x, y: G.y, a: G.a, center: center(), nose: nose(), trust: trust(), scale: G.sc }),
    near: (x, y, r) => nearMe([x, y], r || 30),
    parts };
})();
