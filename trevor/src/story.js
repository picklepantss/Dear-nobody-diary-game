// ---------- how a night gets told ----------
// yield 1 waits a second. yield 0 waits a frame. yield (a function) waits till it's true. yield* does something and comes back.
class Runner { start(g) { this.gen = g; this.wait = 0; this.until = null; }
  tick(dt) { if (!this.gen || this.held) return; if (this.until) { if (!this.until()) return; this.until = null; } else if (this.wait > 0) { this.wait -= dt; if (this.wait > 0) return; } let left = 6; while (left-- && this.gen) { const g = this.gen, r = g.next(); if (this.gen !== g) return; if (r.done) { this.gen = null; return; } const v = r.value; if (typeof v === 'function') { if (!v()) { this.until = v; return; } } else if (v > 0) { this.wait += v; if (this.wait > 0) return; } else { this.wait = 0; return; } } } }
const Pen = { x: 0, y: 0, px: 0, py: 0, on: false, down: false, press: 0, last: 10, at(x, y, down) { this.x = x; this.y = y; this.down = down; this.on = true; this.last = approach(this.last, y, 3, Loop.dt); }, up() { this.on = this.down = false; },
  // down is heavy, up is nearly nothing
  tick(dt) { const d = dist(this.x, this.y, this.px, this.py), v = this.on && this.down && d < 7 ? Math.min(1.5, d / Math.max(dt, .001) / 95) : 0, w = v * (.5 + .5 * clamp((this.y - this.py) / Math.max(d, .01) * .8 + .5)); this.press = approach(this.press, this.on && !this.down && d > 0 ? .03 : w * w * .9 + w * .15, w > this.press ? 46 : 30, dt); this.px = this.x; this.py = this.y; } };

// ---------- saying things ----------
// she never talks over herself, and she has to breathe. b: how long she's quiet first
const quiet = () => !Voice.now, calm = () => !Voice.now && (!Story.next || Story.hold);
function* breathe(b = .42) { yield () => calm() && Loop.t - Story.spoke >= b; }
function* tell(id, o = {}) { yield* breathe(o.b); Voice.start(id, o); }
// she says it, and when she gets to a word, something happens. { word: function* }. 'word*2' is the second time she says it. 0 is straight away. it's over when all of it is
function* talk(id, beats = {}, o = {}) { yield* breathe(o.b); Voice.start(id, o); const me = Voice.now, R = [], Q = Object.entries(beats).map(([k, f]) => [+k === 0 ? 0 : cue(id, k), f]).sort((a, b) => a[0] - b[0]);
  for (;;) { const over = Voice.now !== me, t = Loop.t - me.t0; while (Q.length && (over || Q[0][0] <= t)) { const g = Q.shift()[1](); if (g && g.next) { const r = new Runner(); r.start(g); R.push(r); } } for (const r of R) r.tick(Loop.dt); if (over && !Q.length && !R.some(r => r.gen)) return; yield 0; } }
// some things at once. it's over when they all are
function* both(...G) { const R = G.map(g => { const r = new Runner(); r.start(g); return r; }); for (;;) { for (const r of R) r.tick(Loop.dt); if (!R.some(r => r.gen)) return; yield 0; } }
// something she says because of something you did, once. only if it's still about that by the time she gets to it. Story.hold: not now
function quip(id) { const S = Story; if (S.said[id] || S.hush || S.bed) return; S.said[id] = true; if (!Voice.now && !S.hold) Voice.start(id); else S.next = [id, Loop.t]; }

// ---------- writing and drawing ----------
// she writes something. o.id: and says it at the same time, so the pen stops where she stops. o.by: she's done by the time she's said this word
function* put(s, x, y, o = {}) { const S = words(s, x, y, o), W = new Going(S, o.v), T = []; let k = 0, t = 0; for (let i = 0; i < s.length; i++) { while (k < S.length && S[k].c < i) k++; T.push(k < S.length ? W.C.T[k][0] : W.C.d); } T.push(W.C.d); if (o.id) yield* tell(o.id, { wrote: 1, b: o.b }); const t0 = Loop.t, v = Voice.now; let rate = o.rate || (o.id ? 2.3 : 1.4); if (o.by && v) rate = clamp(W.C.d / Math.max(.25, v.t0 + till(v.id, o.by) - t0), .9, 5);
  while (!W.over) { yield 0; let goal = 1e9; if (o.id) { const u = clamp(Voice.far(o.id, Loop.t - t0)) * s.length, i = Math.min(Math.floor(u), s.length - 1); if (u < s.length) goal = lerp(T[i], T[i + 1], u - i); } t = Math.min(goal, t + Loop.dt * rate); W.to(t); Pen.at(W.x, W.y, W.down); } Pen.up(); return S; }
