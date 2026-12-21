// Bea's rig and the pen helpers, copied from src/game.html for the prototypes, then redesigned here (art director, round 2):
// a bigger head, brows, alternate stripes doubled, ponytail strands, sleeves pulled over her hands.

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(n) { n = Math.imul(n ^ 61 ^ (n >>> 16), 9); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }

const PAPER = '#ecd6b3', INK = '#1d1a19', GRAPHITE = '#93836f', RED = '#cf3840', RULE = '#b9a283';
const FONT = '"Nanum Pen Script","Bradley Hand","Comic Sans MS",cursive';
const PW = 390, PH = 780; // the page, in design units. it is scaled to fit the screen.
const RM = false;

// ---------- geometry helpers: everything returns a flat [x,y,x,y...] list ----------
const line = (x1, y1, x2, y2) => [x1, y1, x2, y2];
function bez(x0, y0, x1, y1, x2, y2, x3, y3, n) { const o = []; n = n || 18; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); } return o; }
function arc(cx, cy, rx, ry, a0, a1, n) { const o = []; n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * (rx + ry) / 14)); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return o; }
const join = (...p) => { const o = []; for (const a of p) { if (o.length && Math.hypot(o[o.length - 2] - a[0], o[o.length - 1] - a[1]) < .01) o.push(...a.slice(2)); else o.push(...a); } return o; };
const poly = (...p) => p;
// colouring in: one continuous back-and-forth scribble across a shape, the way you fill something with a pen
function hatch(P, gap, ang, seed, mess) { mess = mess == null ? 1.5 : mess;
  const r = rng(seed || 1), ca = Math.cos(ang), sa = Math.sin(ang), Q = [];
  for (let i = 0; i < P.length; i += 2) Q.push(P[i] * ca + P[i + 1] * sa, -P[i] * sa + P[i + 1] * ca); // rotate so scanlines are horizontal
  let y0 = 1e9, y1 = -1e9; for (let i = 1; i < Q.length; i += 2) { y0 = Math.min(y0, Q[i]); y1 = Math.max(y1, Q[i]); }
  const o = []; let flip = false;
  for (let y = y0 + gap * .5; y < y1; y += gap * (mess > 2 ? .45 + r() * 1.2 : .8 + r() * .4)) {
    const xs = []; for (let i = 0, n = Q.length / 2; i < n; i++) { const ax = Q[i * 2], ay = Q[i * 2 + 1], bx = Q[((i + 1) % n) * 2], by = Q[((i + 1) % n) * 2 + 1]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }
    if (xs.length < 2) continue; xs.sort((a, b) => a - b);
    let xa = xs[0] + (r() - .7) * mess, xb = xs[xs.length - 1] + (r() - .3) * mess; y += (r() - .5) * mess * .3; if (flip) [xa, xb] = [xb, xa]; flip = !flip;
    for (const x of [xa, xb]) o.push(x * ca - y * sa, x * sa + y * ca);
  }
  return o;
}
// nobody draws a straight line. this bends a path the way a hand does: slow lumps, never the same twice, ends that overshoot.
function wob(P, amt, seed, tidy) {
  const r = rng(seed), Q = resample(P, 4), ph = [r() * 9, r() * 9, r() * 9, r() * 9], f1 = .035 + r() * .03, f2 = .09 + r() * .05; let d = 0;
  const o = []; for (let i = 0; i < Q.length; i += 2) { if (i) d += Math.hypot(Q[i] - Q[i - 2], Q[i + 1] - Q[i - 1]); o.push(Q[i] + amt * (Math.sin(d * f1 + ph[0]) + .5 * Math.sin(d * f2 + ph[1])), Q[i + 1] + amt * (Math.sin(d * f1 * 1.1 + ph[2]) + .5 * Math.sin(d * f2 * .9 + ph[3]))); }
  const n = o.length; if (!tidy && n >= 4 && d > 14) { const dx = o[n - 2] - o[n - 4], dy = o[n - 1] - o[n - 3], l = Math.hypot(dx, dy) || 1, e = 1.5 + r() * 4; o.push(o[n - 2] + dx / l * e, o[n - 1] + dy / l * e); }
  return o;
}
// a tangle: the pen going round and round without thinking
function loops(cx, cy, rx, ry, turns, seed) { const r = rng(seed), o = [], n = Math.ceil(turns * 14), p1 = r() * 6, p2 = r() * 6; for (let i = 0; i <= n; i++) { const a = i / 14 * TAU, k = .45 + .55 * Math.abs(Math.sin(a * .37 + p1)); o.push(cx + Math.cos(a + Math.sin(a * .21 + p2)) * rx * k + (r() - .5) * rx * .25, cy + Math.sin(a) * ry * k + (r() - .5) * ry * .25); } return o; }
// evenly spaced points along a path, with the corners softened: this is what gets drawn
function resample(P, step) {
  const o = [P[0], P[1]]; let px = P[0], py = P[1], need = step;
  for (let i = 2; i < P.length; i += 2) {
    let dx = P[i] - px, dy = P[i + 1] - py, d = Math.hypot(dx, dy);
    while (d >= need) { px += dx / d * need; py += dy / d * need; o.push(px, py); dx = P[i] - px; dy = P[i + 1] - py; d = Math.hypot(dx, dy); need = step; }
    need -= d; px = P[i]; py = P[i + 1];
  }
  o.push(P[P.length - 2], P[P.length - 1]); return o;
}

