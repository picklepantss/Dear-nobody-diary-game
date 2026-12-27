// ---------- tuesday, in order ----------
// She draws somebody, scribbles them out and says it's nothing. Then she tells you about one phone call, and it keeps getting worse.
// Everything she does to fix it is the next thing that goes wrong. It never waits for you. You can draw on it the whole time.

const NOISES = { bike: ['rev', .26, 1], crown: ['tink', .25, .9] };
FACES.smug = { m: .4, brow: -.55 };

const calm = () => !Voice.now && (!Story.next || Story.hold);
function* aloud(id, o) { yield calm; Voice.start(id, o); }
// the first of these she's been recorded saying
const spoken = (...a) => a.find(id => VOX[id]) || a[0];
// something she says because of something you did. only if it's still about that by the time she gets to it. then: what comes after it. S.hold: not now
function quip(id, then) { const S = Story; if (!id || S.said[id] || S.hush || S.away || S.mute) return false; S.said[id] = true; if (then) S.then[id] = then; if (!Voice.now && !S.hold) Voice.start(id); else { if (S.next) S.said[S.next[0]] = false; S.next = [id, Loop.t]; } return true; }
// she writes a word that isn't going to stay put
function word(k, x, y, o) { const w = o && o.w || THINGS[k].w; return new Word(w, x, y, Object.assign({ what: k, seed: 61 + w.length * 7 }, o)); }
function* jot(w, o = {}) { const S = w.strokes(0), C = clock(S, o.v); w.on = true; w.f = 0; while (w.f < C.d) { yield 0; w.f = Math.min(C.d, w.f + Loop.dt * (o.rate || 1.8)); Pen.at(...nib(S, C, w.f)); } Pen.up(); w.f = 1e9; }

// you. she had to call you something
class Nobody extends Word {
  constructor(x, y) { super('nobody', x, y, { z: 5.4, seed: 9, what: 'nobody', mode: 'ink', pen: { r: .25 } }); this.awake = 0; this.wink = 1; this.eye = [1, 3].map(c => { const b = box(this.W.filter(s => s.c === c).flatMap(s => Array.from(s.p))); return [(b[0] + b[2]) / 2 - this.w / 2, (b[1] + b[3]) / 2 + this.mid, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2]; }); }
  make() { super.make(); if (this.glow) for (const st of this.out) if (st.c === 1 || st.c === 3) st.kind = GLOW; const k = this.ink_; if (this.glow) this.ink_ = GLOW; for (let i = 0; i < this.awake; i++) { const [x, y, a, b] = this.eye[i]; if (this.lid > .5) this.L([x - a * .7, y, x + a * .7, y + .1], { w: .05, flick: 0, r: .22 }); else this.D(x + this.lx * a * .42, y + this.ly * b * .42, (this.wide ? .36 : .52) * this.s); } this.ink_ = k; }
  live(dt) { if (!this.on || this.f < 1e8) return; this.t += dt; if (!this.awake) return; if (this.eyes) this.look(...this.eyes); else if (Finger.near()) this.look(Finger.x, Finger.y); else this.look(...Story.T.head); this.blink(dt); this.hop = approach(this.hop, 0, 9, dt); this.quick = this.hop > .1; }
  // somebody said your name
  *perk() { this.lid = 0; this.wink = 9; this.wide = true; this.eyes = [50, 200]; for (const h of [2.8, 1.8]) { this.hop = h; this.quick = true; Snd.fx('tap', { v: .45, rate: 1.7 }); yield .17; } }
}

// mom, through the floor
class Shout { constructor(s, x, y, life, seed) { Object.assign(this, { S: words(s, x, y, { size: 5.4, r: .27, n: 2, kind: PINK, seed, tilt: -.02 }), on: true, quick: true, f: 1e9, t: 0, life }); Live.all.push(this); } live(dt) { this.t += dt; if (this.t > this.life) { this.on = false; Live.all.splice(Live.all.indexOf(this), 1); } }
  ink(k) { const u = this.t, dy = 13 * Math.pow(1 - clamp(u / .16), 2) + 13 * clamp((u - this.life + .2) / .2); for (const st of this.S) { const w = u < .9 ? (hash(k * 7 + st.c * 3) - .5) * 1.1 : 0; Live.lay(Object.assign({}, st, { p: Array.from(st.p, (v, n) => n % 2 ? v + dy + w : v) })); } } }

// courtney, when there might be nobody looking. tired: how much. into: how far she's leaning over the table to hear
class Girl extends Court { act(dt, G) { super.act(dt, G); const d = this.tired || 0; this.in_ = approach(this.in_ || 0, this.into || 0, 9, dt); G.lean += this.in_; G.hdy += Math.abs(this.in_) * .3; this.sag = approach(this.sag || 0, d, d ? 5 : 26, dt); G.hdy += this.sag * 6; G.lean += this.sag * 1.4; if (d) { this.mask = d > .8 ? 'bliss' : 'flat'; if (d > .8) Object.assign(G, { lhx: -6.4, lhy: 4.6, rhx: 6.6, rhy: 4.4, le: 1, re: -1 }); } if (this.ow > 0) { this.ow -= dt; this.mask = 'shock'; } } }
// her, the way she draws herself. nod: yes. yes. say yes
class Her extends Me { act(dt, G) { super.act(dt, G); this.in_ = approach(this.in_ || 0, this.into || 0, 9, dt); G.hdx += this.in_; if (this.nod) { G.hdy += Math.sin(this.t * 21) > 0 ? 1.7 : -.3; this.quick = true; this.rate = 26; } this.hop = approach(this.hop, 0, 11, dt); this.quick = this.hop > .15 || !!this.nod; } }
// lou, sitting down, and not getting up for anybody. peep: trying to see round somebody. kick: one foot. phone: on it
const HOLD = { lhx: 2.8, lhy: 5.8, rhx: 6.8, rhy: -6.2, le: -1, re: 1 };
class Low extends Lou {
  make() { super.make(); if (!this.phone) return; const [x, y] = this.hd; this.g = 'phone'; this.hide(x + 6.2, y - 1.8, x + 6.2, y + 4.2, 1.6, 1.6); receiver((a, o) => this.L(a, o), x + 6.4, y + 1.2); }
  get mouth() { return this.at(this.hd[0] + 4.9, this.hd[1] + 5.4); }
  act(dt, G) { super.act(dt, G); const k = this.kick || 0, p = this.peep || 0; this.kick_ = approach(this.kick_ || 0, k, k ? 45 : 9, dt); this.peep_ = approach(this.peep_ || 0, p, 11, dt); const W = Story.wool, d = this.lean || 0; G.lean += d; if (!W || !W.on) G.hdx += d * 1.1; G.hdx += this.peep_; G.hdy -= this.peep_ * .5; if (this.kick_ > .03 || Math.abs(this.peep_ - p) > .1) this.quick = true; }
  strokes(j) { const S = super.strokes(j), k = this.kick_ || 0, s = this.s; if (k > .03) for (const st of S) if (st.g === 'legs') for (let i = 0; i < st.p.length; i += 2) { const v = clamp((st.p[i + 1] - this.y + 8.7 * s) / (8.7 * s)); st.p[i] += k * 5.4 * v * s; st.p[i + 1] -= k * 2.6 * v * v * s; } return S; } }
// lou, standing up. down: how far that head's gone down
class LouUp extends Lou {
  constructor(x, y, o) { super(x, y, o); this.arms = { lhx: -2.6, lhy: 9, rhx: 5.4, rhy: 5.4, le: 1, re: -1 }; this.P = Object.assign({}, REST, this.arms); this.way = this.far = 0; this.mouth = [x, y - 20]; }
  make() { const P = this.P, hip = [P.hx, -10.3 + P.hy], ch = [P.lean, -19.4 + P.hy]; this.skull(ch[0] * 1.2 + P.hdx, ch[1] - 8.3 + P.hdy); this.g = 'body'; this.L([this.hd[0], this.hd[1] + 5.2, ch[0], ch[1] + 2, hip[0], hip[1]], { flick: 0 }); const l = ik(ch[0], ch[1], ch[0] + P.lhx, ch[1] + P.lhy, 5.2, 5.2, P.le), r = ik(ch[0], ch[1], ch[0] + P.rhx, ch[1] + P.rhy, 5.2, 5.2, P.re); this.hand = this.at(r[2], r[3]); this.g = 'arms'; this.L([ch[0], ch[1], l[0], l[1], l[2], l[3]]); this.L([ch[0], ch[1], r[0], r[1], r[2], r[3]]); if (this.phone) receiver((a, o) => this.L(a, o), l[2] + .4, l[3]); this.mouth = this.at(l[2] - .8, l[3] + 4); this.g = 'legs'; for (const [x, y, d] of [[P.lfx, P.lfy, -1], [P.rfx, P.rfy, 1]]) { const e = ik(hip[0], hip[1], x, y, 5.35, 5.35, this.way ? -1 : -d); this.L([hip[0], hip[1], e[0], e[1], e[2], e[3], e[2] + 2.4, e[3] - .1], { flick: .9 }); } }
  act(dt, G) { super.act(dt, G); if (this.mode === 'walk') { const f = this.far / 11.5; for (const [k, o] of [['l', 0], ['r', .5]]) { const u = ((f + o) % 1 + 1) % 1, x = u < .56 ? lerp(3.9, -3.9, u / .56) : lerp(-3.9, 3.9, smooth((u - .56) / .44)); this.P[k + 'fx'] = G[k + 'fx'] = x; this.P[k + 'fy'] = G[k + 'fy'] = u < .56 ? 0 : -Math.sin((u - .56) / .44 * Math.PI) * 2.6; } this.quick = true; } if (this.down) { G.hdy += this.down; G.hdx += this.down * .3; } }
}
LouUp.prototype.walk = Trevor.prototype.walk;
LouUp.prototype.strokes = function (j) { return bare(Lou.prototype.strokes.call(this, j), .5); }; // in front of the trash cans

