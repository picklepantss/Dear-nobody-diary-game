// ---------- what every scene has ----------
class Stage { constructor(x, y, z) { this.cam = new Cam(x, y, z); this.words = []; this.busy = {}; this.seen = new Set(); this.pops = []; this.age = 0; }
  fit() {}
  // is the light on this, for how long, and how many separate times
  on(k, x, y, r, dt) { const p = this.cam.view(x, y), h = near(p[0], p[1], r * this.cam.z + L.r * .45); const o = this.busy[k] || (this.busy[k] = { t: 0, off: 9, n: 0, all: 0 }); if (h) { if (o.off > .8) o.n++; o.t += dt; o.all += dt; o.off = 0; if (o.t > .3) this.seen.add(k); } else { o.off += dt; if (o.off > .5) o.t = 0; } return o; }
  lw() { return this.cam.world(L.x, L.y); }
  put(s, x, y, o) { const w = new Words(s, x, y, o); this.words.push(w); return w; }
  *write(s, x, y, o = {}) { const w = this.put(s, x, y, o); yield* this.pen(words(w, o)); return w; }
  scrawl(c) { for (const w of this.words) w.draw(c); if (this.marks) for (const m of this.marks) m.draw(c); }
  // she only has one pen. whoever wants it waits
  *pen(g) { while (this.penBusy) yield 0; this.penBusy = 1; const r = yield* g; this.penBusy = 0; return r; }
  view1(p, flat) { return flat ? p : this.cam.view(p[0], p[1]); }
  // draw something, now, by hand. d: how long it takes her
  *sketch(k, d, o = {}) { if (k.f > 0) return; k.f = .0001; yield* this.pen(this.sketch0(k, d, o)); }
  *sketch0(k, d, o) { const a = this.view1(k.from()), far = dist(Hand.x, Hand.y, a[0], a[1]); Hand.nib(a[0], a[1], false); yield Hand.show ? Math.min(.22, far / 1500) : .16; const L = k.len(), t = G.t, D = d || clamp(L / 1250, .25, 3); while (k.f < 1) { const u = clamp((G.t - t) / D); k.f = Math.max(k.f, clamp(u + .012 * Math.sin(u * 40) * (1 - u))); if (k.tip) { const v = this.view1(k.tip); Hand.nib(v[0], v[1], true); } yield 0; } if (o.id) yield () => !Voice.now; }
  *mark(P, o = {}) { const m = new Mark(P, o); (this.marks || (this.marks = [])).push(m); yield* this.pen(this.mark0(m, o)); return m; }
  *mark0(m, o) { const L = pathLen(m.P), D = o.d || clamp(L / 900, .12, 1.4), a = this.view1(m.spot(0)); Hand.nib(a[0], a[1], false, o.col); yield .12; const t = G.t; while (m.f < 1) { m.f = clamp((G.t - t) / D); const v = this.view1(m.spot(m.f)); Hand.nib(v[0], v[1], true, o.col); yield 0; } }
  nib(c) { flat(c); Hand.draw(c); this.cam.on(c); }
  // small written noises: quack, ha ha, plop. they pop up where the noise came from and are gone
  pop(s, x, y, o = {}) { this.pops.push(Object.assign({ s, x, y, t: 0, d: 1.1, size: 20, vx: 0, vy: -9, r: (Math.random() - .5) * .3, seed: Math.floor(Math.random() * 999) }, o)); }
  popTick(dt) { for (const p of this.pops) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.pops = this.pops.filter(p => p.t < p.d); }
  popDraw(c) { for (const p of this.pops) { const k = backOut(clamp(p.t / .16)), a = 1 - inv(p.t, p.d - .22, p.d); c.save(); c.translate(p.x, p.y); c.rotate(p.r + (hash(p.seed + BOIL) - .5) * .04); c.scale(k, k); c.globalAlpha = a; c.font = `${p.size}px ${FONT}`; c.textAlign = 'center'; if (p.halo) { c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = PAPER; c.strokeText(p.s, 0, 0); } c.fillStyle = p.col || INK; c.fillText(p.s, 0, 0); c.restore(); } } }
