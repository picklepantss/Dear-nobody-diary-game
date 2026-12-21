// chapter 2, sunday: the map ★ (design/game-bible.md v3, Part C ch2 and D3; the look: the art director's rulebook, appendix "Chapter 2").
// four sheets. 8am: mom's question and the second lie (crumpled). the plan, in marker. the map: the town goes up, you draw the route, doodle
// bea walks it; about halfway doodle gary is on her magnifying glass, and he runs: past the canal, by dean's, onto the bus. her pen chases him in
// one long stroke that stays. the punchline goes on the map. the afternoon is on the same sheet: you ring places and she goes and looks, and
// each finding is taped over the map (she won't go to the canal or dean's). 8pm on the next page, the kitchen phone rings and the machine gets it. then (as the slice's last
// chapter) the contents page.
// remembered: routePlaces, KEPT.routeStroke, KEPT.garyRibbon (her chase, for ch8), searchPlaces, searchRefused.
(() => {
// ---------- the town, in page units ----------
// the top five ruled lines (114 to 242, and 274/306 in the afternoon) are for writing: the pens note, then the afternoon. the map starts under them
const HY = 352, ST1 = 356, ST2 = 516;                                // the houses' base line, the top street, the second street
const BEA0 = [134, 386], BEAS = .32;                                  // doodle bea: her feet, by our house (under the street). her size on the map
const MAPBOX = [48, 316, 388, 750];                                   // where a route can be
const STREETS = [[50, ST1, 386, ST1 - 1], [50, ST2, 386, ST2 + 1], [153, ST1, 154, ST2], [268, ST1, 267, ST2]];
const CANALC = [[46, 402], [130, 399], [210, 403], [280, 400], [316, 404], [338, 418], [352, 440], [366, 464], [382, 490], [398, 506]];
const BUS = [282, 536, 84, 32], PERCH = [324, 527];                  // the bus (x, y, w, h), and where gary sits on its roof
const STOP = [268, 468], DEAN = [292, 426];                           // where he stops and looks back at her pen; where her nib nearly has him, over dean's roof
const HOUSES = { house: [56, HY], otis: [344, HY], deans: [290, 470], wing: [58, 512] }; // house(x, y): its left wall at x + 1, its base at y
const BUILDINGS = [[53, 320, 93, 352], [341, 320, 381, 352], [287, 438, 327, 470], [55, 480, 95, 512], [282, 536, 366, 574]];
const PLACES = [ // what your route can pass (routePlaces). their order is the order the test tools draw them in
  { id: 'house', box: [52, 318, 124, 380] }, { id: 'otis', box: [296, 318, 388, 380] }, { id: 'canal', box: [50, 401, 304, 402] }, { id: 'deans', box: [282, 434, 332, 510] },
  { id: 'wing', box: [52, 476, 150, 540] }, { id: 'pond', box: [174, 550, 242, 616] }, { id: 'bus', box: [278, 528, 370, 600] }];
const VW = 40, VG = 70, LAG = 24;                                     // her walking speed after the gate, her top speed behind your finger, how far behind it she stays
const GSC = 1.1, TAIL = 40;                                           // gary's size on the map (1 is the margin's); how far his tail reaches behind his middle there
// the routes the test tools can draw (tools/play.js --route name), and the keyboard pen's (hold space at the gate)
const TRIES = {
  deans: [[134, 386], [190, 368], [262, 420], [296, 478], [300, 506], [240, 540], [196, 568]],
  nocanal: [[134, 386], [180, 374], [250, 370], [320, 372], [374, 366]],
  short: [[136, 386], [156, 378], [176, 372]],
  wing: [[134, 386], [150, 420], [120, 470], [104, 522], [150, 548], [204, 572], [230, 600]] };
const AUTO = [[134, 386], [146, 420], [124, 470], [106, 522], [150, 546], [196, 570], [168, 606], [120, 590], [100, 548]]; // hers, when you leave it: the wing place first, then the pond, and back round
// the afternoon: where each place is for a ring (its drawing and its label), where she stands to look, and what she won't do
const SPOTS = {
  house: { anchors: [[73, 336], [86, 370]], box: [50, 318, 124, 380], at: [106, 358] },
  otis: { anchors: [[361, 336], [334, 370]], box: [296, 318, 388, 380], at: [330, 358] },
  wing: { anchors: [[75, 496], [100, 531]], box: [50, 476, 152, 540], at: [108, 516] },
  pond: { anchors: [[210, 572], [214, 609]], box: [172, 550, 244, 616], at: [166, 560] },
  bus: { anchors: [[324, 555], [322, 589]], box: [278, 526, 370, 596], at: [272, 576] },
  deans: { anchors: [[307, 454], [310, 496]], box: [282, 434, 352, 510], no: 1 },
  canal: { anchors: [[92, 427]], box: [50, 414, 140, 434], no: 1 } };
const GOES = ['wing', 'pond', 'bus', 'otis', 'house'];               // the places she'll go to, in the order the test tools ring them
// the streets she walks in the afternoon (the canal only on the two bridges, where the streets at x 153 and 268 cross it)
const RN = [[50, ST1], [153, ST1], [268, ST1], [386, ST1], [50, ST2], [153, ST2], [268, ST2], [386, ST2]], RE = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [1, 5], [2, 6]];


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
for (let u = nearD(CANAL, 312, 403), k = 3; u < CANAL.L; u += 12) { const q = pAt(CANAL, u); PLACES.splice(k++, 0, { id: 'canal', box: [q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2] }); }
// for a ring round the canal: its water, a point every 40 (weak: they only count when nothing else is taken in)
// her feet never on a building: on a roof or inside one, she's put beside it, or in front of it on the street
const offRoof = p => { for (const [x0, y0, x1, y1] of BUILDINGS) if (p[0] > x0 - 9 && p[0] < x1 + 9 && p[1] > y0 - 6 && p[1] < y1 + 6) {
    const o = [[x0 - 9, p[1], p[0] - x0 + 9], [x1 + 9, p[1], x1 + 9 - p[0]], [p[0], y1 + 6, y1 + 6 - p[1]]].sort((a, b) => a[2] - b[2])[0]; return [o[0], o[1], p[2], p[3]]; }
  return p; };
const UD = nearD(CANAL, 336, 414);                                    // where the canal starts to bend, by dean's
// the way along the streets from a to b: onto the nearest street, along the streets, and off it to b
function roadPath(a, b) { const N = RN.map(p => p.slice()), E = RE.map(e => e.slice());
  const proj = p => { let best = null; RE.forEach(([i, j], e) => { const A = RN[i], B = RN[j], dx = B[0] - A[0], dy = B[1] - A[1], t = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / (dx * dx + dy * dy), 0, 1), q = [A[0] + dx * t, A[1] + dy * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!best || d < best.d) best = { e, q, d }; }); return best; };
  const pa = proj(a), pb = proj(b), ia = N.push(pa.q) - 1, ib = N.push(pb.q) - 1; for (const [P, i] of [[pa, ia], [pb, ib]]) { const [u, v] = RE[P.e]; E.push([i, u], [i, v]); }
  if (pa.e === pb.e) E.push([ia, ib]);
  const dist = N.map(() => 1e9), prev = N.map(() => -1), done = N.map(() => false); dist[ia] = 0;
  for (;;) { let u = -1; N.forEach((_, i) => { if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; }); if (u < 0 || dist[u] >= 1e9) break; done[u] = true; if (u === ib) break;
    for (const [x, y] of E) { const v = x === u ? y : y === u ? x : -1; if (v < 0) continue; const d = dist[u] + Math.hypot(N[v][0] - N[u][0], N[v][1] - N[u][1]); if (d < dist[v]) { dist[v] = d; prev[v] = u; } } }
  const chain = []; for (let v = ib; v >= 0; v = prev[v]) chain.unshift(N[v]); const P = [a[0], a[1]];
  for (const q of chain) if (Math.hypot(q[0] - P[P.length - 2], q[1] - P[P.length - 1]) > 1) P.push(q[0], q[1]); P.push(b[0], b[1]); return mkPath(resample(P, 2)); }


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
function beaWalk(t) { const aw = C.walks && C.walks.filter(w => t >= w.t0).pop(); // the afternoon: along the streets to where you rang
  if (aw) { const k = clamp((t - aw.t0) / Math.max(.01, aw.t1 - aw.t0), 0, 1), d = aw.pa.L * k; return { pa: aw.pa, d, m: k > 0 && k < 1 ? 1 : 0, dd: d, D: aw.pa.L, aft: 1, look: C.lookAt && t >= C.lookAt.t0 && t < C.lookAt.t1 ? C.lookAt.p : null, back: C.backTo && t >= C.backTo.t0 && t < C.backTo.t1 ? C.backTo.p : null }; }
  if (!C.walk) { walkLive(); return { pa: WK.path, d: WK.d, m: WK.m, dd: WK.d, D: 1e6 }; }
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
// slow to believe it); to the bend, and back over dean's roof, where her nib nearly has him; down the street to where her pen stops, and so
// does he (and looks back at it, and she jabs at him, and he doesn't move); then he's off, down the street and up onto the bus, long before her.
// her pen leans up and to the right of its nib, so the close calls are where he's left of it or below it, where you can see him.
const top = u => { const p = pAt(CANAL, u); return [p[0] + p[3] * 2.5, p[1] - p[2] * 2.5]; };

function makeChase(B) { let uJ = Math.min(nearD(CANAL, B[0], B[1]), UD - 130); uJ = clamp(uJ, 12, CANAL.L - 12);
  const J = top(uJ), dx = J[0] - B[0], dy = J[1] - B[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, land = [B[0] + ux * Math.min(22, l * .4), B[1] + uy * Math.min(22, l * .4)];
  const pts = [land]; if (l > 70) pts.push([(land[0] + J[0]) / 2 - uy * 16, (land[1] + J[1]) / 2 + ux * 16]);
  for (let u = uJ + 8; u < UD; u += 20) pts.push(top(u)); const BEND = top(UD - 30);
  pts.push(top(UD), [332, 424], [312, 424], DEAN, [276, 431], [268, 446], STOP, [268, 488], [271, 508], [286, 517], [304, 522], PERCH);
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
function garyAt(t) { const K = C.K; if (!C.tApp || t < C.tApp || (C.tAft && t > C.tAft)) return null;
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
  const G0 = garyAt(T), onG = G0 && !G0.sit && !G0.glass && !G0.still && C.rib && T < C.rib.t0 + C.rib.dur, onB = C.walks && C.bp && C.bp[2] > .5, on = onG || onB, G = onG ? G0 : { x: C.bp && C.bp[0], y: C.bp && C.bp[1] }; // (her steps on a bridge too, a little)
  for (const it of [...(C.canal || []), ...(C.pond || [])]) { if (!it.base) it.base = it.pts.slice(); // the water wobbles where he runs
    if (!on) { if (it.wob) { it.pts = it.base.slice(); it.wob = 0; } continue; } it.wob = 1; const P = it.base, Q = P.slice(), amp = onG ? (C.pond.includes(it) ? 1.8 : 2.6) : 1.5;
    for (let i = 2; i < P.length - 2; i += 2) { const d = Math.hypot(P[i] - G.x, P[i + 1] - G.y); if (d > 60) continue; const a = amp * Math.exp(-d * d / 700) * Math.sin(i * .3 - T * 22), dx = P[i + 2] - P[i - 2], dy = P[i + 3] - P[i - 1], l = Math.hypot(dx, dy) || 1; Q[i] -= dy / l * a; Q[i + 1] += dx / l * a; }
    it.pts = Q; }
  for (const k of C.knocks || []) { const it = k.it, w = T - k.t; if (k.x0 == null) { k.x0 = it.x; k.y0 = it.y; k.a0 = it.tilt || 0; } // knocked crooked, and it stays that way
    if (w <= 0) { it.x = k.x0; it.y = k.y0; it.tilt = k.a0; continue; } const e = 1 - Math.exp(-w * 9) * Math.cos(w * 26); it.tilt = k.a0 + k.a * e; it.x = k.x0 + k.dx * e; it.y = k.y0 + k.dy * e; } }
function mapOver(T) { const h = handPage(); if (h && T >= C.glassOff) { const up = C.gUp && T > C.gUp[0] && T < C.gUp[1] ? 1 : C.tUp && T > C.tUp ? sm(T, C.tUp, C.tUp + .35) * (1 - sm(T, C.tLeap + .6, C.tLeap + 1.2)) : 0; drawGlass(glassAt(h, WK.flip, up > .5)); }
}

// how she acts on the map: walks the route, holds the glass, sees him, watches him go
function mapAct(q, t) { const b = beaWalk(t), p = offRoof(pAt(b.pa, b.d)), a = pAt(b.pa, b.d - 9), c = pAt(b.pa, b.d + 9), A = DRAWN[PAGES_MAP].A;
  if (Math.abs(c[0] - a[0]) > 5 && b.m > .3) WK.flip = c[0] > a[0] ? 1 : -1; C.bp = [p[0], p[1], b.m];
  q.x = (p[0] - A.x) / A.s; q.y = (p[1] - A.y) / A.s; q.flip = WK.flip; q.armR = LOWARM; q.look = [.7, .45];
  if (b.d > 0 || b.m > .01) { stride(q, b.dd / A.s, b.D / A.s, { S: 40, lift: 9, arms: 0 }); if (b.m < 1) { q.fL = q.fL.map(v => v * b.m); q.fR = q.fR.map(v => v * b.m); }
    const mv = b.m * (b.dd > 0 && b.dd < b.D ? 1 : 0); q.armL = [-.14 - .35 * mv * Math.sin(b.dd / A.s / 40 * Math.PI), -.1]; }
  if (b.look) { const dx = b.look[0] - p[0], dy = b.look[1] - (p[1] - 150 * A.s); if (Math.abs(dx) > 14 && b.m < .5) q.flip = dx > 0 ? 1 : -1; q.look = [clamp(dx / 40 * q.flip, -1, 1), clamp(dy / 40, -1, 1)]; q.head = clamp(dy / 500, -.1, .12); } // she has a look
  else if (C.walk && t < C.walk.t1) q.look = [.7 + .25 * Math.sin(t * 1.1), .3 + .3 * Math.sin(t * .8)];     // and looks about as she goes
  else if (!C.walk && b.d > 0) { let best = null, bd = 64; for (const pl of PLACES) { if (pl.id === 'house') continue; const c = [(pl.box[0] + pl.box[2]) / 2, (pl.box[1] + pl.box[3]) / 2], d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = c; } }
    if (best) { const hy = p[1] - 150 * A.s; q.look = [clamp((best[0] - p[0]) / 40 * q.flip, -1, 1), clamp((best[1] - hy) / 40, -1, 1)]; } } // (behind your pen she glances at what she's passing)
  if (b.aft) { const hy = p[1] - 150 * A.s, at = (x, y) => [clamp((x - p[0]) / 40 * q.flip, -1, 1), clamp((y - hy) / 40, -1, 1)];
    if (b.m > .5) { const w = CANAL.P, n = nearD(CANAL, p[0], p[1]), c0 = pAt(CANAL, n); if (Math.hypot(c0[0] - p[0], c0[1] - p[1]) < 16) q.look = [-.9, -.3]; } // on a bridge: her head turned away from the water
    else if (b.look) { if (Math.abs(b.look[0] - p[0]) > 10) q.flip = b.look[0] > p[0] ? 1 : -1; q.look = at(b.look[0], b.look[1]); q.lean = .06; q.head = .08; } // she has a look
    else if (b.back) { q.flip = b.back[0] > p[0] ? -1 : 1; q.look = [-.6, .1]; q.head = -.02; }                                                // her back to it
    else q.look = [.35 * Math.sin(t * .7), -.2 + .25 * Math.sin(t * .45)];                                                                    // out at you, and round the places
    return; }
  if (C.tUp && t > C.tUp) { const k = sm(t, C.tUp, C.tUp + .35); q.armR = lerpA(LOWARM, UPARM, k); q.look = [1, -.1]; q.head = -.04 * k; }
  if (C.tApp && t > C.tApp + .25) { q.lean = -.07; q.look = [.9, -.45]; q.mouth = t < C.tLeap ? 3 : 0; q.head = -.1; }                 // there's something on it
  const G = garyAt(t); if (G && t > C.tLeap) { const hx = p[0], hy = p[1] - 150 * A.s; q.look = [clamp((G.x - hx) / 30 * q.flip, -1, 1), clamp((G.y - hy) / 30, -1, 1)]; q.lean = -.03; q.head = clamp((G.y - hy) / 400, -.1, .12); q.armR = lerpA(UPARM, LOWARM, sm(t, C.tLeap + .6, C.tLeap + 1.2)); } }
let PAGES_MAP = -1;




const PEN_ = { col: GRAPHITE };                                       // her pencil, for asides and notes she isn't sure of
const label = (s, x, y, o) => WRITE(s, x, y, (o && o.size) || 15, Object.assign({ cps: 17 }, o));
const house = (x, y) => { S('ink', poly(x - 3, y - 19, x + 17, y - 32, x + 37, y - 19), pg({ speed: 1.5, gap: .2, wob: .7 })); S('ink', poly(x + 1, y - 21, x + 1, y, x + 33, y, x + 33, y - 21), pg({ speed: 1.5, gap: .05, wob: .7 })); S('fine', poly(x + 13, y, x + 13, y - 10, x + 21, y - 10, x + 21, y), pg({ speed: 1.2, gap: .05, wob: .3 })); };

// ---------- the chapter ----------
CHAPTER('ch2', { title: 'sunday', days: 7, build() {
  C = {}; Object.assign(WK, { path: null, d: 0, m: 0, now: 0, n: -1, flip: 1 }); window.CH2 = C;
  LIZARD.gone(); // the margin stays empty, as it has been since saturday night: the next time she sees him is on her glass

  // ---- 8am. the second lie (the page she wants gone) ----
  W(.3); WRITE("8am. mom's home from nights.", 62, 114, 26); W(.7);
  // mom, small, in the doorway in her scrubs, asleep on her feet over a coffee mug; what she asks in a balloon (unvoiced)
  { const F = (P, o) => S('fine', P, pg(Object.assign({ speed: 1.6, gap: .05, wob: .9 }, o))), x = 80, y = 152;
    F(arc(x, y, 9, 10, 0, 360, 18), { gap: .2 }); F(arc(x + 7, y - 9, 4, 4, 0, 360, 10)); F(poly(x - 5, y + 1, x - 2, y + 2)); F(poly(x + 2, y + 2, x + 5, y + 1)); // her head, her bun, eyes shut
    F(poly(x - 14, y + 34, x - 11, y + 16, x - 4, y + 12, x, y + 20, x + 4, y + 12, x + 11, y + 16, x + 14, y + 34)); F(line(x - 14, y + 34, x - 14, y + 58)); F(line(x + 14, y + 34, x + 14, y + 58)); // scrubs, the v-neck
    F(rr(x + 10, y + 26, 10, 11, 2)); F(arc(x + 21, y + 31, 3, 3, -80, 80, 6)); F(bez(x + 13, y + 22, x + 11, y + 17, x + 17, y + 14, x + 15, y + 8, 8), { w: .6 }); // the mug, and its steam
    const q = 'is the lizard still alive?', w = measure(q, 20), cx = 118 + w / 2;
    WRITE(q, 118, 172, 20, { cps: 22 }); W(.1);
    S('ink', arc(cx, 165, w / 2 + 14, 19, 168, 528, 36).concat([x + 13, y + 2]), pg({ speed: 2, gap: .05, wob: 1 })); } // the balloon, its tail to her
  TEND -= .55;                                                                   // (too quick: her answer lands on the end of the question)
  SAY('c201', ['very.'], 62, 242, 23); W(.3);
  // "very." underlined three times, and then the underlines scratched out. then the lie is counted: a stroke on it, a pencil arrow up to "lies:", the stroke there
  { const x0 = 61, x1 = 62 + measure('very.', 23) + 2, U = (P, o) => S('ink', P, pg(Object.assign({ speed: 2.4, gap: .06, wob: .7 }, o)));
    U(poly(x0, 247, x1, 246)); U(poly(x0 + 2, 251, x1 + 1, 250.5)); U(poly(x0 + 1, 255, x1 + 3, 254)); W(.5);
    U(poly(x0 - 2, 248, x0 + 9, 256, x0 + 16, 246, x0 + 25, 256, x0 + 33, 246, x0 + 42, 256, x1 + 4, 254), { speed: 3.2, wob: 1.1 }); W(.6);
    const n = +FLAGS.lies || 0, tx = 100 + Math.floor(n / 5) * 38 + (n % 5) * 6.5, sx = x1 + 12;
    S('ink', poly(sx, 228, sx - .5, 242), pg({ speed: .6, gap: .2, wob: .25, min: .1 })); W(.4); // the stroke, on the lie
    const A = bez(sx + 6, 232, 300, 250, 372, 230, 366, 140, 14).concat(bez(366, 140, 364, 90, 300, 72, tx + 14, 71, 14).slice(2));
    S('pencil', A, pg({ speed: 1.6, gap: .15, wob: .8 })); S('pencil', poly(tx + 22, 65, tx + 14, 71, tx + 22, 77), pg({ speed: 1.2, gap: .02, wob: .3 })); // a thin pencil arrow, round the writing, up to the tally
    W(.2); }
  TALLY(); HOVER(196, 304, 1.9, { travel: .5 }); // the pen waits on the empty lines under the writing (its body clear of every word)
  TURN({ crumple: 1 });

  // ---- the plan: the marker phrase, the list, and a lizard thinking (hers, bad on purpose) ----
  W(.4); MUSIC('plan'); MARK('SUNDAY. PLAN.', 62, 146, MARKO.s2); W(.5);
  WRITE('1. think like a lizard', 62, 210, 23); W(.4);
  { const P = (pts, o) => S('fine', pts, pg(Object.assign({ speed: 1.3, gap: .08, wob: 1.1 }, o))), x = 268, y = 200;
    P(arc(x, y, 16, 6, 0, 360, 18)); P(arc(x + 20, y - 2, 6, 5, 0, 360, 12)); P(bez(x - 16, y, x - 30, y + 2, x - 36, y + 14, x - 26, y + 16, 10));
    for (const [a, b, c, d] of [[x - 8, y + 4, x - 12, y + 12], [x + 8, y + 4, x + 12, y + 12], [x - 8, y - 4, x - 12, y - 12], [x + 8, y - 4, x + 12, y - 12]]) P(line(a, b, c, d), { gap: .03 });
    for (const [cx, cy, r] of [[x + 32, y - 14, 2], [x + 40, y - 24, 3]]) P(arc(cx, cy, r, r, 0, 360, 10), { gap: .1 });
    P(arc(x + 60, y - 42, 22, 13, 0, 360, 22), { gap: .1 }); P(line(x + 50, y - 42, x + 70, y - 42), { gap: .1 }); } // a bubble with nothing much in it
  W(.4);
  const two = WRITE('2. eat a cricket', 62, 242, 23); W(.7); { const x0 = two.x + measure('2. ', 23) - 2, x1 = two.x + measure('2. eat a cricket', 23) + 3; S('ink', poly(x0, 236, x1, 233), pg({ speed: 1.6, gap: .2, wob: .6 })); } W(.6);
  WRITE('3. draw the whole town and look at it', 62, 274, 23); WRITE('until something happens.', 86, 306, 23); W(.3);
  TEND -= .9; SPEAK('c202'); W(1.1);
  // the first thing you draw on this page (anything, anywhere): she notices. (a free mark: it runs on the wall clock, so her line goes in at the moment, not at the end of the timeline)
  FREEMARK(m => { if (!ONCE('worse')) return; const d = VO.c212 ? VO.c212.d : 1.2, t0 = T + .4; if (TL.some(i => i.k === 'voice' && i.t0 < t0 + d && i.t0 + i.dur > t0 - .3)) { FLAGS['once:' + CURCH + ':worse'] = 0; return; } // (not over another line of hers: wait for the next mark)
    const vi = { k: 'voice', t0, vo: VO.c212 ? 'c212' : null, s: VO.c212 ? VO.c212.t : 'c212', dur: d, page: m.page, g: { key: 'c212', voiced: false } }, at = TL.findIndex(i => i.t0 > t0); TL.splice(at < 0 ? TL.length : at, 0, vi); }); // you're worse than gary.                                        // (her line runs over the tail of the writing)
  // the blue pen, on the plan page: a note about the pens in pencil ("blue (water only)." in the blue), and the one rule said out loud. the canal is the first thing on the next page
  { const a = 'pens: black (everything). '; WRITE(a, 62, 402, 17, PEN_); W(.2); WRITE('blue (water only).', 62 + measure(a, 17), 402, 17, { col: BLUE }); W(.3); WRITE('(everyone else has 48 gel pens.)', 62, 434, 17, { col: LEAD }); } W(.3);
  SAY('c213', ['nobody needs a green.'], 62, 466, 23); W(1.2);
  TURN();

  // ---- the map: the town goes up ----
  const st = (P, o) => S('fine', P, pg(Object.assign({ speed: 2.2, gap: .12, wob: .9 }, o)));
  KEEP_PAGE('map'); W(.3); MUSIC('map'); // the town goes up, and the one music in the slice that runs
  const banks = [-5.5, 5.5].map(o => offset(CANAL.P, o)); C.canal = banks.map((P, i) => S('blue', P, pg({ speed: 1.25, gap: i ? .1 : .3, wob: .9 }))); W(.2); // the blue pen first: the canal
  L_ = {}; L_.canal = label('CANAL (NO)', 56, 432, { col: BLUE }); SPEAK('c203'); W(.5);
  for (const [x0, y0, x1, y1] of STREETS) st(line(x0, y0, x1, y1)); W(.3);
  const L = L_;
  house(...HOUSES.house); L.house = label('OUR HOUSE', 52, 375); W(.3);
  house(...HOUSES.otis); L.otis = label("OTIS'S", 292, 375); WRITE('(empty)', 329, 375, 16, { cps: 14 }); W(.3);
  house(...HOUSES.wing); L.wing = label('THE WING PLACE', 50, 536); W(.3);
  C.pond = [[198, 570, 13, 8, -100], [222, 561, 11, 7, 160], [214, 586, 12, 7, 20]].map(([x, y, rx, ry, a]) => S('ink', arc(x, y, rx, ry, a, a + 350, 16), pg({ speed: 1.2, gap: .08, wob: .6 })));
  L.pond = label('THE POND', 184, 612); W(.3);
  { const [x, y, w, h] = BUS; S('ink', rr(x, y, w, h, 7), pg({ speed: 1.4, gap: .15, wob: .6 })); for (const wx of [x + 8, x + 25, x + 42]) S('fine', rr(wx, y + 6, 13, 9, 2), pg({ speed: 1.6, gap: .04, wob: .3 }));
    S('fine', line(x + 69, y + 6, x + 69, y + h - 2), pg({ speed: 1.4, gap: .04, wob: .2 })); for (const wx of [x + 16, x + 66]) { const wl = S('ink', arc(wx, y + h, 6, 6, -90, 270, 14), pg({ speed: 1.3, gap: .05, wob: .25 })); wl.under = wl.pts; } }
  L.bus = label('BUS STATION', 288, 593); W(.5);
  house(...HOUSES.deans); L.deans = label("DEAN'S", 290, 489, { cps: 14 }); L.deans2 = label('(NO NO NO)', 282, 505, { cps: 14 }); W(.2); SPEAK('c204'); W(.8); SPEAK('c205'); W(.7);
  { const cx = 374 - measure(cornerText(7), 17) - 17, cy = 761; S('ink', arc(cx, cy, 9, 9, -90, 275, 18), pg({ speed: 1.2, gap: .2, wob: .4 })); S('fine', poly(cx, cy - 6.5, cx, cy, cx + .4, cy + 6), pg({ speed: .8, gap: .05, wob: .1, clean: true })); } // the clock goes in the corner: 6:00
  W(2.6); // the town. a breath

  // ---- doodle bea, at our house, with a magnifying glass ----
  const q0 = { armR: LOWARM, look: [.7, .45] }; DRAW_BEA(BEA0[0], BEA0[1], BEAS, q0, { sp: 4.6, gp: .22, wob: 1 }); PAGES_MAP = PAGE;
  for (const it of TL) if (it.page === PAGE && it.rig != null) it.w *= 1.85; // a small drawing in the same pen: the line stays the pen's width
  { const R = rig(Object.assign(base(0), q0)), h = [BEA0[0] + R.hand[0] * BEAS, BEA0[1] + R.hand[1] * BEAS], G = glassAt(h, 1, false);
    const gl = [S('ink', line(G.h[0], G.h[1], G.e[0], G.e[1]), pg({ speed: .8, gap: .2, wob: .2, w: .5 })), S('ink', arc(G.c[0], G.c[1], G.r, G.r, -60, 300, 16), pg({ speed: .9, gap: .05, wob: .2, w: .37 }))];
    W(.1); C.glassOff = TEND; gl.forEach(it => { it.off = TEND; }); }
  PROP((boil, T) => mapUnder(T)); PROP((boil, T) => mapOver(T), { z: 'over' });
  ACT(mapAct);
  W(.6); // she looks at it all, before the pen comes to you

  // ---- [GATE: route] ----
  const g = GATE({ id: 'route', kind: 'route', targets: [{ id: 'start', box: [104, 330, 166, 394] }, { id: 'map', box: MAPBOX }], places: PLACES, penAt: [210, 462],
    aside: null, aside2: null, timeout: 20, // no note: the pen lies there by the map, and if you leave it, she draws the way herself
    asideAt: [186, 242], arrow: false, save: 'routeStroke', settle: 1.3, // (on the empty lines over the map.) the map's music waits with you (it thins down on its own)
    auto(g, res) { if (ONCE('c211')) SPEAK('c211'); W(.3); const P = cat(AUTO, 3); S('route', P, pg({ speed: .8, gap: .3, wob: 2.2 })); // fine. wing place first.
      res.hits = ['map']; res.target = 'map'; res.places = ['house', 'canal', 'wing', 'pond']; res.path = [P.map(v => Math.round(v))]; res.auto = P; },
    react: { timeout: () => {}, _: res => { C.strays = res.strays; } },
    then: res => afterRoute(res) });
  C.gate = g; g.tries = TRIES; g.kp = { S: [resample(cat(TRIES.wing, 3), 2.4)], s: 0, i: 0 }; // the keyboard pen's route (hold space): the wing place, the pond
} });

// ---------- after the route ----------
function afterRoute(res) { const A = DRAWN[PAGES_MAP].A, tOpen = T;
  SET('routePlaces', res.places.filter(p => p !== 'house'));
  if (res.places.includes('deans') && ONCE('c210')) { W(.3); SPEAK('c210'); W(.3); } // i said NO NO NO. (your line went past dean's. only here, and only once)
  // the way she walks: the line she was already walking (or hers, if she drew it)
  const auto = !!res.auto, path = auto ? mkPath([BEA0[0], BEA0[1], ...res.auto]) : mkPath(liveRoute(C.gate).P), d0 = auto ? 0 : Math.min(WK.d, path.L);
  C.path = path; const dG = path.L < 12 ? path.L : clamp(Math.max(.45 * path.L, d0 + 10), 0, path.L), tw = auto ? TEND + .2 : Math.max(tOpen + .5, TEND);
  // she takes her time: at each place she passes she stops and has a look at it
  const segs = [], stops = [], had = {}; for (const pl of PLACES) { if (pl.id === 'house' || had[pl.id]) continue; const c = [(pl.box[0] + pl.box[2]) / 2, (pl.box[1] + pl.box[3]) / 2], d = nearD(path, c[0], c[1], d0, dG), q = pAt(path, d);
    if (Math.hypot(q[0] - c[0], q[1] - c[1]) < 70 && d > d0 + 10 && d < dG - 6) { had[pl.id] = 1; stops.push({ d, c }); } }
  stops.sort((a, b) => a.d - b.d); let tt = tw, dd = d0;
  for (const st of stops) { const t1 = tt + (st.d - dd) / VW; segs.push({ t0: tt, t1, d0: dd, d1: st.d }, { t0: t1, t1: t1 + 1.4, d0: st.d, d1: st.d, look: st.c }); tt = t1 + 1.4; dd = st.d; }
  segs.push({ t0: tt, t1: tt + Math.max(.01, dG - dd) / VW, d0: dd, d1: dG });
  C.walk = { t0: tw, t1: segs[segs.length - 1].t1, d0, d1: dG, segs }; W(Math.max(0, C.walk.t1 + .5 - TEND));
  // where she stops, and where her glass will be when she holds it up
  const B = offRoof(pAt(path, dG)), a = pAt(path, dG - 9), c = pAt(path, dG + 9), flip = Math.abs(c[0] - a[0]) > 5 ? (c[0] > a[0] ? 1 : -1) : (path.L > 12 ? WK.flip : 1); C.flip = flip; C.pos = [B[0], B[1]];
  { const q = Object.assign(base(0), { x: (B[0] - A.x) / A.s, y: (B[1] - A.y) / A.s, flip, armR: UPARM }), R = rig(q); C.gl = glassAt([A.x + R.hand[0] * A.s, A.y + R.hand[1] * A.s], flip, true); }
  { const ch = makeChase([C.gl.c[0], B[1] - 8]); C.tr = ch.tr; C.m = ch.m; }
  NOSKIP(() => {
    C.tUp = TEND; W(1.6);                                                        // she holds it up and has a proper look
    C.tApp = TEND; W(1.9);                                                       // ...and he's on it. he sits there. so does she
    SPEAK('c206'); W(1.5);                                                       // ...i didn't draw that.
    C.tLeap = TEND; MUSIC('chase');                                              // he goes, and the music goes after him
    chase(); W(.05);
  });
  MUSIC('cut');                                                                  // he's sitting there. dead stop. her pen comes away
  W(1.9); MARKSAY('c207', "...he's on the bus.", 62, 658, 1.42); W(1.5);         // the big line, in marker, under the town (a blank line above it)
  SAY('c208', ['the drawing is on the bus.'], 62, 690, 23); W(1.1);              // slower, as it sinks in
  WRITE('(bus station', 302, 620, 16); WRITE('— check?)', 310, 638, 16); W(.6);  // by the bus station (the timetable covers this later)
  SAY('c209', ['this means nothing. i drew a bus.'], 62, 722, 17, { col: LEAD }); // in pencil, underneath
  W(2.5);                                                                        // the beat: the music at its cut, nothing moves, and he sits there
  afternoon();
}

// ---------- the afternoon, on the same sheet: you ring places, she goes and looks ----------
const LINES = [[62, 146], [62, 178], [62, 210], [62, 242], [62, 274]];      // where the afternoon's writing goes: the five lines under its heading, over the map (nothing on the streets)
const garyLook = p => { if (!C.sit) return; LIZARD.at(C.sit[0], C.sit[1], Math.atan2(p[1] - C.sit[1], p[0] - C.sit[0]), { stay: 1, scale: GSC }); }; // he turns on the bus roof to look at p
const pieceTo = (P, u, v) => P.at(u, v);
// ---------- the afternoon search as toys: lift the takeout box's lid, rub the pond's ice, peel the timetable (round 3, director §3.2) ----------
// the three things she puts on the map for it, as the afternoon starts. each is a toy; CANAL and DEAN'S are touchable too, and she won't
const BOX = { front: [58, 588, 132, 620], lid: [58, 588, 132, 588, 146, 560, 72, 560] };              // the takeout box by the wing place: its front, and its lid (a flap, hinged at the back)
const ICE = [174, 550, 246, 602];                                                                   // the pond's ice: where you rub
const TT = { x: 298, y: 598, w: 84, h: 78, rot: .035 };                                              // the timetable, taped by the bus station (departures on top; arrivals under it)
const ORDER = ['wing', 'pond', 'bus'];                                                              // the order she goes in when you leave it (the bus is always last)
const NOGO = { canal: [50, 416, 134, 438], deans: [280, 436, 356, 512] };                            // CANAL (NO) and DEAN'S (NO NO NO): their labels, to touch
// the frog under the ice, as raised marks for the rubbing (page units): body, eye, legs out
const FROG = (() => { const x = 196, y = 568, Q = []; Q.push(bez(x, y + 6, x + 4, y - 6, x + 24, y - 8, x + 34, y + 1, 10), bez(x + 34, y + 1, x + 36, y + 7, x + 28, y + 9, x, y + 6, 10), arc(x + 26, y - 1, 1.6, 1.6, 0, 360, 8),
  poly(x + 6, y + 7, x - 4, y + 12, x + 6, y + 13), poly(x + 28, y + 7, x + 38, y + 11, x + 28, y + 13), poly(x + 4, y + 1, x - 6, y - 4), poly(x + 30, y - 4, x + 40, y - 9)); return Q; })();
function searchSetup() { // she draws the box and the ice, and tapes up the timetable. quick: the afternoon is yours
  const I = (P, o) => S('ink', P, pg(Object.assign({ speed: 2.2, gap: .08, wob: .7 }, o)));
  { const [x0, y0, x1, y1] = BOX.front; I(poly(x0, y0, x1, y0, x1, y1, x0, y1, x0, y0)); I(poly(...BOX.lid, BOX.lid[0], BOX.lid[1])); I(poly(x1, y1, BOX.lid[4], y1 - 26, BOX.lid[4], BOX.lid[5]), { gap: .03 });
    C.boxLbl = WRITE('WINGS', x0 + 14, y0 + 21, 15, { cps: 20 }); }                                                                                       // a takeout box, shut
  for (let i = 0; i < 9; i++) { const u = ICE[0] + 6 + i * 7.6, v = ICE[1] + 8 + (i % 3) * 14; S('blue', line(u, v + 22, u + 12, v), pg({ speed: 3, gap: .02, wob: .4, w: .8 })); } // ice, hatched in the blue pen
  C.tt = PIECE({ x: TT.x, y: TT.y, w: TT.w, h: TT.h, rot: TT.rot, col: '#eaa890', tape: [[12, 2, -.5, 26], [72, 2, .5, 26]], print(c) { c.fillStyle = 'rgba(40,36,34,.85)'; c.fillRect(0, 0, 84, 14); c.fillStyle = '#eaa890'; c.font = 'bold 8px Arial, Helvetica, sans-serif'; c.fillText('HERE \u2192 MAINE', 7, 10);
    c.fillStyle = 'rgba(40,36,34,.85)'; c.font = '8px "Courier New", monospace'; [['', 'DEP', 'ARR'], ['SAT', '6:05A', '1:30P'], ['SUN', '6:05A', '1:30P'], ['MON', '7:20A', '2:45P']].forEach((r, i) => { const v = 27 + i * 14; c.fillText(r[0], 5, v); c.fillText(r[1], 29, v); c.fillText(r[2], 57, v); }); } }); // the wrong way: to maine
  W(.4); }
// what's under each, while you look
const underWing = c => { const [x0, y0, x1] = BOX.front, L = BOX.lid; c.fillStyle = 'rgba(40,30,22,.55)'; c.beginPath(); c.moveTo(L[0], L[1]); for (let i = 2; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); c.closePath(); c.fill(); // inside the box
  c.fillStyle = 'rgba(200,44,50,.55)'; for (let u = x0 + 8; u < x1 + 8; u += 9) c.fillRect(u, y0 - 22, 4, 18); c.strokeStyle = '#f3ead8'; c.lineWidth = 2.2; c.lineCap = 'round'; // the basket paper, and bones
  for (const [a, b, d, e] of [[84, 576, 100, 570], [104, 580, 118, 572], [92, 584, 110, 582]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.beginPath(); c.arc(a, b, 1.8, 0, TAU); c.arc(d, e, 1.8, 0, TAU); c.fillStyle = '#f3ead8'; c.fill(); } };
const underBus = c => { const at = (u, v) => [TT.x + u * Math.cos(TT.rot) - v * Math.sin(TT.rot), TT.y + u * Math.sin(TT.rot) + v * Math.cos(TT.rot)], o = at(0, 0); c.save(); c.translate(o[0], o[1]); c.rotate(TT.rot);
  c.fillStyle = '#f0b9a0'; c.fillRect(0, 0, TT.w, TT.h); c.fillStyle = 'rgba(40,36,34,.85)'; c.fillRect(0, 0, 84, 14); c.fillStyle = '#f0b9a0'; c.font = 'bold 8px Arial, Helvetica, sans-serif'; c.fillText('MAINE \u2192 HERE', 7, 10);
  c.fillStyle = 'rgba(40,36,34,.85)'; c.font = '8px "Courier New", monospace'; [['', 'DEP', 'ARR'], ['SAT', '8:15A', '4:40P'], ['SUN', '9:30A', '5:40P'], ['MON', '8:15A', '4:40P']].forEach((r, i) => { const v = 27 + i * 14; c.fillText(r[0], 5, v); c.fillText(r[1], 29, v); c.fillText(r[2], 57, v); }); c.restore(); }; // the way home: under it
// what she does when each is found (on the timeline, from where it was found)
const FOUND = {
  wing() { garyLook([96, 584]); W(.3); FIND.wing(); },                                               // the basket paper over the box, the fryer guy, c214
  pond() { garyLook([210, 576]); W(.4); SOUND('tap'); W(.5); SOUND('tap'); W(.6);                     // she knocks on the ice. nothing
    const ls = nextLine(2); WRITE("frozen. there's a wood frog under the ice.", ls[0][0], ls[0][1], 20); WRITE('not moving.', ls[1][0], ls[1][1], 20); W(.4);
    SAY('c215', [["that's normal.", 168, 446, -.03], ["that's what", 168, 462, -.03], ['they do.', 168, 478, -.03]], 0, 0, 16); },  // in the block over the pond, in pencil size
  bus() { garyLook([340, 636]); C.lookAt = { t0: TEND, t1: TEND + 60, p: [340, 636] }; C.gUp = [TEND + .2, TEND + 4.5]; W(.4);      // she holds her glass up to it
    const P = { at: (u, v) => [TT.x + u * Math.cos(TT.rot) - v * Math.sin(TT.rot), TT.y + u * Math.sin(TT.rot) + v * Math.cos(TT.rot)] };
    ONS(P, 'ink', arc(68, 52, 15, 8, -150, 230, 24), { speed: .9, gap: .1, wob: .5, w: .75 }); SPEAK('c216'); W(.5);                    // five forty.
    const ls = nextLine(1), l = ls ? ls[0] : [62, 274]; WRITE('(why)', l[0], l[1], 20); W(.6); WRITE("(because otis'll be on it.)", l[0] + measure('(why)', 20) + 14, l[1], 20); } };
// CANAL or DEAN'S: she slams the no, harder (once each), and turns her back on it
function slam(id) { const b = NOGO[id], L = id === 'deans' ? L_.deans2 : L_.canal, col = id === 'canal' ? BLUE : INK;
  if (L) { WRITE(L.s, L.x + .7, L.y + .4, L.size, { col, cps: 30 }); W(.1); }                                    // the no, gone over again, harder
  S('ink', poly(b[0] + 2, b[3] + 2, b[2] - 2, b[3] + 1), pg({ speed: 3, gap: .05, wob: .4, w: 1.8 })); S('ink', poly(b[0] + 4, b[3] + 5, b[2] - 6, b[3] + 4), pg({ speed: 3.4, gap: .02, wob: .5, w: 1.5 })); // and underlined, twice, hard
  C.backTo = { t0: TEND - .2, t1: TEND + 60, p: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] }; garyLook([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
  if (ONCE('c210')) { W(.2); SPEAK('c210'); }                                                                       // i said NO NO NO.
  const r = FLAG('searchRefused', []).slice(); if (!r.includes(id)) { r.push(id); SET('searchRefused', r); } }
function afternoon() {
  C.looks = 0; C.searched = []; C.ln = 0; C.walks = [{ t0: TEND, t1: TEND, pa: mkPath([C.pos[0], C.pos[1], C.pos[0] + .5, C.pos[1]]) }];
  // gary stays on the bus all afternoon: facing her, blinking now and then, turning to look at whatever you play with
  WRITE('afternoon. the real search.', 62, 114, 23); W(.9);
  searchSetup();
  const toys = [LIFT.make({ poly: BOX.lid, hinge: [72, 560, 146, 560], front: c => { c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); const L = BOX.lid; c.moveTo(L[0], L[1]); for (let i = 2; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); c.closePath(); c.stroke(); } }, { id: 'wing', under: underWing }),
    RUB.make(ICE, { id: 'pond', reveal: FROG }),
    PEEL.make(C.tt, { id: 'bus', corner: 'br', under: underBus })];
  TOYS(toys, { extra: [{ id: 'canal', box: NOGO.canal }, { id: 'deans', box: NOGO.deans }], idle: 8, order: ORDER,
    onThing(id, res) { if (res.kind === 'extra') return slam(id);
      if (res.auto && id === 'wing' && ONCE('c211')) { SPEAK('c211'); W(.2); }          // fine. wing place first.
      walkTo(id); FOUND[id](); W(.8); garyLook(C.pos); },                           // and gary looks back to her
    then: () => endDay() }); }
// she walks there along the streets (the doodle her), and looks
function walkTo(id) { C.backTo = null; const to = SPOTS[id].at, pa = roadPath(C.pos, to), dur = clamp(pa.L / 100, 1.4, 4); W(.3);
  C.walks.push({ t0: TEND, t1: TEND + dur, pa }); W(dur + .3); C.pos = to.slice(); C.lookAt = { t0: TEND - .1, t1: TEND + 60, p: SPOTS[id].anchors[0] };
  C.searched.push(id); SET('searchPlaces', C.searched.slice()); C.looks++; }
function nextLine(n) { const i = C.ln; if (i + n > LINES.length) return null; C.ln += n; return LINES.slice(i, i + n); }
const FIND = {
  // the wing place: a sheet of their basket paper, and the fryer guy on it (enormous, a paper hat), shaking his head
  wing() { const P = PIECE({ x: 54, y: 546, w: 90, h: 76, rot: -.04, col: '#f6eedb', torn: 'top', tape: [[45, 1, .05, 40]], print(c) { c.fillStyle = 'rgba(200,44,50,.5)'; for (let u = 0; u < 100; u += 16) c.fillRect(u, -4, 8, 90); for (let v = 4; v < 90; v += 16) c.fillRect(0, v, 100, 8);
      c.fillStyle = 'rgba(160,120,40,.14)'; c.beginPath(); c.ellipse(62, 54, 15, 11, .4, 0, TAU); c.fill(); } });
    const I = (Q, o) => ONS(P, 'ink', Q, Object.assign({ speed: 1.5, gap: .06, wob: .7 }, o));
    I(poly(30, 30, 33, 14, 45, 9, 57, 14, 60, 30)); I(line(32, 30, 58, 30));                       // the hat
    const head = arc(45, 42, 12, 11, 0, 360, 20); I(head); I(poly(41, 40, 41.5, 41)); I(poly(49, 40, 49.5, 41)); I(line(41, 47, 49, 47), { w: .7 }); // him: flat
    I(bez(22, 76, 24, 58, 34, 54, 45, 54, 10)); I(bez(45, 54, 56, 54, 66, 58, 68, 76, 10));        // shoulders, filling the paper
    W(.3);
    const ls = nextLine(2); SAY('c214', [["the guy said he's seen a lot of things", ...ls[0]], ['in that fryer. not a lizard.', ...ls[1]]], 62, 210, 20); },
  // the pond: a corner torn off her own page, with the pond on it: blue ice, and a wood frog under it, not moving. she knocks on the ice
  pond() { const P = PIECE({ x: 158, y: 412, w: 104, h: 98, rot: .03, col: '#f1dfbf', torn: 'top', rule: 'rgba(150,125,90,.5)', gap: 32, top: 26, tape: [[52, 1, -.04, 40]] });
    for (const [a, b, v] of [[12, 46, 14], [38, 82, 20], [8, 34, 46], [52, 88, 48]]) ONS(P, 'blue', line(a, v, b, v - 1.2), { speed: 1.6, gap: .05, wob: .4, w: .8 }); // the ice
    const I = Q => ONS(P, 'ink', Q, { speed: 1.4, gap: .05, wob: .6, w: .7 });
    I(bez(30, 36, 34, 24, 54, 22, 64, 31, 10)); I(bez(64, 31, 66, 37, 58, 39, 30, 36, 10)); I(arc(56, 29, 1.3, 1.3, 0, 360, 8));
    I(poly(36, 37, 26, 42, 36, 43)); I(poly(58, 37, 68, 41, 58, 43));                              // legs out
    W(.3); SOUND('tap'); W(.5); SOUND('tap'); W(.7);                                               // she knocks. nothing
    const ls = nextLine(2); WRITE("frozen. there's a wood frog under the ice.", ls[0][0], ls[0][1], 20); WRITE('not moving.', ls[1][0], ls[1][1], 20); W(.4);
    const at = (u, v) => [...pieceTo(P, u, v), P.rot]; SAY('c215', [["that's normal.", ...at(8, 66)], ["that's what", ...at(8, 80)], ['they do.', ...at(8, 94)]], 0, 0, 16); },
  // the bus station: the timetable off the rack, MAINE → HERE. she rings sunday's arrival
  bus() { garyLook([340, 636]); W(.2); const P = PIECE({ x: 298, y: 598, w: 84, h: 78, rot: .035, col: '#eaa890', tape: [[12, 2, -.5, 26], [72, 2, .5, 26]], print(c) { c.fillStyle = 'rgba(40,36,34,.85)'; c.fillRect(0, 0, 84, 14); c.fillStyle = '#eaa890'; c.font = 'bold 8px Arial, Helvetica, sans-serif'; c.fillText('MAINE \u2192 HERE', 7, 10);
      c.fillStyle = 'rgba(40,36,34,.85)'; c.font = '8px "Courier New", monospace'; [['', 'DEP', 'ARR'], ['SAT', '8:15A', '4:40P'], ['SUN', '9:30A', '5:40P'], ['MON', '8:15A', '4:40P']].forEach((r, i) => { const v = 27 + i * 14; c.fillText(r[0], 5, v); c.fillText(r[1], 29, v); c.fillText(r[2], 57, v); }); } });
    C.lookAt = { t0: TEND, t1: TEND + 60, p: [340, 636] }; C.gUp = [TEND + .2, TEND + 4.5]; // she holds her magnifying glass up to it
    W(.4); ONS(P, 'ink', arc(68, 52, 15, 8, -150, 230, 24), { speed: .9, gap: .1, wob: .5, w: .75 }); SPEAK('c216'); W(.5); // five forty.
    const ls = nextLine(1), l = ls ? ls[0] : [62, 274]; WRITE('(why)', l[0], l[1], 20); W(.6); WRITE("(because otis'll be on it.)", l[0] + measure('(why)', 20) + 14, l[1], 20); },
  otis() { W(1.2); const ls = nextLine(1); const l = ls ? ls[0] : [62, 274]; WRITE('(empty. i knew that. i just wanted to look.)', l[0], l[1], 16); },
  house() { W(1.2); const ls = nextLine(1); const l = ls ? ls[0] : [62, 274]; WRITE('(looked. 40 times.)', l[0], l[1], 16); } };

// ---------- 8pm, and the end of the slice ----------
function endDay() {
  W(2); if (C.sit) LIZARD.path([C.sit[0], C.sit[1], C.sit[0] + 30, C.sit[1] + 4, 412, C.sit[1] + 10], 1.1, { scale: GSC }); // only now does he go: off the bus and off the edge as the page turns
  TURN(); LIZARD.gone(); // the map is never crumpled: it turns over like a leaf (chapters 7 and 8 come back to it)
  W(.4); MUSIC('close');                                                         // (a soft held chord, through the turns, till the book shuts)
  WRITE('8pm.', 62, 114, 23); W(.5); WRITE("maybe maine doesn't have phones.", 62, 146, 23); W(.8);
  // the kitchen phone on the wall, seen from the hallway, small: the doorway, the phone and its cord, the answering machine on the counter. she never moves
  { const F = (P, o) => S('fine', P, pg(Object.assign({ speed: 1.5, gap: .06, wob: 1 }, o))), I = (P, o) => S('ink', P, pg(Object.assign({ speed: 1.4, gap: .08, wob: .9 }, o)));
    I(poly(104, 352, 104, 186, 250, 182, 252, 352), { gap: .3 }); F(line(104, 304, 252, 302)); F(line(104, 312, 252, 310), { w: .6 }); // the doorway, and the counter through it
    F(rr(196, 204, 28, 50, 4)); I(rr(199, 200, 10, 44, 4)); F(line(212, 214, 220, 214)); F(line(212, 222, 220, 222)); F(line(212, 230, 220, 230)); // the phone on the wall, its handset
    { const Q = []; for (let i = 0; i <= 40; i++) { const t = i / 40; Q.push(204 + Math.sin(t * 38) * 3 + t * 6, 244 + t * 46); } F(Q, { w: .6 }); }  // its cord, curled
    F(rr(118, 284, 54, 20, 3)); for (let i = 0; i < 4; i++) F(line(124 + i * 5, 290, 124 + i * 5, 299), { w: .5, gap: .02 }); F(rr(150, 289, 14, 7, 1), { w: .6 });
    F(arc(167, 289, 1.6, 1.6, 0, 360, 8), { wob: .2, w: .7 });                  // the machine, its speaker, its tape, and its little light (off: she only has black and blue)
    W(.5); HOVER(300, 520, .8, { travel: .6 });                                   // the pen down, off the drawing. it stays there
    // three rings (marks that stay, round the phone). placeholder SFX: 'buzz' until the sound owner's phone bell lands
    for (let r = 0; r < 3; r++) { SOUND('buzz');                                  // PLACEHOLDER SFX: the phone bell
      const k = 6 + r * 6; S('pencil', arc(210, 228, 22 + k, 30 + k, -50, 40, 8), pg({ speed: 3, gap: .02, wob: .6 })); S('pencil', arc(210, 228, 22 + k, 30 + k, 140, 230, 8), pg({ speed: 3, gap: .02, wob: .6 })); W(1.5); }
    SOUND('tap'); W(.5);                                                          // PLACEHOLDER: the machine's click
    // the greeting, mom's voice, as words out of the speaker (unvoiced)
    for (const [u, v] of [[176, 288], [182, 286], [188, 284]]) F(arc(u, v + 6, 4 + (u - 176), 8 + (u - 176) * .8, -60, 60, 6), { w: .5, gap: .03 });
    [["hi! you've reached", 262, 236], ['the pooles!', 262, 256], ["we're new!", 262, 276], ['leave a message!', 262, 296]].forEach(([q, u, v], i) => { WRITE(q, u, v, 15, { cps: 14 }); W(i < 3 ? .25 : .5); });
    SOUND('tap'); WRITE('beep.', 150, 330, 14, { col: LEAD, cps: 10 }); W(1.6);   // PLACEHOLDER SFX: the machine's beep. then nothing: nobody says anything
    SOUND('tap'); W(.4);                                                          // PLACEHOLDER SFX: the caller hangs up (click)
    SOUND('buzz'); S('pencil', line(176, 344, 246, 344), pg({ speed: 1, gap: .1, wob: .3, w: .6 })); W(1.4); // PLACEHOLDER SFX ('buzz'): the dial tone. drawn as a flat line
    WRITE("(i'm not picking up.)", 62, 434, 20, { col: LEAD }); W(1.6); } // the last line, in pencil
  W(.4);
  if (CHAPTERS[CHAPTERS.length - 1].id === 'ch2') return CONTENTS_END(contents, { wait: .6 }); // the slice ends with the book open on its contents page
  END_CHAPTER({ wait: 1.2 });
}
// the contents page, inside the front: the break, day by day. friday, saturday and sunday ticked, a ribbon at monday. no voice.
// registered here, at the top of the file, so a reload opens the book on it. it reads SAVE (what's been read), not FLAGS
const DAYS = [['fri', 'fri (before)', 'prologue'], ['sat', 'sat', 'ch1'], ['sun', 'sun', 'ch2'], ['mon', 'mon'], ['tue', 'tue'], ['wed', 'wed'], ['thu', 'thu'], ['fri2', 'fri'], ['sat2', 'sat'], ['sun2', 'sun — 6pm']];
let NOT_YET = 0, BZ = 0;
function contents() {
  BZ = 0; const first = !SAVE.contents, rowY = i => 226 + (i % 5) * 64, colX = i => i < 5 ? 78 : 228, tgt = [], tick = (x, y, o) => S('ink', poly(x - 16, y - 9, x - 10, y - 2, x - 1, y - 18), pg(o));
  WRITE('FEBRUARY BREAK. 9 DAYS. 1 LIZARD.', 62, 146, 23, { cps: 80 });
  DAYS.forEach(([id, s, ch], i) => { const x = colX(i), y = rowY(i); WRITE(s, x, y, 23, { cps: 80 }); tgt.push({ id, box: [x - 18, y - 30, x + 122, y + 14], ch: ch && CHAP[ch] ? ch : null });
    if (ch && (id !== 'sun' || !first)) tick(x, y, { speed: 4, gap: .02, wob: .4 }); });
  if (first) { W(.8); tick(colX(2), rowY(2), { speed: 1.2, gap: .2, wob: .6 }); W(.6); } // sunday, ticked now
  // the ribbon, across monday: a real thing lying in the book (it has a shadow)
  { const y = rowY(3) + 9, t0 = TEND, dur = .45; SOUND('paper'); TEND += dur; PROP((boil, T) => { const k0 = clamp((T - t0) / dur, 0, 1); if (k0 <= 0) return; // put down on twos, like the taped pieces
    const n = 5, k = Math.min(1, Math.ceil(k0 * n) / n), q = k - 1, e = 1 + 2.7 * q * q * q + 1.7 * q * q, A = ribbonArt(); ctx.save(); ctx.translate(0, y - (1 - e) * 8); ctx.rotate((1 - e) * .03);
    ctx.drawImage(A.c, -A.M, -A.M, A.c.width / A.sc, A.c.height / A.sc); ctx.restore(); }, { z: 'over' }); }
  W(.4); HOVER(330, 500, .6, { travel: .5 }); W(.4); contentsGate(tgt); // the pen rests in the empty right-hand third, off the words
}
// the ribbon, cut by hand from a length of red grosgrain: its edges a little uneven, a v cut into its end, its one shadow a smudge (no blur). made once at this scale
let RIBA = null;
function ribbonArt() { const sc = DPR * LAY.s, M = 8; if (RIBA && RIBA.sc === sc) return RIBA; const r = rng(3071), c = document.createElement('canvas'); c.width = Math.ceil((240 + 2 * M) * sc); c.height = Math.ceil((10 + 2 * M) * sc);
  const x = c.getContext('2d'); x.setTransform(sc, 0, 0, sc, M * sc, M * sc);
  const top = [], bot = []; for (let u = 30; u <= 206; u += 11) { top.push([u, -4 + (r() - .5) * .7 + (u - 30) * .006]); bot.push([u, 4 + (r() - .5) * .7 - (u - 30) * .004]); }
  const E = top.concat([[206, -3.2], [197 + r(), .6], [206, 4.4]], bot.reverse(), [[30.6, 4.2], [29.4, 1], [30.2, -3.8]]);  // the v, and a slightly crooked cut at the binding end
  smudge(x, [[30, 4.2, 206, 4.4, .25, .7, 0, 1], [206, -3.2, 206, 4.4, .6, .9, 1, 0]], { seed: 77, n: 150, out: 2.6 });
  x.save(); x.beginPath(); x.moveTo(E[0][0], E[0][1]); for (const p of E) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = '#8e2430'; x.fill(); x.clip();
  x.strokeStyle = 'rgba(40,8,12,.16)'; x.lineWidth = .5; for (let v = -3.4; v < 4.5; v += 1.3) { x.beginPath(); x.moveTo(28, v); x.lineTo(208, v + (r() - .5) * .3); x.stroke(); } // the grosgrain's ribs
  x.strokeStyle = 'rgba(255,220,210,.12)'; x.lineWidth = .9; handPath(x, [30, -2.6, 206, -2.2], r, .3); // a little light along its top
  grainOn(x, 26, -6, 186, 12, .14, 31); x.restore();
  x.strokeStyle = 'rgba(60,10,16,.35)'; x.lineWidth = .4; for (let i = 0; i < 6; i++) { const u = 200 + r() * 5; x.beginPath(); x.moveTo(u, 3 + r()); x.lineTo(u + 1.5, 5 + r()); x.stroke(); } // a few frayed threads at the cut
  return RIBA = { c, sc, M }; }
CONTENTS(contents);
function contentsGate(tgt) { const order = ['sun', 'sat', 'fri', 'mon', 'tue', 'wed', 'thu', 'fri2', 'sat2', 'sun2'].map(id => tgt.find(t => t.id === id));
  GATE({ id: 'contents', contents: 1, kind: 'mark', pen: false, taps: true, targets: order.map(t => ({ id: t.id, box: t.box })), aside: null, aside2: null, timeout: 1e9, help: false, waitMusic: null, arrow: false,
    draw(g, now) { if (!BZ && now - g.since > 6000) { BZ = 1; try { buzzPulse(0, .3); } catch (_) {} } // PLACEHOLDER SFX: one faint ring, far off (the sound owner's bell, quiet), in place of this buzz
    if (!g.faded && now - g.since > 20000) { g.faded = 1; try { musicFadeOut(4); } catch (_) {} } }, // one more buzz, faint, under the held chord. then the note goes to the room // the one held note goes, after a while, to the room
    auto() {}, then(res) { const t = order.find(o => o.id === res.target);
      if (t && t.ch) return REPLAY(t.ch);                                        // a ticked day: read it again
      if (!NOT_YET) { NOT_YET = 1; const m = order.find(o => o.id === 'mon').box; NOTE('(not yet.)', m[0] + 70, m[3] + 22, { size: 20, rot: -.03 }); W(.8); } // beside mon, once
      contentsGate(tgt); } }); }
})();