// ---------- the bear. he's nice ----------
const PAWS = { hang: { lhx: -3.4, lhy: 8.6, rhx: 3.6, rhy: 8.4, le: 1, re: -1 }, wave: { lhx: -3.4, lhy: 8.6, rhx: 7.4, rhy: -8.4, le: 1, re: -1 }, bat: { lhx: -2, lhy: 6.4, rhx: 10.6, rhy: -2.4, le: 1, re: 1 }, poke: { lhx: -2, lhy: 6.4, rhx: 9.4, rhy: 5.6, le: 1, re: 1 }, haul: { lhx: 13, lhy: 1, rhx: 3.4, rhy: 4.4, le: 1, re: 1 }, haul2: { lhx: 6, lhy: 5.4, rhx: 9.8, rhy: -1, le: 1, re: 1 }, shove: { lhx: 11, lhy: 9, rhx: 6.4, rhy: 9.4, le: 1, re: 1 }, eyes: { lhx: 4.2, lhy: -9.4, rhx: -3.6, rhy: -9.4, le: -1, re: 1 }, clap: { lhx: 7.2, lhy: 2, rhx: -1, rhy: 2, le: 1, re: -1 }, lap: { lhx: 1.6, lhy: 9.4, rhx: -1, rhy: 9.4, le: 1, re: -1 } };
class Bear extends Person {
  constructor(x, y, o) { super(x, y, Object.assign({ s: .86, seed: 70, k: 1, dir: 1, mode: 'stand', way: 0, far: 0, run: new Runner(), arms: 'hang', gaze: null, sit: 0, paw: [x, y - 14], face: 'ok' }, o)); this.P = Object.assign({}, REST, PAWS.hang, { sit: 0 }); }
  at(u, v) { return super.at(u * this.dir, v); }
  // only his eyes show in the dark
  D(x, y, r, eye) { const g = this.glow; this.glow = g && eye; super.D(x, y, r); this.glow = g; }
  strokes(j) { const S = super.strokes(j); return this.k < 1 ? knit(this.from, S, this.k) : S; }
  make() { const P = this.P, d = P.sit * 6, b = Math.sin(this.t * 1.7) * .3, L = P.lean, hx = L * 1.3 + P.hdx, hy = -29.4 + d + b + P.hdy, lx = this.lx * 1.4 * this.dir, ly = this.ly * 1.1, M = this.mask, dark = this.glow; this.hd = [hx, hy];
    this.g = 'body'; this.hide(L * .8, -18.4 + d, 0, -7.6, 6.9, 8); if (P.sit > .4) { this.L([L - 4.8, -24 + d + b, -8.2, -17 + d, -9.8, -7, -8.4, -1, -3.6, .1]); this.L([L + 4.8, -24 + d, 8.2, -16.6 + d, 9.7, -7, 8.4, -1, 3.8, .1]); for (const e of [-1, 1]) { this.hide(e * 6.2, -2.4, e * 6.2 + .02, -2.4, 2.8, 2.5); this.O(e * 6.2, -2.4, 3.1, 2.7); this.D(e * 6.2, -2, .5); } this.L([-3, -.4, 0, -.9, 3, -.3]); }
    else { const s = this.mode === 'walk' ? Math.sin(this.far * .55) * 1.8 : 0, u = Math.max(0, s), v = Math.max(0, -s); this.L([L - 4.8, -24 + b, -8.2, -18.6, -9.4, -9, -8.4, -1.4 - u, -5, .1 - u, -1.7, -.7 - u, -.4, -3.8, 1.4, -.7 - v, 5, .1 - v, 8.2, -1.5 - v, 9.3, -9, 8.1, -18.4, L + 5, -24 + b]); }
    for (const [u, v] of [[-5.4, -15], [2.6, -13.6], [-1.6, -9.4], [5.4, -9.8], [-6, -7.4], [2, -17.6]]) this.L([u, v + d * .5, u + .4, v + d * .5 + 1.8], { r: .18, flick: 1 });
    // he's got a very round head
    this.g = 'head'; this.hide(hx, hy, hx + .02, hy, 6.3, 6.2); this.O(hx, hy, 6.7, 6.1); for (const e of [-1, 1]) { this.hide(hx + e * 5, hy - 5.4, hx + e * 5 + .02, hy - 5.4, 1.8, 1.8); this.O(hx + e * 5, hy - 5.4, 2.1, 2.1); }
    const k = this.ink_; if (dark) this.ink_ = GLOW; for (const e of [-1, 1]) { const x = hx + e * 2.5 + lx, y = hy - 1.2 + ly; if (this.lid > .5) this.L([x - .8, y, x + .8, y + .1], { flick: .3, w: .04 }); else if (M === 'bliss' && !dark) this.L([x - 1.1, y + .5, x, y - .6, x + 1.2, y + .4], { flick: .5, w: .06 }); else if (M === 'shock' && !dark) { this.O(x, y, 1.3, 1.4, { r: .175, more: .2 }); this.D(x, y, .28); } else this.D(x, y, .42, true); } this.ink_ = k;
    this.O(hx + .2 + lx * 1.3, hy + 2 + ly, 2.7, 1.9); this.L(zig(hx + .2 + lx * 1.5, hy + 1.2 + ly, .8, .4, 4), { r: .26, flick: 0 }); this.L([hx - 1 + lx, hy + 2.6 + ly, hx + .2 + lx, hy + (M === 'shock' ? 2.5 : 3.1) + ly, hx + 1.4 + lx, hy + 2.5 + ly], { r: .19 });
    this.g = 'arms'; for (const [e, x, y, bend] of [[-1, P.lhx, P.lhy, P.le], [1, P.rhx, P.rhy, P.re]]) { const sx = L + e * 6.2, sy = -20.4 + d, r = ik(sx, sy, sx + x, sy + y, 5.9, 5.9, bend); this.L([sx, sy, r[0], r[1], r[2], r[3]], { r: .24 }); this.hide(r[2], r[3], r[2] + .02, r[3], 1.3, 1.3); this.O(r[2], r[3], 1.6, 1.5, { r: .2, more: .2 }); for (const c of [-.8, .1, 1]) this.L([r[2] + c, r[3] + 1.1, r[2] + c * 1.3, r[3] + 2.3], { r: .16, flick: .5 }); if (e > 0) this.paw = this.at(r[2], r[3]); } }
  act(dt, G) { this.run.tick(dt); if (this.k < 1) this.k = Math.min(1, this.k + dt * 2.6); if (this.hi > 0) this.hi -= dt; Object.assign(G, PAWS[this.hi > 0 ? 'wave' : this.arms], { sit: this.sit }); const T = Story.T, w = this.mode === 'walk'; if (this.gaze) this.look(...this.gaze); else if (Finger.near()) this.look(Finger.x, Finger.y); else this.look(...T.head); G.hdx += this.lx * .8 * this.dir; G.hdy += this.ly * .7; if (this.mode === 'fall') Object.assign(G, { lhx: -7, lhy: -7, rhx: 7, rhy: -7 }); this.rot = approach(this.rot, w ? Math.sin(this.far * .55) * .09 : 0, 14, dt); this.hop = approach(this.hop, 0, 10, dt); this.quick = w || this.k < 1 || this.mode === 'fall' || this.hop > .15; this.rate = 17;
    if (this.shake > 0) { if (this.shake === 1) Snd.fx('shake', { v: .3 }); this.shake -= dt; const u = Math.sin(this.t * 46); G.hdx += u * 2.4; this.rot = u * .1; this.quick = true; this.wet = Math.min(this.wet || 0, .3); } }
  has(x, y) { return there(this) && Math.abs(x - this.x) < 10 * this.s && y > this.y - 38 * this.s && y < this.y + 1; }
}
for (const k of ['walk', 'climb', 'drop', 'go', 'do', 'stop']) Bear.prototype[k] = Trevor.prototype[k];

