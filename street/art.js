// Dear Nobody: the art and the sound. the cast, the chalk, the paper, her handwriting.
// lifted as it was from the version 36 walk (old/walk-36.html). play.js decides what happens; this file only draws it.
'use strict';
// ---------- basics ----------
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const CSSV = getComputedStyle(document.documentElement), cv = n => CSSV.getPropertyValue(n).trim();
const INK = cv('--ink') || '#f2efff', DIM = cv('--ink-dim') || '#77738c', RED = cv('--gel-red') || '#ef4d6b';
const PAPER = cv('--paper') || '#0b0b0f', RULE = cv('--rule') || '#171b27';
const FACE = { hand: cv('--hand') || 'cursive', scrawl: cv('--scrawl') || 'cursive' };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => performance.now() / 1000;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return n >>> 0; }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------- the pen: every line is re-drawn with fresh wobble 8x a second ("line boil") ----------
const Pen = {
  c: null, boil: 0, r: Math.random, w: 1.2, S: [], wmul: 1,
  begin(seed, w) { this.seed(seed); this.w = w == null ? 1.2 : w; this.S = []; return this; },
  seed(seed) { this.r = mulberry32(hash(((seed | 0) * 31 + this.boil * 977) | 0)); return this; },
  j() { return (this.r() - .5) * 2 * this.w; },
  pts(a) { const s = new Array(a.length); for (let i = 0; i < a.length; i += 2) { s[i] = a[i] + this.j(); s[i + 1] = a[i + 1] + this.j(); } this.S.push(s); return this; },
  line(x1, y1, x2, y2, o) {
    o = o == null ? 2.5 : o;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const a0 = o * this.r(), a1 = o * this.r();
    x1 -= ux * a0; y1 -= uy * a0; x2 += ux * a1; y2 += uy * a1;
    const n = Math.max(1, Math.ceil(L / 14)), bow = (this.r() - .5) * Math.min(5, L * .03), a = [];
    for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(t * Math.PI) * bow; a.push(lerp(x1, x2, t) - uy * b, lerp(y1, y2, t) + ux * b); }
    return this.pts(a);
  },
  poly(p, closed) {
    const a = [], N = p.length / 2, segs = closed ? N : N - 1;
    for (let i = 0; i < segs; i++) {
      const x1 = p[i * 2], y1 = p[i * 2 + 1], k = ((i + 1) % N) * 2, x2 = p[k], y2 = p[k + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 14));
      for (let s = i ? 1 : 0; s <= n; s++) { const t = s / n; a.push(lerp(x1, x2, t), lerp(y1, y2, t)); }
    }
    if (closed) a.push(a[2], a[3]);
    return this.pts(a);
  },
  rect(x, y, w, h) { this.line(x, y, x + w, y); this.line(x + w, y, x + w, y + h); this.line(x + w, y + h, x, y + h); return this.line(x, y + h, x, y); },
  circ(cx, cy, rx, ry, a0, a1) {
    ry = ry || rx; a0 = a0 || 0; if (a1 == null) a1 = TAU + .4;
    const n = Math.max(8, Math.ceil((rx + ry) * Math.abs(a1 - a0) / 10)), off = a1 - a0 > TAU ? this.r() * TAU : 0, a = [];
    for (let i = 0; i <= n; i++) { const t = off + a0 + (a1 - a0) * i / n, k = 1 + (this.r() - .5) * .07; a.push(cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k); }
    return this.pts(a);
  },
  heart(cx, cy, s) {
    const a = [];
    for (let i = 0; i <= 28; i++) { const t = i / 28 * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); a.push(cx + x * s / 16, cy - y * s / 16); }
    return this.pts(a);
  },
  star(cx, cy, r) { const a = []; for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 + i * TAU * 2 / 5; a.push(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } return this.poly(a, false); },
  zig(x, y, w, h, step) { const a = []; let up = 1; for (let xx = x; xx <= x + w + .1; xx += step) { a.push(xx, up ? y : y + h); up ^= 1; } return this.poly(a, false); },
  // diagonal hatching anchored to the world grid so it doesn't crawl while the camera moves
  hatch(x, y, w, h, gap) {
    gap = gap || 8;
    for (let s = Math.floor((x - h) / gap) * gap; s < x + w; s += gap) {
      let x1 = s, y1 = y + h, x2 = s + h, y2 = y;
      if (x1 < x) { y1 -= x - x1; x1 = x; }
      if (x2 > x + w) { y2 += x2 - (x + w); x2 = x + w; }
      if (x2 - x1 > 2) { this.seed(s * 7 + y); this.line(x1, y1, x2, y2, 0); }
    }
    return this;
  },
  scribble(cx, cy, r, n) { const a = []; let g = this.r() * TAU; for (let i = 0; i < n; i++) { g += .6 + this.r() * 1.8; const q = r * (.3 + this.r() * .7); a.push(cx + Math.cos(g) * q, cy + Math.sin(g) * q * .92); } this.S.push(a); return this; },
  draw(p, col, lw, al) {
    const c = this.c, S = this.S;
    if (p == null) p = 1;
    if (!S.length || p <= 0) { this.S = []; return; }
    let tot = 0; for (const s of S) tot += s.length / 2;
    let lim = p >= 1 ? 1e9 : Math.floor(tot * p);
    c.strokeStyle = col || INK; c.lineWidth = lw || 2; c.globalAlpha = al == null ? 1 : al;
    c.beginPath();
    for (const s of S) {
      if (lim < 2) break;
      const n = s.length / 2, m = Math.min(n, lim); lim -= m;
      c.moveTo(s[0], s[1]);
      for (let i = 1; i < m - 1; i++) { const x = s[i * 2], y = s[i * 2 + 1]; c.quadraticCurveTo(x, y, (x + s[i * 2 + 2]) / 2, (y + s[i * 2 + 3]) / 2); }
      c.lineTo(s[(m - 1) * 2], s[(m - 1) * 2 + 1]);
    }
    c.stroke(); c.globalAlpha = 1; this.S = [];
  }
};
// on the ink layer, "paper" fills erase the ink behind them, so the real paper (and its lines) shows through
function fillPoly(p, col, al) { const c = Pen.c, er = col === PAPER && typeof ctxMain !== 'undefined' && c !== ctxMain; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col; if (er) c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
function fillCirc(x, y, r, col, al) { const c = Pen.c, er = col === PAPER && typeof ctxMain !== 'undefined' && c !== ctxMain; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col; if (er) c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }

// ---------- handwriting: per-letter wobble, reveal by character count ----------
// markup: ~struck out~  _underlined_  ^red gel pen^
const Hand = {
  wc: new Map(), pc: new Map(),
  parse(str) {
    let r = this.pc.get(str); if (r) return r;
    r = []; let st = 0, ul = 0, red = 0;
    for (const ch of str) { if (ch === '~') { st ^= 1; continue; } if (ch === '_') { ul ^= 1; continue; } if (ch === '^') { red ^= 1; continue; } r.push({ ch, st, ul, red }); }
    this.pc.set(str, r); return r;
  },
  cw(c, font, ch) { const k = font + ch; let w = this.wc.get(k); if (w == null) { c.font = font; w = c.measureText(ch).width; this.wc.set(k, w); } return w; },
  len(str) { return this.parse(str).length; },
  width(c, str, sz, face) { const font = sz + 'px ' + (face || FACE.hand); let w = 0; for (const g of this.parse(str)) w += this.cw(c, font, g.ch); return w; },
  write(c, str, x, y, sz, n, o) {
    o = o || {};
    const face = o.face || FACE.hand, font = sz + 'px ' + face, gl = this.parse(str), col = o.col || INK, al = o.alpha == null ? 1 : o.alpha;
    if (n == null) n = 1e9;
    if (o.align && o.align !== 'left') { let w = 0; for (const g of gl) w += this.cw(c, font, g.ch); x -= o.align === 'center' ? w / 2 : w; }
    const rng = mulberry32(hash((o.seed || strHash(str)) + Pen.boil * 7)), wob = o.wob == null ? 1 : o.wob;
    c.font = font; c.textBaseline = 'alphabetic'; c.globalAlpha = al;
    let cx = x, run = null; const marks = [];
    for (let i = 0; i < gl.length && i < n; i++) {
      const g = gl[i], w = this.cw(c, font, g.ch), r1 = rng(), r2 = rng();
      if (g.ch !== ' ') {
        c.save(); c.translate(cx + w / 2, y + (r2 - .5) * sz * .06 * wob); c.rotate((r1 - .5) * .1 * wob);
        c.fillStyle = g.red ? RED : col; c.fillText(g.ch, -w / 2, 0); c.restore();
      }
      if (g.st || g.ul) {
        const key = g.st + '' + g.ul + g.red;
        if (run && run.key === key && run.end === cx) run.end = cx + w; else { run = { key, st: g.st, ul: g.ul, red: g.red, a: cx, end: cx + w }; marks.push(run); }
      }
      cx += w;
    }
    c.globalAlpha = 1;
    for (const m of marks) {
      Pen.begin(hash(m.a | 0), .7);
      if (m.st) { Pen.line(m.a - 2, y - sz * .26, m.end + 2, y - sz * .31, 1); Pen.line(m.end + 1, y - sz * .36, m.a - 1, y - sz * .2, 1); }
      if (m.ul) Pen.line(m.a, y + sz * .12, m.end, y + sz * .1, 2);
      Pen.draw(1, m.red ? RED : col, Math.max(1.4, sz * .055), al);
    }
    return cx - x;
  }
};


// ---------- sound: tiny synths, nothing loaded ----------
const Snd = {
  a: null, m: null, on: true, nb: null, rain: null, wantRain: false,
  init() {
    if (this.a) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.a = new AC(); this.m = this.a.createGain(); this.m.gain.value = this.on ? .8 : 0; this.m.connect(this.a.destination);
      const n = this.a.sampleRate; this.nb = this.a.createBuffer(1, n, n); const d = this.nb.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.a = null; }
  },
  wake() { // v26: iphones only unlock web audio from a finished tap, and only keep it if something plays right then
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { } // plays even with the ringer off
    this.init(); if (!this.a) return; if (this.a.state !== 'running') this.a.resume();
    if (!this.unlocked) { try { const b = this.a.createBuffer(1, 1, 22050), s = this.a.createBufferSource(); s.buffer = b; s.connect(this.a.destination); s.start(0); this.unlocked = true; } catch (e) { } }
    this.rainOn(this.wantRain);
  },
  setOn(v) { this.on = v; if (this.m) this.m.gain.setTargetAtTime(v ? .8 : 0, this.a.currentTime, .05); },
  tone(f, d, type, vol, f2, t) {
    const a = this.a; if (!a) return; t = t || a.currentTime;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(this.m); o.start(t); o.stop(t + d + .05);
  },
  noise(d, vol, freq, q, t, type) {
    const a = this.a; if (!a) return; t = t || a.currentTime;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.nb; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.m); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  },
  sfx(n) {
    if (!this.a || !this.on) return; const t = this.a.currentTime;
    switch (n) {
      case 'jump': this.noise(.08, .1, 2600, 1.5); this.tone(330, .12, 'triangle', .05, 520); break;
      case 'heart': this.tone(659, .18, 'sine', .08); this.tone(988, .32, 'sine', .06, 0, t + .08); break;
      case 'stomp': this.tone(150, .18, 'square', .05, 60); this.noise(.12, .1, 500, .8); break;
      case 'die': this.noise(.45, .16, 1800, .6); this.tone(300, .45, 'sawtooth', .04, 80); break;
      case 'boing': this.tone(170, .28, 'triangle', .1, 560); break;
      case 'page': this.noise(.55, .1, 2800, .4, 0, 'highpass'); break;
      case 'scratch': this.noise(.03, .02, 4200, 2); break;
      case 'check': this.tone(523, .15, 'triangle', .06); this.tone(784, .28, 'triangle', .05, 0, t + .1); break;
    }
  },
  rainOn(v) {
    this.wantRain = v; const a = this.a; if (!a) return;
    if (v && !this.rain) {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = this.nb; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1500;
      g.gain.value = 0; g.gain.setTargetAtTime(.07, a.currentTime, .8);
      s.connect(f); f.connect(g); g.connect(this.m); s.start(); this.rain = { s, g };
    } else if (!v && this.rain) {
      const r = this.rain; r.g.gain.setTargetAtTime(0, a.currentTime, .3);
      setTimeout(() => { try { r.s.stop(); } catch (e) { } }, 1500); this.rain = null;
    }
  }
};

// little chord loops; each diary entry gets its own mood
const Music = {
  cfg: null, step: 0, next: 0, iv: 0,
  set(cfg) { this.cfg = cfg; this.step = 0; if (!this.iv) this.iv = setInterval(() => this.tick(), 50); },
  tick() {
    const a = Snd.a; if (!a || !this.cfg || !Snd.on || a.state !== 'running') return;
    const sp = 60 / this.cfg.bpm / 2;
    if (this.next < a.currentTime) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .2) { this.note(this.step, this.next); this.next += sp; this.step++; }
  },
  note(s, t) {
    const c = this.cfg, ch = c.prog[Math.floor(s / 8) % c.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const pat = c.pat || [0, 1, 2, 1, 0, 2, 1, 2], o = c.oct || 0, v = c.vol || .03;
    Snd.tone(hz(ch[pat[i]] + o + (i === 5 && !c.drums ? 12 : 0)), c.len || .55, c.wave || 'triangle', v, 0, t);
    if (i === 0) Snd.tone(hz(ch[0] - 12 + Math.min(o, 0)), 1.5, 'sine', v * 1.4, 0, t);
    if (c.drums) {
      if (i === 0 || i === 4 || (c.drums > 1 && i === 7)) Snd.tone(120, .16, 'sine', .13, 40, t);
      if (i === 2 || i === 6) Snd.noise(.13, .06, 1800, .7, t);
      Snd.noise(.03, .018, 7000, 1, t);
    }
  }
};
const SONGS = {
  title: { bpm: 70, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], oct: 12, vol: .028, wave: 'sine' },
  school: { bpm: 92, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], oct: 12, vol: .026 },
  room: { bpm: 76, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], oct: 12, vol: .03, wave: 'sine' },
  rain: { bpm: 84, prog: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]], oct: 12, vol: .026 },
  show: { bpm: 152, prog: [[52, 59, 64], [48, 55, 60], [55, 62, 67], [50, 57, 62]], wave: 'sawtooth', vol: .014, drums: 2, len: .16, pat: [0, 1, 2, 1, 0, 1, 2, 1] },
  loud: { bpm: 144, prog: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]], wave: 'square', vol: .011, drums: 1, len: .14, oct: 12 },
  end: { bpm: 80, prog: [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], oct: 12, vol: .03, wave: 'sine' }
};

