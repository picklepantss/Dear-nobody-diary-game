// ---------- one phone call ----------
// Courtney's got a phone in her bag. There's a line that comes out of it, and a line has to go somewhere.

// a bubble, round something that's x0, y0 to x1, y1. to: whose it is. buzz: it's coming out of a phone, so it's got corners
function balloon(x0, y0, x1, y1, to, o = {}) { const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = Math.max(1, Math.round(h / 4.4)), S = [], P = []; for (let i = 0; i < n; i++) { const y = y0 + h * (i + .5) / n; S.push(stroke([x0 + 1, y, x1 - 1, y + .1], { r: h / n / 2 + 1.3, kind: HIDE, id: 5, land: 1, dry: 0 })); }
  if (o.buzz) { const N = 15, aim = Math.atan2(to[1] - cy, to[0] - cx); let best = 0; for (let i = 0; i < N; i++) if (Math.cos(i / N * TAU - aim) > Math.cos(best / N * TAU - aim)) best = i; for (let i = 0; i <= N * 2; i++) { const a = i / N / 2 * TAU, k = i % 2 ? 1.02 : 1.3 + .12 * hash(i * 3 + (o.id || 0)); P.push(...(i === best * 2 || i === (best + N) * 2 ? to : [cx + Math.cos(a) * (w / 2 + 1) * k, cy + Math.sin(a) * (h / 2 + 1.4) * k])); } S.push(draw(P, { r: .2, w: .12, hard: 1, flick: 0, id: o.id || 953 })); return S; }
  const t = clamp(to[0] + Math.sign(cx - to[0]) * 2, x0 + 4, x1 - 5); S.push(draw([t + 2.6, y1 + 1.4, lerp(t, x1, .7), y1 + 1.7, x1 + 1.3, y1, x1 + 1.8, cy, x1 + .9, y0 - .6, cx + w * .2, y0 - 1.7, cx - w * .25, y0 - 1.5, x0 - .8, y0 - .5, x0 - 1.7, cy, x0 - 1, y1 + .3, lerp(x0, t, .55), y1 + 1.6, t - .3, y1 + 1.6, to[0], to[1], t + 2, y1 + 1.1], { r: .19, w: .16, id: o.id || 950 })); return S; }
// somebody asking. the bit that matters gets a line of its own, because it might not stay there. big: some words, or a Word
class Asks extends Say { constructor(p, s, big, o = {}) { super('', 0, 0, { life: 1e9 }); const sd = o.seed || 20, own = typeof big === 'string', z = 3, Z = own ? o.Z || 5 : big.z, line = (x, y) => words(s, x, y, { size: z, seed: sd, gap: 1.6 }), loud = (x, y) => words(big, x, y, { size: Z, seed: sd + 1, r: .235 }), mark = (x, y) => words(o.mark || '?', x, y, { size: Z, seed: sd + 2, r: .23 }), bw = own ? loud(0, 0).w : big.w, W = Math.max(line(0, 0).w, bw + 1 + mark(0, 0).w) + 1.6, h = p.head, X = clamp(h[0] - W * .36, 56 - Ink.X * .2, 95 - W + Ink.X * .6), b = h[1] - 14.6 * p.s, a = b - Z * 2 - 1.5; this.gap = [X + .8 + bw / 2, b]; this.S = [...balloon(X, a - z * 1.7, X + W, b + .5, [h[0] - 1, h[1] - 8.4 * p.s], { id: 950 + sd % 9 }), ...line(X + .8, a), ...(own ? loud(X + .8, b) : []), ...mark(X + .8 + bw + 1, b)]; } }
// what comes out of it
class Buzz extends Say { constructor(s, C, o = {}) { super('', 0, 0, { life: o.life || 1.15 }); const z = o.size || 2.9, W = words(s, 0, 0, { size: z }).w, t = C.tip, x = t[0] - W / 2 + 1.4, y = t[1] - 5.4; this.S = [...balloon(x, y - z * 1.6, x + W, y + .5, [t[0], t[1] - .2], { buzz: 1, id: 955 }), ...words(s, x + .3, y, { size: z, seed: 7, r: .185 + z * .01 })]; } }

// somebody saying something over the top of their own head
class Over extends Say { constructor(p, s, o = {}) { super('', 0, 0, { life: o.life || 1.4 }); const z = o.size || 3.6, k = { size: z, seed: o.seed || 31, r: .185 + z * .01 }, W = o.w || words(s, 0, 0, k).w, h = p.head, x = this.x = h[0] - W / 2 + (o.dx || 0), y = this.y = h[1] - 13.4 * p.s; this.back = balloon(x, y - z * 1.7, x + W, y + .6, [h[0] + 1, h[1] - 9.8 * p.s], { id: 950 + (o.seed || 31) % 9 }); this.k = k; this.says(s); } says(s) { this.S = [...this.back, ...(s ? words(s, this.x, this.y, this.k) : [])]; } }
// a noise. or three people making one
class Loud { constructor(s, x, y, z, life) { const o = { size: z, seed: 12, r: .19 + z * .012 }, w = words(s, 0, 0, o).w; Object.assign(this, { S: bare(words(s, clamp(x - w / 2, 1.5 - Ink.X, 98.5 + Ink.X - w), y, o)), on: true, quick: true, f: 1e9, t: 0, life }); Live.all.push(this); } live(dt) { this.t += dt; if (this.t > this.life) this.end(); } end() { this.on = false; const i = Live.all.indexOf(this); if (i >= 0) Live.all.splice(i, 1); }
  ink(k) { const u = 1.5 * (1 - clamp(this.t / this.life)); for (const st of this.S) { const a = (hash(k * 7 + st.c * 3) - .5) * u, b = (hash(k * 5 + st.c * 11) - .5) * u; Live.lay(Object.assign({}, st, { p: Array.from(st.p, (v, i) => v + (i % 2 ? b : a)) })); } } }

