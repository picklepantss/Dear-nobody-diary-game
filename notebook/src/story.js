// ---------- one page, in order ----------
// yield 1 waits a second. yield 0 waits a frame. yield (a function) waits till it's true. yield* does something and comes back.
const row = n => RULE0 + (n - 1) * RULE;
const Pen = { x: 0, y: 0, px: 0, py: 0, v: 0, kind: GEL, down: false, on: false, at(x, y, down) { this.x = x; this.y = y; this.down = down; this.on = true; }, up() { this.down = false; this.on = false; },
  tick(dt) { const d = dist(this.x, this.y, this.px, this.py), v = this.on && this.down && d < 6 ? Math.min(1.5, d / Math.max(dt, .001) / 95) : 0; this.v = approach(this.v, v, 26, dt);
    // how hard it's pressing: down is heavy, up is nearly nothing. and between two letters it hardly leaves the paper
    const w = v * (.5 + .5 * clamp((this.y - this.py) / Math.max(d, .01) * .8 + .5)); this.press = approach(this.press || 0, this.on && !this.down && d > 0 ? .03 : w * w * .9 + w * .15, w > (this.press || 0) ? 46 : 30, dt); this.px = this.x; this.py = this.y; View.px = this.on ? (this.x - 50) * -.0012 + Math.sin(Loop.t * 31) * .05 * this.v : 0; View.py = this.on ? this.v * .07 : 0; } };

// move the pen along some strokes. o.id: she's saying it at the same time. o.part: ...or this much of something she's already saying
function* trace(W, s, o = {}) { const S = W.S, T = []; Pen.kind = W.kind; let k = 0; for (let i = 0; i < s.length; i++) { while (k < S.length && S[k].c < i) k++; T.push(k < S.length ? W.C.T[k][0] : W.C.d); } T.push(W.C.d);
  if (o.id) Voice.start(o.id, { wrote: 1 }); const id = o.id || o.part && o.part[0], t0 = o.part ? o.part[1] : Loop.t, a = o.part ? o.part[2] : 0, b = o.part ? o.part[3] : 1, r = rng(W.seed + 5); let t = 0, stop = 0, last = 0;
  while (!W.over) { yield 0; let goal = 1e9; if (id) { const u = clamp((Voice.far(id, Loop.t - t0) - a) / (b - a)) * s.length, i = Math.min(Math.floor(u), s.length - 1); goal = lerp(T[i], T[i + 1], u - i); if (u >= s.length) goal = 1e9; }
    if (stop > 0) { stop -= Loop.dt; Pen.at(W.x, W.y, false); continue; } t = Math.min(goal, t + Loop.dt * (o.rate || (id ? 2.3 : 1.35))); W.to(t); Pen.at(W.x, W.y, W.down); if (o.think && !W.down && W.k !== last) { last = W.k; if (s[(S[W.k] || {}).c - 1] === ' ' && r() < o.think) stop = .1 + r() * .32; } }
  Pen.up(); if (o.id) while (Voice.now && Voice.now.id === o.id) yield 0; }
// the cream pen
function* white(s, n, o = {}) { const S = write(s, o.x == null ? 6 : o.x, o.y == null ? row(n) : o.y, Object.assign({ seed: n * 3 + 1 + (o.x || 0) }, o)), W = new Writing(S, GEL, { r: o.r, dry: o.dry }); yield* trace(W, s, o); return S; }
function* scrawl(list, o = {}) { const S = list.map(a => mark(a, { wob: .12, hard: o.hard })); S.r = o.r || .235; yield* trace(new Writing(S, GEL, { v: o.v || 90 }), 'x', o); }
const cross = (x0, x1, y) => { const a = []; for (let i = 0; i < 7; i++) a.push((i & 1 ? x1 : x0) + (Math.random() - .5) * 1.2, y - .3 - i * .36 + (i & 1 ? -.5 : .3)); return [a]; };

