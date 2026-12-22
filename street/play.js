// Dear Nobody: tuesday, 7:49. you are nobody. you have one verb: touch things.
// the rule everything hangs on: when something goes wrong, people blame whoever is closest to the evidence. it can't be you.
'use strict';

// ---------- what art.js expects to find ----------
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d), pick = L => L[Math.floor(Math.random() * L.length)];
const VOICE = {}, VIBOB = [[2.4, .5, .02, 0]], cam = 0, GROUND = 0, VIEWW = 400; let S = null, A = {}, said = [];
const ckOf = a => a.ck || 0, sget = (e, k) => { const s = e && e.st && e.st[k]; return s && RT < s.until ? s : null; }, sset = (e, k, d) => { (e.st = e.st || {})[k] = { until: RT + d }; }, out = a => !!a;
function drawPerson2(a) { drawWho(a); }
const CAST2 = { vi: drawVi, jess: drawJess2, leo: drawLeo2, kow: drawKow2 }; for (const k in LK2) if (LOOK[k]) Object.assign(LOOK[k], { leg: LK2[k].leg, tor: LK2[k].tor, head: LK2[k].r, sh: LK2[k].sh, hip: LK2[k].hip });

// ---------- the page: one fixed drawing. lawn on top, pavement under it, road at the bottom ----------
let LAWN = 0, PAVE = 0, ROAD = 0, WALLY = 0, X0 = 0, SW = 400, WIDE = false, NX = 34, NW = 336, BODY = 1;
function fit() {
  const h = Math.max(200, H - SAFE.t - SAFE.b), r = W / h;
  if (r < .75) { PW = 400; PH = 400 / r; WIDE = false; } else { PH = 680; PW = Math.min(1500, 680 * r); WIDE = true; }
  SW = Math.min(PW, 600); X0 = (PW - SW) / 2; BODY = PH < 740 ? .92 : 1;
  PAVE = PH - (PH > 760 ? 146 : 122); ROAD = PAVE + (PH > 760 ? 112 : 92); LAWN = PAVE - (PH > 760 ? 208 : 176); WALLY = PAVE - 38;
  if (WIDE && X0 > 230) { NX = 36; NW = X0 - 70; } else { NX = 34; NW = PW - 64; }
  LAY = { s: W / PW, x: 0, y: SAFE.t }; BG.key = null;
}
const U = u => X0 + u * SW / 400; // a place on the street, 0 to 400
const P = { get vi() { return U(74); }, get can() { return U(132); }, get w0() { return U(34); }, get w1() { return U(166); }, get mark() { return U(214); }, get jh() { return U(12); }, get jwin() { return U(12) + 46; }, get jbell() { return U(12) + 74; }, get jdoor() { return U(12) + 94; }, get bell2() { return U(352); }, get kdoor() { return U(352) + 24; }, get l0() { return U(172); }, get l1() { return U(340); }, get tap() { return U(12) + 130; } };
const lineY = x => LAWN - 96 * BODY + 7 * Math.sin(Math.PI * clamp((x - P.l0) / (P.l1 - P.l0), 0, 1));

// ---------- things ----------
// w,h: size. m: weight. b: bounce. snd: what it's made of. x,y is the middle of its bottom edge.
const KIND = {
  can: { w: 13, h: 17, m: .5, b: .45, snd: 'tin', roll: 1, name: 'the can' }, ball: { w: 15, h: 15, m: .45, b: .74, snd: 'ball', roll: 1, name: 'a ball' },
  gnome: { w: 17, h: 34, m: 1.3, b: .22, snd: 'clay', name: 'the gnome', own: 'GERALD' }, bucket: { w: 26, h: 25, m: 1.4, b: .2, snd: 'pail', name: 'the bucket', own: 'MY BUCKET' },
  sheet: { w: 58, h: 50, m: .55, b: 0, snd: 'cloth', cloth: 1, name: 'a bedsheet', own: 'MY GOOD SHEET' }, bloom: { w: 36, h: 28, m: .4, b: 0, snd: 'cloth', cloth: 1, name: 'her bloomers', own: 'MY UNMENTIONABLES' },
  sock: { w: 13, h: 25, m: .3, b: 0, snd: 'cloth', soft: 1, name: 'a sock', own: 'MY SOCK' },
  shoe: { w: 24, h: 13, m: .8, b: .28, snd: 'thud', name: "jess's shoe" }, brush: { w: 26, h: 8, m: .5, b: .35, snd: 'wood', name: "jess's hairbrush" }, toast: { w: 17, h: 16, m: .3, b: .1, snd: 'thud', name: 'the toast' },
  board: { w: 46, h: 10, m: .9, b: .25, snd: 'wood', wheels: 1, name: "leo's board" }, pen: { w: 18, h: 4, m: .25, b: .3, snd: 'tick', name: 'my pen' }
};
let bods = [], pud = [], dust = [], drops = [], timers = [], birds = [], NB = null, G = 1500;
function mk(k, x, y, o) { const b = Object.assign({ k, x, y, vx: 0, vy: 0, rot: 0, av: 0, px: x, py: y, on: null, held: false, by: null, wig: -9, moved: 0, seed: strHash(k) % 900 }, KIND[k], o || {}); bods.push(b); return b; }
const get = k => bods.find(b => b.k === k), free = b => !b.held && !b.by && !b.pin && !b.inHand && !b.ride;
const planesAt = x => { const p = [LAWN, PAVE, ROAD]; if (x > P.w0 && x < P.w1) p.push(WALLY); return p; };
const under = (x, y) => Math.min(...planesAt(x).filter(p => p >= y - 2), PH + 40);
function later(t, fn) { timers.push({ at: RT + t, fn }); }

// ---------- sounds: each thing sounds like what it's made of. harder is louder ----------
function thud(b, v) {
  const k = clamp(v / 900, .06, 1), a = Snd.a; if (a && Snd.on && RT - (b.sT || -1) > .05) {
    b.sT = RT; const t = a.currentTime, r = 1 + (Math.random() - .5) * .12;
    switch (b.snd) {
      case 'tin': Snd.noise(.05, .16 * k, 3200, 1.2); for (const f of [1180, 1870, 2930]) Snd.tone(f * r, .1 + .22 * k, 'triangle', .035 * k, f * r * .985, t); break;
      case 'pail': Snd.noise(.07, .16 * k, 1500, .8); for (const f of [310, 742, 1310]) Snd.tone(f * r, .3 + .3 * k, 'triangle', .06 * k, f * r * .97, t); break;
      case 'clay': Snd.noise(.04, .14 * k, 2100, 2); Snd.tone(520 * r, .09, 'sine', .11 * k, 380, t); break;
      case 'wood': Snd.noise(.05, .2 * k, 900, 1.4); Snd.tone(190 * r, .1, 'triangle', .14 * k, 120, t); break;
      case 'ball': Snd.tone(150 * r, .15, 'sine', .22 * k, 330, t); break;
      case 'cloth': Snd.noise(.16, .05, 700, .5); break;
      case 'tick': Snd.noise(.02, .08, 4200, 2); break;
      default: Snd.noise(.07, .16 * k, 380, .8); Snd.tone(110 * r, .1, 'sine', .14 * k, 60, t);
    }
  }
  if (v > 260 && b.snd !== 'cloth') noiseAt(b.x, b.y, v);
}
const SFX = {
  grab() { Snd.noise(.035, .05, 3600, 1.5); Snd.tone(420, .07, 'triangle', .035, 620); }, swish(v) { Snd.noise(.16, .05 * clamp(v / 900, 0, 1), 1200 + v, .6); },
  bell() { const t = Snd.a ? Snd.a.currentTime : 0; Snd.tone(784, .7, 'sine', .12, 0, t); Snd.tone(1568, .4, 'sine', .03, 0, t); Snd.tone(622, .9, 'sine', .12, 0, t + .32); },
  splash() { Snd.noise(.4, .16, 1100, .5); Snd.noise(.25, .1, 2600, .7); Snd.tone(520, .16, 'sine', .05, 180); }, drip() { Snd.tone(900, .08, 'sine', .05, 1500); },
  knock() { Snd.noise(.03, .2, 700, 1.4); Snd.tone(210, .08, 'triangle', .16, 150); }, yap() { Snd.tone(620, .09, 'sawtooth', .05, 340); Snd.noise(.07, .07, 1500, 1); },
  tweet() { const t = Snd.a ? Snd.a.currentTime : 0; for (let i = 0; i < 3; i++) Snd.tone(2300 + Math.random() * 900, .07, 'sine', .02, 3400, t + i * .08); }, crash() { Snd.noise(.5, .16, 500, .4); Snd.noise(.3, .1, 2400, .6); Snd.tone(90, .3, 'sine', .15, 45); },
  tada() { const t = Snd.a ? Snd.a.currentTime : 0;[64, 67, 71, 76].forEach((n, i) => Snd.a && Snd.on && Snd.pluck(440 * Math.pow(2, (n - 69) / 12), t + i * .07, .16, 2)); }
};
const sfx = (n, v) => { if (Snd.a && Snd.on) SFX[n](v); };
const ROLL = { g: null }; // the wheels. you hear leo before you look at him
function rollSound(v, x) {
  const a = Snd.a; if (!a) return;
  if (!ROLL.g) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = Snd.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .9; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(Snd.m); s.start(); ROLL.g = g; ROLL.f = f; }
  ROLL.g.gain.setTargetAtTime(clamp(v / 220, 0, 1) * .075, a.currentTime, .05); ROLL.f.frequency.setTargetAtTime(300 + v * 1.2, a.currentTime, .08);
}
function babble(id, s) { if (!Snd.a || !Snd.on) return; const [f, sp] = BAB[id] || [480, .8], t0 = Snd.a.currentTime, n = Math.min(12, Math.ceil(s.length / 4)); for (let i = 0; i < n; i++) Snd.tone(f * (.85 + ((strHash(s) >> i) & 7) / 20), .05, 'triangle', .022, 0, t0 + i * .075 / sp); }
BAB.kow = [360, .9];

// ---------- the diary: she writes at the top of the page. only she does. ----------
const D = { cur: null, q: [], old: [], used: {} };
function wrap(s, sz, w) { const o = []; let c = ''; for (const q of s.split(' ')) { const t = c ? c + ' ' + q : q; if (c && Hand.width(ctxMain, t, sz) > w) { o.push(c); c = q; } else c = t; } if (c) o.push(c); return o; }
function write(s, o) { o = o || {}; const e = { s, pri: o.pri || 1, hold: o.hold || 0, at: RT }; if (o.pri >= 5) D.q = D.q.filter(q => q.pri >= 5); else if (S.mode !== 'play' && !o.force) return; if (D.q.length > 1 && e.pri < 3) return;
  if (e.pri >= 2 && !o.intro) { D.q = D.q.filter(q => q.pri >= 3 && !q.intro); if (D.cur && D.cur.pri <= e.pri) D.cur.rush = true; } e.intro = o.intro; D.q.push(e); }
function jot(key, L, o) { // she only remarks on a thing the first time (or the first few times, if there's a list)
  const n = D.used[key] || 0; if (Array.isArray(L) ? n >= L.length : n) return; D.used[key] = n + 1; write(Array.isArray(L) ? L[n] : L, o);
}
function stepDiary(dt) {
  const c = D.cur, pen = get('pen'), has = pen && pen.inHand;
  if (c) {
    if (has || c.n >= c.len) c.n = Math.min(c.len, c.n + dt * (c.rush ? 75 : 29)); if (c.n >= c.len && !c.done) c.done = RT;
    if (has && c.n < c.len && Math.floor(c.n / 2) !== c.sk) { c.sk = Math.floor(c.n / 2); if (Snd.on) Snd.noise(.03, .014, 3900, 2); }
    if (c.done && RT - c.done > (c.rush ? .7 : D.q.length ? 1.5 : 3.4) + c.hold + c.len * (c.rush ? .008 : .018)) { c.out = RT; D.old = [c]; D.cur = null; }
  } else if (D.q.length && has && !(D.old[0] && RT - D.old[0].out < .35)) { D.q.sort((a, b) => b.pri - a.pri || a.at - b.at); const e = D.q.shift(); if (!e.intro && e.pri < 5 && RT - e.at > 8) return; e.rows = wrap(e.s, 25, NW); e.len = Hand.len(e.s); e.n = 0; D.cur = e; }
  D.old = D.old.filter(o => RT - o.out < .5);
}
function drawDiary() {
  boil('text'); Hand.write(ctx, 'tuesday', NX, 56, 25, null, { seed: 3 }); Pen.begin(12, .8).line(NX - 2, 63, NX + 62, 61, 2); Pen.draw(1, RED, 1.8);
  Hand.write(ctx, S.clock, PW - 24, 56, 19, null, { seed: 4, col: DIM, align: 'right' });
  for (const e of [...D.old, D.cur]) if (e) { let n = Math.floor(e.n), y = 98; const al = e.out ? 1 - (RT - e.out) / .5 : 1; for (const r of e.rows) { const l = Hand.len(r); if (n > 0) Hand.write(ctx, r, NX, y, 25, n, { alpha: al, seed: strHash(r) }); n -= l + 1; y += 30; } }
  for (const s of S.doodle) { Pen.begin(s.seed, .4).pts(s.p); Pen.draw(1, VIRED, 2.6, RT - s.t > 7 ? .5 : 1); }
}

