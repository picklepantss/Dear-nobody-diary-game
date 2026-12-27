// ---------- her handwriting. not a font: every letter is the path a pen takes ----------
// Baseline 0, small letters 10 tall, up is up. "|" lifts the pen. "!" after a point is a sharp corner.
// Most letters have two ways of coming out, and no letter is ever written the same way twice.
const ABC = {
  a: ['8.4,8.6 5,10 1.3,7.4 .8,3 3.4,.1 6.8,2.4 8.5,9.2! 8.3,4 9.2,.6 11,.9', '8,9 4.4,9.8 1,6.4 1.4,1.6 4.6,.2 7.6,4 8.4,9.6! 8.6,3.4 9.6,.2 11,.8'],
  b: ['1.2,19.5 1.1,10 1,.6! 1.3,5.6 4.6,9.8 8.4,7.4 8,2.2 4.4,0 1.2,1.8', '1.6,20 1,9 1.2,1.2 4.4,-.2 8,2.6 7.8,7.6 4.8,9 1.4,6'],
  c: ['7.8,8.2 4.8,10 1.4,7.2 .9,3 3.6,.1 8,1.8', '7.4,9 3.8,9.6 .9,5.4 2.2,.8 5.4,0 8.2,2.2'],
  d: ['8.2,8.4 4.8,9.8 1.2,6.8 1.2,2.2 4,0 7.4,2.6 8.8,8 9.1,19.6! 8.8,8 9,2 10.6,.6', '8.4,8 4.6,9.8 1,6 2,1 5.6,.4 8.6,4.6|9.2,19.4 8.9,9 9.1,.8 10.4,.5'],
  e: ['1.2,5 5,5.2 8.2,6.6 7,9.6 3.6,9.8 1,6.4 1.2,2 4.4,0 8.4,1.6', '.8,4.4 4.6,5.4 7.8,7.8 5.4,10 2,8.2 .9,4 2.8,.4 6,0 8.6,2'],
  f: ['8.4,17.6 6.2,19.8 3.8,17.6 3.4,9 3.2,0|.2,9.6 4,9.9 7.4,10.4', '8.6,18.6 5,19.4 3.6,14 3.6,4 2.8,-1.2|.4,10.2 3.6,9.8 7.6,9.9'],
  g: ['8.4,8.2 4.8,10 1.2,6.8 1.6,2.4 5,1.2 8,4.6 8.8,9.4! 8.8,1 7.8,-5.6 4,-8 .6,-5.4', '8,9 4,9.6 1,5.8 2.6,1.6 6.2,2 8.6,6.6 8.7,9.8! 8.4,-1 6.4,-7.2 2.8,-7.4 1.6,-5'],
  h: ['1.4,19.6 1.2,9 1,0! 1.4,5.4 4.6,9.6 7.8,8.4 8.2,3.6 8.8,.4 10,.5', '1.8,20 1,8 1.1,.2! 2,6.4 5.6,9.8 8.2,7 8,0'],
  i: ['1.4,9.8 1.2,4 1.8,.6 3.4,.7|1.6,14.6 2.1,14.1', '1,10 1.3,.2|1.2,14.8 2.4,14.3'],
  j: ['3.4,9.8 3.6,1 3,-5.6 .6,-7.6 -1.8,-5.6|3.6,14.4 4.1,14'],
  k: ['1.4,19.4 1.2,10 1.1,0|7.6,9.8 1.6,4.6! 4,4.4 8.2,0', '1.6,19.8 1,.2! 1.6,5 5.4,9.4 6.8,7.4 2,4.4! 5,2.4 8.6,.2'],
  l: ['1.4,19.8 1.1,8 1.4,1 3.2,.6', '1.6,20 1.2,0'],
  m: ['1,9.6 1.2,0! 1.5,5.4 4.2,9.7 6.4,8 6.3,.4! 6.8,5.6 9.6,9.7 12,8 12.2,1.6 13.6,.5', '.8,9.4 1.4,.2! 2.4,7 5,9.4 6.4,6 6.4,.6! 7.8,7.4 10.6,9.2 11.8,5.4 12,0'],
  n: ['1,9.6 1.2,0! 1.5,5.4 4.6,9.7 7.6,8.2 7.8,2 9,.5', '.9,9.6 1.1,.2! 2.4,7.2 5.6,9.6 7.6,6.4 7.6,0'],
  o: ['5.4,9.8 1.8,8.2 .9,3.6 4,0 8,2.4 8.4,7.2 5,9.9 3.6,9.2', '4.6,9.6 1,6.2 2,.8 6.2,.2 8.8,4.8 6.6,9.4 3.6,9.8'],
  p: ['1,9.6 1.1,0 .9,-8! 1.2,3.4 2.4,8.4 6.2,9.7 8.6,6 6.8,1 3.4,.2 1.2,1.8', '1.2,9.8 1,-7.6! 1.4,5 4.6,9.6 8.2,7.6 7.8,2.4 4.4,.2 1.4,1.4'],
  q: ['8.4,8.4 4.8,10 1.2,6.8 1.4,2.2 4.6,.4 7.8,3.6 8.6,9.4! 8.5,0 8.4,-8! 10.4,-5.8'],
  r: ['1,9.6 1.2,0! 1.5,5 3.8,9 6.6,9.4', '.9,9.8 1.2,.2! 1.8,6.2 4.4,9.6 6.4,8.6'],
  s: ['7,8.6 4.4,10 1.6,8.2 2.6,5.8 6,4.2 6.8,1.8 4.2,0 .8,1.2', '6.6,9.2 3,9.6 1.6,7.2 4.6,5 6.6,2.6 4.6,.2 .6,.8'],
  t: ['3.6,16.8 3.3,6 3.8,1 6.4,.6|.2,10.4 3.6,10.8 7.2,11.2', '3.8,17.4 3.4,.2|.4,11.4 7,10.4'],
  u: ['1,9.8 1,3.6 3.4,.2 6.8,2.4 8.2,9.6! 8.2,2.4 9.8,.5', '.8,9.6 1.4,1.8 4.8,.2 7.8,4.4 8.2,9.8! 8.4,.2'],
  v: ['.6,9.8 4,.2! 7.6,9.9', '.8,9.6 2.4,4 4.2,.4! 6,5.4 7.4,9.8'],
  w: ['.6,9.8 2.6,.6! 5.8,7.6! 8.4,.6! 11,9.8', '.8,9.6 1.4,1.6 4,.4 6,6.6! 6.8,1 9.6,.6 11.2,9.8'],
  x: ['.8,9.8 7.6,0|7.4,9.9 .6,.2'],
  y: ['.8,9.8 1.4,4.4 4.6,2.6 7.6,5.6 8.4,9.8! 7.8,0 5.8,-6.8 2.4,-8 .2,-6', '.8,9.6 4.4,1.6|8.2,10 3.6,-2.2 .8,-8'],
  z: ['1,9.4 7.4,9.6! .8,.4! 7.8,.5'],
  A: ['.6,0 5,18.6! 9.2,0|2.2,6.6 8,7'], B: ['1.4,18 1.2,0|1.2,18 6.4,17 6.4,10.6 1.6,9.6! 8,8.4 8,1.4 1.2,0'], C: ['9,15 5.6,18.4 1.4,14 1,5 4.6,0 9.2,2.8'],
  D: ['1.4,18 1.2,0|.6,18 6.6,16.8 9.6,9.4 6.8,1.4 .6,0'], E: ['8,18 1.6,17.8! 1.4,.2! 8,.4|1.5,9.4 6.8,9.8'], F: ['8,18 1.6,17.8! 1.4,0|1.5,9.2 6.6,9.6'],
  G: ['9,15.4 5.4,18.4 1.2,13 1.4,4 5.2,0 9.2,3 9.2,8! 5.6,8'], H: ['1.4,18.2 1.2,0|8.8,18.4 8.8,0|1.2,9 8.8,9.6'], I: ['1.4,18 1.3,0'], J: ['7,18.2 7.2,5 4.4,0 .8,3.4'],
  K: ['1.4,18 1.2,0|8.6,18.2 1.6,8.4! 9,0'], L: ['1.6,18.2 1.4,.4! 8,.6'], M: ['1,0 1.8,18! 6,6! 10.4,18.2! 11.2,0'], N: ['1.2,0 1.6,18! 8.6,.4! 9,18.4'],
  O: ['5.6,18.2 1.2,13 1.4,4.4 5.8,0 10,5 9.6,14.4 5.4,18.4 4,17.6'], P: ['1.4,18 1.2,0|1.2,17.8 7,17 7.6,11 1.6,8.6'], Q: ['5.6,18.2 1.2,13 1.4,4.4 5.8,0 10,5 9.6,14.4 5.4,18.4|6.6,5 11,-1'],
  R: ['1.4,18 1.2,0|1.2,17.8 7,17 7.2,11.4 1.6,9.2! 8.6,0'], S: ['8.2,15.8 5,18.4 1.6,15 4.4,10.4 8.2,6 5.8,.4 1,2.4'], T: ['.4,18 9.8,18.2|5.2,18 5,0'], U: ['1.2,18 1.4,5 5,0 8.8,4.4 9,18.2'],
  V: ['.6,18 5,.2! 9.4,18.2'], W: ['.6,18 3.6,.4! 6.8,12! 9.8,.4! 12.8,18.2'], X: ['.8,18 9,0|8.8,18.2 .6,.2'], Y: ['.6,18 4.8,9.4! 9,18.2|4.8,9.4 4.6,0'], Z: ['1,17.8 8.8,18! .8,.4! 9,.6'],
  0: ['5,16.4 1.4,12.6 1.2,4.6 4.4,.2 8,4.2 8.2,12 5.2,16.6'], 1: ['1,12.8 3.6,16.6! 3.4,0'], 2: ['1,13.2 4,16.6 7.4,13.6 5.6,7.6 .8,.4! 4,1 8.2,.4'], 3: ['1.2,14.8 4.8,16.6 7.2,13.4 3.6,9.2! 7.8,6.6 6.8,1.4 3.2,0 .8,2'], 4: ['5.8,16.8 .8,6.4! 8.6,6.6|6.2,11 5.9,-.4'],
  5: ['7.4,16.2 2,16! 1.4,9.4! 5.4,10 8,6 5.8,.8 1,1'], 6: ['6.6,16.4 2.6,11 1,4.6 3.8,0 7.6,2.6 6.8,7.4 3,8 1.2,5'], 7: ['.8,16 7.8,16.2! 4.4,8 3,0'], 8: ['6.8,14.6 4,16.6 1.6,13.8 4.4,9.4 7.6,5 5.2,.2 1.4,2.4 3.2,7.4 7,12 6.6,15'], 9: ['7,12.8 4.4,16.4 1.2,13 3,9 7,11 7.4,14.6! 7,6 6,0'],
  '.': ['1,.8 1.6,.3'], ',': ['1.6,.9 1.5,-1 .4,-3'], '!': ['1.6,18.4 1.3,6.4|1.1,.8 1.6,.3', '1.9,19 1.2,6|1,.9 1.6,.4'], '?': ['.8,15.6 3,19.4 6.6,17.6 5.6,13 3.4,9.6 3.4,6|3.4,.8 3.9,.3'], "'": ['1.1,19 .6,15.4'], '"': ['.8,19.2 .6,15.4|3.4,19.4 3,15.6'],
  '-': ['.6,5.6 5.2,5.8'], ':': ['1,8 1.5,7.6|1,1.2 1.5,.8'], $: ['7.4,15.4 4.2,17.4 1.4,14.6 3.6,10.6 7.4,7.6 6,3.4 1,3.6|4.8,20 4,.2'], '(': ['4,19.6 1.4,13 1.4,5 4,-1.6'], ')': ['.8,19.6 3.4,13 3.4,5 .8,-1.6'],
  '\u2665': ['1.4,9.8 1.2,4 1.8,.6 3.4,.7|1.7,13.2! -.7,16.2 .1,18 1.8,16.5! 3.4,18.1 4.2,16.2 1.9,13'], // an i with a heart on it. for company
};
const GLYPH = {}; // unpacked once: letter -> ways of writing it -> strokes -> [x, y, corner?]
for (const c in ABC) GLYPH[c] = ABC[c].map(s => s.split('|').map(k => k.trim().split(' ').map(q => { const hard = q.endsWith('!'), [x, y] = (hard ? q.slice(0, -1) : q).split(','); return [+x, +y, hard]; })));