// the black pen
class Secret { constructor(s, n, id, o = {}) { this.s = s; this.n = n; this.id = id; this.x = o.x || 7; this.y = row(n) - .3; this.S = write(s, this.x, this.y, { hand: 'fast', seed: n + 40 }); this.x1 = this.x + this.S.w; this.found = false; this.seen = 0; this.t = 0; Secret.all.push(this); }
  lit() { let c = 0; for (let i = 0; i < 5; i++) c += Light.hits(lerp(this.x, this.x1, (i + .5) / 5), this.y - 1); return c / 5; }
  *scratch(o = {}) { yield* trace(new Writing(this.S, BIC, { v: 80, dry: .1 }), this.s, Object.assign({ think: .3, rate: 1.25 }, o)); }
  // wait for the light to land on it. if it doesn't, she tips the page herself
  *find(o = {}) { let t = 0, n = 0; const wait = o.wait || 4.5; while (n < .28 && t < wait + 11) { yield 0; t += Loop.dt; n = this.lit() > .5 ? n + Loop.dt : Math.max(0, n - Loop.dt * 2); if (t > wait) Light.lend(Math.min(50, (this.x + this.x1) / 2), this.y - .8, t > wait + 6); } this.found = true; Story.last = this; yield Voice.start(this.id, { wrote: 1 }); Light.auto = null; yield o.gap == null ? .5 : o.gap; } }
Secret.all = [];
// what she does with the white pen while she waits for you
function* fidget(what) { const P = Story.cast; yield .7; if (what === 'good') { const x = P.good; yield* scrawl([[x[0], row(3) + 1.5, x[0] + 4, row(3) + 1.2, x[1], row(3) + 1.6], [x[1] + .4, row(3) + 2.5, x[0] + 5, row(3) + 2.2, x[0] + .3, row(3) + 2.6]], { rate: 1.2 }); } else if (what) yield* P[what].appear(1.5); }
function* black(s, n, id, o = {}) { if (!o.keep) { yield .25; Snd.fx('penclick', { v: .5 }); yield .3; } const q = new Secret(s, n, id, o); yield* q.scratch(); Snd.fx('tap', { v: .12, rate: 1.4 }); if (o.click !== 0) Snd.fx('penclick', { v: .28, at: .22, rate: .9 }); if (o.while) Story.side.start(fidget(o.while)); yield* q.find(o); yield () => !Story.side.gen; return q; }

// the tv, through the wall. it always laughs at the wrong time
const tv = (joke, at = 0) => { if (joke) Snd.fx(joke, { v: .30, lp: 1500, at, pan: .3, vary: 0 }); Snd.fx('laugh', { v: .34, lp: 1900, at: at + (joke && SOUNDS[joke] ? SOUNDS[joke].d + .05 : 0), pan: .3 }); };

