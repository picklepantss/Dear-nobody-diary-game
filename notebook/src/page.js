// ---------- the page: where it is on the screen, and what it looks like right now ----------
const RULE0 = 19, RULE = 6.5; // the first ruled line, and how far down the next one is
const View = { w: 390, h: 740, dpr: 1, s: 3.9, ox: 0, oy: 0, tilt: 0, dx: 0, dy: 0, gy: 0, sheet: [100, 183], sy: 0,
  fit(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; const H = 183, room = w / h > .75 ? .94 : 1; this.s = Math.min(w / 100, h * room / H); if (w / 100 < this.s * 1.06) this.s = w / 100; const wide = w - this.s * 100 > 4; this.sheet = [100, wide ? Math.max(H, 0) : Math.max(H, h / this.s + 4)]; this.ox = (w - this.s * 100) / 2; this.oy = wide ? Math.max(this.s * 1.5, (h - this.s * H) / 2) : 0;
    // a phone on its side: come in close, and push the notebook up as she goes
    this.near = h < 560 && w / h > 1.1; if (this.near) { this.s = Math.min(w / 112, h / 82); this.ox = (w - this.s * 100) / 2; this.oy = this.s * 1.5; } else this.sy = 0; },
  // finger -> millimetres, and the other way
  mm(x, y) { const c = Math.cos(-this.tilt), s = Math.sin(-this.tilt), cx = this.w / 2, cy = this.h * .55, X = x - cx, Y = y - cy; return [(X * c - Y * s + cx - this.ox) / this.s - this.dx, (X * s + Y * c + cy - this.oy) / this.s - this.dy - this.gy - this.sy]; },
  bump(x, y, k = 1) { this.vy = (this.vy || 0) + 9 * k; this.vt = (this.vt || 0) + (x - 50) * .0009 * k; },
  // the notebook's on somebody's knees. it's never completely still
  tick(dt) { if (this.near) { const seen = this.h / this.s, y = Cover.on ? 66 : Mom.on ? Mom.y + 6 : Pen.y; this.sy = approach(this.sy, clamp(seen * (Cover.on ? .5 : .62) - y, seen - 186, 0), 2.2, dt); } const n = Math.max(1, Math.ceil(dt / .01)), h = dt / n; for (let i = 0; i < n; i++) { this.vy = (this.vy || 0) + (-260 * this.dy + (this.py || 0) * 260 - 17 * (this.vy || 0)) * h; this.dy += this.vy * h; this.vx = (this.vx || 0) + (-260 * this.dx + (this.px || 0) * 260 - 17 * (this.vx || 0)) * h; this.dx += this.vx * h; this.vt = (this.vt || 0) + (-220 * this.tilt + (this.pt || 0) * 220 - 15 * (this.vt || 0)) * h; this.tilt += this.vt * h; } },
  put() { const c = Math.cos(this.tilt), s = Math.sin(this.tilt), k = this.s, cx = this.w / 2, cy = this.h * .55, ex = this.ox + this.dx * k - cx, ey = this.oy + (this.dy + this.gy + this.sy) * k - cy, W = 2 / this.w, H = -2 / this.h; return [k * c * W, k * s * H, 0, -k * s * W, k * c * H, 0, (ex * c - ey * s + cx) * W - 1, (ex * s + ey * c + cy) * H + 1, 1]; },
  matrix() { const a = this.mm(0, 0), b = this.mm(this.w, 0), c = this.mm(0, this.h); return [b[0] - a[0], b[1] - a[1], 0, c[0] - a[0], c[1] - a[1], 0, a[0], a[1], 1]; } };
