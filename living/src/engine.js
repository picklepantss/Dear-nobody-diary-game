// ---------- the screen ----------
const canvas = document.getElementById('c'), C = canvas.getContext('2d', { alpha: false }), QS = new URLSearchParams(location.search), TEST = QS.has('test');
const V = { w: 390, h: 780, k: 1, K: 1 }; // how much of the page you can see, css pixels per unit, real pixels per unit
const layer = () => { const cv = document.createElement('canvas'); return { cv, c: cv.getContext('2d') }; };
const Over = layer(); // the dark goes on this one before it goes on the page
function fit() { const W = innerWidth || 390, H = innerHeight || 780; let d = Math.min(+QS.get('dpr') || devicePixelRatio || 1, 3); d = Math.min(d, Math.sqrt(Pace.px / (W * H))); V.k = Math.min(W / 390, H / 640); V.w = W / V.k; V.h = H / V.k; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); V.K = V.k * d; Over.cv.width = canvas.width; Over.cv.height = canvas.height; Hatch.build(Math.min(V.K, 2.2)); Paper.build(Math.min(V.K, 2.2)); if (G.scene && G.scene.fit) G.scene.fit(); }

// ---------- the paper: warm, a bit used ----------
const Paper = { k: 0, build(k) { if (this.k === k) return; this.k = k; const S = this.S = 384, cv = this.cv = document.createElement('canvas'), px = cv.width = cv.height = Math.round(S * k), x = cv.getContext('2d'), r = rng(31), wrap = f => { for (const a of [-px, 0, px]) for (const b of [-px, 0, px]) f(a, b); };
    x.fillStyle = TAN; x.fillRect(0, 0, px, px);
    const spot = (n, r0, r1, l, d) => { for (let i = 0; i < n; i++) { const cx = r() * px, cy = r() * px, R = (r0 + r() * r1) * k, lt = r() < .5; wrap((a, b) => { if (cx + a < -R || cx + a > px + R || cy + b < -R || cy + b > px + R) return; const g = x.createRadialGradient(cx + a, cy + b, 0, cx + a, cy + b, R); g.addColorStop(0, lt ? `rgba(255,246,225,${l})` : `rgba(120,84,40,${d})`); g.addColorStop(1, lt ? 'rgba(255,246,225,0)' : 'rgba(120,84,40,0)'); x.fillStyle = g; x.fillRect(cx + a - R, cy + b - R, R * 2, R * 2); }); } }; // the pulp is never quite even
    spot(26, 40, 120, .12, .045); spot(150, 5, 24, .07, .035);
    for (let i = 0; i < px * px / 100; i++) { const a = r() * px, b = r() * px, z = k * (.5 + r() * 1.1); x.fillStyle = `rgba(255,248,232,${.06 + r() * .12})`; x.fillRect(a, b, z, z); x.fillStyle = `rgba(110,78,40,${.03 + r() * .06})`; x.fillRect(a + z * .9, b + z * .9, z, z); } // tooth
    for (let i = 0; i < px * px / 2400; i++) { const a = r() * px, b = r() * px, t = r() * TAU, l = (2 + r() * 9) * k; x.strokeStyle = r() < .6 ? 'rgba(255,248,232,.16)' : 'rgba(110,78,40,.09)'; x.lineWidth = .6 * k; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); x.stroke(); } // fibres
    this.pat = C.createPattern(cv, 'repeat');
    const T = 210, t2 = document.createElement('canvas'), q = t2.width = t2.height = Math.round(T * k), y = t2.getContext('2d'), s = rng(77); for (let i = 0; i < T * T * .5; i++) { y.fillStyle = `rgba(236,214,179,${s() * s() * .42})`; const z = k * (.4 + s() * .85); y.fillRect(s() * q, s() * q, z, z); } for (let i = 0; i < 420; i++) { const a = s() * q, b = s() * q, t = s() * TAU, l = (2 + s() * 6) * k; y.strokeStyle = `rgba(236,214,179,${.08 + s() * .2})`; y.lineWidth = .5 * k; y.beginPath(); y.moveTo(a, b); y.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); y.stroke(); } // where the ink missed the dips
    this.tooth = C.createPattern(t2, 'repeat'); this.T = T; },
  // o: lines (ruled), margin (x of the red line)
  draw(c, x, y, w, h, o = {}) { const s = this.S / this.cv.width; this.pat.setTransform(new DOMMatrix([s, 0, 0, s, 0, 0])); c.fillStyle = this.pat; c.fillRect(x, y, w, h); if (o.lines !== 0) { c.fillStyle = RULE; c.globalAlpha = o.la || .62; for (let v = Math.ceil((y - 82) / 32) * 32 + 82; v < y + h; v += 32) c.fillRect(x, v, w, 1); c.globalAlpha = 1; } if (o.margin != null) { c.fillStyle = RED; c.globalAlpha = .36; c.fillRect(o.margin, y, 1.2, h); c.globalAlpha = 1; } },
  grain(c, ox, oy, z) { const s = this.T * z / Math.round(this.T * this.k); this.tooth.setTransform(new DOMMatrix([s, 0, 0, s, ox, oy])); c.fillStyle = this.tooth; c.fillRect(0, 0, V.w, V.h); } };

