// ---------- tuesday, in order ----------
// One lunch and one phone call. She says who everybody is, and then she tells it in the order it happened.
// Whatever she's saying, that's what's being drawn while she says it. He only does something when it's about him.
// It never waits for you. You can pick him up whenever you like, and anybody you poke does something about it.

const NOISES = { bike: ['rev', .26, 1], crown: ['tink', .25, .9] };
FACES.smug = { m: .4, brow: -.55 };

// she writes a word that isn't going to stay put
function word(k, x, y, o) { const w = o && o.w || THINGS[k].w; return new Word(w, x, y, Object.assign({ what: k, seed: 61 + w.length * 7 }, o)); }
function* jot(w, o = {}) { const S = w.strokes(0), C = clock(S, o.v); w.on = true; w.f = 0; while (w.f < C.d) { yield 0; w.f = Math.min(C.d, w.f + Loop.dt * (o.rate || 1.8)); Pen.at(...nib(S, C, w.f)); } Pen.up(); w.f = 1e9; }
// she's got this far through saying it
const upto = (id, u = 0) => () => { const v = Voice.now; return !(v && v.id === id && Loop.t - v.t0 < v.d * u); };

// you. she had to call you something
class Nobody extends Word {
  constructor(x, y) { super('nobody', x, y, { z: 5.4, seed: 9, what: 'nobody', mode: 'ink', pen: { r: .25 } }); this.awake = 0; this.wink = 1; this.eye = [1, 3].map(c => { const b = box(this.W.filter(s => s.c === c).flatMap(s => Array.from(s.p))); return [(b[0] + b[2]) / 2 - this.w / 2, (b[1] + b[3]) / 2 + this.mid, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2]; }); }
  make() { super.make(); if (this.glow) for (const st of this.out) if (st.c === 1 || st.c === 3) st.kind = GLOW; const k = this.ink_; if (this.glow) this.ink_ = GLOW; for (let i = 0; i < this.awake; i++) { const [x, y, a, b] = this.eye[i]; if (this.lid > .5) this.L([x - a * .7, y, x + a * .7, y + .1], { w: .05, flick: 0, r: .22 }); else this.D(x + this.lx * a * .42, y + this.ly * b * .42, (this.wide ? .36 : .52) * this.s); } this.ink_ = k; }
  live(dt) { if (!this.on || this.f < 1e8) return; this.t += dt; if (!this.awake) return; if (this.eyes) this.look(...this.eyes); else if (Finger.near()) this.look(Finger.x, Finger.y); else this.look(...Story.T.head); this.blink(dt); this.hop = approach(this.hop, 0, 9, dt); this.quick = this.hop > .1; }
  // somebody said your name
  *perk() { this.lid = 0; this.wink = 9; this.wide = true; this.eyes = [50, 200]; for (const h of [2.8, 1.8]) { this.hop = h; this.quick = true; Snd.fx('tap', { v: .45, rate: 1.7 }); yield .17; } }
}

// courtney. into: how far she's leaning over the table to hear
class Girl extends Court { act(dt, G) { super.act(dt, G); this.in_ = approach(this.in_ || 0, this.into || 0, 9, dt); G.lean += this.in_; G.hdy += Math.abs(this.in_) * .3 + (this.down || 0); if (this.ow > 0) { this.ow -= dt; this.mask = 'shock'; } } }
// her, the way she draws herself. nod: yes. yes. say yes. no: no. beg: please. shh: shh
class Her extends Me {
  make() { super.make(); const [x, y] = this.hd, o = { r: .19, flick: .8, w: .1 }; this.g = 'mark'; if (this.nod) for (const d of [-1, 1]) this.L([x + d * 7.6, y - 3.4, x + d * 8.2, y - .4, x + d * 7.7, y + 2.6], o); if (this.no) for (const d of [-1, 1]) this.L([x + d * 6.4, y - 6.8, x + d * 8.4, y - 5, x + d * 9.2, y - 2.6], o); }
  act(dt, G) { super.act(dt, G); this.in_ = approach(this.in_ || 0, this.into || 0, 9, dt); G.hdx += this.in_; const o = Math.sin(this.t * 19) > 0, busy = this.nod || this.no || this.beg; if (this.nod) G.hdy += o ? 1.8 : -.4; if (this.no) { G.hdx += o ? 1.7 : -1.7; Object.assign(G, o ? { lhx: 4, lhy: -2.6, rhx: -3.4, rhy: -3, le: -1, re: 1 } : { lhx: -6.4, lhy: -2.2, rhx: 6.8, rhy: -2.4, le: -1, re: 1 }); } if (this.beg) { Object.assign(G, { lhx: 5.4, lhy: o ? -3.4 : -1.6, rhx: 6, rhy: o ? -3.2 : -1.4, le: 1, re: 1 }); G.hdx += 1; } if (this.shh) Object.assign(G, { rhx: 3, rhy: -6.4, re: -1 }); if (busy) this.rate = 26; this.hop = approach(this.hop, 0, 11, dt); this.quick = this.hop > .15 || !!busy; }
}
// lou, sitting down. phone: on it. thumb: up. nod: okay
const HOLD = { lhx: 2.8, lhy: 5.8, rhx: 6.8, rhy: -6.2, le: -1, re: 1 }, REACH = { lhx: 2.8, lhy: 5.8, rhx: 9.9, rhy: -2.4, le: -1, re: 1 }, THUMB = { lhx: -5.6, lhy: -3.4, rhx: 6.8, rhy: -6.2, le: 1, re: 1 }, EARS = { lhx: -5.4, lhy: -7.6, rhx: 6, rhy: -7.8, le: -1, re: 1 };
class Low extends Lou {
  make() { super.make(); const P = this.P, [x, y] = this.hd; if (this.thumb) { const c = [P.hdx * .3 + P.lean, -17.6 + P.hdy * .5], l = ik(c[0], c[1], c[0] + P.lhx, c[1] + P.lhy, P.al - .5, P.al - .5, P.le), o = { r: .24, flick: 0, w: .06 }; this.g = 'thumb'; this.O(l[2], l[3], 1.2, 1.1, { r: .22, more: .3 }); this.L([l[2] - .1, l[3] - 1, l[2] + .1, l[3] - 3.6], o); for (const d of [-1, 1]) this.L([l[2] + d * 2, l[3] - 3.4, l[2] + d * 2.8, l[3] - 4.8], { r: .17, flick: .6 }); } if (!this.phone) return; this.g = 'phone'; this.hide(x + 6.2, y - 1.8, x + 6.2, y + 4.2, 1.6, 1.6); receiver((a, o) => this.L(a, o), x + 6.4, y + 1.2); }
  get mouth() { return this.at(this.hd[0] + 4.9, this.hd[1] + 5.4); }
  act(dt, G) { super.act(dt, G); if (this.nod) { G.hdy += Math.sin(this.t * 14) > 0 ? 1.6 : -.2; this.quick = true; } if (this.hop > .15) this.quick = true; }
}
// lou, standing up. down: how far that head's gone down
class LouUp extends Lou {
  constructor(x, y, o) { super(x, y, o); this.arms = { lhx: -2.6, lhy: 9, rhx: 5.4, rhy: 5.4, le: 1, re: -1 }; this.P = Object.assign({}, REST, this.arms); this.way = this.far = 0; }
  make() { const P = this.P, hip = [P.hx, -10.3 + P.hy], ch = [P.lean, -19.4 + P.hy]; this.skull(ch[0] * 1.2 + P.hdx, ch[1] - 8.3 + P.hdy); this.g = 'body'; this.L([this.hd[0], this.hd[1] + 5.2, ch[0], ch[1] + 2, hip[0], hip[1]], { flick: 0 }); const l = ik(ch[0], ch[1], ch[0] + P.lhx, ch[1] + P.lhy, 5.2, 5.2, P.le), r = ik(ch[0], ch[1], ch[0] + P.rhx, ch[1] + P.rhy, 5.2, 5.2, P.re); this.hand = this.at(r[2], r[3]); this.g = 'arms'; this.L([ch[0], ch[1], l[0], l[1], l[2], l[3]]); this.L([ch[0], ch[1], r[0], r[1], r[2], r[3]]); this.g = 'legs'; for (const [x, y, d] of [[P.lfx, P.lfy, -1], [P.rfx, P.rfy, 1]]) { const e = ik(hip[0], hip[1], x, y, 5.35, 5.35, this.way ? -1 : -d); this.L([hip[0], hip[1], e[0], e[1], e[2], e[3], e[2] + 2.4, e[3] - .1], { flick: .9 }); } }
  act(dt, G) { super.act(dt, G); if (this.mode === 'walk') { const f = this.far / 11.5; for (const [k, o] of [['l', 0], ['r', .5]]) { const u = ((f + o) % 1 + 1) % 1, x = u < .56 ? lerp(3.9, -3.9, u / .56) : lerp(-3.9, 3.9, smooth((u - .56) / .44)); this.P[k + 'fx'] = G[k + 'fx'] = x; this.P[k + 'fy'] = G[k + 'fy'] = u < .56 ? 0 : -Math.sin((u - .56) / .44 * Math.PI) * 2.6; } this.quick = true; } if (this.down) { G.hdy += this.down; G.hdx += this.down * .3; } }
}
LouUp.prototype.walk = Trevor.prototype.walk;
LouUp.prototype.strokes = function (j) { return bare(Lou.prototype.strokes.call(this, j), .5); }; // in front of the trash cans