// a smooth line through some points, stopping dead at the corners
function curve(P, step) {
  const out = [], n = P.length; if (n === 1) return [[P[0][0], P[0][1]]];
  const cut = [0]; for (let i = 1; i < n - 1; i++) if (P[i][2]) cut.push(i); cut.push(n - 1);
  for (let k = 0; k + 1 < cut.length; k++) { const a = cut[k], b = cut[k + 1];
    for (let i = a; i < b; i++) { const p1 = P[i], p2 = P[i + 1], p0 = i > a ? P[i - 1] : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = i + 1 < b ? P[i + 2] : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
      const d = (u, v) => Math.sqrt(Math.max(.01, Math.hypot(u[0] - v[0], u[1] - v[1]))), t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < m; j++) { const t = lerp(t1, t2, j / m), q = c => { const A1 = (t1 - t) / t1 * p0[c] + t / t1 * p1[c], A2 = (t2 - t) / (t2 - t1) * p1[c] + (t - t1) / (t2 - t1) * p2[c], A3 = (t3 - t) / (t3 - t2) * p2[c] + (t - t2) / (t3 - t2) * p3[c], B1 = (t2 - t) / t2 * A1 + t / t2 * A2, B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; return (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2; }; out.push([q(0), q(1)]); } } }
  out.push([P[n - 1][0], P[n - 1][1]]); return out; }