// ---------- the camera ----------
class Cam { constructor(x = 195, y = 390, z = 1) { this.x = x; this.y = y; this.z = z; this.shake = 0; this.sx = 0; this.sy = 0; }
  jolt(dt) { this.shake = Math.max(0, this.shake - this.shake * 4 * dt - .05 * dt); const b = Math.floor(G.t * 24); this.sx = (hash(b) - .5) * 2 * this.shake; this.sy = (hash(b + 999) - .5) * 2 * this.shake; }
  ox() { return V.w / 2 - this.x * this.z + this.sx; } oy() { return V.h / 2 - this.y * this.z + this.sy; }
  on(c) { const k = V.K, z = this.z; c.setTransform(k * z, 0, 0, k * z, k * this.ox(), k * this.oy()); }
  view(x, y) { return [x * this.z + this.ox(), y * this.z + this.oy()]; } world(x, y) { return [(x - this.ox()) / this.z, (y - this.oy()) / this.z]; }
  box(m = 0) { const a = this.world(-m, -m), b = this.world(V.w + m, V.h + m); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
  to(x, y, z, rate, dt) { this.x = approach(this.x, x, rate, dt); this.y = approach(this.y, y, rate, dt); if (z) this.z = approach(this.z, z, rate, dt); } }
const flat = c => c.setTransform(V.K, 0, 0, V.K, 0, 0);

// ---------- you: a hand on a flashlight ----------
const P = { x: 195, y: 300, down: false, touch: false, t0: -9, dn: 0, used: false, moved: 0, taps: 0, tapT: -9, idle: 0, seen: false };
const L = { x: 195, y: 300, vx: 0, vy: 0, r: 0, R: 88, on: false, free: false, tx: 195, ty: 300, sway: 1, still: 0, speed: 0, warm: 1, guide: null };
function pt(e) { const k = V.k; return [e.clientX / k, e.clientY / k]; }
function aim(x, y, touch) { P.x = x; P.y = y; P.touch = touch; } // on a phone your finger would be in the way, so the light sits a bit above it
addEventListener('pointerdown', e => { if (e.target !== canvas) return; e.preventDefault(); Snd.wake(); const [x, y] = pt(e); aim(x, y, e.pointerType !== 'mouse'); P.down = true; P.dn = G.t; P.sx = x; P.sy = y; P.moved = 0; P.used = true; P.idle = 0; P.seen = true; G.scene && G.scene.press && G.scene.press(); }, { passive: false });
addEventListener('pointermove', e => { const [x, y] = pt(e); if (P.down || e.pointerType === 'mouse') { P.moved += Math.hypot(x - P.x, y - P.y); aim(x, y, e.pointerType !== 'mouse'); P.idle = 0; if (e.pointerType === 'mouse') P.seen = true; } });
const up = e => { if (!P.down) return; Snd.wake(); G.scene && G.scene.release && G.scene.release(); P.down = false; if (G.t - P.dn < .32 && P.moved < 14) { P.taps++; P.tapT = G.t; G.scene && G.scene.tap && G.scene.tap(); } };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => { if (e.target === canvas) e.preventDefault(); });
const Keys = {}; addEventListener('keydown', e => { const k = e.key; if (/^Arrow|^ $|^Enter$/.test(k)) { if (e.target !== document.body && e.target !== canvas) return; e.preventDefault(); Snd.wake(); P.seen = true; if ((k === ' ' || k === 'Enter') && !Keys[k]) { P.down = true; P.dn = G.t; P.moved = 0; G.scene && G.scene.press && G.scene.press(); } Keys[k] = true; } });
addEventListener('keyup', e => { const k = e.key; if (Keys[k]) { Keys[k] = false; if (k === ' ' || k === 'Enter') up(); } });
function light(dt) { // it goes where you point, with a little weight, and a hand that isn't perfectly steady
  let kx = (Keys.ArrowRight ? 1 : 0) - (Keys.ArrowLeft ? 1 : 0), ky = (Keys.ArrowDown ? 1 : 0) - (Keys.ArrowUp ? 1 : 0); if (kx || ky) { P.x = clamp(P.x + kx * 420 * dt, 0, V.w); P.y = clamp(P.y + ky * 420 * dt, 0, V.h); P.touch = false; P.idle = 0; }
  P.idle += dt; if (L.free && P.seen && !(L.auto && P.idle > .05)) { const lift = P.touch ? 62 * smooth01((V.h - P.y) / 150) : 0; L.tx = P.x; L.ty = P.y - lift; } if (L.guide) { const g = L.guide(dt); if (g) { L.tx = g[0]; L.ty = g[1]; } }
  // if you've gone quiet, the light finds its own way to her pen
  else { const S = G.scene, go = L.free && P.idle > 3.4 && !P.down && !L.alone; let q = null; if (go) q = Hand.want && !Hand.flat ? [Hand.tx - 14, Hand.ty + 4] : S && S.focus ? S.focus() : null; if (q) { const r = Hand.want && !Hand.flat ? 4.2 : L.auto ? 1.9 : 1.1; L.tx = approach(L.tx, clamp(q[0], 50, V.w - 50), r, dt); L.ty = approach(L.ty, clamp(q[1], 60, V.h - 60), r, dt); } L.auto = q ? 1 : 0; }
  const x0 = L.x, y0 = L.y, rate = L.free ? 17 : 5; L.x = approach(L.x, L.tx, rate, dt); L.y = approach(L.y, L.ty, rate, dt); if (dt > 0) { L.vx = (L.x - x0) / dt; L.vy = (L.y - y0) / dt; } L.speed = approach(L.speed, Math.hypot(L.vx, L.vy), 12, dt); L.still = L.speed < 9 ? L.still + dt : 0;
  L.rv = (L.rv || 0) + ((L.on ? L.R : 0) - L.r) * 320 * dt; L.rv *= Math.exp(-24 * dt); L.r = Math.max(0, L.r + L.rv * dt); if (!L.on && L.r < 1.5) L.r = 0; }