// and what she said, before she's said it
class Blank extends Say { constructor(D) { super('', 0, 0, { life: 1e9 }); const h = D.head, x = this.x = h[0] + 3, y = this.y = h[1] - 14; this.S = balloon(x, y - 5.6, x + 27, y + .8, [h[0] + 2, h[1] - 8.4 * D.s], { id: 957 }); }
  // that's what she said
  *fill(s) { const W = this.W = words(s, this.x + 1.4, this.y - .4, { size: 4.4, r: .24, seed: 52 }), C = this.C = clock(W, 84); this.g = 0; this.quick = true; while (this.g < C.d) { yield 0; this.g = Math.min(C.d, this.g + Loop.dt * 3); Pen.at(...nib(W, C, this.g)); } Pen.up(); this.quick = false; }
  ink() { super.ink(); if (this.W) Live.upto(this.W, this.C, this.g); } }

// it's got an aerial. it was a while ago
class Cell extends Person { constructor(x, y) { super(x, y, { s: 1, seed: 90 }); }
  get tip() { return this.at(1.5, -11.6); }
  make() { this.g = 'box'; this.hide(0, -1.8, 0, -5.2, 2, 2); this.L([-1.9, 0, -2.1, -6.6, 1.9, -6.9, 2, -.1, -2, .1], { hard: 1, flick: 0, w: .1 }); this.L([-1.2, -5.8, 1.1, -5.9, 1.1, -4.5, -1.2, -4.4, -1.2, -5.8], { hard: 1, flick: 0, r: .17, w: .06 }); for (let i = 0; i < 6; i++) this.D(-1 + i % 3, -3.2 + (i > 2 ? 1.4 : 0), .24); this.L([1.3, -7, 1.5, -10.6], { r: .24, flick: 0 }); this.O(1.5, -11.1, .5, .5, { more: .8 }); }
  act(dt) { this.hop = approach(this.hop, 0, 12, dt); this.rot = this.hop > .1 ? Math.sin(this.t * 70) * .05 * this.hop : 0; this.quick = this.hop > .1; } blink() {} has() { return false; } }
// and this one's on the wall by the trash cans
class Booth extends Cell { constructor(x, y) { super(x, y); this.s = 1.1; this.seed = 93; this.hung = false; }
  make() { this.g = 'box'; this.hide(0, -2.8, 0, -7.4, 3, 3); this.L([-3, 0, -3.1, -9, -2.2, -10.2, 2.4, -10.3, 3.1, -9.2, 3.2, -.1, -3.1, .1], { flick: 0, w: .14 }); for (const d of [-1, 1]) this.L([d * .9, .2, d * .95, 3.3], { flick: 0 }); this.L([.2, -8.7, 2, -8.8], { r: .25, flick: 0 }); for (let i = 0; i < 9; i++) this.D(-.1 + i % 3 * 1, -6.9 + Math.floor(i / 3) * 1.3, .22); this.L([-.4, -2, 2, -2.1, 2.1, -1.1, -.4, -1, -.5, -2], { hard: 1, flick: 0, r: .17, w: .06 }); if (this.hung) receiver((a, o) => this.L(a, o), -2.4, -5.4); else this.L([-2.4, -7.6, -1.6, -6.9, -2.5, -6.4], { r: .22 }); } }
// the bit you hold
function receiver(L, x, y) { L([x - 1.7, y - 3.9, x - .2, y - 4.2, x + 1.2, y - 2, x + 1.3, y + 1.6, x + .1, y + 3.9, x - 1.6, y + 3.9], { r: .22, flick: 0, w: .06 }); L([x - 1.7, y - 3.9, x - 1.5, y - 2.7, x - .4, y - 2.1, x - .2, y + 1.5, x - 1.4, y + 2.4, x - 1.6, y + 3.9], { r: .22, flick: 0, w: .06 }); }