// the light in the room, and the place on the page where it's shining back at you
const ROOMS = {
  lamp: { at: [116, -30, 88], lamp: [1.3, 1.12, .87], air: [.05, .048, .06], sheen: [1.12, .93, .70], by: [66, 7.6], day: 0, dark: 1 },
  off: { at: [-60, 40, 150], lamp: [.055, .066, .098], air: [.012, .014, .022], sheen: [.10, .13, .2], by: [40, 12], day: 0, dark: 1 },
  hall: { at: [-46, 18, 74], lamp: [1.4, 1.06, .62], air: [.026, .026, .036], sheen: [1.15, .86, .5], by: [52, 4.7], day: 0, dark: 1 },
  day: { at: [-30, -70, 170], lamp: [1.0, 1.08, 1.2], air: [.16, .175, .20], sheen: [.86, .95, 1.08], by: [48, 11], day: 1, dark: 1 },
};
const Light = { x: 92, y: 6, on: 1, lean: 0, free: true, auto: null, want: null, rest: [92, 7], moved: -9, touch: false, r: JSON.parse(JSON.stringify(ROOMS.lamp)), wedge: [0, 0, 0, 0], shade: [0, 0, 1, 0], bead: [0, 0, 1, 0],
  // how much the light shines back at you off this spot. the same sum the shader does
  hits(x, y) { const R = this.r, X = x - this.x, Y = y - this.y, a = (.9986 * X - .052 * Y) / R.by[0], b = (.052 * X + .9986 * Y) / R.by[1], l = a * a + b * b; return Math.exp(-l * l * l * .8) * Math.min(1, this.on); },
  // are you holding it, or did you put it down
  held() { return !!this.want && (Loop.t - this.moved < (this.touch ? 7 : 2.4)); },
  // somebody else tips the page. you get it back the moment you want it, unless it's been ages
  lend(x, y, force) { if (force || !this.held()) this.auto = [x, y]; else this.auto = null; },
  tick(dt) { const h = this.held(), br = [Math.sin(Loop.t * .53) * 1.1, Math.sin(Loop.t * .81 + 1) * .55]; let t, r;
    if (Mom.on) { const k = h ? .72 : 0, q = Mom.shake; t = [lerp(Mom.x, h ? this.want[0] : 0, k * .8), lerp(Mom.y, h ? this.want[1] : 0, k)]; r = h ? 4.5 : Mom.r; if (q) { t[0] += (hash(Math.floor(Loop.t * 11)) - .5) * q * 5; t[1] += (hash(Math.floor(Loop.t * 11) + 50) - .5) * q * 1.6; } const s = this.shade; s[0] = lerp(s[0], 63 + (Mom.x - 40) * .25 - this.lean * 6 + Math.sin(Loop.t * .6) * 1.2, dt * 2.2); s[1] = lerp(s[1], Mom.y + 74 - this.lean * 30 + Math.sin(Loop.t * 1.1) * 1.1, dt * 2.2); }
    else if (this.auto) { t = this.auto; r = 2.1; } else if (h) { t = this.want; r = 11; } else if (Cover.on) { t = [44, 101 + Math.sin(Loop.t * .55 - 1.2) * 15]; r = 1.4; } else { t = this.rest; r = .9; if (Story.hint) { const u = (Loop.t * .28) % 1; if (u < .3) { t = [30, 7 + 17 * Math.sin(u / .3 * Math.PI)]; r = 3; } } }
    this.x = approach(this.x, t[0] + br[0], r, dt); this.y = approach(this.y, t[1] + br[1], r, dt); const k = Mom.on ? .4 : 1; View.pt = (Mom.on ? -.045 : 0) + (50 - this.x) * .00011 * k; View.py = (View.py || 0) + (this.y - 60) * .0035 * k; View.px = (View.px || 0) + (this.x - 50) * .004 * k; },
  room(name, k = 1) { const R = ROOMS[name], q = this.r; for (const p in R) if (Array.isArray(R[p])) for (let i = 0; i < R[p].length; i++) q[p][i] = lerp(q[p][i], R[p][i], k); else q[p] = lerp(q[p], R[p], k); } };