// ---------- v2 engine upgrades: rougher pen, plucked guitar, Wren's handwriting ----------
FACE.wren = '"Gochi Hand","Marker Felt","Comic Sans MS",cursive';
Pen.rough = true;
// v5: every line is a pressure ribbon, not a stroke. it starts thin, swells, wavers, and flicks off at the end,
// like a kid pressing a gel pen into the page. faint lines (pencil ghosts) are filled with graphite grain instead of flat ink.
const PENCIL = (() => {
  const g = document.createElement('canvas'); g.width = g.height = 48; const x = g.getContext('2d'), r = mulberry32(77);
  for (let i = 0; i < 520; i++) { x.globalAlpha = .25 + r() * .75; x.fillStyle = r() < .7 ? '#ecd6b3' : '#c39d72'; x.fillRect(r() * 48, r() * 48, .5 + r() * 1.1, .4 + r() * .7); }
  return g;
})();
function smoothPts(s, m) { // one Chaikin pass: rounder curves without the old quadratic stroke
  if (m < 3) return s.slice(0, m * 2);
  const o = [s[0], s[1]];
  for (let i = 0; i < m - 1; i++) { const x0 = s[i * 2], y0 = s[i * 2 + 1], x1 = s[i * 2 + 2], y1 = s[i * 2 + 3]; o.push(x0 * .75 + x1 * .25, y0 * .75 + y1 * .25, x0 * .25 + x1 * .75, y0 * .25 + y1 * .75); }
  o.push(s[(m - 1) * 2], s[(m - 1) * 2 + 1]); return o;
}
Pen.draw = function (p, col, lw, al) {
  const c = this.c, S = this.S, r = this.r;
  if (p == null) p = 1;
  if (!S.length || p <= 0) { this.S = []; return; }
  col = col || INK; lw = lw || 2; al = al == null ? 1 : al;
  const pencil = col === DIM || al < .5;
  if (pencil && !c.__pp) c.__pp = c.createPattern(PENCIL, 'repeat');
  let tot = 0; for (const s of S) tot += s.length / 2;
  let lim = p >= 1 ? 1e9 : Math.floor(tot * p);
  c.fillStyle = pencil ? c.__pp : col; c.globalAlpha = pencil ? Math.min(1, al * 1.5) : al;
  const base = lw * (pencil ? .9 : 1.22) * (this.wmul || 1);
  c.beginPath();
  for (const s0 of S) {
    if (lim < 2) break;
    const n = s0.length / 2, m = Math.min(n, lim); lim -= m;
    const full = smoothPts(s0, n), q = smoothPts(s0, m), k = q.length / 2; if (k < 2) continue;
    let L = 0; for (let i = 2; i < full.length; i += 2) L += Math.hypot(full[i] - full[i - 2], full[i + 1] - full[i - 1]);
    const tin = Math.min(7, L * .22), tout = Math.min(16, L * .35), ph = r() * 9, ph2 = r() * 9, press = .85 + r() * .3;
    const lx = new Array(k), ly = new Array(k), rx = new Array(k), ry = new Array(k);
    let d = 0;
    for (let i = 0; i < k; i++) {
      const x = q[i * 2], y = q[i * 2 + 1];
      if (i) d += Math.hypot(x - q[i * 2 - 2], y - q[i * 2 - 1]);
      const a = Math.max(0, i - 1), b = Math.min(k - 1, i + 1);
      let nx = -(q[b * 2 + 1] - q[a * 2 + 1]), ny = q[b * 2] - q[a * 2]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const tIn = tin > 0 ? Math.min(1, d / tin) : 1, tOut = tout > 0 ? Math.min(1, (L - d) / tout) : 1;
      const taper = Math.pow(tIn, .45) * Math.pow(Math.max(0, tOut), .8);
      const pool = pencil ? 0 : .55 * Math.max(0, 1 - d / 5) * Math.min(1, L / 20); // ink pools a little where the pen lands
      const wav = .78 + .3 * Math.sin(d * .045 + ph) + .18 * Math.sin(d * .16 + ph2) + .08 * Math.sin(d * .6 + ph);
      const h = base * press * ((.22 + .78 * taper) * wav + pool) * .5;
      const tr = (Math.sin(d * .23 + ph2 * 3) * .45 + Math.sin(d * .71 + ph) * .25) * Math.min(1, lw / 1.6); // a kid's hand isn't steady
      const cx = x + nx * tr, cy = y + ny * tr;
      lx[i] = cx + nx * h; ly[i] = cy + ny * h; rx[i] = cx - nx * h; ry[i] = cy - ny * h;
    }
    // all ribbons go in one path; each is wound the same way so overlaps add up instead of cancelling
    let ar = 0; for (let i = 1; i < k; i++) ar += (lx[i] - lx[i - 1]) * (ly[i] + ly[i - 1]) + (rx[i - 1] - rx[i]) * (ry[i - 1] + ry[i]);
    if (ar >= 0) { c.moveTo(lx[0], ly[0]); for (let i = 1; i < k; i++) c.lineTo(lx[i], ly[i]); for (let i = k - 1; i >= 0; i--) c.lineTo(rx[i], ry[i]); }
    else { c.moveTo(rx[0], ry[0]); for (let i = 1; i < k; i++) c.lineTo(rx[i], ry[i]); for (let i = k - 1; i >= 0; i--) c.lineTo(lx[i], ly[i]); }
    c.closePath();
  }
  c.fill();
  if (this.rough && !pencil) { // a faint second pass, a bit off: the "went over it twice" look
    c.strokeStyle = col; c.globalAlpha = al * .22; c.lineWidth = lw * .4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); lim = p >= 1 ? 1e9 : Math.floor(tot * p);
    for (const s of S) {
      if (lim < 2) break; const n = s.length / 2, m = Math.min(n, lim); lim -= m;
      c.moveTo(s[0] + (r() - .5) * 2.2, s[1] + (r() - .5) * 2.2);
      for (let i = 1; i < m; i++) c.lineTo(s[i * 2] + (r() - .5) * 2.2, s[i * 2 + 1] + (r() - .5) * 2.2);
    }
    c.stroke();
  }
  c.globalAlpha = 1; this.S = [];
};
// Karplus-Strong plucked string: a burst of noise fed through a tiny averaging delay line
Snd.ks = new Map();
Snd.pluck = function (freq, t, vol, dur) {
  const a = this.a; if (!a) return;
  const key = Math.round(freq * 4); let buf = this.ks.get(key);
  if (!buf) {
    const sr = a.sampleRate, len = Math.floor(sr * (dur || 1.9)), N = Math.max(2, Math.round(sr / freq));
    buf = a.createBuffer(1, len, sr); const d = buf.getChannelData(0), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0; for (let i = 0; i < len; i++) { const nx = idx + 1 === N ? 0 : idx + 1, v = ring[idx]; d[i] = v; ring[idx] = .4985 * (v + ring[nx]); idx = nx; }
    this.ks.set(key, buf);
  }
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 2600; s.buffer = buf; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(this.m); s.start(t);
};
const _note = Music.note.bind(Music);
Music.note = function (s, t) {
  const c = this.cfg; if (!c.guitar) return _note(s, t);
  const ch = c.prog[Math.floor(s / 8) % c.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const pat = c.pat || [0, 1, 2, 1, 0, 2, 1, 2], o = c.oct || 0, v = c.vol || .12;
  Snd.pluck(hz(ch[pat[i]] + o + (i === 5 ? 12 : 0)), t + Math.random() * .012, v * (i % 2 ? .75 : 1));
  if (i === 0) Snd.pluck(hz(ch[0] - 12 + o), t, v * 1.1, 2.6);
  if (c.drums) { if (i === 0 || i === 4) Snd.tone(110, .16, 'sine', .1, 42, t); if (i === 2 || i === 6) Snd.noise(.12, .045, 1800, .7, t); Snd.noise(.025, .012, 7000, 1, t); }
};
Object.assign(SONGS, {
  gTitle: { guitar: 1, bpm: 64, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], vol: .1 },
  gHall: { guitar: 1, bpm: 84, prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], vol: .085 },
  gLoud: { guitar: 1, bpm: 100, prog: [[57, 64, 69], [53, 60, 65], [48, 55, 60], [55, 62, 67]], vol: .14, drums: 1, pat: [0, 2, 1, 2, 0, 2, 1, 2] },
  gHome: { guitar: 1, bpm: 70, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .1 },
  gEnd: { guitar: 1, bpm: 76, prog: [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], vol: .1 },
  // v24: the bus stop: slow, room between the notes. the curb: the same chords, and a tune on top (the earbud she gives jess)
  gStop: { guitar: 1, bpm: 58, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .075, rest: [1, 3, 7] },
  gCurb: { guitar: 1, bpm: 64, prog: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], vol: .08, rest: [3, 7], mvol: .11,
    mel: [71, 0, 0, 69, 67, 0, 0, 0, 67, 0, 0, 64, 0, 0, 0, 0, 74, 0, 71, 0, 69, 0, 0, 0, 69, 0, 0, 66, 0, 67, 0, 0] }
});

// ---------- Dear Nobody · "tuesday morning" diary test: core ----------
// the diary is the whole screen. vi writes the morning as it happens; you play inside her scribbles.
const ACC = { pink: cv('--pink') || '#e8a0ae', lav: cv('--lav') || '#ad9fe3', cyan: cv('--cyan') || '#86bccb', yel: cv('--yel') || '#eedc8f' };
const cvs = document.getElementById('game'), ctxMain = cvs.getContext('2d'); let ctx = ctxMain; Pen.c = ctx;
const inkC = document.createElement('canvas'), inkX = inkC.getContext('2d');
let PW = 400, PH = 680; const TOP = 86, BOT = 668, LX = 54, RX = 390;
let W = 0, H = 0, DPR = 1, SAFE = { t: 0, r: 0, b: 0, l: 0 }, touchMode = matchMedia('(pointer: coarse)').matches;
let state = 'title', RT = 0, T = 0, turn = null, snapC = null, fontsReady = false, LAY = null, endT = 0, fx = [];
let FREEZE = null; // when set, everything drawn uses this wobble frame: a finished scribble stops moving
const BOIL = { env: 1.2, char: 4, text: 2, fx: 7 };
const ENVINK = '#c2bdb3'; // v14: backdrop ink, about a fifth dimmer than people
function boil(kind) { Pen.boil = FREEZE != null ? FREEZE : Math.floor(RT * (RM ? 1 : BOIL[kind])); }
const depth = () => 1;
function mkActor(id, x, y, o) {
  return Object.assign({ id, x, y, f: 1, ph: 0, moving: false, mood: 'fine', anim: null, animT: 0, animDur: 0, pose: null,
    blinkT: 1 + Math.random() * 3, fidT: 2 + Math.random() * 4, fid: 0, sit: null, bubble: null, held: null, hop: 0, seed: strHash(id) % 997, scale: .8 }, o || {});
}
function anim(a, name, dur) { if (!a) return; a.anim = name; a.animT = 0; a.animDur = dur || 1.6; const k = SQK[name]; if (k) kick(a, k); }
// v28: every body is a little rubbery. a kick stretches (+) or squashes (-) it, and a spring brings it back with a wobble.
const SQK = { startle: .3, o: .16, wink: .05, cheer: .2, jump: .2, laugh: -.12, embar: -.12, annoyed: -.1, cross: -.06, sad: -.14, sigh: -.16, flex: .14, stretch: .2, scold: .08, drama: .1, shrug: .1, hair: .06, nod: .05, guitar: .08, wave: .06, photo: .05 };
function kick(a, v) { if (a) a.sqv = (a.sqv || 0) + v * 9; }
function stepActor(a, dt) {
  a.blinkT -= dt * (a.id === 'vi' && !a.moving ? .75 : 1); // v31: vi blinks slow when she's bored
  if (a.blinkT < -.13) a.blinkT = Math.random() < .22 ? .16 : 1.8 + Math.random() * 3.8; // sometimes a double blink
  if (a.turnT && a.turnT !== a.tbT && RT - a.turnT < .05) { a.tbT = a.turnT; if (a.blinkT > 0) a.blinkT = 0; } // a blink on every head turn
  a.fidT -= dt; if (a.fidT < 0) { a.fid = 1.7; a.fidT = 5 + Math.random() * 6; } if (a.fid > 0) a.fid -= dt;
  if (a.anim) { a.animT += dt; if (a.animT > a.animDur) a.anim = null; }
  if (a.hop > 0) a.hop = Math.max(0, a.hop - dt * 40);
  // v29: where the eyes go. a target in front: look ahead (+1); behind: side-eye back (-1). sometimes they just glance.
  let tl = 0, tu = 0;
  if (a.lookAt && RT < a.lookAt.until) { const d = Math.sign(a.lookAt.x - a.x) * (a.f || 1); tl = d || 0; }
  else { if (RT > (a.glT || 0)) { a.glT = RT + 1.8 + Math.random() * 3.5; a.glV = Math.random() < .5 ? 0 : (Math.random() * 2 - 1) * .8; a.glE = RT + .5 + Math.random() * .8; } if (RT < (a.glE || 0)) tl = a.glV || 0; }
  if (a.anim === 'annoyed' && (a.id === 'vi' || a.id === 'jess')) { tu = -1; tl = .3; } // the eye roll
  if (a.anim === 'sigh' || a.anim === 'embar' || a.anim === 'sad') tu = .8;
  a.lookL = approach(a.lookL || 0, tl, dt * 9); a.lookU = approach(a.lookU || 0, tu, dt * 7);
  // v28: the spring. laughing keeps bouncing, a nod keeps nodding, landing squashes, starting to walk leans in.
  const air = (a.hy || 0) > 2; if (a.wasAir && !air) kick(a, -.22); a.wasAir = air;
  if (a.moving && !a.wasMoving) kick(a, -.06); a.wasMoving = a.moving;
  if (a.anim === 'laugh' && Math.floor(a.animT * 7) !== a.lb) { a.lb = Math.floor(a.animT * 7); kick(a, -.06); }
  if ((a.anim === 'nod' || a.anim === 'guitar') && Math.floor(a.animT * 4.4) !== a.lb) { a.lb = Math.floor(a.animT * 4.4); kick(a, a.anim === 'guitar' ? -.07 : -.045); }
  a.sqv = (a.sqv || 0) + (-(a.sq || 0) * 190 - (a.sqv || 0) * 11) * dt; a.sq = clamp((a.sq || 0) + a.sqv * dt, -.3, .35);
}
// ---------- people: one procedural body, six silhouettes ----------
// every character is the same rig (legs, torso, arms, head) with its own proportions, hair, clothes, accent and fidget.
const CH = 1.62;
const LOOK = {
  vi:   { leg: 22, tor: 21, head: 10.5, sh: 7, hip: 8, hair: 'vi', top: 'hoodie', acc: 'pink' },
  jess: { leg: 22, tor: 20, head: 10, sh: 6.5, hip: 7, hair: 'curly', top: 'cardi', acc: 'cyan' },
  leo:  { leg: 29, tor: 25, head: 10, sh: 7.5, hip: 7, hair: 'beanie', top: 'hoodie', acc: 'lav' },
  dana: { leg: 24, tor: 20, head: 9.5, sh: 6.5, hip: 7, hair: 'pony', top: 'tee' },
  theo: { leg: 13, tor: 14, head: 10, sh: 5.5, hip: 5.5, hair: 'spiky', top: 'tee', acc: 'yel' },
  mom:  { leg: 25, tor: 24, head: 10, sh: 7, hip: 8.5, hair: 'bun', top: 'cardi', glasses: 1 },
  x:    { leg: 22, tor: 21, head: 10, sh: 6.5, hip: 7, hair: 'plain', top: 'tee' },
  xtall:{ leg: 27, tor: 23, head: 10, sh: 7.5, hip: 7, hair: 'plain', top: 'hoodie' },
  lady: { leg: 24, tor: 25, head: 10, sh: 8, hip: 10, hair: 'net', top: 'cardi' }
};
const NAME = { vi: 'vi', jess: 'jess', leo: 'leo', dana: 'dana', theo: 'theo', mom: 'mom', cat: 'socks' };
const tinyK = a => { const k = a.animT / a.animDur; return k < .1 ? lerp(1, .6, k / .1) : k > .86 ? lerp(.6, 1, (k - .86) / .14) : .6; };
const lookOf = a => LOOK[a.look || a.id] || LOOK.x;
function scaleOf(a) { return depth(a.y) * CH * (a.scale || 1) * (a.anim === 'tiny' ? tinyK(a) : 1); }
function charH(a) { if (a.id === 'cat') return 26 * scaleOf(a); const L = lookOf(a); return ((a.sit ? 0 : L.leg) + L.tor + L.head * 2 + 2) * scaleOf(a) * (1 - .44 * ckOf(a)); }
const talking = a => a.bubble && RT - a.bubble.t0 < .3 + a.bubble.len / 30;

