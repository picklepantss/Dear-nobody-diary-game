// ---------- wool ----------
// She's scribbled somebody out, and it was all one line. So if you find the end of it, it comes undone.
// It isn't in the game at the moment (it's not in order.txt). It's for thursday. Whoever uses it starts the night with Story.ball = null and Story.away = false.

class Tangle {
  // home: where the loose end sticks out. head: whose head it goes round and round
  constructor(x, y, w, h, home, head) { const r = rng(12), P = [], go = (u, v) => P.push(x + u * w * .5, y - h + v * h), zag = (a, b, n) => { for (let i = 0; i <= n; i++) go((i % 2 ? 1 : -1) * (.72 + .3 * r()), lerp(a, b, i / n) + (i % 2 ? .035 : -.03) + (r() - .5) * .03); }, far = () => { let d = 0; for (let i = 2; i < P.length; i += 2) d += dist(P[i - 2], P[i - 1], P[i], P[i + 1]); return d; };
    // whoever it is, from the feet up. then the face, and then the face again. so the face is the first thing that comes back
    zag(1, .5, 9); zag(.54, .98, 7); for (let i = 0; i <= 7; i++) go(.86 - 1.72 * i / 7, i % 2 ? .5 + .05 * r() : .92 + .06 * r()); const neck = far(); zag(.5, .01, 8); zag(.03, .47, 8); zag(.44, .1, 6);
    for (let i = 0; i < 58; i++) { const a = i * .74, k = 4.4 + 1.9 * Math.sin(i * .9); P.push(head[0] + Math.cos(a) * k * 1.12, head[1] + Math.sin(a) * k * 1.16); }
    const st = this.st = draw(P, { r: .25, w: .5, flick: 0, id: 1771, dry: 0 }), all = st.S[st.S.length - 1]; Object.assign(this, { on: true, f: 1e9, all, neck: all * neck / far(), n: 0, home, e: home.slice(), ev: [0, 0], loose: false, by: null, busy: false, times: 0 }); Live.all.push(this); }
  // where it's come undone as far as
  tip() { const { p, S } = this.st; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= this.n) a = m; else b = m; } const u = clamp((this.n - S[a]) / Math.max(1e-4, S[b] - S[a])); return [lerp(p[2 * a], p[2 * b], u), lerp(p[2 * a + 1], p[2 * b + 1], u), a]; }
  get shown() { return this.n / this.all; }
  // how big the ball of it is, at whoever's end
  get ball() { return Math.sqrt(Math.max(0, this.all - this.n - 60) / this.all) * 4.7; }
  *scribble(v = 600) { this.busy = true; this.by = null; while (this.n < this.all) { yield 0; this.n = Math.min(this.all, this.n + v * (.8 + .4 * Math.sin(this.n * .021)) * Loop.dt); const q = this.tip(); Pen.at(q[0], q[1], true); Pen.rush = true; } Pen.up(); this.busy = false; if (!this.loose) { this.loose = true; const q = this.tip(); this.e = [q[0], q[1]]; } this.ev = [90, -160]; Snd.fx('stretch', { v: .22, rate: 1.7, pan: -.4 }); }
  // while she's sitting there, the last bit of it hangs on
  pull(mm) { if (this.busy || !this.loose) return; const was = this.n; this.n = Math.max(Story.away ? 0 : this.all * .04, this.n - mm); if (Math.floor(was / 34) !== Math.floor(this.n / 34)) Snd.fx('slip', { v: .11, rate: 1.3 + .9 * (1 - this.shown), vary: .2, pan: -.4 }); }
  has(x, y) { return this.on && this.loose && !this.busy && dist(x, y, ...this.e) < 8; }
  // rattle: there's something going off in there
  live(dt) { this.rattle = approach(this.rattle || 0, 0, 5, dt); this.quick = this.busy || !!this.by || this.rattle > .05 || Math.hypot(...this.ev) > 3; if (!this.loose) return; const e = this.e, v = this.ev, F = Finger;
    if (this.by) { const you = this.by === 'you', x = e[0], y = e[1], h = you ? [F.x, F.y - (F.mouse ? 0 : 5)] : this.by.paw; e[0] = approach(x, h[0], 28, dt); e[1] = approach(y, h[1], 28, dt); if (you) this.pull(dist(x, y, ...e) * 6.4); v[0] = v[1] = 0; if (this.n < 12) this.off(); return; }
    // it's springy
    v[0] += (60 * (this.home[0] - e[0]) - 3.4 * v[0]) * dt; v[1] += (60 * (this.home[1] - e[1]) - 3.4 * v[1]) * dt; e[0] += v[0] * dt; e[1] += v[1] * dt; }
  pick() { const w = this; w.by = 'you'; Finger.far = 9; Snd.fx('slip', { v: .16, rate: 1.7 }); return { mode: 'held', let() { if (w.by === 'you') w.by = null; } }; }
  // that's all of it
  off() { const you = this.by === 'you', B = Story.ball = new Ball(this.e[0], this.e[1], this.ball); this.n = 0; this.on = false; this.by = null; Live.all.splice(Live.all.indexOf(this), 1); Snd.fx('pop', { v: .3, rate: .8 }); if (you && Finger.on) Finger.word = B.pick(); }
  ink(k) { const Z = this.rattle > .05 ? this.rattle : 0, dx = Z * (k % 2 ? 1 : -1), dy = Z * (hash(k) - .7), st = Z ? Object.assign({}, this.st, { p: this.st.p.map((v, i) => v + (i % 2 ? dy : dx)) }) : this.st, { p, S } = st, put = Live.put, [tx, ty, a] = this.tip(); if (this.n > 1) { for (let i = 1; i <= a; i++) bit(st, i, put); put(CREAM, p[2 * a], p[2 * a + 1], tx, ty, .25, .25, S[a], this.n, .95, 11); } if (!this.loose) return;
    // the bit that's come out. it's been a scribble, so it stays wavy
    const [x, y] = this.e, d = dist(tx, ty, x, y), out = 26 + (this.all - this.n), slack = Math.min(2.1, .5 + Math.sqrt(Math.max(0, out / Math.max(6, d) - 1)) * .75), N = Math.max(5, Math.min(26, Math.round(d / 2.7))), P = [], u = -(y - ty) / (d || 1), v = (x - tx) / (d || 1), sag = Math.min(7, 2 + d * .07), R = this.ball; for (let i = 0; i <= N; i++) { const q = i / N, s = Math.sin(q * Math.PI), w = (i % 2 ? 1 : -1) * slack * Math.min(1, s * 2.2); P.push(lerp(tx, x, q) + u * w, lerp(ty, y, q) + v * w + s * sag); } if (R < .8) P.push(x + 1.9, y - 1.7, x + 3.1, y + .1, x + 1.5, y + 1.3, x + .5, y - .1); Live.lay(draw(P, { r: .225, w: 0, t: .1, step: .7, flick: R < .8 ? 1 : 0, id: 1772, j: k % 3 + 1 })); if (R >= .8) yarn(x, y, R, (this.all - this.n) * .05, k); }
}

