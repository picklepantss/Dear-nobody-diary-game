// ---------- a pen somebody's actually holding ----------
// It presses, it skips, it goes thin when it hurries and flicks off the end of a line.
let count = 1; const nx = () => count++; // every stroke has a number, so the page comes out the same each time
const pm = k => { const r = rng(k * 131 + 7); return () => (r() - .5) * 2; }; // -1..1
// a line, with how wide and how wet it is at every point. flick: how long the pen takes to leave the paper, in mm
function stroke(p, o = {}) { const id = o.id || nx(), n = p.length / 2, S = new Float32Array(n), W = new Float32Array(n), F = new Float32Array(n), q = pm(id), r = o.r || .215, land = o.land == null ? .72 : o.land, fl = o.flick || 0; for (let i = 1; i < n; i++) S[i] = S[i - 1] + dist(p[2 * i - 2], p[2 * i - 1], p[2 * i], p[2 * i + 1]);
  const L = S[n - 1], thirsty = q() * .5 + .5 < (o.dry == null ? .10 : o.dry), hole = L * (.25 + .5 * Math.abs(q())), wide = 2 + 6 * Math.abs(q());
  for (let i = 0; i < n; i++) { const s = S[i], quick = smooth(Math.min(s, L - s + (fl ? 3 : 0)) / 7); let w = 1 + .17 * wander(s * .21 + 3, id) + .10 * wander(s * 1.1, id + 5) - .20 * quick, f = 1 - .16 * (.5 + .5 * wander(s * .5, id + 9)) - .20 * quick; w *= lerp(land, 1, smooth(s / .9)); if (thirsty) f *= lerp(.55, 1, clamp(Math.abs(s - hole) / wide)); if (fl) { const e = clamp((L - s) / fl); w *= lerp(.22, 1, Math.pow(e, .8)); f *= lerp(.7, 1, e); } W[i] = r * w; F[i] = f; }
  return { p, S, W, F, r, land, fl, kind: o.kind || CREAM, id: id % 97, c: o.c || 0, g: o.g }; }
// points -> a smooth line with a hand's wobble in it. j: which time she's drawing it (0 is the first)
function draw(a, o = {}) { const id = o.id || nx(), q = pm(id * 7 + (o.j || 0) * 1009), w = o.w == null ? .2 : o.w, t = o.t == null ? .18 : o.t, P = []; for (let i = 0; i < a.length; i += 2) P.push([a[i] + q() * w, a[i + 1] + q() * w, o.hard]); const p = []; let i = 0; for (const v of curve(P, o.step || .6)) { const s = i++ * .04; p.push(v[0] + wander(s + 7, id) * t, v[1] + wander(s + 47, id) * t); } return stroke(p, Object.assign({}, o, { id })); }
// a circle, done in one go. it never quite meets
function loop(x, y, rx, ry, o = {}) { const id = o.id || nx(), q = pm(id), a0 = -1.75 + q() * .5, more = o.more == null ? .3 + .35 * Math.abs(q()) : o.more, e1 = q() * .05, e2 = q() * .035, f = q() * 3, out = .03 + q() * .05, P = []; for (let a = 0; a < TAU + more; a += .4) { const k = 1 + e1 * Math.cos(2 * a + f) + e2 * Math.cos(3 * a) + out * a / TAU; P.push(x + Math.cos(a0 - a) * rx * k, y + Math.sin(a0 - a) * ry * k); } return draw(P, Object.assign({ t: .08, flick: 1.6 }, o, { id, w: o.w || 0 })); }
const dot = (x, y, r = .38, o = {}) => { const id = o.id || nx(), q = pm(id); return stroke([x, y, x + .1 + q() * .08, y + .3 + q() * .1], Object.assign({ r, land: 1, dry: 0 }, o, { id })); };
// round and round along a path. curly hair, mostly
function curl(at, n, r, o = {}) { const id = o.id || nx(), q = pm(id), P = [], N = Math.round(n * 9); let a = q() * 3; for (let i = 0; i <= N; i++) { const c = at(i / N), k = r * (1 + .28 * wander(i * .16, id)); a += TAU / 9 * (1 + .2 * q()); P.push(c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k); } return draw(P, Object.assign({ w: .05, t: .06, flick: 1.5 }, o, { id })); }
const heart = (x, y, s, o = {}) => draw([.1, -.35, -.5, -.95, -1.05, -.35, -.55, .45, 0, 1.05, .6, .4, 1, -.45, .5, -1, -.02, -.25].map((v, i) => (i % 2 ? y : x) + v * s), Object.assign({ w: .1 * s, t: .05, kind: PINK }, o));
function arrow(a) { const m = a.length, x = a[m - 2], y = a[m - 1], an = Math.atan2(y - a[m - 3], x - a[m - 4]), l = 2.2; return [draw(a, { r: .185, flick: .8 }), draw([x - Math.cos(an - .6) * l, y - Math.sin(an - .6) * l, x, y], { r: .185, w: .15 }), draw([x + .1, y, x - Math.cos(an + .55) * l, y - Math.sin(an + .55) * l], { r: .185, w: .15, flick: .8 })]; }
// changed her mind
const scratch = (x, y, l, h = 2.4) => { const q = []; for (let i = 0; i <= l / 1.15; i++) q.push(x + i * 1.15 + (i % 2 ? .5 : -.5), y - (i % 2 ? h : 0)); return [draw(q, { w: .45, flick: 1.5 }), draw([x - 1, y - h * .5, x + l * .5, y - h * .7, x + l + 1.4, y - h * .35], { w: .5, flick: 2 })]; };
// handwriting. n: how many times she goes over it
function words(s, x, y, o = {}) { const O = Object.assign({ hand: 'fast', slant: .12, joins: .9, vary: .2, wob: .75, tip: .02, r: .185, size: 3.4 }, o), ca = Math.cos(o.tilt || 0), sa = Math.sin(o.tilt || 0), out = [], q = pm((o.seed || 1) * 3 + 11); for (let j = 0; j < (o.n || 1); j++) { const S = write(s, x + (j ? .16 : 0), y - (j ? .12 : 0), O); for (const st of S) { for (let i = 0; i < st.p.length; i += 2) { const X = st.p[i] - x, Y = st.p[i + 1] - y + .18 * wander(X * .07, S.length); st.p[i] = x + X * ca - Y * sa; st.p[i + 1] = y + X * sa + Y * ca; } out.push(stroke(st.p, { r: O.r, kind: o.kind, land: .8, flick: q() > .1 && st.p.length > 14 ? O.size * .34 : 0, dry: .04, c: st.c, id: (o.seed || 1) * 37 + out.length })); } if (!j) { out.at = S.at.map(v => x + (v - x) * ca); out.w = S.w; } } out.s = s; out.x = x; out.y = y; return out; }