// a hand in a hurry cuts its corners
function hurry(L, n) { if (n <= 0 || L.length < 5) return L; let A = L; for (let k = 0; k < n; k++) { const B = [A[0]]; for (let i = 1; i < A.length - 1; i++) B.push([(A[i - 1][0] + 2 * A[i][0] + A[i + 1][0]) / 4, (A[i - 1][1] + 2 * A[i][1] + A[i + 1][1]) / 4]); B.push(A[A.length - 1]); A = B; } return A; }

// two hands. the one for company is round and takes care. the other one doesn't.
const HANDS = {
  nice: { size: 2.7, slant: .05, wob: .46, wide: 1.0, gap: 1.35, space: 6.4, rush: 2, joins: .4, r: .235, tall: 1, tip: .008, vary: .1 },
  fast: { size: 2.36, slant: .2, wob: .6, wide: .9, gap: 1.1, space: 5.6, rush: 6, joins: .7, r: .175, tall: .95, tip: .012, vary: .12 },
};
// words -> strokes. each stroke is { p: [x, y, ...] in mm, c: which letter }
function write(s, x, y, o = {}) {
  const H = Object.assign({}, HANDS[o.hand || 'nice'], o), k = H.size / 10, r = rng((o.seed || 1) * 31 + s.length), out = []; let pen = 0; const at = [], sd = o.seed || 1, tip = (hash(sd * 17 + 5) - .3) * 2 * H.tip;
  for (let i = 0; i < s.length; i++) { const ch = s[i]; at.push(x + pen * k); if (ch === ' ') { pen += H.space * (.85 + r() * .3); continue; }
    const G = GLYPH[ch] || GLYPH['.'], g = G[Math.floor(r() * G.length)], big = 1 + wander(pen * .05, sd + 7) * H.vary, sx = H.wide * big * (.93 + r() * .14), sy = H.tall * big * (.93 + r() * .15), a = (r() - .5) * .1, ca = Math.cos(a), sa = Math.sin(a), lift = wander(pen * .03, sd) * 1.3 + (r() - .5) * .9 + pen * tip;
    if (ch === 'l' && s[i - 1] === 'c') pen += 1.5; // or cleveland turns into develand
    if (H.lo && ch === 'o' && s[i - 1] === 'l') pen += H.lo; // or lou turns into bu
    let right = 0; const mine = [];
    for (const st of g) { const P = st.map(p => { const ux = p[0] * sx + (r() - .5) * 2 * H.wob, uy = p[1] * sy + (r() - .5) * 2 * H.wob, vx = ux * ca - uy * sa, vy = ux * sa + uy * ca + lift; right = Math.max(right, p[0] * sx); return [vx + vy * H.slant, vy, p[2]]; }); mine.push(P); }
    const L = mine.map(P => hurry(curve(P, .7), H.rush).map(p => [x + (pen + p[0]) * k, y - p[1] * k]));
    // sometimes the pen doesn't bother to come up between two letters
    const last = out[out.length - 1], first = L[0]; if (last && last.c === i - 1 && s[i - 1] !== ' ' && /[eijmnpruvwxyz]/.test(ch) && /[acdehklmntu]/.test(s[i - 1]) && !(ch === 'i' && s[i - 1] === 't') && r() < H.joins) { const e = last.p.length, ex = last.p[e - 2], ey = last.p[e - 1], [fx, fy] = first[0], w = fx - ex; if (w > -.2 * H.size && w < 1.1 * H.size) { const mx = lerp(ex, fx, .6), my = Math.max(ey, fy) - (Math.max(ey, fy) - Math.min(ey, fy)) * .25; for (let q = 1; q < 6; q++) { const t = q / 6, u = 1 - t; last.p.push(u * u * ex + 2 * u * t * mx + t * t * fx, u * u * ey + 2 * u * t * my + t * t * fy); } for (const p of first) last.p.push(p[0], p[1]); last.c = i; L.shift(); } }
    L.forEach((q, n) => { const p = []; for (const u of q) p.push(u[0], u[1]); out.push({ p, c: i }); });
    pen += right + H.gap * (.75 + r() * .5); }
  out.w = pen * k; out.at = at; out.s = s; out.x = x; out.y = y; out.r = H.r; out.size = H.size; return out; }
