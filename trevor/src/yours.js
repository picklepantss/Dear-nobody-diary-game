// ---------- there's a pen in your finger ----------
// It's her notebook, but you're in it, so whatever you draw is as real as whatever she draws.
// Over somebody's head, it rains on them. On top of somebody, they've got it for the rest of the night. Anywhere else it just stays there, and it's solid.
// Nothing waits for you to do it, and nothing has to work out what it's a picture of. It only matters where you put it.

const box = q => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < q.length; i += 2) { a = Math.min(a, q[i]); c = Math.max(c, q[i]); b = Math.min(b, q[i + 1]); d = Math.max(d, q[i + 1]); } return [a, b, c, d]; };
const touching = (p, q, m = 0) => p[0] < q[2] + m && p[2] > q[0] - m && p[1] < q[3] + m && p[3] > q[1] - m;
// a finger says a lot more points than it means
function thin(p, e = .16) { const n = p.length / 2, on = new Uint8Array(n), todo = [[0, n - 1]], q = []; on[0] = on[n - 1] = 1;
  while (todo.length) { const [a, b] = todo.pop(), X = p[2 * a], Y = p[2 * a + 1], u = p[2 * b] - X, v = p[2 * b + 1] - Y, l = u * u + v * v; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const w = l ? clamp(((p[2 * i] - X) * u + (p[2 * i + 1] - Y) * v) / l) : 0, d = dist(p[2 * i], p[2 * i + 1], X + w * u, Y + w * v); if (d > m) { m = d; k = i; } } if (b - a > 1 && (m > e || b - a > 9)) { if (m <= e) k = (a + b) >> 1; on[k] = 1; todo.push([a, k], [k, b]); } }
  for (let i = 0; i < n; i++) if (on[i]) q.push(p[2 * i], p[2 * i + 1]); return q; }

const Yours = { lines: [], clouds: [], n: 0, press: 0, begin() { this.lines = []; this.clouds = []; this.n = this.press = 0; Finger.mark = null; },
  // who's getting rained on
  tick(dt) { const wet = this.clouds.filter(c => c.raining); this.press = approach(this.press, 0, 16, dt); Snd.set('rain', wet.length && !Cover.on ? .3 : 0, { r: wet.length ? 3 : 1.6, pan: wet.length ? wet[0].mid / 100 - .5 : null });
    for (const p of Story.cast) { const c = wet.find(c => c.wets.has(p)); if (c) { p.rain = (p.rain || 0) + dt; p.wet = Math.min(1, (p.wet || 0) + dt * .9); if (p.rain > .3 && !c.told.has(p)) { c.told.add(p); Story.rained(p, c); } } else if (p.wet) { p.rain = 0; p.wet = Math.max(0, p.wet - dt * .07); } } } };

// the line you're in the middle of
class Mark {
  constructor(x, y) { Object.assign(this, { p: [x, y], on: false, f: 1e9, len: 0, r: .2, t: 0, S: null, kind: Ink.dark ? GLOW : CREAM, id: 300 + Yours.n++ % 290 }); Live.all.push(this); }
  // straight on to the page, without waiting for everybody else to be drawn again, so it keeps up with you
  to(x, y, k = .62) { const p = this.p, n = p.length, a = p[n - 2], b = p[n - 1]; x = lerp(a, x, k); y = lerp(b, y, k); const d = dist(a, b, x, y); if (d < .3 || n > 5000) return; const r = lerp(this.r, clamp(.27 - d * .018, .19, .26), .3), m = Live.n; p.push(x, y); this.on = true; Live.put(this.kind, a, b, x, y, this.r, r, this.len, this.len + d, .96, this.id % 97); Ink.more(m, Live.n); this.r = r; this.len += d; Yours.press = Math.min(.75, Yours.press + d * .16); }
  // and now you've let go
  done() { const q = this.q = thin(this.p), b = this.b = box(q), S = Story; this.S = draw(q, { r: .23, w: 0, t: .05, step: .7, id: this.id, kind: this.kind, flick: Math.min(1.1, this.len * .1) }); if (this.kind === GLOW) { Yours.lines.push(this); return; }
    // a bit more of a cloud
    const c = Yours.clouds.find(c => !c.hers && c.t < c.life + 1 && touching(b, c.now(), 2) && b[2] - b[0] < (c.b[2] - c.b[0]) * 1.5); if (c) { c.add(q); this.end(); return; }
    const p = onto(q, b); if (p) { stick(p, q, this.id); this.end(); S.drew('on', p); return; }
    // it can take more than one go. anything you've only just done that it's touching is the same picture
    const G = [this, ...Yours.lines.filter(m => m.S && m.t < 4 && touching(b, m.b, 3))], B = box(G.flatMap(m => m.b)), w = B[2] - B[0], L = G.reduce((n, m) => n + m.len, 0), who = w > 7 && w < 90 && B[3] - B[1] > 2.4 && L > w * 1.85 && below(B);
    if (who) { for (const m of G) { m.end(); const i = Yours.lines.indexOf(m); if (i >= 0) Yours.lines.splice(i, 1); } S.drew('cloud', who, new Cloud(G.map(m => m.q).reverse(), { who })); return; }
    Yours.lines.push(this); S.drew('line', null); }
  end() { this.on = false; const i = Live.all.indexOf(this); if (i >= 0) Live.all.splice(i, 1); }
  // after a bit it's part of the page
  live(dt) { if (!this.S) return; this.t += dt; if (this.t > 4.2 && !Finger.mark && this.kind !== GLOW) { const S = this.S; this.end(); this.S = null; Ink.print([S]); } }
  ink() { Live.lay(this.S || stroke(this.p, { r: .23, id: this.id, kind: this.kind, land: 1, dry: 0 })); }
}