function armPose(a, L, hipY, shY, sh, hx, hy, r, sw) {
  const an = a.anim, sit = a.sit, B = [-sh + 1, shY + 2], F = [sh - 1, shY + 2];
  const mk = (s, e, h) => [s[0], s[1], e[0], e[1], h[0], h[1]];
  const hang = (side, dx) => mk(side < 0 ? B : F, [side * (sh + 2) + dx * .5, shY + L.tor * .5], [side * (sh + 1) + dx, hipY - 1 - (sit ? 2 : 0)]);
  let back = hang(-1, -sw * 4), front = hang(1, sw * 4);
  if (sit && sit !== 'floor') { back = mk(B, [-sh - 1, shY + L.tor * .6], [-2, -3]); front = mk(F, [sh + 3, shY + L.tor * .6], [sh + 4, -3]); }
  if (sit === 'floor') { back = mk(B, [-sh - 2, shY + L.tor * .6], [-sh, -2]); front = mk(F, [sh + 3, shY + L.tor * .5], [sh + 6, -3]); }
  const fid = a.fid > 0 && !a.moving && !an;
  if (a.held && !an) front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 8, shY + L.tor * .62]);
  if (an === 'cross' || an === 'annoyed' || (!an && !a.held && a.pose === 'cross')) { back = mk(B, [-sh - 2, shY + L.tor * .55], [3, shY + L.tor * .42]); front = mk(F, [sh + 2, shY + L.tor * .5], [-3, shY + L.tor * .48]); }
  if (an === 'listen' || a.listening || (!an && a.pose === 'pockets')) { back = mk(B, [-sh - 3, shY + L.tor * .55], [-L.hip + 1, hipY - 3]); front = mk(F, [sh + 3, shY + L.tor * .55], [L.hip - 1, hipY - 3]); }
  if (an === 'drama') { front = mk(F, [sh + 9, shY - 3], [hx + r * .5, hy - r * .35]); back = mk(B, [-sh - 7, shY + 4], [-sh - 13, shY + 9]); }
  if (an === 'laugh') { back = mk(B, [-sh - 3, shY + L.tor * .5], [-2, hipY - 5]); front = mk(F, [sh + 3, shY + L.tor * .5], [2, hipY - 5]); }
  if (an === 'embar') front = mk(F, [sh + 6, shY - 5], [hx - 2, hy + r * .9]);
  if (an === 'startle' || an === 'roar' || an === 'cheer') { const w = an === 'cheer' ? Math.sin(a.animT * 14) * 2 : 0; back = mk(B, [-sh - 5, shY - 3], [-sh - 6 + w, shY - 11]); front = mk(F, [sh + 5, shY - 3], [sh + 6 - w, shY - 11]); }
  if (an === 'eat') { const up = Math.sin(a.animT * 6) > 0; front = up ? mk(F, [sh + 6, shY + 2], [hx + r * .45, hy + r * .55]) : mk(F, [sh + 4, shY + L.tor * .45], [sh + 7, shY + L.tor * .62]); }
  if (an === 'wave') { const w = Math.sin(a.animT * 12) * 3; front = mk(F, [sh + 6, shY - 3], [sh + 8 + w, shY - 13]); }
  if (an === 'throw') { const k = Math.min(1, a.animT * 4); front = mk(F, [sh + 6, shY - 4 * k], [sh + 6 + 8 * k, shY - 10 + 6 * k]); }
  if (an === 'give') front = mk(F, [sh + 6, shY + L.tor * .35], [sh + 13, shY + L.tor * .4]);
  if (an === 'scold') { const w = Math.sin(a.animT * 14) * 2.5; front = mk(F, [sh + 6, shY - 2], [sh + 9 + w, shY - 13]); back = mk(B, [-sh - 3, shY + L.tor * .5], [-L.hip, hipY - 2]); }
  if (an === 'comb') front = mk(F, [sh + 6, shY - 5], [r * .3 + Math.sin(a.animT * 7) * 3, shY - r * 2.1]);
  if (an === 'phone') front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 4, shY + 2]);
  if (an === 'photo') { front = mk(F, [sh + 6, shY + 1], [sh + 10, shY - 6]); back = mk(B, [-sh + 2, shY + 4], [sh + 7, shY - 5]); }
  if (an === 'fix') front = mk(F, [sh + 7, shY - 3], [sh + 14, shY - 12]);
  if (an === 'noogie') { const w = Math.sin(a.animT * 24) * 1.5; front = mk(F, [sh + 8, shY + 1], [sh + 15 + w, shY + 4]); back = mk(B, [-sh + 3, shY + 3], [sh + 10, shY + 7]); }
  if (an === 'jump') { back = mk(B, [-sh - 5, shY - 2], [-sh - 7, shY - 9]); front = mk(F, [sh + 5, shY - 2], [sh + 7, shY - 9]); }
  if (a.running && a.moving && !an) { const q = Math.sin(a.ph) * 6; back = mk(B, [-sh - 2 - q * .4, shY + L.tor * .4], [-sh + 2 - q, shY + L.tor * .3]); front = mk(F, [sh + 2 + q * .4, shY + L.tor * .4], [sh + 5 + q, shY + L.tor * .3]); }
  if (an === 'poke') { const k = Math.sin(a.animT * 16) * 2; front = mk(F, [sh + 6, shY + L.tor * .3], [sh + 14 + k, shY + L.tor * .3]); }
  if (an === 'drum' || (fid && a.id === 'leo')) { const b1 = Math.abs(Math.sin(T * 14)) * 3, b2 = Math.abs(Math.cos(T * 14)) * 3; back = mk(B, [-sh - 1, shY + L.tor * .6], [-1, (sit ? -3 : hipY - 6) - b1]); front = mk(F, [sh + 3, shY + L.tor * .6], [sh + 5, (sit ? -3 : hipY - 6) - b2]); }
  // v28: new bits of business
  if (an === 'flex') { const p = Math.sin(a.animT * 10) * 1.2; back = mk(B, [-sh - 8, shY + 2], [-sh - 6, shY - 8 - p]); front = mk(F, [sh + 8, shY + 2], [sh + 6, shY - 8 + p]); }
  if (an === 'guitar') { const st = Math.sin(a.animT * 22) * 3; back = mk(B, [-sh + 2, shY + L.tor * .5], [3 + st * .4, hipY - 5 + st]); front = mk(F, [sh + 5, shY + 3], [sh + 13, shY + 1]); }
  if (an === 'shrug') { back = mk(B, [-sh - 4, shY + L.tor * .45], [-sh - 10, shY + L.tor * .25]); front = mk(F, [sh + 4, shY + L.tor * .45], [sh + 10, shY + L.tor * .25]); }
  if (an === 'hair') back = mk(B, [-sh - 5, shY - 3], [hx - r * .5 + Math.sin(a.animT * 8) * 1.5, hy - r * .7]);
  if (an === 'stretch') { back = mk(B, [-sh - 3, shY - 9], [-sh + 1, shY - 19]); front = mk(F, [sh + 3, shY - 9], [sh - 1, shY - 19]); }
  if (an === 'sigh') { back = mk(B, [-sh - 1, shY + L.tor * .6 + 2], [-sh, hipY + 1]); front = mk(F, [sh + 1, shY + L.tor * .6 + 2], [sh, hipY + 1]); }
  if (fid && !a.held) {
    if (a.id === 'vi') front = mk(F, [sh + 6, shY - 3], [hx + r * .55, hy - r * .4]);
    if (a.id === 'jess') back = mk(B, [-sh - 4, shY - 2], [hx - r * .3, hy + r * .2]);
    if (a.id === 'mom') { const b = Math.sin(T * 10) > 0 ? 1 : 0; back = mk(B, [-sh - 3, shY + L.tor * .5], [-L.hip - 1, hipY - 1 - b * 3]); front = mk(F, [sh + 3, shY + L.tor * .5], [L.hip + 1, hipY - 1 - (1 - b) * 3]); }
    if (a.id === 'dana') back = mk(B, [-sh - 4, shY - 4], [-r * .7, hy - r * .4]);
  }
  return [back, front];
}

// ---------- things you can hold ----------
const ITEMS = {
  toast: { name: 'toast', food: 1 }, keys: { name: 'keys' }, shoe: { name: "theo's shoe" }, dino: { name: 'tiny dinosaur' },
  fry: { name: 'a fry', food: 1 }, roll: { name: 'the last roll', food: 1 }, bean: { name: 'a green bean', food: 1 }
};
function drawItem(k, x, y, al) {
  const c = ctx; boil('char'); Pen.begin(strHash(k), .35);
  if (k === 'toast') { fillPoly([x - 4, y + 3, x - 4, y - 3, x - 2, y - 5, x + 2, y - 5, x + 4, y - 3, x + 4, y + 3], PAPER, al); Pen.poly([x - 4, y + 3, x - 4, y - 3, x - 2, y - 5, x + 2, y - 5, x + 4, y - 3, x + 4, y + 3], true).line(x - 2, y - 1, x + 2, y + 1, 0); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'keys') { Pen.circ(x, y - 2, 2.3).line(x + 1, y, x + 4, y + 5, 0).line(x - 1, y, x - 2, y + 6, 0).line(x + 3, y + 3, x + 5, y + 2, 0); Pen.draw(1, INK, 1.3, al); }
  else if (k === 'shoe') { Pen.poly([x - 4, y + 2, x - 4, y - 3, x, y - 3, x + 1, y, x + 5, y + 1, x + 5, y + 2], true); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'dino') { Pen.circ(x, y, 3.2, 2.2).line(x + 2, y - 1, x + 4, y - 5, 0).line(x + 4, y - 5, x + 6, y - 5, 0).line(x - 3, y, x - 6, y + 1, 0).line(x - 1, y + 2, x - 1, y + 4, 0).line(x + 1, y + 2, x + 1.5, y + 4, 0); Pen.draw(1, ACC.yel, 1.4, al); }
  else if (k === 'fry') { Pen.line(x - 1, y + 4, x + 2, y - 5, 0); Pen.draw(1, ACC.yel, 2.2, al); }
  else if (k === 'roll') { fillCirc(x, y, 4, PAPER, al); Pen.circ(x, y, 4.5, 3.4).line(x - 2, y - 1, x + 1, y - 2, 0); Pen.draw(1, INK, 1.4, al); }
  else if (k === 'bean') { Pen.circ(x, y + 3, 4, 3, Math.PI * 1.1, Math.PI * 1.9); Pen.draw(1, INK, 1.8, al); }
}


