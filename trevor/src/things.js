// ---------- words that come off the page, and what they turn into ----------
// He's made up, so he's whatever people say he is. Put a word on him and he's got it. Pull it off and it's only a word again.
const rel = (a, x, y, k = 1) => a.map((v, i) => (i % 2 ? y : x) + v * k), zig = (x, y, w, h, n) => { const a = []; for (let i = 0; i <= n; i++) a.push(x + (i % 2 ? w : -w), y - h + 2 * h * i / n); return a; };

// one lot of ink on its way to being another. it's the same ink, it just gets pulled out straight and wound up again. k: 0 the first, 1 the second
const spool = S => { const p = [], l = []; for (const st of S) if (st.kind !== HIDE) for (let i = 0; i < st.p.length; i += 2) { const n = p.length; l.push(n ? l[l.length - 1] + Math.min(1.2, dist(p[n - 2], p[n - 1], st.p[i], st.p[i + 1])) : 0); p.push(st.p[i], st.p[i + 1]); } return { p, l, d: l[l.length - 1] || 0 }; };
function knit(A, S, k) { S = S.filter(s => s.kind !== HIDE); const P = A.p, L = A.l, n = L.length; let all = 0, d0 = 0, i = 0; for (const s of S) all += s.S[s.S.length - 1]; if (n < 2 || !all) return S;
  return S.map(s => { const m = s.S.length, p = new Array(m * 2); for (let q = 0; q < m; q++) { const u = (d0 + s.S[q]) / all, to = u * A.d; while (i < n - 2 && L[i + 1] < to) i++; const f = clamp((to - L[i]) / Math.max(1e-4, L[i + 1] - L[i])), e = smooth(clamp(k * 1.7 - u * .7)); p[2 * q] = lerp(lerp(P[2 * i], P[2 * i + 2], f), s.p[2 * q], e); p[2 * q + 1] = lerp(lerp(P[2 * i + 1], P[2 * i + 3], f), s.p[2 * q + 1], e); } d0 += s.S[m - 1]; return Object.assign({}, s, { p }); }); }

// paper round every line, so it can be read on top of anything
const bare = (S, w = .62) => [...S.filter(s => s.kind !== HIDE).map(s => Object.assign({}, s, { kind: HIDE, fl: 1, W: s.W.map(v => v + w) })), ...S];