// she draws something that stays put. stop: when to give up halfway
function* scrawl(S, rate = 1.2, stop) { const W = new Going(S.flat(), 84); let t = 0; while (!W.over) { yield 0; t += Loop.dt * rate; W.to(t); Pen.at(W.x, W.y, W.down); if (stop && stop(W.x, W.y)) { Pen.up(); return true; } } Pen.up(); return false; }
// she writes somebody's name next to them. to: the arrow
function* label(s, x, y, to, o) { yield* put(s, x, y, Object.assign({ size: 3.4, r: .2, rate: 4 }, o)); if (to) yield* scrawl(arrow(to), 3); }
// something she draws that doesn't last
function* brief(S, rate, life) { const C = clock(S, 84), g = { on: true, f: 0, t: 0, live(dt) { if (this.f >= C.d && (this.t += dt) > life) { this.on = false; Live.all.splice(Live.all.indexOf(g), 1); } }, ink() { Live.upto(S, C, this.f); } }; Live.all.push(g); while (g.f < C.d) { yield 0; g.f = Math.min(C.d, g.f + Loop.dt * rate); Pen.at(...nib(S, C, g.f)); } Pen.up(); g.f = 1e9; }
const front = T => { if (!T) return; const i = Live.all.indexOf(T); if (i >= 0) Live.all.splice(i, 1); Live.all.push(T); }, gone = T => { if (!T) return; T.on = false; for (const a of [Live.all, Story.folk, Story.cast]) { const i = a.indexOf(T); if (i >= 0) a.splice(i, 1); } };
// how she draws furniture
const WOOD = { w: .22, flick: 1.2 }, BOXY = { w: .22, flick: 0, hard: 1 }, THIN = { r: .18, w: .2, flick: 1 }, ROSE = { kind: PINK, r: .22, w: .2, flick: 1 };
const lines = (Q, o = WOOD) => Q.map(a => draw(a, o));

// ---------- the pages ----------
const PEEL = [[2, .004], [9, .012], [34, -.03], [88, -.07], [150, -.11], [215, -.14]], peel = k => { Ink.pull = k < 0 ? [0, 0, 0, 1] : k > 5 ? [0, 0, 0, 0] : [-k * k * .5, -PEEL[k][0], PEEL[k][1], 1]; };
// she turns it over. whoever was on that one goes with it, unless you've got hold of him. but: who else doesn't. write: what's already on it
function* overleaf(o = {}) { const S = Story, T = S.T, mine = T && T.mode === 'held', stay = [...(mine ? [T] : []), ...(o.but || [])]; Pen.up(); Ink.fix(stay); forget(stay); if (T && !mine) { T.stop(); T.on = false; T.mode = 'stand'; T.pose = POSES.stand; T.way = 0; T.chair = false; T.gaze = T.idle = null; } Ink.turn(); Ink.pink[0] = o.pink ? 1 : 0; if (o.write) { o.write(); Ink.settle(); } Pen.last = 10; Snd.fx('flip', { v: .5 }); for (let k = 0; k < 6; k++) { peel(k); yield .075; } peel(9); yield .1; }
// she turns back to one that's already got something on it. W writes it, all at once, before you can see
function* backleaf(W, o = {}) { const S = Story, T = S.T, mine = T && T.mode === 'held', stay = mine ? [T] : []; Pen.up(); Ink.fix(stay); forget(stay); if (T && !mine) { T.stop(); T.on = false; T.mode = 'stand'; T.pose = POSES.stand; T.gaze = T.idle = null; } Ink.flush(); Ink.swap(); Ink.clear(Ink.page); Ink.n = Ink.done = 0; Ink.pink[0] = o.pink ? 1 : 0; Ink.pull = [0, 0, 0, 0]; W(); Ink.flush(); Ink.swap(); peel(5); Snd.fx('flip', { v: .5, rate: .9 }); for (let k = 4; k >= -1; k--) { yield .075; peel(k); } yield .05; Ink.swap(); Ink.n = Ink.done = 0; peel(9); Pen.last = 10; }
const forget = stay => { Live.all = stay.slice(); Live.t = 0; const S = Story; Object.assign(S, { cast: S.cast.filter(p => stay.includes(p) || p === S.T), folk: [], zones: [], z: null, stop: null, chair: null, stare: false, girls: [], ramps: [], open: [] }); };
const inked = (...S) => { const G = S.flat(); if (G.length) new Going(G).to(1e9); };
// he was on the last one. he doesn't see what that's got to do with anything
function follows(T, x, y, o = {}) { if (T.mode === 'held') return; Object.assign(T, { on: true, f: 1e9, x, px: x, y: -4, py: -4, mode: 'stand', way: 0 }); front(T); T.do((function* () { yield* T.drop(y, { v: 60 }); if (o.then) yield* o.then(); })()); }