// ---------- trevor, on tuesday ----------
Object.assign(POSES, { cool: { lean: .9, tilt: -.16, hx: .5, rhx: 5, rhy: 4.6, re: 1, hdy: -.2 }, reach: { rhx: 3.6, rhy: -9.8, re: 1, hdy: -.8, tilt: -.1 }, guard: { lhx: -9.4, lhy: -.8, rhx: 9.4, rhy: -1.2, open: 1, le: 1, re: -1, lfx: -4.2, rfx: 4.8, sa: .12 }, perch: { hy: 9.5, lfx: 9.4, lfy: -.4, rfx: 7.6, rfy: -.2, lk: -1, rk: -1, lhx: 9.4, lhy: 2.2, le: 1, rhx: -4.8, rhy: 8.6, re: 1, sa: 2.94, lean: -.9 }, brolly: { lhx: 7.4, lhy: -3.4, le: 1, rhx: 7, rhy: 3.4, re: -1, sa: 3.12, hdy: -.3, tilt: -.05 }, oops: { lhx: 4.6, lhy: -2.6, le: 1, rhx: 7, rhy: 0, re: -1, open: 1, sa: 2.5, tilt: .2 } });
// he's made up, so he's whatever people say he is, and the more they say the bigger he gets. fame: how much they've said
class Star extends Him {
  constructor(x, y) { super(x, y); this.things = []; this.leg = 5.35; this.fame = this.tall_ = this.beat = 0; this.dir_ = 1; }
  wears(k) { return this.things.some(t => t.k === k); }
  // if he starts something else, whatever he was doing is over
  do(gen) { if (this.job) this.job.done = true; return super.do(gen); }
  has(x, y) { const w = (this.wears('bike') ? 14.5 : 7) * this.s; return this.on && this.f > 1e8 && Math.abs(x - this.x) < w && y > this.head[1] - 9 * this.s && y < this.y + 2; }
  // the back wheel
  get paw() { return this.at(-9.6 * this.dir_, -4.7); }
  // you can't see through a motorcycle
  strokes(j) { const S = super.strokes(j); if (this.f < 1e8 || !this.wears('bike')) return S; const d = this.dir_; this.out = []; this.hide(-9.6 * d, -5, 10.2 * d, -5, 4.8, 4.8); this.hide(-6 * d, -9.4, 6 * d, -10.4, 3.4, 3.4); return [...this.out, ...S]; }
  act(dt, G) { super.act(dt, G); const P = this.P, m = this.mode, on = k => this.wears(k), bike = on('bike') && m !== 'fall', plain = m === 'stand' && (this.pose === POSES.stand || this.pose === POSES.cool); if (this.way) this.dir_ = this.way; this.still = m !== 'walk'; this.vx_ = approach(this.vx_ || 0, clamp((this.x - (this.x1 == null ? this.x : this.x1)) / Math.max(dt, .002), -120, 120), 8, dt); this.x1 = this.x;
    this.s = approach(this.s, .9 + this.fame * .1, 6, dt); this.tall_ = approach(this.tall_, on('tall') ? 1 : 0, 9, dt); this.leg = 5.35 + this.tall_ * 5.4; const up = bike ? 0 : this.tall_ * 10.8;
    if (plain && this.fame > 2) Object.assign(G, POSES.cool, { hdx: G.hdx, hdy: G.hdy });
    if (plain && on('dance')) { const b = Math.floor(this.t * 2.3) % 2; Object.assign(G, b ? POSES.boogie : POSES.woogie); if (b !== this.beat) { this.beat = b; this.hop = .8; } } if (plain) this.hop = approach(this.hop, 0, 9, dt);
    if (plain && on('hair')) Object.assign(G, { hx: G.hx + 1.5, tilt: -.16, rhx: 4.6, rhy: 6.4, re: 1 }); if (on('name')) Object.assign(G, { rhx: 8, rhy: -3, re: -1 });
    if (bike) { const d = this.dir_, L = { lfx: 2.2 * d, lfy: -3.8, rfx: 3.8 * d, rfy: -3.4, lk: -d, rk: -d, hx: -2.6 * d }; Object.assign(G, L); if (m === 'walk') { Object.assign(P, L, { hy: 0 }); G.hy = Math.abs(Math.sin(this.t * 22)) * -.5; Object.assign(G, { lhx: 7.8 * d, lhy: 4.4, le: d }); } }
    G.hy -= up; if (m === 'walk') P.hy -= up; if (m === 'held' && up) { this.y += up * this.s; this.piv = [.5, this.piv[1] - up]; } if (on('dance') || this.things.some(t => Loop.t - t.t0 < .5)) this.quick = true;
    // when somebody that size lands, everybody knows about it
    if (this.was_ === 'fall' && m === 'stand' && this.fame) { Snd.fx('thud', { v: .2 + this.fame * .1, rate: 1.25 - this.fame * .1, pan: this.x / 100 - .5 }); for (const p of Story.folk) p.hop = .4 + this.fame * .25; } this.was_ = m; }
}
const T_busy = () => { const T = Story.T; return T.mode !== 'held' && T.job && !T.job.done; };
// the more of him there is, the louder he is. one thing at a time
function speak(T, s, kind) { const h = T.head, k = T.s / .9, D = Story.me, d = h[0] > 62 || D && D.f > 1e8 && D.x > h[0] && D.x - h[0] < 24 && Math.abs(D.head[1] - h[1]) < 16 ? -1 : 1; let z = Math.min(4.2, 3 * k); const x = h[0] + d * 6.2 * k, w = words(s, 0, 0, { size: z, seed: 14, lo: 1.8 }).w + z, room = (d > 0 ? 94 - x : x - 6) + Ink.X; if (w > room) z *= room / w; if (T.say_ && T.say_.on) T.say_.end(); Snd.fx('tap', { v: kind ? .2 : .3, rate: 2 / k }); const q = new Say(s, x, h[1] + 5.6 * k, { d, size: z, seed: 14, life: 2, kind, lo: 1.8 }); q.from = h.slice(); return T.say_ = q; }
// off the end of the line and on to the next one, like anything else that's written down. if you've drawn something in the way, he jumps it
function* along(T, to, v) { const y0 = T.y, d = Math.sign(to - T.x) || 1; let J = null; T.pose = POSES.stand; T.way = d; T.mode = 'walk';
  while (J || (to - T.x) * d > 0) { yield 0; const m = J ? v * Loop.dt : Math.min(v * Loop.dt, Math.abs(to - T.x) + .01); T.x += d * m; T.far += m / T.s;
    if (!J) { const nose = T.x + d * 13 * T.s, l = Yours.lines.find(l => l.b[3] > y0 - 15 && l.b[1] < y0 + 1 && l.b[2] - l.b[0] < 46 && (l.b[d > 0 ? 0 : 2] - nose) * d < v * .17 && (l.b[d > 0 ? 2 : 0] - T.x) * d > 0 && (to - l.b[d > 0 ? 0 : 2]) * d > 0); if (l) { J = { a: T.x, b: (d > 0 ? l.b[2] : l.b[0]) + d * 17 * T.s, H: Math.min(40, (Math.max(3, y0 - l.b[1]) + 3) / .62) }; T.mask = 'whee'; Snd.fx('rev', { v: .2, rate: 1.5, pan: T.x / 100 - .5 }); if (T.x > -4 && T.x < 104) speak(T, 'wheee'); } }
    else { const u = clamp((T.x - J.a) / (J.b - J.a)); T.y = y0 - J.H * 4 * u * (1 - u); if (u >= 1) { T.y = y0; J = T.mask = null; Snd.fx('thud', { v: .4, rate: 1.1, pan: T.x / 100 - .5 }); for (const p of Story.folk) p.hop = .8; } } }
  T.y = y0; T.mask = null; T.mode = 'stand'; T.way = 0; }

// ---------- what happens ----------
function* tuesday() { const S = Story, F = 174.4, T = new Star(26.4, 42.6), held = () => T.mode === 'held', up = () => T.mode === 'stand'; let t = 0; Object.assign(S, { T, told: true, free: true, draws: true, floor: F, desks: [], tops: [], then: {}, last: null, N: null, me: null, lou: null, half: null, carry: null, brolly: null, word: null, wool: null, ball: null, bear: null, wire: null, cell: null, booth: null, digits: [], plan: null, ask: null, calling: false, hold: false, girls: [], open: [], mute: false, away: false, truth: false, fixing: false, messed: false }); S.cast = [T]; Yours.begin(); T.on = true; T.scar = Keep.scar; T.face = 'happy'; T.idle = [0, .1]; hands(T);
  // whatever they'd got to by the back of the room on monday, he's got it on
  const k = Keep.said[Keep.said.length - 1] || 'quiet', w0 = word(k, 50, 50); w0.mode = 'worn'; T.things.push({ k, w: w0, t0: -9, from: spool(w0.strokes(0)), S: [] });
  Snd.set('house', .5, { r: .8 }); Snd.set('tv', .22, { lp: 700, pan: .35, r: .5 }); yield .7; if (up()) T.do(T.wave(2)); yield .4;
  // and he's where the title goes
  const A = yield* put('tues', 7, 15.4, { size: 4.6, r: .24, seed: 45, id: 'u01' }), clear = () => !held() && (T.x > 41 || T.head[1] > 25); yield quiet; if (!clear()) { if (up()) { T.gaze = [15, 13]; T.face = 'shock'; } yield* tell('u02'); yield () => clear() || (t += Loop.dt) > 2.6 && !held() || t > 9; if (!clear() && !held()) yield T.do(T.walk(77, 40)); T.gaze = null; T.face = 'happy'; yield .1; yield* tell('u03'); yield quiet; } T.gaze = null; T.face = 'happy'; if (up()) { speak(T, THINGS[k].says); T.do(preen(T, k)); } yield .4;
  yield* put('day.', A.x + A.w + .5, 15.4, { size: 4.6, r: .24, seed: 46, id: 'u04' }); yield quiet; yield .25; yield* tell(THINGS[k].id); yield quiet; yield .3;
  if (up() && T.y < 62 && T.x > 24 && T.x < 72) T.do(T.walk(77, 40)); yield* tell('u05', { wrote: 1 }); const d = yield* put('dear', 7, 31.2, { size: 5.4, r: .25, seed: 12, rate: 1.9 }), N = S.N = new Nobody(0, 0); N.x = d.x + d.w + 2.6 + N.w / 2; N.y = 31.2 - N.mid; yield* jot(N, { rate: 1.9 }); yield* put(',', N.x + N.w / 2 + .8, 31.2, { size: 5.4, r: .25, seed: 3 }); yield quiet; yield .3;
  yield* tell('u06'); yield .25; for (const i of [1, 2]) { N.awake = i; N.quick = true; Snd.fx('tap', { v: .4, rate: 1.5 }); yield .24; } N.eyes = [50, 95]; yield quiet; yield .3; N.wink = 0; N.lid = 1; yield .2; if (up()) { T.gaze = N.head; T.face = 'shock'; T.hop = 1; yield .08; T.hop = 0; } yield .35; N.eyes = null; yield* tell('u07'); yield quiet; T.gaze = null; T.face = 'happy'; if (up()) { speak(T, 'hi'); T.do(T.wave(2)); } yield .8;
  yield* nothing(T, F, N, up); yield* fixed(T, F, N, up); yield* dialing(T, F, N, up); yield* call(T, F, N, up); yield* phone(T, N, up); yield* alone(T, F, up); yield* back(T, F, N, up); yield* happened(T, F, N, up); yield* after(T, F, N, up); }

