// ---------- tuesday, in order ----------
// One lunch and one phone call. She says who everybody is, and then she tells it in the order it happened.
// Whatever she's saying, that's what's being drawn while she says it. He only does something when it's about him.
// It never waits for you. You can draw on it the whole time.

const NOISES = { bike: ['rev', .26, 1], crown: ['tink', .25, .9] };
FACES.smug = { m: .4, brow: -.55 };

const calm = () => !Voice.now && (!Story.next || Story.hold);
function* aloud(id, o) { yield calm; Story.heard.add(id); Voice.start(id, o); }
// some things at once. it's over when they all are
function* both(...G) { const R = G.map(g => { const r = new Runner(); r.start(g); return r; }); for (;;) { for (const r of R) r.tick(Loop.dt); if (!R.some(r => r.gen)) return; yield 0; } }
// she says it, and this is what's going on while she does
function* telling(id, ...G) { yield* both((function* () { yield* aloud(id); yield quiet; })(), ...G); }
// she's got this far through saying it
const upto = (id, u = 0) => () => { const v = Voice.now; return Story.heard.has(id) && !(v && v.id === id && Loop.t - v.t0 < v.d * u); };
// the first of these she's been recorded saying
const spoken = (...a) => a.find(id => VOX[id]) || a[0];
// something she says because of something you did. only if it's still about that by the time she gets to it. then: what comes after it. S.hold: not now
function quip(id, then) { const S = Story; if (!id || S.said[id] || S.hush || S.mute) return false; S.said[id] = true; if (then) S.then[id] = then; if (!Voice.now && !S.hold) Voice.start(id); else { if (S.next) S.said[S.next[0]] = false; S.next = [id, Loop.t]; } return true; }
// she writes a word that isn't going to stay put
function word(k, x, y, o) { const w = o && o.w || THINGS[k].w; return new Word(w, x, y, Object.assign({ what: k, seed: 61 + w.length * 7 }, o)); }
function* jot(w, o = {}) { const S = w.strokes(0), C = clock(S, o.v); w.on = true; w.f = 0; while (w.f < C.d) { yield 0; w.f = Math.min(C.d, w.f + Loop.dt * (o.rate || 1.8)); Pen.at(...nib(S, C, w.f)); } Pen.up(); w.f = 1e9; }
// she writes somebody's name next to them. to: the arrow
function* label(s, x, y, to, o) { yield* put(s, x, y, Object.assign({ size: 3.4, r: .2, rate: 4 }, o)); if (to) yield* scrawl(arrow(to), 3); }
// something she draws that doesn't last
function* brief(S, rate, life) { const C = clock(S, 84), g = { on: true, f: 0, t: 0, live(dt) { if (this.f >= C.d && (this.t += dt) > life) { this.on = false; Live.all.splice(Live.all.indexOf(g), 1); } }, ink() { Live.upto(S, C, this.f); } }; Live.all.push(g); while (g.f < C.d) { yield 0; g.f = Math.min(C.d, g.f + Loop.dt * rate); Pen.at(...nib(S, C, g.f)); } Pen.up(); g.f = 1e9; }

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
const PAWS = { hang: { lhx: -3.4, lhy: 8.6, rhx: 3.6, rhy: 8.4, le: 1, re: -1 }, wave: { lhx: -3.4, lhy: 8.6, rhx: 7.4, rhy: -8.4, le: 1, re: -1 }, clap: { lhx: 7.2, lhy: 2, rhx: -1, rhy: 2, le: 1, re: -1 }, eyes: { lhx: 4.2, lhy: -9.4, rhx: -3.6, rhy: -9.4, le: -1, re: 1 }, lap: { lhx: 1.6, lhy: 9.4, rhx: -1, rhy: 9.4, le: 1, re: -1 } };
class Bear extends Person {
  constructor(x, y, o) { super(x, y, Object.assign({ s: .86, seed: 70, k: 1, arms: 'hang', gaze: null, sit: 0, face: 'ok' }, o)); this.P = Object.assign({}, REST, PAWS.hang, { sit: 0 }); }
  // only his eyes show in the dark
  D(x, y, r, eye) { const g = this.glow; this.glow = g && eye; super.D(x, y, r); this.glow = g; }
  strokes(j) { const S = super.strokes(j); return this.k < 1 ? knit(this.from, S, this.k) : S; }
  make() { const P = this.P, d = P.sit * 6, b = Math.sin(this.t * 1.7) * .3, L = P.lean, hx = L * 1.3 + P.hdx, hy = -29.4 + d + b + P.hdy, lx = this.lx * 1.4, ly = this.ly * 1.1, M = this.mask, dark = this.glow; this.hd = [hx, hy];
    this.g = 'body'; this.hide(L * .8, -18.4 + d, 0, -7.6, 6.9, 8); if (P.sit > .4) { this.L([L - 4.8, -24 + d + b, -8.2, -17 + d, -9.8, -7, -8.4, -1, -3.6, .1]); this.L([L + 4.8, -24 + d, 8.2, -16.6 + d, 9.7, -7, 8.4, -1, 3.8, .1]); for (const e of [-1, 1]) { this.hide(e * 6.2, -2.4, e * 6.2 + .02, -2.4, 2.8, 2.5); this.O(e * 6.2, -2.4, 3.1, 2.7); this.D(e * 6.2, -2, .5); } this.L([-3, -.4, 0, -.9, 3, -.3]); }
    else this.L([L - 4.8, -24 + b, -8.2, -18.6, -9.4, -9, -8.4, -1.4, -5, .1, -1.7, -.7, -.4, -3.8, 1.4, -.7, 5, .1, 8.2, -1.5, 9.3, -9, 8.1, -18.4, L + 5, -24 + b]);
    for (const [u, v] of [[-5.4, -15], [2.6, -13.6], [-1.6, -9.4], [5.4, -9.8], [-6, -7.4], [2, -17.6]]) this.L([u, v + d * .5, u + .4, v + d * .5 + 1.8], { r: .18, flick: 1 });
    // he's got a very round head
    this.g = 'head'; this.hide(hx, hy, hx + .02, hy, 6.3, 6.2); this.O(hx, hy, 6.7, 6.1); for (const e of [-1, 1]) { this.hide(hx + e * 5, hy - 5.4, hx + e * 5 + .02, hy - 5.4, 1.8, 1.8); this.O(hx + e * 5, hy - 5.4, 2.1, 2.1); }
    const k = this.ink_; if (dark) this.ink_ = GLOW; for (const e of [-1, 1]) { const x = hx + e * 2.5 + lx, y = hy - 1.2 + ly; if (this.lid > .5) this.L([x - .8, y, x + .8, y + .1], { flick: .3, w: .04 }); else if (M === 'bliss' && !dark) this.L([x - 1.1, y + .5, x, y - .6, x + 1.2, y + .4], { flick: .5, w: .06 }); else this.D(x, y, .42, true); } this.ink_ = k;
    this.O(hx + .2 + lx * 1.3, hy + 2 + ly, 2.7, 1.9); this.L(zig(hx + .2 + lx * 1.5, hy + 1.2 + ly, .8, .4, 4), { r: .26, flick: 0 }); this.L([hx - 1 + lx, hy + 2.6 + ly, hx + .2 + lx, hy + 3.1 + ly, hx + 1.4 + lx, hy + 2.5 + ly], { r: .19 });
    this.g = 'arms'; for (const [e, x, y, bend] of [[-1, P.lhx, P.lhy, P.le], [1, P.rhx, P.rhy, P.re]]) { const sx = L + e * 6.2, sy = -20.4 + d, r = ik(sx, sy, sx + x, sy + y, 5.9, 5.9, bend); this.L([sx, sy, r[0], r[1], r[2], r[3]], { r: .24 }); this.hide(r[2], r[3], r[2] + .02, r[3], 1.3, 1.3); this.O(r[2], r[3], 1.6, 1.5, { r: .2, more: .2 }); for (const c of [-.8, .1, 1]) this.L([r[2] + c, r[3] + 1.1, r[2] + c * 1.3, r[3] + 2.3], { r: .16, flick: .5 }); } }
  act(dt, G) { if (this.k < 1) this.k = Math.min(1, this.k + dt * 2.6); if (this.hi > 0) this.hi -= dt; Object.assign(G, PAWS[this.hi > 0 ? 'wave' : this.arms], { sit: this.sit }); if (this.gaze) this.look(...this.gaze); else if (Finger.near()) this.look(Finger.x, Finger.y); else this.look(...Story.T.head); G.hdx += this.lx * .8; G.hdy += this.ly * .7; this.rot = approach(this.rot, 0, 14, dt); this.hop = approach(this.hop, 0, 10, dt); this.quick = this.k < 1 || this.hop > .15; this.rate = 17;
    if (this.shake > 0) { if (this.shake === 1) Snd.fx('shake', { v: .3 }); this.shake -= dt; const u = Math.sin(this.t * 46); G.hdx += u * 2.4; this.rot = u * .1; this.quick = true; this.wet = Math.min(this.wet || 0, .3); } }
  has(x, y) { return there(this) && Math.abs(x - this.x) < 10 * this.s && y > this.y - 38 * this.s && y < this.y + 1; }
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
// one thing at a time
function speak(T, s, kind, side) { const h = T.head, k = T.s / .9, d = side || (h[0] > 62 ? -1 : 1); let z = Math.min(4.4, 3.4 * k); const x = h[0] + d * 6.2 * k, w = words(s, 0, 0, { size: z, seed: 14, lo: 1.8 }).w + z, room = (d > 0 ? 94 - x : x - 6) + Ink.X; if (w > room) z *= room / w; if (T.say_ && T.say_.on) T.say_.end(); Snd.fx('tap', { v: kind ? .2 : .3, rate: 2 / k }); const q = new Say(s, x, h[1] + 5.6 * k, { d, size: z, seed: 14, life: 2, kind, lo: 1.8 }); q.from = h.slice(); return T.say_ = q; }
// off the end of the line and on again at the start of it. if there's somebody in the way he goes over them, and if you've drawn something he goes over that
function* along(T, to, v) { const y0 = T.y, d = Math.sign(to - T.x) || 1; let J = null; T.pose = POSES.stand; T.way = d; T.mode = 'walk';
  while (J || (to - T.x) * d > 0) { yield 0; const m = J ? v * Loop.dt : Math.min(v * Loop.dt, Math.abs(to - T.x) + .01); T.x += d * m; T.far += m / T.s;
    if (!J) { if ((to - T.x) * d < 1) continue; const nose = T.x + d * 13 * T.s, l = [...Yours.lines.filter(l => l.b[2] - l.b[0] < 46), ...Story.ramps].find(l => l.b[3] > y0 - 15 && l.b[1] < y0 + 1 && (l.b[d > 0 ? 0 : 2] - nose) * d < v * .17 && (l.b[d > 0 ? 2 : 0] - T.x) * d > 0 && (to - l.b[d > 0 ? 0 : 2]) * d > 0); if (l) { const b = (d > 0 ? l.b[2] : l.b[0]) + d * 17 * T.s; J = { a: T.x, b: (to - b) * d < 0 ? to : b, H: Math.min(40, (Math.max(3, y0 - l.b[1]) + 3) / .62), who: l.who }; if (J.who) { J.who.eyeUp = true; if (J.who === Story.mom) J.who.face = 'shock'; } T.mask = 'whee'; Snd.fx('rev', { v: .2, rate: 1.5, pan: T.x / 100 - .5 }); if (T.x > -4 && T.x < 104) speak(T, 'wheee'); } }
    else { const u = clamp((T.x - J.a) / (J.b - J.a)), p = J.who; T.y = y0 - J.H * 4 * u * (1 - u); if (p) p.look(...T.head); if (u >= 1) { T.y = y0; J = T.mask = null; if (p) { p.eyeUp = false; if (p === Story.mom) { p.face = 'bliss'; p.giggle = 1.2; } } Snd.fx('thud', { v: .4, rate: 1.1, pan: T.x / 100 - .5 }); for (const p of Story.folk) p.hop = .8; } } }
  T.y = y0; T.mask = null; T.mode = 'stand'; T.way = 0; }
function* ride(T, x) { const X = Ink.X, v = 104 * (1 + X / 110); T.gaze = null; T.pose = POSES.stand; for (let i = 0; i < 3; i++) { T.hop = .5; yield .07; T.hop = 0; yield .07; } yield* along(T, 122 + X, v * .85); T.x = -22 - X; Snd.fx('rev', { v: .2, rate: 1.1, pan: -.5 }); yield* along(T, x, v); }

// everything your finger can do that isn't picking him up
function hands(T) { const S = Story; S.saw.pulled = S.saw.vice = true;
  // you've got in the way of what lou's saying
  const butt = () => { const R = S.wire; Snd.fx('crackle', { v: .4 }); R.fuzz = .8; for (const g of S.girls) { g.hop = 1.2; g.ow = .5; } if (S.crawling) S.again = true; };
  S.meet = (w, p) => { if (p !== T) return; const t = wear(T, w), [n, v, r] = NOISES[t.k]; T.fame++; Snd.fx(n, { v, rate: r, pan: T.x / 100 - .5, at: .1 }); speak(T, THINGS[t.k].says); };
  S.poke = (x, y) => { const N = S.N, B = S.bear, D = S.me, R = S.wire, K = S.booth, near = (q, r) => q && q.on && dist(x, y, ...q.at(0, -5)) < r;
    if (S.yours && near(K, 15)) { S.answered = true; return true; } if (near(K, 6)) { K.hop = 1; Snd.fx('hook', { v: .3 }); return true; }
    // it's still somebody's phone call
    if (R && R.on && R.far >= 1 && (R.has(x, y) || near(S.cell, 6))) { R.pluck(); S.cell.hop = 1; if (S.crawling) butt(); for (const g of S.girls) g.hop = 1; if (S.lou && S.lou.phone) S.lou.hop = 1; return true; }
    if (N && N.awake && N.has(x, y)) { N.lid = 1; N.wink = 0; N.hop = 1; quip('u08'); return true; } if (B && B.has(x, y)) { B.hi = .9; B.hop = 1; Snd.fx('growl', { v: .14, rate: 1.4 }); return true; } if (D && D.has(x, y)) { D.hop = 1; Snd.fx('tap', { v: .15, rate: 1.5 }); return true; } return prod(x, y); };
  // put him down on something you've drawn and he'll stand on it
  S.land = y => Math.min(S.floor, line(Math.ceil((y + 1 - RULE0) / RULE)) - .4, ledge(T.x, y + 1));
  // she noticed
  S.drew = (what, p) => { const R = S.wire, m = Yours.lines[Yours.lines.length - 1]; if (what === 'line' && R && R.on && m && R.cut(m.q)) { butt(); if (S.calling && quip('u147')) return; }
    // that's a hill, and he's got a motorcycle
    else if (what === 'line' && m && T.mode === 'stand' && T.wears('bike') && !T_busy() && m.b[3] > T.y - 15 && m.b[1] < T.y + 1 && m.b[2] - m.b[0] < 46) T.do(ride(T, T.x)); if (what === 'on' && p === T) speak(T, 'thank you'); if (quip('u91', 'u92') || what !== 'on') return; if (p instanceof Court) quip('u93'); else if (p === S.me) quip('u94'); };
  S.rained = (p, c) => { if (c.hers) return; if (p === T) speak(T, T.fame > 2 ? 'my HAIR' : 'refreshing'); else if (p instanceof Court) quip('u95'); else if (p === S.me) quip(S.truth ? 'u97' : 'u96'); else if (p === S.lou) quip('u98'); };
  S.each = dt => { Yours.tick(dt); S.tops = S.desks; if (S.next && !Voice.now && !S.hold) { const [id, t] = S.next; S.next = null; if (Loop.t - t < 3.4) Voice.start(id); else S.said[id] = false; } if (Voice.now) S.last = Voice.now.id; else if (S.last) { const id = S.then[S.last]; S.last = null; if (id && !S.hush) S.next = [id, Loop.t]; }
    { const q = T.say_; if (q && q.on && !q.kind && dist(...T.head, ...q.from) > 9 * T.s) q.end(); }
    // what they said goes when the word does
    for (const o of S.open.slice()) if (o.w.mode !== 'lie') { if (!o.t) { o.t = Loop.t; o.f.hop = 1; } else if (Loop.t - o.t > .3) { o.q.end(); S.open.splice(S.open.indexOf(o), 1); } }
    if (S.carry && S.carry.hand) { const h = S.carry.hand; S.half.k = 26; S.half.to = [h[0] + .6, h[1] + 1.2]; } }; }

// ---------- what happens ----------
function* tuesday() { const S = Story, F = 167.8, T = new Star(30, 82.6), up = () => T.on && T.mode === 'stand'; Object.assign(S, { T, told: true, free: true, draws: true, floor: F, desks: [], tops: [], then: {}, last: null, N: null, me: null, mom: null, lou: null, half: null, carry: null, bear: null, wire: null, cord: null, cell: null, booth: null, bell: null, plan: null, calling: false, crawling: false, again: false, yours: false, answered: false, hold: false, girls: [], ramps: [], open: [], mute: false, heard: new Set() }); S.cast = [T]; Yours.begin(); T.scar = Keep.scar; T.idle = [0, .1]; hands(T);
  Snd.set('house', .5, { r: .8 }); Snd.set('tv', .22, { lp: 700, pan: .35, r: .5 }); yield .5; const N = yield* hello();
  for (const f of [him, table, number, please, questions, nope, over, who, bedtime]) yield* f(T, F, N, up); }

// she starts it the way she always does. this time she says who she's talking to
function* hello() { const S = Story; yield* put('tuesday.', 7, 15.4, { size: 4.6, r: .24, seed: 45, rate: 2.4 }); yield .1; yield* tell('u05', { wrote: 1 }); const d = yield* put('dear', 7, 31.2, { size: 5.4, r: .25, seed: 12, rate: 2.4 }), N = S.N = new Nobody(0, 0); N.x = d.x + d.w + 2.6 + N.w / 2; N.y = 31.2 - N.mid; N.eyes = [50, 95]; yield* jot(N, { rate: 2.4 }); yield* put(',', N.x + N.w / 2 + .8, 31.2, { size: 5.4, r: .25, seed: 3 }); yield quiet; yield .15;
  yield* telling('u06', (function* () { yield upto('u06', .3); for (const i of [1, 2]) { N.awake = i; N.quick = true; Snd.fx('tap', { v: .4, rate: 1.5 }); yield .16; } yield* label('you', 76.4, 30.8, [75, 29.8, 71, 28.6, 65.4, 29.4], { size: 4 }); })()); N.wink = 0; N.lid = 1; yield .25; N.hop = 1.4; yield* aloud('u07'); yield quiet; yield .2; return N; }

// who he is, and what's wrong with him. if you weren't here on sunday this is all of it
const RUMORS = { canada: 'hes FRENCH??', quiet: 'hes a SPY??', reads: 'HARVARD??', tall: '7 FEET!!', hair: 'hes a MODEL', dance: 'BOY BAND!!', falls: 'STUNTMAN!!', name: 'TATTOOS!!', nice: 'hes in JAIL', bin: 'in a TREE??', girl: 'ENGAGED??', shy: 'hes FAMOUS' };
function* him(T, F, N, up) { const S = Story, still = () => T.mode !== 'held'; Object.assign(T.P, POSES.wave); N.eyes = [T.x, T.y - 26]; T.stick = false;
  yield* telling('u150', (function* () { yield upto('u150', .25); front(T); yield* T.sketch(null, 4.8); })()); N.eyes = null; if (up()) { speak(T, 'hi', null, -1); T.do(T.wave(2)); } yield* label('trevor', 47, 69.4, [46, 68.2, 42, 69.4, 37.4, 68.4], { size: 4.4, r: .235, seed: 17 }); yield .1;
  // it's not a very good drawing of one
  yield* telling('u187', (function* () { yield* put('canadian', 47.4, 76, { size: 2.9, r: .19, seed: 18, rate: 3.6 }); yield upto('u187', .42); if (up() && !T.stick) { T.gaze = [22, 70]; T.stick = true; const k = T.strokes(0).find(s => s.g === 'stick' && s.kind !== HIDE); T.stick = false; yield* brief([k], 1.6, 0); } T.stick = true; })()); T.gaze = null; yield .15;
  // nobody told him
  yield* telling('u151', (function* () { yield upto('u151', .3); const h = T.head, q = []; for (let i = 0; i <= 11; i++) q.push(h[0] - 9.4 + i * 1.7, h[1] - .8 + (i % 2 ? -3.6 : 3.4)); if (up()) { T.pose = POSES.duckup; T.face = 'dread'; } yield* brief([draw(q, { r: .25, w: .7, flick: 1.5 })], 1.5, .7); })()); if (up()) T.pose = POSES.stand; T.face = 'shock'; yield .3;
  yield* telling('u152', (function* () { yield upto('u152', .1); yield* put('(not real)', 47, 82.4, { size: 3.5, r: .19, seed: 19, rate: 3.6 }); })()); if (still()) { T.gaze = [58, 82]; yield .35; T.gaze = null; T.face = 'flat'; speak(T, 'hey'); } yield .45;
  // she's the reason
  const M = S.mom = new Mom(85.4, 82.6, { s: .8, seed: 3, book: true, arms: { lhx: -6.6, lhy: 3.6, rhx: -6.4, rhy: 5.4, le: 1, re: 1 } }); front(T); S.folk.push(M); S.cast.push(M); S.ramps.push({ who: M, b: [43, 55.6, 94.4, 82.6] }); yield* telling('t13', (function* () { yield upto('t13', .16); yield* M.sketch(null, 3); yield* label('my mom', 77, 89, null, { size: 3 }); })()); M.leaf = 0; Snd.fx('flip', { v: .12, rate: 1.8, cut: .3 }); T.face = 'happy';
  yield* telling('t15', (function* () { M.giggle = 1.5; T.gaze = M.head; for (const [x, y, k] of [[74.6, 65, 1.7], [71, 59.4, 1.3], [75.6, 55.4, 1.05]]) yield* scrawl([heart(x, y, k, { r: .22 })], 2.2); T.gaze = null; if (up()) T.do((function* () { T.pose = POSES.bow; yield .7; T.pose = POSES.stand; })()); })()); yield .15;
  // and that's how it got out
  yield* telling('u153', (function* () { yield upto('u153', .4); const r = RUMORS[Keep.said[Keep.said.length - 1]] || 'hes a SPY??'; for (const [i, [s, x, y, d, z]] of [['TREVOR!!', 97.6, 50.4, -1, 3.4], [r, -.6, 50.4, 1, 3], ['a BEAR??', -.6, 71, 1, 3], ['a MOTORCYCLE??', 100, 108, -1, 3.2]].entries()) { new Say(s, x + d * -Ink.X * .5, y, { d, size: z, seed: 40 + i, life: 4.4 - i * .3 }); Snd.fx('psst', { v: .3, rate: 1 + i * .12, pan: d * -.6 }); if (still()) T.gaze = [x, y - 6]; yield .24; } })()); T.gaze = null; yield .1;
  yield* telling('u154', (function* () { yield upto('u154', .5); if (still()) T.face = 'smug'; if (up()) T.do((function* () { T.pose = POSES.comb; yield .5; T.pose = POSES.cool; T.face = 'beam'; yield 1.4; T.pose = POSES.stand; })()); })()); yield .25; T.face = 'happy'; }

// who everybody else is
function* table(T, F, N, up) { const S = Story, W = { w: .22, flick: 1.2 }, y = F - 10.6, G = S.girls, still = () => T.mode !== 'held'; yield* telling('u155', scrawl([draw([55, y + .1, 77, y - .3, 100.4, y + .2], W), draw([55.4, y + .8, 78, y + .5, 100, y + .9], W), draw([57.6, y + 1, 57.2, F], W), draw([97.8, y + 1.2, 98.2, F], W), draw([42.8, F - 7.4, 53.4, F - 7.6], W), draw([44.2, F - 7.4, 43.8, F], W), draw([52, F - 7.4, 52.4, F], W)], 4.4)); S.desks = [[55, 100, y]];
  const D = S.me = new Her(48, F, { s: .95, face: 'ok' }); front(T); yield* telling('u156', (function* () { yield* D.sketch(null, 4); yield* label('me', 42.4, 174.8, null, { size: 3.6 }); })()); S.folk.push(D); S.cast.push(D);
  yield* telling('m19', (function* () { for (const [i, [s, x, b, z]] of [['courtney', 58.8, 163.6, 2.8], ['courtney b.', 66.6, 170, 2.7], ['jen', 88, 163.8, 2.8]].entries()) { const g = new Girl(68 + i * 12.4, F - 11, { seed: 34 + i, s: .8, odd: i === 2, face: i === 2 ? 'ok' : 'beam', talks: [['m29', 'u122', 'u168', 'u127', 'u171', 'u135', 'u52'], ['u129'], ['u131']][i] }); front(T); yield* g.sketch(null, 4.2); G.push(g); S.folk.push(g); S.cast.push(g); yield* label(s, x, b, null, { size: z, rate: 5.4 }); } })());
  D.eyes = [72, F - 24]; D.face = 'flat'; yield* aloud('u157'); yield () => upto('u157', .5)(); G[0].toss(); yield quiet; yield .1;
  // she's allowed to draw what she wants
  D.eyes = [79, 124]; const rain = yield* overhead(puffy(79.4, 123.4, 36, 13), { life: 9, rate: 4.4 }); yield .7; for (const g of G) g.squeal = 1; new Say('my HAIR', G[2].head[0] + 3, G[2].head[1] - 3, { d: -1, size: 3.6, seed: 27, life: 1.7 }); D.face = 'smug'; yield .5; yield* telling('u158', (function* () { yield upto('u158', .9); Live.all.splice(Live.all.indexOf(rain), 1); Yours.clouds.splice(Yours.clouds.indexOf(rain), 1); rain.on = false; Snd.fx('pop', { v: .4 }); for (const g of G) { g.wet = g.rain = 0; g.hop = 1; } })()); yield .15;
  // here's the trouble
  D.eyes = G[0].head; D.face = 'ok'; { const q = new Asks(G[0], 'bring TREVOR to', 'my PARTY', { mark: '!!', seed: 21, Z: 4.6 }); yield* telling('m29', (function* () { yield upto('m29', .25); T.gaze = [80, 128]; T.face = 'shock'; yield upto('m29', .62); G[1].hop = 1; new Loud('THURSDAY!!', 78, F - 55, 4.4, 1.6); })()); yield .15; q.end(); }
  T.gaze = D.head; D.eyes = T.head; D.face = 'dread'; yield* telling('u159', (function* () { yield upto('u159', .55); if (up()) T.do(T.wave(2)); T.face = 'happy'; })()); yield .2; T.gaze = null;
  // so she gets out of it
  yield* telling('u160', (function* () { yield upto('u160', .1); S.plan = yield* put('thursday: trevor is busy.', 7, 102.4, { size: 3.5, r: .22, seed: 41, rate: 3 }); })()); if (still()) { T.gaze = [60, 101]; T.face = 'shock'; speak(T, 'i am?'); } D.face = 'smug'; D.eyes = G[0].head; for (const g of G) { g.face = 'sad'; g.eyes = D.head; } new Say('awww', G[1].head[0] - 1, G[1].head[1] - 4, { size: 3.4, seed: 24, life: 1.3 }); yield .95; T.gaze = null;
  // and that makes it worse
  { const C = S.cell = new Cell(59.2, F - 10.8); front(T); const q = {}; yield* telling('u122', (function* () { yield upto('u122', .3); G[0].face = 'beam'; G[0].toss(); yield* C.sketch(null, 4); C.hop = 1; Snd.fx('put', { v: .16, rate: 1.9, cut: .2, pan: .2 }); q.q = new Asks(G[0], 'so', 'CALL HIM', { mark: '.', seed: 23 }); D.face = 'dread'; })()); for (const g of G) g.eyes = C.head; G[1].face = 'beam'; G[2].face = 'ok'; yield .6; q.q.end(); } }

// he hasn't got a phone. he hasn't got anything
const bell = () => { const S = Story, K = S.booth; K.hop = 1.6; S.bell = Snd.fx('ring', { v: .34, rate: 1.1, pan: -.35 }); new Loud('RING', K.x + 2.6, K.y - 14.6, 4, 1); };
function* rings() { for (;;) { bell(); yield 1.75; } }
const hush = () => { const S = Story; S.later.start(null); if (S.bell) try { S.bell.stop(); } catch (_) {} S.bell = null; };
function* number(T, F, N, up) { const S = Story, W = { w: .22, flick: 1.2 }, thin = { r: .18 }, D = S.me, C = S.cell, G = S.girls; D.eyes = T.head; yield* telling('u161', (function* () { yield upto('u161', .1); T.face = 'shock'; if (up()) T.do((function* () { for (let i = 0; i < 7; i++) { T.pose = i % 2 ? POSES.pat2 : POSES.pat; Snd.fx('tap', { v: .18, rate: .9 + (i % 2) * .2 }); yield .26; } T.pose = POSES.shrug; T.face = 'flat'; yield 1.2; T.pose = POSES.stand; })()); })()); yield .1;
  yield* telling('u162', (function* () { yield upto('u162', .22); D.eyes = C.head; yield* dials(D, C, '5550142'); })()); T.face = 'happy';
  // it goes all the way over there
  const K = S.booth = new Booth(20.4, F - 16.6); K.hung = true; yield* telling('u163', (function* () { yield* scrawl([[20.4, 0], [27.8, .4]].flatMap(([x, d]) => [draw([x - 2.9, F - 10.4 + d, x - 2.3, F, x + 2.2, F + .1, x + 2.8, F - 10.5 + d], W), draw([x - .9, F - 8.6, x - .8, F - 1.8], thin), draw([x + 1, F - 8.6, x + .8, F - 1.8], thin), loop(x, F - 11.1 + d, 3.3, 1.1, { r: .2 }), draw([x - .9, F - 12.2 + d, x + .1, F - 13.2 + d, x + 1, F - 12.2 + d], thin)]), 5); front(T); yield* K.sketch(null, 2.6); })()); S.desks = [...S.desks, [17, 31.2, F - 11.6]];
  const R = S.wire = new Wire(() => C.tip, () => K.at(3.2, -5), [[59.6, 139], [57.2, 131.6], [51, 127.4], [43.6, 126.8], [37, 129], [32.2, 134], [28.8, 140.4]]); D.dir = -1; D.eyes = K.head; D.face = 'shy'; N.eyes = K.head; yield* R.sketch(.8); S.later.start(rings()); yield .5; D.face = 'flat'; yield* aloud('u188'); yield upto('u188', .55); D.dir = 1; D.eyes = G[0].head; yield quiet; yield .15; D.dir = -1; D.eyes = K.head; }
// she dials it, and you can read it
function* dials(D, C, n) { const q = new Over(D, '', { size: 4.4, life: 1e9, w: words(n, 0, 0, { size: 4.4, seed: 31 }).w }); for (let i = 0; i < n.length; i++) { q.says(n.slice(0, i + 1)); Snd.fx('dial' + n[i], { v: .19, vary: 0, pan: .2 }); C.hop = .5; yield .19; } yield .7; q.end(); }

// the only person who could be on the other end of it
function* please(T, F, N, up) { const S = Story, W = { w: .22, flick: 1.2 }, D = S.me, G = S.girls, C = S.cell, K = S.booth, R = S.wire, still = () => T.mode !== 'held', L = S.lou = new Low(8.6, F, { s: .95, eyes: [20, F - 24] }), H = S.half = new Half(24.8, F - 13.2, 1, { s: 1 }); L.still = true; front(T);
  yield* telling('u164', (function* () { yield* scrawl([draw([3.4, F - 7.4, 14, F - 7.6], W), draw([4.8, F - 7.4, 4.4, F], W), draw([12.6, F - 7.4, 13, F], W)], 5); yield* L.sketch(null, 3.6); yield* label('lou', 4.4, 174.8, null, { size: 3.6 }); yield* H.sketch(null, 5); })()); S.folk.push(L); S.cast.push(L); front(T); Snd.set('tinny', .1, { r: 2, pan: -.4 }); D.eyes = L.head;
  yield* telling('u165', (function* () { yield upto('u165', .3); L.cup = 1; L.arms = EARS; L.eyes = [-20, F - 14]; L.face = 'huff'; L.hop = .5; Snd.set('tinny', .2, { r: 3 }); })()); yield .1;
  D.beg = true; D.face = 'dread'; D.hop = .8; yield* telling('u166', (function* () { yield upto('u166', .45); L.eyes = D.head; L.face = 'flat'; L.arms = SIT; L.cup = 0; Snd.set('tinny', .08, { r: 3 }); yield upto('u166', .85); L.eyes = K.head; })()); yield .25;
  yield* telling('u167', (function* () { yield upto('u167', .3); L.arms = REACH; yield .28; hush(); Snd.fx('hook', { v: .42, pan: -.35 }); K.hung = false; K.hop = 1; L.phone = true; L.arms = HOLD; S.cord = new Wire(() => K.at(-2.2, -3.6), () => L.mouth, () => { const a = K.at(-2.2, -3.6), m = L.mouth; return [[(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + 4.6]]; }); S.cord.far = 1; D.beg = false; D.face = 'shock'; C.hop = 1.2; })()); L.face = 'ok'; yield .15;
  // it's only a question
  for (const g of G) { g.eyes = C.head; g.into = -1.4; } D.dir = 1; D.eyes = C.head; S.hold = true; const q = { q: null }; yield* telling('u168', (function* () { yield upto('u168', .5); q.q = new Asks(G[0], 'is this', 'TREVOR', { seed: 22 }); if (still()) { T.gaze = [78, 128]; T.face = 'shock'; } })()); L.eyes = D.head; L.face = 'shock'; new Say('?', ...L.at(-1, -31), { size: 4.4, seed: 37, life: .8 }); yield .5; D.dir = -1; D.eyes = L.head; D.face = 'dread'; D.nod = true;
  yield* telling('u136', (function* () { new Over(D, 'say YEAH', { dx: -10, seed: 38, life: 1.3 }); })()); yield .35; D.nod = false; yield* answers('u128'); q.q.end(); for (const g of G) { g.squeal = .9; g.into = 0; } yield .5; if (still()) { T.gaze = null; speak(T, 'i have a phone?'); } yield .55;
  L.eyes = D.head; L.face = 'happy'; D.face = 'shy'; D.hop = .5; yield* telling('u169', (function* () { yield .2; L.hop = .7; })()); yield .3; T.gaze = null; T.face = 'happy'; }
const SIT = { lhx: 2.8, lhy: 5.8, rhx: 7.2, rhy: 3.4, le: -1, re: -1 };
// lou says it, and then it has to go all the way along to her
function* answers(id, s = 'yeah', secs = .5, z = 4) { const S = Story, L = S.lou, C = S.cell; S.hold = true; L.hop = .7; const b = new Say(s, ...L.at(-1, -31), { size: 3.4, seed: 33, life: 1 }); yield* aloud(id); yield upto(id, .45); if (secs > 1) b.end(); yield* S.wire.send(secs, s, z); C.hop = 1.2; new Buzz(s, C, { size: z, life: secs > 1 ? .9 : 1.15 }); echo(id); S.hold = false; }
// and that's what it sounds like by the time it gets there
function echo(id) { const a = Snd.a, b = Voice.buf[id]; if (!a || !b) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.3; g.gain.value = 1.2; s.connect(f); f.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = .25; g.connect(p); p.connect(Snd.vo); } else g.connect(Snd.vo); s.start(); }
// somebody wants to know something. w: a word that might turn out to be true
function* asks(g, id, s, w, o) { const S = Story; yield calm; S.hold = true; g.hop = .8; const q = new Asks(g, s, w, Object.assign({ seed: 20 + s.length }, o)); if (w.what) { w.x = q.gap[0]; w.y = q.gap[1] - w.mid; front(w); w.on = true; S.open.push({ q, w, f: g }); } yield* aloud(id); yield quiet; yield .1; return q; }

// and it keeps saying yes
function* questions(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, L = S.lou, R = S.wire, still = () => T.mode !== 'held'; let t = 0; S.calling = true; G.forEach((g, i) => { g.into = [-1, -3, -4.4][i]; g.eyes = C.head; }); D.dir = 1; D.eyes = C.head; D.face = 'ok'; L.eyes = [22, F - 26]; L.face = 'ok'; yield* aloud('u170'); yield quiet; yield .1;
  // what they said, and now he's got it
  const has = function* (w, k) { t = 0; if (up() && !T_busy()) { T.gaze = w.head; T.pose = POSES.reach; } yield .1; give(w); yield () => T.wears(k) || (t += Loop.dt) > 1.4; if (!T_busy()) { T.gaze = null; T.pose = POSES.stand; } };
  { const w = word('bike', 50, 0, { z: 3.8 }); yield* asks(G[0], 'u127', 'you have a', w); D.face = 'dread'; yield* answers('u130'); yield .15; yield* has(w, 'bike'); T.face = 'beam'; yield .35; if (up()) T.do(ride(T, 30)); yield .3; yield* aloud('u31'); yield quiet; yield .2; }
  { const w = word('bear', 50, 0, { z: 5.4 }); yield* asks(G[1], 'u129', 'you fought a', w); yield* answers('u134'); yield .15; w.mode = 'fly'; w.loose = true; w.to = [12, 66]; Snd.fx('slip', { v: .16, rate: 1.7 }); yield .4; const B = S.bear = new Bear(10.4, 82.6, { k: 0, from: spool(w.strokes(0)), on: true }); w.on = false; Snd.fx('knit', { v: .22 }); S.folk.push(B); S.cast.push(B); S.ramps.push({ who: B, b: [1, 54, 19, 82.6] }); front(T); T.fame++; yield .3; Snd.fx('growl', { v: .34, pan: -.35 }); B.arms = 'wave'; if (still()) { T.gaze = B.head; speak(T, 'he won'); } yield .6; yield* aloud('u32'); yield quiet; B.arms = 'hang'; T.gaze = null; yield .2; }
  // jen listens
  { const q = yield* asks(G[2], 'u131', 'why can i hear', 'him TWICE', { Z: 4.4 }); G[2].into = 0; D.face = 'shock'; L.eyes = D.head; L.face = 'shock'; for (const g of G) g.eyes = D.head; yield .55; S.hold = false; D.face = 'dread'; yield* aloud('u132'); D.face = 'smug'; yield quiet; q.end(); for (const g of G) { g.eyes = C.head; g.hop = .6; } G[2].into = -4.4; new Say('ohhh', G[2].head[0] - 2, G[2].head[1] - 3, { d: -1, size: 3.6, seed: 26, life: 1.1 }); L.face = 'ok'; L.eyes = [22, F - 26]; yield .7; }
  { const w = word('crown', 50, 0, { z: 5 }), B = S.bear; yield* asks(G[0], 'u171', 'your dad OWNS', w); D.face = 'flat'; yield* answers('u128'); yield .15; yield* has(w, 'crown'); T.face = 'smug'; yield .25; B.sit = 1; B.hop = .8; yield* aloud('u35'); yield quiet; yield .25; }
  // it isn't even listening any more
  yield* telling('u172', (function* () { for (const [i, k] of [2, 0, 1].entries()) { const q = new Say('?', G[k].head[0], G[k].head[1] - 2, { size: 5.4, seed: 60 + i, life: 1.2 }); G[k].hop = .8; yield .22; L.hop = .6; new Say('yeah', ...L.at(-1, -31), { size: 3.2, seed: 33, life: .42 }); yield* R.send(.32, 'yeah', 3.4); C.hop = 1; q.end(); G[k].squeal = .5; } })()); L.face = 'bliss'; yield .1;
  // so there's a plan
  S.hold = true; D.dir = -1; D.eyes = L.head; D.face = 'huff'; D.no = true; yield* telling('u173', (function* () { yield upto('u173', .3); new Over(D, 'say NO', { dx: -5, size: 4, seed: 39, life: 2 }); yield upto('u173', .5); L.face = 'flat'; L.eyes = D.head; new Say('?', ...L.at(-1, -31), { size: 4.4, seed: 37, life: .9 }); })()); yield .1; D.no = false; D.face = 'dread';
  yield* telling('u174', (function* () { yield upto('u174', .35); L.nod = true; L.face = 'happy'; new Say('ok', ...L.at(-1, -31), { size: 3.8, seed: 34, life: 1.2 }); yield .5; L.nod = false; L.arms = THUMB; L.thumb = true; Snd.fx('tap', { v: .2, rate: 1.8 }); D.face = 'smug'; })()); yield .45; }

// and it works
function* nope(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, L = S.lou, R = S.wire, B = S.bear, P = S.plan, busy = [(P.at[20] + P.x + P.w) / 2, 101.2], still = () => T.mode !== 'held'; Snd.set('tv', .04, { r: 1.6 }); Snd.set('house', .16, { r: 1.6 }); D.dir = 1; D.eyes = C.head; for (const g of G) g.face = 'sad';
  const q = yield* asks(G[0], 'u135', "so you're BUSY", 'THURSDAY', { Z: 4.6 }); if (still()) T.gaze = busy; N.eyes = B.gaze = busy; D.dir = -1; D.eyes = L.head; D.face = 'shock'; D.hop = 1; L.face = 'bliss'; L.eyes = [22, F - 26]; yield .2; yield* telling('u175', (function* () { yield .1; D.nod = true; new Over(D, 'say YEAH', { dx: -10, seed: 38, life: 1.4 }); })()); yield .35;
  // you can hear it before they can
  const all = p => { N.eyes = D.eyes = B.gaze = p; if (still()) T.gaze = p; }; S.crawling = true; S.side.start((function* () { yield () => R.say != null; D.nod = false; D.face = 'dread'; while (R.say != null) { const p = R.at(R.say); all(p); D.dir = p[0] < D.x ? -1 : 1; yield 0; } })()); yield* answers('u137', 'NOPE', 2.3, 5.4); S.crawling = false; S.hold = true;
  // you tried
  if (!S.again) q.end(); else { R.fuzz = .5; Snd.fx('crackle', { v: .35 }); for (const g of G) g.face = 'flat'; new Say('what??', G[0].head[0], G[0].head[1] - 3, { size: 3.8, seed: 25, life: 1.2 }); yield .8; L.face = 'happy'; yield* answers('u186', 'NOPE!!', .5, 6); q.end(); S.hold = true; }
  D.dir = 1; all(C.head); L.eyes = D.head; for (const g of G) { g.face = 'shock'; g.hop = .8; } yield .95; S.hold = false;
  for (const [i, g] of G.entries()) { g.into = 0; g.face = i === 2 ? 'ok' : 'beam'; g.squeal = 1.8; g.eyes = null; } new Loud('AAAAAA', 81, G[1].head[1] - 11, 5, 1.7); Snd.set('tv', .22, { r: 1 }); Snd.set('house', .5, { r: 1 }); D.face = 'flat'; yield .5; T.gaze = N.eyes = D.eyes = B.gaze = busy;
  // she wrote it down, so she has to write that down as well
  const a = P.at[20], b = P.x + P.w; yield* telling('u176', (function* () { yield* scrawl(scratch(a - .2, 102, b - a - .8, 3), 2.8); yield* put('COMING', b + 2.2, 102.4, { size: 3.8, r: .25, seed: 44, rate: 3.2, n: 2 }); })()); T.fame = 3; N.eyes = B.gaze = null; if (still()) { T.gaze = null; T.face = 'beam'; speak(T, 'im coming'); for (let i = 0; i < 2; i++) { T.hop = 1.6; yield .1; T.hop = 0; yield .1; } } B.arms = 'clap'; yield .75; B.arms = 'hang'; S.calling = false; }

// nobody told lou it had gone wrong
function* over(T, F, N, up) { const S = Story, D = S.me, G = S.girls, L = S.lou, K = S.booth, H = S.half, still = () => T.mode !== 'held', CARRY = { rhx: 8.6, rhy: 2.4, re: -1 }; for (const g of G) g.eyes = S.cell.head; L.thumb = L.phone = false; L.arms = REACH; L.eyes = K.head; S.cord.reel(1, 0).next(); K.hung = true; K.hop = 1; Snd.fx('hook', { v: .42, pan: -.35 }); S.side.start(S.wire.reel(1, .7)); yield .25;
  const U = S.lou = new LouUp(L.x, F, { s: .95, face: 'happy', seed: 8, on: true, mine: L.mine, wet: L.wet, eyes: [30, F - 13] }); S.cast[S.cast.indexOf(L)] = U; S.folk[S.folk.indexOf(L)] = U; L.on = false; Live.all.splice(Live.all.indexOf(L), 1); front(H); front(T); U.hop = 1; Snd.fx('tap', { v: .2 }); Snd.set('tinny', .12, { r: 2 });
  yield* telling('u50', (function* () { yield .2; yield* U.walk(19.6, 22); U.arms = Object.assign({ lhx: -2.6, lhy: 9, le: 1 }, { rhx: 6.4, rhy: 5.4, re: -1 }); yield .12; S.carry = U; Snd.fx('tap', { v: .2, rate: 1.4 }); U.arms = Object.assign({ lhx: -2.6, lhy: 9, le: 1 }, CARRY); U.eyes = D.head; D.dir = -1; D.eyes = U.head; D.face = 'shy'; yield* U.walk(D.x - 17.2, 20); })()); U.eyes = D.head; yield .05;
  D.eyes = H.at(3, -2); yield* telling('u177', (function* () { yield .2; U.arms = { lhx: -2.6, lhy: 9, rhx: 9.4, rhy: .6, le: 1, re: -1 }; U.hop = .7; })()); yield .2;
  // it's the same voice
  D.shh = true; D.face = 'dread'; D.eyes = U.head; D.hop = .8; yield* telling('u178', (function* () { yield upto('u178', .45); new Over(D, 'shhh', { dx: -4, seed: 45, life: 1.3 }); U.face = 'flat'; })()); yield* telling('u179', (function* () { yield upto('u179', .15); if (still()) T.gaze = U.head; if (up()) { T.pose = POSES.gasp; T.face = 'shock'; T.hop = 1; yield .08; T.hop = 0; } })()); yield .5; }

// what she said
function* who(T, F, N, up) { const S = Story, D = S.me, G = S.girls, U = S.lou, H = S.half, B = S.bear, still = () => T.mode !== 'held', eyes = (x, y) => { if (still()) T.gaze = [x, y]; B.gaze = N.eyes = D.eyes = [x, y]; };
  S.hush = true; S.free = false; S.next = null; S.truth = true; const q = {}; yield* telling('u52', (function* () { yield upto('u52', .3); for (const g of G) { g.eyes = U.head; g.face = 'flat'; } G[0].toss(); yield upto('u52', .55); q.q = new Asks(G[0], "who's", 'THAT', { seed: 25, Z: 5.4 }); D.shh = false; D.dir = 1; D.eyes = N.eyes = G[0].head; })()); Snd.set('tv', 0, { r: 1.4 }); Snd.set('house', .1, { r: 1.2 }); Snd.set('tinny', .06, { r: 1 }); yield .35; D.dir = -1; D.eyes = U.head; U.face = 'happy'; yield .55; D.dir = 1; D.eyes = G[0].head; D.face = 'dread';
  yield* aloud(spoken('u53', 'm22')); q.q.end(); const n = new Blank(D); yield quiet; yield .7;
  D.face = 'flat'; yield* telling('u54', n.fill('nobody')); U.face = 'flat'; for (const g of G) { g.eyes = S.cell.head; g.down = 1.9; } yield .15; if (still()) T.gaze = N.head; B.gaze = N.head; yield* N.perk(); const me = new Say('me?', N.x + N.w / 2 - 6, 22.6, { size: 4.2, seed: 48, life: 9 }); yield .75; D.eyes = N.head; yield* aloud('u115'); yield upto('u115', .5); me.end(); N.wide = false; N.eyes = U.head; yield quiet; yield .4; D.dir = -1; D.eyes = U.head; D.face = 'dread'; if (up()) { T.pose = POSES.stand; T.face = 'sad'; } if (still()) T.gaze = U.head; B.gaze = null; yield .3; n.end();
  // one more
  yield* telling('u180', (function* () { yield upto('u180', .5); new Say('yeah', ...U.at(-3, -33.6), { d: -1, size: 2.6, seed: 33, life: 2.4 }); U.down = .8; })()); D.face = 'sad'; yield .25; N.eyes = G[0].head; yield* telling('u181', (function* () { yield .2; D.eyes = [70, F - 24]; D.dir = 1; yield 1; D.dir = -1; D.eyes = U.head; })()); yield .4;
  // so lou put it back, and went
  U.eyes = null; U.down = 1.2; U.dir = -1; yield .3; yield* U.walk(30, 13); U.arms = { lhx: -2.6, lhy: 9, rhx: 5, rhy: 6.6, le: 1, re: -1 }; yield .25; S.carry = null; H.k = 9; H.to = [24.8, F - 13.2]; Snd.fx('put', { v: .16, rate: 1.7, cut: .3 }); yield .2; U.arms = { lhx: -2.6, lhy: 9, rhx: 3.4, rhy: 9, le: 1, re: -1 }; yield .3; Snd.set('tinny', 0, { r: .5 }); const w = U.walk(-12 - Ink.X, 15); while (U.x > -11) { yield w.next().value; eyes(...U.head); } S.side.start((function* () { yield* w; U.on = false; S.cast.splice(S.cast.indexOf(U), 1); S.folk.splice(S.folk.indexOf(U), 1); })()); yield .4; eyes(30, F - 13); yield .5; yield* aloud('u116'); D.face = 'sad'; yield quiet; yield .6; }

// and after that
function* bedtime(T, F, N, up) { const S = Story, D = S.me, B = S.bear, K = S.booth, still = () => T.mode !== 'held'; Snd.set('house', .34, { r: .5 }); N.wide = false; N.eyes = B.gaze = T.gaze = null; D.dir = 1; D.eyes = [60, 200]; D.face = 'sad';
  yield* telling('u65', put('i called tonight. lou was out.', 7, 182.4, { size: 2.8, seed: 87, lo: 1.4, rate: 2.8 })); yield .15; yield* telling('u66', put('(lou hates out.)', 68.5, 182.2, { size: 2.4, r: .18, seed: 88, lo: 1.4, rate: 2.6 })); yield .3; S.hush = false; S.free = true;
  // it's for you
  S.yours = true; yield* aloud('u182'); yield upto('u182', .55); const eyes = p => { N.eyes = B.gaze = p; if (still()) T.gaze = p; }; eyes(K.head); let t = 0; S.later.start(rings()); yield quiet; yield () => S.answered || (t += Loop.dt) > 1.5; if (!S.answered) { eyes([50, 120]); if (still()) speak(T, 'its for you'); N.wink = 0; } t = 0; yield () => S.answered || (t += Loop.dt) > 2.4; hush(); S.yours = false;
  if (S.answered) { K.hop = 1; K.up = true; K.hung = false; Snd.fx('hook', { v: .42, pan: -.3 }); eyes(K.head); yield .5; yield* aloud('u184', { lp: 2400, pan: -.2 }); yield quiet; yield .8; yield* aloud('u185', { lp: 2400, pan: -.2 }); yield upto('u185', .3); N.wide = false; eyes([50, 120]); yield* N.perk(); if (still()) T.face = 'beam'; yield quiet; yield .4; yield* aloud('u117', { lp: 2400, pan: -.2 }); yield quiet; yield .4; K.up = false; K.hung = true; K.hop = .8; Snd.fx('hook', { v: .3, pan: -.3 }); D.face = 'shy'; } else { yield .3; yield* aloud('u183'); N.eyes = [0, 60]; yield quiet; } yield .5; N.wide = false; eyes(null);
  yield* aloud('u103'); yield quiet; yield .1; yield* put('new kid tomorrow.', 7, 188.8, { size: 3, seed: 91, id: 'u67' }); yield quiet; yield .15; yield* put("he's from CANADA.", 54, 188.6, { size: 3, seed: 92, r: .21, id: 'u68' }); yield quiet; yield .15;
  // she knows what they're going to say
  const G = S.girls, q = new Asks(G[0], 'does he know', 'TREVOR', { mark: '??', seed: 28 }); for (const g of G) { g.down = 0; g.eyes = null; g.face = 'beam'; g.squeal = .9; } Snd.fx('psst', { v: .3, pan: .3 }); yield .8;
  // he's never met one either
  if (still()) { T.face = 'shock'; speak(T, 'eh?'); T.gaze = [66, 188]; } yield .5; D.face = 'dread'; yield* aloud('u69'); yield quiet; yield .4; q.end(); T.gaze = null; T.face = 'happy'; D.face = 'sad'; T.idle = [0, .2]; yield .3;
  S.bed = true; S.free = false; yield* aloud('m34'); yield quiet; yield .3; Snd.fx('lamp', { v: .8 }); Snd.set('house', .45, { r: 1 }); Ink.dark = 1; T.glow = N.glow = B.glow = true; T.wink = 1.4; N.wink = 2.1; B.wink = 1.8; N.eyes = B.gaze = [50, 120]; yield .9; speak(T, 'night dot', GLOW); yield 1.5; T.gaze = N.head; T.wink = 9; yield .2; yield* aloud('u71'); yield quiet; yield .3; N.lid = 1; N.wink = 0; yield .5; N.wink = 0; N.lid = 1; yield .9;
  // and one more
  B.shut = true; T.gaze = N.eyes = [0, 150]; yield* aloud('u118'); yield quiet; yield 1.2; T.shut = true; yield .6; N.shut = true; S.over = true; yield 4.5; yield () => T.mode !== 'held'; Cover.close(); }