// ---------- the walk to school, v2: tuesday, 7:58 am ----------
LOOK.brad = { leg: 28, tor: 25, head: 10, sh: 8.5, hip: 7.5, hair: 'plain', top: 'tee' };
// ---------- v6: the people vi knows, drawn the way she feels about them ----------
// jess is drawn with care. leo is a cartoon because he's a goof. brad is drawn badly on purpose.
// vi draws herself small and scribbly, with way too much eyeliner.
LOOK.vi = { leg: 30, tor: 21, head: 11.4, sh: 6.2, hip: 6, hair: 'vi', top: 'hoodie', acc: 'red' }; // v19: taller, narrower
LOOK.jess = { leg: 22, tor: 20, head: 10.5, sh: 6.5, hip: 7.5, hair: 'curly', top: 'cardi', acc: 'cyan' };
LOOK.leo = { leg: 31, tor: 24, head: 11, sh: 7, hip: 6.5, hair: 'beanie', top: 'hoodie', acc: 'lav' };
LOOK.brad = { leg: 21, tor: 27, head: 13, sh: 11, hip: 10, hair: 'plain', top: 'tee' };
LOOK.kow = { leg: 19, tor: 25, head: 11.5, sh: 8.5, hip: 10.5, hair: 'net', top: 'cardi' };
const SOLID = '#2f2f32', COAL = '#19191b', SKIN = { vi: '#f3e8d6', jess: '#c08a5c', leo: '#ecc9a2', brad: '#e3ab88', kow: '#edd0ae', mom: '#e6c6a2' };
// // bodies are filled solid, so they read as people and not windows onto the paper
function pathOf(p) { const c = Pen.c; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
function solid(p, al, col) { const c = Pen.c; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col || SOLID; pathOf(p); c.fill(); c.globalAlpha = 1; }
function solidE(x, y, rx, ry, al, col) { const c = Pen.c; c.globalAlpha = al == null ? 1 : al; c.fillStyle = col || SOLID; c.beginPath(); c.ellipse(x, y, rx, ry || rx, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
function ellPts(cx, cy, rx, ry, n) { const p = []; n = n || 18; for (let i = 0; i < n; i++) { const g = i / n * TAU; p.push(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry); } return p; }
// colouring in: one back-and-forth scribble across the shape, like a kid filling it with a gel pen
function colorIn(p, col, al, seed, gap, ang) {
  gap = gap || 2.6; ang = ang == null ? -1.1 : ang;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 1, ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
  const c = Pen.c; c.save(); pathOf(p); c.clip();
  Pen.begin(seed, .45); const a = []; let s = 1;
  for (let t = -R; t <= R; t += gap) { a.push(cx + vx * t - ux * R * s, cy + vy * t - uy * R * s); s = -s; }
  Pen.pts(a); Pen.draw(1, col, gap * .8, al); c.restore();
}
const speaking = a => said.some(q => q.a === a && RT - q.t0 < .3 + Hand.len(q.s) / 26);
const MAIN4 = { vi: 1, jess: 1, leo: 1, brad: 1, kow: 1 };
function faceOf(a) {
  const an = a.anim, F = { eyes: 'open', brows: 0, mouth: 'flat', blush: an === 'embar' || a.blush };
  if (a.id === 'jess') { F.brows = 'raise'; F.mouth = 'smile'; }
  if (a.id === 'leo') { F.eyes = 'wide'; F.mouth = 'grin'; }
  if (a.id === 'brad') F.mouth = 'smirk';
  if (a.id === 'vi') F.eyes = 'lid';
  if (a.id === 'kow') { F.brows = 'raise'; F.mouth = 'flat'; }
  if (S && a.st) { if (sget(a, 'wet')) { F.brows = 'sad'; F.mouth = 'frown'; } if (sget(a, 'mad') && a.id !== 'leo') { F.brows = 'mad'; F.mouth = a.id === 'kow' ? 'o' : 'frown'; } if (sget(a, 'smitten')) { F.eyes = 'happy'; F.mouth = 'smile'; F.blush = true; } }
  if (a.mood === 'happy') F.mouth = 'smile';
  if (an === 'laugh' || an === 'cheer') { F.eyes = 'happy'; F.mouth = 'open'; }
  if (an === 'startle') { F.eyes = 'wide'; F.brows = 'up'; F.mouth = 'o'; }
  if (an === 'o') { F.brows = 'up'; F.mouth = 'o'; }
  if (an === 'embar') { F.eyes = 'down'; F.mouth = 'smile'; }
  if (an === 'annoyed' || an === 'cross') { F.brows = 'mad'; F.mouth = 'frown'; }
  if (an === 'sad' || a.mood === 'sad') { F.brows = 'sad'; F.mouth = 'frown'; }
  if (an === 'dead') { F.eyes = 'x'; F.mouth = 'o'; }
  if (an === 'flex' || an === 'hair') { F.mouth = 'smile'; if (an === 'flex') F.brows = 'raise'; }
  if (an === 'guitar') { F.eyes = 'shut'; F.mouth = 'open'; }
  if (an === 'shrug') { F.brows = 'up'; F.mouth = 'flat'; }
  if (an === 'sigh' || an === 'nod') { F.eyes = 'shut'; if (an === 'sigh') F.mouth = 'o'; }
  if (an === 'stretch') { F.eyes = 'shut'; F.mouth = 'o'; }
  if (an === 'wink') { F.wink = 1; F.mouth = 'smirk'; F.brows = 'raise'; } // v31
  if (a.blinkT < 0 && F.eyes !== 'x' && F.eyes !== 'happy') F.eyes = 'shut';
  if (speaking(a) && an !== 'dead') {
    const A_ = a.id === 'vi' ? (VOICE.cur && VOICE.src === 'say' ? VOICE.vAn : null) : (VOICE.cast && (VOICE.castId === a.id || (VOICE.castId === 'kow' && a.id === 'kow')) ? VOICE.cAn : null);
    const L = A_ ? (a.lvl = (a.lvl || 0) * .45 + level(A_) * .55) : 0; a.pk = Math.max((a.pk || 0) * .99, L); // if the analyser hears nothing at all, fall back to the old mouth
    if (A_ && a.pk > .05) { F.talk = L < .06 ? null : L < .16 ? 'o' : L < .34 ? 'open' : 'wide'; if (L > .45) F.brows = F.brows === 'mad' ? 'mad' : 'up'; } // v31: real lip sync, and a loud word lifts the brows
    else F.talk = ['open', 'o', 'open', null, 'wide'][Math.floor(RT * 9 + a.seed) % 5];
  }
  // v31: a reaction lands in steps: a blank beat, a small take, then the full face, then it eases off
  const BIG = { startle: 1, o: 1, laugh: 1, annoyed: 1, embar: 1 };
  if (BIG[an] && a.animT < .16) { F.eyes = an === 'annoyed' ? 'lid' : 'open'; F.brows = 0; F.mouth = 'flat'; F.talk = null; }
  else if ((an === 'startle' || an === 'o') && a.animT < .32) { F.eyes = 'open'; F.brows = 'raise'; F.mouth = 'flat'; } // the double take
  else if (BIG[an] && a.animDur - a.animT < .28) { F.brows = F.brows === 'mad' ? 'raise' : F.brows === 'up' ? 'raise' : F.brows; if (F.mouth === 'open') F.mouth = 'smile'; if (F.mouth === 'o') F.mouth = 'flat'; }
  // v31: faces that keep secrets. jess drops her smile when she thinks nobody's looking. vi hides a smile.
  if (a.id === 'jess' && !an && !speaking(a) && a.priv && RT < a.priv) { F.brows = 'sad'; F.mouth = 'flat'; if (F.eyes === 'open') F.eyes = 'down'; }
  if (a.id === 'vi' && !an && !speaking(a) && a.hide && RT < a.hide) F.mouth = 'smirk';
  if (a.wink && RT < a.wink) F.wink = 1;
  return F;
}
function legPair(a, L, hipY, spread, stance) {
  const mv = a.moving, ph = a.ph, sw = mv ? Math.sin(ph) : 0;
  if (!mv && stance) return stance;
  const l1 = mv ? Math.max(0, Math.cos(ph)) * 3 : 0, l2 = mv ? Math.max(0, -Math.cos(ph)) * 3 : 0, f1 = -spread + sw * L.leg * .36, f2 = spread - sw * L.leg * .36;
  return [[-spread * .8, hipY, (f1 - spread) / 2 + 1.4, hipY + L.leg * .5, f1, -l1], [spread * .8, hipY, (f2 + spread) / 2 + 1.4, hipY + L.leg * .5, f2, -l2]];
}

// ---------- v19: vi, take two. emo. black, white, and the red she crosses things out with ----------
const VIRED = '#b98cf2', BRADC = '#e0ab3f'; ACC.red = VIRED; // v36: vi's colour is violet
function drawVi(a) {
  const L = lookOf(a), s = scaleOf(a), faint = a.faint, col = faint ? DIM : INK, al = faint ? .55 : 1, an = a.anim, sd = a.seed, c = ctx, F = faceOf(a), wob = .5, r = L.head, K = faint ? null : COAL, fc = faint ? col : COAL, sk = faint ? null : SKIN.vi;
  boil(faint ? 'env' : 'char'); const pw = Pen.wmul; Pen.wmul = 1.1;
  const mv = a.moving, ck = ckOf(a), idle = !mv && !an, fwd = 2.2;
  let bob = mv ? -Math.abs(Math.sin(a.ph)) * .9 : 0; if (a.running && mv) bob *= 1.8; // a heavy walk, not a bounce
  c.save(); c.translate(a.x, a.y - a.hop - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
  let lean = .04; if (a.running && mv) lean += .16; lean += .22 * ck;
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * .8, 0); lean = -.05; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -L.sh); }
  if (an === 'startle') lean = -.08;
  c.rotate(lean);
  const br = Math.sin(T * 1.7 + sd) * .45 * (a.sit ? 2 : 1), hipY = a.sit ? -2 : -L.leg * (1 - .58 * ck), shY = hipY - L.tor + br;
  const hx = fwd + 1.2, hy = shY - r - 2.2, hk = r;
  if (!faint && an !== 'dead') { const hh = (a.hy || 0) / s; Pen.begin(sd + 5, .4).line(-9, 1.5 + hh, 11, 1.2 + hh, 0).line(-5, 3 + hh, 7, 2.8 + hh, 0); Pen.draw(1, DIM, 1.1, .45 / (1 + hh * .05)); }
  // ---- long razor-cut hair down her back ----
  if (!a.hood) {
    const bh = [hx - .2 * hk, hy - 1.02 * hk, hx - .98 * hk, hy - .62 * hk, hx - 1.12 * hk, hy + .3 * hk, hx - 1.08 * hk, hy + 1.4 * hk, hx - 1.02 * hk, hy + 2.5 * hk, hx - .85 * hk, hy + 2.1 * hk, hx - .7 * hk, hy + 2.6 * hk, hx - .5 * hk, hy + 2.05 * hk, hx - .32 * hk, hy + 2.45 * hk, hx - .1 * hk, hy + 2.1 * hk, hx + .15 * hk, hy + 1.2 * hk, hx + .3 * hk, hy + .2 * hk];
    solid(bh, al, K); if (!faint) { c.save(); pathOf(bh); c.clip(); Pen.begin(sd + 120, .3); for (let k = -12; k <= 10; k += 3.4) Pen.line(hx + k, hy - hk * 1.1, hx + k - 1.5, hy + hk * 2.6, 0); Pen.draw(1, VIRED, .8, al * .45); c.restore(); }
    Pen.begin(sd + 121, .45).poly(bh, true); Pen.draw(1, col, 1.1, al);
  }
  // ---- legs: skinny jeans, weight on one hip ----
  const stance = [[-1.8, hipY, -2.4, hipY + L.leg * .5, -2.8, 0], [1.8, hipY, 4.4, hipY + L.leg * .52, 3.4, 0]];
  let legs = legPair(a, L, hipY, 1.9, stance);
  if (a.sit) legs = [[-2, hipY, 9, hipY - 3, 10, 12], [2, hipY, 12, hipY - 2, 13.5, 12]]; // on the curb, feet in the gutter
  else if (ck > .5) legs = [[-2.5, hipY, 7, hipY - 5, 1, 0], [2.5, hipY, 10, hipY - 3, 5, 0]];
  else if ((a.hy || 0) > 3) legs = [[-2, hipY, 4, hipY + L.leg * .4, -2, -L.leg * .22], [2, hipY, 7, hipY + L.leg * .45, 3.5, -L.leg * .12]];
  for (const g of legs) limb(g, sd * 7 + 1 + (g[0] | 0), .4, COAL, 3.4, al, faint);
  legs.forEach((g, i) => { // checkerboard high-tops
    const fx = g[4], fy = g[5];
    if (a.noShoe && i === 1) { Pen.begin(sd + 40, .3).circ(fx + 2, fy - 1, 2.6, 1.6); Pen.draw(1, col, 1.5, al); return; }
    const b = [fx - 3, fy + .4, fx + 7.5, fy + .4, fx + 7, fy - 3, fx + 3, fy - 4, fx + 1.5, fy - 7.5, fx - 2.6, fy - 7.5];
    solid(b, al);
    if (!faint) { c.save(); pathOf(b); c.clip(); for (let qx = 0; qx < 6; qx++) for (let qy = 0; qy < 4; qy++) if ((qx + qy) % 2) fillPoly([fx - 3 + qx * 1.9, fy - 7.5 + qy * 1.9, fx - 1.1 + qx * 1.9, fy - 7.5 + qy * 1.9, fx - 1.1 + qx * 1.9, fy - 5.6 + qy * 1.9, fx - 3 + qx * 1.9, fy - 5.6 + qy * 1.9], col, al * .85); c.restore(); }
    Pen.begin(sd + 41 + i, .3).poly(b, true).line(fx - 3, fy - .6, fx + 7.4, fy - .6, 0); Pen.draw(1, col, 1.6, al);
  });
  if (!faint) { const g = legs[1]; Pen.begin(sd + 49, .3).zig(g[2] - 1.4, g[3] - .5, 2.8, 1.6, 1); Pen.draw(1, col, 1, al); } // a rip at the knee
  const sh = L.sh;
  if (!a.hood) { const hood = ellPts(-2.5 + fwd, shY + 1.5, 5.6, 3.4); solid(hood, al, K); Pen.begin(sd + 9, wob).poly(hood, true); Pen.draw(1, col, 1.5, al); } // hood down, bunched
  // ---- the bag on her back hip: badges, a safety pin ----
  const bag = [-L.hip - 5.5, hipY + 1, -L.hip + 1.5, hipY + .6, -L.hip + 1.8, hipY + 7.5, -L.hip - 5.2, hipY + 7.8];
  solid(bag, al, faint ? null : '#6d5a86'); Pen.begin(sd + 30, .35).poly(bag, true).line(-L.hip - 5.4, hipY + 3.4, -L.hip + 1.6, hipY + 3, 0); Pen.draw(1, col, 1.4, al);
  if (!faint) { Pen.begin(sd + 31, .3).circ(-L.hip - 3.2, hipY + 5.6, 1.3).circ(-L.hip - .4, hipY + 5.2, 1.1).line(-L.hip - 4.6, hipY + 1.8, -L.hip - 2, hipY + 2.6, 0); Pen.draw(1, col, .9, al);
    Pen.begin(sd + 34, .2).line(-L.hip - 3.9, hipY + 4.9, -L.hip - 2.5, hipY + 6.3, 0).line(-L.hip - 2.5, hipY + 4.9, -L.hip - 3.9, hipY + 6.3, 0); Pen.draw(1, VIRED, 1, al); }
  // ---- open hoodie over a striped tee, studded belt ----
  const tor = [-sh - 1.5 + fwd, shY, sh + .5 + fwd, shY, L.hip + 2.4, hipY + 1.5, -L.hip - 2.4, hipY + 1.5];
  solid(tor, al, K); if (!faint) colorIn(tor, INK, .1, sd + 13, 2.6);
  const tee = [1 + fwd, shY + 1, 4.6 + fwd, shY + 1, 4.4, hipY + 1.3, .6, hipY + 1.3]; solid(tee, al, K);
  if (!faint) { c.save(); pathOf(tee); c.clip(); for (let y = shY + 2; y < hipY + 1.5; y += 2.6) fillPoly([-2, y, 9, y, 9, y + 1.2, -2, y + 1.2], col, al * .85); c.restore(); }
  Pen.begin(sd * 7 + 2, wob).poly(tor, true).line(1 + fwd, shY + 1, .6, hipY + 1.3, 0).line(4.6 + fwd, shY + 1, 4.4, hipY + 1.3, 0).line(-L.hip - 2, hipY - .4, L.hip + 2.1, hipY - .4, 0);
  Pen.draw(1, col, 1.65, al);
  if (!a.sit && !faint) { const by0 = hipY + 3; Pen.begin(sd + 119, .3).pts([L.hip - 1, by0, L.hip + 2.5, by0 + 4.5, L.hip + 1, by0 + 8, -L.hip + 2, by0 + 6.5, -L.hip - 1, by0 + 1]); Pen.draw(1, DIM, 1.1, al); } // v36: a wallet chain
  if (!a.sit) { const by = hipY + 2.6; solid([-L.hip - 1.2, by - 1.1, L.hip + 1.4, by - 1.1, L.hip + 1.4, by + 1.1, -L.hip - 1.2, by + 1.1], al); Pen.begin(sd + 35, .2).line(-L.hip - 1.2, by - 1.1, L.hip + 1.4, by - 1.1, 0).line(-L.hip - 1.2, by + 1.1, L.hip + 1.4, by + 1.1, 0); Pen.draw(1, col, .8, al);
    if (!faint) for (let x = -L.hip; x <= L.hip + 1; x += 2.1) fillCirc(x, by, .55, col, al); }
  Pen.begin(sd + 33, .3).line(sh - .5 + fwd, shY + .5, -L.hip - 3, hipY + 1, 0); Pen.draw(1, col, 2.2, al); // the strap, across her
  // ---- arms: hands in the pocket. unless something is actually happening ----
  const fid = a.fid > 0 && !mv && !an;
  let A;
  if (an || a.held || (a.running && mv) || ck > .5 || a.sit || fid) {
    A = armPose(a, L, hipY, shY, sh, hx, hy, r, mv ? Math.sin(a.ph) : 0);
    if (ck > .5) { A[0] = [-sh + 1, shY + 2, 1, shY + L.tor * .6, 6, hipY - 3]; A[1] = [sh - 1, shY + 2, 6, shY + L.tor * .62, 9, hipY - 2.5]; } // hugging her knees
    if (a.sit && !an) { A[0] = [-sh + 1, shY + 2, -sh, shY + L.tor * .6, 4, hipY - 4]; A[1] = [sh - 1, shY + 2, sh + 3, shY + L.tor * .6, 9, hipY - 3.5]; }
  } else { const sw = mv ? Math.sin(a.ph) * .8 : 0; A = [[-sh + 1 + fwd, shY + 2, -sh - .5, shY + L.tor * .52 + sw, -3.5, hipY - 2], [sh - 1 + fwd, shY + 2, sh + 1.4, shY + L.tor * .52 - sw, 6.2, hipY - 2]]; }
  for (const g of A) limb(g, sd * 7 + 3 + g[0] | 0, .4, COAL, 3, al, faint);
  if (!faint) for (const g of A) { Pen.begin(sd + 118 + (g[0] | 0), .15); for (let k = .25; k < .95; k += .22) { const x = g[2] + (g[4] - g[2]) * k, y = g[3] + (g[5] - g[3]) * k; Pen.line(x - 1.5, y - .6, x + 1.5, y + .6, 0); } Pen.draw(1, VIRED, 1.5, al); } // v36: striped arm warmers
  if (a.held && a.held !== 'bod') drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  if (an === 'phone' || an === 'photo') { const x2 = A[1][4], y2 = A[1][5]; solid([x2 - 2, y2 - 7, x2 + 2, y2 - 7, x2 + 2, y2 + 1, x2 - 2, y2 + 1], al); Pen.begin(sd + 71, .2).rect(x2 - 2, y2 - 7, 4, 8); Pen.draw(1, col, 1.1, al); }
  // ---- head: narrow, chin down, looking at you sideways ----
  let hdy = 0, rot = .07;
  if (a.sit) hdy = Math.sin(T * 4.6 + sd) * .5;
  if (a.headphones && idle) { const q = VIBOB[(S && S.track) || 0], b = Math.abs(Math.sin(T * q[0])); hdy = b * q[1]; rot += q[3] ? Math.sin(T * q[0]) * q[2] : b * q[2]; }
  if (an === 'laugh') rot = -.2; if (an === 'startle') hdy = -1.5; if (an === 'embar') { rot = .22; hdy = 1; }
  Pen.begin(sd + 8, .3).line(fwd + .5, shY, hx - .5, hy + r * .9, 0); Pen.draw(1, sk || col, 3, al); // neck
  if (!faint) { const ny = (shY + hy + r * .9) / 2 + .6, nx = (fwd + .5 + hx - .5) / 2; Pen.begin(sd + 116, .2).line(nx - 2.6, ny, nx + 2.6, ny - .3, 0); Pen.draw(1, fc, 2, al); Pen.begin(sd + 117, .2).circ(nx + .6, ny + 1.6, 1.1, 1.1); Pen.draw(1, VIRED, 1, al); } // v36: a choker with a ring
  c.save(); c.translate(hx, hy + hdy + (mv ? 0 : br * .4)); c.rotate(rot);
  const rx = r * .84;
  if (a.hood) {
    const shell = ellPts(-r * .2, -r * .08, r * 1.24, r * 1.26, 22); solid(shell, al, K); if (!faint) colorIn(shell, INK, .2, sd + 140, 2.2); Pen.begin(sd + 141, .45).poly(shell, true); Pen.draw(1, col, 1.6, al);
    const spill = [r * .15, r * .55, r * .5, r * 1.2, r * .2, r * 1.6, -r * .15, r * 1.15]; solid(spill, al, K); Pen.begin(sd + 142, .35).poly(spill, true); Pen.draw(1, col, 1.2, al);
  }
  solidE(r * .06, 0, rx, r, al, sk); Pen.begin(sd + 103, .45).circ(r * .06, 0, rx, r); Pen.draw(1, col, 1.5, al);
  if (a.headphones && !a.hood) { Pen.begin(sd + 80, .3).circ(-r * .1, -r * .1, r * 1.02, r * 1.08, Math.PI * 1.08, Math.PI * 1.9); Pen.draw(1, col, 1.5, al); }
  if (a.headphones) { const cup = ellPts(-r * .42, r * .12, r * .26, r * .34, 10); solid(cup, al, faint ? null : '#6d5a86'); Pen.begin(sd + 81, .3).poly(cup, true); Pen.draw(1, col, 1.6, al); }
  // the fringe: long, choppy, over the other eye. one red streak she did with a kit in the bathroom
  const P = [-1.04, -.4, -.9, -.95, -.72, -1.32, -.5, -1.08, -.3, -1.42, -.1, -1.16, .1, -1.38, .26, -1.1, .58, -1.02, .96, -.62, 1.02, -.42, .86, -.52, .74, -.44, .6, -.58, .44, -.5, .3, -.62, .14, -.46, .02, -.2, -.14, .2, -.12, .5, -.3, .38, -.36, .78, -.52, .52, -.7, .7, -.84, .34], hp = P.map(v => v * r); // v32: it covers the far eye, never the near one
  if (a.hood) { c.save(); pathOf(ellPts(r * .06, 0, rx, r, 20)); c.clip(); }
  solid(hp, al, K);
  if (!faint) { c.save(); pathOf(hp); c.clip(); Pen.begin(sd + 110, .3); for (let k = -12; k <= 12; k += 3.6) Pen.line(k + 6, -r * 1.2, k - 4, r * .9, 0); Pen.draw(1, VIRED, .8, al * .4); c.restore();
    const st = [.42, -1.04, .66, -.92, .34, -.56, .18, -.5].map(v => v * r); fillPoly(st, VIRED, al * .9); Pen.begin(sd + 113, .25).poly(st, true); Pen.draw(1, VIRED, 1, al);
    const st2 = [-.38, -.9, -.18, -1.02, -.36, .1, -.5, .5, -.6, .2].map(v => v * r); fillPoly(st2, VIRED, al * .75); Pen.begin(sd + 114, .25).poly(st2, true); Pen.draw(1, VIRED, 1, al); } // v36: a second streak, down the long side
  Pen.begin(sd + 111, .4).poly(hp, true); Pen.draw(1, col, 1.45, al);
  // v32: the one eye you can see, big enough to act: white, a heavy liner and a flick, the pupil that rolls
  const er = r * .27, e = [r * .42, r * .08], E = F.eyes; probeFace(a, e[0] - r * .1, e[1] + r * .25);
  const lx = (a.lookL || 0), ly = (a.lookU || 0);
  if (E === 'open' || E === 'lid' || E === 'wide') {
    const ry = E === 'wide' ? er * 1.15 : E === 'lid' ? er * .62 : er * .9, rx2 = E === 'wide' ? er * 1.1 : er;
    c.save(); c.globalAlpha = al; c.fillStyle = INK; c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore();
    c.save(); c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, 0, 0, TAU); c.clip();
    fillCirc(e[0] + er * .15 + lx * er * .5, e[1] + er * (E === 'lid' ? .4 : .1) + ly * er * .55, er * (E === 'wide' ? .38 : .58), COAL, al); c.restore();
    Pen.begin(sd + 104, .2).circ(e[0], e[1] + (E === 'lid' ? er * .28 : 0), rx2, ry, Math.PI * .02, Math.PI * .98); Pen.draw(1, fc, 1.1, al);
    // the liner: a thick lid line and a flick past the corner
    const ty = e[1] + (E === 'lid' ? er * .28 - ry : -ry);
    Pen.begin(sd + 105, .2).line(e[0] - rx2 * 1.1, ty + er * .35, e[0], ty - er * .05, 0).line(e[0], ty - er * .05, e[0] + rx2 * 1.05, ty + er * .15, 0).line(e[0] + rx2 * 1.0, ty + er * .18, e[0] + rx2 * 2.1, ty - er * .75, 0); Pen.draw(1, fc, 2.8, al);
    if (!faint) { Pen.begin(sd + 115, .3).circ(e[0], e[1] + er * .35, rx2 * 1.2, ry * 1.2, Math.PI * .15, Math.PI * .85); Pen.draw(1, VIRED, 1.4, al * .55); } // v36: smudged liner underneath
  } else {
    Pen.begin(sd + 104, .2);
    if (E === 'shut' || E === 'down') Pen.circ(e[0], e[1] - er * .1, er * 1.05, er * .6, Math.PI * .1, Math.PI * .9).line(e[0] + er, e[1] + er * .1, e[0] + er * 1.8, e[1] - er * .5, 0);
    else if (E === 'happy') Pen.circ(e[0], e[1] + er * .5, er, er * .7, Math.PI * 1.1, Math.PI * 1.9).line(e[0] + er, e[1] + er * .2, e[0] + er * 1.8, e[1] - er * .4, 0);
    else Pen.line(e[0] - er, e[1] - er, e[0] + er, e[1] + er, 0).line(e[0] - er, e[1] + er, e[0] + er, e[1] - er, 0);
    Pen.draw(1, fc, 2.3, al);
  }
  if (!faint) { Pen.begin(sd + 107, .3).line(e[0] - er * .9, e[1] + er * 1.65, e[0] + er * .9, e[1] + er * 1.55, 0).line(e[0] - er * .5, e[1] + er * 1.95, e[0] + er * .6, e[1] + er * 1.85, 0); Pen.draw(1, VIRED, 1, al * .45); } // tired, a violet shadow
  // her brow does the talking: flat and unimpressed by default
  { const by = e[1] - er * 1.55, B = F.brows, bw = er * 1.15; Pen.begin(sd + 106, .2);
    if (B === 'mad') Pen.line(e[0] - bw, by - er * .45, e[0] + bw, by + er * .4, 0);
    else if (B === 'sad') Pen.line(e[0] - bw, by + er * .35, e[0] + bw, by - er * .45, 0);
    else if (B === 'up') Pen.circ(e[0], by - er * .2, bw, er * .7, Math.PI * 1.1, Math.PI * 1.9);
    else Pen.line(e[0] - bw, by + er * .05, e[0] + bw, by - er * .1, 0);
    Pen.draw(1, fc, 1.9, al); }
  Pen.begin(sd + 108, .25);
  const mk_ = r / 9.4;
  if (F.talk || (F.mouth !== 'flat' && F.mouth !== 'smile')) mouth(F, r * .48, r * .64, 3.8 * mk_, fc, al);
  else if (F.mouth === 'smile') Pen.line(r * .32, r * .62, r * .58, r * .6, 0).line(r * .58, r * .6, r * .68, r * .52, 0); // the smallest smile she's legally allowed
  else Pen.line(r * .32, r * .63, r * .58, r * .63, 0).line(r * .58, r * .63, r * .66, r * .69, 0);
  Pen.draw(1, faint ? col : '#6b3fa0', 1.7, al); // v36: dark violet lipstick
  if (F.blush && !faint) { Pen.begin(sd + 109, .3).line(r * .2, r * .36, r * .38, r * .3, 0).line(r * .32, r * .42, r * .5, r * .36, 0); Pen.draw(1, VIRED, 1.1, al * .8); }
  if (a.hood) { c.restore(); Pen.begin(sd + 143, .35).circ(-r * .2, -r * .08, r * 1.24, r * 1.26, -Math.PI * .45, Math.PI * .42); Pen.draw(1, col, 1.8, al); }
  c.restore();
  if (a.headphones && !faint) { const ex = hx - r * .1, ey = hy + r * .98; Pen.begin(sd + 82, .25).pts([ex, ey, ex + .5, shY + 1, fwd + 2.5, shY + 7, 1.5, shY + 13, 1.5, hipY - 4]); Pen.draw(1, VIRED, 1.2, al); } // the cord, into the pocket
  c.restore(); Pen.wmul = pw;
  // little things around her (not mirrored)
  const top0 = a.y - a.hop - charH(a);
  if (an === 'laugh' && !faint) { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'startle' && !faint) { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed' && !faint) { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
  if (a.running && mv && !faint) { boil('fx'); const h = charH(a), bx = a.x - a.f * 14 * s; Pen.begin(sd + 93, .6); for (let k = 0; k < 3; k++) { const y = a.y - (a.hy || 0) - h * (.3 + k * .2), l = 8 + (k % 2) * 6; Pen.line(bx - a.f * 2, y, bx - a.f * (2 + l), y + .5, 0); } Pen.draw(1, INK, 1.2, .55); }
}


// ---------- v20: the cast, take two ----------
// same language as the new vi: taller, readable as shapes, each drawn the way she feels about them.
// jess: with care (clean, steady line). leo: a cartoon, because he's a goof. brad: badly, on purpose.
// mrs. kowalski: round and suspicious. mom: a little faded, like a photo from a few years ago.
const LK2 = {
  jess: { leg: 29, tor: 21, r: 9.6, sh: 6, hip: 6.2 },
  leo:  { leg: 34, tor: 24, r: 10, sh: 6.6, hip: 5.4 },
  brad: { leg: 22, tor: 27, r: 12.5, sh: 11, hip: 10 },
  kow:  { leg: 19, tor: 27, r: 10.4, sh: 8, hip: 11.5 },
  mom:  { leg: 32, tor: 24, r: 9, sh: 6.6, hip: 6.5 }
};
function cBegin(a) {
  const c = ctx, s = a.sc || scaleOf(a), mv = a.moving, an = a.anim; boil(a.faint ? 'env' : 'char');
  let bob = mv ? -Math.abs(Math.sin(a.ph)) * 1.3 : 0; if (a.running && mv) bob *= 1.8;
  c.save(); c.translate(a.x, a.y - (a.hop || 0) - (a.hy || 0) + bob * s); c.scale(s * a.f, s);
  let lean = 0; if (a.running && mv) lean += .16; lean += .22 * ckOf(a);
  if (an === 'laugh') { c.translate(Math.sin(a.animT * 40) * 1, 0); lean = -.08; }
  if (an === 'dead') { c.rotate(-Math.PI / 2 * Math.min(1, a.animT * 4)); c.translate(0, -8); }
  if (an === 'startle') lean = -.08; if (an === 'scold') lean = -.06; if (an === 'noogie') lean = .12;
  c.rotate(lean); return c;
}
function fInk(a) { return a.faint ? DIM : COAL; }
function fSkin(a, id) { return a.faint ? null : SKIN[id]; }
function cInk(a, col) { return a.faint ? [DIM, .55] : [col, a.faint ? .55 : 1]; }
function cSig(a) { return !a.moving && !a.anim && !a.held && !a.sit && !a.pose && ckOf(a) < .5 && !(a.fid > 0); } // standing still in their own pose
function cLegs(a, Lg, hipY, spread, stance) {
  if (a.sit) return [[-2.5, hipY, 7, hipY - 3, 9, 12], [2.5, hipY, 10, hipY - 2, 12.5, 12]];
  if (ckOf(a) > .5) return [[-2.5, hipY, 6, hipY - 4, 1, 0], [2.5, hipY, 9, hipY - 2, 5, 0]];
  if ((a.hy || 0) > 3) return [[-2.5, hipY, 4, hipY + Lg.leg * .4, -2, -Lg.leg * .22], [2.5, hipY, 7, hipY + Lg.leg * .45, 3.5, -Lg.leg * .12]];
  return legPair(a, { leg: Lg.leg }, hipY, spread, stance);
}
function cHipY(a, Lg) { return a.sit ? -2 : -Lg.leg * (1 - .58 * ckOf(a)); }
function cArms(a, Lg, hipY, shY, hx, hy, r) {
  const A = armPose(a, { leg: Lg.leg, tor: Lg.tor, hip: Lg.hip, sh: Lg.sh }, hipY, shY, Lg.sh, hx, hy, r, a.moving ? Math.sin(a.ph) : 0);
  if (ckOf(a) > .5) { A[0] = [-Lg.sh + 1, shY + 2, 1, shY + Lg.tor * .6, 6, hipY - 3]; A[1] = [Lg.sh - 1, shY + 2, 6, shY + Lg.tor * .62, 9, hipY - 2.5]; }
  return A;
}
function cHeld(a, A, al) { if (a.held && a.held !== 'bod') drawItem(a.held, A[1][4] + 2, A[1][5] - 1, al);
  if (a.anim === 'phone' || a.anim === 'photo') { const x2 = A[1][4], y2 = A[1][5]; solid([x2 - 2, y2 - 7, x2 + 2, y2 - 7, x2 + 2, y2 + 1, x2 - 2, y2 + 1], al); Pen.begin(a.seed + 71, .2).rect(x2 - 2, y2 - 7, 4, 8); Pen.draw(1, a.faint ? DIM : INK, 1.1, al); fillPoly([x2 - 1.2, y2 - 6, x2 + 1.2, y2 - 6, x2 + 1.2, y2 - 2, x2 - 1.2, y2 - 2], ACC.cyan, .7 * al); } }
function cHeadMove(a) { let hdy = 0, rot = 0; const an = a.anim; if (an === 'nod') rot = Math.sin(a.animT * 9) * .14; if (an === 'guitar') rot = Math.sin(a.animT * 11) * .22; if (an === 'sigh') { hdy = 1.6; rot = .12; } if (an === 'flex') rot = -.12; if (an === 'shrug') rot = .18; if (an === 'stretch') hdy = -1; if (a.sit) hdy = Math.sin(T * 4.6 + a.seed) * .6; if (an === 'laugh') rot = -.3; if (an === 'startle') hdy = -1.5; if (an === 'embar') { rot = .15; hdy = 1; } return [hdy, rot]; }
function cMouth(a, F, x, y, w, col, al, sig) { w *= HEADK; if (F.talk || a.anim || (F.mouth !== 'flat' && F.mouth !== sig)) { Pen.begin(a.seed + 108, .25); mouth(F, x, y, w, col, al); Pen.draw(1, col, 1.7, al); return true; } return false; }
function cMarks(a) {
  const s = a.sc || scaleOf(a), an = a.anim, sd = a.seed, c = ctx, top0 = a.y - (a.hop || 0) - charH(a);
  if (a.faint) return;
  if (an === 'laugh') { boil('fx'); Hand.write(c, 'ha', a.x + 14 * s, top0 + 6 - (a.animT * 8 % 8), 14 * s, null, { col: DIM, seed: sd + Math.floor(a.animT * 3) }); }
  if (an === 'startle') { boil('fx'); Hand.write(c, '!', a.x + 6 * a.f, top0 - 4, 26, null, { face: FACE.scrawl, seed: sd }); }
  if (an === 'annoyed') { boil('fx'); Pen.begin(sd + 92, 1).scribble(a.x, top0 - 6, 7, 10); Pen.draw(1, DIM, 1.4); }
  if (a.running && a.moving) { boil('fx'); const h = charH(a), bx = a.x - a.f * 14 * s; Pen.begin(sd + 93, .6); for (let k = 0; k < 3; k++) { const y = a.y - (a.hy || 0) - h * (.3 + k * .2), l = 8 + (k % 2) * 6; Pen.line(bx - a.f * 2, y, bx - a.f * (2 + l), y + .5, 0); } Pen.draw(1, INK, 1.2, .55); }
}
// v28: what a body is doing, said in pencil around it: music notes, a sigh, sparkles, a sweat drop, a heart
// v30: close-ups. when someone has a big reaction, she draws their face big in a box on the page, like a comic panel.
function closeup(a, dur) { if (!a || !S || !out(a) || (S.cu && RT < S.cu.until && S.cu.a !== a && RT - S.cu.t0 < 1.2)) return; S.cu = { a, t0: RT, until: RT + (dur || 2.2) }; }
function drawCloseup() {
  const C = S && S.cu; if (!C || RT > C.until || !C.a || !out(C.a)) return; const a = C.a, k = RT - C.t0, out_ = C.until - RT;
  const pop = Math.min(1, k / .18) * Math.min(1, out_ / .25), w = 150, h = 126, sc = 2.7 * (.8 + .2 * pop);
  if (C.left == null) C.left = a.x - cam > VIEWW * .5; const cx = C.left ? 34 : PW - 34 - w, cy = 300, c = ctx; // v31: the panel picks a side once
  c.save(); c.globalAlpha = pop; c.translate(cx + w / 2, cy + h / 2); c.rotate(cx < 100 ? -.03 : .03); c.translate(-(cx + w / 2), -(cy + h / 2));
  c.fillStyle = PAPER; c.fillRect(cx, cy, w, h); boil('fx'); Pen.begin(7400 + a.seed, .8).rect(cx, cy, w, h); Pen.draw(1, INK, 2.2, pop);
  c.beginPath(); c.rect(cx + 2, cy + 2, w - 4, h - 4); c.clip();
  const hy = a.y - (a.hy || 0) - charH(a) + lookOf(a).head * scaleOf(a) * (a.id === 'vi' ? 1.2 : HEADK * 1.05);
  c.translate(cx + w / 2, cy + h * .5); c.scale(sc, sc); c.translate(-a.x - a.f * 3 + (C.ox || 0), -hy + (C.oy || 0)); CUP = { a }; drawPerson2(a, a.y); const P = CUP; CUP = null;
  c.restore(); c.globalAlpha = 1;
  if (P.got) { const L = LAY, tx = DPR * (L.x + (cx + w / 2) * L.s), ty = DPR * (L.y + (cy + h * .5) * L.s), u = DPR * L.s * sc; C.ox = (C.ox || 0) + (tx - P.x) / u * (C.fix ? .5 : 1); C.oy = (C.oy || 0) + (ty - P.y) / u * (C.fix ? .5 : 1); C.fix = 1; }
}
function drawActing(a) {
  if (a.faint || !a.born || a.erasedT != null) return; const an = a.anim, k = a.animT || 0, top = a.y - (a.hy || 0) - (a.hop || 0) - charH(a), x = a.x, c = ctx, sd = a.seed;
  boil('fx');
  if (an === 'nod' || an === 'guitar') for (let i = 0; i < 2; i++) { const t = (k * .9 + i * .5) % 1; Hand.write(c, i ? '♫' : '♪', x + a.f * (12 + i * 8) + Math.sin(t * 6) * 3, top - 4 - t * 22, 13, null, { col: an === 'nod' ? VIRED : ACC.lav, alpha: 1 - t, seed: sd + i }); }
  if (an === 'sigh' && k < 1.6) Hand.write(c, 'sigh.', x + a.f * 16, top - 2 - k * 6, 12, null, { col: DIM, alpha: 1 - k / 1.6, seed: sd });
  if ((an === 'flex' || an === 'hair') && k < 1.4) for (let i = 0; i < 3; i++) { const g = i * 2.1 + k * 3, rr = 14 + i * 3, px = x + Math.cos(g) * rr, py = top + 4 + Math.sin(g) * rr * .6, sz = 2 + Math.sin(k * 9 + i) * 1.2; Pen.begin(sd + 400 + i, .2).line(px - sz, py, px + sz, py, 0).line(px, py - sz, px, py + sz, 0); Pen.draw(1, an === 'flex' ? BRADC : ACC.cyan, 1.2, 1 - k / 1.4); }
  if (an === 'embar' || an === 'shrug' || (S && sget(a, 'wet') && Math.floor(RT * .5 + sd) % 3 === 0)) { const dy = (k * 14) % 10; Pen.begin(sd + 410, .2).poly([x - a.f * 8, top + 6 + dy, x - a.f * 10, top + 10 + dy, x - a.f * 8, top + 12 + dy, x - a.f * 6, top + 10 + dy], true); Pen.draw(1, ACC.cyan, 1.1, .8); }
  if (S && sget(a, 'smitten')) { const t = (RT * .7 + sd * .1) % 1; Pen.begin(sd + 420, .3).heart(x + Math.sin(t * 7) * 6, top - 6 - t * 18, 4 + t * 2); Pen.draw(1, ACC.pink, 1.4, 1 - t); }
  if (an === 'stretch' && k > .3 && k < 1.5) Hand.write(c, 'yawn', x + a.f * 14, top - 2, 11, null, { col: DIM, alpha: .8, seed: sd });
}
function cShadow(sd, a) { if (a && (a.faint || a.anim === 'dead')) return; Pen.begin(sd + 5, .4).line(-10, 1.5, 12, 1.2, 0).line(-6, 3, 8, 2.8, 0); Pen.draw(1, DIM, 1.1, .45); }
function limb(pts, sd, wob, fill, w, al, faint, line) { if (!faint) { Pen.begin(sd, wob).poly(pts); Pen.draw(1, line || INK, w + 2, al); } Pen.begin(sd, wob).poly(pts); Pen.draw(1, faint ? DIM : fill, faint ? w * .6 : w, al); } // an arm or a leg: outlined, then coloured in
function cStroke(pts, sd, wob, col, w, al) { Pen.begin(sd, wob).poly(pts); Pen.draw(1, col, w, al); }
function cShape(pts, sd, wob, col, w, al, fill, fillA, gap, base) { solid(pts, al, base); if (fill) colorIn(pts, fill, fillA, sd + 500, gap || 2.4); Pen.begin(sd, wob).poly(pts, true); Pen.draw(1, col, w, al); }
// v29: faces that move. brows say most of it; eyes look at whoever is talking, roll, squint, go wide.
const HEADK = 1.25, FACEK = { eye: 1.35, brow: 1.5, white: true }; // v30
let CUP = null; function probeFace(a, x, y) { if (CUP && CUP.a === a) { const m = Pen.c.getTransform(); CUP.x = m.a * x + m.c * y + m.e; CUP.y = m.b * x + m.d * y + m.f; CUP.got = 1; } } // v30: where the face landed, so a close-up can centre on it
function cFaceEyes(a, F, es, er, st, col, al, sd) {
  probeFace(a, (es[0][0] + es[es.length - 1][0]) / 2, es[0][1] + er * .8);
  let E = F.eyes; if (E === 'open' || E === 'lid') E = st === 'brad' ? 'beady' : st === 'kow' ? (F.brows === 'up' || F.brows === 'mad' ? 'open' : 'squint') : E;
  const lx = clamp(a.lookL || 0, -1, 1), ly = clamp(a.lookU || 0, -1, 1);
  let B = F.brows; if (!B || B === 'raise') B = st === 'brad' ? 'low' : st === 'kow' ? 'raise' : st === 'leo' ? 'up' : st === 'jess' ? 'soft' : 'soft';
  er *= FACEK.eye; const bw = (st === 'brad' ? 2.6 : 1.6) * FACEK.brow;
  Pen.begin(sd + 1, .22);
  es.forEach((e, i) => {
    const x = e[0], hw = er * 1.2, inn = i === 0 ? 1 : -1, y = e[1] - er * (B === 'up' ? 2.3 : B === 'low' ? 1.25 : 1.75);
    if (B === 'mad') Pen.line(x - hw * inn, y - er * .55, x + hw * inn, y + er * .55, 0);
    else if (B === 'sad') Pen.line(x - hw * inn, y + er * .5, x + hw * inn, y - er * .55, 0);
    else if (B === 'low') Pen.line(x - hw, y + er * .1 * inn, x + hw, y - er * .1 * inn, 0);
    else if (B === 'raise' && i === es.length - 1) Pen.circ(x, y - er * .6, hw, er * .7, Math.PI * 1.1, Math.PI * 1.9);
    else if (B === 'raise') Pen.line(x - hw, y + er * .2, x + hw, y, 0);
    else Pen.circ(x, y + (B === 'up' ? 0 : er * .35), hw, er * (B === 'up' ? .9 : .6), Math.PI * 1.12, Math.PI * 1.88);
  });
  Pen.draw(1, col, bw, al);
  Pen.begin(sd + 2, .2);
  for (const e of es) {
    const x = e[0], y = e[1], E0 = E; if (F.wink && e === es[es.length - 1]) E = 'shut';
    if (E === 'shut' || E === 'down') Pen.circ(x, y - er * .3, er * 1.05, er * .7, Math.PI * .1, Math.PI * .9);
    else if (E === 'happy') Pen.circ(x, y + er * .5, er * 1.05, er * .8, Math.PI * 1.1, Math.PI * 1.9);
    else if (E === 'x') Pen.line(x - er, y - er, x + er, y + er, 0).line(x - er, y + er, x + er, y - er, 0);
    else if (E === 'squint') Pen.line(x - er, y, x + er, y - er * .12, 0);
    else if (E === 'wide') Pen.circ(x, y, er * 1.3, er * 1.4);
    else if (E === 'lid') Pen.circ(x, y + er * .25, er, er * .85, Math.PI * .02, Math.PI * .98).line(x - er * 1.1, y - er * .15, x + er * 1.1, y - er * .25, 0);
    else if (E !== 'beady') Pen.circ(x, y, er, er * 1.12);
    E = E0;
  }
  if (FACEK.white && !/shut|down|happy|x|squint|beady/.test(E)) for (const e of es) { if (F.wink && e === es[es.length - 1]) continue; const c = Pen.c; c.globalAlpha = al; c.fillStyle = INK; c.beginPath(); c.ellipse(e[0], e[1] + (E === 'lid' ? er * .25 : 0), er * (E === 'wide' ? 1.3 : 1), er * (E === 'wide' ? 1.4 : E === 'lid' ? .85 : 1.12), 0, 0, TAU); c.fill(); c.globalAlpha = 1; } // v30: the whites of the eyes
  Pen.draw(1, col, 1.3, al);
  if (!/shut|down|happy|x|squint/.test(E)) for (const e of es) { if (F.wink && e === es[es.length - 1]) continue;
    const pr = E === 'beady' ? er * .75 : E === 'wide' ? er * .42 : er * .55, k = E === 'beady' ? .25 : E === 'wide' ? .75 : .45;
    fillCirc(e[0] + lx * er * k + (E === 'beady' ? 0 : er * .12), e[1] + ly * er * k + (E === 'lid' ? er * .3 : 0), pr, FACEK.white && E !== 'beady' ? COAL : col, al);
  }
  if (F.blush) { Pen.begin(sd + 3, .3); for (const e of es) for (let j = 0; j < 3; j++) Pen.line(e[0] - er * .9 + j * er * .7, e[1] + er * 1.6, e[0] - er * .5 + j * er * .7, e[1] + er * 1.1, 0); Pen.draw(1, ACC.pink, 1.1, al * .9); }
}
function cEyes(es, sd, col, al, kind, F) {
  if (F && F.eyes !== 'open' && F.eyes !== 'lid') kind = F.eyes;
  Pen.begin(sd, .2);
  for (const e of es) {
    if (kind === 'shut' || kind === 'down') Pen.circ(e[0], e[1] - .4, 2.2, 1.3, Math.PI * .1, Math.PI * .9);
    else if (kind === 'happy') Pen.circ(e[0], e[1] + 1, 2.2, 1.4, Math.PI * 1.1, Math.PI * 1.9);
    else if (kind === 'x') Pen.line(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, 0).line(e[0] - 2, e[1] + 2, e[0] + 2, e[1] - 2, 0);
    else if (kind === 'wide') Pen.circ(e[0], e[1], 2.6, 2.8);
    else if (kind === 'squint') Pen.line(e[0] - 2, e[1], e[0] + 2, e[1] - .2, 0);
    else if (kind === 'beady') { }
    else Pen.circ(e[0], e[1], 2.1, 2.3);
  }
  Pen.draw(1, col, 1.4, al);
  if (!/shut|down|happy|x/.test(kind || '')) for (const e of es) fillCirc(e[0] + .5, e[1] + .3, kind === 'beady' ? 1.1 : kind === 'wide' ? 1.2 : 1.1, col, al);
}


// ---------- jess: drawn with care ----------
function drawJess2(a) {
  const L = LK2.jess, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .22, r = L.r * HEADK, cy = ACC.cyan;
  const c = cBegin(a); cShadow(sd, a);
  const br = Math.sin(T * 1.9 + sd) * .45, hipY = cHipY(a, L), shY = hipY - L.tor + br, hx = .6, hy = shY - r - 1.6;
  // the hair: a big soft cloud, every curl drawn on purpose
  const ring = []; for (let i = 0; i < 15; i++) { const g = Math.PI * (.5 + i * .118), rr = r * (1.12 + (i % 2) * .1); ring.push([hx + Math.cos(g) * rr - r * .1, hy + Math.sin(g) * rr * 1.02 - r * .05, r * (.46 + (i % 3) * .05)]); }
  ring.push([hx - r * .9, hy + r * 1.3, r * .5], [hx - r * .4, hy + r * 1.6, r * .42], [hx - r * 1.2, hy + r * .7, r * .5]);
  for (const q of ring) solidE(q[0], q[1], q[2], q[2], al, a.faint ? null : '#4a2c1c');
  Pen.begin(sd + 10, w); for (const q of ring) Pen.circ(q[0], q[1], q[2], q[2], Math.PI * .9, Math.PI * 2.1); Pen.draw(1, col, 1.35, al);
  // legs: flared jeans, hip cocked
  const legs = cLegs(a, L, hipY, 2.4, [[-2.6, hipY, -2.8, hipY + L.leg * .5, -3.4, 0], [2.4, hipY, 5.6, hipY + L.leg * .52, 3, -.4]]);
  for (const g of legs) { const f = [g[4] - 2.4, g[5] - 1, g[4] + 2.6, g[5] - 1, g[4] + 1, g[5] - 6, g[4] - 1, g[5] - 6]; solid(f, al, a.faint ? null : '#5f86a0'); Pen.begin(sd + 20 + g[0] | 0, w).poly(f, true); Pen.draw(1, col, 1.2, al); }
  limb(legs[0], sd + 21, w, '#5f86a0', 3.7, al, a.faint); limb(legs[1], sd + 22, w, '#5f86a0', 3.7, al, a.faint);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 2.4, fy + .3, fx + 6.2, fy + .3, fx + 5.6, fy - 2, fx - 1.6, fy - 2.2]; solid(b, al, a.faint ? null : '#e8dcc6'); Pen.begin(sd + 25 + i, w).poly(b, true); Pen.draw(1, col, 1.4, al); });
  // a fitted tee with a little star, and a long cardigan over it, open
  const tee = [-L.sh + 1, shY + .5, L.sh, shY + .5, L.hip - .5, hipY + 1, -L.hip + .5, hipY + 1]; solid(tee, al, a.faint ? null : '#f0e2cb');
  Pen.begin(sd + 30, w).star(1.5, shY + 7, 2.2); Pen.draw(1, RED, 1.2, al);
  const cB = [-L.sh - .5, shY, -1, shY + 1, -1.6, hipY + 6, -L.hip - 2.6, hipY + 6.4], cF = [3.4, shY + 1, L.sh + .6, shY, L.hip + 2.6, hipY + 6.4, 4, hipY + 6];
  cShape(cB, sd + 31, w, col, 1.5, al, cy, .9, 2, '#6f9b98'); cShape(cF, sd + 32, w, col, 1.5, al, cy, .9, 2, '#6f9b98');
  Pen.begin(sd + 33, w).line(-L.hip + .5, hipY + 1, L.hip - .5, hipY + 1, 0); Pen.draw(1, col, 1.2, al);
  if (sig) {
  // arms: back hand on her hip, front hand holding the disposable camera up, about to take a picture of you
  limb([-L.sh + .5, shY + 2, -L.sh - 4, shY + L.tor * .5, -L.hip - .5, hipY - 2], sd + 34, w, ACC.cyan, 2.8, al, a.faint);
  const hnd = [L.sh + 7, shY + 2];
  limb([L.sh - .5, shY + 2, L.sh + 3, shY + L.tor * .45, hnd[0], hnd[1]], sd + 35, w, ACC.cyan, 2.8, al, a.faint);
  const cam = [hnd[0] - 2, hnd[1] - 4, hnd[0] + 4.5, hnd[1] - 4, hnd[0] + 4.5, hnd[1] + .5, hnd[0] - 2, hnd[1] + .5]; solid(cam, al);
  Pen.begin(sd + 36, w).poly(cam, true).circ(hnd[0] + 2.6, hnd[1] - 1.8, 1.2); Pen.draw(1, col, 1.2, al); fillPoly([hnd[0] - 1.2, hnd[1] - 3.6, hnd[0] + .4, hnd[1] - 3.6, hnd[0] + .4, hnd[1] - 2.6, hnd[0] - 1.2, hnd[1] - 2.6], cy, al);
  Pen.begin(sd + 37, w).line(hnd[0] - 2, hnd[1] + .3, hnd[0] - 3.5, hnd[1] + 3, 0); Pen.draw(1, col, .9, al); // wrist strap
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) limb(g, sd + 60 + (g[0] | 0), .4, ACC.cyan, 2.8, al, a.faint); cHeld(a, A, al); }
  // head: chin up, both eyes, freckles, a real smile
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(-.07 + HM[1]);
  solidE(0, 0, r * .86, r, al, fSkin(a, 'jess')); Pen.begin(sd + 40, w).circ(0, 0, r * .86, r); Pen.draw(1, col, 1.5, al);
  cFaceEyes(a, F, [[r * .05, r * .02], [r * .52, r * .02]], r * .17, 'jess', fInk(a), al, sd + 41); // v29
  if (!cMouth(a, F, r * .32, r * .45, 4.2, fInk(a), al, 'smile')) { Pen.begin(sd + 43, w).circ(r * .32, r * .38, 2.8, 2.2, Math.PI * .15, Math.PI * .85); Pen.draw(1, fInk(a), 1.6, al); }
  for (const q of [[-.2, .4], [-.08, .48], [.72, .4], [.82, .48]]) fillCirc(q[0] * r, q[1] * r, .45, fInk(a), al * .6); // freckles
  // front curls and a cyan clip
  const fc = [[-r * .55, -r * .88, r * .34], [-r * .05, -r * 1.02, r * .32], [r * .42, -r * .98, r * .28], [-r * .92, -r * .3, r * .3]];
  for (const q of fc) solidE(q[0], q[1], q[2], q[2], al, a.faint ? null : '#4a2c1c'); Pen.begin(sd + 44, w); for (const q of fc) Pen.circ(q[0], q[1], q[2], q[2], Math.PI * .7, Math.PI * 2.2); Pen.draw(1, col, 1.3, al);
  fillPoly([r * .55, -r * .62, r * .95, -r * .72, r * .98, -r * .58, r * .58, -r * .48], cy, al);
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- leo: a cartoon, because he's a goof ----------
function drawLeo2(a) {
  const L = LK2.leo, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .45, r = L.r * HEADK, lv = ACC.lav;
  const c = cBegin(a); cShadow(sd, a);
  if (!a.moving) c.translate(0, -Math.abs(Math.sin(T * 5.2)) * 1.2); c.rotate(.08); // he can't stand still
  const hipY = cHipY(a, L), shY = hipY - L.tor, fwd = 3, hx = fwd + 1, hy = shY - r - 4.5;
  // the board, under his back arm, standing on its tail
  if (!a.board) {
  const bd = [-L.sh - 6, shY + 4, -L.sh - 2, shY + 3, -L.sh + 1, hipY + 15, -L.sh - 3, hipY + 16];
  cShape(bd, sd + 9, .3, col, 1.6, al, ACC.yel, .8, 2); Pen.begin(sd + 8, .3).circ(-L.sh - 4.5, shY + 7, 1.4).circ(-L.sh - .8, hipY + 12, 1.4); Pen.draw(1, col, 1.2, al);
  }
  // long legs, baggy cargo shorts, enormous shoes, laces untied obviously
  const legs = cLegs(a, L, hipY, 2.3, [[-2.4, hipY, -1.4, hipY + L.leg * .5, -3.4, 0], [2.2, hipY, 5.2, hipY + L.leg * .48, 4, 0]]);
  limb(legs[0], sd + 21, w, SKIN.leo, 3.4, al, a.faint); limb(legs[1], sd + 22, w, SKIN.leo, 3.4, al, a.faint);
  const sh = [-L.hip - 1.5, hipY - 2, L.hip + 2, hipY - 2, L.hip + 3.6, hipY + 13, 1, hipY + 13.5, 0, hipY + 9, -1, hipY + 13.5, -L.hip - 3, hipY + 13];
  cShape(sh, sd + 23, w, col, 1.6, al, '#8f9a63', .9, 2.2, '#6d7549'); Pen.begin(sd + 24, w).rect(L.hip - .5, hipY + 4, 3.4, 3.4); Pen.draw(1, col, 1, al);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 3, fy + .4, fx + 9.5, fy + .4, fx + 9, fy - 3.4, fx + 1, fy - 4.4, fx - 2.4, fy - 3]; solid(b, al, a.faint ? null : '#c4503c'); Pen.begin(sd + 25 + i, w).poly(b, true).line(fx - 3, fy - .8, fx + 9.3, fy - .8, 0); Pen.draw(1, col, 1.6, al);
    Pen.begin(sd + 27 + i, .5).poly([fx + 3, fy - 3.6, fx - 1, fy - 1.5, fx - 4.5, fy + .4]).poly([fx + 4, fy - 3.6, fx + 2, fy + .6, fx + 4.5, fy + 1.4]); Pen.draw(1, col, .9, al * .8); });
  // a big tee over a striped long sleeve
  const tee = [-L.sh - 2 + fwd, shY, L.sh + 1 + fwd, shY, L.hip + 3.5, hipY + 1, -L.hip - 3.5, hipY + 1];
  cShape(tee, sd + 30, w, col, 1.65, al, lv, .95, 2.4, '#8d80ad');
  Pen.begin(sd + 31, .4).scribble(1 + fwd * .5, shY + 9, 3, 7); Pen.draw(1, col, 1, al); // a smudged skull he drew himself
  if (sig) {
  // arms: back arm hooked over the board, front arm waving at nothing
  limb([-L.sh + 1 + fwd, shY + 2, -L.sh - 3, shY + L.tor * .4, -L.sh - 2, shY + L.tor * .62], sd + 32, w, ACC.lav, 2.6, al, a.faint);
  const wv = Math.sin(T * 9) * 2.5;
  limb([L.sh - 1 + fwd, shY + 2, L.sh + 6 + fwd, shY - 3, L.sh + 7 + fwd + wv, shY - 12], sd + 33, w, ACC.lav, 2.6, al, a.faint);
  Pen.begin(sd + 34, .4); for (let k = 0; k < 4; k++) Pen.line(L.sh + 2 + fwd + k * 1.4, shY + 1 - k * 3.6, L.sh + 3 + fwd + k * 1.4, shY - .6 - k * 3.6, 0); Pen.draw(1, lv, 1.1, al); // stripes on the sleeve
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) limb(g, sd + 60 + (g[0] | 0), .4, ACC.lav, 2.8, al, a.faint); cHeld(a, A, al); }
  // long neck, then the head: beanie, wide eyes, the grin
  cStroke([fwd, shY, hx, hy + r * .9], sd + 35, .3, col, 1.7, al);
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(.05 + HM[1]);
  solidE(0, 0, r * .9, r, al, fSkin(a, 'leo')); Pen.begin(sd + 40, w).circ(0, 0, r * .9, r); Pen.draw(1, col, 1.5, al);
  const tufts = [-r * .95, -r * .1, -r * 1.35, r * .25, -r * .8, r * .15, -r * 1.2, r * .6, -r * .6, r * .35]; Pen.begin(sd + 41, .5).poly(tufts); Pen.draw(1, a.faint ? col : ACC.yel, 2, al);
  const bn = [-r * 1.02, -r * .2, -r * .9, -r * 1.05, r * .2, -r * 1.42, r * .95, -r * .95, r * 1, -r * .2]; cShape(bn, sd + 42, w, col, 1.6, al, '#d8604a', .9, 2.2, '#a84634');
  Pen.begin(sd + 43, .3).line(-r * 1.02, -r * .38, r * 1, -r * .38, 0).line(-r * 1, -r * .52, r * 1, -r * .52, 0); Pen.draw(1, lv, 2, al);
  fillCirc(r * .1, -r * 1.48, 2.1, INK, al);
  { const F2 = Object.assign({}, F); if (F2.eyes === 'open') F2.eyes = 'wide'; cFaceEyes(a, F2, [[r * .1, r * .12], [r * .62, r * .1]], r * .16, 'leo', fInk(a), al, sd + 44); } // v29
  if (!cMouth(a, F, r * .48, r * .5, 5, fInk(a), al, 'grin')) {
  Pen.begin(sd + 45, w).line(r * .05, r * .5, r * .9, r * .44, 0).circ(r * .48, r * .48, r * .42, r * .36, 0, Math.PI); Pen.draw(1, fInk(a), 1.5, al);
  fillPoly([r * .42, r * .5, r * .58, r * .5, r * .58, r * .66, r * .42, r * .66], fInk(a), al); // the gap
  }
  c.restore();
  c.restore();
  cMarks(a);
}