// he shows you what he's got
function* preen(T, k) { T.hop = 1.4; yield .09; T.hop = 0; for (const p of SHOW[k].slice(1)) { T.pose = POSES[p]; yield k === 'dance' ? .22 : .34; } T.pose = POSES.stand; }

// everything your finger can do that isn't picking him up
function hands(T) { const S = Story; S.saw.pulled = S.saw.vice = true;
  S.meet = (w, p) => { if (p !== T) return; const t = wear(T, w), [n, v, r] = NOISES[t.k]; T.fame++; Snd.fx(n, { v, rate: r, pan: T.x / 100 - .5, at: .1 }); speak(T, THINGS[t.k].says); };
  S.pick = (x, y) => { const W = S.wool, B = S.ball; return B && B.has(x, y) ? B.pick() : W && W.has(x, y) ? W.pick() : null; };
  S.poke = (x, y) => { const N = S.N, B = S.bear, D = S.me, R = S.wire, near = q => q && q.on && dist(x, y, ...q.at(0, -5)) < 6, k = y > 74 && y < 86 && S.digits.find(q => x > q[0] - .6 && x < q[1] + .6); if (k) { Snd.fx('dial' + k[2], { v: .2, vary: 0, pan: .2 }); return true; } if (near(S.booth)) { S.booth.hop = 1; Snd.fx('hook', { v: .3 }); return true; }
    // it's still somebody's phone call
    if (R && (R.has(x, y) || near(S.cell) && R.on && R.far >= 1)) { R.pluck(); if (S.cell) S.cell.hop = 1; for (const g of S.girls) if (!g.tired) g.hop = 1; if (S.lou && S.lou.phone) { S.lou.hop = 1; if (S.away && !S.wool.on && R.say == null && !S.later.gen) S.later.start(yeah()); } return true; } if (N && N.awake && N.has(x, y)) { N.lid = 1; N.wink = 0; N.hop = 1; quip('u08'); return true; } if (B && B.has(x, y)) { B.hi = .9; B.hop = 1; Snd.fx('growl', { v: .14, rate: 1.4 }); return true; } if (D && D.has(x, y)) { D.hop = 1; Snd.fx('tap', { v: .15, rate: 1.5 }); return true; } return prod(x, y); };
  // put him down on something you've drawn and he'll stand on it
  S.land = y => Math.min(S.floor, line(Math.ceil((y + 1 - RULE0) / RULE)) - .4, ledge(T.x, y + 1));
  // she noticed
  S.drew = (what, p) => { if (S.away) S.messed = true; const R = S.wire, m = Yours.lines[Yours.lines.length - 1]; if (what === 'line' && R && R.on && m && R.cut(m.q)) { Snd.fx('crackle', { v: .4 }); R.fuzz = .8; for (const g of S.girls) if (!g.tired) { g.hop = 1.2; g.ow = .5; } if (S.calling && quip('u147')) return; }
    // that's a hill, and he's got a motorcycle
    else if (what === 'line' && m && T.mode === 'stand' && T.wears('bike') && !T_busy() && m.b[3] > T.y - 15 && m.b[1] < T.y + 1 && m.b[2] - m.b[0] < 46) T.do(ride(T, T.x)); if (what === 'on' && p === T) speak(T, 'thank you'); if (quip('u91', 'u92') || what !== 'on') return; if (p instanceof Court) quip('u93'); else if (p === S.me) quip('u94'); };
  S.rained = (p, c) => { if (c.hers) return; if (p === T) speak(T, T.fame > 2 ? 'my HAIR' : 'refreshing'); else if (p instanceof Court) quip('u95'); else if (p === S.me) quip(S.truth ? 'u97' : 'u96'); else if (p === S.lou && (!S.wool.on || S.wool.shown < .5)) quip('u98'); };
  S.each = dt => { Yours.tick(dt); if (S.away && (Finger.hold || Finger.word)) S.messed = true; if (S.next && !Voice.now && !S.hold) { const [id, t] = S.next; S.next = null; if (Loop.t - t < 3.4) Voice.start(id); else S.said[id] = false; } if (Voice.now) S.last = Voice.now.id; else if (S.last) { const id = S.then[S.last]; S.last = null; if (id && !S.hush && !S.away) S.next = [id, Loop.t]; }
    { const q = T.say_; if (q && q.on && !q.kind && dist(...T.head, ...q.from) > 9 * T.s) q.end(); }
    // what they said goes when the word does
    for (const o of S.open.slice()) if (o.w.mode !== 'lie') { if (!o.t) { o.t = Loop.t; o.f.wow = .9; o.f.hop = 1; } else if (Loop.t - o.t > .3) { o.q.end(); S.open.splice(S.open.indexOf(o), 1); } }
    // you've found the end of it. she can't leave it alone either
    const W = S.wool, w = S.brolly; if (W && W.on && W.loose && !W.busy && !S.fixing && !S.away && W.by !== T && W.shown < (W.by === 'you' ? .4 : .97)) { S.fixing = true; S.later.start(redo(W)); }
    if (S.carry && S.carry.hand) { const h = S.carry.hand; S.half.k = 26; S.half.to = [h[0] + .6, h[1] + 1.2]; }
    // it's what words are for
    if (w) { const h = T.at(9.4, -41), k = S.tip || 0; if (T.mode === 'held' || T.mode === 'fall') { S.brolly = null; w.on = true; delete w.strokes; w.drop(0, 0, S.floor - w.mid); } else { w.mode = 'up'; w.x = approach(w.x, h[0] - k * 9, 15, dt); w.y = approach(w.y, h[1] + k * 3, 15, dt); w.rot = approach(w.rot, k * -.5 + Math.sin(T.t * 2) * .02, 12, dt); w.quick = true; } } { const q = w || S.word, lid = q && q.on && !(w && S.tip); S.tops = lid && /lie|up/.test(q.mode) ? [...S.desks, [q.x - q.w / 2, q.x + q.w / 2, q.y - 4]] : S.desks; } }; }
// it's nothing
function* redo(W) { const S = Story; S.main.held = true; if (W.by === 'you') yield .3; W.times++; if (W.times === 1) quip('u99'); else if (W.times === 3) quip('u100'); if (W.by === 'you') Finger.word = null; yield* W.scribble(1050); S.main.held = S.fixing = false; }

// she draws lou, where they always sit. then she'd rather she hadn't
function* nothing(T, F, N, up) { const S = Story, W = { w: .22, flick: 1.2 }, top = F - 14, thin = { r: .18 }; if (up()) T.do((function* () { yield .4; yield* T.drop(128.8); yield* T.walk(42, 40); T.gaze = [10, F - 20]; })()); yield* aloud('u101');
  yield* scrawl([draw([14.2, F - 12.2, 20, F - 12.6, 25.8, F - 12.1], W), draw([14.4, F - 11.6, 25.4, F - 11.5], W), draw([15.7, F - 11.4, 15.4, F], W), draw([24.3, F - 11.4, 24.7, F], W), draw([3.6, F - 6.6, 12.6, F - 6.8], W), draw([4.8, F - 6.6, 4.4, F], W), draw([11.4, F - 6.6, 11.8, F], W), draw([28, F - 6.7, 36.8, F - 6.6], W), draw([29.4, F - 6.5, 29, F], W), draw([35.4, F - 6.5, 35.8, F], W), ...[[41.4, 0], [48.4, .4]].flatMap(([x, d]) => [draw([x - 3, F - 9.6 + d, x - 2.4, F, x + 2.2, F + .1, x + 2.9, F - 9.7 + d], W), draw([x - .9, F - 8, x - .8, F - 1.6], thin), draw([x + 1, F - 8, x + .8, F - 1.6], thin), loop(x, F - 10.2 + d, 3.3, 1, { r: .2 }), draw([x - .8, F - 11.2 + d, x + .1, F - 12.2 + d, x + .9, F - 11.2 + d], thin)])], 5.4); S.desks = [[14, 26, F - 12.2]];
  const L = S.lou = new Low(8.4, F, { s: .8, eyes: [33, F - 16] }), H = new Half(18.6, F - 13.6, -1, { s: .64 }), B = S.half = new Half(20, top, 1, { s: .88 }); L.still = true; Snd.set('tinny', .13, { r: 2, pan: -.4 }); yield* L.sketch(null, 3.6); S.folk.push(L); S.cast.push(L); front(T); L.eyes = [24, F - 14]; yield* H.sketch(null, 2.4); yield* B.sketch(null, 2.4); front(T); yield quiet; L.eyes = [32, F - 20]; L.face = 'happy'; N.eyes = L.head; yield .9;
  // no
  const G = S.wool = new Tangle(8.2, F - .4, 17.4, 33, [25.4, 133.2], [8.7, 153.6]); front(T); if (up()) { T.hop = 1; T.face = 'shock'; } Snd.set('tinny', .045, { r: 1.4, pan: -.4, lp: 1500 }); yield* G.scribble(); if (up()) { T.hop = 1.4; T.gaze = [25, 133]; } yield .1; T.hop = 0; yield .7;
  yield* aloud('u102'); yield quiet; yield .7; N.wink = 0; N.lid = 1; yield .35; yield* aloud('u103'); N.eyes = null; yield quiet; T.gaze = null; T.face = 'happy'; yield .1; }