// ---------- bea ----------
// drawn in her own space: feet at (0,0), up is negative. about 213 units tall, and half of that is leg.
// this is how she draws herself: a ponytail, glasses too big for her face, a long striped top,
// black jeans that go on forever, big trainers. and, later, her own personal rain cloud.
const mir = P => P.map((v, i) => i % 2 ? v : -v);
// she is a puppet made of pen lines: the same handful of strokes every frame, re-posed. that's what lets the drawing get up and walk.
// rig(q) returns her strokes for a pose, in drawing order. feet at (0,0), up is negative, about 156 tall.
const sm = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// a soft closed shape (or open curve) through a few points: how you'd draw a bean
function smooth(p, closed) { const n = p.length / 2, o = [], q = (ax, ay, cx, cy, bx, by) => { for (let k = 0; k < 6; k++) { const t = k / 6, u = 1 - t; o.push(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by); } };
  if (closed) { for (let i = 0; i < n; i++) { const h = (i + n - 1) % n, j = (i + 1) % n; q((p[2 * h] + p[2 * i]) / 2, (p[2 * h + 1] + p[2 * i + 1]) / 2, p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * j]) / 2, (p[2 * i + 1] + p[2 * j + 1]) / 2); } o.push(o[0], o[1]); }
  else { o.push(p[0], p[1]); for (let i = 1; i < n - 1; i++) q(i === 1 ? p[0] : (p[2 * i - 2] + p[2 * i]) / 2, i === 1 ? p[1] : (p[2 * i - 1] + p[2 * i + 1]) / 2, p[2 * i], p[2 * i + 1], i === n - 2 ? p[2 * n - 2] : (p[2 * i] + p[2 * i + 2]) / 2, i === n - 2 ? p[2 * n - 1] : (p[2 * i + 1] + p[2 * i + 3]) / 2); o.push(p[2 * n - 2], p[2 * n - 1]); }
  return o; }