// marks and drawings: a few points -> one stroke, in the same shaky hand
const mark = (pts, o = {}) => { const P = []; for (let i = 0; i < pts.length; i += 2) P.push([pts[i] + (o.wob ? (Math.random() - .5) * o.wob : 0), pts[i + 1] + (o.wob ? (Math.random() - .5) * o.wob : 0), o.hard]); const p = []; for (const q of curve(P, o.step || .35)) p.push(q[0], q[1]); return { p, c: 0 }; };
// when each bit of a line gets drawn: slower round bends, quick on the straights, a hop between strokes. returns seconds
function clock(S, v = 62) { let t = 0; const T = [];
  for (let k = 0; k < S.length; k++) { const p = S[k].p, n = p.length / 2, a = new Float32Array(n); if (k) { const q = S[k - 1].p; t += .028 + Math.sqrt(dist(q[q.length - 2], q[q.length - 1], p[0], p[1])) * .02; } a[0] = t;
    for (let i = 1; i < n; i++) { const d = dist(p[2 * i], p[2 * i + 1], p[2 * i - 2], p[2 * i - 1]); let bend = 0; if (i < n - 1) { const ax = p[2 * i] - p[2 * i - 2], ay = p[2 * i + 1] - p[2 * i - 1], bx = p[2 * i + 2] - p[2 * i], by = p[2 * i + 3] - p[2 * i + 1]; bend = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) / Math.max(.05, d); } const ends = Math.min(1, .45 + Math.min(i, n - i) * .12); t += d / (v * ends / (1 + bend * .35)); a[i] = t; }
    if (n === 1) t += .04; T.push(a); }
  return { T, d: t }; }