function* thursday() { const P = Story.cast; Snd.set('house', .5, { r: .8 }); Snd.set('tv', .5, { lp: 1100, pan: .3, r: .8 });
  Light.rest = [92, 7]; yield .9; Snd.fx('cap', { v: .4 }); yield .5; yield* white('thurs. nite', 1, { x: 76, y: 12.9, size: 2.05, r: .2, rate: 1.6 }); yield .55;
  // dear mom
  Voice.start('w01', { wrote: 1 }); let t0 = Loop.t; const S = yield* white('dear mom', 1, { part: ['w01', t0, 0, .36] }); yield () => Loop.t - t0 > 1.05; yield* scrawl(cross(S.at[5] - .5, S.at[7] + 3.2, row(1) - .2), { rate: 1.9 }); yield* white('d\u2665ary,', 1, { x: S.x + S.w + 2.6, part: ['w01', t0, .4, 1], seed: 9 }); yield () => !Voice.now; yield .55;
  const G = yield* white('today was a good day.', 3, { id: 'w02' }); P.good = [G.at[12], G.at[16] - .8]; yield .35; yield* white('help', 3, { x: 65.6, size: 2.1, r: .2, rate: 1.5, seed: 4 }); yield .95; yield* P.smile.slap(); yield .5; tv(null); yield .7;
  yield* P.me.appear(1.7); yield* white('me', 3, { x: 71.4, y: 22.4, size: 2.3, rate: 1.7, seed: 3 }); yield* scrawl([[77.2, 21.6, 79.0, 21.2, 80.6, 22.2], [79.4, 23.2, 80.8, 22.3, 80.2, 20.7]], { rate: 1.3 }); yield .5;
  // now the other pen
  P.me.lit = 'hush'; Story.hint = true; yield* black('dear nobody,', 2, 'b01', { wait: 6 }); Story.hint = false; P.me.lit = 'real'; yield* black('it was not.', 4, 'b02', { keep: 1, while: 'good' }); yield .3;
  yield* white('we had pizza!! what a surprise!!', 5, { id: 'w03' }); yield* black('tuesday i wrote "i miss pizza."', 6, 'b03', { while: 'pizza' }); yield .2; yield* black('she reads the white ones.', 7, 'b04', { keep: 1, gap: .15 });
  tv('joke7'); yield (SOUNDS.joke7 ? SOUNDS.joke7.d : 1) + .55; P.me.base = 'stiff'; Snd.fx('momlaugh', { v: .5, lp: 2600, pan: .45, wet: .35, vary: 0 }); P.me.look = [1, 0]; yield 1.5; P.me.look = null; P.me.base = 'fake'; yield .4;
  // hint, hint
  Voice.start('w04', { wrote: 1 }); t0 = Loop.t; yield* white('sometimes i wish i had my own', 8, { part: ['w04', t0, 0, .82] }); yield* white('phone.', 9, { part: ['w04', t0, .82, 1] }); yield () => !Voice.now; yield .3; yield* white('a see-through one.', 9, { x: 23.5, id: 'w05' });
  yield .15; yield* P.phone.appear(1.9); yield* white('guts', 9, { x: 86.5, y: 88.6, size: 2, r: .19, rate: 1.7, seed: 8 }); yield* scrawl([[88.6, 85.6, 87.8, 83.6, 86.6, 81.6], [86.2, 83.0, 86.5, 81.5, 88, 82.2]], { rate: 1.4 }); yield .35;
  Voice.start('w06', { wrote: 1 }); t0 = Loop.t; yield* white('radio shack. by the door.', 10, { part: ['w06', t0, 0, .56] }); yield* white('$29.99', 11, { x: 50, y: row(11) + .3, size: 2.7, part: ['w06', t0, .58, 1] }); yield () => !Voice.now; yield* P.burst.appear(2); yield .2;
  yield* black('watch.', 11, 'b05'); yield .35;
  // cleveland
  yield* white('dad is still in cleveland, for work.', 12, { id: 'w07' }); yield* black('he took his fishing rods. for work.', 13, 'b06', { while: 'fish' }); yield .3;
  Snd.set('tv', .26, { r: .5 }); const H = yield* white('he called!', 14, { id: 'w08' }); yield .6; P.me.base = 'side'; yield* white("he didn't ask for me.", 14, { x: H.x + H.w + 1.9, id: 'w09', hand: 'fast', size: 2.45, r: .215, seed: 23, slant: .1 }); P.me.base = 'sad'; P.me.lit = 'sad'; yield 1.9;
  const x0 = H.x + H.w + 4.2; P.stars.forEach((s, i) => { s.x = x0 + i * 5.55; }); const gap = [.62, .5, .34, .26, .2, .17, .16, 0]; for (let i = 0; i < 8; i++) { yield* P.stars[i].slap({ v: .5 + i * .05, rate: 1 + i * .02, hit: .7 }); yield gap[i]; } P.me.base = 'stiff'; yield .8; Snd.set('tv', .5, { r: .4 }); tv(null); yield .5;
  yield* white('he says hi!', 15, { id: 'w10', rate: 3 }); P.me.base = 'fake'; P.me.lit = 'real'; yield .6;
  // mom is doing great
  yield* white('mom is doing great.', 16, { id: 'w11' }); yield* black("she runs the bathroom fan so i can't hear.", 17, 'b07', { gap: .8 }); yield* white('i sleep great. i never hear a thing.', 18, { id: 'w12' }); yield* black('i hear the fan.', 19, 'b08', { gap: .7, while: 'zzz' });
  yield* white('so nobody needs to worry about me.', 20, { id: 'w13' }); yield* P.two.appear(1.9); yield* white('fine!!', 21, { x: 70.6, y: 151.5, size: 2.2, r: .2, rate: 1.7, seed: 6 }); yield .3; P.two.lit = 'you'; yield* black("that's you.", 21, 'b09', { gap: 1 });
  // and this one's just true
  P.me.base = 'soft'; P.two.base = 'soft'; P.two.lit = 'soft'; Snd.set('tv', .3, { r: .5 }); yield .5; yield* white('i love my mom.', 22, { id: 'w14', hand: 'nice', size: 2.62, slant: .13, joins: .6, rush: 3, seed: 31, rate: 1.7 }); yield 1.4;
  // you'll look underneath. there's nothing there
  { const q = { y: row(23) - 1.3 }; let t = 0, n = 0; while (n < .4 && t < 13) { yield 0; t += Loop.dt; n = Light.hits(20, q.y) > .6 ? n + Loop.dt : 0; if (t > 5) Light.lend(30, q.y, t > 10); } } yield .25; yield Voice.start('b10', { wrote: 0 }); Light.auto = null; yield 1.1; }