// ---------- the bear. he's nice ----------
const PAWS = { hang: { lhx: -3.4, lhy: 8.6, rhx: 3.6, rhy: 8.4, le: 1, re: -1 }, wave: { lhx: -3.4, lhy: 8.6, rhx: 7.4, rhy: -8.4, le: 1, re: -1 }, clap: { lhx: 7.2, lhy: 2, rhx: -1, rhy: 2, le: 1, re: -1 } };
class Bear extends Person {
  constructor(x, y, o) { super(x, y, Object.assign({ s: .86, seed: 70, k: 1, arms: 'hang', gaze: null, sit: 0, face: 'ok' }, o)); this.P = Object.assign({}, REST, PAWS.hang, { sit: 0 }); }
  // only his eyes show in the dark
  D(x, y, r, eye) { const g = this.glow; this.glow = g && eye; super.D(x, y, r); this.glow = g; }
  strokes(j) { const S = super.strokes(j); return this.k < 1 ? knit(this.from, S, this.k) : S; }
  make() { const P = this.P, d = P.sit * 6, b = Math.sin(this.t * 1.7) * .3, L = P.lean, hx = L * 1.3 + P.hdx, hy = -29.4 + d + b + P.hdy, lx = this.lx * 1.4, ly = this.ly * 1.1, dark = this.glow; this.hd = [hx, hy];
    this.g = 'body'; this.hide(L * .8, -18.4 + d, 0, -7.6, 6.9, 8); if (P.sit > .4) { this.L([L - 4.8, -24 + d + b, -8.2, -17 + d, -9.8, -7, -8.4, -1, -3.6, .1]); this.L([L + 4.8, -24 + d, 8.2, -16.6 + d, 9.7, -7, 8.4, -1, 3.8, .1]); for (const e of [-1, 1]) { this.hide(e * 6.2, -2.4, e * 6.2 + .02, -2.4, 2.8, 2.5); this.O(e * 6.2, -2.4, 3.1, 2.7); this.D(e * 6.2, -2, .5); } this.L([-3, -.4, 0, -.9, 3, -.3]); }
    else this.L([L - 4.8, -24 + b, -8.2, -18.6, -9.4, -9, -8.4, -1.4, -5, .1, -1.7, -.7, -.4, -3.8, 1.4, -.7, 5, .1, 8.2, -1.5, 9.3, -9, 8.1, -18.4, L + 5, -24 + b]);
    for (const [u, v] of [[-5.4, -15], [2.6, -13.6], [-1.6, -9.4], [5.4, -9.8], [-6, -7.4], [2, -17.6]]) this.L([u, v + d * .5, u + .4, v + d * .5 + 1.8], { r: .18, flick: 1 });
    // he's got a very round head
    this.g = 'head'; this.hide(hx, hy, hx + .02, hy, 6.3, 6.2); this.O(hx, hy, 6.7, 6.1); for (const e of [-1, 1]) { this.hide(hx + e * 5, hy - 5.4, hx + e * 5 + .02, hy - 5.4, 1.8, 1.8); this.O(hx + e * 5, hy - 5.4, 2.1, 2.1); }
    const k = this.ink_; if (dark) this.ink_ = GLOW; for (const e of [-1, 1]) { const x = hx + e * 2.5 + lx, y = hy - 1.2 + ly; if (this.lid > .5) this.L([x - .8, y, x + .8, y + .1], { flick: .3, w: .04 }); else this.D(x, y, .42, true); } this.ink_ = k;
    this.O(hx + .2 + lx * 1.3, hy + 2 + ly, 2.7, 1.9); this.L(zig(hx + .2 + lx * 1.5, hy + 1.2 + ly, .8, .4, 4), { r: .26, flick: 0 }); this.L([hx - 1 + lx, hy + 2.6 + ly, hx + .2 + lx, hy + 3.1 + ly, hx + 1.4 + lx, hy + 2.5 + ly], { r: .19 });
    this.g = 'arms'; for (const [e, x, y, bend] of [[-1, P.lhx, P.lhy, P.le], [1, P.rhx, P.rhy, P.re]]) { const sx = L + e * 6.2, sy = -20.4 + d, r = ik(sx, sy, sx + x, sy + y, 5.9, 5.9, bend); this.L([sx, sy, r[0], r[1], r[2], r[3]], { r: .24 }); this.hide(r[2], r[3], r[2] + .02, r[3], 1.3, 1.3); this.O(r[2], r[3], 1.6, 1.5, { r: .2, more: .2 }); for (const c of [-.8, .1, 1]) this.L([r[2] + c, r[3] + 1.1, r[2] + c * 1.3, r[3] + 2.3], { r: .16, flick: .5 }); } }
  act(dt, G) { if (this.k < 1) this.k = Math.min(1, this.k + dt * 2.6); if (this.hi > 0) this.hi -= dt; Object.assign(G, PAWS[this.hi > 0 ? 'wave' : this.arms], { sit: this.sit }); if (this.gaze) this.look(...this.gaze); else if (Finger.near()) this.look(Finger.x, Finger.y); else this.look(...Story.T.head); G.hdx += this.lx * .8; G.hdy += this.ly * .7; this.rot = approach(this.rot, 0, 14, dt); this.hop = approach(this.hop, 0, 10, dt); this.quick = this.k < 1 || this.hop > .15; this.rate = 17; }
  has(x, y) { return this.on && this.k >= 1 && Math.abs(x - this.x) < 10 * this.s && y > this.y - 38 * this.s && y < this.y + 1; }
}