// can she see what she's doing, there?
const lit = (x, y, m = 26) => L.on && dist(L.x, L.y, x, y) < L.r + m;
const near = (x, y, r) => L.on && dist(L.x, L.y, x, y) < r;
function disc(x, y, r, seed, sq = 1) { const o = [], n = 48, s = seed + BOIL * 13; for (let i = 0; i <= n; i++) { const a = i % n / n * TAU, q = r * (1 + .028 * noise(i % n * .55, s) + .02 * Math.sin(a * 3 + seed)); o.push(x + Math.cos(a) * q, y + Math.sin(a) * q * sq); } return o; }

// ---------- putting the dark in ----------
// holes: places the dark stops. each is {P: grow => outline in view units, lv: how many layers of hatching still get in}
const RING = [0, 12, 27, 40];
function night(c, holes, o = {}) { const depth = o.depth == null ? 3 : o.depth, ox = o.ox || 0, oy = o.oy || 0, z = o.z || 1, n = Over.c, sd = BOIL % 3 * 71; flat(n); n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, V.w, V.h); for (let i = Math.min(3, Math.ceil(depth)) - 1; i >= 0; i--) { n.globalCompositeOperation = 'source-over'; n.globalAlpha = clamp(depth - i); if (i) { n.fillStyle = i === 1 ? 'rgba(38,27,20,.42)' : 'rgba(29,22,19,.5)'; n.fillRect(0, 0, V.w, V.h); } n.fillStyle = Hatch.use(n, i, ox, oy, z); n.fillRect(0, 0, V.w, V.h); n.globalAlpha = 1; n.globalCompositeOperation = 'destination-out'; n.fillStyle = '#000'; for (const h of holes) if ((h.lv || 0) <= i) { const Q = h.P(RING[i - (h.lv || 0)] * (h.g || 1)); if (Q && Q.length > 5) { n.beginPath(); pathOf(n, ragged(Q, 9, sd + i * 7 + (h.seed || 0))); n.closePath(); n.fill(); } } } n.globalCompositeOperation = 'source-over'; if (o.text) { INK = CREAM; o.text(n); INK = BLK; flat(n); n.globalCompositeOperation = 'destination-out'; for (const h of holes) { const Q = h.P(3); if (Q && Q.length > 5 && !h.lv) { n.beginPath(); pathOf(n, Q); n.closePath(); n.fill(); } } n.globalCompositeOperation = 'source-over'; } c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Over.cv, 0, 0); }
const pool = () => ({ P: g => L.r > 0 ? disc(L.x, L.y, L.r + g * Math.min(1, L.r / 60), 5) : null, seed: 3 });
// two lights that overlap have to go round the same way, or they cancel out
const wound = P => { let a = 0; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) a += (P[j] - P[i]) * (P[j + 1] + P[i + 1]); return a < 0 ? rev(P) : P; };
// the whole picture. dark: the scene in white pen. lit: the scene in ink. only the lit part of the lit one shows
function picture(c, S, holes, o = {}) { const cam = S.cam; if (o.dim) { palette(false); cam.on(c); S.lit(c); } else { palette(true); cam.on(c); S.dark(c); palette(false); const H = holes.map(h => h.P(RING[3] * (h.g || 1) + 6)).filter(q => q && q.length > 5).map(wound); if (H.length) { c.save(); flat(c); c.beginPath(); for (const q of H) { pathOf(c, q); c.closePath(); } c.clip(); cam.on(c); S.lit(c); c.restore(); if (S.after) { flat(c); S.after(c); } c.save(); flat(c); c.beginPath(); for (const q of H) { pathOf(c, q); c.closePath(); } c.clip(); night(c, holes, { ox: cam.ox(), oy: cam.oy(), z: cam.z }); c.restore(); } return; }
  night(c, holes, { ox: cam.ox(), oy: cam.oy(), z: cam.z, depth: o.depth, text: o.text }); }