function* later() { const P = Story.cast; Story.part = 'later'; Light.free = false; Light.auto = null; P.me.lit = P.two.lit = null; Snd.fx('lamp', { v: .55 }); yield .045; Light.room('off'); Light.on = .5; P.me.base = P.two.base = 'real'; yield 1.7; P.me.asleep = true; yield .35; P.two.asleep = true; yield .8;
  Snd.fx('put', { v: .4 }); yield* over(.75, k => { View.gy = 200 * k * k; }); Light.r.dark = 0; yield .9; Snd.fx('click', { v: .3, lp: 1400, pan: .3 }); Snd.set('tv', 0, { r: 9 }); yield 2; for (let i = 0; i < 4; i++) { Snd.fx('slip', { v: .16 + i * .06, lp: 700 + i * 350, pan: .5 - i * .1, wet: .15 }); yield .56; } yield .35; Snd.fx('latch', { v: .3, pan: -.4 }); yield .25; Snd.fx('door', { v: .24, pan: -.4, lp: 2600 }); yield .9;
  // somebody else's hands
  P.me.base = P.two.base = 'stiff'; P.me.asleep = P.two.asleep = false; Mom.on = true; Light.room('hall'); Light.on = 1; Light.wedge = [-34, 80, Math.PI + .16, 1]; Light.shade = [70, 150, 25, .8]; Light.x = 40; Light.y = -20; Mom.at(38, 13, 3); View.gy = 150; View.pt = -.05; Snd.fx('pull', { v: .5 }); yield* over(1.0, k => { View.gy = 150 * (1 - easeOut(k)); }); yield* over(1.1, k => { Light.wedge[0] = lerp(-34, 128, smooth(k)); }); Light.wedge[3] = 0;
  Mom.at(30, row(1) - 1.5, 2); yield 1.1; Mom.at(38, row(3) - 1.5, 1.4); yield 1.2; yield* Mom.slip(4, 1.3, true); Mom.at(44, row(5) - 1.5, 2); yield 1.1; Snd.fx('momhm', { v: .3, wet: .1, vary: 0 }); yield .9;
  Mom.at(44, row(8) - 1.5, 2.6); yield 1.1; Mom.at(34, row(10) - 1.5, 2); yield .35; Voice.start('m01', { wet: .1 }); yield 1.6; Mom.at(58, row(10) + 3.4, 1.2); yield 2.3; yield* Mom.slip(11, 1.9);
  Mom.at(40, row(12) - 1.5, 2); yield 2.1; Mom.at(30, row(14) - 1.5, 1.6); yield 1.5;
  // she lifts a corner. then the next one
  const st = P.stars; for (let i = 0; i < 8; i++) { const s = st[i]; Mom.at(s.x - 4, row(14) - 1.5, 3); s.dir = -.6 + (i % 3) * .35; Snd.fx('peel', { v: .34, rate: .92 + i * .02 }); const d = [1.15, .8, .52, .42, .36, .32, .3, .5][i]; yield* over(d, k => { s.peel = .97 * (i ? easeOut(k) : k * k * (3 - 2 * k)); }); s.on = false; s.peel = 0; yield [.75, .25, .1, .06, .05, .05, .1, 0][i]; }
  Mom.at(44, row(14) - 1.5, 1); Mom.shake = .5; yield 1.7; yield Voice.start('m02', { wet: .12, v: 1.25 }); yield 1.5; Mom.shake = .15; for (let i = 0; i < 8; i++) { const s = st[i], r = rng(i * 13 + 5); s.rot += (r() - .5) * 2.6; s.x += (r() - .5) * 2.4; s.y += (r() - .5) * 2.2; s.on = true; s.k = 1.1; Snd.fx('tap', { v: .3, pan: s.x / 100 - .5 }); yield .07; s.k = 1; yield .2 + r() * .14; } yield .4;
  Mom.at(38, row(16) - 1.5, 1.6); yield 1.3; yield* Mom.slip(17, 2.9); Mom.at(44, row(18) - 1.5, 2.2); yield 1.2; Mom.at(48, row(20) - 1.5, 1.8); yield 1.5; Mom.at(26, row(22) - 1.6, 1.3); yield 1.6; Mom.shake = .45; Snd.fx('sniff', { v: .16, lp: 3600 }); yield 1.5;
  // oh no
  const bx = 34.2, by = row(22) - 1.1; Snd.fx('tear', { v: .8 }); Light.bead = [bx, by, 2.9, 1]; View.bump(bx, by, .5); yield .7; for (let i = 0; i < 9; i++) { Ink.rub(bx, by, .9 + i * .16, 0, 2.7 + i * .17, .34, 1); yield .1; } Voice.start('m03', { wet: .1, v: 1.3 }); yield .55; Light.bead[3] = 0; Snd.fx('dab', { v: .6 }); let dx = bx, dy = by; for (const [tx, ty, d] of [[36.6, by + .4, .1], [33.2, by - .3, .1], [38.0, by + .5, .1], [34.4, by, .08], [47.5, by - .9, .26]]) { const n = Math.ceil(d / .016), ax = dx, ay = dy; for (let i = 1; i <= n; i++) { const X = lerp(ax, tx, i / n), Y = lerp(ay, ty, i / n); Ink.rub(X, Y, X - dx, Y - dy, 2.5, .8, 0); dx = X; dy = Y; yield 0; } } Mom.shake = .7; yield 1.9;
  Snd.fx('put', { v: .4 }); Light.on = 0; yield* over(.55, k => { Light.r.dark = 1 - k; View.gy = 60 * k * k; }); Mom.on = false; Mom.shake = 0; yield .5; Snd.fx('door', { v: .2, pan: -.4, lp: 2200 }); yield .8; for (let i = 0; i < 4; i++) { Snd.fx('slip', { v: .3 - i * .055, lp: 1700 - i * 330, pan: -.2 + i * .15, wet: .15 }); yield .42; } yield .5; Snd.fx('switch', { v: .5, lp: 1500, pan: .35 }); Snd.set('fan', .5, { r: 1.6, rate: 1, pan: .35, lp: 1500 }); yield 1.4;
  // so, no. she doesn't sleep great
  Light.room('off'); Light.on = 0; Light.shade[3] = 0; View.gy = 0; View.pt = 0; P.me.base = 'side'; P.two.base = 'sit'; P.two.snapTo = true; yield* over(1.6, k => { Light.r.dark = k; }); yield 4.6; }