// ---------- trevor, on tuesday ----------
Object.assign(POSES, { cool: { lean: .9, tilt: -.16, hx: .5, rhx: 5, rhy: 4.6, re: 1, hdy: -.2 }, reach: { rhx: 3.6, rhy: -9.8, re: 1, hdy: -.8, tilt: -.1 }, pat: { rhx: 3.4, rhy: 9.4, re: -1, hdy: 1.4, tilt: .14 }, pat2: { rhx: -2.6, rhy: 9, re: -1, hdy: 1.4, tilt: -.1 }, gasp: { rhx: .9, rhy: -5.4, re: 1, lhx: -8.2, lhy: -3.4, le: 1, sa: 2.7, hdy: .4 } });
// he's made up, so he's whatever people say he is, and the more they say the bigger he gets. fame: how much they've said
class Star extends Him {
  constructor(x, y) { super(x, y); this.things = []; this.fame = 0; this.dir_ = 1; }
  wears(k) { return this.things.some(t => t.k === k); }
  // if he starts something else, whatever he was doing is over
  do(gen) { if (this.job) this.job.done = true; return super.do(gen); }
  has(x, y) { const w = (this.wears('bike') ? 14.5 : 7) * this.s; return this.on && this.f > 1e8 && Math.abs(x - this.x) < w && y > this.head[1] - 9 * this.s && y < this.y + 2; }
  // one hand over his mouth
  make() { super.make(); if (this.pose !== POSES.gasp || this.mode !== 'stand') return; const [x, y] = this.hd, X = x + this.lx, Y = y + 2.9 + this.ly; this.g = 'gasp'; this.hide(X - .9, Y, X + .9, Y, 1.7, 1.7); this.O(X, Y, 2.5, 1.8, { r: .22 }); for (const d of [-.9, .1, 1.1]) this.L([X + d, Y - 1.5, X + d + .1, Y + .2], { r: .17, flick: .5 }); }
  // you can't see through a motorcycle
  strokes(j) { const S = super.strokes(j); if (this.f < 1e8 || !this.wears('bike')) return S; const d = this.dir_; this.out = []; this.hide(-9.6 * d, -5, 10.2 * d, -5, 4.8, 4.8); this.hide(-6 * d, -9.4, 6 * d, -10.4, 3.4, 3.4); return [...this.out, ...S]; }
  act(dt, G) { super.act(dt, G); const P = this.P, m = this.mode, bike = this.wears('bike') && m !== 'fall'; if (this.way) this.dir_ = this.way; this.still = m !== 'walk'; this.s = approach(this.s, .9 + this.fame * .06, 6, dt);
    if (m === 'stand' && (this.pose === POSES.stand || this.pose === POSES.cool)) { if (this.fame > 2) Object.assign(G, POSES.cool, { hdx: G.hdx, hdy: G.hdy }); this.hop = approach(this.hop, 0, 9, dt); }
    if (bike) { const d = this.dir_, L = { lfx: 2.2 * d, lfy: -3.8, rfx: 3.8 * d, rfy: -3.4, lk: -d, rk: -d, hx: -2.6 * d }; Object.assign(G, L); if (m === 'walk') { Object.assign(P, L, { hy: 0 }); G.hy = Math.abs(Math.sin(this.t * 22)) * -.5; Object.assign(G, { lhx: 7.8 * d, lhy: 4.4, le: d }); } }
    if (this.things.some(t => Loop.t - t.t0 < .5)) this.quick = true;
    // when somebody that size lands, everybody knows about it
    if (this.was_ === 'fall' && m === 'stand' && this.fame) { Snd.fx('thud', { v: .2 + this.fame * .1, rate: 1.25 - this.fame * .1, pan: this.x / 100 - .5 }); for (const p of Story.folk) p.hop = .4 + this.fame * .25; } this.was_ = m; }
}
const T_busy = () => { const T = Story.T; return T.mode !== 'held' && T.job && !T.job.done; };
// off the end of the line and on again at the start of it. if there's somebody in the way he goes over them
function* along(T, to, v) { const y0 = T.y, d = Math.sign(to - T.x) || 1; let J = null; T.pose = POSES.stand; T.way = d; T.mode = 'walk';
  while (J || (to - T.x) * d > 0) { yield 0; const m = J ? v * Loop.dt : Math.min(v * Loop.dt, Math.abs(to - T.x) + .01); T.x += d * m; T.far += m / T.s;
    if (!J) { if ((to - T.x) * d < 1) continue; const nose = T.x + d * 13 * T.s, l = Story.ramps.find(l => l.b[3] > y0 - 15 && l.b[1] < y0 + 1 && (l.b[d > 0 ? 0 : 2] - nose) * d < v * .17 && (l.b[d > 0 ? 2 : 0] - T.x) * d > 0 && (to - l.b[d > 0 ? 0 : 2]) * d > 0); if (l) { const b = (d > 0 ? l.b[2] : l.b[0]) + d * 17 * T.s; J = { a: T.x, b: (to - b) * d < 0 ? to : b, H: Math.min(40, (Math.max(3, y0 - l.b[1]) + 3) / .62), who: l.who }; l.who.eyeUp = true; if (l.who === Story.mom) l.who.face = 'shock'; T.mask = 'whee'; Snd.fx('rev', { v: .2, rate: 1.5, pan: T.x / 100 - .5 }); if (T.x > -4 && T.x < 104) speak(T, 'wheee'); } }
    else { const u = clamp((T.x - J.a) / (J.b - J.a)), p = J.who; T.y = y0 - J.H * 4 * u * (1 - u); p.look(...T.head); if (u >= 1) { T.y = y0; J = T.mask = null; p.eyeUp = false; if (p === Story.mom) { p.face = 'bliss'; p.giggle = 1.2; } Snd.fx('thud', { v: .4, rate: 1.1, pan: T.x / 100 - .5 }); for (const p of Story.folk) p.hop = .8; } } }
  T.y = y0; T.mask = null; T.mode = 'stand'; T.way = 0; }
function* ride(T, x) { const X = Ink.X, v = 104 * (1 + X / 110); T.gaze = null; T.pose = POSES.stand; for (let i = 0; i < 3; i++) { T.hop = .5; yield .07; T.hop = 0; yield .07; } yield* along(T, 122 + X, v * .85); T.x = -22 - X; Snd.fx('rev', { v: .2, rate: 1.1, pan: -.5 }); yield* along(T, x, v); }