// marker: broad, flat, a bit see-through where it overlaps. only ever for light
function marker(c, P, w, col, a, seed, f) { if (REC) return jot(P, pathLen(P) * .8, (c, f) => marker(c, P, w, col, a, seed, f)); c.save(); c.globalCompositeOperation = NIGHT ? 'source-over' : 'multiply'; const e = ink(c, wob(P, .8, seed), { w, seed, col, a, t0: .9, t1: .9, jit: .5, f, pr: u => .96 + .05 * Math.sin(u * 9 + seed) }); c.restore(); return e; }
function markerFill(c, S, gap, ang, col, a, seed, f = 1) { if (REC) return jot(S, pathLen(S) * 1.1, (c, f) => markerFill(c, S, gap, ang, col, a, seed, f)); let e = null; c.save(); c.beginPath(); pathOf(c, S); c.closePath(); c.clip(); c.globalCompositeOperation = 'multiply'; const Q = rot(S, -ang); let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (let i = 0; i < Q.length; i += 2) { x0 = Math.min(x0, Q[i]); x1 = Math.max(x1, Q[i]); y0 = Math.min(y0, Q[i + 1]); y1 = Math.max(y1, Q[i + 1]); } y1 = lerp(y0, y1, f); for (let y = y0 + gap * .4, i = 0; y < y1 + gap * .5; y += gap * .93, i++) e = ink(c, rot(wob([x0 - 4, y, x1 + 4, y + (hash(seed + i) - .5) * 3], .7, seed + i), ang), { w: gap * 1.12, seed: seed + i, col, a: a * (.85 + .3 * hash(seed + i * 3)), t0: 1, t1: 1, jit: .3 }); c.restore(); return e; }

// ---------- time: a scene is a script that can wait ----------
class Co { constructor(g) { this.g = g; this.w = 0; this.done = false; } step(dt) { let n = 0; while (!this.done && n++ < 60) { const w = this.w; if (typeof w === 'number') { this.w -= dt; if (this.w > 0) return; dt = Math.max(0, -this.w); this.w = null; } else if (typeof w === 'function') { if (!w()) return; dt = 0; this.w = null; } else if (w instanceof Co) { if (!w.done) return; dt = 0; this.w = null; } const r = this.g.next(); if (r.done) { this.done = true; return; } this.w = r.value; if (!r.value) { this.w = 1e-6; return; } } } } // yield 0: come back next frame
const G = { t: 0, scene: null, co: [], ink: [], frame: 0, fast: 1, log: [], did: {} };
const go = g => { const c = new Co(g); G.co.push(c); return c; };
const until = (f, max) => { const t = G.t; return () => f() || (max && G.t - t > max); };
function tick(dt) { G.t += dt; G.dt = dt; G.frame++; BOIL = Math.floor(G.t * 7) % 4; light(dt); for (const c of G.co.slice()) c.step(dt); G.co = G.co.filter(c => !c.done); if (G.scene) { G.scene.age += dt; G.scene.update && G.scene.update(dt); } Quip.tick(dt); Under.tick(dt); Hand.tick(dt); Voice.tick(dt); Snd.tick(dt); }
function draw() { const c = C; CTX.c = c; palette(false); flat(c); if (G.scene) G.scene.draw(c); flat(c); Paper.grain(c, G.scene && G.scene.cam ? G.scene.cam.ox() : 0, G.scene && G.scene.cam ? G.scene.cam.oy() : 0, G.scene && G.scene.cam ? Math.max(.7, G.scene.cam.z) : 1); if (G.black > 0) { c.fillStyle = `rgba(16,13,12,${G.black})`; c.fillRect(0, 0, V.w, V.h); } Under.draw(c); Caps.draw(c); }
function play(S) { G.co = []; G.scene = S; S.age = 0; S.words = S.words || []; if (S.enter) S.enter(); if (S.script) go(S.script()); if (S.cam && !S.cam.set) S.cam.set = 1; }
