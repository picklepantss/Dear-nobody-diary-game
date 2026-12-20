// chapter 2, sunday: the map ★ (design/game-bible.md, Part C ch2; her lines C201-C212).
// mom's question and the second lie. then the plan, and the whole town drawn stroke by stroke. you draw the route; doodle bea walks it
// a beat behind your finger. about halfway along, doodle gary is on her magnifying glass. he leaves your line and runs his own: along
// the canal, past dean's, and onto the bus. her pen chases him in one long stroke that stays on the page. then the afternoon, along your route.
// remembered: routePlaces (the places your line passed, in order), KEPT.routeStroke (your line), KEPT.garyRibbon (her chase, for ch8).
(() => {
// ---------- the town, in page units ----------
const BEA0 = [118, 336], BEAS = .32;                                  // doodle bea: her feet, at our house. her size on the map
const MAPBOX = [48, 288, 388, 748];                                   // where a route can be
const STREETS = [[50, 338, 386, 337], [50, 530, 386, 531], [153, 296, 154, 742], [268, 296, 267, 742]]; // the town goes up along the ruled lines
const CANALC = [[46, 390], [130, 387], [210, 391], [280, 388], [320, 392], [344, 410], [358, 436], [372, 462], [388, 488], [400, 500]];
const PERCH = [322, 668];                                             // the top of the bus
const DOWN = [[338, 478], [304, 490], [276, 508], [262, 538], [248, 576], [241, 610], [236, 640], [258, 661], [292, 662], [PERCH[0] - 6, PERCH[1] - 1]]; // dean's door, the street, the pond, the bus
const PLACES = [ // what your route can pass. their order is also the order the keyboard pen and the test tools draw them in
  { id: 'house', box: [52, 296, 130, 346] }, { id: 'canal', box: [50, 380, 304, 398] }, { id: 'deans', box: [282, 432, 330, 500] },
  { id: 'canal', box: [328, 392, 392, 506] }, { id: 'wing', box: [52, 488, 104, 558] }, { id: 'pond', box: [174, 576, 236, 648] }, { id: 'bus', box: [278, 660, 358, 730] }];
const VW = 58, VG = 70, LAG = 24;                                     // her walking speed after the gate, her top speed behind your finger, how far behind it she stays
const LEAP = .42, GSC = .62, TAIL = 23;                                 // and how big he is on the map; how far his tail reaches behind his feet                                                     // gary's jump off the glass, seconds
// the routes the test tools can draw (tools/play.js --route name), and the keyboard pen's (hold space at the gate)
const TRIES = {
  deans: [[118, 340], [190, 352], [262, 410], [296, 462], [300, 500], [240, 560], [196, 600]],
  nocanal: [[118, 342], [180, 350], [250, 354], [320, 356], [374, 348]],
  short: [[120, 342], [146, 352], [168, 360]],
  wing: [[118, 342], [148, 400], [120, 470], [92, 506], [150, 560], [204, 600], [230, 650]] };
const AUTO = [[118, 342], [146, 392], [124, 470], [98, 508], [150, 548], [196, 596], [168, 640], [120, 610], [100, 560]]; // hers, when you leave it: the wing place first, then the pond, and back round

// ---------- small geometry ----------
const flat = A => [].concat(...A);
function cat(pts, step) { const o = []; step = step || 3; // a catmull-rom curve through [x, y] points
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, h = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push(h(0), h(1)); } }
  return o; }
function mkPath(P) { const cum = [0]; let L = 0; for (let i = 2; i < P.length; i += 2) { L += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); cum.push(L); } return { P, cum, L }; }
function pAt(pa, d) { const P = pa.P, c = pa.cum, n = c.length; if (n < 2) return [P[0], P[1], 1, 0]; d = clamp(d, 0, pa.L); let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; }
  const t = (d - c[lo]) / Math.max(1e-6, c[hi] - c[lo]), dx = P[2 * hi] - P[2 * lo], dy = P[2 * hi + 1] - P[2 * lo + 1], l = Math.hypot(dx, dy) || 1; return [lerp(P[2 * lo], P[2 * hi], t), lerp(P[2 * lo + 1], P[2 * hi + 1], t), dx / l, dy / l]; }