// ---------- brad: drawn badly on purpose ----------
function drawBrad2(a) {
  const L = LK2.brad, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = 1.15, r = L.r * HEADK, mu = BRADC;
  const c = cBegin(a); cShadow(sd, a);
  const hipY = cHipY(a, L), shY = hipY - L.tor, hx = 0, hy = shY - r * .75;
  // legs: planted. takes up space
  const legs = cLegs(a, L, hipY, 5, [[-5, hipY, -6.5, hipY + L.leg * .5, -7, 0], [5, hipY, 6.5, hipY + L.leg * .5, 7, 0]]);
  limb(legs[0], sd + 21, w, '#6c7f95', 4.2, al, a.faint); limb(legs[1], sd + 22, w, '#6c7f95', 4.2, al, a.faint);
  legs.forEach((g, i) => { const fx = g[4], fy = g[5], b = [fx - 3.5, fy, fx + 8, fy, fx + 7, fy - 4.6, fx - 2.5, fy - 4.6]; solid(b, al, a.faint ? null : '#efe4d0'); Pen.begin(sd + 25 + i, w).poly(b, true); Pen.draw(1, col, 2.2, al); });
  // a fridge in a letterman jacket. mustard. the sleeves are white because she ran out of patience
  const tor = [-L.sh - 2, shY + 1, L.sh + 1, shY, L.hip + 2, hipY + 3, -L.hip - 2.5, hipY + 3];
  cShape(tor, sd + 30, w, col, 2.4, al, mu, .9, 2.8, '#a3741f');
  Pen.begin(sd + 31, .8).line(-L.hip - 2.3, hipY, L.hip + 1.8, hipY, 0).line(-L.hip - 2.2, hipY + 1.6, L.hip + 1.8, hipY + 1.6, 0); Pen.draw(1, INK, 1.4, al);
  // the B. backwards when he faces left. that's on him.
  const bx = -1, by = shY + 6; Pen.begin(sd + 32, .9).line(bx, by, bx, by + 11, 0).circ(bx + .2, by + 2.7, 3.9, 2.7, -Math.PI / 2, Math.PI / 2).circ(bx + .2, by + 8.2, 4.7, 2.8, -Math.PI / 2, Math.PI / 2); Pen.draw(1, INK, 2, al);
  if (sig) {
  // tiny arms, trying to cross. they don't reach
  limb([-L.sh, shY + 3, -L.sh - 2.5, shY + 10, -L.sh + 3, shY + 13], sd + 33, w, INK, 3.8, al, a.faint);
  limb([L.sh - 1, shY + 3, L.sh + 2, shY + 10, L.sh - 3.5, shY + 13], sd + 34, w, INK, 3.8, al, a.faint);
  solidE(-L.sh + 3.5, shY + 13, 2.6, 2.2, al); solidE(L.sh - 4, shY + 13, 2.6, 2.2, al); Pen.begin(sd + 35, w).circ(-L.sh + 3.5, shY + 13, 2.6, 2.2).circ(L.sh - 4, shY + 13, 2.6, 2.2); Pen.draw(1, col, 1.8, al);
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); A[0] = A[0].map((v, q) => q < 2 ? v : lerp(A[0][q & 1], v, .72)); A[1] = A[1].map((v, q) => q < 2 ? v : lerp(A[1][q & 1], v, .72)); for (const g of A) limb(g, sd + 60 + (g[0] | 0), 1.1, INK, 3.8, al, a.faint); cHeld(a, A, al); }
  // no neck. the head just sits there. a potato.
  const pot = [-r * .95, -r * .3, -r * .7, -r * 1, r * .1, -r * 1.12, r * .85, -r * .82, r * 1.05, -r * .05, r * .8, r * .75, -r * .1, r * .95, -r * .85, r * .6];
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(HM[1]);
  cShape(pot, sd + 40, w, col, 2.2, al, null, 0, 0, fSkin(a, 'brad'));
  Pen.begin(sd + 41, .6); for (let k = 0; k < 9; k++) Pen.line(-r * .7 + k * r * .18, -r * .95 + Math.abs(k - 4) * .5, -r * .68 + k * r * .18, -r * .78 + Math.abs(k - 4) * .5, 0); Pen.draw(1, fInk(a), 1.3, al * .8); // buzz cut
  cFaceEyes(a, F, [[r * .3, -r * .12], [r * .58, -r * .1]], r * .11, 'brad', fInk(a), al, sd + 60); // v29: tiny eyes, close together, under one heavy brow
  if (!cMouth(a, F, r * .45, r * .42, 5, fInk(a), al, 'smirk')) { Pen.begin(sd + 42, w).line(r * .1, r * .42, r * .55, r * .45, 0).line(r * .55, r * .45, r * .78, r * .25, 0); Pen.draw(1, fInk(a), 2, al); } // the smirk (cMouth draws its own)
  fillCirc(r * .98, r * .32, 3.6, ACC.pink, al); Pen.begin(sd + 43, .3).circ(r * .98, r * .32, 3.6, 3.6); Pen.draw(1, INK, 1.2, al); fillCirc(r * .9, r * .18, .8, INK, al); // gum bubble, mid-blow
  c.restore();
  c.restore();
  cMarks(a);
}