// the party's on thursday. so she fixed it
function* fixed(T, F, N, up) { const S = Story, W = { w: .22, flick: 1.2 }, G = S.girls; yield* aloud('u120'); yield* scrawl([draw([64.4, F - 8.4, 82, F - 8.8, 99.8, F - 8.2], W), draw([64.6, F - 7.6, 84, F - 8.1, 99.4, F - 7.4], W), draw([66.4, F - 7.4, 65.9, F], W), draw([97.4, F - 7.2, 97.8, F], W), draw([53.4, F - 6.2, 62.4, F - 6.4], W), draw([54.6, F - 6.2, 54.2, F], W), draw([61.1, F - 6.2, 61.5, F], W)], 4.6); S.desks = [...S.desks, [64.2, 100, F - 8.4]];
  const D = S.me = new Her(58, F, { s: .8, face: 'ok', eyes: [50, 44] }); front(T); yield* D.sketch(null, 4.8); S.folk.push(D); S.cast.push(D); yield quiet; yield .15;
  // whatever it says up there is what he is
  S.plan = yield* put('thursday: trevor is busy.', 7, 43, { size: 3.5, seed: 41, id: 'u121' }); if (T.mode !== 'held') { T.gaze = [62, 42]; T.face = 'shock'; speak(T, 'i am?'); } D.face = 'smug'; D.eyes = [76, F - 20]; yield quiet; yield .3;
  for (let i = 0; i < 3; i++) { const g = new Girl(74.4 + i * 10.6, F - 8.8, { seed: 34 + i, s: .66, odd: i === 2, face: i === 2 ? 'ok' : 'beam', talks: [['u122', 'u127', 'u133', 'u135', 'u52'], ['u129'], ['u131']][i], eyes: D.head }); yield* g.sketch(null, 7.5); G.push(g); S.folk.push(g); S.cast.push(g); } front(T); T.gaze = null; T.face = 'happy'; yield .15;
  // she's allowed to draw what she wants
  D.eyes = [82, 136]; yield* overhead(puffy(84.6, 133.4, 34, 13), { life: 4.2, rate: 3.6 }); yield .75; for (const g of G) g.squeal = .9; new Say('my HAIR', 65, F - 30.6, { d: -1, size: 2.8, seed: 27, life: 1.5 }); yield .7; yield* aloud('m36'); yield quiet; yield .4; yield* aloud('u104'); yield quiet; yield .35;
  // and then what did happen
  yield* aloud('u122'); D.eyes = G[0].head; G[0].toss(); yield () => !Voice.now || Loop.t - Voice.now.t0 > Math.min(.9, Voice.now.d * .55); for (const g of G) g.eyes = D.head; S.ask = new Say('so CALL him', 73, F - 27, { d: -1, size: 2.8, seed: 23, life: 60 }); G[0].hop = .8; D.face = 'dread'; yield quiet; yield .9; }

// he hasn't got a phone. he hasn't got anything
function* dialing(T, F, N, up) { const S = Story, D = S.me, G = S.girls, L = S.lou, W = S.wool, C = S.cell = new Cell(67.3, F - 8.5); if (up() && (T.y !== 128.8 || Math.abs(T.x - 42) > 8)) T.do(T.go(42, 128.8)); yield* C.sketch(null, 3.4); S.ask.end(); Snd.fx('put', { v: .16, rate: 1.9, cut: .2, pan: .2 }); C.hop = 1; D.face = 'dread'; for (const g of G) g.eyes = C.head; D.eyes = [67, F - 14];
  yield* aloud('u123'); yield () => !Voice.now || Loop.t - Voice.now.t0 > Voice.now.d * .72; T.gaze = null; yield quiet; if (T.mode !== 'held') speak(T, 'a good one'); yield .75;
  yield* aloud('u124'); D.eyes = null; let x = 62; for (const [i, c] of [...'5550142'].entries()) { Snd.fx('dial' + c, { v: .17, vary: 0, pan: .2 }); const w = yield* put(c, x, 83.6, { size: 4.2, r: .235, seed: 31 + i * 3, rate: 2.5 }); S.digits.push([x, x + w.w, c]); x += w.w + (i === 2 ? 2.6 : .4); C.hop = .5; } S.number = [62, x]; yield quiet; yield .15;
  // it goes somewhere. she'd rather you didn't look
  L.phone = true; L.arms = HOLD; const R = S.wire = new Wire(() => C.tip, () => L.mouth, [[67.6, 147], [62.4, 141.2], [54, 138.2], [44, 137.2], [33, 139.4], [22.6, 145.6]]), ring = () => { W.rattle = 1; Snd.fx('ring', { v: .3, rate: 1.5, pan: -.4, cut: .75 }); new Say('brrring', 8, 141, { size: 2.1, seed: 12, life: .95 }); };
  T.gaze = [20, 146]; S.side.start((function* () { yield .75; ring(); N.eyes = [12, 150]; D.dir = -1; D.eyes = [12, 152]; yield 1.35; ring(); D.dir = 1; D.eyes = C.head; D.face = 'shy'; })()); yield* R.sketch(1.15); yield () => !S.side.gen; yield .7;
  Snd.fx('hook', { v: .4, pan: -.4 }); W.rattle = .4; yield* R.send(.35); C.hop = 1.2; D.face = 'smug'; D.eyes = null; yield* aloud('u125'); yield quiet; N.eyes = null; if (T.mode !== 'held') { T.gaze = null; T.face = 'shock'; speak(T, 'no i didnt'); } yield .85; yield* aloud('u126'); yield quiet; T.face = 'ok'; yield .3; }

// and it keeps saying yes
function* call(T, F, N, up) { const S = Story, D = S.me, G = S.girls, C = S.cell, R = S.wire, W = S.wool, L = S.lou, still = () => T.mode !== 'held'; let t = 0; S.stare = S.calling = true; G.forEach((g, i) => { g.into = [-1.6, -3.6, -4.6][i]; g.eyes = C.head; }); D.into = 1.4; D.eyes = C.head; T.face = 'happy';
  const asks = function* (g, id, s, w) { yield* aloud(id); S.hold = true; g.hop = .8; const q = new Asks(g, s, w, { seed: 20 + s.length }); if (w.what) { w.x = q.gap[0]; w.y = q.gap[1] - w.mid; front(w); w.on = true; S.open.push({ q, w, f: g }); } yield quiet; return q; };
  // you get it first. then it has to go all the way along to her
  const answers = function* (id, s = 'yeah', secs = .42) { yield .1; W.rattle = .45; mutter(id); new Say(s, 7.6, 141, { size: 2, seed: 33, life: Math.max(.9, secs) }); yield .16; yield* R.send(secs); C.hop = 1.2; new Buzz(s, C); Voice.start(id); S.hold = false; };
  // what they said, and now he's got it
  const has = function* (w, k) { t = 0; if (up() && !T_busy()) { T.gaze = w.head; T.pose = POSES.reach; } yield .1; give(w); yield () => T.wears(k) || (t += Loop.dt) > 1.4; if (!T_busy()) { T.gaze = null; T.pose = POSES.stand; } };
  { const w = word('bike', 50, 0, { z: 3.6 }), old = T.things[0]; yield* asks(G[0], 'u127', 'you have a', w); D.face = 'dread'; yield* answers('u128'); yield quiet; if (old) doff(T, old, -34, -80, 0).bye = true; yield* has(w, 'bike'); T.face = 'beam'; yield .3; if (up()) T.do(ride(T, 42)); yield .45; yield* aloud('u31'); yield quiet; yield .2; }
  { const w = word('bear', 50, 0, { z: 4 }); yield* asks(G[1], 'u129', 'you fought a', w); yield* answers('u130'); yield quiet; w.mode = 'fly'; w.loose = true; w.to = [13, 113]; Snd.fx('slip', { v: .16, rate: 1.7 }); yield .4; const B = S.bear = new Bear(11, 128.8, { k: 0, from: spool(w.strokes(0)), on: true }); w.on = false; Snd.fx('knit', { v: .22 }); S.folk.push(B); S.cast.push(B); front(T); T.fame++; yield .3; Snd.fx('growl', { v: .34, pan: -.35 }); B.arms = 'wave'; if (still()) { T.gaze = B.head; speak(T, 'he won'); } yield .8; B.arms = 'hang'; yield* aloud('u32'); T.gaze = null; yield quiet; yield .25; }
  // jen listens
  { const q = yield* asks(G[2], 'u131', 'why can i hear him', 'TWICE'); G[2].into = 0; D.face = 'shock'; D.dir = -1; D.eyes = [12, 152]; N.eyes = [12, 150]; for (const g of G) g.eyes = D.head; yield .5; D.dir = 1; D.eyes = G[2].head; D.face = 'dread'; yield .45; S.hold = false; yield* aloud('u132'); D.face = 'smug'; yield quiet; q.end(); N.eyes = null; for (const g of G) { g.eyes = C.head; g.hop = .6; } G[2].into = -4.6; new Say('ohhh', 82, F - 27.4, { size: 2.7, seed: 26, life: 1.1 }); D.eyes = C.head; yield .7; }
  { const w = word('crown', 50, 0, { z: 3.8, w: 'OWNS IT' }), B = S.bear; yield* asks(G[0], 'u133', 'and your dad', w); D.face = 'flat'; yield* answers('u134'); yield quiet; yield* has(w, 'crown'); T.face = 'smug'; yield .3; B.sit = 1; B.hop = .8; yield .4; yield* aloud('u35'); yield quiet; yield .3; }
  // this one was the whole point
  Snd.set('tv', .04, { r: 1.6 }); Snd.set('house', .16, { r: 1.6 }); for (const g of G) g.face = 'sad'; { const q = yield* asks(G[0], 'u135', "so you're busy", 'THURSDAY'); D.face = 'dread'; D.nod = true; yield .1; yield* aloud('u136'); yield quiet; yield .2; const all = p => { N.eyes = D.eyes = S.bear.gaze = p; if (still()) T.gaze = p; }; all([10, 150]); D.nod = false; S.side.start((function* () { yield () => R.say != null; while (R.say != null) { all(R.at(R.say)); yield 0; } })()); D.dir = -1; yield* answers('u137', 'nope', 2); D.dir = 1; all(C.head); for (const g of G) { g.face = 'shock'; g.hop = .8; } D.face = 'flat'; yield quiet; yield .7; q.end(); }
  for (const [i, g] of G.entries()) { g.into = 0; g.face = i === 2 ? 'ok' : 'beam'; g.squeal = 1.7; g.eyes = null; } new Say('AAAAAA', 67, F - 28.4, { size: 3.2, seed: 28, life: 1.6 }); Snd.set('tv', .22, { r: 1 }); Snd.set('house', .5, { r: 1 }); D.face = 'dread'; D.into = 0; yield .45;
  // she wrote it down, so she has to write that down as well
  const P = S.plan, a = P.at[20], b = P.x + P.w; T.gaze = N.eyes = D.eyes = [(a + b) / 2, 42]; S.bear.gaze = null; yield* scrawl(scratch(a - .2, 42.7, b - a - .6, 3), 2.1); yield* put('free', b + 2.4, 43, { size: 3.8, r: .235, seed: 44, id: 'u138' }); yield quiet; T.fame = Math.max(T.fame, 2); N.eyes = null; if (still()) { T.gaze = null; T.face = 'beam'; speak(T, 'im free'); T.hop = 1.6; } yield .1; T.hop = 0; yield .1; if (still()) T.hop = 1.6; yield .1; T.hop = 0; yield 1;
  // he's got her name right every time until now
  if (still()) { T.gaze = D.head; T.face = 'smug'; } speak(T, 'see you thursday'); D.eyes = T.head; yield 1.15; if (still()) speak(T, 'spot'); D.face = 'sad'; yield .85; yield* aloud('u48'); yield quiet; yield .35; D.eyes = null; D.face = 'flat'; T.gaze = null; S.stare = S.calling = false; }
