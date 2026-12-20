// chapter 2, sunday: the map ★ (design/game-bible.md, Part C ch2; her lines C201-C212).
// mom's question and the second lie. then the plan, and the whole town drawn stroke by stroke. you draw the route; doodle bea walks it
// a beat behind your finger. about halfway along, doodle gary is on her magnifying glass. he leaves your line and runs his own: along
// the canal, past dean's, and onto the bus. her pen chases him in one long stroke that stays on the page. then the afternoon, along your route.
// remembered: routePlaces (the places your line passed, in order), KEPT.routeStroke (your line), KEPT.garyRibbon (her chase, for ch8).
(() => {
// ---------- the town, in page units ----------
const BEA0 = [134, 342], BEAS = .32;                                  // doodle bea: her feet, by our house (under the street, clear of the writing). her size on the map
const MAPBOX = [48, 256, 388, 716];                                   // where a route can be
const STREETS = [[50, 306, 386, 305], [50, 498, 386, 499], [153, 306, 154, 600], [268, 306, 267, 600]]; // the town goes up along the ruled lines
const CANALC = [[46, 358], [130, 355], [210, 359], [280, 356], [320, 360], [344, 378], [358, 404], [372, 430], [388, 456], [400, 468]];
const BUS = [276, 606, 88, 34], PERCH = [320, 597];                  // the bus (x, y, w, h), and where gary sits on its roof
const STOP = [266, 530];                                              // where he stops, and looks back at her pen
const PLACES = [ // what your route can pass. their order is also the order the keyboard pen and the test tools draw them in
  { id: 'house', box: [52, 264, 130, 314] }, { id: 'canal', box: [50, 357, 304, 358] }, { id: 'deans', box: [282, 400, 330, 468] },
  { id: 'wing', box: [52, 456, 104, 526] }, { id: 'pond', box: [174, 544, 236, 616] }, { id: 'bus', box: [272, 598, 368, 664] }];
const VW = 40, VG = 70, LAG = 24;                                     // her walking speed after the gate, her top speed behind your finger, how far behind it she stays
const GSC = 1.1, TAIL = 40;                                           // gary's size on the map (1 is the margin's); how far his tail reaches behind his middle there
// the routes the test tools can draw (tools/play.js --route name), and the keyboard pen's (hold space at the gate)
const TRIES = {
  deans: [[134, 344], [190, 320], [262, 378], [296, 430], [300, 468], [240, 528], [196, 568]],
  nocanal: [[134, 344], [180, 330], [250, 324], [320, 324], [374, 316]],
  short: [[136, 344], [156, 336], [176, 330]],
  wing: [[134, 344], [150, 376], [120, 438], [92, 474], [150, 528], [204, 568], [230, 618]] };
const AUTO = [[134, 344], [146, 374], [124, 438], [98, 476], [150, 516], [196, 564], [168, 608], [120, 578], [100, 528]]; // hers, when you leave it: the wing place first, then the pond, and back round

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
// round the bend the water is on a slant, so it's a chain of small boxes along it (a route has to come within a few px of the banks to count)
for (let u = nearD(CANAL, 312, 359), k = 3; u < CANAL.L; u += 12) { const q = pAt(CANAL, u); PLACES.splice(k++, 0, { id: 'canal', box: [q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2] }); }
// her feet never on a building: on a roof or inside one, she's put beside it, or in front of it on the street
const BUILDINGS = [[53, 270, 93, 302], [287, 406, 327, 438], [55, 462, 95, 494], [276, 606, 364, 646]];
const offRoof = p => { for (const [x0, y0, x1, y1] of BUILDINGS) if (p[0] > x0 - 9 && p[0] < x1 + 9 && p[1] > y0 - 6 && p[1] < y1 + 6) {
    const o = [[x0 - 9, p[1], p[0] - x0 + 9], [x1 + 9, p[1], x1 + 9 - p[0]], [p[0], y1 + 6, y1 + 6 - p[1]]].sort((a, b) => a[2] - b[2])[0]; return [o[0], o[1], p[2], p[3]]; }
  return p; };
const UD = nearD(CANAL, 362, 420);                                    // the bit of canal that runs past dean's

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
  const w = C.walk, sg = w.segs.find(g => t < g.t1) || w.segs[w.segs.length - 1], k = clamp((t - sg.t0) / Math.max(.01, sg.t1 - sg.t0), 0, 1), d = lerp(sg.d0, sg.d1, k);
  const m = sg.look ? Math.max(1 - sm(t, sg.t0, sg.t0 + .25), sm(t, sg.t1 - .25, sg.t1)) : 1; return { pa: C.path, d, m, dd: d - w.d0, D: Math.max(.01, w.d1 - w.d0), look: sg.look }; }
const LOWARM = reach(22, -124), UPARM = reach(12, -129);              // the magnifying glass held out in front of her, and up to her eye
// the glass, from her hand: a handle, and a ring. up: held up to her eye
function glassAt(h, flip, up) { const a = up ? -.5 : .55, ux = Math.cos(a) * flip, uy = Math.sin(a); return { h, e: [h[0] + ux * 6.5, h[1] + uy * 6.5], c: [h[0] + ux * 13, h[1] + uy * 13], r: 6.4 }; }
function drawGlass(G) { const bl = RM ? 0 : Math.floor(BT() * 6);
  drawStroke({ pts: resample(line(G.h[0], G.h[1], G.e[0], G.e[1]), 1.2), p: PENS.ink, pen: 'ink', w: 1.15, id: 33301 }, 1, bl);
  drawStroke({ pts: resample(arc(G.c[0], G.c[1], G.r, G.r, -60, 300, 16), 1.2), p: PENS.ink, pen: 'ink', w: .85, id: 33302 }, 1, bl);
  ctx.globalAlpha = .55; drawStroke({ pts: resample(arc(G.c[0], G.c[1], G.r * .55, G.r * .55, 200, 250, 4), 1), p: PENS.fine, pen: 'fine', w: .6, id: 33303 }, 1, bl); ctx.globalAlpha = 1; } // a glint
const handPage = () => RIGP.hand && CURA ? [CURA.x + RIGP.hand[0] * CURA.s, CURA.y + RIGP.hand[1] * CURA.s] : null;

// ---------- the chase ----------
// gary's way off the map: from where he leaves your line onto the canal, and along the top of the water with a long start on her (she's
// slow to believe it); round the bend and back along under dean's house, where her nib nearly has him; down the street to where her hand
// stops, and so does he (and looks back at it, and she jabs at him, and he doesn't move); then he's off, down the street and up onto the bus,
// long before her. her hand is to the right of her nib, so the close calls are where he's left of it or below it, where you can see him.
const top = u => { const p = pAt(CANAL, u); return [p[0] + p[3] * 2.5, p[1] - p[2] * 2.5]; };
const DEAN = [304, 450];
function makeChase(B) { let uJ = Math.min(nearD(CANAL, B[0], B[1]), UD - 130); uJ = clamp(uJ, 12, CANAL.L - 12);
  const J = top(uJ), dx = J[0] - B[0], dy = J[1] - B[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, land = [B[0] + ux * Math.min(22, l * .4), B[1] + uy * Math.min(22, l * .4)];
  const pts = [land]; if (l > 70) pts.push([(land[0] + J[0]) / 2 - uy * 16, (land[1] + J[1]) / 2 + ux * 16]);
  for (let u = uJ + 8; u < UD; u += 20) pts.push(top(u)); const BEND = top(UD - 30);
  pts.push(top(UD), [354, 436], [330, 448], DEAN, [282, 455], [262, 468], [258, 492], [262, 512], STOP, [266, 556], [268, 578], [284, 592], PERCH);
  const tr = mkPath(cat(pts, 2.5)), m = {}; let d = 0;
  for (const [k, q] of [['bend', BEND], ['dean', DEAN], ['stop', STOP]]) d = m[k] = nearD(tr, q[0], q[1], d, d + 400);
  return { tr, m }; }
// her line along his, from a to b: wobbling side to side, wider on the bends, and coming back onto his line at both ends (ph: where its wobble starts)
function along(tr, a, b, ph, out, free0) { for (let d = a; d <= b; d += 2.4) { const p = pAt(tr, d), q = pAt(tr, d + 10), cr = p[2] * q[3] - p[3] * q[2];
    const o = (6.5 * Math.sin(d * .019 + ph) + 2.2 * Math.sin(d * .07 + ph * 2) + 5 * Math.abs(cr) * Math.sign(cr)) * Math.min(1, free0 ? 1 : (d - a) / 25, (b - d) / 25); out.push(p[0] - p[3] * o, p[1] + p[2] * o); }
  return out; }
function makeRibbons(tr, m) { const s0 = pAt(tr, 0), r1 = [s0[0] - s0[2] * 16, s0[1] - s0[3] * 16];
  along(tr, 2, m.stop - 50, 1.3, r1, 1);                                                                   // after him, all the way, till her hand stops
  const jab = (() => { const p = pAt(tr, m.stop - 50), q = pAt(tr, m.stop); const ux = (q[0] - p[0]) / 50, uy = (q[1] - p[1]) / 50; return [p[0], p[1], p[0] + ux * 9, p[1] + uy * 9, p[0] + ux * 2, p[1] + uy * 2]; })(); // a jab at him
  const r2 = along(tr, m.stop - 48, tr.L - 92, .4, []);                                                    // and after him again, and she gives up short of the bus
  return { r1, r2, jab }; }
const inv = (f, y) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (f(c) < y) a = c; else b = c; } return (a + b) / 2; };
// where her nib is at time t, and when it gets to a distance d along stroke R
const nibAt = (R, t) => strokePoint(R, ease(clamp((t - R.t0) / R.dur, 0, 1)));
const nibT = (R, d) => R.t0 + R.dur * inv(ease, clamp(d / R.len, 0, 1));
const along_ = (R, x, y) => { const P = R.pts; let b = 1e9, bi = 0; for (let i = 0; i < P.length; i += 2) { const d = Math.hypot(P[i] - x, P[i + 1] - y); if (d < b) { b = d; bi = i / 2; } } return bi / (P.length / 2 - 1) * R.len; }; // how far along R the nearest point to (x, y) is
const nibAll = t => { const R1 = C.R1, R2 = C.R2; if (!R1 || t < R1.t0) return null; if (t <= R1.t0 + R1.dur || t < R2.t0) return t >= C.J.t0 && t < C.J.t0 + C.J.dur ? nibAt(C.J, t) : nibAt(R1, t); return nibAt(R2, t); };