// ---------- mrs. kowalski: round, curlers, always watching ----------
function drawKow2(a) {
  const L = LK2.kow, sd = a.seed, [col, al] = cInk(a, INK), F = faceOf(a), sig = cSig(a), w = .4, r = L.r * HEADK, lv = ACC.lav;
  const c = cBegin(a); cShadow(sd, a);
  const br = Math.sin(T * 1.5 + sd) * .5, hipY = cHipY(a, L), shY = hipY - L.tor + br, hx = 1, hy = shY - r * .95;
  const legs = cLegs(a, L, hipY, 3, [[-3, hipY, -3, hipY + L.leg * .5, -3.5, 0], [3, hipY, 3.5, hipY + L.leg * .5, 3.5, 0]]);
  limb(legs[0], sd + 21, w, SKIN.kow, 3.6, al, a.faint); limb(legs[1], sd + 22, w, SKIN.kow, 3.6, al, a.faint);
  legs.forEach((g, i) => { solidE(g[4] + 2.5, g[5] - 1.8, 5.2, 2.6, al); Pen.begin(sd + 25 + i, .6).circ(g[4] + 2.5, g[5] - 1.8, 5.2, 2.6).scribble(g[4] + 4, g[5] - 2.6, 2.4, 6); Pen.draw(1, lv, 1.4, al); }); // fuzzy slippers
  // a housecoat to the knees, covered in little flowers
  const hc = [-L.sh, shY + 1, L.sh, shY + 1, L.hip + 4, hipY + L.leg * .55, -L.hip - 4, hipY + L.leg * .55];
  cShape(hc, sd + 30, w, col, 1.7, al, ACC.pink, .75, 2.6, '#b8705f');
  Pen.begin(sd + 31, .3); for (let k = 0; k < 9; k++) { const fx = -L.hip + (k % 3) * L.hip * .9 + (k > 2 ? 2 : 0), fy = shY + 6 + Math.floor(k / 3) * 9; Pen.circ(fx, fy, 1.4, 1.4); } Pen.draw(1, INK, 1.2, al);
  for (let k = 0; k < 3; k++) fillCirc(1, shY + 5 + k * 7, .9, col, al);
  if (sig) {
  // arms: one on her hip, one holding the cordless phone. she will call your mother
  limb([-L.sh + 1, shY + 2, -L.sh - 4, shY + L.tor * .45, -L.hip + 1, hipY - 3], sd + 33, w, SKIN.kow, 3.0, al, a.faint);
  const ph = [L.sh + 5, shY - 5];
  limb([L.sh - 1, shY + 2, L.sh + 5, shY + L.tor * .3, ph[0], ph[1]], sd + 34, w, SKIN.kow, 3.0, al, a.faint);
  const pp = [ph[0] - 1.6, ph[1] - 7, ph[0] + 1.6, ph[1] - 7, ph[0] + 1.8, ph[1] + 2, ph[0] - 1.8, ph[1] + 2]; solid(pp, al); Pen.begin(sd + 35, .3).poly(pp, true).line(ph[0] - 1, ph[1] - 7, ph[0] - 1.2, ph[1] - 10, 0); Pen.draw(1, col, 1.3, al);
  }
  else { const A = cArms(a, L, hipY, shY, typeof hx === 'number' ? hx : 0, hy, r); for (const g of A) limb(g, sd + 60 + (g[0] | 0), .4, SKIN.kow, 2.8, al, a.faint); cHeld(a, A, al); }
  // head: round, glasses on a chain, curlers, a net, the "hm"
  const HM = cHeadMove(a); c.save(); c.translate(hx, hy + HM[0]); c.rotate(HM[1]);
  solidE(0, 0, r, r * .95, al, fSkin(a, 'kow')); Pen.begin(sd + 40, w).circ(0, 0, r, r * .95); Pen.draw(1, col, 1.6, al);
  for (let k = 0; k < 5; k++) { const gx = -r * .75 + k * r * .38, gy = -r * .9 + Math.abs(k - 2) * r * .14, cu = [gx - 2, gy - 2.8, gx + 2, gy - 2.8, gx + 2, gy + 1.8, gx - 2, gy + 1.8]; solid(cu, al); fillPoly(cu, lv, .55 * al); Pen.begin(sd + 41 + k, .3).poly(cu, true); Pen.draw(1, col, 1.2, al); }
  Pen.begin(sd + 47, .3).circ(0, -r * .35, r * 1.1, r * .8, Math.PI * 1.05, Math.PI * 1.95); Pen.draw(1, col, .8, al * .6); // the net
  Pen.begin(sd + 48, .25).circ(r * .15, r * .05, 2.5, 2.3).circ(r * .68, r * .05, 2.5, 2.3).line(r * .37, r * .05, r * .44, r * .05, 0).line(-r * .1, r * .1, -r * .6, r * 1.2, 0); Pen.draw(1, fInk(a), 1.3, al);
  cFaceEyes(a, F, [[r * .15, r * .05], [r * .68, r * .05]], r * .13, 'kow', fInk(a), al, sd + 49); // v29: narrowed and suspicious, until something happens
  if (!cMouth(a, F, r * .45, r * .55, 3.6, fInk(a), al, 'flat')) { Pen.begin(sd + 51, .2).circ(r * .45, r * .55, 1.2, 1.1); Pen.draw(1, RED, 1.8, al); } // pursed. "hm."
  c.restore();
  c.restore();
  cMarks(a);
}