// she is turned a little to her left (our right): all leg, a long neck, a head pushed out in front, a back like a question mark. a beanpole.
// each stroke has a z: the order the pen draws things is not the order they sit on top of each other.
const HIP = -104, LEG = 96, SHY = -156, NK0 = -126, NKY = -169, HK = 1.15, ARM = 27, SHX = [3.5, -6]; // hips, leg, shoulders (far one, near one), and where her head sits on her neck
const rot = (P, a, ox, oy) => { const c = Math.cos(a), s = Math.sin(a), o = []; for (let i = 0; i < P.length; i += 2) { const x = P[i] - ox, y = P[i + 1] - oy; o.push(ox + x * c - y * s, oy + x * s + y * c); } return o; };
const sleeve = (C, hw) => { const n = C.length / 2, L = [], R = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = C[2 * b] - C[2 * a], dy = C[2 * b + 1] - C[2 * a + 1], d = Math.hypot(dx, dy) || 1; L.push(C[2 * i] - dy / d * hw, C[2 * i + 1] + dx / d * hw); R.unshift(C[2 * i + 1] - dx / d * hw); R.unshift(C[2 * i] + dy / d * hw); } return L.concat(R, [L[0], L[1]]); }; // a sleeve, not a stick: two edges around the arm's line
const TORSO = join(bez(-7, -158, -13, -146, -12, -122, -8.5, -102, 14), line(-8.5, -102, 10, -101), bez(10, -101, 12, -120, 10.5, -140, 4.5, -158, 14), bez(4.5, -158, 0, -160.5, -4, -160.5, -7, -158, 6)); // a long narrow top, with shoulders
const spanAt = (P, y) => { let a = 1e9, b = -1e9; for (let i = 0; i + 3 < P.length; i += 2) { const y0 = P[i + 1], y1 = P[i + 3]; if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) { const x = P[i] + (y - y0) / (y1 - y0) * (P[i + 2] - P[i]); a = Math.min(a, x); b = Math.max(b, x); } } return [a, b]; };
const STRIPES = [-149, -141, -133, -125, -117, -109].map(y => { const [l, r] = spanAt(TORSO, y); return bez(l, y, l + 5, y + 1.8, r - 5, y + 1.8, r, y - .4, 8); });
// the two angles that put a hand on a point (in her space). the elbow hangs below the line, like an elbow.
function reach(tx, ty, far) { const sg = far ? -1 : 1, u = sg * (tx - SHX[far ? 0 : 1]), v = ty - SHY, D = Math.min(ARM * 2 - .5, Math.hypot(u, v)), phi = Math.atan2(u, v), b = Math.acos(D / (ARM * 2)); return far ? [phi + b, -2 * b] : [phi - b, 2 * b]; }
const lerpA = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const PUSH = reach(22, -181), CHIN = reach(13, -168), SELF = reach(8, -138), FACE = reach(17, -184), TOP = reach(13, -199); // glasses, chin, chest, face, the top of her head
const PERCH = [-4.5, -15.3, -.3]; // where her glasses end up when they're not on her nose
// her wings, as she draws them: a top edge, three fat feathers, and a line down the middle. the far one is the same wing, smaller, peeking out behind.
const WINGS = (() => { const edge = join(bez(0, 0, -8, -30, -42, -50, -68, -30, 16), bez(-68, -30, -67, -15, -57, -10, -50, -15, 8), bez(-50, -15, -50, -1, -40, 3, -34, -3, 8), bez(-34, -3, -34, 9, -24, 12, -18, 6, 8), bez(-18, 6, -11, 9, -4, 7, 0, 0, 6)), bone = bez(-10, -7, -26, -24, -44, -30, -58, -25, 10);
  return [{ P: edge, pen: 'ink', fill: 1, t0: 0, t1: .4 }, { P: bone, pen: 'fine', t0: .41, t1: .5 }, { P: edge, pen: 'ink', fill: 1, t0: .57, t1: .9 }, { P: bone, pen: 'fine', t0: .91, t1: 1 }]; })();