function* friday() { const P = Story.cast; Story.part = 'friday'; yield* over(1.4, k => { Light.r.dark = 1 - k; }); Snd.set('fan', 0, { r: 1.2 }); Snd.set('house', .16, { r: 1 }); yield 1.0; Snd.set('birds', .5, { r: .8, lp: 5200, pan: -.4 }); P.me.base = 'real'; P.two.base = 'real'; Light.free = true; Light.rest = [90, 9]; Light.x = 90; Light.y = 9;
  Light.room('day'); Light.r.dark = 0; yield* over(1.8, k => { Light.r.dark = smooth(k); Light.on = k; }); Snd.fx('tink', { v: .16, lp: 1800, pan: .5, wet: .5 }); yield .9; P.two.base = 'side'; yield 1.0; P.me.base = 'soft'; P.two.base = 'sad'; yield 1.6; Snd.fx('mug', { v: .13, lp: 1700, pan: .5, wet: .5 }); P.two.base = 'soft'; yield .8;
  Snd.fx('cap', { v: .4 }); yield .5; Voice.start('w15', { wrote: 1 }); const t0 = Loop.t; const F = yield* white('fri.', 24, { size: 2.5, part: ['w15', t0, 0, .2] }); yield* white('oops! i spilled water on this.', 24, { x: F.x + F.w + 2.2, size: 2.62, part: ['w15', t0, .2, 1] }); yield () => !Voice.now; yield .25; yield* P.glass.appear(1.8); yield* scrawl([[57.4, 159.6, 54, 159.9, 50.2, 158.4], [52.2, 160.4, 50.0, 158.3, 52.4, 157.2]], { rate: 1.3 }); yield* white('water', 23, { x: 51.6, y: 154.9, size: 2.1, r: .2, rate: 1.7, seed: 5 }); P.me.base = 'fake'; P.two.base = 'fake2'; P.me.lit = 'soft'; P.two.lit = 'soft'; yield .9;
  Voice.start('m04', { lp: 2300, wet: .5, pan: .45, v: .9 }); yield .5; P.me.base = P.two.base = 'stiff'; P.me.look = P.two.look = [1, .4]; yield 3.6; P.phone.ring = 1; Snd.fx('ring', { v: .06, vary: 0 }); yield .75; P.phone.ring = 0; P.me.look = P.two.look = null; yield .5;
  P.me.lit = P.two.lit = 'grin'; yield* black('batteries.', 25, 'b11', { gap: .1 }); P.me.base = P.two.base = 'grin'; Snd.set('birds', .3, { r: 1 }); yield .5; Snd.fx('guitar', { v: .5, vary: 0 }); Story.free = true; yield 1.2; P.phone.ring = 1; Snd.fx('ring', { v: .05, vary: 0 }); yield .75; P.phone.ring = 0; }