// where gary is at time t, on the schedule (null: not there). LIZARD runs this schedule; this is for what reacts to him
function garyAt(t) { const K = C.K; if (!C.tApp || t < C.tApp) return null;
  if (t < C.tLeap) return { x: C.gl.c[0], y: C.gl.c[1], glass: 1 };
  if (t < K.land) { const k = clamp((t - C.tLeap) / (K.land - C.tLeap), 0, 1), b = pAt(C.tr, 0); return { x: lerp(C.gl.c[0], b[0], k), y: lerp(C.gl.c[1], b[1], k) - 16 * Math.sin(k * Math.PI), leap: 1 }; }
  let s; if (t < K.stop) s = K.sA(t); else if (t < K.bolt) return { x: STOP[0], y: STOP[1], still: 1 }; else if (t < K.sit) s = K.sB(t); else return { x: C.sit[0], y: C.sit[1], sit: 1 };
  const p = pAt(C.tr, s); return { x: p[0], y: p[1], s }; }

// the whole chase, on the timeline from now: her two strokes, and gary on his schedule against them
function chase() { const keep0 = TEND, tr = C.tr, m = C.m, rb = makeRibbons(tr, m), gc = C.gl.c;
  const K = C.K = { land: C.tLeap + .45 };
  const pressure = R => { const n = R.pts.length / 2, pw = []; for (let i = 0; i < n; i++) { const a = 2 * Math.max(0, i - 3), b = 2 * Math.min(n - 1, i + 3), j = 2 * i, x1 = R.pts[j] - R.pts[a], y1 = R.pts[j + 1] - R.pts[a + 1], x2 = R.pts[b] - R.pts[j], y2 = R.pts[b + 1] - R.pts[j + 1], tn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); pw.push(.72 + 1.1 * Math.min(1, tn * 1.6) + .12 * Math.sin(i * .11)); } R.pw = pw; }; // she bears down on the turns
  // her pen: one stroke after him; her hand stops; a jab; and another stroke after him
  const R1 = C.R1 = S('ink', rb.r1, pg({ gap: .7 / .8, speed: 1, wob: 1.2, w: 1.4 })); R1.dur = clamp(R1.len / 52, 9, 11); TEND = R1.t0 + R1.dur; pressure(R1);
  const J = C.J = S('ink', rb.jab, pg({ gap: 1.1 / .8, speed: 1, wob: .2, w: 1.4, clean: true })); J.dur = .22; TEND = J.t0 + J.dur;
  const R2 = C.R2 = S('ink', rb.r2, pg({ gap: 1.2 / .8, speed: 1, wob: 1.2, w: 1.4 })); R2.dur = clamp(R2.len / 50, 2, 4); TEND = R2.t0 + R2.dur; pressure(R2);
  C.rib = { t0: R1.t0, dur: R2.t0 + R2.dur - R1.t0 }; const tEnd = TEND;
  const on1 = s => along_(R1, ...pAt(tr, s).slice(0, 2));
  // gary, part one: he lands, and doesn't move till her pen does. then a long lead along the water, well clear of her hand; he slows round the
  // bend and she closes; back along under dean's she nearly has him; and he goes on down the street to where he stops
  const X = [K.land, R1.t0 + .4], Y = [0, 2.5], add = (t, s) => { if (t > X[X.length - 1] + .12 && s > Y[Y.length - 1] + .5) { X.push(t); Y.push(s); } };
  for (let s = 70; s < m.bend; s += 45) add(nibT(R1, on1(Math.max(4, s - 150))), s);
  add(nibT(R1, on1(m.bend - 40)), m.bend + 40);                                // round the bend, and he slows. she doesn't
  add(nibT(R1, on1(m.dean - TAIL - 6)), m.dean);                               // nearly
  add(nibT(R1, on1(m.dean + 4)), m.dean + 46);                                 // away
  add(R1.t0 + R1.dur - .4, m.stop);
  K.sA = mono(X, Y); K.stop = X[X.length - 1];
  // the stop: he turns round and looks at her hand. she jabs at him. he doesn't move. she starts again; a beat; he's off, and up onto the bus well before her
  K.bolt = R2.t0 + .3; const X2 = [K.bolt, K.bolt + .35, R2.t0 + R2.dur * .75], Y2 = [m.stop, m.stop + 18, tr.L];
  K.sB = mono(X2, Y2); K.sit = X2[X2.length - 1];
  // gary on the timeline: LIZARD runs it, in short pieces at his size on the map
  const keep = TEND, run = (f, t0, t1, last) => { for (let t = t0; t < t1 - 1e-3;) { const t2 = Math.min(t1, t + .2), s0 = f(t), s1 = Math.max(f(t2), s0 + .6), P = [];
      for (let d = s0; d < s1; d += 2) { const q = pAt(tr, d); P.push(q[0], q[1]); } const e = pAt(tr, s1); P.push(e[0], e[1]); TEND = t; LIZARD.path(P, t2 - t, { stay: 1, scale: GSC }); t = t2; } };
  const a0 = C.flip > 0 ? -.7 : Math.PI + .7;
  TEND = C.tApp; LIZARD.at(gc[0], gc[1], a0, { ink: 1, inkd: .45, stay: 1, scale: .8 });                  // ...and he's on the glass
  const b = pAt(tr, 0), lp = []; for (let i = 0; i <= 14; i++) { const k = i / 14; lp.push(lerp(gc[0], b[0], k), lerp(gc[1], b[1], k) - 16 * Math.sin(k * Math.PI)); }
  TEND = C.tLeap; LIZARD.path(lp, K.land - C.tLeap, { stay: 1, scale: GSC });                                         // off
  run(K.sA, X[1], K.stop);
  { const p = pAt(tr, m.stop), n = nibAt(R1, R1.t0 + R1.dur); TEND = K.stop + .1; LIZARD.at(p[0], p[1], Math.atan2(n[1] - p[1], n[0] - p[0]), { stay: 1, scale: GSC }); } // he turns round and looks at it (and at the jab: nothing)
  run(K.sB, K.bolt, K.sit);
  C.sit = pAt(tr, tr.L).slice(0, 2); TEND = K.sit + .4; LIZARD.at(C.sit[0], C.sit[1], Math.PI, { stay: 1, scale: GSC }); // on the bus. a moment, and he turns round, to face her
  C.tSat = K.sit + .4;
  // what gets knocked crooked: whatever label he (or the nib) goes right through
  C.knocks = []; for (const k in L_) { const it = L_[k], w = measure(it.s, it.size), bx = [it.x - 2, it.y - it.size * .75, it.x + w + 2, it.y + it.size * .25]; let pg0 = null, pn0 = null;
    for (let t = K.land; t <= tEnd; t += .02) { const G = garyAt(t), n = nibAll(t), hitG = G && !G.still && !G.sit && inBox(bx, G.x, G.y, 14), hitN = n && inBox(bx, n[0], n[1], 1);
      if ((hitG || hitN) && (hitG ? pg0 : pn0)) { const p0 = hitG ? pg0 : pn0, p1 = hitG ? [G.x, G.y] : n, dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
        C.knocks.push({ it, t, a: (hash(it.seed * 7) < .5 ? -1 : 1) * (.09 + .05 * hash(it.seed)), dx: (p1[0] - p0[0]) / dl * 3, dy: 1 + (p1[1] - p0[1]) / dl * 2 }); break; }
      pg0 = G ? [G.x, G.y] : null; pn0 = n; } }
  KEPT.garyRibbon = [R1.pts, J.pts, R2.pts].map(P => P.filter((v, i) => (i >> 1) % 2 === 0 || i >= P.length - 2).map(v => Math.round(v)));
  TEND = Math.max(keep, tEnd); }