// ---------- a word. she wrote it, but nobody said it would stay there ----------
// mode: lie, fly, up (he's holding it up), worn. x, y: the middle of it. after: who it's flying to. to: or where. fl: the line it comes down on. bye: it doesn't
class Word extends Person {
  constructor(s, x, y, o = {}) { super(x, y, Object.assign({ s: 1, seed: 60, k: 1, mode: 'lie', vx: 0, vy: 0, bend: 0, fl: 0, loose: false, after: null, to: null, z: 3.3, what: null }, o)); const z = this.z, W = this.W = words(s, 0, 0, Object.assign({ size: z, seed: this.seed, r: .225, kind: o.kind }, o.pen)); this.text = s; this.w = W.w; this.mid = z * .42; this.c = {}; for (const st of W) { const q = this.c[st.c] = this.c[st.c] || [1e9, -1e9]; for (let i = 0; i < st.p.length; i += 2) { q[0] = Math.min(q[0], st.p[i]); q[1] = Math.max(q[1], st.p[i]); } } }
  get head() { return [this.x, this.y]; }
  // a loose one's letters don't hold still
  make() { const j = this.j, c = this.w / 2, m = this.mid, sd = this.seed; for (const st of this.W) { const n = st.p.length, p = new Array(n), wob = this.loose ? 1 : .0, a = wob * (hash(st.c * 13 + j * 5 + sd) - .5) * .2, up = wob * (hash(st.c * 7 + j * 11 + sd) - .5) * .5, q = this.c[st.c], cx = (q[0] + q[1]) / 2 - c, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < n; i += 2) { const u = st.p[i] - c - cx, v = st.p[i + 1] + m, X = cx + u * ca - v * sa, Y = u * sa + v * ca + up + this.bend * X * X, g = this.at(X, Y); p[i] = g[0]; p[i + 1] = g[1]; } this.out.push(Object.assign({}, st, { p, id: (sd * 7 + this.out.length) % 97 })); } }
  strokes(j) { let S = super.strokes(j); if (this.k < 1) S = knit(this.from, S, this.k); return this.f < 1e8 || !this.loose ? S : bare(S); }
  live(dt) { if (!this.on || this.f < 1e8) return; this.t += dt; if (this.k < 1) this.k = Math.min(1, this.k + dt * 3.4); const m = this.mode; this.quick = m === 'fly' || this.k < 1;
    if (m === 'fly') { const q = this.after ? this.after.at(0, -17) : this.to; if (q) { this.x = approach(this.x, q[0], 13, dt); this.y = approach(this.y, q[1], 13, dt); } else { this.vy += 360 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.vx *= Math.exp(-dt * 1.4); this.rot = approach(this.rot, clamp(this.vx * .006, -.5, .5), 6, dt); } this.bend = approach(this.bend, clamp(-this.vy * .0001, -.016, .016), 10, dt); this.land(); }
    else if (m === 'lie') { this.rot = approach(this.rot, this.rot0 || 0, 16, dt); this.bend = approach(this.bend, 0, 18, dt); this.hop = approach(this.hop, 0, 14, dt); } }
  // he's got it. or it's come down
  land() { const p = this.after, h = this.w * this.s * .5, X = Ink.X; if (p) { if (hits(p, this.x, this.y, h * .6)) Story.meet(this, p); return; } if (this.to) return; if (this.bye) { if (this.y > 196) this.on = this.quick = false; return; }
    if (this.vy > 0 && this.y >= this.fl) { this.y = this.fl; this.x = clamp(this.x, Math.min(50, h + 1 - X), Math.max(50, 99 - h + X)); this.mode = 'lie'; this.rot0 = (hash(Math.floor(this.x * 9) + this.seed) - .5) * .13; this.hop = 1.2; Snd.fx('tap', { v: .3, rate: 1.1, pan: this.x / 100 - .5 }); } }
  drop(vx, vy, fl) { this.loose = true; this.mode = 'fly'; this.after = this.to = null; this.vx = vx; this.vy = vy; this.fl = fl; }
}
// here. have it
function give(w) { w.mode = 'fly'; w.loose = true; w.after = Story.T; Snd.fx('slip', { v: .16, rate: 1.7 }); }
// is this on top of them?
const hits = (p, x, y, hw = 0) => { const h = p.head, k = p.s, foot = p instanceof Face ? h[1] + 5 * k : p.y; if (y < h[1] - 9 * k || y > foot + 1) return false; const u = clamp((y - h[1]) / Math.max(1, foot - h[1])), cx = lerp(h[0], p.x, u); return Math.abs(clamp(cx, x - hw, x + hw) - cx) < 5.6 * k + 1; };

// ---------- putting it on, and taking it off ----------
function wear(p, w) { const t = { k: w.what, w, t0: Loop.t, from: spool(w.strokes(0)), S: [] }; w.on = w.quick = false; w.mode = 'worn'; w.to = w.after = null; (p.things = p.things || []).push(t); Snd.fx('knit', { v: .2, pan: p.x / 100 - .5 }); return t; }
// everything somebody's got on. back: the things that go behind them
function dress(p, back) { const J = Object.assign(p.joints(), {}), h = p.hd; J.eyes = J.eyes || [h[0] + p.lx * 1.5 + .1, h[1] - .8 + p.ly * 1.35]; J.mouth = J.mouth || [h[0] + p.lx * 1.2, h[1] + 2.6 + p.ly * .95]; J.wide = J.wide || 2.5; if (!back) p.self = p.out.slice(); let up = 0;
  for (const t of p.things.slice().sort((a, b) => THINGS[a.k].z - THINGS[b.k].z || a.t0 - b.t0)) { const D = THINGS[t.k], n = p.out.length, f = back ? D.back : D.put; if (f) f(p, J, t, up); if (!back && D.hat) up += D.hat; let S = p.out.slice(n); const k = clamp((Loop.t - t.t0) * 3); if (k < 1) { S = knit(t.from, S, k); p.out.length = n; p.out.push(...S); } t.S = back ? S : D.back ? t.S.concat(S) : S; } if (!back) p.hats = up; }