function* over(d, fn) { let t = 0; while (t < d) { yield 0; t += Loop.dt; fn(clamp(t / d)); } }
const easeOut = t => 1 - (1 - clamp(t)) ** 3;

// ---------- mom. a shadow, a bit of hall light, and she's holding it differently ----------
const Mom = { on: false, x: 40, y: 10, r: 2, shake: 0, risk: 0, at(x, y, r = 2) { this.x = x; this.y = y; this.r = r; },
  // the light slides onto something it shouldn't. you can move it. if you don't, a bed creaks
  *slip(n, hold, brief) { const q = Secret.all.find(s => s.n === n); if (!q) return; const ox = this.x, oy = this.y; this.at(lerp(q.x, q.x1, .5), q.y - .8, 1.7); let t = 0, bad = 0; while (t < hold) { yield 0; t += Loop.dt; if (q.lit() > .5) bad += Loop.dt; } if (!brief && bad > hold * .5) { Voice.start('m05', { wet: .1 }); Light.lean = 1; yield .75; Snd.fx('put', { v: .22, rate: 1.5, cut: .5 }); yield .3; Light.lean = 0; this.at(ox + 14, oy - 3, 9); yield .9; } } };

// ---------- who's on the page, and running it ----------
class Runner { start(g) { this.gen = g; this.wait = 0; this.until = null; }
  tick(dt) { if (!this.gen) return; if (this.until) { if (!this.until()) return; this.until = null; } else if (this.wait > 0) { this.wait -= dt; if (this.wait > 0) return; } let left = 6; while (left--) { const r = this.gen.next(); if (r.done) { this.gen = null; return; } const v = r.value; if (typeof v === 'function') { if (!v()) { this.until = v; return; } } else if (v > 0) { this.wait += v; if (this.wait > 0) return; } else { this.wait = 0; return; } } } }