// ---------- the line ----------
// near, far: how much of it there is, from her phone to the other end. what somebody says goes along it, and you can see it go
class Wire {
  constructor(a, b, mid) { Object.assign(this, { a, b, mid, on: true, f: 1e9, t: 0, near: 0, far: 0, say: null, twang: 0, fuzz: 0, quick: false }); Live.all.unshift(this); this.lay(); }
  lay() { const Q = curve([this.a(), ...(typeof this.mid === 'function' ? this.mid() : this.mid), this.b()].map(p => [p[0], p[1]]), 1), D = [0]; for (let i = 1; i < Q.length; i++) D.push(D[i - 1] + dist(...Q[i - 1], ...Q[i])); this.Q = Q; this.D = D; this.len = D[D.length - 1]; }
  // u: 0 is her phone, 1 is the other end
  at(u) { const { Q, D } = this, d = clamp(u) * this.len; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const k = (d - D[i - 1]) / Math.max(1e-4, D[i] - D[i - 1]), p = Q[i - 1], q = Q[i], l = Math.max(1e-4, D[i] - D[i - 1]); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), (q[0] - p[0]) / l, (q[1] - p[1]) / l]; }
  has(x, y) { return this.on && this.far > .9 && this.Q.some(q => dist(x, y, ...q) < 3.4); }
  live(dt) { this.t += dt; this.twang = approach(this.twang, 0, 3.4, dt); this.fuzz = Math.max(0, this.fuzz - dt); this.quick = this.say != null || this.twang > .06 || this.fuzz > 0 || this.far < 1 && this.far > 0 || this.near > 0; }
  // she draws it
  *sketch(secs) { while (this.far < 1) { yield 0; this.far = Math.min(1, this.far + Loop.dt / secs); const p = this.at(this.far); Pen.at(p[0], p[1], true); Pen.rush = true; } Pen.up(); }
  // somebody at the other end said something, and you can read it all the way
  *send(secs, s, z) { let n = 0; this.say = .86; const w = new Rides(this, s, z); for (let u = .86; u > 0; u -= Loop.dt / secs) { this.say = u; const k = Math.floor((1 - u) * (secs > 1 ? 7 : 2)); if (k >= n) { n++; Snd.fx('slip', { v: secs > 1 ? .13 : .09, rate: 1.4 + (1 - u) * .9, pan: lerp(.35, -.4, u) }); } yield 0; } this.say = null; w.end(); }
  // you've drawn something across it
  cut(q) { const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, Q = this.Q.filter((_, i, a) => i % 2 === 0 || i === a.length - 1); if (this.far < 1) return false; for (let i = 2; i < q.length; i += 2) { const a = [q[i - 2], q[i - 1]], b = [q[i], q[i + 1]]; for (let j = 1; j < Q.length; j++) if (side(a, b, Q[j - 1]) !== side(a, b, Q[j]) && side(Q[j - 1], Q[j], a) !== side(Q[j - 1], Q[j], b)) return true; } return false; }
  // you've got hold of it
  pluck() { this.twang = 2.6; Snd.fx('stretch', { v: .3, rate: .8 }); }
  // the end nearest her goes first
  *reel(to, secs) { const a = this.near; for (let t = 0; t < secs; t += Loop.dt) { this.near = lerp(a, to, smooth(t / secs)); yield 0; } this.near = to; if (to >= 1) { this.on = false; const i = Live.all.indexOf(this); if (i >= 0) Live.all.splice(i, 1); } }
  ink(k) { if (this.far <= .01) return; this.lay(); const L = this.len, a = this.near * L, b = this.far * L, N = Math.ceil((b - a) / .27), P = [], hum = Math.sin(this.t * 40) * this.twang; for (let i = 0; i <= N; i++) { const d = lerp(a, b, i / N), u = d / L, [x, y, cx, cy] = this.at(u), s = this.say == null ? 0 : Math.exp(-Math.pow((d - this.say * L) / 3.4, 2)), r = 1.15 * smooth(Math.min(d, L - d) / 4) * (1 + 1.5 * s + (this.fuzz ? 1.6 * (hash(i * 3 + k * 7) - .4) : 0)), q = d / 2.35 * TAU, c = Math.cos(q) * r, n = Math.sin(q) * r + hum * Math.sin(u * Math.PI); P.push(x + cx * c - cy * n, y + cy * c + cx * n); }
    if (P.length > 3) Live.lay(draw(P, { r: .185, w: 0, t: .06, step: .8, flick: 0, id: 1791, dry: 0, j: k % 3 + 1 })); }
}
// what they said. it's in the line, so the line goes in one side of it and out the other
class Rides { constructor(R, s, z) { const W = words(s, 0, 0, { size: z, seed: 33, r: .185 + z * .01 }); Object.assign(this, { R, W, w: W.w, z, on: true, quick: true, f: 1e9 }); const i = Live.all.findIndex(o => o instanceof Asks); Live.all.splice(i < 0 ? Live.all.length : i, 0, this); } live() {} end() { this.on = false; Live.all.splice(Live.all.indexOf(this), 1); }
  ink(k) { const u = this.R.say || 0, [x, y] = this.R.at(u), w = this.w / 2, up = (hash(k * 5) - .5) * .5; Live.lay(stroke([x - w + 1, y, x + w - 1, y], { r: this.z * .8, kind: HIDE, id: 5, land: 1, dry: 0 })); for (const st of this.W) Live.lay(Object.assign({}, st, { p: Array.from(st.p, (v, i) => i % 2 ? v + y + this.z * .4 + up : v + x - w) })); } }