function mouth(F, x, y, w, col, al) {
  const m = F.talk === 'wide' ? (F.mouth === 'frown' ? 'frown' : 'grin') : F.talk ? F.talk : F.mouth;
  if (m === 'open') { solidE(x, y + .6, w * .5, w * .38, al); Pen.circ(x, y + .6, w * .5, w * .38); }
  else if (m === 'o') { solidE(x, y, w * .26, w * .3, al); Pen.circ(x, y, w * .26, w * .3); }
  else if (m === 'smile') Pen.circ(x, y - w * .3, w * .55, w * .45, Math.PI * .2, Math.PI * .8);
  else if (m === 'grin') { Pen.line(x - w * .6, y - .5, x + w * .6, y - 1, 0).circ(x, y - .8, w * .6, w * .55, 0, Math.PI); }
  else if (m === 'frown') Pen.circ(x, y + w * .35, w * .5, w * .35, Math.PI * 1.2, Math.PI * 1.8);
  else if (m === 'smirk') Pen.line(x - w * .45, y, x + w * .2, y + .2, 0).line(x + w * .2, y + .2, x + w * .55, y - w * .3, 0);
  else Pen.line(x - w * .4, y, x + w * .4, y - .3, 0);
}
function brows(F, eyes, dy, col, al, w) {
  if (!F.brows) return;
  Pen.begin(331, .25);
  eyes.forEach((e, i) => {
    const x = e[0], y = e[1] - dy;
    if (F.brows === 'up') Pen.circ(x, y, 2.2, 1.2, Math.PI * 1.15, Math.PI * 1.85);
    else if (F.brows === 'mad') Pen.line(x - 2.2, y - 1.2, x + 2.2, y + .6, 0);
    else if (F.brows === 'sad') Pen.line(x - 2.2, y + .6, x + 2.2, y - 1.2, 0);
    else if (F.brows === 'raise') { if (i === eyes.length - 1) Pen.circ(x, y - 1.3, 2.2, 1.3, Math.PI * 1.1, Math.PI * 1.9); else Pen.line(x - 2, y, x + 2, y - .3, 0); }
  });
  Pen.draw(1, col, w || 1.7, al);
}