// ---------- anywhere: it's solid ----------
// the first line of yours that's underneath here
function ledge(x, y, last = 1e9) { let best = last; for (const m of Yours.lines) { const b = m.b, q = m.q; if (x < b[0] || x > b[2] || b[3] < y) continue; for (let i = 2; i < q.length; i += 2) { const a = q[i - 2], c = q[i]; if ((x - a) * (x - c) > 0 || a === c) continue; const Y = lerp(q[i - 1], q[i + 1], (x - a) / (c - a)); if (Y > y && Y < best) best = Y; } } return best; }

// ---------- on top of somebody: they've got it ----------
// is that on anybody? hats count
const there = p => p.on && p.f > 1e8 && !p.text && !(p.k < 1);
function onto(q, b) { let who = null, best = .5; const n = q.length / 2; for (const p of Story.cast) { if (!there(p)) continue; const s = p.s, [hx, hy] = p.head, foot = p instanceof Face ? hy : p.y; let k = 0; for (let i = 0; i < n; i++) { const x = q[2 * i], y = q[2 * i + 1], u = foot > hy ? clamp((y - hy) / (foot - hy)) : 0; if (dist(x, y, hx, hy) < 8.4 * s || y > hy && y < foot + 1 && Math.abs(x - lerp(hx, p.x, u)) < 6 * s) k++; } k /= n; if (b[2] - b[0] < 24 * s && b[3] > hy - 5.6 * s && b[1] < hy && b[3] < hy + 7 * s && Math.abs((b[0] + b[2]) / 2 - hx) < 6 * s) k = Math.max(k, .8); if (k > best) { best = k; who = p; } } return who; }
// where the page is, if you're them
const theirs = p => { const o = p.at(0, 0), a = p.at(1, 0), b = p.at(0, 1), A = a[0] - o[0], B = b[0] - o[0], C = a[1] - o[1], D = b[1] - o[1], k = 1 / (A * D - B * C || 1); return (x, y) => [(D * (x - o[0]) - B * (y - o[1])) * k, (A * (y - o[1]) - C * (x - o[0])) * k]; };
function stick(p, q, id) { const f = theirs(p), h = p.hd, b = box(q), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, H = p.head, head = y < H[1] + 7.4 * p.s, face = head && dist(x, y, ...H) < 5 * p.s && b[1] > H[1] - 6.4 * p.s, o = head ? h : p.joints().neck, L = [], lx = face ? p.lx * 1.3 * (p.dir || 1) : 0, ly = face ? p.ly * 1.2 : 0; for (let i = 0; i < q.length; i += 2) { const v = f(q[i], q[i + 1]); L.push(v[0] - o[0] - lx, v[1] - o[1] - ly); } p.mine = p.mine || []; p.mine.push({ L, head, face, id }); while (p.mine.length > 1 && p.mine.reduce((n, m) => n + m.L.length, 0) > 640) p.mine.shift(); p.hop = Math.max(p.hop, .8); Snd.fx('tap', { v: .25, rate: 1.5 }); }
// it goes wherever they go
function worn(p) { const h = p.hd, n = p.joints().neck; for (const m of p.mine) { const o = m.head ? h : n, lx = m.face ? p.lx * 1.3 * (p.dir || 1) : 0, ly = m.face ? p.ly * 1.2 : 0, P = []; for (let i = 0; i < m.L.length; i += 2) P.push(...p.at(m.L[i] + o[0] + lx, m.L[i + 1] + o[1] + ly)); p.out.push(draw(P, { r: .215, w: .04, t: .08, step: .8, flick: .7, id: m.id, j: p.j, g: 'mine', kind: p.ink_ })); } }