// ---------- talking ----------
function say(a, s, dur) { if (!a) return; said = said.filter(q => q.a !== a); said.push({ a, s, t0: RT, until: RT + (dur || 1.1 + s.length * .062) }); if (a.id !== 'dog') babble(a.id, s); }
const headY = a => a.y - (a.hy || 0) - charH(a);
function drawSaid() {
  said = said.filter(q => RT < q.until); boil('text'); const box = [];
  for (const q of said) {
    const a = q.a, big = q.s === q.s.toUpperCase() && /[A-Z]{2}/.test(q.s), sz = big ? 22 : S.mode === 'test' ? 28 : 24, w = Math.min(WIDE ? 280 : S.mode === 'test' ? 300 : 230, PW - 30), LH = sz + 2, rows = wrap(q.s, sz, w), ww = Math.max(...rows.map(r => Hand.width(ctx, r, sz)));
    const inWin = a.win > 0; let x = clamp(inWin ? P.jh + 134 + ww / 2 : a.x + a.f * 14, ww / 2 + 12, PW - ww / 2 - 12), y = inWin ? a.win + 24 : (a.win ? a.win : headY(a) - (a.hat ? a.hat.h : 0)) - 13 - (rows.length - 1) * LH;
    for (const b of box) if (Math.abs(x - b.x) < (ww + b.w) / 2 + 8 && y < b.y1 + 6 && y + rows.length * LH > b.y0) y = b.y0 - rows.length * LH - 2;
    box.push({ x, w: ww, y0: y - 18, y1: y + (rows.length - 1) * LH + 4 });
    const al = clamp((q.until - RT) * 5, 0, 1); let n = Math.floor((RT - q.t0) * 42);
    rows.forEach((r, i) => { const yy = y + i * LH; ctx.globalAlpha = .5 * al; ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(x, yy - 7, Hand.width(ctx, r, sz) / 2 + 13, 16, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; if (n > 0) Hand.write(ctx, r, x - Hand.width(ctx, r, sz) / 2, yy, sz, n, { alpha: al, seed: strHash(r), col: INK }); n -= Hand.len(r); });
  }
}

// ---------- people: each one is a little script that can be interrupted ----------
function run(a, g) { a.run = g; a.w = 0; a.cond = null; a.goal = null; a.moving = a.running = false; a.ck = 0; }
function* go(a, x, sp) { a.goal = x; a.sp = sp || 62; yield () => a.goal == null; }
function stepRun(a, dt) {
  if (a.goal != null) { const d = a.goal - a.x, s = a.sp * dt; if (Math.abs(d) <= s) { a.x = a.goal; a.goal = null; a.moving = false; } else { a.f = Math.sign(d); a.x += a.f * s; a.moving = true; a.running = a.sp > 110; a.ph += dt * (a.sp > 110 ? 13 : 7.5); if (Math.sin(a.ph) * Math.sin(a.ph - dt * 9) < 0 && Snd.on) Snd.noise(.03, .012, 500, .8); } }
  if (a.w > 0) { a.w -= dt; return; } if (a.cond) { if (!a.cond()) return; a.cond = null; }
  if (!a.run) a.run = a.loop(); const r = a.run.next(); if (r.done) { a.run = null; return; } if (typeof r.value === 'function') a.cond = r.value; else a.w = r.value || 0;
}
const handOf = a => { const s = scaleOf(a); return [a.x + a.f * 12 * s, a.y - (a.hy || 0) - charH(a) * (a.sit ? .28 : .46)]; };
function log(what, o) { S.log.push(Object.assign({ t: RT, what }, o || {})); }
const seen = what => S.log.filter(e => e.what === what).length;
function odd(n) { S.odd += n; }

// who gets the blame for a thing lying here: the closest person. that's the whole trick.
function closest(b, not) {
  if (b.by && b.by !== not) return b.by; let best = null, bd = 150;
  for (const a of [A.vi, A.leo, A.dog, A.jess]) { if (a === not || !a || a.off || (a === A.jess && !a.open)) continue; const d = Math.hypot(a.x - b.x, (a === A.jess ? a.win + 30 : a.y - 40) - b.y); if (d < bd) { bd = d; best = a; } }
  return best;
}
const home = b => b.pin || (b.home && Math.abs(b.x - b.home) < 30 && Math.abs(b.y - LAWN) < 4 && !b.held && !b.by);
const kowFree = k => !k.off && !k.hat && k.st0 !== 'stop' && RT > (k.calm || 0);
const kowSees = (k, x) => kowFree(k) && !k.back && k.f * (x - k.x) > -14;

function* kowLoop() { // she hangs it. she doesn't like how it's hanging. she hangs it again.
  const k = A.kow; k.st0 = 'chore'; k.back = false; k.anim = null;
  const lost = bods.find(b => b.own && !home(b) && free(b) && Math.abs(b.y - LAWN) < 4 && b.vy === 0);
  if (lost) { yield* kowFetch(lost); return; }
  const L = bods.filter(b => b.pin); if (!L.length) { yield 1.2; return; } const b = L[(k.n = (k.n || 0) + 1) % L.length];
  yield* go(k, b.pin - b.w / 2 - 12, 46); if (!b.pin) { anim(k, 'startle', .8); yield .5; return; }
  k.f = 1; k.back = true; anim(k, 'cheer', 2.8); k.pegs = b; yield 2.8; k.pegs = null; k.back = false; if (!b.pin) return;
  k.f = -1; anim(k, null, 0); yield 2.2; // the look
  yield* go(k, P.l0 + 26, 46); k.ck = .8; yield 1.3; k.ck = 0;
}
function* kowFetch(b) {
  const k = A.kow; k.st0 = 'fetch'; yield* go(k, b.x, 74); if (!free(b) || Math.abs(b.x - k.x) > 24) { anim(k, 'startle', .7); yield .9; return; }
  k.ck = .8; yield .5; if (!free(b)) { k.ck = 0; return; } k.ck = 0; b.by = k; b.carry = true; yield .2; yield* go(k, b.hx || b.home, 60);
  b.by = null; b.carry = false; if (b.hx) { b.pin = b.hx; b.x = b.hx; b.vx = b.vy = 0; } else { b.x = b.home; b.y = LAWN; } b.rot = 0; b.noted = false; thud(b, 120); yield .5;
}
function* kowBlame(b) {
  const k = A.kow; k.st0 = 'stop'; k.back = false; k.pegs = null; anim(k, 'startle', .9); say(k, '...?', .8); yield .8;
  k.f = b.x < k.x ? -1 : 1; yield .7;
  if (home(b)) { say(k, '...hm.'); anim(k, 'annoyed', 1.4); jot('back', 'it went back by itself. she counted it twice.', { pri: 2 }); log('back', { b: b.k }); k.calm = RT + 2; yield 1.5; return; }
  if (b.held) { while (b.held) yield () => !b.held; yield .6; }
  const w = closest(b, k); k.f = (w ? w.x : b.x) < k.x ? -1 : 1; S.blames[w ? w.id : 'none'] = (S.blames[w ? w.id : 'none'] || 0) + 1; log('blame', { who: w ? w.id : null, b: b.k }); const n = w ? S.blames[w.id] : 0;
  if (!w) { anim(k, 'cross', 2.2); say(k, 'this WIND.'); jot('wind', 'mrs. kowalski blamed the wind. must be nice, being the wind.', { pri: 3 }); yield 2; }
  else {
    anim(k, 'scold', 2.6);
    if (w === A.vi) {
      say(k, n === 1 ? 'VIOLET. THAT IS ' + b.own + '.' : n === 2 ? 'AGAIN, VIOLET?' : n === 3 ? "THAT'S IT. I'M CALLING YOUR MOTHER." : 'WITCH.', 2.4); yield 1.5;
      A.vi.f = k.x > A.vi.x ? 1 : -1; anim(A.vi, 'annoyed', 1.8); say(A.vi, ["i didn't touch it.", "i'm sitting down.", 'okay. say hi.', 'thank you.'][Math.min(3, n - 1)]);
      jot('blamed', ['i got blamed for ' + b.name + ". i've been sitting down this whole time.", "that's twice now. i don't even want " + b.name + '.', "she's calling my mom. my mom will ask what i did. i'll say nothing. it'll sound like a lie.", 'mrs. kowalski called me a witch. nobody has ever noticed me this much.'], { pri: 4 });
      if (n === 2) later(3.4, () => { if (S.mode === 'play' && A.leo.phase === 'walk') { say(A.leo, 'vi. are you a witch.'); later(1.7, () => say(A.vi, 'probably.')); } });
    } else if (w === A.leo) { say(k, 'LEONARD. ' + b.own + '.', 2.2); yield 1.3; say(A.leo, n > 1 ? 'i keep not doing this.' : 'it was like that.'); jot('leoblame', 'leo got blamed. i should say something. ~i should say something.~', { pri: 3 }); }
    else if (w === A.dog) { say(k, 'PRINCESS. BAD.', 1.8); wake(A.dog); jot('dogblame', "she's yelling at the dog. the dog did nothing. i know the feeling.", { pri: 3 }); yield 1; }
    else { say(k, 'JESSICA.', 1.6); yield .9; say(A.jess, "i'm not even OUT yet."); jot('jessblame', 'jess got in trouble from inside her own house.', { pri: 3 }); }
    yield 1.4;
  }
  b.noted = true; k.calm = RT + 1.5;
  if (home(b) || !free(b)) return; if (Math.abs(b.y - LAWN) < 4) { yield* kowFetch(b); return; }
  if (w === A.vi || w === A.leo) { if (w === A.vi || !w.phase || /walk|prep|down/.test(w.phase)) { if (toss(w, b)) { yield 1.5; if (free(b)) yield* kowFetch(b); return; } } }
  yield* go(k, clamp(b.x, U(120), U(350)), 70); k.f = 1; b.hook = k; anim(k, 'fix', 1.6); yield () => !b.hook; yield .2; if (free(b)) yield* kowFetch(b); // she has a pole for this
}
function toss(a, b) { // hand it back over the wall
  if (Math.abs(b.x - a.x) > 170 || !free(b)) return false; anim(a, 'throw', .7); const [hx, hy] = handOf(a), tx = clamp(A.kow.x + (hx < A.kow.x ? -34 : 34), U(160), U(344)), up = hy - LAWN + 46; b.x = hx; b.y = hy; b.on = null; const g = G * (b.cloth || b.soft ? .55 : 1); b.vy = -Math.sqrt(2 * g * up); const t = (-b.vy + 46 / (b.cloth ? 150 : 300) * g) / g; b.vx = (tx - hx) / t; b.fly = RT + t + .1; b.av = 3; sfx('swish', 600); return true;
}
function* kowDoor() { const k = A.kow; k.st0 = 'door'; k.back = false; say(k, 'COMING.', 1); yield* go(k, P.kdoor - 22, 112); k.f = 1; S.kopen = 1; yield .7; say(k, 'WHO IS IT.', 1.4); yield 1.3; if (S.mode === 'play') { say(A.vi, 'nobody.', 1.3); yield 1.2; say(k, 'WHO.', 1.1); yield 1.3; } S.kopen = 0; sfx('knock'); jot('ding', 'somebody rang her bell and ran. ~somebody.~ nobody ran.', { pri: 3 }); yield .3; }
function* kowGhost() { const k = A.kow; k.st0 = 'door'; k.back = false; anim(k, 'startle', 1.3); say(k, 'A GHOST.', 1.5); yield 1.1; yield* go(k, P.kdoor, 150); S.kopen = 1; k.off = true; yield .3; S.kopen = 0; sfx('knock'); yield 6; S.kopen = 1; k.off = false; k.f = -1; yield .8; S.kopen = 0; say(k, '...hm.'); yield 1; }
function* kowChase() { const k = A.kow, d = A.dog; k.st0 = 'chase'; k.back = false; say(k, 'PRINCESS. DROP IT.', 1.6); const t = RT; while (d.mouth && RT - t < 7) { k.goal = d.x; k.sp = 88; yield .15; } k.goal = null; k.moving = false; anim(k, 'sigh', 1.4); yield 1.5; }
function* stunned(a, t) { a.st0 = 'stop'; a.back = false; yield t; }

// ---------- leo: he's been learning one trick since june ----------
const RIDE = 152, LEOS = { go: ['okay watch. watch.', 'this is the one.', "that one didn't count.", 'my foot was weird.', "i wasn't ready.", "it's the wheels."], fall: ['i meant that.', "i'm fine.", 'so close.', 'did you see how close.'] };
function* leoLoop() {
  const l = A.leo, b = get('board'); l.phase = 'prep'; l.vx = 0; l.anim = null; l.hy = 0;
  if (!b.ride && !(b.inHand)) { yield* leoGetBoard(); }
  l.phase = 'walk'; yield* go(l, U(22), 74); l.f = 1; l.phase = 'prep'; yield .5; if (S.mode !== 'play') { yield 1; return; } say(l, LEOS.go[(l.n = (l.n || 0) + 1, l.n - 1) % LEOS.go.length], 1.4); yield 1.5;
  if (!b.inHand) return; b.inHand = null; b.ride = l; thud(b, 300); l.board0 = true; l.phase = 'ride'; l.vx = 40; l.jumped = false; yield () => l.phase !== 'ride' && l.phase !== 'air' && l.phase !== 'fly' && l.phase !== 'slide';
  if (l.phase === 'won') { S.landed = (S.landed || 0) + 1; anim(l, 'cheer', 2.4); sfx('tada'); log('landed'); say(l, S.landed > 1 ? 'AGAIN. DID YOU SEE.' : 'DID YOU SEE THAT.', 2); yield 2; say(A.vi, S.landed > 1 ? 'see what.' : 'no.'); jot('landed', ['he landed it. nobody saw.', 'twice. he thinks it was him.'], { pri: 4, hold: .8 }); if (S.landed === 1) later(5, () => jot('saw', "i saw. don't tell him.", { pri: 4 })); yield 1.6; b.ride = null; b.inHand = l; return; }
  yield l.phase === 'down' ? 1.4 : .5; l.anim = null; l.f = -1; if (!l.hush) say(l, LEOS.fall[l.n % 4], 1.4); l.hush = false; yield 1.1;
}
function* leoGetBoard() {
  const l = A.leo, b = get('board'); l.phase = 'walk'; let t = RT, moaned = false;
  while (!b.inHand) { if (b.held && !moaned) { moaned = true; say(l, 'hey. HEY. my board.', 1.6); anim(l, 'startle', .8); log('boardfloat'); odd(1); jot('boardfloat', "leo is chasing his board. it's winning.", { pri: 3 }); }
    l.goal = clamp(b.x, 16, PW - 16); l.sp = b.held ? 128 : 82; yield .12; if (free(b) && Math.abs(b.x - l.x) < 20 && b.y > PAVE - 8) b.inHand = l; else if (free(b) && b.y <= PAVE - 8 && Math.abs(b.x - l.x) < 24 && RT - t > 2) { l.goal = null; l.moving = false; say(l, 'uh. how.', 1.2); yield 1.4; b.y = LAWN + 4; b.vy = 40; b.x = l.x; yield .8; } }
  l.goal = null; l.moving = false; b.rot = 0; sfx('grab'); yield .3;
}
function leoFall(why, b) {
  const l = A.leo, bd = get('board'); if (l.phase === 'down') return; l.hy = Math.max(l.hy || 0, 1); l.vy = 250; l.vx = why === 'pull' ? 20 : 190; l.phase = 'fly'; l.spin = why;
  if (bd.ride) { bd.ride = null; bd.x = l.x; bd.y = ROAD; bd.vx = why === 'pull' ? bd.vx : -90; bd.vy = -160; bd.av = 6; bd.on = null; }
  say(l, 'WHOA', .6);
}
function stepLeo(dt) {
  const l = A.leo, b = get('board'), blind = l.hat && l.hat.cloth || l.hat && l.hat.k === 'bucket'; let roll = 0; l.y = ROAD; l.board = false;
  if (l.phase === 'ride') {
    l.vx = approach(l.vx, RIDE, dt * 210); l.x += l.vx * dt; l.f = 1; b.x = l.x; b.y = ROAD; roll = l.vx; l.moving = false; l.pose = 'cross'; if (blind) l.hopw = Math.sin(RT * 9);
    for (const o of bods) if (o !== b && free(o) && !o.cloth && Math.abs(o.y - ROAD) < 6 && o.x > l.x - 4 && o.x - l.x < 24) { log('trip', { b: o.k }); odd(1); o.vx = 250 / Math.sqrt(o.m + .3); o.vy = -260; o.av = 9; o.on = null; thud(o, 700); jot('trip', ['leo tripped over ' + o.name.replace(/^the /, 'a ') + ". he'd been doing so well. he hadn't.", 'leo tripped over ' + o.name + '. somebody should do something.'], { pri: 3 }); l.hush = true; later(2.6, () => say(l, 'who left ' + (o.k === 'gnome' ? 'gerald' : o.name.replace(/^jess's|^my|^the/, 'a')) + ' there.')); leoFall('trip', o); return; }
    for (const p of pud) if (p.y === ROAD && Math.abs(p.x - l.x) < p.w * .5) { l.phase = 'slide'; l.vx = 330; log('slip'); odd(1); say(l, 'WHOOOAAA', 1); sfx('splash'); splashAt(p.x, ROAD, 8); return; }
    if (blind && l.hat.cloth && !l.ghosted) { l.ghosted = true; log('ghost', { b: l.hat.k }); odd(2); say(l, 'who turned off the morning.', 1.6); jot('ghost', "there's a ghost on the road. it's wearing leo's shoes.", { pri: 4 }); if (kowFree(A.kow)) run(A.kow, kowGhost()); }
    if (!l.jumped && !blind && l.x > P.mark) { l.jumped = true; l.phase = 'air'; l.hy = 1; l.vy = 372; l.air = RT; l.hang = 0; b.ride = null; b.on = null; b.x = l.x; b.y = ROAD - 4; b.vx = l.vx + 170; b.vy = -330; b.av = 11; thud(b, 500); }
    else if (l.x > PW + 40) { sfx('crash'); l.phase = 'down'; b.ride = null; b.x = PW - 30; b.y = ROAD; b.vx = -60; leoBack(); }
  } else if (l.phase === 'air') {
    const wait_ = b.held && l.hang < 3.2 && l.vy < 60; // he'll hang there as long as you're holding his board. he can't explain it either
    if (wait_) { l.hang += dt; l.ph += dt * 22; l.moving = true; if (l.hang > .7 && !l.huh) { l.huh = true; say(l, '...?', 1.2); odd(1); jot('hang', "he's just staying up there. he hasn't noticed.", { pri: 3 }); } } else { l.moving = false; l.vy -= 640 * dt; l.hy += l.vy * dt; l.x += (l.hang ? 20 : 128) * dt; }
    if (l.hy <= 0) { l.hy = 0; l.huh = false; const got = !b.held && Math.abs(b.x - l.x) < 26 && Math.abs(b.y - ROAD) < 8 || b.held && Math.abs(b.x - l.x) < 34 && Math.abs(b.y - ROAD) < 30; if (got) { if (NB && NB.b === b) drop(); b.held = false; b.ride = l; b.rot = 0; b.vx = b.vy = b.av = 0; thud(b, 700); l.vx = 90; l.phase = 'won'; } else { kick(l, -.4); anim(l, 'dead', 1.3); sfx('crash'); l.phase = 'down'; S.falls++; jot('fall', "leo's been learning one trick since june. it's a kickflip. so far it's a fall.", { pri: 2 }); if (S.falls === 3) write('i wish he’d land it. just once. so he’d stop.', { pri: 3 }); } }
  } else if (l.phase === 'won') { l.x += l.vx * dt; l.vx = approach(l.vx, 0, dt * 60); b.x = l.x; b.y = ROAD; roll = l.vx; }
  else if (l.phase === 'fly') { l.vy -= 900 * dt; l.hy += l.vy * dt; l.x = Math.min(PW - 24, l.x + l.vx * dt); if (l.hy <= 0) { l.hy = 0; l.phase = 'down'; anim(l, 'dead', 1.6); sfx('crash'); noiseAt(l.x, ROAD, 900); poof(l.x, ROAD, 10); } }
  else if (l.phase === 'slide') { l.x += l.vx * dt; b.x = l.x; roll = 330; if (Math.floor(RT * 12) !== l.sp0) { l.sp0 = Math.floor(RT * 12); l.f *= -1; } if (l.x > PW + 50) { l.phase = 'gone'; b.ride = null; b.x = PW - 26; b.y = ROAD; b.vx = -120; b.vy = -200; b.av = 8; leoBack(true); } }
  rollSound(roll, l.x);
}
function leoBack(hedge) { const l = A.leo; l.off = true; l.x = PW + 50; later(.25, () => { sfx('crash'); noiseAt(PW, ROAD, 900); S.shake = RT; }); run(l, (function* () { l.hush = true; yield 1.9; l.off = false; l.f = -1; sset(l, 'wet', hedge ? 6 : 0); l.phase = 'walk'; yield* go(l, PW - 46, 60); say(l, "i'm fine. a hedge caught me.", 1.8); jot('slip', "i didn't know he could go that fast. neither did he.", { pri: 3 }); yield 1.6; })()); }

// ---------- jess: two minutes ----------
function* jessLoop() {
  const j = A.jess; j.open = false; yield S.jn ? 11 + Math.random() * 5 : 7; if (S.mode !== 'play') { yield 2; return; }
  const L = [['toast', 'VI. BREAKFAST.', P.vi + 4], ['shoe', 'CATCH MY SHOE.', U(196)], ['brush', 'HOLD THIS.', U(176)], [null, 'TWO MINUTES.', 0], [null, 'have you seen my other shoe.', 0], [null, 'ONE minute.', 0]], q = L[S.jn % L.length]; S.jn++;
  j.open = true; j.openT = RT; sfx('knock'); yield .5; say(j, q[1], 1.5); yield .8; if (q[0] && !get(q[0])) { anim(j, 'throw', .6); const b = mk(q[0], j.x + 14, j.win + 26, { fresh: 1, thru: 1 }), tx = q[2], ty = q[0] === 'toast' ? headY(A.vi) + 4 : PAVE, h = 30, t = (Math.sqrt(2 * G * h) + Math.sqrt(2 * G * (ty - b.y + h))) / G; b.vy = -Math.sqrt(2 * G * h); b.vx = (tx - b.x) / t; b.av = 7; b.fly = RT + t - .12; sfx('swish', 500); } else if (S.jn === 4) later(1.2, () => say(A.vi, 'you said that already.')); yield 1.6; j.open = false; sfx('knock');
}
// ---------- the dog ----------
function wake(d) { if (d.awake) { d.sleepy = RT + 9; return; } d.awake = true; d.sleepy = RT + 9; d.barkT = RT; sfx('yap'); run(d, dogRun()); log('dog'); }
function* dogLoop() { const d = A.dog; d.awake = false; yield () => d.awake; }
function* dogRun() {
  const d = A.dog; yield .5; d.barkT = RT; sfx('yap'); yield .35;
  while (RT < d.sleepy) {
    const b = bods.filter(o => free(o) && Math.abs(o.y - LAWN) < 5 && /sock|toast|shoe|ball|brush|bloom/.test(o.k)).sort((p, q) => Math.abs(p.x - d.x) - Math.abs(q.x - d.x))[0];
    if (!b) { yield* go(d, U(180 + Math.random() * 150), 70); d.barkT = RT; sfx('yap'); yield .8; continue; }
    yield* go(d, b.x, 150); if (!free(b) || Math.abs(b.x - d.x) > 20) continue;
    if (b.k === 'toast') { bods = bods.filter(o => o !== b); log('ate'); jot('ate', "princess ate jess's breakfast. good for her.", { pri: 3 }); d.barkT = 0; yield 1.4; continue; }
    b.by = d; b.carry = true; d.mouth = b; if (b.own) { b.noted = true; log('steal', { b: b.k }); jot('steal', 'princess has ' + b.name + '. she looks so happy. i look away.', { pri: 3 }); if (kowFree(A.kow)) run(A.kow, kowChase()); }
    for (let i = 0; i < 5 && d.mouth; i++) yield* go(d, i % 2 ? U(170) : U(338), 172); if (d.mouth) { d.mouth.by = null; d.mouth.carry = false; d.mouth.y = LAWN - 8; d.mouth.on = null; if (d.mouth.own) d.mouth.noted = true; d.mouth = null; } d.sleepy = Math.min(d.sleepy, RT + 2); yield .8;
  }
  yield* go(d, d.bed, 50); d.f = -1; d.awake = false;
}
// ---------- vi ----------
function* viLoop() { const v = A.vi; v.sit = 'curb'; v.x = P.vi; v.y = WALLY + 2; yield 3 + Math.random() * 3; if (S.mode === 'play' && !v.hat && !said.some(q => q.a === v)) anim(v, pick(['sigh', 'nod', 'nod', 'hair']), 1.6); }

// ---------- things happening to people ----------
function hat(a, b) {
  if (a.hat || a.off || a === A.jess) return false; b.by = a; b.carry = false; b.vx = b.vy = b.av = 0; b.rot = b.k === 'bucket' ? Math.PI : b.k === 'sock' ? 1.2 : (Math.random() - .5) * .3; a.hat = b; a.hatT = RT + (b.cloth || b.k === 'bucket' ? 4.2 : a === A.vi ? 4.4 : 2.6); thud(b, 380); kick(a, -.3); log('hat', { who: a.id, b: b.k }); if (!b.fresh) odd(1);
  if (b.k === 'bucket' && b.full) { b.full = false; soak(a); }
  if (a === A.vi) {
    const n = b.name; if (b.fresh && b.k === 'toast') jot('toast', 'jess threw me toast. i caught it. with my head.', { pri: 3 });
    else if (b.cloth) jot('visheet', "it's dark in here. it's quiet. i could stay.", { pri: 3 }); else if (b.k === 'bucket') jot('vibucket', 'bucket. fine.', { pri: 3 });
    else jot('vihat', ["there's " + n.replace(/^the /, 'a ') + ' on my head. nobody say anything.', n + '. on my head. again.', "i've started leaving it there. it's less work."], { pri: 3 });
  } else if (a === A.leo) { if (a.phase !== 'ride') say(a, b.cloth ? 'did it get late.' : b.k === 'bucket' ? 'HELLO. hello. hello.' : 'is there something on my head.', 1.6); jot('leohat', "leo's wearing " + b.name + '. he thinks he looks good. ~he does.~', { pri: 2 }); }
  else if (a === A.kow) { b.noted = true; run(a, (function* () { a.st0 = 'stop'; a.back = false; say(a, b.cloth ? 'WHO TURNED OUT THE LIGHTS.' : 'WHAT IS ON ME.', 2); anim(a, 'startle', 1); for (let i = 0; i < 4; i++) yield* go(a, clamp(a.x + (i % 2 ? 40 : -40), U(170), U(345)), 90); yield 1; })()); jot('kowhat', 'mrs. kowalski is under ' + b.name + '. it can hear us.', { pri: 3 }); }
  return true;
}
function unhat(a) { const b = a.hat; if (!b) return; a.hat = null; a.lastHat = b; b.by = null; b.fresh = 0; b.on = null; const s = a === A.vi ? 1 : a.f || 1; b.x = a.x + s * 16; b.y = headY(a) + 4; b.vx = s * (a === A.vi ? 105 : 130); b.vy = -190; b.av = 5 * s; b.fly = RT + .25; b.rot = 0; if (a.ghosted) a.ghosted = false; if (a === A.kow && b.own) b.noted = true; anim(a, 'annoyed', 1); }
function soak(a) { sset(a, 'wet', 10); sfx('splash'); splashAt(a.x, headY(a) + 10, 14); kick(a, -.3); anim(a, 'startle', 1); log('wet', { who: a.id }); odd(2);
  if (a === A.vi) jot('viwet', 'it was waterproof eyeliner. it said so.', { pri: 4 }); else if (a === A.leo) { say(a, 'is it raining. on me.'); } else if (a === A.kow) { run(a, stunned(a, 1)); later(1.1, () => { say(a, 'WHO DID THAT.', 1.8); a.f = -1; anim(a, 'scold', 2); const w = closest({ x: a.x, y: a.y }, a) || A.vi; S.blames[w.id] = (S.blames[w.id] || 0) + 1; log('blame', { who: w.id, b: 'bucket' }); }); jot('kowwet', "mrs. kowalski is wet. she's looking at the sky. now she's looking at me.", { pri: 4 }); } else if (a === A.dog) wake(a); }
function bonk(a, b, v) {
  if (RT - (a.bonkT || -9) < 1.2) return; a.bonkT = RT; thud(b, v); kick(a, -.35); b.vx *= -.35; b.vy = -160; poof(b.x, b.y, 5); log('bonk', { who: a.id, b: b.k }); odd(1);
  if (a === A.dog) { wake(a); return; } if (a === A.leo) { if (a.phase === 'ride') { a.hush = true; leoFall('trip'); } else anim(a, 'startle', .8); later(.9, () => { say(a, 'nice throw, vi.', 1.4); later(1.5, () => say(A.vi, "wasn't me.")); }); jot('leobonk', 'leo thinks i threw ' + b.name + '. he was impressed. i let him be.', { pri: 3 }); }
  else if (a === A.vi) { anim(a, 'startle', .8); later(1, () => { say(a, 'leo.', 1); later(1.2, () => say(A.leo, 'what.', 1)); }); jot('vibonk', 'ow. okay. ow.', { pri: 3 }); }
  else if (a === A.kow) { run(a, (function* () { a.st0 = 'stop'; a.back = false; anim(a, 'startle', 1); say(a, 'OW. WHO THREW THAT.', 1.8); yield 1.4; const w = closest({ x: a.x, y: a.y }, a) || A.vi; a.f = w.x < a.x ? -1 : 1; anim(a, 'scold', 2); S.blames[w.id] = (S.blames[w.id] || 0) + 1; log('blame', { who: w.id, b: b.k }); say(a, w === A.vi ? 'VIOLET.' : w === A.leo ? 'LEONARD.' : 'PRINCESS.', 1.5); if (w === A.vi) { later(1.3, () => say(A.vi, 'i have terrible aim.')); jot('aim', "she thinks i can throw that far. it's the nicest thing she's ever thought about me.", { pri: 3 }); } yield 2.2; })()); }
}
function poke(a) {
  if (!a || RT - (a.pokeT || -9) < .5) return; a.pokeT = RT; kick(a, .3); sfx('grab'); odd(1); S.w.her += a === A.vi ? 1 : 0; const n = a.pokes = (a.pokes || 0) + 1; if (S.mode !== 'play') return;
  if (a === A.vi) { say(a, ['quit it, leo.', 'leo.', '...leo is over there.', 'okay. who.'][Math.min(3, n - 1)], 1.3); if (n < 3) later(1.3, () => say(A.leo, "what. i'm over here.", 1.2)); else jot('poked', "something keeps poking me. leo has an alibi. he's lying in the road.", { pri: 4 }); }
  else if (a === A.leo) { if (a.phase !== 'ride') say(a, ['heh. ticklish.', 'cold hands.', 'okay that was weird.'][Math.min(2, n - 1)], 1.3); } else if (a === A.kow) { say(a, n > 1 ? 'I FELT THAT.' : 'hm?', 1.1); if (kowFree(a)) { a.f *= -1; } } else if (a === A.dog) wake(a); else if (a === A.jess) say(a, 'cold. window. okay.', 1.2);
}
function noiseAt(x, y, v) { const d = A.dog; if (d && !d.awake && Math.hypot(x - d.x, y - d.y) < 70 + v * .16 && Math.abs(y - LAWN) < 60) wake(d); if (v > 500) for (const b of birds) if (!b.fly && Math.random() < .7) shoo(b); }
function shoo(b) { b.fly = RT; b.dir = Math.random() < .5 ? -1 : 1; sfx('tweet'); }

// ---------- water ----------
function splashAt(x, y, n) { for (let i = 0; i < n; i++) drops.push({ x, y, vx: (Math.random() - .5) * 260, vy: -80 - Math.random() * 230, t: 0 }); }
function spill(b) { if (!b.full) return; b.full = false; sfx('splash'); const y0 = b.y - b.h, py = under(b.x, b.y - 3); splashAt(b.x, b.y - 8, 14); for (const k in A) { const a = A[k]; if (a.off || a === A.jess) continue; if (Math.abs(a.x - b.x) < 24 && headY(a) > y0 - 6 && a.y <= py + 30) { soak(a); } } const hit = pud.find(p => p.y === py && Math.abs(p.x - b.x) < 40); if (hit) { hit.g = Math.min(110, hit.g + 26); hit.t = RT; } else if (py < PH) pud.push({ x: clamp(b.x, 30, PW - 30), y: py, w: 6, g: 66, t: RT, seed: pud.length * 7 + 60 }); log('spill'); if (py === ROAD) jot('pud', "there's a puddle now. it hasn't rained since thursday.", { pri: 2 }); }
function poof(x, y, n) { for (let i = 0; i < n; i++) dust.push({ x, y, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 60, t: 0, m: .35 + Math.random() * .4, r: 1 + Math.random() * 2 }); }

// ---------- physics ----------
function stepBod(b, dt) {
  b.px = b.x; b.py = b.y;
  if (b.inHand) { const [x, y] = handOf(b.inHand), a = b.inHand; if (b.k === 'board') { b.x = a.x - a.f * 13; b.y = a.y - 24; b.rot = 1.35 * a.f; } else { b.x = x + a.f * 2; b.y = y; b.rot = -.9; } return; }
  if (b.ride) { b.rot = 0; return; }
  if (b.pin) { b.x = b.pin; b.y = lineY(b.pin) + b.h; b.rot = Math.sin(RT * 1.3 + b.seed) * .04; return; }
  if (b.by) { const a = b.by; if (b.carry) { if (a === A.dog) { b.x = a.x + a.f * 25; b.y = a.y - 8; b.rot = a.f * .5; } else { const [x, y] = handOf(a); b.x = x; b.y = y + b.h * .4; } } else { b.x = a.x + a.f * (b.cloth ? 9 : 4); b.y = b.cloth ? headY(a) + b.h * .8 - (a.phase === 'ride' ? 9 : 0) : b.k === 'bucket' ? headY(a) + 17 : headY(a) + 3; if (RT > a.hatT) unhat(a); } return; }
  if (b.hook) { b.vx = b.vy = 0; b.y -= 150 * dt; b.x = approach(b.x, b.hook.x + 24, 40 * dt); if (b.y <= LAWN - 6) { b.hook = null; b.on = null; } return; }
  if (b.held) {
    const tx = clamp(NB.x, 6, PW - 6), ty = clamp(NB.y - 16 + b.h / 2, 30, PH - 6), k = 26 / Math.sqrt(b.m + .35); const vx = (tx - b.x) * k, vy = (ty - b.y) * k; b.x += vx * dt; b.y += vy * dt; b.vx = lerp(b.vx, vx, .35); b.vy = lerp(b.vy, vy, .35);
    b.rot = lerp(b.rot, clamp(b.vx * .0011, -.9, .9), .2); b.moved += Math.hypot(vx, vy) * dt; if (Math.random() < .3) dust.push({ x: b.x + (Math.random() - .5) * b.w, y: b.y - Math.random() * b.h, vx: 0, vy: 18, t: 0, m: .6, r: 1 + Math.random() * 1.6 }); return;
  }
  if (b.on != null) { // resting, or rolling along something
    if (b.vx) { b.vx = approach(b.vx, 0, dt * (b.wheels ? 34 : b.roll ? 60 : 900)); b.x += b.vx * dt; if (b.roll) b.rot += b.vx * dt / (b.h * .5); if (b.wheels && Math.abs(b.vx) > 90) for (const k of ['leo']) { const a = A[k]; if (a.phase !== 'ride' && Math.abs(a.x - b.x) < 8 && Math.abs(a.y - b.y) < 5 && !a.off && a.phase === 'walk') bonk(a, b, 200); } }
    if (b.on === WALLY && (b.x < P.w0 || b.x > P.w1)) b.on = null; if (b.x < 10 || b.x > PW - 10) { b.x = clamp(b.x, 10, PW - 10); b.vx *= -.5; } return;
  }
  const v0 = b.vy; b.vy += G * dt * (b.cloth || b.soft ? .55 : 1); if (b.cloth) { b.vy = Math.min(b.vy, 170); if (!(b.fly > RT)) b.vx = approach(b.vx, Math.sin(RT * 3 + b.seed) * 26, dt * 420); b.rot = lerp(b.rot, Math.sin(RT * 3 + b.seed) * .25, .08); } else if (b.soft) b.vy = Math.min(b.vy, 330);
  b.x += b.vx * dt; b.y += (b.cloth ? b.vy : (v0 + b.vy) / 2) * dt; b.rot += b.av * dt; if (b.x < 10 || b.x > PW - 10) { b.x = clamp(b.x, 10, PW - 10); b.vx *= -.55; thud(b, Math.abs(b.vx)); }
  const sp = Math.hypot(b.vx, b.vy); if (!(b.fly > RT)) for (const k in A) { const a = A[k]; if (a.off || a === A.jess || a.phase === 'fly' || a.phase === 'slide' || b === a.lastHat && RT < a.hatT + 5) continue; const ty = a === A.dog ? a.y - 30 : headY(a), hx = a.x + a.f * 3;
    if (a !== A.dog && b.vy > 30 && Math.abs(b.x - hx) < (b.cloth ? 30 : 17) && (b.cloth ? b.y >= ty - 4 && b.y - b.h * .8 <= ty + 10 : b.py <= ty + 6 && b.y >= ty - 1) && b.k !== 'board' && b.k !== 'pen') { if (sp > 900 && !b.cloth) bonk(a, b, sp); else if (hat(a, b)) return; }
    else if (sp > 460 && !b.cloth && !b.soft && Math.abs(b.x - a.x) < 17 && b.y > ty + 8 && b.y - b.h < a.y) bonk(a, b, sp); }
  if (b.vy > 0) for (const p of planesAt(b.x)) if (b.py <= p + .5 && b.y >= p) {
    if (b.thru && p === LAWN) { b.thru = 0; continue; }
    b.y = p; const v = b.vy; if (b.full && v > 210) spill(b); if (v > 130 && b.b > .1 && !b.cloth) { thud(b, v); b.vy = -v * b.b; b.vx *= .72; b.av = b.vx * .04; if (v > 420) poof(b.x, p, 4); } else { if (v > 60) thud(b, v); b.vy = 0; b.on = p; b.av = 0; if (!b.roll) b.rot = b.cloth || b.soft ? 0 : Math.abs(((b.rot % TAU) + TAU) % TAU - Math.PI) < 1.1 && (b.k === 'gnome' || b.k === 'bucket') ? (b.x > PW / 2 ? 1 : -1) * Math.PI / 2 : 0; if (b.k === 'pen') later(1.6, () => { if (free(b) && !b.inHand) { b.inHand = A.vi; b.on = null; jot('penback', 'my pen left. it came back. we’re not discussing it.', { pri: 4 }); } }); for (const q of pud) if (q.y === p && Math.abs(q.x - b.x) < q.w * .6 && b.own && !b.soggy) { b.soggy = RT; sfx('drip'); } }
    break;
  }
  if (b.y > PH + 60) { b.y = ROAD; b.on = ROAD; b.vx = b.vy = 0; }
}

// ---------- you ----------
const hitB = (b, p) => { const w = b.pin || b.cloth ? b.w / 2 : Math.max(b.w / 2, 13), dx = Math.max(0, Math.abs(p.x - b.x) - w), dy = Math.max(0, Math.abs(p.y - (b.y - b.h / 2)) - Math.max(b.h / 2, 11)); return Math.hypot(dx, dy); };
function thingAt(p) { let best = null, bd = touchMode ? 17 : 11; for (const b of bods) { if (b.by && b.by === A.jess) continue; const d = hitB(b, p) + (b.w > 40 ? 3 : 0) + (b.inHand && b.k === 'board' ? 4 : 0); if (d < bd) { bd = d; best = b; } } return best; }
function whoAt(p) { for (const k of ['leo', 'vi', 'dog', 'kow', 'jess']) { const a = A[k]; if (!a || a.off) continue; if (a === A.jess) { if (a.open && Math.abs(p.x - a.x) < 28 && Math.abs(p.y - a.win - 26) < 30) return a; continue; } const h = a === A.dog ? 34 : charH(a), w = a === A.dog ? 24 : 21; if (Math.abs(p.x - a.x) < w && p.y > a.y - (a.hy || 0) - h - 4 && p.y < a.y + (a.sit ? 24 : 4)) return a; } return null; }
const SPOTS = [ // things that can't be picked up, but answer
  { at: () => [P.bell2, LAWN - 34, 15], hit() { sfx('bell'); log('bell'); odd(1); S.bellT = RT; if (kowFree(A.kow) && A.kow.st0 !== 'door') run(A.kow, kowDoor()); } },
  { at: () => [P.jbell, LAWN - 34, 13], hit() { sfx('bell'); log('jbell'); odd(1); S.jbellT = RT; const j = A.jess; if (S.mode === 'play') { run(j, (function* () { yield .5; j.open = true; say(j, 'I SAID TWO MINUTES.', 1.7); yield 1.8; say(A.vi, "that wasn't me."); yield .6; j.open = false; })()); jot('jbell', "i didn't ring it. she knows i'm out here. that's the whole arrangement.", { pri: 3 }); } } },
  { at: () => [P.tap, LAWN - 30, 15], hit() { S.tapT = RT; sfx('drip'); for (let i = 1; i < 6; i++) later(i * .22, () => sfx('drip')); later(.7, () => { const b = get('bucket'); if (b && !b.by && Math.abs(b.x - P.tap) < 26 && b.y > LAWN - 26 && b.y <= LAWN + 2 && !b.full) { b.full = true; b.rot = 0; sfx('splash'); } else { const p = pud.find(q => q.y === LAWN && Math.abs(q.x - P.tap) < 20); if (p) { p.g = Math.min(80, p.g + 14); p.t = RT; } else pud.push({ x: P.tap, y: LAWN, w: 4, g: 26, t: RT, seed: 91 }); } }); } },
  { at: () => [P.jwin, LAWN - 122, 26], hit() { sfx('knock'); const j = A.jess; if (!j.open && S.mode === 'play') run(j, (function* () { yield .4; j.open = true; say(j, "stop throwing THINGS at it.", 1.5); yield 1.2; say(A.vi, 'i have not moved.', 1.5); yield .5; j.open = false; })()); } }
];
function grab(b) {
  const was = b.pin; if (b.inHand) { const a = b.inHand; b.inHand = null; if (b.k === 'pen') { log('pen'); odd(2); anim(A.vi, 'startle', .7); } else if (a === A.leo) { say(a, 'whoa. whoa.', 1); log('boardfloat'); run(a, (function* () { a.phase = 'walk'; yield .5; })()); } }
  if (b.ride) { b.ride = null; const l = A.leo; if (l.phase === 'ride') { log('pull'); odd(1); l.hush = true; jot('pull', 'his board left without him. relatable.', { pri: 3 }); leoFall('pull'); later(2.2, () => say(l, 'it did that on PURPOSE.')); } else if (l.phase === 'won') l.phase = 'down'; }
  if (b.by) { const a = b.by; if (a.hat === b) { a.hat = null; a.ghosted = false; } if (a.mouth === b) a.mouth = null; b.by = null; b.carry = false; if (a === A.kow) { anim(a, 'startle', 1); run(a, stunned(a, 1.1)); } }
  if (b.k === 'sheet' && was) sfx('swish', 700); b.pin = 0; b.hook = null; b.on = null; b.held = true; b.vx = b.vy = b.av = 0; b.moved = 0; b.fresh = b.thru = 0; b.grabT = RT; sfx('grab'); poof(b.x, b.y - b.h / 2, 5); try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { } S.touched = RT; S.touches++;
  if (b.k === 'can') jot('can', ['the can moved. wind.', "there's no wind."], { pri: 3 });
}
function drop() {
  const q = NB; if (!q || !q.b) return; const b = q.b; NB = null; b.held = false; const v = Math.hypot(b.vx, b.vy), tapd = RT - q.t0 < .24 && q.d < 9; S.w.last = b; S.w.v = v;
  if (tapd) { knock(b); b.x = b.gx == null ? b.x : b.gx; if (b.gpin) { b.pin = b.gpin; b.vx = b.vy = 0; b.wig = RT; return; } if (b.ghand) { b.inHand = b.ghand; return; } b.vx = (Math.random() - .5) * 46; b.vy = -170 / Math.sqrt(b.m + .3); if (S.mode !== 'play') { b.vx = 0; b.vy *= .6; } return; }
  if (v > 1250) { b.vx *= 1250 / v; b.vy *= 1250 / v; } if (v > 260) { sfx('swish', v); b.av = clamp(b.vx * .014, -12, 12); if (v > 600) log('fling', { b: b.k }); } else { b.av = 0; b.vx *= .5; }
  if (b.hx && !b.by && Math.abs(b.x - b.hx) < 30 && Math.abs(b.y - b.h - lineY(b.hx)) < 26) { b.pin = b.hx; b.noted = false; return; } // you can put it back. nobody will ever know
  if (b.k !== 'pen' && b.k !== 'board') for (const k of ['vi', 'leo', 'kow']) { const a = A[k]; if (!a.off && !a.hat && Math.abs(b.x - a.x) < (b.cloth ? 26 : 18) && Math.abs(b.y - headY(a)) < (b.cloth ? 48 : 24) && v < 420) { hat(a, b); return; } }
  if (b.full && v > 380) spill(b);
}
function knock(b) { S.w.knock.push(RT); S.w.on = b || null; if (b) thud(b, 420); else sfx('knock'); }
function down(p) {
  S.lastIn = RT; if (NB) return; const b = thingAt(p), a = whoAt(p);
  if (b && !(a && hitB(b, p) > 6 && !b.by)) { NB = { b, x: p.x, y: p.y, sx: p.x, sy: p.y, d: 0, t0: RT }; b.gx = b.pin || b.inHand || b.ride ? null : b.x; b.gpin = b.pin; b.ghand = b.inHand; grab(b); return; }
  if (a) { poke(a); poof(p.x, p.y, 6); return; } for (const s of SPOTS) { const [x, y, r] = s.at(); if (Math.hypot(p.x - x, p.y - y) < r + (touchMode ? 8 : 2)) { S.touches++; S.touched = RT; s.hit(); poof(p.x, p.y, 5); return; } }
  for (const q of birds) if (!q.fly && Math.hypot(p.x - q.x, p.y - q.y + 8) < 22) { shoo(q); log('birds'); jot('birds', 'the birds know something.', { pri: 2 }); return; }
  if (A.basket && 0) return; poof(p.x, p.y, 9); if (S.mode === 'test') knock(null); else if (Snd.on) Snd.noise(.05, .05, 2600, 1.2); NB = { x: p.x, y: p.y, t0: RT, d: 0 };
}
function move(p) {
  if (!NB) return; NB.d += Math.hypot(p.x - NB.x, p.y - NB.y); const ox = NB.x, oy = NB.y; NB.x = p.x; NB.y = p.y; const b = NB.b;
  if (!b) { if (Math.random() < .5) poof(p.x, p.y, 1); return; }
  if (b.k === 'pen' && p.y < LAWN - 215 && p.y > 66) { const q = S.stroke; if (!q || RT - q.t > .25) { S.stroke = { p: [ox, oy, p.x, p.y], seed: S.doodle.length * 13 + 5, t: RT }; S.doodle.push(S.stroke); if (S.doodle.length === 1) { log('doodle'); odd(3); later(3.5, () => jot('doodle', "that's my handwriting. i didn't write that. ...it's not bad.", { pri: 5 })); } } else { const n = q.p.length; if (Math.hypot(p.x - q.p[n - 2], p.y - q.p[n - 1]) > 4 && n < 700) { q.p.push(p.x, p.y); if (Snd.on && Math.random() < .5) Snd.noise(.03, .025, 3900, 2); } q.t = RT; } }
}

// ---------- what people notice ----------
function notice(dt) {
  const b = NB && NB.b, v = A.vi, k = A.kow;
  if (b && RT - b.grabT > .3) { v.lookAt = { x: b.x, until: RT + .2 }; if (!v.sit || S.mode !== 'play') { } else if (Math.abs(b.x - v.x) > 40) v.f = b.x > v.x ? 1 : -1;
    if (RT - b.grabT > 1.8 && Math.hypot(b.x - v.x, b.y - v.y) < 260 && !v.hat && b.k !== 'pen') jot('float', ["there's " + b.name.replace(/^the /, 'a ') + " in the air. i'm not going to make a thing of it.", 'things are floating. i had a normal breakfast.'], { pri: 3 });
    if (kowSees(k, b.x) && RT - b.grabT > .7 && Math.hypot(b.x - k.x, b.y - k.y + 50) < 190 && RT > (k.gaped || 0)) { k.gaped = RT + 14; k.calm = RT + 3; b.noted = false; log('gape', { b: b.k }); run(k, (function* () { k.st0 = 'stop'; k.back = false; k.f = b.x < k.x ? -1 : 1; anim(k, 'o', 1.6); yield 1.4; say(k, pick(['...my pills.', 'no. no.', "i didn't see that."]), 1.5); k.f *= -1; anim(k, 'embar', 1.4); yield 1.8; })()); jot('gape', 'mrs. kowalski saw it too. we have agreed not to have seen it.', { pri: 3 }); } }
  if (S.mode === 'play' && k.st0 !== 'door' && kowFree(k)) for (const o of bods) if (o.own && !o.noted && !o.held && !home(o) && (o.on != null || o.by && !o.carry) && (kowSees(k, o.x) && Math.abs(o.x - k.x) < 330 || k.st0 === 'chore' && !k.back && kowSees(k, o.hx || o.home))) { o.noted = true; run(k, kowBlame(o)); break; }
  for (const o of bods) if (o.own && home(o)) o.noted = false;
}

// ---------- 7:58. she asks ----------
const W0 = () => ({ knock: [], her: 0, last: null, v: 0, holdT: 0, max: 0, t0: RT });
function* listen(can, dur) { // what did you do? every answer is an answer
  S.w = W0(); const w = S.w, t = RT, c0 = [can.x, can.y];
  while (RT - t < dur) {
    yield 0; const other = NB && NB.b && NB.b !== can ? NB.b : null; if (can.held) { w.holdT += 1 / 60; w.max = Math.max(w.max, Math.hypot(can.vx, can.vy)); if (w.holdT > 1.3 && w.max < 520) return 'slow'; continue; }
    if (can.by === A.vi) return 'head'; if (w.holdT > .1 && can.on === WALLY) return w.holdT > .25 ? 'back' : 'tap'; if (can.on != null && can.on !== WALLY) return w.v > 640 ? 'fling' : 'off'; if (can.by) return 'off';
    if (w.her) return 'her'; if (other && RT - other.grabT > .5) { w.o = other; return 'other'; } if (w.knock.length && RT - w.knock[w.knock.length - 1] > .9 && can.on === WALLY) return 'tap';
  } return 'none';
}
function* knocks(dur) { S.w = W0(); const w = S.w, t = RT; while (RT - t < dur || w.knock.length && RT - w.knock[w.knock.length - 1] < 1.2) { yield 0; if (w.knock.length && RT - w.knock[w.knock.length - 1] > 1.15) break; } return w.knock.length; }
function* tell(s, t) { const v = A.vi; say(v, s, (t || 1 + s.length * .06) + .3); yield t || 1 + s.length * .06; }
function* setCan() { // she puts the can back on the wall
  const v = A.vi, c = get('can'); if (c.held) { yield () => !c.held || RT % 7 < .02; if (c.held) { yield* tell('put it down.'); yield () => !c.held; } yield () => free(c) ? c.on != null : true; }
  if (c.by) { if (c.by.hat === c) c.by.hat = null; if (c.by.mouth === c) c.by.mouth = null; c.by = null; }
  if (!(c.on === WALLY && Math.abs(c.x - P.can) < 30)) { const lawn = Math.abs(c.y - LAWN) < 5; v.sit = null; v.y = PAVE; yield* go(v, clamp(lawn ? U(200) : c.x, 24, PW - 24), 78); if (c.held) { yield* setCan(); return; } anim(v, 'fix', .5); yield .4; c.on = null; c.pin = 0; c.inHand = v; yield* go(v, P.can + 26, 78); v.f = -1; anim(v, 'give', .5); yield .3; if (c.inHand !== v) { yield* setCan(); return; } c.inHand = null; }
  c.x = P.can; c.y = WALLY; c.on = WALLY; c.vx = c.vy = 0; c.rot = 0; thud(c, 160); v.sit = null; v.y = PAVE; yield .3; yield* go(v, U(208), 60); v.f = -1; yield .4;
}
function* theAsk() {
  const v = A.vi, c = get('can'); S.mode = 'test0'; D.q = []; Music.duck = .25; if (v.hat) unhat(v); run(A.leo, (function* () { yield () => /walk|prep|down/.test(A.leo.phase || 'walk'); yield 1; const b = get('board'); if (!b.inHand && !b.held) { yield* leoGetBoard(); } A.leo.phase = 'walk'; yield* go(A.leo, PW - 34, 74); A.leo.f = 1; say(A.leo, 'cereal break.', 1.4); yield 1; A.leo.sit = 'curb'; A.leo.phase = 'rest'; yield 999; })());
  run(A.kow, (function* () { const k = A.kow; k.st0 = 'stop'; k.back = false; yield 1.2; if (S.blames.vi > 2) say(k, 'I AM STILL CALLING.', 1.6); yield* go(k, P.kdoor, 64); S.kopen = 1; k.off = true; yield .4; S.kopen = 0; sfx('knock'); yield 999; })());
  A.jess.open = false; run(A.jess, (function* () { yield 999; })()); write('everybody stopped at once. it got quiet.', { pri: 5 }); yield 3.2; yield* setCan(); S.mode = 'test'; S.askT = RT;
  yield* tell('okay.', 1.2); yield* tell('this is stupid.', 1.6); yield* tell("if somebody's there. knock that off the wall.", 2.4);
  const FIRST = { off: '...wind.', fling: '...strong wind.', slow: null, back: null, head: "that's my head.", tap: 'close.', her: "that's me. i'm not the can.", other: null, none: "right. good. that's what i thought." };
  let r = yield* listen(c, 13), got = r !== 'none' ? 1 : 0; S.ans.push(r);
  if (r === 'slow' || r === 'back') { yield 1.2; yield* tell('oh.', 2); } else {
    yield .7; yield* tell(r === 'other' ? 'not ' + S.w.o.name.replace(/^my/, 'my') + '. the can.' : FIRST[r], 2); if (r === 'none') { yield 2.8; anim(v, 'sigh', 1.4); yield 1.2; } yield* setCan(); yield* tell(r === 'none' ? 'i mean. you can take your time.' : 'again. but slower.', 2);
    r = yield* listen(c, 15); S.ans.push(r); if (r !== 'none') got++; yield .8;
    yield* tell(r === 'slow' || r === 'back' ? 'oh.' : r === 'fling' ? "that's the opposite of slower." : r === 'off' ? "that's not slower. but okay." : r === 'head' ? 'fine. i deserved that.' : r === 'none' ? "...i'm not waiting. i'm just standing here." : r === 'her' ? 'stop that.' : 'you’re not good at this.', 2.2);
  }
  yield .8; S.real = got > 0; v.f = 1;
  if (got) { yield* tell("so you're real.", 2); yield* tell('hi.', 2.2); log('hi'); }
  yield* tell(got ? "knock once for yes. twice for no. on anything." : 'one knock if you’re there. last chance. i have school.', 2.9); let n = yield* knocks(got ? 11 : 12);
  if (!got && n) { got = 1; S.real = true; log('hi'); yield* tell('oh.', 2); yield* tell('hi. okay. once for yes. twice for no.', 2.8); n = yield* knocks(9); }
  if (got) {
    const no3 = function* (n) { if (n > 2) yield* tell("that's not a number we agreed on.", 2.2); };
    yield* tell(n === 1 ? 'good.' : n === 2 ? '...very funny.' : n > 2 ? "that's not a number we agreed on." : "you'll get it.", 1.7); yield* tell('are you dead.', 1.6); n = yield* knocks(9); S.dead = n; yield* no3(n); yield* tell(n === 1 ? "huh. me too, on mondays." : n === 2 ? "good. you'd be bad at it." : 'sorry. personal.', 2.3);
    const e = S.log.find(e => e.what === 'blame' && e.who === 'vi'); if (e) { yield* tell(KIND[e.b].name + '. that was you.', 2); n = yield* knocks(9); S.fess = n; yield* tell(n === 1 ? 'i got yelled at for that. ...do it again tomorrow.' : n === 2 ? 'liar.' : "i'll put you down as a yes.", 2.6); }
    yield .5; v.f = -1; yield* tell('are you going to go away now.', 2.6); n = yield* knocks(12); S.stay = n; yield .7; if (n === 2) { v.hide = RT + 9; yield* tell('okay.', 1.5); yield 1; yield* tell('...okay.', 1.6); } else yield* tell(n === 1 ? 'yeah. people do.' : n > 2 ? "i don't know what that means. i'll take it." : "you don't have to answer that one.", 2.6);
  } else { yield* tell('cool. talking to a can.', 2.2); }
  // jess
  const j = A.jess; S.jopen = 1; sfx('knock'); j.win = 0; j.out = true; j.x = P.jdoor; j.y = LAWN; j.f = 1; say(j, 'SORRY. SORRY SORRY SORRY.', 1.8); j.down = 1; run(j, (function* () { yield* go(j, U(158), 128); S.jopen = 0; yield 99; })()); yield 1.3; v.f = -1; yield .5; yield* tell2(j, 'who are you talking to?', 1.9); v.f = 1; yield .7; yield* tell('nobody.', 1.8); yield .7; yield* tell2(j, '...okay.', 1.2);
  anim(j, 'phone', 2.4); j.priv = RT + 2.4; yield 1.5; j.f = 1; yield* tell2(j, "come on. we're so late.", 1.4); run(j, go(j, PW + 60, 74)); if (A.leo.sit) { A.leo.sit = null; run(A.leo, (function* () { yield .8; yield* go(A.leo, PW + 70, 70); A.leo.off = true; yield 999; })()); } yield .8; yield* go(v, PW - 44, 62); v.f = -1; yield 1.3; if (S.real) { yield* tell('well? are you coming?', 2.4); yield .4; } yield* go(v, PW + 50, 62); yield .8; finish();
}
function* tell2(a, s, t) { say(a, s, t + .3); yield t; }

// ---------- the scene ----------
function start() {
  S = { mode: 'play', t0: RT, log: [], blames: {}, odd: 0, touches: 0, touched: -9, falls: 0, jn: 0, w: null, doodle: [], ans: [], clock: '7:49' }; S.w = W0(); bods = []; pud = []; dust = []; drops = []; timers = []; said = []; NB = null; D.cur = null; D.q = []; D.old = []; D.used = {};
  const mkA = (id, x, y, sc, o) => A[id] = mkActor(id, x, y, Object.assign({ scale: sc * BODY, born: RT - 9, seed: strHash(id) % 997 }, o)); A = {};
  mkA('vi', P.vi, WALLY + 2, .93, { sit: 'curb', headphones: true, loop: viLoop }); mkA('jess', P.jwin, LAWN, .86, { loop: jessLoop, win: LAWN - 146 }); mkA('leo', U(22), ROAD, .88, { loop: leoLoop, phase: 'prep' }); mkA('kow', P.l0 + 26, LAWN, .84, { loop: kowLoop }); A.dog = { id: 'dog', x: U(318), y: LAWN, f: -1, loop: dogLoop, ph: 0, bed: U(318), barkT: 0, scale: 1 };
  mk('can', P.can, WALLY, { on: WALLY }); mk('gnome', U(158), LAWN, { on: LAWN, home: U(158) }); mk('bucket', U(338), LAWN, { on: LAWN, home: U(338), full: true }); mk('ball', U(292), LAWN, { on: LAWN });
  for (const [k, u] of [['sheet', 208], ['bloom', 268], ['sock', 306]]) mk(k, U(u), 0, { pin: U(u), hx: U(u) }); mk('board', U(22), ROAD, { inHand: A.leo }); mk('pen', 0, 0, { inHand: A.vi });
  birds = [0, 1, 2].map(i => ({ i, x: U(196 + i * 22), y: 0 })); state = 'play'; Music.set(SONGS.gHome); Music.duck = .5; ambStart(); ambLevel(.02); S.lastIn = RT;
  later(.7, () => { for (const l of ['~dear diary,~ dear nobody,', 'jess said two minutes. that was nine minutes ago.', 'nothing ever happens on this street.']) D.q.push({ s: l, pri: 1, hold: 0, at: RT, intro: true }); });
}
function update(dt) {
  T += dt; if (state !== 'play') { if (state === 'title' || state === 'end') return; }
  for (let i = timers.length - 1; i >= 0; i--) if (RT >= timers[i].at) { const t = timers.splice(i, 1)[0]; t.fn(); }
  for (const k in A) { const a = A[k]; stepRun(a, dt); if (k !== 'dog') stepActor(a, dt); if (a.down && a.y < PAVE) a.y = Math.min(PAVE, a.y + 200 * dt); } if (S.ask) { const a = S.ask; if (a.w > 0) a.w -= dt; else if (a.cond) { if (a.cond()) a.cond = null; } if (!(a.w > 0) && !a.cond) { const r = a.g.next(); if (state !== 'play') return; if (!r.done) { if (typeof r.value === 'function') a.cond = r.value; else a.w = r.value || 0; } } }
  stepLeo(dt); const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) for (const b of bods.slice()) stepBod(b, dt / n); notice(dt); stepDiary(dt);
  for (const p of pud) { p.w = lerp(p.w, p.g, dt * 4); if (RT - p.t > 38) p.g -= dt * 9; } pud = pud.filter(p => p.g > 4); for (const d of dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .96; } dust = dust.filter(d => d.t < d.m); for (const d of drops) { d.t += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } drops = drops.filter(d => d.t < .7);
  for (const b of birds) if (b.fly && RT - b.fly > 7 + b.i * 2) { b.fly = 0; }
  const el = RT - S.t0; S.clock = S.mode === 'play' ? '7:' + Math.min(57, 49 + Math.floor(el / 18)) : '7:58';
  if (S.mode === 'play' && !S.ask && !(NB && NB.b)) { const got = S.log.length; if (el > 105 && S.odd >= 9 && S.blames.vi || el > 165 && S.odd >= 4 || el > 235) { S.ask = { g: theAsk(), w: 0 }; run(A.vi, (function* () { yield 9999; })()); } }
  if (S.ask && A.vi.run && A.vi.goal != null) { }
}
function finish() { snapshot('fade'); state = 'end'; endT = RT; Music.set(SONGS.gEnd); Music.duck = .8; ambLevel(.008); rollSound(0); S.list = list(); }
function list() { // what really happened, in the order it happened, in her words
  const o = [], one = (w, f) => { const e = S.log.find(w); if (e) o.push([e.t, f(e, S.log.filter(w).length)]); }, X = n => n > 2 ? ' (a lot.)' : n > 1 ? ' (twice.)' : '';
  one(e => e.what === 'blame' && e.who === 'vi', (e, n) => KIND[e.b].name.replace(/^a |^her |^the /, 'mrs. kowalski’s ') + '.' + (n > 1 ? ' and everything after that.' : '')); one(e => e.what === 'blame' && e.who === 'leo', e => 'leo getting blamed for ' + KIND[e.b].name + '.'); one(e => e.what === 'trip', (e, n) => 'leo and ' + KIND[e.b].name + '.' + X(n)); one(e => e.what === 'slip', () => 'leo in the hedge.'); one(e => e.what === 'ghost', () => 'the ghost.');
  one(e => e.what === 'bell', (e, n) => 'the doorbell.' + X(n)); one(e => e.what === 'wet', e => ({ vi: 'me, being wet.', kow: 'mrs. kowalski, being wet.', leo: 'leo, being wet.', dog: 'the dog, being wet.' })[e.who]); one(e => e.what === 'steal', e => 'the dog. and ' + KIND[e.b].name + '.'); one(e => e.what === 'ate', () => "jess's breakfast."); one(e => e.what === 'hat' && e.who === 'vi' && !(e.b === 'toast'), e => 'having ' + KIND[e.b].name.replace(/^the /, 'a ') + ' on my head.'); one(e => e.what === 'landed', () => 'leo landing it.'); one(e => e.what === 'bonk', e => 'my aim, apparently.'); one(e => e.what === 'doodle', () => 'the drawing in my diary.');
  o.sort((a, b) => a[0] - b[0]); const L = o.slice(0, 7).map((q, i) => i + 1 + '. ' + q[1]); if (!L.length) L.push('1. nothing. nothing happened. i was there.'); return L;
}

// ---------- drawing ----------
function drawWho(a) { const c = ctx; c.save(); if (a.sq) { c.translate(a.x, a.y - (a.hy || 0)); c.scale(1 - a.sq * .6, 1 + a.sq); c.translate(-a.x, -a.y + (a.hy || 0)); } const p = a.anim; if (a.id === 'vi') drawVi(a); else CAST2[a.id](a); a.anim = p; c.restore(); if (sget(a, 'wet')) { const q = (RT * 1.7) % 1; for (let i = 0; i < 3; i++) fillCirc(a.x - 14 + i * 14, headY(a) + 20 + ((q + i * .33) % 1) * 60, 2, ACC.cyan, .9); } }
function drawBod(b) {
  const c = ctx; boil('char'); c.save(); const wg = RT - b.wig < .5 ? Math.sin((RT - b.wig) * 34) * .3 * (1 - (RT - b.wig) * 2) : 0; const piv = b.pin ? b.h : b.cloth || b.soft ? b.h * .8 : b.h / 2; c.translate(b.x, b.y - piv); c.rotate(b.rot + wg); c.translate(0, piv); const s = b.seed, w = b.w, h = b.h, P2 = (p, f, sd, lw) => { solid(p, 1, f); Pen.begin(s + (sd || 0), .45).poly(p, true); Pen.draw(1, INK, lw || 1.8); };
  switch (b.k) {
    case 'can': P2([-w / 2, 0, w / 2, 0, w / 2, -h, -w / 2, -h], '#cfd3cc'); fillPoly([-w / 2, -4, w / 2, -4, w / 2, -12, -w / 2, -12], '#c4503c'); Pen.begin(s + 1, .3).line(-w / 2, -h + 2.5, w / 2, -h + 2.5, 0).line(-3, -8, 3, -8, 0); Pen.draw(1, INK, 1.2); break;
    case 'ball': solidE(0, -h / 2, w / 2, h / 2, 1, '#d8604a'); Pen.begin(s, .4).circ(0, -h / 2, w / 2, h / 2); Pen.draw(1, INK, 1.8); Pen.begin(s + 1, .2).circ(0, -h / 2, w / 4, h / 2.2, -1.4, 1.4); Pen.draw(1, INK, 1.1); break;
    case 'gnome': P2([-7, 0, 7, 0, 6, -13, -6, -13], '#6f9b98'); solid([-6, -13, 6, -13, 5, -21, -5, -21], 1, '#edd0ae'); P2([-7, -16, 0, -5, 7, -16, 4, -15, -4, -15], '#fdf7ea', 2, 1.2); P2([-7, -20, 7, -20, 1, -h - 1], '#c4503c', 3); fillCirc(-2.2, -18, 1, COAL); fillCirc(2.4, -18, 1, COAL); break;
    case 'bucket': P2([-w / 2 + 4, 0, w / 2 - 4, 0, w / 2, -h, -w / 2, -h], '#8ba3a8'); if (b.full && Math.abs(b.rot) < .6) { solidE(0, -h + 1, w / 2 - 2, 3.4, 1, '#bfe3e0'); } Pen.begin(s + 1, .3).circ(0, -h, w / 2, 3.4); if (!b.by || b.carry) Pen.circ(0, -h, w / 2 - 1, 12, Math.PI, TAU); Pen.draw(1, INK, 1.4); break;
    case 'sheet': case 'bloom': drawCloth(b); break;
    case 'sock': P2([-4, -h, 4, -h, 4.5, -8, 9, -3, 6, 0, -2, 0, -5, -5], '#b9a6e0'); Pen.begin(s + 1, .2).line(-4, -h + 4, 4, -h + 4, 0).line(-4, -h + 8, 4, -h + 8, 0); Pen.draw(1, INK, 1.2); break;
    case 'shoe': P2([-w / 2, 0, w / 2, 0, w / 2 - 1, -5, 3, -7, 0, -h, -w / 2, -h], '#5fa8a4'); Pen.begin(s + 1, .2).line(-w / 2, -2.6, w / 2, -2.6, 0).line(1, -8, 5, -5, 0).line(3, -7, 7, -4.4, 0); Pen.draw(1, INK, 1.1); break;
    case 'brush': P2([-w / 2, -2, 2, -2, 2, -6, -w / 2, -5], '#c9849a'); P2([2, 0, w / 2, 0, w / 2, -h, 2, -h], '#c9849a', 1); Pen.begin(s + 2, .1); for (let i = 0; i < 4; i++) Pen.line(4 + i * 2.6, 0, 4 + i * 2.6, 3, 0); Pen.draw(1, INK, 1); break;
    case 'toast': P2([-w / 2 + 1, 0, w / 2 - 1, 0, w / 2 - 1, -h + 5, w / 2, -h + 2, 3, -h, -3, -h, -w / 2, -h + 2, -w / 2 + 1, -h + 5], '#d9a45c'); fillPoly([-4, -3, 4, -3, 4, -h + 5, -4, -h + 5], '#f2cf6b', .9); break;
    case 'board': P2([-w / 2, -h, -w / 2 + 6, -h + 3.5, w / 2 - 6, -h + 3.5, w / 2, -h, w / 2 - 5, -h + 6.5, -w / 2 + 5, -h + 6.5], '#e0ab3f'); for (const x of [-13, 13]) { fillCirc(x, -3, 3.4, '#d8604a'); Pen.begin(s + x, .2).circ(x, -3, 3.4); Pen.draw(1, INK, 1.2); } break;
    case 'pen': P2([-w / 2, -3.4, w / 2 - 4, -3.4, w / 2, -1.6, w / 2 - 4, 0, -w / 2, 0], VIRED, 0, 1.2); break;
  } c.restore();
  if (b.soggy && RT - b.soggy < 25) fillCirc(b.x + Math.sin(b.seed) * 8, b.y + ((RT * 1.3) % 1) * 12, 1.6, ACC.cyan, .8);
}
function drawCloth(b) { // hangs, floats, drapes, or lies in a heap
  const w = b.w, h = b.h, s = b.seed, sh = b.k === 'sheet', col = sh ? '#e9e3f3' : '#eab3a6', t = RT * 2.4 + s, fly = b.held || b.on == null && !b.pin && !b.by, heap = b.on != null && !b.pin; let p;
  if (heap) { p = [-w / 2, 0, w / 2, 0, w * .36, -9, w * .14, -6, 0, -13, -w * .2, -7, -w * .4, -10]; }
  else { const sw = i => (fly ? 6 : 2.2) * Math.sin(t * (fly ? 3 : 1) + i * 1.4) - (b.held ? clamp(b.vx * .03, -16, 16) * i / 3 : 0); if (sh || b.by && !b.carry) { p = b.by && !b.carry ? [-13, -h - 8, 0, -h - 12, 14, -h - 8, 20, -h * .4, 25, 4, 14, -1, 6, 5, -4, -1, -13, 5, -25, 2, -20, -h * .4] : [-w / 2, -h, w / 2, -h, w / 2 + sw(1), -h * .5, w / 2 + sw(2), 0, w / 4 + sw(3), 3, sw(2.5), -2, -w / 4 + sw(3), 3, -w / 2 + sw(2), 0, -w / 2 + sw(1), -h * .5]; } else p = [-w / 2 + 4, -h, w / 2 - 4, -h, w / 2 + sw(2), -4, w / 4 + sw(2), 0, 3 + sw(2), -3, 0, -h * .55, -3 + sw(2), -3, -w / 4 + sw(2), 0, -w / 2 + sw(2), -4]; }
  solid(p, 1, col); Pen.begin(s, .5).poly(p, true); Pen.draw(1, INK, 1.9); Pen.begin(s + 2, .5); if (sh && !heap) { Pen.line(-w * .22, -h * .8, -w * .2, -h * .25, 0).line(w * .16, -h * .7, w * .2, -h * .2, 0); Pen.draw(1, '#b9a6e0', 1.2, .8); } else if (!heap) { for (let i = 0; i < 4; i++) Pen.circ(-w * .3 + i * w * .2, -h * .65 + (i % 2) * 6, 1.6); Pen.draw(1, RED, 1.2); }
  if (b.by && !b.carry && b.by !== A.kow) { fillCirc(4, -h * .72, 2.6, COAL); fillCirc(13, -h * .72, 2.6, COAL); }
}
function drawDog() {
  const d = A.dog, c = ctx, z = !d.awake, mv = d.moving, run_ = mv ? Math.sin(d.ph * 1.6) : 0; boil('char'); c.save(); c.translate(d.x, d.y - 1 - (mv ? Math.abs(run_) * 3 : 0)); c.scale(d.f * 1.35, 1.35); const by = z ? -6 : -11;
  if (!z) { Pen.begin(4092, .3); for (const [lx, s] of [[-7, run_], [-3, -run_], [5, -run_], [9, run_]]) Pen.line(lx, by + 4, lx + s * 3.5, -Math.max(0, s) * 2.5, 0); Pen.draw(1, INK, 2); } const wg = z ? 0 : Math.sin(RT * 15) * 3.5; Pen.begin(4093, .3).poly([-11, by - 2, -15, by - 7 + wg * .5, -14, by - 11 + wg]); Pen.draw(1, INK, 2.2); fillCirc(-14, by - 13 + wg, 2.6, '#fdf7ea');
  solidE(0, by, 11.5, 6.5, 1, '#f1dfc6'); Pen.begin(4090, .5).circ(0, by, 11.5, 6.5); for (let i = 0; i < 5; i++) Pen.circ(-8 + i * 4, by - 5.2, 2.6, 2, Math.PI, TAU); Pen.draw(1, INK, 1.5); const hx = z ? 12 : 11, hy = z ? by - 1 : by - 7; solidE(hx, hy, 6.8, 6.2, 1, '#f1dfc6'); Pen.begin(4094, .4).circ(hx, hy, 6.8, 6.2).poly([hx - 3, hy - 5, hx - 7, hy + 1, hx - 4, hy + 6]); Pen.draw(1, INK, 1.5); fillCirc(hx + 7.6, hy + 1, 1.6, COAL); if (z) { Pen.begin(4095, .2).line(hx + 1, hy - 1, hx + 4.5, hy - .6, 0); Pen.draw(1, COAL, 1.4); } else fillCirc(hx + 2.8, hy - 1.2, 1.5, COAL);
  const bw = [hx, hy - 7, hx - 4, hy - 11, hx - 4, hy - 5, hx, hy - 7, hx + 4, hy - 11, hx + 4, hy - 5]; solid(bw, 1, '#f0a595'); Pen.begin(4096, .3).poly(bw, true); Pen.draw(1, INK, 1); c.restore(); boil('fx'); if (z) Hand.write(ctx, 'z', d.x + 16 * d.f, d.y - 24 - (RT * 6 % 9), 17, null, { col: DIM, seed: 3 }); else if (RT - d.barkT < .5) Hand.write(ctx, 'YAP', d.x + d.f * 26, d.y - 44, 15, null, { align: 'center', face: FACE.scrawl, seed: 9 });
}
// the street itself: rubbed on roughly, redrawn about once a second, kept in between
const BG = { c: document.createElement('canvas'), key: null };
function box(p, col, sd, lw, lc) { if (col) rubIn(p, col, 1, sd); Pen.begin(sd, .8).poly(p, true); Pen.draw(1, lc || INK, lw || 2, .9); }
function drawStreet() {
  boil('env'); const L = LAWN, c = ctx, h = BODY; const cl = rubTex('cl', '#fdf7ea', 260, 74, 5, 11, 8), cl2 = rubTex('cl2', '#dce8e2', 320, 96, 6, 12, 12), sun = rubTex('sun', '#f2cf6b', 120, 120, 8, 11, 4); const sy = WIDE ? 110 : L - 262 * h; const sx = WIDE ? X0 + SW + 90 : 300; c.globalAlpha = .9; c.drawImage(sun, sx - 34, sy, 68, 68); c.globalAlpha = .85; if (WIDE) { c.drawImage(cl2, X0 + 210, 96, 250, 66); c.drawImage(cl, 60, 250, 190, 50); } c.globalAlpha = 1;
  if (WIDE) for (const [x, r] of [[X0 - 110, 46], [X0 + SW + 190, 52], [X0 - 290, 40], [X0 + SW + 420, 44]]) { const g = rubTex('leaf', '#a3b57c', 130, 100, 7, 11, 21); c.drawImage(g, x - r * 1.3, L - 120 - r, r * 2.6, r * 1.8); Pen.begin(x | 0, .9).poly(blobPts(x, L - 120, r, 7, x | 0), true).line(x - 5, L - 84, x - 6, L, 0).line(x + 5, L - 84, x + 6, L, 0); Pen.draw(1, INK, 2, .8); }
  // the wire, for the birds
  Pen.begin(70, .6).line(WIDE ? 0 : U(128), L - 176 * h, PW, L - 186 * h, 0); Pen.draw(1, INK, 1.5, .75);
  // jess's house
  const a = P.jh, b = a + 116, wt = L - 160 * h; box([a, L, b, L, b, wt, a, wt], '#7d9a94', 101); box([a - 10, wt, b + 10, wt, (a + b) / 2, wt - 46], '#a35a47', 104); const wx = P.jwin; fillPoly([wx - 25, L - 98, wx + 25, L - 98, wx + 25, L - 150, wx - 25, L - 150], '#3b281c'); Pen.begin(110, .6).rect(wx - 25, L - 150, 50, 52); Pen.draw(1, INK, 2.2);
  const dx = P.jdoor; fillPoly([dx - 13, L, dx + 13, L, dx + 13, L - 56, dx - 13, L - 56], S.jopen ? '#2a1d17' : '#c9849a'); Pen.begin(112, .5).rect(dx - 13, L - 56, 26, 56).circ(dx + 7, L - 27, 1.8); Pen.draw(1, INK, 2); Pen.begin(113, .3).circ(P.jbell, L - 34, 3.6); Pen.draw(1, RT - (S.jbellT || -9) < 1 ? ACC.yel : INK, 2.4); fillCirc(P.jbell, L - 34, 2, ACC.yel); box([a + 12, L - 24, a + 48, L - 24, a + 48, L - 58, a + 12, L - 58], '#5d4530', 115, 1.8);
  // the tap
  const tx = P.tap; Pen.begin(118, .3).line(b, L - 34, tx, L - 34, 0).line(tx, L - 34, tx, L - 27, 0).line(tx - 7, L - 39, tx + 1, L - 39, 0).line(tx - 3, L - 39, tx - 3, L - 34, 0); Pen.draw(1, '#cfd3cc', 2.8);
  // mrs. kowalski's
  const k0 = P.bell2 - 7, k1 = WIDE ? k0 + 150 : PW + 20, kt = L - 128 * h; box([k0, L, k1, L, k1, kt, k0, kt], '#b07a5a', 121); box([k0 - 10, kt, k1 + 10, kt, k1 - 12, kt - 38, k0 + 16, kt - 38], '#6f5a48', 123); const kd = P.kdoor; fillPoly([kd - 13, L, kd + 13, L, kd + 13, L - 58, kd - 13, L - 58], S.kopen ? '#2a1d17' : '#5a7d6a'); Pen.begin(125, .5).rect(kd - 13, L - 58, 26, 58).circ(kd - 7, L - 28, 1.8); Pen.draw(1, INK, 2); fillCirc(P.bell2, L - 34, 2.2, ACC.yel); Pen.begin(127, .3).circ(P.bell2, L - 34, 4.2); Pen.draw(1, RT - (S.bellT || -9) < 1 ? ACC.yel : INK, 2.2);
  if (WIDE) box([kd + 34, L - 34, kd + 78, L - 34, kd + 78, L - 80, kd + 34, L - 80], '#5d4530', 129, 1.8);
  // the line, the basket, the grass
  const q = []; for (let i = 0; i <= 8; i++) { const x = lerp(P.l0, P.l1, i / 8); q.push(x, lineY(x)); } Pen.begin(131, .4).line(P.l0, L, P.l0, lineY(P.l0) - 6, 0).line(P.l1, L, P.l1, lineY(P.l1) - 6, 0); Pen.draw(1, INK, 2.8, .85); Pen.begin(132, .3).pts(q); Pen.draw(1, INK, 1.6, .9);
  const bx = P.l0 + 16; box([bx - 14, L - 14, bx + 14, L - 14, bx + 10, L, bx - 10, L], '#b98a50', 135, 1.7);
  const grass = rubTex('grass', '#a3b57c', 420, 26, 2, 11, 33); c.globalAlpha = .8; for (let x = -20; x < PW; x += 380) c.drawImage(grass, x, L - 1, 420, 24); c.globalAlpha = 1; Pen.begin(140, .9).line(0, L, PW, L, 0); Pen.draw(1, INK, 2.2); Pen.begin(141, .8); for (let x = 20; x < PW; x += 47) Pen.line(x, L, x - 3, L - 6, 0).line(x + 4, L, x + 6, L - 7, 0); Pen.draw(1, '#c5d3a0', 1.6);
  // jess's path down to the pavement
  Pen.begin(144, .9).line(P.jdoor + 24, L + 24, U(196), PAVE, 0).line(P.jdoor + 62, L + 24, U(236), PAVE, 0); Pen.draw(1, INK, 1.4, .45);
  // the wall she sits on, the pavement, the road
  rubIn([P.w0, PAVE, P.w1, PAVE, P.w1, WALLY, P.w0, WALLY], '#a9694f', 1, 150); Pen.begin(151, .7).rect(P.w0, WALLY, P.w1 - P.w0, 38).line(P.w0, WALLY + 13, P.w1, WALLY + 13, 0).line(P.w0, WALLY + 26, P.w1, WALLY + 26, 0); for (let i = 0; i < 5; i++) Pen.line(P.w0 + 14 + i * 26, WALLY, P.w0 + 14 + i * 26, WALLY + 13, 0).line(P.w0 + 26 + i * 25, WALLY + 13, P.w0 + 26 + i * 25, WALLY + 26, 0).line(P.w0 + 14 + i * 26, WALLY + 26, P.w0 + 14 + i * 26, PAVE, 0); Pen.draw(1, INK, 1.5, .8);
  fillPoly([0, PAVE + 9, PW, PAVE + 9, PW, PH + 60, 0, PH + 60], COAL, .62); colorIn([0, PAVE + 9, PW, PAVE + 9, PW, PH + 60, 0, PH + 60], COAL, .5, 160, 9, -.2); Pen.begin(161, .9).line(0, PAVE, PW, PAVE, 0).line(0, PAVE + 9, PW, PAVE + 9, 0); Pen.draw(1, INK, 2.4); const mx = P.mark, my = ROAD + 8; Pen.begin(165, .8).line(mx - 9, my - 6, mx + 9, my + 6, 0).line(mx - 9, my + 6, mx + 9, my - 6, 0); Pen.draw(1, ACC.yel, 3); for (let x = 10; x < PW; x += 74) Pen.begin(170 + x, .6).line(x, PH - 22, x + 34, PH - 22, 0), Pen.draw(1, INK, 3, .5);
}
function drawBirds() { boil('char'); for (const b of birds) { const by = LAWN - (176 + 10 * (b.x / PW)) * BODY; let x = b.x, y = by; if (b.fly) { const t = RT - b.fly, L = 7 + b.i * 2, k = t < 2 ? t / 2 : t > L - 1.4 ? (L - t) / 1.4 : 1; x += b.dir * 260 * k; y -= 170 * k * k + 14 * k; } b.y = y; if (x < -20 || x > PW + 20) continue; const w = b.fly ? Math.sin(RT * 22 + b.i) * 8 : 0; solidE(x, y - 6, 7, 5.4, 1, '#2f241f'); Pen.begin(200 + b.i, .4).circ(x, y - 6, 7, 5.4).line(x - 6, y - 5, x - 12, y - 3, 0).line(x + 6, y - 8, x + 10, y - 7, 0); if (b.fly) Pen.line(x, y - 8, x - 6, y - 14 - w, 0).line(x, y - 8, x + 6, y - 14 - w, 0); Pen.draw(1, INK, 1.4); fillCirc(x + 3.4, y - 8, 1.1, INK); } }
function render() {
  if (state === 'title') return renderTitle(); if (state === 'end') { renderEnd(); drawTurn(); return; } const L = LAY, k = Math.floor(RT * (RM ? .2 : 1.2)) + '|' + W + H + (S.jopen | 0) + (S.kopen | 0) + (RT - (S.bellT || -9) < 1) + (RT - (S.jbellT || -9) < 1);
  if (BG.key !== k) { BG.key = k; ctx = ctxMain; Pen.c = ctx; screenPaper(); inkBegin(); drawStreet(); inkSkip(0, null, null, .8); inkEnd(); BG.c.width = cvs.width; BG.c.height = cvs.height; BG.c.getContext('2d').drawImage(cvs, 0, 0); } else { ctxMain.setTransform(1, 0, 0, 1, 0, 0); ctxMain.drawImage(BG.c, 0, 0); }
  inkBegin(); drawBirds(); const top1 = NB && NB.b, late = b => b === top1 || b.by && !b.carry || b.y > PAVE + 6 || b.inHand || b.ride; // window, lawn, pavement, road, then whatever you're holding
  const j = A.jess; if (!j.out) { if (j.open) { const wx = j.x; ctx.save(); ctx.beginPath(); ctx.rect(wx - 24, LAWN - 149, 48, 50); ctx.clip(); const y = j.y; j.y = LAWN - 149 + 8 + charH(j) + (1 - Math.min(1, (RT - (j.openT || 0)) * 6)) * 40; CAST2.jess(j); j.y = y; ctx.restore(); } }
  for (const p of pud) if (p.y !== ROAD) puddle(p); const pegs = b => { if (!b.pin) return; drawBod(b); boil('char'); Pen.begin(b.seed + 8, .2).line(b.x - b.w * .32, b.y - b.h - 5, b.x - b.w * .32, b.y - b.h + 4, 0).line(b.x + b.w * .32, b.y - b.h - 5, b.x + b.w * .32, b.y - b.h + 4, 0); Pen.draw(1, ACC.yel, 3); }; bods.forEach(pegs); if (!A.kow.off) drawWho(A.kow); if (A.kow.hat) drawBod(A.kow.hat); drawDog(); if (j.out && j.y < PAVE - 4) drawWho(j); for (const b of bods) if (!late(b) && !b.pin && b.y <= LAWN + 4) drawBod(b); 
  for (const b of bods) if (b.hook) { Pen.begin(88, .4).line(b.hook.x + 14, LAWN - 60, b.x, b.y - b.h, 0); Pen.draw(1, '#b98a50', 3); }
  if (j.out && j.y >= PAVE - 4) drawWho(j); if (!A.vi.off) { drawWho(A.vi); if (A.vi.sit) notebook(); } for (const b of bods) if (!late(b) && b.y > LAWN + 4) drawBod(b); if (A.vi.hat) drawBod(A.vi.hat); for (const b of bods) if (b.inHand === A.vi) drawBod(b);
  for (const p of pud) if (p.y === ROAD) puddle(p); const l = A.leo; for (const b of bods) if ((b.y > PAVE + 6 || b.ride || b.inHand === l) && b !== top1 && !(b.by && !b.carry)) drawBod(b); if (!l.off) { if (l.phase === 'ride' || l.phase === 'won' || l.phase === 'slide') { const y = l.y; l.y -= 9; l.board = true; l.x += Math.sin(RT * 9) * (l.hat ? 4 : 0); drawWho(l); l.x -= Math.sin(RT * 9) * (l.hat ? 4 : 0); l.y = y; } else { l.board = true; drawWho(l); } if (l.hat) drawBod(l.hat); }
  if (top1) { drawBod(top1); ring(top1); } inkSkip(0, null, null, .3); drawDiary(); drawSaid(); boil('fx'); for (const d of dust) fillCirc(d.x, d.y, d.r, '#fdf7ea', (1 - d.t / d.m) * .8); for (const d of drops) fillCirc(d.x, d.y, 2.2, ACC.cyan, 1 - d.t / .7); hint(); inkEnd(); drawTurn2();
}
function drawTurn2() { if (turn) drawTurn(); }
function puddle(p) { boil('env'); solidE(p.x, p.y + 5, p.w * .5, 6, .75, '#86bccb'); Pen.begin(p.seed, .6).circ(p.x, p.y + 5, p.w * .5, 6).line(p.x - p.w * .2, p.y + 4, p.x + p.w * .1, p.y + 4, 0); Pen.draw(1, INK, 1.6); }
function notebook() { const v = A.vi, [x, y] = handOf(v), f = v.f; boil('char'); const p = [x - 4 * f, y + 5, x + 17 * f, y + 1, x + 20 * f, y + 9, x - 1 * f, y + 13]; solid(p, 1, '#2f241f'); Pen.begin(61, .3).poly(p, true).line(x + 7 * f, y + 3, x + 10 * f, y + 11, 0); Pen.draw(1, INK, 1.5); }
function ring(b) { boil('fx'); Pen.begin(300, .3); for (let i = 0; i < 7; i++) { const g = i / 7 * TAU + RT * .7, r = Math.max(b.w, b.h) * .5 + 11 + Math.sin(RT * 4 + i) * 2, x = b.x + Math.cos(g) * r, y = b.y - b.h / 2 + Math.sin(g) * r, q = 2.4 + Math.sin(RT * 6 + i * 2); Pen.line(x - q, y, x + q, y, 0).line(x, y - q, x, y + q, 0); } Pen.draw(1, INK, 1.4); }
function hint() { // no instructions. if you've gone quiet, one thing at a time catches the light
  if (S.mode !== 'play' || RT - S.lastIn < 7 || RT - S.t0 < 9) return; const L = ['can', 'sheet', 'gnome', 'board', 'bucket'], t = (RT - S.lastIn - 7) / 2.6, b = get(L[Math.floor(t) % 5]); if (!b) return; const k = t % 1; if (k < .08) b.wig = RT; if (k < .5) { ring(b); }
}
function screenPaper() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); const k = Math.max(1, H / PTH), tw = PTW * k; for (let x = 0; x < W; x += tw) ctx.drawImage(PAPERTEX, x, 0, tw + .5, PTH * k); }
const TV = mkActor('vi', -22, 104, { sit: 'curb', headphones: true, scale: 2.7 });
function centered(uw, uh) { const u = Math.min(W / uw, H / uh); ctx.setTransform(DPR * u, 0, 0, DPR * u, W * DPR / 2, H * DPR / 2); }
function snapshot(kind) { if (!snapC) snapC = document.createElement('canvas'); snapC.width = cvs.width; snapC.height = cvs.height; snapC.getContext('2d').drawImage(cvs, 0, 0); turn = { t: RT, kind }; }
function drawTurn() { if (!turn) return; const k = (RT - turn.t) / 1.1; if (k >= 1) { turn = null; return; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - k * k; ctx.drawImage(snapC, 0, 0); ctx.globalAlpha = 1; }
function renderTitle() {
  ctx = ctxMain; Pen.c = ctx; screenPaper(); centered(460, 720); boil('text'); Hand.write(ctx, 'dear nobody', 0, -230, 40, null, { face: FACE.scrawl, align: 'center', wob: .7, seed: 1 }); Pen.begin(31, 1).line(-140, -212, 140, -216, 3); Pen.draw(1, RED, 2); Hand.write(ctx, 'tuesday', 0, -168, 28, null, { align: 'center', seed: 2 }); TV.blinkT = (RT % 3.7) < .13 ? -1 : 1; drawVi(TV); boil('env'); Pen.begin(33, .7).line(-190, 108, 190, 106, 2); Pen.draw(1, INK, 2.4); Pen.begin(34, .7).line(-190, 140, 190, 139, 2); Pen.draw(1, DIM, 1.4, .8);
  Hand.write(ctx, 'you are nobody.', 0, 192, 25, null, { align: 'center', col: VIRED, seed: 5 }); Hand.write(ctx, 'touch anything', 0, 240, 30, null, { align: 'center', alpha: .6 + .4 * Math.sin(RT * 3), seed: 6 });
}
function renderEnd() {
  ctx = ctxMain; Pen.c = ctx; screenPaper(); centered(430, 740); const el = RT - endT; boil('text'); const w = (s, x, y, z, t, o) => { const n = Math.floor((el - t) * 32); if (n > 0) Hand.write(ctx, s, x, y, z, n, Object.assign({ seed: strHash(s) }, o)); };
  w('things that were not my fault:', -190, -292, 27, .6); if (el > 1.4) { Pen.begin(41, 1).line(-192, -281, 118, -284, 3); Pen.draw(clamp((el - 1.4) * 2, 0, 1), RED, 1.8); } let y = -246, t = 1.9; for (const s of S.list) { for (const r of wrap(s, 23, 370)) { w(r, -190, y, 23, t); y += 27; t += .85; } y += 5; } if (S.doodle.length && el > t) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of S.doodle) for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i]); x1 = Math.max(x1, s.p[i]); y0 = Math.min(y0, s.p[i + 1]); y1 = Math.max(y1, s.p[i + 1]); } const q = Math.min(150 / (x1 - x0 + 1), 62 / (y1 - y0 + 1), 1); ctx.save(); ctx.translate(-190, y - 10); ctx.scale(q, q); ctx.translate(-x0, -y0); for (const s of S.doodle) { Pen.begin(s.seed, .4).pts(s.p); Pen.draw(1, VIRED, 2.6 / q); } ctx.restore(); w('← also not me.', -190 + (x1 - x0) * q + 14, y + 14, 20, t, { col: DIM }); y += 78; }
  t += 1; const L = S.real ? ['~dear diary,~', 'dear nobody,', S.stay === 2 ? 'same time tomorrow.' : S.stay === 1 ? 'you can come back. if you want. it’s a free street.' : 'hi.'] : ['dear nobody,', 'i asked. that’s embarrassing. forget it.']; y += 16; for (const s of L) { for (const r of wrap(s, 27, 370)) { w(r, -190, y, 27, t); y += 32; t += 1.3; } } if (el > t + 1.2) { Hand.write(ctx, 'wednesday isn’t drawn yet.', 0, 312, 21, null, { align: 'center', col: DIM, seed: 77 }); Hand.write(ctx, 'touch the page to have tuesday again', 0, 342, 22, null, { align: 'center', alpha: .6 + .4 * Math.sin(RT * 3), seed: 78 }); }
}