function blobPts(cx, cy, r, n, seed) {
  const p = [], rr = mulberry32(seed), amp = []; for (let i = 0; i < n; i++) amp.push(.7 + rr() * .6);
  for (let j = 0; j < 72; j++) { const t = j / 72 * TAU, u = j / 72 * n, b = Math.floor(u) % n, f = u % 1, sc = 1 + .17 * Math.sin(f * Math.PI) * amp[b]; p.push(cx + Math.cos(t) * r * 1.15 * sc, Math.min(cy + Math.sin(t) * r * .85 * sc, cy + r * .78)); }
  return p;
}
function scribTree(x, y, r, seed) { if (Pen.c === inkX) { const g = rubTex('leaf', '#a3b57c', 130, 100, 7, 11, 21); ctx.drawImage(g, x - r * 1.3, y - r * .98, r * 2.6, r * 1.8); } Pen.begin(seed, .9).poly(blobPts(x, y, r, 7, seed), true); for (let i = 0; i < 3; i++) { const g = seed * .7 + i * 2.1; Pen.circ(x + Math.cos(g) * r * .45, y + Math.sin(g) * r * .3, r * .18, r * .13, 0, Math.PI * 1.4); } }

const AMB = { g: null };
function ambStart() {
  if (AMB.g || !Snd.a) return; const a = Snd.a, len = a.sampleRate * 4, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  let p = 0; for (let i = 0; i < len; i++) { p = p * .97 + (Math.random() * 2 - 1) * .03; d[i] = p * 4; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0;
  s.connect(f); f.connect(g); g.connect(Snd.m); s.start(); AMB.g = g;
}
function ambLevel(v) { if (AMB.g) AMB.g.gain.setTargetAtTime(v, Snd.a.currentTime, .8); }
const _mnote = Music.note.bind(Music);
Music.note = function (s, t) { const c = this.cfg, v0 = c.vol; c.vol = (v0 || .1) * (this.duck == null ? 1 : this.duck); _mnote(s, t); c.vol = v0; };
// v24: songs can rest, and can carry a melody
const _mnote24 = Music.note.bind(Music);
Music.note = function (s, t) {
  const c = this.cfg, i = s % 8; if (!(c.rest && c.rest.includes(i))) _mnote24(s, t);
  if (c.mel) { const m = c.mel[s % c.mel.length]; if (m) Snd.pluck(440 * Math.pow(2, (m - 69) / 12), t + .01, (c.mvol || .1) * (this.duck == null ? 1 : this.duck), 2.4); }
};
function song(cfg) { if (Music.cfg !== cfg) Music.set(cfg); }
const BAB = { jess: [560, 1.05], leo: [300, .9], brad: [230, .85], mom: [420, 1], vi: [520, 1] };
function babble(id, s) {
  if (!Snd.a || !Snd.on) return; const [f, sp] = BAB[id] || [500, 1], t0 = Snd.a.currentTime, n = Math.min(12, Math.ceil(Hand.len(s) / 4));
  for (let i = 0; i < n; i++) Snd.tone(f * (.85 + ((strHash(s) >> i) & 7) / 20), .05, 'triangle', .022, 0, t0 + i * .075 / sp);
}


const PTW = 620, PTH = 900, PAPERTEX = (() => {
  const g = document.createElement('canvas'), k = 2, w = PTW * k, h = PTH * k; g.width = w; g.height = h; const x = g.getContext('2d'), r = mulberry32(31);
  x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
  const wrap = (cx, rad, f) => { for (const o of [-w, 0, w]) if (cx + o + rad > 0 && cx + o - rad < w) { x.save(); x.translate(o, 0); f(); x.restore(); } };
  // the pulp: uneven, a little darker here, a little paler there. no two bits the same.
  const V = (gw, gh, amp) => { const q = document.createElement('canvas'); q.width = gw + 1; q.height = gh; const y = q.getContext('2d'), D = y.createImageData(gw + 1, gh); for (let j = 0; j < gh; j++) for (let i = 0; i <= gw; i++) { const o = (j * (gw + 1) + i) * 4, f = (j * (gw + 1)) * 4, v = r() - .5; if (i === gw) { for (let z = 0; z < 4; z++) D.data[o + z] = D.data[f + z]; continue; } D.data[o] = v > 0 ? 255 : 10; D.data[o + 1] = v > 0 ? 255 : 10; D.data[o + 2] = v > 0 ? 255 : 12; D.data[o + 3] = Math.abs(v) * amp * (v > 0 ? 130 : 255); } y.putImageData(D, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(q, .5, 0, gw, gh, 0, 0, w, h); };
  V(7, 10, .16); V(24, 34, .12); V(90, 130, .12); V(300, 440, .16);
  // it was folded in four once. you can still see where.
  const crease = (x0, y0, x1, y1, m) => { for (let q = 0; q < 26; q++) { const a = q / 26, b = (q + 1.4) / 26, jx = Math.sin(q * .9 + m) * 2.4, jy = Math.cos(q * 1.3 + m) * 2.4, al = .05 + r() * .11; for (const [d, c, lw] of [[0, '14,14,16', 2.6], [2.6, '236,236,240', 2]]) { x.strokeStyle = 'rgba(' + c + ',' + al.toFixed(3) + ')'; x.lineWidth = lw; x.beginPath(); x.moveTo(lerp(x0, x1, a) + jx + d, lerp(y0, y1, a) + jy + d); x.lineTo(lerp(x0, x1, b) + Math.sin((q + 1) * .9 + m) * 2.4 + d, lerp(y0, y1, b) + Math.cos((q + 1) * 1.3 + m) * 2.4 + d); x.stroke(); } } };
  crease(w * .47, 0, w * .485, h, 1); crease(0, h * .43, w, h * .43, 2);
  // fibres and flecks, every which way
  for (let i = 0; i < 5200; i++) { const cx = r() * w, cy = r() * h, a = r() * TAU, l = (1.5 + r() * r() * 11) * k, b = (r() - .5) * 9; wrap(cx, 26, () => { x.strokeStyle = r() < .55 ? 'rgba(214,214,218,.13)' : 'rgba(14,14,16,.24)'; x.lineWidth = (.35 + r() * .5) * k; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a) * l / 2 + b, cy + Math.sin(a) * l / 2 - b, cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }); }
  for (let i = 0; i < 30000; i++) { x.fillStyle = r() < .5 ? 'rgba(222,222,226,.08)' : 'rgba(12,12,14,.17)'; const q = k * (.35 + r() * .8); x.fillRect(r() * w, r() * h, q, q); }
  for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(12,12,14,' + (.25 + r() * .3).toFixed(2) + ')'; x.fillRect(r() * w, r() * h, k * (.7 + r() * 1.3), k * (.6 + r())); }
  return g;
})();
// chalk only catches the high spots of the paper. these are the low spots: they get punched out of every line.
const SKIP = (() => {
  const N = 256, g = document.createElement('canvas'); g.width = g.height = N; const x = g.getContext('2d'), r = mulberry32(5);
  const blur = (F, R) => { const o = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let q = 0; for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) q += F[((j + v + N) % N) * N + (i + u + N) % N]; o[j * N + i] = q / ((2 * R + 1) ** 2); } return o; };
  const n = F => { let m = 0, d = 0; for (const v of F) m += v; m /= F.length; for (const v of F) d += (v - m) ** 2; d = Math.sqrt(d / F.length); return F.map(v => (v - m) / d); };
  const w = new Float32Array(N * N).map(() => r()), a = n(blur(w, 1)), b = n(blur(blur(w, 2), 2)), D = x.createImageData(N, N);
  for (let i = 0; i < a.length; i++) D.data[i * 4 + 3] = 255 * clamp((a[i] * .85 + b[i] * .32 - .25) * .9, 0, 1);
  x.putImageData(D, 0, 0); return g;
})();
// the side of the chalk, rubbed across the page: wide soft swipes that only take on the bumps
const RUBS = {};
function rubTex(key, col, w, h, n, wide, seed) {
  if (RUBS[key]) return RUBS[key]; const g = document.createElement('canvas'), k = 2; g.width = w * k; g.height = h * k; const x = g.getContext('2d'), r = mulberry32(seed); x.scale(k, k); x.lineCap = 'butt'; x.strokeStyle = col;
  x.lineCap = x.lineJoin = 'round';
  for (let q = 0; q < 2; q++) { // one long scribble back and forth, then a second one over it
    x.globalAlpha = q ? .5 : .8; x.lineWidth = wide * (q ? .7 : 1); x.beginPath(); let d = 1;
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), y = wide * .6 + u * (h - wide * 1.2), sag = Math.sqrt(Math.max(.04, 1 - (u * 2 - 1) ** 2)), e = (w / 2 - wide * .6) * sag * (.8 + r() * .2), px = w / 2 + d * e, py = y - d * h * .035 + (r() - .5) * 2; if (i) x.lineTo(px, py); else x.moveTo(px, py); d = -d; }
    x.stroke();
  }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; const p = x.createPattern(SKIP, 'repeat'); x.fillStyle = p; x.fillRect(0, 0, g.width, g.height); x.translate(97, 61); x.globalAlpha = .45; x.fillRect(-97, -61, g.width + 97, g.height + 61);
  return RUBS[key] = g;
}
function rubIn(p, col, al, seed) { fillPoly(p, col, al * .62); colorIn(p, col, al * .75, seed, 7, -.5); } // a wall, coloured in with the side of the chalk

let SKIP_PAT = null;
function inkBegin() { // start drawing ink onto the transparent layer, with the page transform
  if (inkC.width !== cvs.width || inkC.height !== cvs.height) { inkC.width = cvs.width; inkC.height = cvs.height; inkX.__pp = null; }
  inkX.setTransform(1, 0, 0, 1, 0, 0); inkX.clearRect(0, 0, inkC.width, inkC.height);
  const L = LAY; inkX.setTransform(DPR * L.s, 0, 0, DPR * L.s, DPR * L.x, DPR * L.y);
  inkX.save(); inkX.beginPath(); inkX.rect(0, 0, PW, PH); inkX.clip();
  ctx = inkX; Pen.c = inkX;
}
function inkSkip(ox, y0, y1, k) { // punch the skips out of what's on the ink layer (optionally just a band of rows)
  if (!SKIP_PAT) SKIP_PAT = inkX.createPattern(SKIP, 'repeat');
  const m = inkX.getTransform(), sh = ((ox || 0) % 256 + 256) % 256, a = y0 == null ? 0 : Math.max(0, Math.floor(y0)), b = y1 == null ? inkC.height : Math.min(inkC.height, Math.ceil(y1));
  inkX.setTransform(1, 0, 0, 1, -sh, 0); inkX.globalCompositeOperation = 'destination-out'; inkX.globalAlpha = k || .5;
  inkX.fillStyle = SKIP_PAT; inkX.fillRect(0, a, inkC.width + 256, b - a);
  inkX.globalCompositeOperation = 'source-over'; inkX.globalAlpha = 1; inkX.setTransform(m);
}
function inkEnd(unclipped) { // lay the ink onto the page
  if (!unclipped) inkX.restore(); ctx = ctxMain; Pen.c = ctxMain;
  const m = ctxMain.getTransform(); ctxMain.setTransform(1, 0, 0, 1, 0, 0); ctxMain.drawImage(inkC, 0, 0); ctxMain.setTransform(m);
}