// a ball of it. a: how far round it's rolled
function yarn(x, y, R, a, k) { const j = k % 3 + 1, c = Math.cos(a), s = Math.sin(a), arc = (h, d, id, l = .96) => { const P = [], w = Math.sqrt(1 - h * h) * R * l; for (let i = 0; i <= 5; i++) { const u = -1 + i * .4, X = u * w, Y = h * R + (1 - u * u) * R * d; P.push(x + X * c - Y * s, y + X * s + Y * c); } Live.lay(draw(P, { r: .19, w: .05, t: .06, flick: 0, id, j })); }, hide = stroke([x, y, x + .02, y], { id: 5, r: 1, kind: HIDE }); hide.W[0] = hide.W[1] = R * .94; hide.fl = 1; Live.lay(hide); Live.lay(loop(x, y, R, R * .97, { r: .23, id: 1780, more: .5 })); if (R < 1.6) return;
  arc(-.55, .3, 1781); arc(-.1, .34, 1782); arc(.32, .32, 1783); const u = -s, v = c; { const c0 = u * .98 + c * .2, s0 = v * .98 + s * .2; for (const [h, id] of [[-.35, 1784], [.2, 1785]]) { const P = [], w = Math.sqrt(1 - h * h) * R * .9; for (let i = 0; i <= 4; i++) { const q = -1 + i * .5, X = q * w, Y = h * R - (1 - q * q) * R * .24; P.push(x + X * c0 - Y * s0, y + X * s0 + Y * c0); } Live.lay(draw(P, { r: .18, w: .05, t: .06, flick: 0, id, j })); } } }