// ---------- over somebody's head: it's a cloud ----------
// the first head underneath it
function below(b) { let who = null, y = 1e9; for (const p of Story.cast) { if (!there(p)) continue; const h = p.head, top = h[1] - 6 * p.s; if (h[0] > b[0] - 2 && h[0] < b[2] + 2 && top > b[3] - 2 && top - b[3] < 52 && top < y) { y = top; who = p; } } return who; }
// the first thing you'd hit, if you were rain. how far down, and whose head it was
function under(x, y) { let best = ledge(x, y, Story.floor), who = null; for (const [a, b, Y] of Story.tops) if (x > a && x < b && Y > y && Y < best) best = Y;
  for (const p of Story.cast) { if (!there(p)) continue; const h = p.head, u = (x - h[0]) / (6.2 * p.s); if (Math.abs(u) >= 1) continue; const Y = h[1] - Math.sqrt(1 - u * u) * 6.8 * p.s; if (Y > y && Y < best) { best = Y; who = p; } } return [best, who]; }

class Cloud {
  constructor(L, o = {}) { Object.assign(this, { L: L.map(q => Array.from(q)), on: true, f: 1e9, t: 0, life: 7.4, x: 0, y: 0, vx: 0, look: 0, who: null, wets: new Set(), told: new Set(), id: 620 + Yours.n++ % 30 * 9 }, o); this.b = box(this.L.flat()); if (this.who) this.gap = this.who.head[1] - (this.b[1] + this.b[3]) / 2; Live.all.push(this); Yours.clouds.push(this); }
  get mid() { return (this.b[0] + this.b[2]) / 2 + this.x; }
  now() { const b = this.b; return [b[0] + this.x, b[1] + this.y, b[2] + this.x, b[3] + this.y]; }
  get raining() { return this.on && this.t > .6 && this.t < this.life; }
  add(q) { this.L.push(q.map((v, i) => v - (i % 2 ? this.y : this.x))); this.b = box(this.L.flat()); this.t = Math.min(this.t, .3); this.boom = false; }
  live(dt) { this.t += dt; this.quick = this.t < 1 || this.raining; if (!this.boom && this.t > .3) { this.boom = true; Snd.fx('thud', { v: .2, rate: .42, lp: 300, pan: this.mid / 100 - .5 }); }
    // it's their cloud now. it goes where they go
    const b = this.b, w = b[2] - b[0], p = this.who; if (p && p.on && this.t > .8 && this.t < this.life) { const h = p.head, X = h[0] - this.mid, Y = h[1] - this.gap - (b[1] + b[3]) / 2 - this.y, slack = w * .3, k = 1 - Math.exp(-2.4 * dt); if (Math.abs(X) > slack) this.x += (X - Math.sign(X) * slack) * k; if (Math.abs(Y) > 9) this.y += (Y - Math.sign(Y) * 9) * k; }
    // empty. it can go
    if (this.t > this.life + 1.2) { this.way = this.way || (this.mid < 50 ? -1 : 1); this.vx += dt * 9 * this.way; this.x += this.vx * dt; this.quick = true; const n = this.now(); if (n[2] < -2 - Ink.X || n[0] > 102 + Ink.X) { this.on = false; Live.all.splice(Live.all.indexOf(this), 1); Yours.clouds.splice(Yours.clouds.indexOf(this), 1); } }
    if ((this.look -= dt) < 0) { this.look = .16; this.wets.clear(); if (this.raining) { const n = this.now(), k = Math.max(4, Math.min(14, Math.round(w / 2.6))); for (let i = 0; i < k; i++) { const [, q] = under(lerp(n[0] + 1, n[2] - 1, (i + .5) / k), n[3] - 1); if (q) this.wets.add(q); } } } }
  ink(k) { const j = k % 3 + 1, t = this.t, b = this.b, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, s = t < .16 ? 1 - t * .5 : t < .6 ? 1 + .13 * Math.sin((t - .16) / .44 * Math.PI) : 1, sy = t < .16 ? 1 + t * .4 : s; for (const [i, q] of this.L.entries()) Live.lay(draw(q.map((v, n) => n % 2 ? cy + (v - cy) * sy + this.y : cx + (v - cx) * s + this.x), { r: .23, w: .05, t: .17, step: .9, flick: .8, id: this.id + i, j }));
    if (t < .6 || t > this.life + .9) return; const n = this.now(), w = n[2] - n[0], N = Math.min(46, Math.round(w * 1.15)), on = Math.min(clamp((t - .6) / .5), clamp((this.life + .9 - t) / 1.2)), put = Live.put, y0 = cy + (b[3] - cy) * .55 + this.y;
    // every drop's on its own line, and it stops at whatever it hits
    for (let i = 0; i < N * on; i++) { const h = hash(i * 17 + this.id), c = Math.floor(t * 1.5 + h * 9), x = n[0] + w * (.05 + .9 * hash(i * 31 + c * 7 + this.id)), [end] = under(x, n[3] - 1.4), H = Math.max(4, end - y0), u = (t * 78 / H + h * 5) % 1, y = y0 + u * H, l = Math.min(3.4, u * H); put(CREAM, x + .22, y - l, x, y, .1, .16, 0, l, .92, i % 97); if (y > end - 6 && i % 3 === 0) for (const d of [-1, 1]) put(CREAM, x + d * .6, end - .5, x + d * 1.5, end - 1.4 - h, .13, .09, 0, 1.2, .9, i % 97); } }
}
// she can do it too
const PUFFY = [-17, 2, -18, -1.5, -14.5, -3.4, -13, -6.6, -8.5, -7.2, -6.4, -5, -4.6, -9, 1, -10, 4.4, -6.8, 7.6, -8.6, 12, -6.6, 12.4, -3.2, 17, -2.4, 17.6, 1.4, 13, 2.8, 8, 1.6, 3, 3.2, -3, 1.8, -8, 3.2, -13, 1.8, -17.2, 2.4], puffy = (x, y, w = 36, h = 13) => PUFFY.map((v, i) => i % 2 ? y + v * h / 13 : x + v * w / 36);
function* overhead(q, o = {}) { const S = [draw(q, { r: .23, w: .05, t: .12, flick: 1 })], C = clock(S, 84), g = { on: true, f: 0, live() {}, ink() { Live.upto(S, C, this.f); } }; Live.all.push(g); while (g.f < C.d) { yield 0; g.f = Math.min(C.d, g.f + Loop.dt * (o.rate || 2.6)); Pen.at(...nib(S, C, g.f)); } Pen.up(); Live.all.splice(Live.all.indexOf(g), 1); return new Cloud([q], Object.assign({ hers: true }, o)); }