function wingP(k, fl) { const far = k > 1, ax = far ? -5 : -9, ay = far ? -150 : -146, sc = far ? .86 : 1, sq = 1 - .25 * Math.max(0, -fl); return rot(WINGS[k].P.map((v, i) => i % 2 ? v * sc * sq + ay : v * sc + ax), (far ? .34 : 0) + fl * (far ? .6 : .7), ax, ay); } // fl: 1 is up, -1 is down
function wingTip(wn) { let tip = null; WINGS.forEach((w, k) => { const f = clamp((wn - w.t0) / (w.t1 - w.t0), 0, 1); if (f > 0 || !tip) { const P = wingP(k, 0), n = Math.max(1, Math.round(P.length / 2 * f)) * 2; tip = [P[n - 2], P[n - 1]]; } }); return tip; }
const penArm = (tip, front) => { const sx = SHX[1], dx = sx - tip[0], dy = SHY - tip[1], d = Math.hypot(dx, dy) || 1, k = Math.min(34, d - 3) / d, a = reach(tip[0] + dx * k, tip[1] + dy * k); if (front && a[0] < 0) a[0] += TAU; return a; }; // where her arm goes to put the pen's tip on a point
function rig(q, withHatch) {
  const out = [];
  let sink = q.hip; // when her knees bend, everything above them comes down too
  const place = P => { const R = rot(sink ? P.map((v, i) => i % 2 ? v + sink : v) : P, q.lean, 0, 0); for (let i = 0; i < R.length; i += 2) { R[i] = q.x + (q.flip || 1) * R[i]; R[i + 1] += q.y; } return R; };
  const hs = P => rot(P.map((v, i) => i % 2 ? NKY + (v - NK0) * HK - q.br : v * HK), q.head, 0, NKY);
  const B = (pen, P, o) => { const e = Object.assign({ pen, P: place(P) }, o); if (e.under) e.under = e.P; out.push(e); }, H = (pen, P, o) => B(pen, hs(P), o);
  const G = (pen, P, o) => { if (!q.gl) return H(pen, P, o); const c = hs([11, -149]); B(pen, rot(hs(P), q.gl[2], c[0], c[1]).map((v, i) => v + q.gl[i % 2]), o); }; // her glasses can leave her face
  const F = (put, P, seed, o) => { put('ink', P, o); const Q = put === H ? hs(P) : P; out.push({ pen: 'fill', poly: place(Q), P: withHatch ? place(hatch(Q, 1.9, 1.2, seed, 1)) : [0, 0, 1, 1], gap: .05, z: o.z }); }; // outline, then coloured in solid black
  // head: small, and out in front of her shoulders
  H('ink', arc(5, -151, 19, 22, -100, 262, 22), { gap: .4, under: true, z: 1 });
  F(H, smooth(poly(-13, -157, -9, -171, 8, -174.5, 23, -167, 27, -152, 18, -158, 7, -160, -1, -152, -8, -155, -13, -145), true), 11, { gap: .2, z: 2 });       // hair on top, a fringe across
  F(H, rot(smooth(poly(-17, -168, -26, -146, -26, -108, -21, -80, -14, -98, -11, -138, -8, -160), true), q.tail, -13, -162), 12, { gap: .15, z: -3 });                              // and a ponytail, all the way down her back
  H('fine', rot(bez(-15, -158, -21, -140, -22, -112, -19, -92, 10), q.tail, -13, -162), { gap: .03, z: -2.9 }); H('fine', rot(bez(-12, -158, -16, -140, -17, -118, -16, -100, 8), q.tail, -13, -162), { gap: .03, z: -2.9 });
  // a long neck, a long striped top on a bent back
  B('ink', line(-4.5, -156, -2, -176), { gap: .25, z: .5 }); B('ink', line(1.5, -156, 3.5, -176), { gap: .05, z: .5 });
  B('ink', TORSO, { under: true, z: 0 });
  STRIPES.forEach((P, i) => { B('fine', P, { gap: .06, speed: .8, z: .1 }); if (i % 2 === 0) B('fine', P.map((v, j) => j % 2 ? v + 2.6 : v), { gap: .03, speed: .8, z: .1 }); });
  // arms that hang from shoulders. the far one goes behind her, the near one in front.
  const arm = (far, a, z, gap) => { const sg = far ? -1 : 1, sx = SHX[far ? 0 : 1], ex = sx + sg * Math.sin(a[0]) * ARM, ey = SHY + Math.cos(a[0]) * ARM, dx = sg * Math.sin(a[0] + a[1]), dy = Math.cos(a[0] + a[1]), hx = ex + dx * ARM, hy = ey + dy * ARM;
    B('ink', sleeve(bez(sx, SHY, ex, ey, ex, ey, hx, hy, 12), 2.3), { z, gap, under: true }); B('ink', arc(hx + dx * 3.2, hy + dy * 3.2, 4.3, 4.3, -90, 270, 12), { z: z + .01, gap: .03, under: true }); B('fine', line(hx - dy * 3.4, hy + dx * 3.4, hx + dy * 3.4, hy - dx * 3.4), { z: z + .02, gap: .02 }); if (!far) out.hand = place([hx + dx * 3, hy + dy * 3]); };
  arm(1, q.armL, -2, .2); arm(0, q.armR, 4, .15);
  // wings. she doesn't have any until she draws them on herself.
  { const wn = q.wing || 0; WINGS.forEach((w, k) => { const P = wingP(k, q.flap || 0), f = clamp((wn - w.t0) / (w.t1 - w.t0), 0, 1), n = Math.max(2, Math.round(P.length / 2 * f)) * 2;
    B(w.pen, P.slice(0, n), { gap: .02, z: (k > 1 ? -3.3 : -3.1) + (k % 2) * .01, hide: f <= 0, under: !!w.fill && f >= 1 }); if (f > 0 && f < 1) out.wtip = place(P.slice(n - 2, n)); }); }
  // black jeans, all leg, and big trainers pointing the way she's facing
  sink = 0;
  [[-5.3, q.fL, -1.2], [5.3, q.fR, -1]].forEach(([hx, f, z], i) => { const hy = HIP + q.hip, dx = f[0], dy = -8 - f[1] - hy, d0 = Math.hypot(dx, dy), d = Math.min(LEG - .05, d0), ux = dx / d0, uy = dy / d0, ex = hx + ux * d, ey = hy + uy * d, h = Math.sqrt(LEG * LEG / 4 - d * d / 4), kx = hx + ux * d / 2 + uy * h * 1.25, ky = hy + uy * d / 2 - ux * h * 1.25; // hip, knee, ankle: the knee goes wherever it has to
    F(B, sleeve(bez(hx, hy - 1.5, kx, ky, kx, ky, ex, ey, 14), 3.1), 15 + i, { gap: i ? .1 : .25, z });
    B('ink', rot(smooth(poly(ex - 6, ey, ex - 6, ey + 8, ex + 17, ey + 8, ex + 15, ey + 2, ex + 5, ey - 1), true), f[2], ex, ey + 4), { gap: .12, under: true, z: z + .05 }); });
  sink = q.hip;
  // face: glasses too big for it, two dots, a nose that leads the way
  G('ink', arc(2.2, -149, 8.2, 8.2, -80, 300, 18), { speed: .7, gap: .5, w: 1.2, under: true, z: 3 }); G('ink', arc(19.6, -148.7, 7, 7.3, -80, 300, 16), { speed: .7, gap: .1, w: 1.2, under: true, z: 3 });
  G('ink', bez(10.2, -150.6, 11, -152.6, 12, -152.6, 12.8, -150.4, 6), { gap: .06, speed: .5, w: 1.1, clean: true, z: 3 }); G('ink', line(-5.8, -150.4, -13, -152), { gap: .06, speed: .5, w: 1.1, z: 2.5 });   // a bridge over the nose, and an arm back to her ear
  { const bw = (q.brow || 0) * 2.4; H('ink', bez(-5, -160.5, -1, -162.5 , 4, -162.8, 8.5, -160.2 + bw, 6), { w: 1, speed: .4, gap: .05, z: 3.2 }); H('ink', bez(13.5, -160.4 + bw, 17, -163, 21, -163, 25.5, -160.8, 6), { w: 1, speed: .4, gap: .05, z: 3.2 }); }
  [[2.6, 3.8], [19.6, 3.1]].forEach(([cx, r]) => { const px = cx + q.look[0] * r, py = -148.4 + q.look[1] * 3.4; H('ink', q.blink ? line(px - 3, py, px + 3, py) : arc(px, py, 1.45, 1.45, 0, 420, 8), { w: 1.2, speed: .2, gap: .1, z: 3.1 }); });
  H('ink', join(line(11.3, -143.8, 11.6, -140.6), bez(11.6, -140.6, 11.8, -138, 9.4, -137.7, 8.6, -139.5, 10)), { speed: .5, gap: .15, w: .95, clean: true, z: 3 });  // a little J of a nose, between her eyes
  H('ink', [line(7.5, -136.1, 16.5, -135.7), bez(7.5, -134.1, 10.5, -137.3, 13.5, -137.3, 16.5, -134.5), bez(7, -137.7, 10.5, -134.7, 14, -134.7, 18, -138.7), arc(12, -135.5, 2, 2.5, 0, 360, 10)][q.mouth].map((v, i) => i % 2 ? v + 1.4 : v), { speed: .5, gap: .2, w: .9, z: 3 });
  { const ty = (q.mouth === 2 ? -135.2 : -135.9) + 1.4; H('fine', poly(10, ty, 10, ty + 2.3, 13.4, ty + 2.3, 13.4, ty), { speed: .5, gap: .08, clean: true, hide: q.mouth !== 2, under: true, z: 3.2 }); } // front teeth: only when she grins
  return out;
}
// standing there: the far hand peeks out in front, the near arm hangs at her side. feet are [how far forward, how far off the ground, toe up or down]; hip is how far her knees have let her sink.
const base = x => ({ x, y: 0, lean: 0, head: 0, look: [0, 0], blink: 0, mouth: 0, armL: [-.14, -.1], armR: [-.03, .13], fL: [0, 0, 0], fR: [0, 0, 0], hip: 0, tail: 0, br: 0, flip: 1, spin: 0, gl: null });
// walking. d is how far she has come and D how far she is going. every footfall is worked out from those two, so a planted foot stays exactly where it landed:
// she starts with her feet together, steps off, and the last step brings the back foot up beside the front one. her arms go the other way.
function stride(q, d, D, o) { o = o || {}; const S = o.S || 46, lift = o.lift || 7, sw = o.arms == null ? .34 : o.arms, dd = clamp(d, 0, D);
  const n = Math.max(1, Math.round(D / S)), L = D / n, I = D / (n + 1), k = Math.min(n, Math.floor(dd / I)), e = clamp((dd - k * I) / I, 0, 1), act = dd > 0 && dd < D ? 1 : 0;
  const land = j => j < 0 ? 0 : Math.min(D, (Math.min(j, n - 1) + 1) * L), from = land(k - 2), to = land(k), e2 = e * e * (3 - 2 * e), lk = Math.min(1, Math.abs(to - from) / (1.2 * L));
  const sw0 = [lerp(from, to, e2) - dd, Math.sin(e * Math.PI) * lift * lk * act, act * (.08 + .37 * Math.cos(e * Math.PI)) * lk * Math.min(1, k ? 1 : e * 5, k < n ? 1 : (1 - e) * 5)], pl = [land(k - 1) - dd, 0, act * (k ? -.3 * Math.max(0, 1 - e * 5) : 0) + (k < n ? .45 * act * Math.max(0, (e - .75) / .25) : 0)];
  const L0 = k % 2 ? pl : sw0, R0 = k % 2 ? sw0 : pl; q.fL = L0; q.fR = R0; const spread = Math.abs(L0[0] - R0[0]) / Math.max(1, L);
  q.hip += act * (1.2 + S * S / 800 * clamp(spread, 0, 1.2)); q.lean += .035 * act * (o.lean == null ? 1 : o.lean); // she dips when her feet are apart and rises over the planted one
  q.armR = [q.armR[0] + sw * act * clamp(L0[0] / (S / 2), -1.3, 1.3), q.armR[1] + (sw ? .25 : 0) * act * Math.max(0, L0[0] / (S / 2))]; q.armL = [q.armL[0] - sw * act * clamp(R0[0] / (S / 2), -1.3, 1.3), q.armL[1]]; }
const blinks = t => ((t + .7) % 3.4) < .11 || ((t + 2.2) % 7.3) < .1 ? 1 : 0, sway = t => Math.sin(t * .9) * .006; // nobody stands perfectly still
const bounce = (t, hz, amt) => Math.abs(Math.sin(t * hz)) * amt; // a little bob on her knees: this is how she talks when she cares