// off the end of the line, and round, and back on at the other end
function* ride(T, x) { const X = Ink.X, v = 104 * (1 + X / 110); T.gaze = null; T.pose = POSES.stand; for (let i = 0; i < 3; i++) { T.hop = .5; yield .07; T.hop = 0; yield .07; } yield* along(T, 122 + X, v * .85); T.x = -22 - X; T.y = 128.8; Snd.fx('rev', { v: .2, rate: 1.1, pan: -.5 }); yield* along(T, x, v); }
// under all that scribble, somebody said it first
function mutter(id) { const a = Snd.a, b = Voice.buf[id]; if (!a || !b) return; const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 1300; g.gain.value = .5; s.connect(f); f.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = -.5; g.connect(p); p.connect(Snd.vo); } else g.connect(Snd.vo); s.start(); }

// downstairs
function* phone(T, N, up) { const S = Story, B = S.bear; Snd.fx('ring', { v: .5, pan: .25 }); yield .35; T.gaze = B.gaze = N.eyes = [62, 200]; if (up()) { T.hop = .8; yield .08; T.hop = 0; } yield 1.4; Snd.set('tv', .1, { r: 3 }); Snd.fx('yell', { v: .46, pan: .15 }); new Shout('DOROTHY!!', 9, 187.6, 2, 4); B.hop = 1; yield .72; new Shout('PHONE!!', 60, 188, 1.6, 6); yield 1.05; Snd.set('tv', .22, { r: 1 });
  yield* aloud('u105'); yield quiet; yield* N.perk(); yield .3; yield* aloud('u106'); N.wide = false; yield .3; N.wink = 0; N.eyes = [0, 60]; yield quiet; yield .2; B.gaze = T.gaze = null;
  yield* put('back in 1 min.', 7, 57, { size: 4.9, r: .25, seed: 21, id: 'u107' }); N.eyes = null; yield quiet; yield .1; const A = yield* put("don't touch ANYTHING.", 7, 69.2, { size: 4.1, r: .25, seed: 22, id: 'u108' }), x = A.at[12], e = 7 + A.w; yield* scrawl([draw([x, 71.4, (x + e) / 2, 70.8, e, 71.1], { r: .25, w: .3, flick: 2 }), draw([x + 1, 72.6, (x + e) / 2, 72, e - 2, 72.3], { r: .25, w: .3, flick: 2 })], 2.6); yield quiet; yield .1;
  Snd.fx('tap', { v: .6, rate: .7 }); Snd.fx('tink', { v: .12, rate: .8, at: .12 }); yield .4; S.away = true; S.next = null; Snd.fx('stairsdn', { v: .5, pan: .3 }); yield .5; Snd.set('tv', .32, { r: 1.6, lp: 1300 }); yield .8; }

// she's not here
function* alone(T, F, up) { const S = Story, B = S.bear, L = S.lou, W = S.wool, D = S.me, G = S.girls, look = (x, y) => { if (T.mode !== 'held') T.gaze = [x, y]; }; let t = 0; Pen.last = 150; look(T.x - 40, T.y - 26); yield .4; look(T.x + 40, T.y - 26); yield .4; T.gaze = null;
  // everybody can stop now
  G[2].tired = .55; yield .25; G[0].tired = 1; new Say('ugh', 75.6, F - 27, { size: 2.6, seed: 31, life: 1.3 }); Snd.fx('tap', { v: .3, rate: .7 }); yield .25; G[1].tired = .7; D.dir = -1; D.eyes = [20, F - 18]; yield .35; T.face = 'happy'; if (up() && !T_busy()) { T.idle = [0, 0]; speak(T, 'shh'); T.do((function* () { T.pose = POSES.hush; yield .8; T.pose = POSES.stand; })()); } B.sit = 0; yield .7;
  // he's been looking at that all night
  if (W.on && W.by !== 'you') { B.gaze = W.e; B.arms = 'bat'; W.ev[0] += 120; Snd.fx('stretch', { v: .16, rate: 1.9, pan: -.3 }); yield .3; } yield () => W.by !== 'you' || !W.on || (t += Loop.dt) > 6; Snd.set('tinny', .16, { r: .7, lp: 9000, pan: -.4 }); if (W.on && W.by !== 'you') { W.by = B; for (let n = 0, was = 0; W.on && W.by === B;) { yield 0; const k = clamp(1.3 - W.shown); n += Loop.dt * (2.4 + 4.4 * k); const o = Math.floor(n) % 2; B.arms = o ? 'haul' : 'haul2'; if (o !== was) { was = o; B.hop = .7; look(...W.e); T.mask = 'shock'; } W.pull(Loop.dt * (240 + 620 * k)); } } t = 0; yield () => !W.on || (t += Loop.dt) > 9; if (W.on) W.off();
  // hi
  const O = S.ball; if (O.mode === 'free') { O.vx = 7; O.vy = -60; } B.arms = 'hang'; B.gaze = L.head; T.mask = 'shock'; look(...L.head); L.eyes = T.head; L.face = 'ok'; yield .7; yield* yeah(); yield .55; T.mask = null; if (T.mode !== 'held') { T.face = 'shock'; speak(T, 'thats MY voice'); } yield .95; L.face = 'happy'; L.hop = 1; B.arms = 'wave'; yield .35; T.face = 'happy'; yield .5; B.arms = 'hang';
  // it's round, and he's had that stick for three days
  t = 0; yield () => up() && !T_busy() || (t += Loop.dt) > 2.5; look(O.x, O.y); B.gaze = null; yield .4; look(T.x - 9, T.y - 6); yield .4; T.gaze = null; { const b = T.things.find(q => q.k === 'bike'), c = T.things.find(q => q.k === 'crown'); if (c) { T.things.splice(T.things.indexOf(c), 1); c.from = spool(c.S); c.t0 = Loop.t; B.things = [c]; Snd.fx('knit', { v: .18, rate: 1.2 }); B.hop = 1; } if (b) { const w = S.word = doff(T, b, 0, -50, 128.8 - b.w.mid - .3); w.vx = (38.4 - w.x) * 3.4; } T.fame = 0; } yield .3; yield* hockey(T, F, O, L, up);
  // that's the stairs
  L.kick = 0; Snd.fx('stairsup', { v: .55, pan: .3 }); T.gaze = B.gaze = [62, 200]; T.mask = B.mask = 'shock'; B.hop = 1.2; if (up()) T.hop = 1; yield .1; T.hop = 0; yield .3; for (const g of G) { g.tired = 0; g.hop = 1; } D.dir = 1; D.eyes = [74, F - 20]; yield .2; B.gaze = B.mask = null; B.sit = 1; B.arms = 'eyes'; L.eyes = null; L.face = 'ok'; T.gaze = null;
  // there isn't time to do it all again. so he does this
  t = 0; yield () => up() && !T_busy() || (t += Loop.dt) > 1; if (up()) T.do(hiding(T, F)); yield 1.1; T.mask = null; Snd.fx('put', { v: .3, rate: .8 }); Snd.set('tv', .16, { r: 2, lp: 700 }); yield .4; }