// a wire, along the top
function makeWire() { const k = 12, c = document.createElement('canvas'); c.width = 100 * k; c.height = 21 * k; const x = c.getContext('2d'), r = rng(5); x.scale(k, k); x.translate(0, 7); x.lineCap = 'round';
  for (let i = 0; i < 15; i++) { const X = 4.1 + i * 6.56 + (r() - .5) * .22, Y = 5.6 + (r() - .5) * .2, lean = 1.5 + (r() - .5) * .3; const path = (dx, dy) => { x.beginPath(); x.moveTo(X + dx, Y + .2 + dy); x.bezierCurveTo(X - .15 + dx, 2.6 + dy, X + lean * .45 + dx, -1.4 + dy, X + lean + dx, -6.2 + dy); };
    x.fillStyle = 'rgba(62,57,58,.55)'; x.beginPath(); x.ellipse(X + .08, Y + .22, 1.52, 1.5, 0, 0, TAU); x.fill(); x.fillStyle = '#020202'; x.beginPath(); x.ellipse(X, Y, 1.46, 1.42, 0, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.rect(0, .1, 100, 30); x.clip(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1.25; path(-.85, .75); x.stroke(); x.restore();
    x.strokeStyle = '#0b0a0b'; x.lineWidth = 1.16; path(0, 0); x.stroke(); x.strokeStyle = '#4a4545'; x.lineWidth = .92; path(0, 0); x.stroke(); x.strokeStyle = '#8b8380'; x.lineWidth = .42; path(.13, 0); x.stroke(); x.strokeStyle = '#f3e9dc'; x.lineWidth = .15; path(.2, 0); x.stroke(); }
  return c; }
const seen = new Float32Array(26);
Ink.show = function (o = {}) { const gl = this.gl, R = Light.r; if (typeof Secret !== 'undefined') { seen.fill(0); for (const q of Secret.all) seen[q.n] = q.seen; } if (!this.wire) this.wire = this.picture(makeWire()); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.disable(gl.BLEND);
  this.use('page', { uSee: View.matrix(), uSize: [this.W, this.H], uSheet: View.sheet, uPx: Math.max(1 / this.K, .5 / (View.s * View.dpr)), uNow: this.now, uCover: o.cover ? 1 : 0, uLampAt: R.at, uLamp: R.lamp, uAir: R.air, uSheen: R.sheen, uSheenAt: [Light.x, Light.y], uSheenBy: R.by, uSheenOn: Light.on, uDay: R.day, uDark: R.dark, uWedge: Light.wedge, uShade: Light.shade, uBead: Light.bead, uSeen: seen }, { tPage: this.page, tLive: this.live, tWet: this.wet, tPaper: this.paper, tWire: this.wire });
  gl.bindVertexArray(this.vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); };

// put strokes on the page. from and to are how far through them the pen is, 0..1 of the time it takes
class Writing {
  constructor(S, kind, o = {}) { this.S = S; this.kind = kind; this.r = o.r || S.r || .28; this.C = clock(S, o.v); this.k = 0; this.i = 0; this.s = 0; this.seed = o.seed || Math.floor(hash(S.length * 7 + (S.x || 0) * 3 + (S.y || 0) * 11) * 997); this.flow = o.flow || 1; this.dries = S.map((_, i) => hash(this.seed + i * 5) < (o.dry == null ? .05 : o.dry)); this.speed = 0; this.x = S[0] ? S[0].p[0] : 0; this.y = S[0] ? S[0].p[1] : 0; this.down = false; }
  get over() { return this.k >= this.S.length; }
  // move the pen on to time t (in its own seconds, up to this.C.d)
  to(t) { const S = this.S, T = this.C.T; let moved = 0, dirty = false; this.down = false;
    while (this.k < S.length) { const p = S[this.k].p, a = T[this.k], n = p.length / 2; if (t < a[0]) break; if (this.i === 0) { this.s = 0; this.x = p[0]; this.y = p[1]; this.blob(p[0], p[1], 1.12); this.i = 1; dirty = true; }
      while (this.i < n && a[this.i] <= t) { const i = this.i, x = p[2 * i], y = p[2 * i + 1], d = dist(this.x, this.y, x, y), v = d / Math.max(1e-4, a[i] - a[i - 1]); this.w0 = this.w0 || 1; const w = lerp(this.w0, 1.1 - .2 * clamp(v / 90), .3), dryish = this.dries[this.k] ? clamp(this.s / 1.6) : 1, fl = this.flow * lerp(1, .78, clamp((v - 45) / 60)) * lerp(.45, 1, dryish); this.piece(this.x, this.y, x, y, this.w0, w, this.s, this.s + d, fl); this.w0 = w; this.s += d; moved += d; this.x = x; this.y = y; this.i++; dirty = true; }
      if (this.i < n) { this.down = true; break; } this.blob(this.x, this.y, this.kind === GEL ? 1.1 : 1.02); this.k++; this.i = 0; }
    this.moved = moved; if (dirty) Ink.settle(); return moved; }
  piece(x0, y0, x1, y1, a, b, s0, s1, fl) { Ink.put(this.kind, x0, y0, x1, y1, this.r * a, this.r * b, s0, s1, fl, this.seed + this.k * 3 % 97); }
  blob(x, y, k) { Ink.put(this.kind, x, y, x + .01, y, this.r * k, this.r * k, this.s, this.s + .01, 1, this.seed); }
  all() { this.to(1e9); return this; }
}