// puts strokes down one after another, taking as long as a hand would
class Going { constructor(S, v) { this.S = S; this.C = clock(S, v); this.k = this.i = 0; this.x = S[0].p[0]; this.y = S[0].p[1]; } get over() { return this.k >= this.S.length; }
  to(t) { this.down = false; while (this.k < this.S.length) { const st = this.S[this.k], T = this.C.T[this.k], n = st.S.length; if (t < T[0]) break; if (!this.i) { blob(st, 0, Ink.put.bind(Ink)); this.i = 1; } while (this.i < n && T[this.i] <= t) { bit(st, this.i, Ink.put.bind(Ink)); this.i++; } this.x = st.p[2 * this.i - 2]; this.y = st.p[2 * this.i - 1]; if (this.i < n) { this.down = true; break; } blob(st, 1, Ink.put.bind(Ink)); this.k++; this.i = 0; } Ink.settle(); return this; } }
const bit = (st, i, put) => put(st.kind, st.p[2 * i - 2], st.p[2 * i - 1], st.p[2 * i], st.p[2 * i + 1], st.W[i - 1], st.W[i], st.S[i - 1], st.S[i], st.F[i], st.id);
const blob = (st, end, put) => { if (st.fl) return; const p = st.p, m = end ? p.length - 2 : 0, r = st.r * (end ? 1.08 : st.land * 1.06), s = st.S[m / 2]; put(st.kind, p[m], p[m + 1], p[m] + .01, p[m + 1], r, r, s, s + .01, 1, st.id); };

// where the pen is, t seconds into some strokes
const nib = (S, C, t) => { let k = S.length - 1; while (k > 0 && C.T[k][0] > t) k--; const st = S[k], T = C.T[k]; let i = 0; while (i < T.length - 1 && T[i + 1] <= t) i++; return [st.p[2 * i], st.p[2 * i + 1], i < T.length - 1]; };

// the ones that are awake
const Live = { all: [], n: 0, t: 0, k: 0,
  put(kind, x0, y0, x1, y1, r0, r1, s0, s1, f, seed) { const L = Live; if (L.n >= Ink.LIVE) return; const d = Ink.live_, o = L.n++ * 12; d[o] = x0; d[o + 1] = y0; d[o + 2] = x1; d[o + 3] = y1; d[o + 4] = r0; d[o + 5] = r1; d[o + 6] = s0; d[o + 7] = s1; d[o + 8] = f; d[o + 9] = seed; d[o + 11] = kind; },
  lay(st) { blob(st, 0, this.put); for (let i = 1; i < st.S.length; i++) bit(st, i, this.put); blob(st, 1, this.put); },
  // as far as she's got. says where the pen is
  upto(S, C, t) { let at = null; for (let k = 0; k < S.length; k++) { const st = S[k], T = C.T[k]; if (st.kind === HIDE) { if (T[0] <= t) this.lay(st); continue; } if (t < T[0]) break; blob(st, 0, this.put); let i = 1; while (i < st.S.length && T[i] <= t) bit(st, i++, this.put); at = [st.p[2 * i - 2], st.p[2 * i - 1], i < st.S.length]; if (i >= st.S.length) blob(st, 1, this.put); } return at; },
  tick(dt) { let quick = false; for (const d of this.all) { d.live(dt); if (d.on && (d.f < 1e8 || d.quick)) quick = true; } this.t -= dt; if (this.t > 0 && !(quick && this.t < .05)) return; this.t = .125; this.k++; this.n = 0; for (const d of this.all) if (d.on) d.ink(this.k); Ink.awake(this.n); } };