// the chapter's props on the map page: the route in her pencil, the canal that wobbles, labels knocked crooked, the glass, gary
const ROUTEPEN = PENS.route = { col: '#786a59', w: 1.45, al: 1, jit: .7, speed: 300, hz: 1500, vol: .5 }; // her pencil, for planning
function mapUnder(T) { if (C.gate) for (const s of PL) if (s.gate === C.gate && !s.c2) { s.c2 = 1; s.p = ROUTEPEN; } // the pen is yours, but what you plan a route with is her pencil
  const G = garyAt(T), on = G && !G.sit && !G.glass && !G.still && C.rib && T < C.rib.t0 + C.rib.dur;
  for (const it of [...(C.canal || []), ...(C.pond || [])]) { if (!it.base) it.base = it.pts.slice(); // the water wobbles where he runs
    if (!on) { if (it.wob) { it.pts = it.base.slice(); it.wob = 0; } continue; } it.wob = 1; const P = it.base, Q = P.slice(), amp = C.pond.includes(it) ? 1.8 : 2.6;
    for (let i = 2; i < P.length - 2; i += 2) { const d = Math.hypot(P[i] - G.x, P[i + 1] - G.y); if (d > 60) continue; const a = amp * Math.exp(-d * d / 700) * Math.sin(i * .3 - T * 22), dx = P[i + 2] - P[i - 2], dy = P[i + 3] - P[i - 1], l = Math.hypot(dx, dy) || 1; Q[i] -= dy / l * a; Q[i + 1] += dx / l * a; }
    it.pts = Q; }
  for (const k of C.knocks || []) { const it = k.it, w = T - k.t; if (k.x0 == null) { k.x0 = it.x; k.y0 = it.y; k.a0 = it.tilt || 0; } // knocked crooked, and it stays that way
    if (w <= 0) { it.x = k.x0; it.y = k.y0; it.tilt = k.a0; continue; } const e = 1 - Math.exp(-w * 9) * Math.cos(w * 26); it.tilt = k.a0 + k.a * e; it.x = k.x0 + k.dx * e; it.y = k.y0 + k.dy * e; } }