// ---------- the things ----------
// w: the word. says: what he comes out with when he gets it. id: what she makes of it. z: what goes on top of what. hat: how high it is, so the next hat can go on it
const THINGS = {
  // what they told her on tuesday
  bike: { w: 'MOTORCYCLE', says: 'vroom', z: 0, back(q) { const d = q.dir_ || 1, a = -(q.far || 0) * .22 * d; for (const c of [-9.6, 10.2]) { const x = c * d; q.O(x, -4.7, 4.8, 4.8, { r: .3 }); q.O(x, -4.7, 4.2, 4.2, { r: .36, more: .5 }); q.O(x, -4.7, 3.5, 3.5, { r: .3, more: .3 }); q.O(x, -4.7, .9, .9, { r: .2, more: .2 }); for (let i = 0; i < 3; i++) { const u = a + i * TAU / 3; q.L([x + Math.cos(u) * 1.1, -4.7 + Math.sin(u) * 1.1, x + Math.cos(u) * 3.4, -4.7 + Math.sin(u) * 3.4], { r: .22, flick: 0 }); } } const L = (v, o) => q.L(v.map((n, i) => i % 2 ? n : n * d), o); L([-9.6, -4.7, -4.4, -9.6, 4.6, -10, 7.6, -9]); L([-9.6, -4.7, -1.6, -4.4, 4.6, -9.8]); L([10.2, -4.7, 7.8, -12, 6.6, -15.4]); L([3.8, -16.6, 6.6, -15.4, 7.8, -16.4]); L([-9.4, -11.4, -5.8, -10.2, 0, -10.6, 1.6, -11.6]); L([1.4, -10.4, 3.4, -13.2, 6.8, -12.6, 7.2, -10, 1.4, -10.2]); L([-1.4, -4.4, -8, -2.8, -14.4, -3.2], { r: .3, flick: 0 }); q.O(9.4 * d, -13.2, 1.5, 1.6); q.L(zig(0, -6.4, 2.2, 1.4, 6), { flick: 0 }); }, put(q) { if (q.still) return; const d = q.dir_ || 1, go = Math.floor(q.t * 5) % 3; for (let i = 0; i <= go; i++) q.O((-16.4 - i * 3) * d, -3.6 - i * 1.6, 1 + i * .5, .9 + i * .4, { r: .18 }); } },
  bear: { w: 'BEAR', says: 'he won' }, // nobody wears him. he's a bear
  crown: { w: 'CANADA', says: 'kneel', z: 4, hat: 5, put(q, J, t, up) { const [x, y] = J.head, b = y - 5.4 - up; q.hide(x - 3.4, b - 1.6, x + 3.4, b - 1.6, 2, 2); q.L(rel([-5.2, .7, -6.2, -5.4, -2.8, -2.2, 0, -7, 2.9, -2.3, 6.3, -5.7, 5.3, .5, 0, 1.2, -5.3, .7], x, b), { hard: 1, flick: 0, r: .24 }); q.L(rel([-5.3, -.9, 0, -.3, 5.4, -1], x, b), { r: .18 }); for (const [u, v] of [[-6.2, -6], [0, -7.7], [6.4, -6.3]]) q.D(x + u, b + v, .5); for (const u of [-2.8, 0, 2.8]) q.O(x + u, b - 1.8, .6, .6, { r: .17, more: .1 }); } },
};