function nearD(pa, x, y, d0, d1) { let b = 1e9, bd = 0; for (let i = 0; i < pa.cum.length; i++) { if (d0 != null && (pa.cum[i] < d0 || pa.cum[i] > d1)) continue; const d = Math.hypot(pa.P[2 * i] - x, pa.P[2 * i + 1] - y); if (d < b) { b = d; bd = pa.cum[i]; } } return bd; }
function offset(P, o) { const n = P.length / 2, out = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = P[2 * b] - P[2 * a], dy = P[2 * b + 1] - P[2 * a + 1], l = Math.hypot(dx, dy) || 1, k = typeof o === 'function' ? o(i, n) : o; out.push(P[2 * i] - dy / l * k, P[2 * i + 1] + dx / l * k); } return out; }
const inBox = (b, x, y, m) => (m = m || 0, x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m);
// a curve that never goes backwards, through the points given (gary's progress against the clock)
function mono(X, Y) { const n = X.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  return x => { if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; let i = 0; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1]; }; }
const CANAL = mkPath(cat(CANALC, 4));
const UD = nearD(CANAL, 362, 452);                                    // the bit of canal that runs past dean's

// ---------- doodle gary (a stand-in until src/gary.js arrives: this is the only function that draws him) ----------
// x, y: where his feet are (page units). ang: which way he's heading. o: { flip, run (how far his legs have gone), sit, blink, al, sc }
const GB = {}; let GID = 33100;
const gL = (P, w, fill) => ({ pts: resample(wob(P, .45, GID, true), 1.4), p: PENS.ink, pen: 'ink', w: w || 1, id: GID++, fill });
function garyBody() { if (GB.out) return GB;
  GB.out = gL(join(bez(-15, -2, -11, -8.5, -1, -9.5, 8, -8, 10), bez(8, -8, 12, -11.5, 20, -12, 25.5, -6.5, 8), bez(25.5, -6.5, 27.5, -4.5, 26.5, -2, 23, -1.6, 5), bez(23, -1.6, 14, -.4, 2, -.2, -15, -2, 10)), 1, PAPER);
  GB.tail = gL(join(bez(-15, -2, -24, -1, -32, -3, -35, -9, 10), bez(-35, -9, -37, -14.5, -30.5, -16, -30.5, -11.5, 6)), .95);
  GB.mouth = gL(bez(18, -3.6, 21, -3.4, 23, -3.2, 25, -3.8, 4), .7); return GB; }