function mapOver(T) { const h = handPage(); if (h && T >= C.glassOff) { const up = C.tUp && T > C.tUp ? sm(T, C.tUp, C.tUp + .35) * (1 - sm(T, C.tLeap + .6, C.tLeap + 1.2)) : 0; drawGlass(glassAt(h, WK.flip, up > .5)); }
}

// how she acts on the map: walks the route, holds the glass, sees him, watches him go
function mapAct(q, t) { const b = beaWalk(t), p = offRoof(pAt(b.pa, b.d)), a = pAt(b.pa, b.d - 9), c = pAt(b.pa, b.d + 9), A = DRAWN[PAGES_MAP].A;
  if (Math.abs(c[0] - a[0]) > 5 && b.m > .3) WK.flip = c[0] > a[0] ? 1 : -1;
  q.x = (p[0] - A.x) / A.s; q.y = (p[1] - A.y) / A.s; q.flip = WK.flip; q.armR = LOWARM; q.look = [.7, .45];
  if (b.d > 0 || b.m > .01) { stride(q, b.dd / A.s, b.D / A.s, { S: 40, lift: 9, arms: 0 }); if (b.m < 1) { q.fL = q.fL.map(v => v * b.m); q.fR = q.fR.map(v => v * b.m); }
    const mv = b.m * (b.dd > 0 && b.dd < b.D ? 1 : 0); q.armL = [-.14 - .35 * mv * Math.sin(b.dd / A.s / 40 * Math.PI), -.1]; }
  if (b.look) { const dx = b.look[0] - p[0], dy = b.look[1] - (p[1] - 150 * A.s); if (Math.abs(dx) > 14 && b.m < .5) q.flip = dx > 0 ? 1 : -1; q.look = [clamp(dx / 40 * q.flip, -1, 1), clamp(dy / 40, -1, 1)]; q.head = clamp(dy / 500, -.1, .12); } // she has a look
  else if (C.walk && t < C.walk.t1) q.look = [.7 + .25 * Math.sin(t * 1.1), .3 + .3 * Math.sin(t * .8)];     // and looks about as she goes
  else if (!C.walk && b.d > 0) { let best = null, bd = 64; for (const pl of PLACES) { if (pl.id === 'house') continue; const c = [(pl.box[0] + pl.box[2]) / 2, (pl.box[1] + pl.box[3]) / 2], d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = c; } }
    if (best) { const hy = p[1] - 150 * A.s; q.look = [clamp((best[0] - p[0]) / 40 * q.flip, -1, 1), clamp((best[1] - hy) / 40, -1, 1)]; } } // (behind your pen she glances at what she's passing)
  if (C.tUp && t > C.tUp) { const k = sm(t, C.tUp, C.tUp + .35); q.armR = lerpA(LOWARM, UPARM, k); q.look = [1, -.1]; q.head = -.04 * k; }
  if (C.tApp && t > C.tApp + .25) { q.lean = -.07; q.look = [.9, -.45]; q.mouth = t < C.tLeap ? 3 : 0; q.head = -.1; }                 // there's something on it
  const G = garyAt(t); if (G && t > C.tLeap) { const hx = p[0], hy = p[1] - 150 * A.s; q.look = [clamp((G.x - hx) / 30 * q.flip, -1, 1), clamp((G.y - hy) / 30, -1, 1)]; q.lean = -.03; q.head = clamp((G.y - hy) / 400, -.1, .12); q.armR = lerpA(UPARM, LOWARM, sm(t, C.tLeap + .6, C.tLeap + 1.2)); } }