// all lou ever says to it
function* yeah() { const S = Story, L = S.lou, C = S.cell; mutter('u128'); new Say('yeah', ...L.at(10, -29), { size: 2.6, seed: 33, life: 1.3 }); L.hop = .7; yield .18; yield* S.wire.send(.55); C.hop = 1; new Buzz('yeah', C, { size: 2.2 }); }
function* hiding(T, F) { if (T.y > F - 2) yield* T.walk(12.8, 66); else yield* T.go(12.8, F); T.pose = POSES.guard; T.mask = T.gaze = null; T.face = 'dread'; T.idle = [0, -.2]; }

// he shoots at the table. lou's in goal, and isn't getting up for it
function* hockey(T, F, O, L, up) { const S = Story, G = S.girls, B = S.bear, ours = () => O.mode === 'free' && !O.stuck, ok = () => ours() && up(), t0 = Loop.t; let t = 0, n = 0; T.idle = null; L.eyes = null; T.face = 'happy';
  while (n < 2 && Loop.t - t0 < 7.5) { t = 0; yield () => ok() && !T_busy() && Math.abs(O.vx) < 40 && O.y > S.floor - O.R - 3 || (t += Loop.dt) > 2.5; if (t > 2.5) continue; if (T.y < F - 1) { const j = T.do(T.drop(F)); t = 0; yield () => j() || (t += Loop.dt) > 1.5; continue; }
    if (O.x < 27) { L.kick = 1; O.hit(64, -30, .2); yield .12; L.kick = 0; yield .3; continue; } const x = Math.min(94, O.x + 11.8); if (Math.abs(T.x - x) > .8) { const j = T.do(T.walk(x, 60)); t = 0; yield () => j() || (t += Loop.dt) > 1.4; if (!ok() || Math.abs(O.x + 11.8 - T.x) > 2.5) continue; }
    T.gaze = [6, F - 8]; T.pose = POSES.back; yield [.24, .5][n]; T.pose = ok() ? POSES.hit : POSES.stand; if (!ok()) continue; if (n) T.hop = 1.8; yield .05; O.hit(-130 - n * 50, -18, .4 + n * .3); t = 0; yield () => O.x < 22.5 || !ours() || (t += Loop.dt) > 1; T.hop = 0; if (!ours() || O.x > 26) { T.pose = POSES.stand; continue; } L.kick = 1; n++;
    if (n < 2) { O.hit(88, -24, .4); B.arms = 'clap'; B.hop = 1; yield .1; L.kick = 0; T.mask = 'shock'; t = 0; yield () => !ours() || O.x > T.x - 13.5 || (t += Loop.dt) > .9; if (ours()) { O.vx = 0; Snd.fx('tap', { v: .25, rate: 1.2 }); } T.pose = POSES.stand; yield .16; T.mask = null; B.arms = 'hang'; continue; }
    // over dot, and over the table
    const h = G[0].head, k = .68, X = h[0] + 1, Y = h[1] - 9; O.x = Math.max(O.x, 19); O.hit((X - O.x) / k, (Y - O.y) / k - 215 * k, .8); T.mask = B.mask = 'whee'; for (t = 0; t < k && ours(); t += Loop.dt) { yield 0; T.gaze = B.gaze = L.eyes = S.me.eyes = [O.x, O.y]; if (t > .12) L.kick = 0; } S.me.dir = 1; T.pose = POSES.stand; if (ours() && dist(O.x, O.y, X, Y) < 9) { O.vx = O.vy = 0; O.stuck = G[0]; bonk(G[0]); G[0].tired = 0; T.mask = B.mask = 'shock'; yield .85; } } T.gaze = B.gaze = T.mask = B.mask = null; T.pose = POSES.stand; }

// where was she
function* back(T, F, N, up) { const S = Story, L = S.lou, B = S.bear; let t = 0; S.away = false; S.mute = true; yield* aloud('u109'); yield quiet; yield .2; yield* aloud('u139'); L.peep = 7.4; L.lean = 6; N.eyes = L.head; yield quiet; yield .5; if (S.messed) { yield* aloud('u110'); yield quiet; yield .3; } yield* aloud('u111'); N.eyes = T.head; yield quiet; yield .15; B.arms = 'lap'; B.gaze = [B.x + 30, 60]; N.eyes = B.head; yield .45;
  // on sunday he ducked
  t = 0; yield () => up() && !T_busy() || (t += Loop.dt) > 3; const here = () => T.mode !== 'held' && Math.abs(T.x - 12.8) < 9 && T.y > F - 9; if (!here() && up()) { const j = T.do(hiding(T, F)); t = 0; yield () => j() || (t += Loop.dt) > 3; } L.peep = 0; L.lean = 2.4; N.eyes = [12, 136]; B.gaze = null; const rub = (y, n) => { const q = []; for (let i = 0; i <= n; i++) q.push(8.6 + (i % 2 ? 1 : -1) * (7.4 + hash(i + y) * 1.6), y + i * .95 + hash(i * 3 + y) * .7); return [draw(q, { r: .25, w: .4, flick: 1.5 })]; }; T.gaze = [13, 130]; if (here()) T.face = 'dread'; yield* scrawl(rub(132.4, 7), .95); if (here()) { T.wink = 9; T.lid = 1; } yield .5;
  if (here()) { yield* aloud(spoken('u84', 'u02')); yield quiet; yield .35; T.lid = 0; T.wink = 3; T.gaze = [50, 90]; yield .3; for (const d of [-1, 1, -1, 1]) { if (T.mode === 'held') break; T.gaze = [T.x + d * 30, T.head[1] + 3]; yield .15; } T.gaze = [50, 90]; T.face = 'sad'; yield .7; } else yield .7; N.eyes = null; yield* aloud('u112'); yield quiet; yield .2; T.pose = POSES.stand; T.gaze = T.idle = null; if (T.mode !== 'held') { T.face = 'happy'; speak(T, 'thank you'); } yield .9; S.mute = false; }