// everything your finger can do that isn't picking him up
function hands(T) { const S = Story; 
  S.meet = (w, p) => { if (p !== T) return; const t = wear(T, w), [n, v, r] = NOISES[t.k]; T.fame++; Snd.fx(n, { v, rate: r, pan: T.x / 100 - .5, at: .1 }); speak(T, THINGS[t.k].says); };
  S.poke = (x, y) => { const N = S.N, B = S.bear, D = S.me, R = S.wire, K = S.booth, near = (q, r) => q && q.on && dist(x, y, ...q.at(0, -5)) < r;
    if (S.yours && near(K, 15)) S.answered = true; else if (near(K, 6)) { K.hop = 1; Snd.fx('hook', { v: .3 }); }
    // it's still somebody's phone call. get in the way of what lou's saying and nobody hears it
    else if (R && R.on && R.far >= 1 && (R.has(x, y) || near(S.cell, 6))) { R.pluck(); S.cell.hop = 1; for (const g of S.girls) g.hop = 1; if (S.lou && S.lou.phone) S.lou.hop = 1; if (S.crawling) { S.again = true; R.fuzz = .8; Snd.fx('crackle', { v: .4 }); for (const g of S.girls) g.ow = .5; } }
    else if (N && N.awake && N.has(x, y)) { N.lid = 1; N.wink = 0; N.hop = 1; quip('u08'); } else if (B && B.has(x, y)) { B.hi = .9; B.hop = 1; Snd.fx('growl', { v: .14, rate: 1.4 }); } else if (D && D.has(x, y)) { D.hop = 1; Snd.fx('tap', { v: .15, rate: 1.5 }); } else prod(x, y); };
  S.each = () => {
    { const q = T.say_; if (q && q.on && !q.kind && dist(...T.head, ...q.from) > 9 * T.s) q.end(); }
    // what they said goes when the word does
    for (const o of S.open.slice()) if (o.w.mode !== 'lie') { if (!o.t) { o.t = Loop.t; o.f.hop = 1; } else if (Loop.t - o.t > .3) { o.q.end(); S.open.splice(S.open.indexOf(o), 1); } }
    if (S.carry && S.carry.hand) { const h = S.carry.hand; S.half.k = 26; S.half.to = [h[0] + .6, h[1] + 1.2]; } }; }

// ---------- what happens ----------
function* tuesday() { const S = Story, F = 167.8, T = new Star(30, 82.6), up = () => upright(T); Object.assign(S, { T, floor: F, N: null, half: null, carry: null, bear: null, wire: null, cord: null, cell: null, booth: null, bell: null, plan: null, calling: false, crawling: false, again: false, yours: false, answered: false }); S.cast = [T]; T.scar = Keep.scar; T.on = false; T.idle = [0, .1]; hands(T);
  Snd.set('house', .42, { r: .8 }); Snd.set('tv', .12, { lp: 500, pan: .55, r: .5 }); yield .7; const N = yield* closet(T); yield* overleaf({ but: [N] }); N.eyes = null; follows(T, 30, 82.6);
  for (const f of [table, number, please, questions, nope, over, who, bedtime]) yield* f(T, F, N, up); }

// a coat, on a hanger
const coat = (x, y, w, h, i) => [draw([x - 1, y - 2.6, x + .4, y - 3.8, x + 1.2, y - 2.6, x, y - 1.4, x, y], THIN), draw([x - w * .32, y + 4, x, y, x + w * .32, y + 4], { r: .2, w: .2, flick: .5 }), draw([x - w * .3, y + 3.6, x - w * .42, y + h * .5, x - w * .46, y + h, x, y + h + .8, x + w * .46, y + h - .4, x + w * .42, y + h * .5, x + w * .3, y + 3.6], { r: .21, w: .5, flick: 1 }), draw([x - w * .34, y + 5, x - w * .6, y + h * .4, x - w * .58, y + h * .66, x - w * .42, y + h * .64], { r: .2, w: .4 }), draw([x + w * .34, y + 5, x + w * .6, y + h * .4, x + w * .6, y + h * .7, x + w * .42, y + h * .68], { r: .2, w: .4 }), draw([x, y + 1, x + .5, y + h * .5, x - .3, y + h], { r: .18, w: .4 }), ...(i % 2 ? [.3, .5, .7].map(k => dot(x + 1.8, y + h * k, .34)) : [draw([x - w * .3, y + 4, x, y + 8.6, x + w * .3, y + 4], { r: .19, w: .4 })])];
// she starts it the way she always does. this time she says who she's talking to
function* closet(T) { const S = Story; yield* put('tuesday.', 7, 15.4, { size: 4.6, r: .24, seed: 45, rate: 2.4 }); yield .1; const N = S.N = new Nobody(0, 0);
  yield* talk('u05', { 0: function* () { const d = yield* put('dear', 7, 31.2, { size: 5.4, r: .25, seed: 12, rate: 3 }); N.x = d.x + d.w + 2.6 + N.w / 2; N.y = 31.2 - N.mid; N.eyes = [50, 95]; yield* jot(N, { rate: 3 }); yield* put(',', N.x + N.w / 2 + .8, 31.2, { size: 5.4, r: .25, seed: 3 }); } }, { wrote: 1 }); yield .3;
  yield* talk('u06', { 0: function* () { for (const i of [1, 2]) { N.awake = i; N.quick = true; Snd.fx('tap', { v: .4, rate: 1.5 }); yield .16; } }, you: () => label('you', 78.4, 30.8, [77, 29.8, 73, 28.6, 67.4, 29.4], { size: 4 }) }, { b: .4 }); N.wink = 0; N.lid = 1; yield .3; N.hop = 1.4; yield* tell('u07'); yield quiet; yield .7;
  yield* talk('u190', { something: () => { N.hop = .8; }, three: () => scrawl([0, 1, 2].map(i => draw([40 + i * 2.2, 10.6, 39.8 + i * 2.2, 15.6], { r: .21, w: .3, flick: 1 })), 1.6) }); yield .8;
  // under the coats
  const G = 134, D = S.me = new Sat(35, G, { s: 1.15, phone: true, seed: 7 }), CO = [[14, 54, 17, 50], [32, 53.4, 18, 44], [52, 54, 18, 56], [71, 53.6, 17, 46]];
  yield* talk('u191', { closet: () => scrawl(lines([[4, G + .4, 40, G + .1, 96, G + .5], [5, 50.2, 50, 49.6, 82, 50]]).concat(lines([[84, G, 84.2, 42, 97, 41.6]], BOXY)), 4.4), coats: function* () { for (const [i, c] of CO.entries()) yield* scrawl(coat(...c, i), 5.4); }, because: function* () { yield* D.sketch(null, 4); D.eyes = [80, G - 4]; }, cord: () => scrawl([curl(t => [lerp(47, 88, t) , G - 2 - Math.sin(t * Math.PI) * 5 * (1 - t) + 1.2 * Math.sin(t * 60)], 9, .9, { r: .19 }), draw([88, G - 1, 93, G - .6, 98.6, G - .8], THIN)], 2.6), have: () => { D.eyes = [46, G - 10]; D.face = 'dread'; } });
  S.folk.push(D); yield .8; follows(T, 71, G, { then: function* () { T.gaze = D.head; T.face = 'ok'; yield .1; } });
  yield* talk('u192', { going: () => { D.face = 'huff'; }, just: () => { D.eyes = N.head; D.face = 'shy'; } }); yield .2; N.eyes = D.head; if (upright(T)) speak(T, 'uh oh', null, 1); yield 1.1; return N; }