const Story = { main: new Runner(), side: new Runner(), later: new Runner(), on: false, over: false,
  begin(day = 0) { Live.all.length = 0; Object.assign(this, { day, folk: [], cast: [], stare: false, asking: false, land: null, on: true, over: false, T: null, M: null, N: null, D: null, stop: null, chair: null, floor: 0, zones: [], z: null, zt: 0, saw: {}, held: 0, told: day > 0, watch: false, free: false, hush: false, bed: false, hold: false, said: {}, next: null, spoke: -9, pick: null, each: null, glide: null, meet: null, poke: null, girls: [], ramps: [], open: [], heard: new Set(), mom: null, lou: null, me: null });
    Object.assign(View, { rot: 0, off: [0, 0], zoom: 1 }); Ink.pink = [0, 0]; Ink.room(); Pen.last = 10; Pen.up(); Ink.dark = 0; Voice.stop(); Caps.n = null; Ink.solid = !!day; if (NIGHTS[day][2]) NIGHTS[day][2](); this.main.held = false; this.main.start(NIGHTS[day][1]()); this.side.start(null); this.later.start(null); },
  // something on the page he can read, or get close to. face: what he makes of it. line: what she says about that, once
  zone(k, x0, y0, x1, y1, face, line, fn) { const z = { k, x0, y0, x1, y1, face, line, fn, did: false }; this.zones.push(z); return z; },
  tick(dt) { if (!this.on) return; if (Voice.now) this.spoke = Loop.t; if (this.next && !Voice.now && !this.hold) { const [id, t] = this.next; this.next = null; if (Loop.t - t < 3.4) Voice.start(id); else this.said[id] = false; } if (this.each) this.each(dt); if (this.glide) this.glide.tick(dt);
    const T = this.T; if (T && T.on && T.f > 1e8) { const held = T.mode === 'held', h = held ? T.head : Finger.near() ? [Finger.x, Finger.y] : null, z = h && !this.hush && !this.bed && this.zones.find(z => h[0] > z.x0 - 3 && h[0] < z.x1 + 3 && h[1] > z.y0 - 4 && h[1] < z.y1 + 4) || null; if (z !== this.z) { this.z = z; this.zt = 0; } else if (z) this.zt += dt; const on = z && this.zt > .3; if (on) this.saw[z.k] = true;
      if (held) { T.mask = this.hush ? 'shock' : on ? z.face : T.hung < 1.5 ? 'whee' : 'ok'; T.gaze = on ? [(z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2] : null; if (on && !z.did) { z.did = true; if (z.line) quip(z.line); if (z.fn) z.fn(); } else if (T.hung > 3.4 && !this.told && !on) { this.told = true; quip('t23'); } } }
    this.main.tick(dt); this.side.tick(dt); this.later.tick(dt); if (this.stop && this.stop.gone && !this.side.gen) this.side.start(again(this.stop)); } };
function* down(T, max = 5) { let t = 0; yield () => (t += Loop.dt) > max || T.mode !== 'held' && T.mode !== 'fall'; }
// somebody's knocked her full stop off
function* again(s) { yield .45; if (!s.lost) { s.lost = 1; yield* tell('t10'); yield 1.2; } else yield .5; if (Story.stop !== s) return; s.x = s.x0; s.y = s.y0; s.r = Math.min(1.15, s.r + .2); s.on = true; s.gone = false; Snd.fx('tap', { v: .7, rate: .8 }); yield .16; Snd.fx('tap', { v: .5, rate: .8 }); const T = Story.T; if (T && T.mode === 'stand' && dist(T.x, T.y, s.x, s.y) < 18) { T.mask = 'shock'; T.hop = 1.6; yield .12; T.hop = 0; yield .4; T.mask = null; } }

// ---------- how a night ends ----------
// the lamp goes off, and there's only their eyes. who: everybody who's still up
function lampoff(...who) { Snd.fx('lamp', { v: .8 }); Snd.set('tv', 0, { r: 9 }); Ink.dark = 1; Story.bed = true; for (const p of who) if (p) { p.glow = true; p.gaze = null; } }
function* asleep(...who) { for (const p of who) if (p) { p.shut = true; yield .35; } Story.over = true; yield 4.5; yield () => !Story.T || Story.T.mode !== 'held'; Cover.close(); }