class Ball {
  constructor(x, y, R) { Object.assign(this, { x, y, R: Math.max(3.6, R), vx: 0, vy: 0, a: 0, on: true, f: 1e9, mode: 'free', stuck: null, wait: 0, yours: 0 }); Live.all.push(this); }
  has(x, y) { return this.on && dist(x, y, this.x, this.y) < Math.max(7.5, this.R + 3); }
  pick() { const b = this; b.stuck = null; b.mode = 'held'; front(b); Finger.far = 9; Snd.fx('tap', { v: .2, rate: 1.4 }); return { mode: 'held', let() { b.mode = 'free'; b.vx = clamp(b.vx, -230, 230); b.vy = clamp(b.vy, -260, 200); b.yours = 1.6; } }; }
  hit(vx, vy, v = .5) { this.vx = vx; this.vy = vy; this.stuck = null; Snd.fx('tap', { v, rate: .9, pan: this.x / 100 - .5 }); Snd.fx('put', { v: v * .4, rate: 1.8, cut: .16 }); }
  live(dt) { const x0 = this.x, y0 = this.y, R = this.R, X = Ink.X; this.yours -= dt; this.wait -= dt;
    if (this.stuck) { const h = this.stuck.head; this.x = h[0] + 1; this.y = h[1] - 8.6 * this.stuck.s - R * .6; this.quick = false; return; }
    if (this.mode === 'held') { const F = Finger; this.x = approach(x0, F.x, 26, dt); this.y = Math.min(approach(y0, F.y - (F.mouse ? 0 : 6), 26, dt), Story.floor - R); this.vx = approach(this.vx, (this.x - x0) / Math.max(dt, .002), 16, dt); this.vy = approach(this.vy, (this.y - y0) / Math.max(dt, .002), 16, dt); this.a += (this.x - x0) / R; this.quick = true; return; }
    this.vy += 430 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.a += (this.x - x0) / R; const fl = Story.floor - R; if (this.y >= fl) { this.y = fl; if (this.vy > 34) { Snd.fx('tap', { v: Math.min(.4, this.vy / 420), pan: this.x / 100 - .5 }); this.vy *= -.42; } else this.vy = 0; this.vx *= Math.exp(-dt * 2.4); if (Math.abs(this.vx) < 4) this.vx = 0; }
    if (this.x < R - X || this.x > 100 + X - R) { this.x = clamp(this.x, R - X, 100 + X - R); this.vx *= -.6; Snd.fx('tap', { v: .2 }); } this.quick = Math.hypot(this.vx, this.vy) > 4;
    // you threw it at somebody
    if (this.yours > 0 && this.wait <= 0 && Math.hypot(this.vx, this.vy) > 55) for (const p of Story.cast) if (p.on && p.f > 1e8 && hits(p, this.x, this.y, R)) { bonk(p); this.vx *= -.45; this.vy = -Math.abs(this.vy) * .4 - 30; this.wait = .5; break; } }
  ink(k) { yarn(this.x, this.y, this.R, this.a, k); if (this.stuck) return; const d = Math.sign(this.vx) || -1, x = this.x - d * this.R * .7, y = this.y + this.R * .8; Live.lay(draw([x, y, x - d * 2.4, y + .1, x - d * 4, y - 1.2, x - d * 5.6, y, x - d * 7, y - .5], { r: .21, w: .05, t: .1, flick: 1, id: 1786, j: k % 3 + 1 })); }
}
function bonk(p) { const h = p.head, d = h[0] > 50 ? -1 : 1; p.hop = 1.6; p.ow = .8; if (p.toss) p.toss(); const q = new Say('ow', h[0] + d * 5 * p.s, h[1] - 6.4 * p.s, { d, size: 2.7, seed: 8, life: .9 }), end = q.end; p.mask = 'shock'; q.end = () => { p.mask = null; end.call(q); }; Snd.fx('pop', { v: .4, rate: .62, pan: p.x / 100 - .5 }); Snd.fx('tap', { v: .5, rate: .8 }); }