// who everybody is. and what she wrote under them, which somebody's going to read
const REAL = ["they're real. unfortunately.", 31, 183, { size: 3, r: .2, seed: 57, by: 'unfortunately' }];
function* table(T, F, N, up) { const S = Story, y = F - 10.6, G = S.girls, still = () => !heldby(T), D = S.me = new Her(48, F, { s: .95, face: 'ok' }); Snd.set('hall', .1, { r: 1 }); Snd.set('house', .16, { r: 1 });
  yield* talk('u155', { lunch: () => scrawl(lines([[55, y + .1, 77, y - .3, 100.4, y + .2], [55.4, y + .8, 78, y + .5, 100, y + .9], [57.6, y + 1, 57.2, F], [97.8, y + 1.2, 98.2, F], [42.8, F - 7.4, 53.4, F - 7.6], [44.2, F - 7.4, 43.8, F], [52, F - 7.4, 52.4, F]]), 4.4) }); yield .1;
  const girl = function* (i) { const [s, x, b, z] = [['courtney', 58.8, 163.6, 2.8], ['courtney b.', 66.6, 170, 2.7], ['jen', 88, 163.8, 2.8]][i], g = new Girl(68 + i * 12.4, F - 11, { seed: 34 + i, s: .8, odd: i === 2, face: i === 2 ? 'ok' : 'beam', talks: [['u127', 'u171', 'u135', 'u52'], ['u129'], ['u131']][i] }); front(T); yield* g.sketch(null, 4.6); G.push(g); S.folk.push(g); S.cast.push(g); yield* label(s, x, b, null, { size: z, rate: 5.4 }); };
  yield* talk('u193', { me: function* () { front(T); yield* D.sketch(null, 4.4); S.folk.push(D); S.cast.push(D); yield* label('me', 42.4, 174.8, null, { size: 3.6 }); }, courtney: () => girl(0), 'courtney*2': () => girl(1), jen: () => girl(2) }); D.eyes = [72, F - 24]; D.face = 'flat'; yield .3;
  yield* talk('u157', { unfortunately: () => { G[0].toss(); }, 0: () => put(...REAL) }, { wrote: 1 }); yield .4;
  // here's the trouble
  const q = {}; yield* talk('u194', { wants: () => { D.eyes = G[0].head; D.face = 'ok'; q.q = new Asks(G[0], 'bring TREVOR to', 'my PARTY', { mark: '!!', seed: 21, Z: 4.6 }); G[1].hop = 1; if (still()) { T.gaze = [80, 128]; T.face = 'shock'; } }, "can't": () => { q.q.end(); D.eyes = T.head; D.face = 'dread'; T.gaze = D.head; }, "he's": () => { T.gaze = null; T.face = 'happy'; if (up()) T.do(T.wave(2)); } }); yield .7;
  // so she gets out of it
  yield* talk('u160', { said: function* () { S.plan = yield* put('thursday: trevor is busy.', 7, 102.4, { size: 3.5, r: .22, seed: 41, by: 'thursday' }); } }); if (still()) { T.gaze = [60, 101]; T.face = 'shock'; speak(T, 'i am?'); } D.eyes = G[0].head; for (const g of G) { g.face = 'sad'; g.eyes = D.head; } new Say('awww', G[1].head[0] - 1, G[1].head[1] - 4, { size: 3.4, seed: 24, life: 1.3 }); yield .5; T.gaze = null;
  yield* talk('u195', { proud: () => { D.face = 'smug'; D.hop = .5; }, four: () => { D.face = 'flat'; } }); yield .1;
  // and that makes it worse
  const C = S.cell = new Cell(59.2, F - 10.8); front(T); yield* talk('u122', { courtney: function* () { G[0].face = 'beam'; G[0].toss(); yield* C.sketch(null, 5); C.hop = 1; Snd.fx('put', { v: .16, rate: 1.9, cut: .2, pan: .2 }); }, call: () => { q.q = new Asks(G[0], 'so', 'CALL HIM', { mark: '.', seed: 23 }); D.face = 'dread'; } }); for (const g of G) g.eyes = C.head; G[1].face = 'beam'; G[2].face = 'ok'; yield .7; q.q.end(); }

// he hasn't got a phone. he hasn't got anything
const bell = () => { const S = Story, K = S.booth; K.hop = 1.6; S.bell = Snd.fx('ring', { v: .34, rate: 1.1, pan: -.35 }); new Loud('RING', K.x + 2.6, K.y - 14.6, 4, 1); };
function* rings() { for (;;) { bell(); yield 1.75; } }
const hush = () => { const S = Story; S.later.start(null); if (S.bell) try { S.bell.stop(); } catch (_) {} S.bell = null; };
function* number(T, F, N, up) { const S = Story, D = S.me, C = S.cell, G = S.girls; D.eyes = T.head; yield* talk('u161', { phone: () => { T.face = 'shock'; if (up()) T.do((function* () { for (let i = 0; i < 7; i++) { T.pose = i % 2 ? POSES.pat2 : POSES.pat; Snd.fx('tap', { v: .18, rate: .9 + (i % 2) * .2 }); yield .26; } T.pose = POSES.shrug; T.face = 'flat'; yield 1.2; T.pose = POSES.stand; })()); } }); yield .2;
  yield* talk('u196', { holding: () => { D.eyes = C.head; C.hop = 1; }, "they're": () => { for (const g of G) g.eyes = D.head; D.eyes = G[1].head; D.face = 'dread'; }, 'number': () => { D.eyes = C.head; return dials(D, C, '5550142'); } }); T.face = 'happy'; for (const g of G) g.eyes = C.head;
  // it goes all the way over there
  const K = S.booth = new Booth(20.4, F - 16.6); K.hung = true; yield* talk('u163', { pay: function* () { front(T); yield* K.sketch(null, 3.4); }, trash: () => scrawl([[20.4, 0], [27.8, .4]].flatMap(([x, d]) => [...lines([[x - 2.9, F - 10.4 + d, x - 2.3, F, x + 2.2, F + .1, x + 2.8, F - 10.5 + d]]), ...lines([[x - .9, F - 8.6, x - .8, F - 1.8], [x + 1, F - 8.6, x + .8, F - 1.8]], THIN), loop(x, F - 11.1 + d, 3.3, 1.1, { r: .2 }), draw([x - .9, F - 12.2 + d, x + .1, F - 13.2 + d, x + 1, F - 12.2 + d], THIN)]), 5) });
  const R = S.wire = new Wire(() => C.tip, () => K.at(3.2, -5), [[59.6, 139], [57.2, 131.6], [51, 127.4], [43.6, 126.8], [37, 129], [32.2, 134], [28.8, 140.4]]); D.dir = -1; D.eyes = K.head; D.face = 'shy'; N.eyes = K.head; yield* R.sketch(.8); S.later.start(rings()); yield .6; D.face = 'flat'; yield* talk('u188', { feet: () => { D.dir = 1; D.eyes = G[0].head; } }); yield .4; D.dir = -1; D.eyes = K.head; }
// she dials it, and you can read it
function* dials(D, C, n) { const q = new Over(D, '', { size: 4.4, life: 1e9, w: words(n, 0, 0, { size: 4.4, seed: 31 }).w }); for (let i = 0; i < n.length; i++) { q.says(n.slice(0, i + 1)); Snd.fx('dial' + n[i], { v: .19, vary: 0, pan: .2 }); C.hop = .5; yield .19; } yield .7; q.end(); }