// things she drew that don't move get drawn once, in both pens, and kept
class Plates { constructor(x, y, w, h, fn) { this.r = [x, y, w, h]; this.fn = fn; } put(c, k = 1) { const K = Math.min(V.K * k, 2.4), n = NIGHT ? 'n' : 'd'; if (this.k !== K) { this.n = this.d = null; this.k = K; } if (!this[n]) { const sv = CTX.c; this[n] = new Plate(...this.r, K, q => { CTX.c = q; this.fn(q); }); CTX.c = sv; } this[n].put(c); } drop() { this.n = this.d = null; } }
function label(c, s, x, y, z, o = {}) { const W0 = tw(s, z) * (o.sx || 1), X0 = o.mid ? x - W0 / 2 : x; if (REC) { const r = o.r || 0, q = rot([X0, y - z * .3, X0 + W0, y - z * .3, X0 + W0, y - z * .7, X0, y + z * .2], r, x, y); return jot(q, W0 * 2.2, (c, f) => label(c, s, x, y, z, Object.assign({}, o, { f }))); } const f = o.f == null ? 1 : o.f; c.save(); c.translate(x, y); c.rotate(o.r || 0); if (o.sx) c.scale(o.sx, 1); if (f < 1) { c.beginPath(); c.rect((o.mid ? -W0 / 2 : 0) - 3, -z, W0 * f + 3, z * 1.6); c.clip(); } c.font = `${z}px ${FONT}`; c.fillStyle = o.col || INK; if (o.mid) c.textAlign = 'center'; c.fillText(s, 0, 0); if (o.bold) c.fillText(s, .6, .3); c.restore(); const e = rot([X0 + W0 * f, y - z * (.12 + .3 * Math.abs(Math.sin(f * s.length * 2.6)))], o.r || 0, x, y); return e; }
// things seen through something: a window, a screen
function through(c, P, fn) { if (REC) { const keep = REC, sub = REC = []; fn(c); REC = keep; const L = sub.reduce((a, q) => a + q.len, 0); return jot(P, L, (c, f) => { c.save(); c.beginPath(); pathOf(c, P); c.closePath(); c.clip(); const e = playOps(c, sub, f * L, 0); c.restore(); return e; }); } c.save(); c.beginPath(); pathOf(c, P); c.closePath(); c.clip(); fn(c); c.restore(); }
function playOps(c, ops, upto, gap) { let a = 0, e = null; for (const q of ops) { if (a >= upto) break; const f = clamp((upto - a) / q.len); const r = q.run(c, f); if (r && r.length === 2) e = r; a += q.len + gap; } return e; }
// ---------- a drawing being made. fn draws it; f is how much of it exists yet ----------
class Sketch { constructor(fn, o = {}) { this.fn = fn; this.f = o.done ? 1 : 0; this.o = o; this.set = {}; this.tip = null; this.at = o.at || null; }
  ops() { const k = NIGHT ? 'n' : 'd'; let q = this.set[k]; if (!q) { const keep = REC, ops = REC = []; this.fn(CTX.c); REC = keep; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, L = 0; for (const p of ops) { x0 = Math.min(x0, p.box[0]); y0 = Math.min(y0, p.box[1]); x1 = Math.max(x1, p.box[2]); y1 = Math.max(y1, p.box[3]); L += p.len + 16; } q = this.set[k] = { ops, L, box: [x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32], n: 0, a: 0, cv: null }; } return q; }
  len() { const n = NIGHT; palette(false); const L = this.ops().L; palette(n); return L; } from() { const n = NIGHT; palette(false); const p = this.ops().ops[0].from; palette(n); return p; }
  draw(c) { if (this.f <= 0) return; const q = this.ops(), K = Math.min(V.K * (this.o.k || 1), 2.4), b = q.box, up = this.f * q.L; if (!q.cv || q.K !== K) { q.K = K; q.cv = document.createElement('canvas'); q.cv.width = Math.ceil(b[2] * K); q.cv.height = Math.ceil(b[3] * K); q.n = 0; q.a = 0; } const B = BOIL; BOIL = 0; while (q.n < q.ops.length && q.a + q.ops[q.n].len <= up + .01) { const x = q.cv.getContext('2d'), sv = CTX.c; CTX.c = x; x.setTransform(K, 0, 0, K, -b[0] * K, -b[1] * K); const r = q.ops[q.n].run(x, 1); CTX.c = sv; q.a += q.ops[q.n].len + 16; q.n++; } c.drawImage(q.cv, b[0], b[1], q.cv.width / K, q.cv.height / K); if (q.n < q.ops.length && up > q.a) { const r = q.ops[q.n].run(c, clamp((up - q.a) / q.ops[q.n].len)); if (r && r.length === 2) this.tip = r; } BOIL = B; }
  drop() { for (const k in this.set) this.set[k].cv = null; } }