const Story = { main: new Runner(), side: new Runner(), part: '', free: false, cast: null, last: null, hint: false,
  begin() { Sticker.all.length = 0; Draw.all.length = 0; Secret.all.length = 0; Ink.wipe(); Pen.up(); Mom.on = false; Mom.shake = 0; const me = new Dot(88.6, 44.6, .98), two = new Dot(89, 166.4, .62), phone = new Phone(84, 74.6, .98), burst = new Burst(57.4, 82.7, 1), glass = new Glass(69.4, 160.2, .82), pizza = new Pizza(91.4, 57.4, 1), fish = new Fish(85, 97.6, 1), zzz = new Zzz(70, 137.4, 1), stars = ['gold', 'gold', 'red', 'gold', 'blue', 'gold', 'green', 'silver'].map((c, i) => new Sticker(1, 40 + i * 5.55, row(14) - 1.4 + [.2, -.5, .4, -.2, .5, -.4, .1, -.1][i], 3.75, [.1, .7, -.3, 1.0, .35, -.6, .2, .85][i], { col: c, dir: -.6 })), smile = new Sticker(0, 69.9, row(3) - 1.2, 5.5, -.16, { dir: .7 }); two.base = 'fake2'; two.snap('fake2'); this.cast = { me, two, phone, burst, glass, pizza, fish, zzz, stars, smile }; Object.assign(Light, { free: true, rest: [92, 7], auto: null, on: 1, wedge: [0, 0, 0, 0], shade: [0, 0, 1, 0], bead: [0, 0, 1, 0], lean: 0 }); Light.room('lamp'); View.gy = 0; View.pt = 0; this.part = 'thursday'; this.free = false; this.quip = {}; this.smeared = false; this.run(function* () { yield* thursday(); yield* later(); yield* friday(); yield* Story.stay(); }()); },
  // nothing left to happen. look around as long as you like
  *stay() { let idle = 0; yield 8; while (idle < 15) { yield 0; idle = Light.held() || Voice.now ? 0 : idle + Loop.dt; } Cover.close(); },
  run(g) { this.main.start(g); this.side.gen = null; },
  tick(dt) { this.main.tick(dt); this.side.tick(dt); },
  // the drawings put on a face for mom. they don't bother for you
  react(dt) { const P = this.cast; if (!P) return; let risk = 0; if (Mom.on) for (const q of Secret.all) risk = Math.max(risk, q.lit()); Mom.risk = risk > .4 ? Math.min(1, (Mom.risk || 0) + dt * 5) : Math.max(0, (Mom.risk || 0) - dt * 2.5); for (const d of [P.me, P.two]) { if (!d.on) continue; const l = Light.hits(d.x, d.y - 15 * d.s) > .45 && Light.free; d.in = clamp((d.in || 0) + (l ? dt * 7 : -dt * 4)); const nm = Mom.on ? Mom.risk > .5 ? 'no' : d.base || 'stiff' : d.in > .5 && d.lit ? d.lit : d.base || 'fake', k = nm + (d.look || '') + (d.asleep ? 'z' : ''); if (k !== d.nk) { d.nk = k; d.to(nm, Object.assign({}, d.look ? { lx: d.look[0], ly: d.look[1], turn: d.look[0] * .5 } : null, d.asleep ? { shut: 1, brow: 0, worry: 0 } : null)); if (d.asleep) d.want.shut = 0, d.closed = true; else d.closed = false; if (d.snapTo) { d.snap(nm); d.snapTo = false; } } d.tremble = Mom.on && Mom.risk > .5 ? .35 : 0; if (d.closed) d.bk = .2; }
    for (const q of Secret.all) { q.seen = approach(q.seen, q.found ? 1 : 0, 1.5, dt); if (this.free && q.found && !Voice.now && q !== this.last) { q.t = q.lit() > .8 && Light.held() ? q.t + dt : 0; if (q.t > .55) { q.t = 0; this.last = q; Voice.start(q.id, { wrote: 1 }); } } }
    if (this.part === 'thursday' && !Voice.now) { const Q = this.quip; if (P.smile.hold && P.smile.peel > .4 && !Q.s) { Q.s = 1; Voice.start('r02'); } else if (P.stars.some(s => s.hold && s.peel > .4) && !Q.st) { Q.st = 1; Voice.start('r03'); } else if (this.smeared && !Q.w) { Q.w = 1; Voice.start('r01'); } } } };