// the only person who could be on the other end of it
const SIT = { lhx: 2.8, lhy: 5.8, rhx: 7.2, rhy: 3.4, le: -1, re: -1 }, lousays = (s, o) => new Say(s, ...Story.lou.at(-1, -31), Object.assign({ size: 3.4, seed: 33, life: 1 }, o));
function* please(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, K = S.booth, still = () => !heldby(T), L = S.lou = new Low(8.6, F, { s: .95, eyes: [20, F - 24] }), H = S.half = new Half(24.8, F - 13.2, 1, { s: 1 }); L.still = true; front(T);
  yield* talk('u164', { lou: function* () { yield* scrawl(lines([[3.4, F - 7.4, 14, F - 7.6], [4.8, F - 7.4, 4.4, F], [12.6, F - 7.4, 13, F]]), 6); yield* L.sketch(null, 6); S.folk.push(L); S.cast.push(L); yield* label('lou', 4.4, 174.8, null, { size: 3.6 }); yield* H.sketch(null, 5); } }); front(T); Snd.set('tinny', .1, { r: 2, pan: -.4 }); D.eyes = L.head;
  yield* talk('u197', { hates: () => { L.cup = 1; L.arms = EARS; L.eyes = [-20, F - 14]; L.face = 'huff'; L.hop = .5; Snd.set('tinny', .2, { r: 3 }); }, waits: () => { L.eyes = K.head; }, sorry: () => { L.face = 'sad'; lousays('sorry', { size: 2.8 }); } }); yield .2;
  D.beg = true; D.face = 'dread'; D.hop = .8; yield* talk('u166', { please: () => { L.eyes = K.head; L.face = 'flat'; } }); yield .2; yield* talk('u198', { phone: () => { L.arms = SIT; L.cup = 0; Snd.set('tinny', .08, { r: 3 }); L.eyes = K.head; }, 'looks*2': () => { L.eyes = D.head; L.hop = .4; } }); yield .8;
  yield* talk('u167', { picked: function* () { L.arms = REACH; yield .28; hush(); Snd.fx('hook', { v: .42, pan: -.35 }); K.hung = false; K.hop = 1; L.phone = true; L.arms = HOLD; S.cord = new Wire(() => K.at(-2.2, -3.6), () => L.mouth, () => { const a = K.at(-2.2, -3.6), m = L.mouth; return [[(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + 4.6]]; }); S.cord.far = 1; D.beg = false; D.face = 'shock'; C.hop = 1.2; } }, { b: .5 }); L.face = 'ok'; yield .2;
  // it's only a question
  for (const g of G) { g.eyes = C.head; g.into = -1.4; } D.dir = 1; D.eyes = C.head; const q = {}; yield* talk('u168', { is: () => { q.q = new Asks(G[0], 'is this', 'TREVOR', { seed: 22 }); if (still()) { T.gaze = [78, 128]; T.face = 'shock'; } } }); S.hold = true; L.eyes = D.head; L.face = 'shock'; lousays('?', { size: 4.4, seed: 37, life: .8 }); yield .6; D.dir = -1; D.eyes = L.head; D.face = 'dread'; D.nod = true;
  yield* talk('u136', { yeah: () => { new Over(D, 'say YEAH', { dx: -10, seed: 38, life: 1.3 }); } }); yield .35; D.nod = false; yield* answers('u128', .25); q.q.end(); for (const g of G) { g.squeal = .9; g.into = 0; } yield .5; if (still()) { T.gaze = null; speak(T, 'i have a phone?'); } yield .7;
  L.eyes = D.head; L.face = 'happy'; D.face = 'shy'; D.hop = .5; yield* talk('u199', { love: () => put('i love lou.', 7, 113, { size: 3.6, r: .22, seed: 47, by: 'lou' }), want: () => { L.hop = .7; } }); yield .4; T.gaze = null; T.face = 'happy'; }
// lou says it, and then it has to go all the way along to her
function* answers(id, b, s = 'yeah', secs = .5, z = 4) { const S = Story, L = S.lou, C = S.cell; S.hold = true; yield* breathe(b); L.hop = .7; const q = lousays(s); yield* tell(id, { b: 0 }); yield upto(id, .45); if (secs > 1) q.end(); yield* S.wire.send(secs, s, z); C.hop = 1.2; new Buzz(s, C, { size: z, life: secs > 1 ? .9 : 1.15 }); echo(id); S.hold = false; }
// and that's what it sounds like by the time it gets there
function echo(id) { const a = Snd.a, b = Voice.buf[id]; if (!a || !b) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.3; g.gain.value = 1.2; s.connect(f); f.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = .25; g.connect(p); p.connect(Snd.vo); } else g.connect(Snd.vo); s.start(); }
// somebody wants to know something. w: a word that might turn out to be true
function* asks(g, id, s, w, o) { const S = Story; yield* breathe(o && o.b); S.hold = true; g.hop = .8; const q = new Asks(g, s, w, Object.assign({ seed: 20 + s.length }, o)); if (w.what) { w.x = q.gap[0]; w.y = q.gap[1] - w.mid; front(w); w.on = true; S.open.push({ q, w, f: g }); } yield* tell(id, { b: 0 }); yield quiet; yield .1; return q; }

// and it keeps saying yes
function* questions(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, L = S.lou, R = S.wire, still = () => !heldby(T); let t = 0; S.calling = true; G.forEach((g, i) => { g.into = [-1, -3, -4.4][i]; g.eyes = C.head; }); D.dir = 1; D.eyes = C.head; D.face = 'ok'; L.eyes = [22, F - 26]; L.face = 'ok'; yield* tell('u170'); yield quiet; yield .2;
  // what they said, and now he's got it
  const has = function* (w, k) { t = 0; if (up() && !T_busy()) { T.gaze = w.head; T.pose = POSES.reach; } yield .1; give(w); yield () => T.wears(k) || (t += Loop.dt) > 1.4; if (!T_busy()) { T.gaze = null; T.pose = POSES.stand; } };
  { const w = word('bike', 50, 0, { z: 3.8 }); yield* asks(G[0], 'u127', 'you have a', w); D.face = 'dread'; yield* answers('u130', .2); yield .15; yield* has(w, 'bike'); T.face = 'beam'; yield .35; if (up()) T.do(ride(T, 30)); yield .3; yield* tell('u31'); yield quiet; yield .5; }
  { const w = word('bear', 50, 0, { z: 5.4 }); yield* asks(G[1], 'u129', 'you fought a', w); yield* answers('u134', .2); yield .15; w.mode = 'fly'; w.loose = true; w.to = [12, 66]; Snd.fx('slip', { v: .16, rate: 1.7 }); yield .4; const B = S.bear = new Bear(10.4, 82.6, { k: 0, from: spool(w.strokes(0)), on: true }); w.on = false; Snd.fx('knit', { v: .22 }); S.folk.push(B); S.cast.push(B); S.ramps.push({ who: B, b: [1, 54, 19, 82.6] }); front(T); T.fame++; yield .3; Snd.fx('growl', { v: .34, pan: -.35 }); B.arms = 'wave'; if (still()) { T.gaze = B.head; speak(T, 'he won'); } yield 1.6; B.arms = 'hang'; T.gaze = null; }
  // jen listens
  { const q = yield* asks(G[2], 'u131', 'why can i hear', 'him TWICE', { Z: 4.4, b: .5 }); G[2].into = 0; D.face = 'shock'; L.eyes = D.head; L.face = 'shock'; for (const g of G) g.eyes = D.head; yield .8; S.hold = false; D.face = 'dread'; yield* talk('u132', { just: () => { D.face = 'smug'; } }); q.end(); for (const g of G) { g.eyes = C.head; g.hop = .6; } G[2].into = -4.4; new Say('ohhh', G[2].head[0] - 2, G[2].head[1] - 3, { d: -1, size: 3.6, seed: 26, life: 1.1 }); L.face = 'ok'; L.eyes = [22, F - 26]; yield .8; }
  { const w = word('crown', 50, 0, { z: 5 }), B = S.bear; yield* asks(G[0], 'u171', 'your dad OWNS', w); D.face = 'flat'; yield* answers('u128', .2); yield .15; yield* has(w, 'crown'); T.face = 'smug'; yield .3; B.sit = 1; B.hop = .8; yield .9; }
  // it isn't even listening any more
  yield* talk('u172', { yeah: function* () { for (const [i, k] of [2, 0, 1].entries()) { const q = new Say('?', G[k].head[0], G[k].head[1] - 2, { size: 5.4, seed: 60 + i, life: 1.2 }); G[k].hop = .8; yield .22; L.hop = .6; lousays('yeah', { size: 3.2, life: .42 }); yield* R.send(.32, 'yeah', 3.4); C.hop = 1; q.end(); G[k].squeal = .5; } } }); L.face = 'bliss'; yield .1;
  // so there's a plan
  S.hold = true; D.dir = -1; D.eyes = L.head; D.face = 'huff'; D.no = true; yield* talk('u173', { say: () => { new Over(D, 'say NO', { dx: -5, size: 4, seed: 39, life: 2.6 }); }, 'say*2': () => { L.face = 'flat'; L.eyes = D.head; lousays('?', { size: 4.4, seed: 37, life: .9 }); } }); yield .1; D.no = false; D.face = 'dread';
  yield* talk('u174', { gets: function* () { L.nod = true; L.face = 'happy'; lousays('ok', { size: 3.8, seed: 34, life: 1.2 }); yield .5; L.nod = false; L.arms = THUMB; L.thumb = true; Snd.fx('tap', { v: .2, rate: 1.8 }); D.face = 'smug'; } }, { b: .5 }); yield .5; }