let PAGES_MAP = -1;


// ---------- the chapter ----------
CHAPTER('ch2', { title: 'sunday', days: 7, build() {
  C = {}; Object.assign(WK, { path: null, d: 0, m: 0, now: 0, n: -1, flip: 1 }); window.CH2 = C;
  LIZARD.show(); // he's in the book: on each page he walks in to the margin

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
  MUSIC('map'); // the town goes up, and the one music in the slice that runs
  for (const [x0, y0, x1, y1] of STREETS) st(line(x0, y0, x1, y1)); W(.3);
  const house = (x, y) => { S('ink', poly(x - 3, y - 19, x + 17, y - 32, x + 37, y - 19), pg({ speed: 1.5, gap: .2, wob: .7 })); S('ink', poly(x + 1, y - 21, x + 1, y, x + 33, y, x + 33, y - 21), pg({ speed: 1.5, gap: .05, wob: .7 })); S('fine', poly(x + 13, y, x + 13, y - 10, x + 21, y - 10, x + 21, y), pg({ speed: 1.2, gap: .05, wob: .3 })); };
  const label = (s, x, y, o) => WRITE(s, x, y, (o && o.size) || 16, Object.assign({ cps: 17 }, o));
  const L = L_ = {};
  house(56, 302); L.house = label('OUR HOUSE', 52, 325); W(.3);
  const banks = [-5.5, 5.5].map(o => offset(CANAL.P, o)); C.canal = banks.map((P, i) => S('blue', P, pg({ speed: 1.25, gap: i ? .1 : .3, wob: .9 }))); W(.2);
  L.canal = label('CANAL (NO)', 56, 391, { col: BLUE }); SPEAK('c203'); W(.5);
  house(290, 438); L.deans = label("DEAN'S (NO NO NO)", 274, 482, { cps: 14, size: 14 }); W(.2); SPEAK('c204'); W(.8); SPEAK('c205'); W(.7);
  house(58, 494); L.wing = label('THE WING PLACE', 50, 520); W(.3);
  C.pond = [[198, 566, 13, 8, -100], [222, 557, 11, 7, 160], [214, 582, 12, 7, 20]].map(([x, y, rx, ry, a]) => S('ink', arc(x, y, rx, ry, a, a + 350, 16), pg({ speed: 1.2, gap: .08, wob: .6 })));
  L.pond = label('THE POND', 184, 613); W(.3);
  { const [x, y, w, h] = BUS; S('ink', rr(x, y, w, h, 7), pg({ speed: 1.4, gap: .15, wob: .6 })); for (const wx of [x + 8, x + 26, x + 44]) S('fine', rr(wx, y + 6, 14, 10, 2), pg({ speed: 1.6, gap: .04, wob: .3 }));
    S('fine', line(x + 72, y + 6, x + 72, y + h - 2), pg({ speed: 1.4, gap: .04, wob: .2 })); for (const wx of [x + 17, x + 69]) { const wl = S('ink', arc(wx, y + h, 6, 6, -90, 270, 14), pg({ speed: 1.3, gap: .05, wob: .25 })); wl.under = wl.pts; } }
  L.bus = label('BUS STATION', 286, 664); W(.3);
  { const cx = 374 - measure(cornerText(7), 17) - 17, cy = 761; S('ink', arc(cx, cy, 9, 9, -90, 275, 18), pg({ speed: 1.2, gap: .2, wob: .4 })); S('fine', poly(cx, cy - 6.5, cx, cy, cx + .4, cy + 6), pg({ speed: .8, gap: .05, wob: .1, clean: true })); } // the clock goes in the corner: 6:00
  W(2.0); LIZARD.gone({ walk: 1 }); W(.6); // the town. a breath. and he's off the page (he'll be back)

  // ---- doodle bea, at our house, with a magnifying glass ----
  const q0 = { armR: LOWARM, look: [.7, .45] }, dw = DRAW_BEA(BEA0[0], BEA0[1], BEAS, q0, { sp: 4.6, gp: .22, wob: 1 }); PAGES_MAP = PAGE;
  for (const it of TL) if (it.page === PAGE && it.rig != null) it.w *= 1.85; // a small drawing in the same pen: the line stays the pen's width
  { const R = rig(Object.assign(base(0), q0)), h = [BEA0[0] + R.hand[0] * BEAS, BEA0[1] + R.hand[1] * BEAS], G = glassAt(h, 1, false);
    const gl = [S('ink', line(G.h[0], G.h[1], G.e[0], G.e[1]), pg({ speed: .8, gap: .2, wob: .2, w: .5 })), S('ink', arc(G.c[0], G.c[1], G.r, G.r, -60, 300, 16), pg({ speed: .9, gap: .05, wob: .2, w: .37 }))];
    W(.1); C.glassOff = TEND; gl.forEach(it => { it.off = TEND; }); }
  PROP((boil, T) => mapUnder(T)); PROP((boil, T) => mapOver(T), { z: 'over' });
  ACT(mapAct);
  W(1.2); // she looks at it all, before the pen comes to you

  // ---- [GATE: route] ----
  const g = GATE({ id: 'route', kind: 'route', targets: [{ id: 'start', box: [104, 270, 166, 352] }, { id: 'map', box: MAPBOX }], places: PLACES, penAt: [200, 438],
    aside: '(where first.)', aside2: '(anywhere.)', asideAt: [186, 290], arrow: false, save: 'routeStroke', settle: 1.3, // (clear paper, between the list and the first street.) the map's music waits with you (it thins down on its own)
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
  // she takes her time: at each place she passes she stops and has a look at it
  const segs = [], stops = [], had = {}; for (const pl of PLACES) { if (pl.id === 'house' || had[pl.id]) continue; const c = [(pl.box[0] + pl.box[2]) / 2, (pl.box[1] + pl.box[3]) / 2], d = nearD(path, c[0], c[1], d0, dG), q = pAt(path, d);
    if (Math.hypot(q[0] - c[0], q[1] - c[1]) < 70 && d > d0 + 10 && d < dG - 6) { had[pl.id] = 1; stops.push({ d, c }); } }
  stops.sort((a, b) => a.d - b.d); let tt = tw, dd = d0;
  for (const st of stops) { const t1 = tt + (st.d - dd) / VW; segs.push({ t0: tt, t1, d0: dd, d1: st.d }, { t0: t1, t1: t1 + 1.4, d0: st.d, d1: st.d, look: st.c }); tt = t1 + 1.4; dd = st.d; }
  segs.push({ t0: tt, t1: tt + Math.max(.01, dG - dd) / VW, d0: dd, d1: dG });
  C.walk = { t0: tw, t1: segs[segs.length - 1].t1, d0, d1: dG, segs }; W(Math.max(0, C.walk.t1 + .5 - TEND));
  // where she stops, and where her glass will be when she holds it up
  const B = offRoof(pAt(path, dG)), a = pAt(path, dG - 9), c = pAt(path, dG + 9), flip = Math.abs(c[0] - a[0]) > 5 ? (c[0] > a[0] ? 1 : -1) : (path.L > 12 ? WK.flip : 1); C.flip = flip;
  { const q = Object.assign(base(0), { x: (B[0] - A.x) / A.s, y: (B[1] - A.y) / A.s, flip, armR: UPARM }), R = rig(q); C.gl = glassAt([A.x + R.hand[0] * A.s, A.y + R.hand[1] * A.s], flip, true); }
  { const ch = makeChase([C.gl.c[0], B[1] - 8]); C.tr = ch.tr; C.m = ch.m; }
  NOSKIP(() => {
    C.tUp = TEND; W(1.6);                                                        // she holds it up and has a proper look
    C.tApp = TEND; W(1.9);                                                       // ...and he's on it. he sits there. so does she
    SPEAK('c206'); W(1.5);                                                       // ...i didn't draw that.
    C.tLeap = TEND; MUSIC('chase');                                              // he goes, and the music goes after him
    chase(); W(.05);
  });
  MUSIC('cut');                                                                  // he's sitting there. dead stop. her hand comes away
  W(1.9); SAY('c207', ["...he's on the bus."], 56, 664, 30); W(1.5);           // she writes it, big, by the bus
  SAY('c208', ['the drawing is on the bus.'], 56, 712, 28); W(1.3);              // slower, as it sinks in
  SAY('c209', ['this means nothing. i drew a bus.'], 60, 738, 16); W(1.1);      // small, underneath
  WRITE('(bus station — check?)', 256, 680, 14); W(3.3);                         // and the page, as it is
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
  MUSIC('close');                                                                // (a soft held chord, through the crumple, till the book shuts)
  WRITE('8pm.', 60, Math.max(y + 34, 434), 24); W(.5); WRITE("maybe maine doesn't have phones.", 62, Math.max(y + 66, 466), 24); W(1.8);
  // the page crumples. (as the slice's last chapter, the book then closes; otherwise the next chapter is under it)
  if (CHAPTERS[CHAPTERS.length - 1].id === 'ch2') { TURN(); W(.2); END_CHAPTER({ wait: .2, hold: 1.4 }); } else END_CHAPTER({ wait: 1.2 });
}
})();