// a line put through something, or over it
class Mark { constructor(P, o = {}) { this.P = resample(P, 4); this.o = o; this.f = 0; this.seed = o.seed || Math.floor(hash(P[0] * 7 + P[1]) * 9999); } spot(f) { return at(this.P, f); } draw(c, dx = 0, dy = 0) { if (this.f > 0) ink(c, dx || dy ? move(this.P, dx, dy) : this.P, { w: this.o.w || 2.4, seed: this.seed, f: this.f, col: this.o.col, jit: .4 }); } }
const scratch = (x, y, w, h, seed = 1, n = 9) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, a = i % 2; o.push(x + w * (a ? .92 + hash(seed + i) * .12 : hash(seed + i) * .1 - .03), y + h * clamp(u + (hash(seed + i * 3) - .5) * .25)); } return soft(o); };
const holes2 = (c, y, h) => { for (let v = 70 + 96 * Math.floor((y - 70) / 96); v < y + h + 10; v += 96) { dot(c, 22, v, 6.6, NIGHT ? '#0f0c0b' : '#3b2c20'); ink(c, ring(22, v, 6.6, 6.6, 16), { w: .9, col: '#7b6345', seed: v }); } };
// what she writes across the top of a picture. older lines move up as she goes on
class Notes { constructor(o = {}) { this.l = []; this.x = o.x || 34; this.y = o.y || 100; this.gap = o.gap || 37; this.size = o.size || 32; this.keep = o.keep || 2; }
  cx() { return this.x + Math.max(0, (V.w - 390) / 2); }
  *write(s, o = {}) { const w = new Words(s, this.cx(), this.y, Object.assign({ size: this.size, flat: 1 }, o)); let z = w.size; while (w.w > 390 - this.x - 18 && z > 20) { z -= 1; w.size = z; w.w = tw(s, z); } w.ty = this.y; for (const q of this.l) q.ty -= this.gap; this.l.push(w); if (this.l.length > 1) yield .2; yield* G.scene.pen(words(w, Object.assign({ flat: 1 }, o))); w.t = G.t; return w; }
  clear() { for (const q of this.l) q.ty -= 160; }
  tick(dt) { for (const q of this.l) q.y = approach(q.y, q.ty, 7, dt); this.l = this.l.filter(q => q.y > this.y - this.gap * this.keep - 4 || q.f < 1); }
  draw(c) { for (const q of this.l) { const lo = this.y - this.gap * (this.keep - 1); q.a = clamp(1 - (lo - q.y) / (this.gap * .8)); if (q.a > .01) q.draw(c); } } }
// the television downstairs. it talks, and every so often a room full of strangers laughs
const Telly = { t: 4, on: true, laugh: 0, n: 0, gap: 7.2, vol: 1, tick(dt, f) { if (!this.on) { this.laugh = 0; return; } this.t -= dt; this.laugh = Math.max(0, this.laugh - dt); if (this.t <= 0) { this.n++; this.dur = [2.5, 2.1, 2.9][this.n % 3]; this.laugh = this.dur; this.t = this.gap + hash(this.n * 7) * 2.4; Snd.fx('laugh' + (this.n % 3 + 1), { v: .55 * this.vol, lp: this.lp, pan: this.pan, vary: 0 }); if (f) f(this.dur); } } };