// and it works
function* nope(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, L = S.lou, R = S.wire, B = S.bear, P = S.plan, busy = [(P.at[20] + P.x + P.w) / 2, 101.2], still = () => !heldby(T); Snd.set('tv', .04, { r: 1.6 }); Snd.set('hall', .03, { r: 1.6 }); D.dir = 1; D.eyes = C.head; for (const g of G) g.face = 'sad';
  const q = yield* asks(G[0], 'u135', "so you're BUSY", 'THURSDAY', { Z: 4.6, b: .6 }); if (still()) T.gaze = busy; N.eyes = B.gaze = busy; D.dir = -1; D.eyes = L.head; D.face = 'shock'; D.hop = 1; L.face = 'bliss'; L.eyes = [22, F - 26]; yield .2; yield* talk('u175', { 0: function* () { yield .1; D.nod = true; new Over(D, 'say YEAH', { dx: -10, seed: 38, life: 1.4 }); } }, { b: .3 }); yield .35;
  // you can hear it before they can
  const all = p => { N.eyes = D.eyes = B.gaze = p; if (still()) T.gaze = p; }; S.crawling = true; S.side.start((function* () { yield () => R.say != null; D.nod = false; D.face = 'dread'; while (R.say != null) { const p = R.at(R.say); all(p); D.dir = p[0] < D.x ? -1 : 1; yield 0; } })()); yield* answers('u137', .4, 'NOPE', 2.3, 5.4); S.crawling = false; S.hold = true;
  // you tried
  if (!S.again) q.end(); else { R.fuzz = .5; Snd.fx('crackle', { v: .35 }); for (const g of G) g.face = 'flat'; new Say('what??', G[0].head[0], G[0].head[1] - 3, { size: 3.8, seed: 25, life: 1.2 }); yield .8; L.face = 'happy'; yield* answers('u186', .4, 'NOPE!!', .5, 6); q.end(); S.hold = true; }
  D.dir = 1; all(C.head); L.eyes = D.head; for (const g of G) { g.face = 'shock'; g.hop = .8; } yield .95; S.hold = false;
  for (const [i, g] of G.entries()) { g.into = 0; g.face = i === 2 ? 'ok' : 'beam'; g.squeal = 1.8; g.eyes = null; } new Loud('AAAAAA', 81, G[1].head[1] - 11, 5, 1.7); Snd.set('tv', .12, { r: 1 }); Snd.set('hall', .1, { r: 1 }); D.face = 'flat'; yield .7; T.gaze = N.eyes = D.eyes = B.gaze = busy;
  // she wrote it down, so she has to write that down as well
  const a = P.at[20], b = P.x + P.w; yield* talk('u176', { 0: function* () { yield* scrawl(scratch(a - .2, 102, b - a - .8, 3), 2.8); yield* put('COMING', b + 2.2, 102.4, { size: 3.8, r: .25, seed: 44, rate: 3.2, n: 2 }); } }); T.fame = 3; N.eyes = B.gaze = null; if (still()) { T.gaze = null; T.face = 'beam'; speak(T, 'im coming'); for (let i = 0; i < 2; i++) { T.hop = 1.6; yield .1; T.hop = 0; yield .1; } } B.arms = 'clap'; yield .9; B.arms = 'hang'; S.calling = false; }

// nobody told lou it had gone wrong
function* over(T, F, N, up) { const S = Story, D = S.me, G = S.girls, L = S.lou, K = S.booth, H = S.half, still = () => !heldby(T), low = { lhx: -2.6, lhy: 9, le: 1 }, CARRY = { rhx: 8.6, rhy: 2.4, re: -1 }; let U;
  yield* talk('u200', { mad: () => { D.face = 'huff'; D.eyes = L.head; D.dir = -1; }, hangs: function* () { for (const g of G) g.eyes = S.cell.head; L.thumb = L.phone = false; L.arms = REACH; L.eyes = K.head; S.cord.reel(1, 0).next(); K.hung = true; K.hop = 1; Snd.fx('hook', { v: .42, pan: -.35 }); S.side.start(S.wire.reel(1, .7)); yield .3;
      U = S.lou = new LouUp(L.x, F, { s: .95, face: 'happy', seed: 8, on: true, eyes: [30, F - 13] }); S.cast[S.cast.indexOf(L)] = U; S.folk[S.folk.indexOf(L)] = U; L.on = false; Live.all.splice(Live.all.indexOf(L), 1); front(H); front(T); U.hop = 1; Snd.fx('tap', { v: .2 }); Snd.set('tinny', .12, { r: 2 }); yield .2; yield* U.walk(19.6, 22); U.arms = Object.assign({}, low, { rhx: 6.4, rhy: 5.4, re: -1 }); yield .12; S.carry = U; Snd.fx('tap', { v: .2, rate: 1.4 }); U.arms = Object.assign({}, low, CARRY); U.eyes = D.head; D.eyes = U.head; D.face = 'shy'; yield* U.walk(D.x - 17.2, 15); } }); U.eyes = D.head; yield .3;
  yield* tell('u201'); yield quiet; yield .3; D.eyes = H.at(3, -2); yield* talk('u202', { half: () => { U.arms = Object.assign({}, low, { rhx: 9.4, rhy: .6, re: -1 }); U.hop = .7; }, "lou's": () => { D.eyes = U.head; }, smiling: () => { U.face = 'beam'; }, did: () => { U.hop = .8; } }); yield .5;
  // it's the same voice
  D.face = 'dread'; yield* talk('u203', { "don't": () => { D.shh = true; D.hop = .8; new Over(D, 'shhh', { dx: -4, seed: 45, life: 1.6 }); U.face = 'flat'; }, "that's": function* () { if (still()) T.gaze = U.head; if (up()) { T.pose = POSES.gasp; T.face = 'shock'; T.hop = 1; yield .08; T.hop = 0; } } }); yield .6; }