function drawGary(x, y, ang, o) { const B = garyBody(), sc = o.sc || GSC, fl = o.flip || 1, bl = RM ? 0 : Math.floor(BT() * 6);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc * fl, sc); if (o.al != null) ctx.globalAlpha = o.al;
  const up = o.up || 0; if (up) { ctx.translate(-9, 1); ctx.rotate(-.3 * up); ctx.translate(9, -1); } // sitting up: chin up, front legs straight
  const leg = (sx, sy, ph, k) => { const run = o.sit ? 0 : 1, fx = sx + (o.sit ? (k ? 3 : -3) : 5.5 * Math.sin(ph)), fy = (o.sit ? 1.2 + (sx > 0 ? 6.5 * up : 0) : 3.2) - (o.sit ? 0 : 2.4 * Math.max(0, Math.cos(ph))) * run;
    drawStroke({ pts: resample(poly(sx, sy, (sx + fx) / 2 + (k ? 1.5 : -1.5), sy + 2.2, fx, fy, fx + (k ? 3 : -3), fy + .3), 1.2), p: PENS.ink, pen: 'ink', w: 1.3, id: 33190 + (k ? 1 : 0) + Math.round(sx) }, 1, bl); };
  const ph = o.run || 0; leg(-9, -2, ph + Math.PI, 0); leg(10, -1.5, ph, 1);                                   // the far legs
  drawStroke(B.tail, 1, bl); ctx.fillStyle = PAPER; ctx.beginPath(); for (let i = 0; i < B.out.pts.length; i += 2) ctx.lineTo(B.out.pts[i], B.out.pts[i + 1]); ctx.fill();
  drawStroke(Object.assign({}, B.out, { w: 1.55 }), 1, bl); drawStroke(Object.assign({}, B.tail, { w: 1.5 }), 1, bl); drawStroke(Object.assign({}, B.mouth, { w: 1.1 }), 1, bl);
  leg(-6, -2, ph, 1); leg(13, -1.5, ph + Math.PI, 0);                                                           // the near ones
  ctx.fillStyle = INK; if (o.blink) { ctx.fillRect(17.6, -7.2, 4, 1.2); } else { ctx.beginPath(); ctx.arc(19.6, -6.8, 1.45, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1; }

// ---------- what happens on the map page: filled in as it's written (C is reset whenever the chapter starts) ----------
let C = {}, L_ = {};
const WK = { path: null, d: 0, m: 0, now: 0, n: -1, flip: 1 };
function liveRoute(g) { const P = [BEA0[0], BEA0[1]]; let n = 0; if (g) for (const s of PL) if (s.gate === g && s.pts.length > 3 && inBox(MAPBOX, s.pts[0], s.pts[1])) { P.push(...s.pts); n += s.pts.length; } return { P, n }; }
// while the pen is yours: she walks your line a beat behind your finger, and only while it's moving (on the wall clock: her own clock has stopped)
function walkLive() { const now = performance.now(); if (now === WK.now) return; const dt = WK.now ? clamp((now - WK.now) / 1000, 0, .1) : 0; WK.now = now;
  const r = liveRoute(C.gate); if (r.n !== WK.n || !WK.path) { WK.n = r.n; WK.path = mkPath(r.P); }
  const go = PRESS || now - LASTUP < 300, tgt = Math.min(WK.path.L - LAG, .45 * WK.path.L); let v = 0; // (never past where gary will be)
  if (go && WK.d < tgt) { const nd = Math.min(tgt, WK.d + VG * dt); v = (nd - WK.d) / Math.max(dt, 1e-3); WK.d = nd; }
  WK.m = lerp(WK.m, v > 4 ? 1 : 0, 1 - Math.exp(-dt * 9)); }
function beaWalk(t) { if (!C.walk) { walkLive(); return { pa: WK.path, d: WK.d, m: WK.m, dd: WK.d, D: 1e6 }; }
  const w = C.walk, k = clamp((t - w.t0) / Math.max(.01, w.t1 - w.t0), 0, 1), d = lerp(w.d0, w.d1, k); return { pa: C.path, d, m: 1, dd: d - w.d0, D: Math.max(.01, w.d1 - w.d0) }; }
const LOWARM = reach(22, -124), UPARM = reach(12, -129);              // the magnifying glass held out in front of her, and up to her eye
// the glass, from her hand: a handle, and a ring. up: held up to her eye
function glassAt(h, flip, up) { const a = up ? -.5 : .55, ux = Math.cos(a) * flip, uy = Math.sin(a); return { h, e: [h[0] + ux * 6.5, h[1] + uy * 6.5], c: [h[0] + ux * 13, h[1] + uy * 13], r: 6.4 }; }
function drawGlass(G) { const bl = RM ? 0 : Math.floor(BT() * 6);
  drawStroke({ pts: resample(line(G.h[0], G.h[1], G.e[0], G.e[1]), 1.2), p: PENS.ink, pen: 'ink', w: 1.15, id: 33301 }, 1, bl);
  drawStroke({ pts: resample(arc(G.c[0], G.c[1], G.r, G.r, -60, 300, 16), 1.2), p: PENS.ink, pen: 'ink', w: .85, id: 33302 }, 1, bl);
  ctx.globalAlpha = .55; drawStroke({ pts: resample(arc(G.c[0], G.c[1], G.r * .55, G.r * .55, 200, 250, 4), 1), p: PENS.fine, pen: 'fine', w: .6, id: 33303 }, 1, bl); ctx.globalAlpha = 1; } // a glint
const handPage = () => RIGP.hand && CURA ? [CURA.x + RIGP.hand[0] * CURA.s, CURA.y + RIGP.hand[1] * CURA.s] : null;

// where gary is at time t (null: not there)
function garyAt(t) { if (!C.tApp || t < C.tApp) return null;
  if (t < C.tLeap) { const k = clamp((t - C.tApp) / .25, 0, 1); return { x: C.gl.c[0], y: C.gl.c[1] - C.gl.r + .6, ang: 0, flip: C.flip, al: k, sit: 1, blink: blinks(t * 1.3 + .4), glass: 1 }; }
  if (t < C.rib.t0) { const k = clamp((t - C.tLeap) / LEAP, 0, 1), a = [C.gl.c[0], C.gl.c[1] - C.gl.r], b = pAt(C.tr, 0); // the jump
    const fl = b[0] < a[0] ? -1 : 1; return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) - 26 * Math.sin(k * Math.PI), ang: heading(b[0] - a[0], b[1] - a[1]) * .5 + (k - .5) * .7 * fl, flip: fl, al: 1, run: k * 3 }; }
  const u = clamp((t - C.rib.t0) / C.rib.dur, 0, 1), s = gS(u);
  if (s >= C.tr.L - .5) { const w = t - (C.rib.t0 + C.uSit * C.rib.dur); return { x: PERCH[0], y: PERCH[1], ang: 0, flip: w > .35 ? -1 : 1, sit: 1, up: sm(w, .5, .8), sc: GSC * 1.12, blink: blinks(t + .9), al: 1 }; } // on the bus. after a moment he turns round
  const p = pAt(C.tr, s), q = pAt(C.tr, s + 6), dx = q[0] - p[0], dy = q[1] - p[1], fl = dx < 0 ? -1 : 1;
  let hop = 0; for (const h of C.hops) { const k = (u - h) / .035; if (k > -1 && k < 1) hop = Math.max(hop, 7 * Math.cos(k * Math.PI / 2)); } // the nib nearly has him: he jumps
  return { x: p[0], y: p[1] - hop, ang: heading(dx, dy), flip: fl, al: 1, run: s / 4.2, s }; }