// ---------- wet ----------
// hair goes flat, and then it drips
function limp(p) { const [hx, hy] = p.head, s = p.s, w = clamp(p.wet * 1.4); for (const st of p.out) if (st.g === 'hair') { const q = st.p; for (let i = 0; i < q.length; i += 2) { const u = (q[i] - hx) / s, v = (q[i + 1] - hy) / s; if (v > 1) { q[i] = hx + u * (1 - .3 * w) * s; q[i + 1] = hy + (1 + (v - 1) * (1 + .3 * w)) * s; } else if (v < -5.2) q[i + 1] = hy + (-5.2 + (v + 5.2) * (1 - .62 * w)) * s; } }
  const n = Math.floor(p.t * 9), k = p.wet > .5 ? 3 : 2; for (let i = 0; i < k; i++) { const c = hash(i * 13 + p.seed), u = (p.t * 1.1 + c) % 1, x = hx + (i % 2 ? 1 : -1) * (4 + c * 2.4) * s, y = hy + (4 + u * u * 15) * s; p.out.push(stroke([x, y - 1.3, x, y], { r: .15, id: 40 + (n + i) % 40, land: 1, dry: 0, g: 'drip' })); } }
// and what they do about it
function soaked(p, G, dt) { const on = p.rain > 0, t = p.rain || 0, off = p.under && !on; p.under = on; if (on) p.quick = true;
  if (p instanceof Court) { if (on) { Object.assign(G, { lhx: -3.4, lhy: -9.6, rhx: 3.6, rhy: -9.8, le: -1, re: 1 }); G.hdy += .8; p.mask = t < 1.1 ? 'shock' : 'huff'; p.hop = t < 1.1 ? Math.abs(Math.sin(p.t * 17 + p.seed)) * 1.1 : 0; } else if (p.wet > .35 && !p.tired) p.mask = 'huff'; }
  else if (p instanceof Bear) { if (on) { const o = Math.floor(p.t * 5) % 2; p.mask = 'bliss'; Object.assign(G, { lhx: o ? 1 : 3, lhy: -11, rhx: o ? -3 : -1, rhy: -11, le: 1, re: -1 }); } else if (off) { p.mask = null; p.shake = 1; } }
  else if (p instanceof Star) { if (on && p.mode === 'stand' && !T_busy()) { Object.assign(G, { open: 1, rhx: 7, rhy: -1.4, tilt: -.08 }); p.ty = -1; p.tx = .2; } if (on && p.mode !== 'held' && !Story.tip) p.mask = 'bliss'; else if (off) p.mask = null; }
  else if (on) { G.hdy += 1; p.mask = p instanceof Lou ? 'flat' : p instanceof Face ? 'shock' : 'sad'; } else if (off) { p.mask = null; p.quick = false; } }