// what she said
function* who(T, F, N, up) { const S = Story, D = S.me, G = S.girls, U = S.lou, H = S.half, B = S.bear, still = () => !heldby(T), eyes = (x, y) => { if (still()) T.gaze = [x, y]; B.gaze = N.eyes = D.eyes = [x, y]; };
  S.hush = true; S.next = null; const q = {}; yield* talk('u52', { courtney: () => { for (const g of G) { g.eyes = U.head; g.face = 'flat'; } G[0].toss(); }, "who's": () => { q.q = new Asks(G[0], "who's", 'THAT', { seed: 25, Z: 5.4 }); D.shh = false; D.dir = 1; D.eyes = N.eyes = G[0].head; } }, { b: .6 }); Snd.set('tv', 0, { r: 1.4 }); Snd.set('hall', 0, { r: 1.4 }); Snd.set('house', .08, { r: 1.2 }); Snd.set('tinny', .06, { r: 1 }); yield .5; D.dir = -1; D.eyes = U.head; U.face = 'happy'; yield .9;
  // it's not even a hard sentence
  let n; yield* talk('u204', { ready: () => { q.q.end(); n = new Blank(D); D.face = 'ok'; }, "lou's": () => { U.face = 'beam'; U.hop = .5; }, "it's": () => { D.dir = 1; D.eyes = G[0].head; D.face = 'dread'; } }); yield .7;
  yield* tell('u53'); yield quiet; yield 1;
  D.face = 'flat'; yield* talk('u54', { 0: () => n.fill('nobody') }); U.face = 'flat'; for (const g of G) { g.eyes = S.cell.head; g.down = 1.9; } yield .4; if (still()) T.gaze = N.head; B.gaze = N.head; yield* N.perk(); const me = new Say('me?', N.x + N.w / 2 - 6, 22.6, { size: 4.2, seed: 48, life: 9 }); yield .9; D.eyes = N.head; yield* talk('u115', { you: () => { me.end(); N.wide = false; N.eyes = U.head; } }); yield .7; D.dir = -1; D.eyes = U.head; D.face = 'dread'; if (up()) { T.pose = POSES.stand; T.face = 'sad'; } if (still()) T.gaze = U.head; B.gaze = null; yield .5; n.end();
  // one more
  yield* talk('u180', { yeah: () => { new Say('yeah', ...U.at(-3, -33.6), { d: -1, size: 2.6, seed: 33, life: 2.4 }); U.down = .8; } }); D.face = 'sad'; yield .5; N.eyes = G[0].head; yield* talk('u181', { 0: function* () { yield .2; D.eyes = [70, F - 24]; D.dir = 1; yield 1; D.dir = -1; D.eyes = U.head; } }, { b: .6 }); yield .5;
  // so lou put it back, and went
  U.eyes = null; U.down = 1.2; U.dir = -1; yield .3; yield* U.walk(30, 13); U.arms = { lhx: -2.6, lhy: 9, rhx: 5, rhy: 6.6, le: 1, re: -1 }; yield .25; S.carry = null; H.k = 9; H.to = [24.8, F - 13.2]; Snd.fx('put', { v: .16, rate: 1.7, cut: .3 }); yield .2; U.arms = { lhx: -2.6, lhy: 9, rhx: 3.4, rhy: 9, le: 1, re: -1 }; yield .3; Snd.set('tinny', 0, { r: .5 }); const w = U.walk(-12 - Ink.X, 15); while (U.x > -11) { yield w.next().value; eyes(...U.head); } S.side.start((function* () { yield* w; gone(U); })()); yield .4; eyes(30, F - 13); yield .8; yield* tell('u116'); D.face = 'sad'; yield quiet; yield 1.4; }

// and after that
function* bedtime(T, F, N, up) { const S = Story, D = S.me, B = S.bear, K = S.booth, still = () => !heldby(T); Snd.set('house', .42, { r: .7 }); N.wide = false; N.eyes = B.gaze = T.gaze = null; D.dir = 1; D.eyes = [60, 200]; D.face = 'sad';
  // so she does
  yield* tell('u205'); yield quiet; yield .5; for (const n of '2415') { Snd.fx('dial' + n, { v: .12, vary: 0, lp: 2600 }); yield .24; } yield .5; for (let i = 0; i < 2; i++) { Snd.fx('ring', { v: .05, lp: 900, rate: .8, cut: 1 }); N.wink = 0; yield 1.7; } Snd.fx('hook', { v: .2 }); yield .3;
  yield* talk('u206', { "lou's": () => put('lou is out.', 7, 182.4, { size: 3.4, r: .21, seed: 87, by: 'out' }) }, { wrote: 1 }); yield .7; yield* talk('u66', { lou: () => put('(lou hates out.)', 38, 182.2, { size: 2.7, r: .18, seed: 88, by: 'out' }) }, { b: .5, wrote: 1 }); yield .8; S.hush = false;
  // it's for you
  const eyes = p => { N.eyes = B.gaze = p; if (still()) T.gaze = p; }; S.yours = true; yield* talk('u207', { pay: () => { eyes(K.head); S.later.start(rings()); } }); let t = 0; yield () => S.answered || (t += Loop.dt) > 1.9; if (!S.answered) { eyes([50, 120]); if (still()) speak(T, 'its for you'); N.wink = 0; } t = 0; yield () => S.answered || (t += Loop.dt) > 3; hush(); S.yours = false;
  const far = { lp: 2400, pan: -.2 }; if (S.answered) { K.hop = 1; K.up = true; K.hung = false; Snd.fx('hook', { v: .42, pan: -.3 }); eyes(K.head); yield .5; yield* tell('u184', far); yield quiet; yield .9; yield* talk('u185', { nobody: function* () { N.wide = false; eyes([50, 120]); yield* N.perk(); if (still()) T.face = 'beam'; } }, far); yield .5; yield* tell('u117', far); yield quiet; yield .4; K.up = false; K.hung = true; K.hop = .8; Snd.fx('hook', { v: .3, pan: -.3 }); D.face = 'shy'; } else { yield .3; yield* tell('u183'); N.eyes = [0, 60]; yield quiet; } yield 1; N.wide = false; eyes(null);
  // and one more thing
  yield* put('new kid tomorrow.', 7, 188.8, { size: 3, seed: 91, id: 'u67', b: .5 }); yield quiet; yield .2; yield* put("he's from CANADA.", 54, 188.6, { size: 3, seed: 92, r: .21, id: 'u68' }); yield quiet; yield .15;
  // she knows what they're going to say
  const G = S.girls, q = new Asks(G[0], 'does he know', 'TREVOR', { mark: '??', seed: 28 }); for (const g of G) { g.down = 0; g.eyes = null; g.face = 'beam'; g.squeal = .9; } Snd.fx('psst', { v: .3, pan: .3 }); yield .8;
  // he's never met one either
  if (still()) { T.face = 'shock'; speak(T, 'eh?'); T.gaze = [66, 188]; } yield .5; D.face = 'dread'; yield* tell('u69'); yield quiet; yield .6; q.end(); T.gaze = null; T.face = 'happy'; D.face = 'sad'; T.idle = [0, .2]; yield .5;
  yield* tell('u208'); yield quiet; yield .4; lampoff(T, N, B); T.wink = 1.4; N.wink = 2.1; B.wink = 1.8; N.eyes = B.gaze = [50, 120]; yield .9; speak(T, 'night dot', GLOW); yield 1.7; T.gaze = N.head; T.wink = 9; yield .2; yield* tell('u71'); yield quiet; yield .4; N.lid = 1; N.wink = 0; yield .5; N.wink = 0; N.lid = 1; yield 1.1;
  // and one more
  B.shut = true; T.gaze = N.eyes = [0, 150]; yield* tell('u118'); yield quiet; yield 1.6; yield* asleep(T, N); }