const gS = u => { const g = C.gs, f = clamp(u, 0, 1) * (g.length - 1), i = Math.min(g.length - 2, Math.floor(f)); return lerp(g[i], g[i + 1], f - i); };
// the angle to draw him at, heading along (dx, dy): he's drawn facing right, and mirrored (not upside down) to go left
const heading = (dx, dy) => dx < 0 ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx);

// gary's way off the map: from where he leaves your line, onto the canal (wherever it's nearest, but always a good run along it), along it to dean's,
// past dean's door, down past the pond, and up onto the bus
function makeTrail(B) { let uJ = nearD(CANAL, B[0], B[1]); if (Math.abs(uJ - UD) < 110) uJ = UD - 150; uJ = clamp(uJ, 12, CANAL.L - 12);
  const J = pAt(CANAL, uJ), dx = J[0] - B[0], dy = J[1] - B[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, land = [B[0] + ux * Math.min(22, l * .4), B[1] + uy * Math.min(22, l * .4)];
  const pts = [land]; if (l > 70) pts.push([(land[0] + J[0]) / 2 - uy * 16, (land[1] + J[1]) / 2 + ux * 16]);
  const st = uD => uD > uJ ? 20 : -20; for (let u = uJ + st(UD) * .6; st(UD) > 0 ? u < UD : u > UD; u += st(UD)) { const p = pAt(CANAL, u); pts.push([p[0] + p[3] * 2.5, p[1] - p[2] * 2.5]); } // right along the top of the water
  pts.push(...DOWN, PERCH); return mkPath(cat(pts, 2.5)); }
// her pen after him: the same way, starting a little behind where he landed, wider on the bends, and stopping just short of the bus
function makeRibbon(tr) { const r = rng(808), ph = [r() * 6, r() * 6], s0 = pAt(tr, 0), bx = s0[0] - s0[2] * 16, by = s0[1] - s0[3] * 16, out = [bx, by];
  for (let d = 2; d < tr.L - 24; d += 2.4) { const p = pAt(tr, d), q = pAt(tr, d + 10), turn = Math.abs(p[2] * q[3] - p[3] * q[2]), o = 6.5 * Math.sin(d * .019 + ph[0]) + 2.2 * Math.sin(d * .07 + ph[1]) + 5 * turn * Math.sign(p[2] * q[3] - p[3] * q[2]);
    out.push(p[0] - p[3] * o, p[1] + p[2] * o); }
  return out; }

// the chapter's props on the map page: the route in her pencil, the canal that wobbles, labels knocked crooked, the glass, gary
const ROUTEPEN = PENS.route = { col: '#786a59', w: 1.45, al: 1, jit: .7, speed: 300, hz: 1500, vol: .5 }; // her pencil, for planning
function mapUnder(T) { if (C.gate) for (const s of PL) if (s.gate === C.gate && !s.c2) { s.c2 = 1; s.p = ROUTEPEN; } // the pen is yours, but what you plan a route with is her pencil
  const G = garyAt(T); if (C.canal && C.rib) for (const it of C.canal) { if (!it.base) it.base = it.pts.slice(); // the blue wobbles where he runs
    const on = G && !G.sit && T < C.rib.t0 + C.rib.dur; if (!on) { if (it.wob) { it.pts = it.base.slice(); it.wob = 0; } continue; } it.wob = 1; const P = it.base, Q = P.slice();
    for (let i = 2; i < P.length - 2; i += 2) { const d = Math.hypot(P[i] - G.x, P[i + 1] - G.y); if (d > 60) continue; const a = 2.6 * Math.exp(-d * d / 700) * Math.sin(i * .3 - T * 22), dx = P[i + 2] - P[i - 2], dy = P[i + 3] - P[i - 1], l = Math.hypot(dx, dy) || 1; Q[i] -= dy / l * a; Q[i + 1] += dx / l * a; }
    it.pts = Q; }
  for (const k of C.knocks || []) { const it = k.it, w = T - k.t; if (k.x0 == null) { k.x0 = it.x; k.y0 = it.y; k.a0 = it.tilt || 0; } // knocked crooked, and it stays that way
    if (w <= 0) { it.x = k.x0; it.y = k.y0; it.tilt = k.a0; continue; } const e = 1 - Math.exp(-w * 9) * Math.cos(w * 26); it.tilt = k.a0 + k.a * e; it.x = k.x0 + k.dx * e; it.y = k.y0 + k.dy * e; } }
function mapOver(T) { const h = handPage(); if (h && T >= C.glassOff) { const up = C.tUp && T > C.tUp ? sm(T, C.tUp, C.tUp + .35) * (1 - sm(T, C.tLeap + .6, C.tLeap + 1.2)) : 0; drawGlass(glassAt(h, WK.flip, up > .5)); }
  const G = garyAt(T); if (G) drawGary(G.x, G.y, G.ang, G); }

// how she acts on the map: walks the route, holds the glass, sees him, watches him go
function mapAct(q, t) { const b = beaWalk(t), p = pAt(b.pa, b.d), a = pAt(b.pa, b.d - 9), c = pAt(b.pa, b.d + 9), A = DRAWN[PAGES_MAP].A;
  if (Math.abs(c[0] - a[0]) > 5 && b.m > .3) WK.flip = c[0] > a[0] ? 1 : -1;
  q.x = (p[0] - A.x) / A.s; q.y = (p[1] - A.y) / A.s; q.flip = WK.flip; q.armR = LOWARM; q.look = [.7, .45];
  if (b.d > 0 || b.m > .01) { stride(q, b.dd / A.s, b.D / A.s, { S: 40, lift: 9, arms: 0 }); if (b.m < 1) { q.fL = q.fL.map(v => v * b.m); q.fR = q.fR.map(v => v * b.m); }
    const mv = b.m * (b.dd > 0 && b.dd < b.D ? 1 : 0); q.armL = [-.14 - .35 * mv * Math.sin(b.dd / A.s / 40 * Math.PI), -.1]; }
  if (C.tUp && t > C.tUp) { const k = sm(t, C.tUp, C.tUp + .35); q.armR = lerpA(LOWARM, UPARM, k); q.look = [1, -.1]; q.head = -.04 * k; }
  if (C.tApp && t > C.tApp + .25) { q.lean = -.07; q.look = [.9, -.45]; q.mouth = t < C.tLeap ? 3 : 0; q.head = -.1; }                 // there's something on it
  const G = garyAt(t); if (G && t > C.tLeap) { const hx = p[0], hy = p[1] - 150 * A.s; q.look = [clamp((G.x - hx) / 30 * q.flip, -1, 1), clamp((G.y - hy) / 30, -1, 1)]; q.lean = -.03; q.head = clamp((G.y - hy) / 400, -.1, .12); q.armR = lerpA(UPARM, LOWARM, sm(t, C.tLeap + .6, C.tLeap + 1.2)); } }
let PAGES_MAP = -1;

// the chapter's music: the score's 'map' section where it runs (the sound owner's), and until that exists, the nearest thing there is
const MAPMUS = () => (SEC.map ? 'map' : 'walk');

// ---------- the chapter ----------
CHAPTER('ch2', { title: 'sunday', days: 7, build() {
  C = {}; Object.assign(WK, { path: null, d: 0, m: 0, now: 0, n: -1, flip: 1 }); window.CH2 = C;

  // ---- 8am. the second lie ----
  W(.3); WRITE("8am. mom's home from nights.", 60, 114, 26); W(.7);
  WRITE('mom: is the lizard still alive?', 62, 178, 24); W(.25);
  SAY('c201', ['me: very.'], 62, 210, 24); W(.5); TALLY(); W(1.9);
  TURN();

  // ---- the plan ----
  W(.4); MUSIC('plan'); WRITE('SUNDAY. PLAN.', 60, 114, 32); W(.5);
  WRITE('1. think like a lizard', 64, 150, 24); W(.6);
  const two = WRITE('2. eat a cricket', 64, 182, 24); W(.7); { const x0 = two.x + measure('2. ', 24) - 2, x1 = two.x + measure('2. eat a cricket', 24) + 3; S('ink', poly(x0, 176, x1, 173), pg({ speed: 1.6, gap: .2, wob: .6 })); } W(.6);
  WRITE('3. draw the whole town and look at it', 64, 214, 24); WRITE('until something happens.', 88, 246, 24); W(.3);
  SPEAK('c202'); W(.6);

  // ---- the town goes up ----
  const st = (P, o) => S('fine', P, pg(Object.assign({ speed: 2.2, gap: .12, wob: .9 }, o)));
  for (const [x0, y0, x1, y1] of STREETS) st(line(x0, y0, x1, y1)); W(.3);
  const house = (x, y) => { S('ink', poly(x - 3, y - 19, x + 17, y - 32, x + 37, y - 19), pg({ speed: 1.5, gap: .2, wob: .7 })); S('ink', poly(x + 1, y - 21, x + 1, y, x + 33, y, x + 33, y - 21), pg({ speed: 1.5, gap: .05, wob: .7 })); S('fine', poly(x + 13, y, x + 13, y - 10, x + 21, y - 10, x + 21, y), pg({ speed: 1.2, gap: .05, wob: .3 })); };
  const label = (s, x, y, o) => WRITE(s, x, y, (o && o.size) || 16, Object.assign({ cps: 17 }, o));
  const L = L_ = {};
  house(56, 334); L.house = label('OUR HOUSE', 52, 357); W(.3);
  MUSIC(null); // she holds this one in: the music steps out
  const banks = [-5.5, 5.5].map(o => offset(CANAL.P, o)); C.canal = banks.map((P, i) => S('blue', P, pg({ speed: 1.25, gap: i ? .1 : .3, wob: .9 }))); W(.2);
  L.canal = label('CANAL (NO)', 56, 423, { col: BLUE }); SPEAK('c203'); W(.5);
  house(290, 470); L.deans = label("DEAN'S (NO NO NO)", 270, 494, { cps: 14, size: 15 }); W(.2); SPEAK('c204'); W(.8); SPEAK('c205'); W(.7);
  house(58, 526); L.wing = label('THE WING PLACE', 50, 552); W(.3);
  for (const [x, y, rx, ry, a] of [[198, 598, 13, 8, -100], [222, 589, 11, 7, 160], [214, 614, 12, 7, 20]]) S('ink', arc(x, y, rx, ry, a, a + 350, 16), pg({ speed: 1.2, gap: .08, wob: .6 }));
  L.pond = label('THE POND', 184, 645); W(.3);
  { S('ink', rr(286, 668, 68, 30, 6), pg({ speed: 1.4, gap: .15, wob: .6 })); for (const x of [293, 309, 325]) S('fine', rr(x, 673, 12, 9, 2), pg({ speed: 1.6, gap: .04, wob: .3 }));
    S('fine', line(342, 673, 342, 697), pg({ speed: 1.4, gap: .04, wob: .2 })); for (const x of [301, 339]) { const w = S('ink', arc(x, 698, 5, 5, -90, 270, 14), pg({ speed: 1.3, gap: .05, wob: .25 })); w.under = w.pts; } }
  L.bus = label('BUS STATION', 284, 726); W(.3);
  { const cx = 374 - measure(cornerText(7), 17) - 17, cy = 761; S('ink', arc(cx, cy, 9, 9, -90, 275, 18), pg({ speed: 1.2, gap: .2, wob: .4 })); S('fine', poly(cx, cy - 6.5, cx, cy, cx + .4, cy + 6), pg({ speed: .8, gap: .05, wob: .1, clean: true })); } // the clock goes in the corner: 6:00
  W(.6);

  // ---- doodle bea, at our house, with a magnifying glass ----
  const q0 = { armR: LOWARM, look: [.7, .45] }, dw = DRAW_BEA(BEA0[0], BEA0[1], BEAS, q0, { sp: 4.6, gp: .22, wob: 1 }); PAGES_MAP = PAGE;
  for (const it of TL) if (it.page === PAGE && it.rig != null) it.w *= 1.85; // a small drawing in the same pen: the line stays the pen's width
  { const R = rig(Object.assign(base(0), q0)), h = [BEA0[0] + R.hand[0] * BEAS, BEA0[1] + R.hand[1] * BEAS], G = glassAt(h, 1, false);
    const gl = [S('ink', line(G.h[0], G.h[1], G.e[0], G.e[1]), pg({ speed: .8, gap: .2, wob: .2, w: .5 })), S('ink', arc(G.c[0], G.c[1], G.r, G.r, -60, 300, 16), pg({ speed: .9, gap: .05, wob: .2, w: .37 }))];
    W(.1); C.glassOff = TEND; gl.forEach(it => { it.off = TEND; }); }
  PROP((boil, T) => mapUnder(T)); PROP((boil, T) => mapOver(T), { z: 'over' });
  ACT(mapAct);
  W(.5);

  // ---- [GATE: route] ----
  const g = GATE({ id: 'route', kind: 'route', targets: [{ id: 'start', box: [100, 268, 140, 342] }, { id: 'map', box: MAPBOX }], places: PLACES, penAt: [200, 470],
    aside: '(where first.)', aside2: '(anywhere.)', asideAt: [168, 276], arrow: false, save: 'routeStroke', music: null, settle: 1.3,
    auto(g, res) { SPEAK('c211'); W(.3); const P = cat(AUTO, 3); S('route', P, pg({ speed: .8, gap: .3, wob: 2.2 })); // fine. wing place first.
      res.hits = ['map']; res.target = 'map'; res.places = ['house', 'wing', 'pond']; res.path = [P.map(v => Math.round(v))]; res.auto = P; },
    react: { timeout: () => {}, _: res => { if (res.strays && ONCE('worse')) SPEAK('c212'); } },
    then: res => afterRoute(res) });
  C.gate = g; g.tries = TRIES; g.kp = { S: [resample(cat(TRIES.wing, 3), 2.4)], s: 0, i: 0 }; // the keyboard pen's route (hold space): the wing place, the pond
} });

// ---------- after the route ----------
function afterRoute(res) { const A = DRAWN[PAGES_MAP].A, tOpen = T;
  SET('routePlaces', res.places.filter(p => p !== 'house'));
  // the way she walks: the line she was already walking (or hers, if she drew it)
  const auto = !!res.auto, path = auto ? mkPath([BEA0[0], BEA0[1], ...res.auto]) : mkPath(liveRoute(C.gate).P), d0 = auto ? 0 : Math.min(WK.d, path.L);
  C.path = path; const dG = path.L < 12 ? path.L : clamp(Math.max(.45 * path.L, d0 + 10), 0, path.L), tw = auto ? TEND + .2 : tOpen + .5;
  C.walk = { t0: tw, t1: tw + Math.max(.01, dG - d0) / VW, d0, d1: dG }; W(Math.max(0, C.walk.t1 + .3 - TEND));
  // where she stops, and where her glass will be when she holds it up
  const B = pAt(path, dG), a = pAt(path, dG - 9), c = pAt(path, dG + 9), flip = Math.abs(c[0] - a[0]) > 5 ? (c[0] > a[0] ? 1 : -1) : (path.L > 12 ? WK.flip : 1); C.flip = flip;
  { const q = Object.assign(base(0), { x: (B[0] - A.x) / A.s, y: (B[1] - A.y) / A.s, flip, armR: UPARM }), R = rig(q); C.gl = glassAt([A.x + R.hand[0] * A.s, A.y + R.hand[1] * A.s], flip, true); }
  C.tr = makeTrail([C.gl.c[0], B[1] - 8]);
  NOSKIP(() => {
    C.tUp = TEND; W(.9);                                                         // she holds it up to look
    C.tApp = TEND; W(.9);                                                        // ...and he's on it
    SPEAK('c206'); W(.5);                                                        // ...i didn't draw that.
    C.tLeap = TEND; MUSIC(MAPMUS());                                             // he goes. so does the music
    const rib = S('ink', makeRibbon(C.tr), pg({ gap: LEAP / .8, speed: 1, wob: 1.5, w: 1.3, min: 4.6 })); C.rib = rib;
    { const want = clamp(C.tr.L / 155, 4.8, 6.4); rib.dur = want; TEND = rib.t0 + rib.dur; } // one long stroke, as fast as she can
    { const n = rib.pts.length / 2, pw = []; for (let i = 0; i < n; i++) { const a = 2 * Math.max(0, i - 3), b = 2 * Math.min(n - 1, i + 3), m = 2 * i, x1 = rib.pts[m] - rib.pts[a], y1 = rib.pts[m + 1] - rib.pts[a + 1], x2 = rib.pts[b] - rib.pts[m], y2 = rib.pts[b + 1] - rib.pts[m + 1], tn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); pw.push(.72 + 1.1 * Math.min(1, tn * 1.6) + .12 * Math.sin(i * .11)); } rib.pw = pw; } // she bears down on the turns
    // gary against her pen: a head start, a near miss at the canal's bend, away, a nearer one past dean's, and a dash for the bus
    C.G = mono([0, .1, .25, .37, .45, .53, .6, .68, .76, .82, .9], [.035, .11, .24, .33, .40, .56, .70, .79, .93, 1, 1]); C.hops = [.45, .68];
    { const N = 200, gs = []; let mx = 0, prev = 0; for (let i = 0; i <= N; i++) { const u = i / N, np = strokePoint(rib, ease(u)), nd = nearD(C.tr, np[0], np[1], prev - 15, prev + 90); prev = nd; mx = Math.max(mx, C.G(u) * C.tr.L, Math.min(C.tr.L, nd + TAIL + 4)); gs.push(mx); } C.gs = gs; C.uSit = gs.findIndex(v => v >= C.tr.L - .5) / N; } // never closer than his tail
    // what gets knocked crooked: whatever label he (or the nib) goes right through
    C.knocks = []; for (const k in L_) { const it = L_[k], w = measure(it.s, it.size), bx = [it.x - 2, it.y - it.size * .75, it.x + w + 2, it.y + it.size * .25];
      for (let u = 0; u <= 1; u += .004) { const gp = pAt(C.tr, gS(u)), np = strokePoint(rib, ease(u)), hitG = inBox(bx, gp[0], gp[1], 5), hitN = inBox(bx, np[0], np[1], 1);
        if (hitG || hitN) { const p0 = hitG ? pAt(C.tr, Math.max(0, gS(u) - 6)) : strokePoint(rib, ease(Math.max(0, u - .01))), p1 = hitG ? gp : np, dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
          C.knocks.push({ it, t: rib.t0 + u * rib.dur, a: (hash(it.seed * 7) < .5 ? -1 : 1) * (.09 + .05 * hash(it.seed)), dx: (p1[0] - p0[0]) / dl * 3, dy: 1 + (p1[1] - p0[1]) / dl * 2 }); break; } } }
    W(.05);
  });
  MUSIC('cut');                                                                  // he's sitting there. a hand on the strings
  KEPT.garyRibbon = [C.rib.pts.filter((v, i) => (i >> 1) % 2 === 0 || i >= C.rib.pts.length - 2).map(v => Math.round(v))];
  W(1.7); SPEAK('c207'); W(1.3);                                                 // ...he's on the bus.
  SPEAK('c208'); W(1.1);                                                         // the drawing is on the bus.
  SPEAK('c209'); W(.8);                                                          // this means nothing. i drew a bus.
  WRITE('(bus station — check?)', 172, 743, 15); W(2.6);
  TURN();

  // ---- afternoon, the real search: a list along your route ----
  W(.4); WRITE('afternoon. the real search.', 60, 114, 26); W(.6);
  let y = 162; const item = (s, o) => { const ls = wrapText(s, 22, 290); ls.forEach((ln, i) => WRITE(ln, i ? 86 : 70, y + i * 30, 22, Object.assign({ cps: 19 }, o))); y += 30 * ls.length + 6; W(.55); };
  const seen = []; for (const p of FLAG('routePlaces', [])) if (!seen.includes(p)) seen.push(p);
  let any = false;
  for (const p of seen) {
    if (p === 'wing') { item("wing place (the guy said he's seen a lot of things in that fryer. not a lizard.)"); any = true; }
    if (p === 'pond') { item('pond.'); any = true; }
    if (p === 'deans') { const it = WRITE("dean's", 70, y, 22); W(.4); S('ink', poly(66, y - 7, 70 + measure("dean's", 22) + 5, y - 9), pg({ speed: 1.4, gap: .1, wob: .5 })); W(.5); SPEAK('c210'); y += 36; W(.6); any = true; } // i said NO NO NO.
  }
  if (!any) item('the way you drew it. nothing.');
  item('bus station (why).'); W(1.2);
  WRITE('8pm.', 60, Math.max(y + 34, 434), 24); W(.5); WRITE("maybe maine doesn't have phones.", 62, Math.max(y + 66, 466), 24); W(2.4);
  END_CHAPTER({ wait: 1.6 });
}
})();