// what she did
function* happened(T, F, N, up) { const S = Story, L = S.lou, B = S.bear, D = S.me, G = S.girls, H = S.half, O = S.ball, R = S.wire, C = S.cell, eyes = (x, y) => { if (T.mode !== 'held') T.gaze = [x, y]; B.gaze = N.eyes = D.eyes = [x, y]; }; S.truth = true; if (O && O.stuck) O.hit(30, -70, .2); Snd.set('tv', .07, { r: 1 }); Snd.set('house', .3, { r: 1 }); if (up()) T.do((function* () { yield* T.walk(27.6, 40); yield* T.climb(S.word ? 121.2 : 128.8, 62); T.pose = POSES.perch; T.face = 'ok'; })()); yield* aloud('u113'); yield quiet; yield .35;
  // it was a real number
  const [a, b] = S.number; N.eyes = B.gaze = [(a + b) / 2, 81]; yield* aloud('u140'); yield* scrawl([loop((a + b) / 2, 80.8, (b - a) / 2 + 2.6, 4.7, { r: .21, more: .7 })], 1.5); yield quiet; yield .25;
  // and it's a real phone
  const hook = [42, 136.6], K = S.booth = new Booth(44, 141.8); yield* aloud('u141'); yield* K.sketch(null, 2.6); K.hop = 1; N.eyes = B.gaze = K.head; if (T.mode !== 'held') T.gaze = K.at(0, -5); yield quiet; yield .35;
  // the only one who'd pick it up
  D.dir = -1; D.eyes = N.eyes = B.gaze = L.head; D.face = 'shy'; yield* aloud('u142'); yield quiet; yield* yeah(); yield .3; yield* aloud('u143'); L.face = 'happy'; yield quiet; yield .4;
  // you can see lou from there
  for (const g of G) { g.eyes = C.head; g.into = -1.6; } yield* aloud('u144'); S.side.start((function* () { yield .5; for (let i = 0; i < 9; i++) { L.arms = Object.assign({}, HOLD, i % 2 ? { lhx: -7.8, lhy: -5.4, le: 1 } : { lhx: -5, lhy: -8.6, le: 1 }); L.hop = .3; yield .17; } L.arms = HOLD; })()); yield 1; N.eyes = G[0].head; D.face = 'flat'; yield quiet; yield .35;
  N.eyes = L.head; D.face = 'sad'; yield* aloud('u145'); yield quiet; mutter('u137'); L.hop = .8; new Say('nope', ...L.at(10, -29), { size: 2.6, seed: 36, life: 1.6 }); yield .95; D.dir = 1; D.eyes = [70, 200]; yield* aloud('u146'); yield quiet; yield .5;
  // lou hangs up on the way past
  Snd.fx('hook', { v: .3, pan: .1 }); for (const g of G) { g.into = 0; g.eyes = null; g.face = 'beam'; } const U = S.lou = new LouUp(10.4, F, { s: .8, face: 'happy', seed: 8, on: true, mine: L.mine, wet: L.wet, phone: true, eyes: [D.x, F - 20] }); S.side.start((function* () { yield* R.reel(R.near_(44), .4); Object.assign(R, { a: () => hook, mid: () => { const m = U.mouth; return [[(m[0] + hook[0]) / 2, (m[1] + hook[1]) / 2 + 2]]; }, near: 0 }); })()); R.b = () => U.mouth;
  S.cast[S.cast.indexOf(L)] = U; S.folk[S.folk.indexOf(L)] = U; L.on = false; Live.all.splice(Live.all.indexOf(L), 1); front(H); front(T); const CARRY = { rhx: 8.6, rhy: 3, re: -1 }, SHUT = { lhx: -2.6, lhy: 9, le: 1 }; U.arms = Object.assign({ lhx: 6.4, lhy: -6, le: -1 }, CARRY); S.carry = U; Snd.fx('tap', { v: .2 }); yield .3; yield* aloud('u50'); yield* U.walk(D.x - 14.6, 20); yield () => !S.side.gen; U.arms = Object.assign({ lhx: 3, lhy: -9.9, le: -1 }, CARRY); yield .12; U.phone = false; K.hung = true; K.hop = 1; R.reel(1, 0).next(); Snd.fx('hook', { v: .42, pan: -.1 }); yield .15;
  U.arms = Object.assign({ rhx: 9.6, rhy: 1.6, re: -1 }, SHUT); D.dir = -1; D.eyes = N.eyes = U.head; D.face = 'shy'; yield quiet; yield .1; yield* aloud('u51'); yield quiet; yield .15; U.hop = 1; new Say('how was i?', U.x - 3, F - 28, { d: -1, size: 2.9, seed: 35, life: 1.9, wide: 1.6 }); yield .5; D.face = 'shock'; D.hop = .8; yield .95;
  S.hush = true; S.free = false; S.next = null; for (const g of G) { g.eyes = U.head; g.face = 'flat'; } G[0].toss(); D.dir = 1; D.eyes = N.eyes = G[0].head; D.face = 'dread'; yield* aloud('u52'); const q = new Asks(G[0], "who's", 'THAT', { seed: 25, y: 138.6 }); yield quiet; yield .35; Snd.set('tv', 0, { r: 1.4 }); Snd.set('house', .12, { r: 1.2 }); D.dir = -1; D.eyes = U.head; if (T.mode !== 'held') T.gaze = D.head; yield .3;
  yield* aloud(spoken('u53', 'm22')); q.end(); D.dir = 1; D.eyes = G[0].head; D.face = 'flat'; const n = new Blank(D); yield quiet; yield .55;
  // it's just what came out
  const tip = N.x + N.w / 2 + 6; S.side.start((function* () { while (!N.wide) { if (Pen.on) { eyes(Pen.x, Pen.y); U.eyes = [Pen.x, Pen.y]; } yield 0; } })()); yield* scrawl(arrow([74, 138.6, 80, 138, 88, 133, 94.4, 122, 96.8, 104, 97.3, 80, 97, 56, 95.4, 41, 88, 32, 72, 28.8, tip + 3, 29, tip, 29.4]), 1.35);
  yield* aloud('u54'); U.face = 'flat'; U.eyes = null; for (const g of G) g.eyes = [120, F - 24]; if (T.mode !== 'held') T.gaze = N.head; B.gaze = N.head; yield* N.perk(); yield quiet; yield .75; yield* aloud('u115'); yield .3; N.eyes = U.head; yield quiet; n.end(); D.dir = -1; D.eyes = U.head; D.face = 'dread'; yield .7;
  // so lou put it down where she sits, and went
  U.down = 1; U.arms = { lhx: -2.6, lhy: 9, rhx: 5.6, rhy: 6.6, le: 1, re: -1 }; yield .7; U.dir = -1; yield .3; yield* U.walk(38, 13); U.arms = { lhx: -2.6, lhy: 9, rhx: 4.6, rhy: 8.4, le: 1, re: -1 }; U.eyes = [32, F - 8]; yield .3; S.carry = null; H.k = 9; H.to = [30, F - 8.2]; yield .3; Snd.fx('put', { v: .16, rate: 1.7, cut: .3 }); U.arms = { lhx: -2.6, lhy: 9, rhx: 3.4, rhy: 9, le: 1, re: -1 }; yield .5; U.eyes = null; T.face = 'sad'; Snd.set('tinny', 0, { r: .45 }); const w = U.walk(-12 - Ink.X, 15); while (U.x > -11) { yield w.next().value; eyes(...U.head); } S.side.start((function* () { yield* w; U.on = false; S.cast.splice(S.cast.indexOf(U), 1); S.folk.splice(S.folk.indexOf(U), 1); })()); yield .6; eyes(33, F - 9); yield .6; yield* aloud('u116'); D.face = 'sad'; yield quiet; yield .8; }

// a word's got paper behind it, or it wouldn't keep the rain off
function shade(j) { return [stroke([...this.at(1 - this.w / 2, 0), ...this.at(this.w / 2 - 1, 0)], { r: this.mid + 1, kind: HIDE, id: 5, land: 1, dry: 0 }), ...Word.prototype.strokes.call(this, j)]; }

// and after that
function* after(T, F, N, up) { const S = Story, D = S.me, B = S.bear, H = S.half, w = S.word, free = () => up() && !T_busy(); let t = 0; Snd.set('house', .34, { r: .5 }); N.wide = false; N.eyes = B.gaze = T.gaze = null; yield* put('i called. lou was out.', 7, 182, { size: 3.2, seed: 87, lo: 1.4, id: 'u65' }); yield quiet; yield .2; yield* put('(lou hates out.)', 61, 181.6, { size: 2.7, r: .17, seed: 88, lo: 1.4, id: 'u66' }); yield quiet; yield .4; S.hush = false; S.free = true;
  // she doesn't say anything about this one
  yield* overhead(puffy(D.x + 1.6, 117, 22, 9.8), { life: 1e9, rate: 1.9 }); D.eyes = [D.x, 118]; yield .7; D.eyes = [33, F - 9]; yield .4; if (T.mode !== 'held') T.gaze = D.head; yield .45;
  // the bear's got something for that. unless you've seen to it
  const dry = () => Yours.lines.some(({ b }) => b[0] < D.x && b[2] > D.x && b[1] > 117 && b[3] < 151), thank = () => dry() && (S.said.u117 || quip('u117')); t = 0; yield () => free() || (t += Loop.dt) > 3; if (up()) T.do((function* () { T.face = 'ok'; if (T.y < F - 1) yield* T.drop(F); yield* T.walk(D.x - 13, 36); T.pose = POSES.hand; T.gaze = [D.x, 118]; yield .45; T.gaze = B.head; })()); yield .3; if (w && !thank()) { B.do((function* () { B.sit = 0; B.arms = 'hang'; yield .15; yield* B.walk(Math.max(8, w.x - w.w / 2 - 8), 34); B.gaze = w.head; B.arms = 'poke'; })()); t = 0; yield () => free() && T.y > F - 2 && B.job.done || (t += Loop.dt) > 5; if (up() && T.y > F - 2 && Math.abs(T.x - D.x + 13) < 12 && w.mode === 'lie') { yield .15; B.arms = 'shove'; B.hop = .8; Snd.fx('slip', { v: .22, rate: .9 }); w.on = true; front(w); front(T); T.pose = POSES.brolly; T.gaze = null; S.brolly = w; w.strokes = shade; yield .2; Snd.fx('tap', { v: .4, rate: 1.1 }); B.arms = 'hang'; } }
  yield .35; thank(); T.dir_ = 1; D.eyes = T.head; D.dir = -1; D.face = 'shy'; if (T.mode !== 'held') { T.gaze = D.head; T.face = 'happy'; } yield .9;
  // no
  B.do((function* () { B.gaze = [32, F - 9]; yield* B.walk(20, 34); yield* B.drop(F); B.dir = 1; Snd.fx('sniff', { v: .3, pan: -.3 }); B.arms = 'poke'; yield .5; if (T.mode !== 'held') T.gaze = B.head; B.gaze = T.head; yield .6; B.sit = 1; B.arms = 'lap'; B.gaze = null; if (T.mode !== 'held') T.gaze = null; })()); yield .7;
  yield* put('new kid tomorrow.', 7, 188.4, { size: 3.2, seed: 91, id: 'u67' }); yield quiet; yield .25; yield* put("he's from CANADA.", 53.5, 188.2, { size: 3.2, seed: 92, r: .21, id: 'u68' }); yield quiet; yield .3;
  // he's never met one either
  if (T.mode !== 'held') { T.face = 'shock'; speak(T, 'eh?'); T.gaze = [62, 188]; if (S.brolly) { S.tip = 1; T.pose = POSES.oops; yield .5; D.face = 'huff'; D.hop = 1; } } yield .4; yield* aloud('u69'); D.eyes = null; yield quiet; yield .3; S.tip = 0; if (S.brolly) T.pose = POSES.brolly; T.gaze = null; T.face = 'happy'; D.face = 'sad'; T.idle = [0, .2]; yield .6;
  S.bed = true; S.free = false; yield* aloud('m34'); yield quiet; yield .3; Snd.fx('lamp', { v: .8 }); Snd.set('house', .45, { r: 1 }); Ink.dark = 1; T.glow = N.glow = B.glow = true; T.wink = 1.4; N.wink = 2.1; B.wink = 1.8; N.eyes = B.gaze = [50, 120]; yield 1.1; speak(T, 'night dot', GLOW); yield 1.8; T.gaze = N.head; T.wink = 9; yield .2; yield* aloud('u71'); yield quiet; yield .3; N.lid = 1; N.wink = 0; yield .5; N.wink = 0; N.lid = 1; yield 1.2;
  // and one more
  B.shut = true; T.gaze = N.eyes = [0, 150]; yield* aloud('u118'); yield quiet; yield 1.2; T.shut = true; yield .6; N.shut = true; S.over = true; yield 4.5; yield () => T.mode !== 'held'; Cover.close(); }