// ---------- hands on the page ----------
function resize() { W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR); const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, r: 0, b: parseFloat(s.paddingBottom) || 0, l: 0 }; const o = [LAWN, PAVE, ROAD, WALLY, X0, SW]; fit(); if (S && state === 'play' && o[1]) refit(o); }
function refit(o) { const [l, p, r, w, x0, sw] = o, fx = x => X0 + (x - x0) * SW / sw, fy = y => Math.abs(y - l) < 6 ? LAWN + y - l : Math.abs(y - p) < 6 ? PAVE + y - p : Math.abs(y - r) < 6 ? ROAD + y - r : Math.abs(y - w) < 6 ? WALLY + y - w : y + PAVE - p; for (const b of bods) { b.x = fx(b.x); b.y = fy(b.y); if (b.on != null) b.on = fy(b.on); for (const k of ['pin', 'hx', 'home', 'gx', 'gpin']) if (b[k]) b[k] = fx(b[k]); } for (const k in A) { const a = A[k]; a.x = fx(a.x); a.y = fy(a.y); if (a.goal != null) a.goal = fx(a.goal); if (a.bed) a.bed = fx(a.bed); if (a.win) a.win = LAWN - 146; if (a.scale0 || (a.scale0 = a.scale / (a.b0 || BODY))) a.scale = a.scale0 * BODY; } for (const q of pud) { q.x = fx(q.x); q.y = fy(q.y); } for (const b of birds) b.x = fx(b.x); }
const bMute = document.getElementById('bMute');
function setMute(off) { Snd.setOn(!off); bMute.textContent = off ? '×' : '♪'; bMute.setAttribute('aria-pressed', String(!off)); try { localStorage.setItem('dear-nobody-mute', off ? '1' : '0'); } catch (e) { } }
const toPage = e => ({ x: e.clientX / LAY.s, y: (e.clientY - LAY.y) / LAY.s }); let pid = null;
cvs.addEventListener('pointerdown', e => { Snd.wake(); touchMode = e.pointerType !== 'mouse'; if (state === 'title') { snapshot('fade'); start(); return; } if (state === 'end') { if (RT - endT > 4) { snapshot('fade'); start(); } return; } if (pid != null) return; pid = e.pointerId; try { cvs.setPointerCapture(pid); } catch (_) { } down(toPage(e)); });
cvs.addEventListener('pointermove', e => { if (state !== 'play') return; if (e.pointerId === pid) { S.lastIn = RT; for (const q of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) move(toPage(q)); } else if (e.pointerType === 'mouse') { const p = toPage(e), b = thingAt(p); cvs.style.cursor = b || whoAt(p) || SPOTS.some(s => { const [x, y, r] = s.at(); return Math.hypot(p.x - x, p.y - y) < r; }) ? 'grab' : 'default'; if (b && b !== cvs.hv) b.wig = RT - .1; cvs.hv = b; } });
const up = e => { if (e.pointerId !== pid) return; pid = null; if (state === 'play') { if (NB && NB.b) drop(); NB = null; } }; cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up); for (const t of ['touchend', 'click', 'pointerup']) addEventListener(t, () => Snd.wake(), { passive: true });
bMute.addEventListener('click', () => { Snd.wake(); setMute(Snd.on); }); addEventListener('keydown', e => { if (e.code === 'KeyM') setMute(Snd.on); if ((e.code === 'Space' || e.code === 'Enter') && state === 'title') { Snd.wake(); start(); } }); addEventListener('resize', resize);
let last = now(); function tick(dt) { RT += dt; if (state === 'play') update(dt); else T += dt; }
function frame() { const t = now(), dt = Math.min(.05, t - last); last = t; tick(dt); render(); requestAnimationFrame(frame); }
(function boot() { try { if (localStorage.getItem('dear-nobody-mute') === '1') setMute(true); } catch (e) { } resize(); Music.set(SONGS.gTitle); const fl = document.fonts ? Promise.all([document.fonts.load('30px "Nanum Pen Script"'), document.fonts.load('20px "Rock Salt"')]) : Promise.resolve(); Promise.race([fl, new Promise(r => setTimeout(r, 3000))]).then(() => { Hand.wc.clear(); fontsReady = true; requestAnimationFrame(frame); }).catch(() => requestAnimationFrame(frame)); })();
