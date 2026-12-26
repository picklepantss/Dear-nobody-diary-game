'use strict';
// ---------- small maths. every shape in the diary is a flat list of points: [x,y,x,y,...] ----------
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, inv = (v, a, b) => clamp((v - a) / (b - a));
const smooth01 = t => { t = clamp(t); return t * t * (3 - 2 * t); }, sm = (t, a, b) => smooth01((t - a) / (b - a));
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3), easeIn = t => Math.pow(clamp(t), 2.4), easeIO = smooth01;
const backOut = t => { t = clamp(t) - 1; return 1 + t * t * (2.7 * t + 1.7); }; // goes a little past, and settles
const dist = (x0, y0, x1, y1) => Math.hypot(x1 - x0, y1 - y0);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(n) { n = Math.imul((n | 0) ^ 61 ^ ((n | 0) >>> 16), 9); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }
const noise = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(hash(i * 71 + seed * 1013), hash(i * 71 + 71 + seed * 1013), f * f * (3 - 2 * f)) * 2 - 1; }; // slow wander, -1..1
const approach = (v, to, rate, dt) => lerp(to, v, Math.exp(-rate * dt)); // eases toward, the same at any frame rate
class Spring { constructor(x, k = 160, d = 16) { this.x = x; this.v = 0; this.k = k; this.d = d; } to(tx, dt) { for (let n = Math.max(1, Math.ceil(dt / .008)), h = dt / n, i = 0; i < n; i++) { this.v += (this.k * (tx - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; } set(x) { this.x = x; this.v = 0; } }

// ---------- shapes ----------
const line = (...p) => p;
function bez(x0, y0, x1, y1, x2, y2, x3, y3, n = 16) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); } return o; }
function arc(cx, cy, rx, ry, a0, a1, n) { const o = []; n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * (rx + ry) / 260)); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * RAD; o.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return o; }
const ring = (cx, cy, rx, ry, n) => arc(cx, cy, rx, ry == null ? rx : ry, -80, 292, n);
const join = (...p) => { const o = []; for (const a of p) { if (o.length && Math.hypot(o[o.length - 2] - a[0], o[o.length - 1] - a[1]) < .01) for (let i = 2; i < a.length; i++) o.push(a[i]); else for (const v of a) o.push(v); } return o; };
const rect = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h, x, y];
// a soft curve through a few points: how you'd draw a bean
function soft(p, closed) { const n = p.length / 2, o = [], S = 6, q = (ax, ay, cx, cy, bx, by) => { for (let k = 0; k < S; k++) { const t = k / S, u = 1 - t; o.push(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by); } };
  if (closed) { for (let i = 0; i < n; i++) { const h = (i + n - 1) % n, j = (i + 1) % n; q((p[2 * h] + p[2 * i]) / 2, (p[2 * h + 1] + p[2 * i + 1]) / 2, p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * j]) / 2, (p[2 * i + 1] + p[2 * j + 1]) / 2); } o.push(o[0], o[1]); }
  else { if (n < 3) return p.slice(); for (let i = 1; i < n - 1; i++) q(i === 1 ? p[0] : (p[2 * i - 2] + p[2 * i]) / 2, i === 1 ? p[1] : (p[2 * i - 1] + p[2 * i + 1]) / 2, p[2 * i], p[2 * i + 1], i === n - 2 ? p[2 * n - 2] : (p[2 * i] + p[2 * i + 2]) / 2, i === n - 2 ? p[2 * n - 1] : (p[2 * i + 1] + p[2 * i + 3]) / 2); o.push(p[2 * n - 2], p[2 * n - 1]); }
  return o; }
const rot = (P, a, ox = 0, oy = 0) => { const c = Math.cos(a), s = Math.sin(a), o = new Array(P.length); for (let i = 0; i < P.length; i += 2) { const x = P[i] - ox, y = P[i + 1] - oy; o[i] = ox + x * c - y * s; o[i + 1] = oy + x * s + y * c; } return o; };
const move = (P, dx, dy, sx = 1, sy = sx) => { const o = new Array(P.length); for (let i = 0; i < P.length; i += 2) { o[i] = P[i] * sx + dx; o[i + 1] = P[i + 1] * sy + dy; } return o; };
const rev = P => { const o = []; for (let i = P.length - 2; i >= 0; i -= 2) o.push(P[i], P[i + 1]); return o; };
const pathLen = P => { let l = 0; for (let i = 2; i < P.length; i += 2) l += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); return l; };
const at = (P, f) => { const n = P.length / 2 - 1, u = clamp(f) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i; return [lerp(P[2 * i], P[2 * i + 2], t), lerp(P[2 * i + 1], P[2 * i + 3], t)]; };
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };
// two edges around a line: a sleeve, a leg, a tail. hw can be a number or a function of how far along we are
const tube = (C, hw) => { const n = C.length / 2, L = [], R = [], f = typeof hw === 'function' ? hw : () => hw; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = C[2 * b] - C[2 * a], dy = C[2 * b + 1] - C[2 * a + 1], d = Math.hypot(dx, dy) || 1, w = f(i / (n - 1)); L.push(C[2 * i] - dy / d * w, C[2 * i + 1] + dx / d * w); R.unshift(C[2 * i + 1] - dx / d * w); R.unshift(C[2 * i] + dy / d * w); } return L.concat(R, [L[0], L[1]]); };
// evenly spaced points along a path
function resample(P, step) { const o = [P[0], P[1]]; let px = P[0], py = P[1], need = step;
  for (let i = 2; i < P.length; i += 2) { let dx = P[i] - px, dy = P[i + 1] - py, d = Math.hypot(dx, dy); while (d >= need) { px += dx / d * need; py += dy / d * need; o.push(px, py); dx = P[i] - px; dy = P[i + 1] - py; d = Math.hypot(dx, dy); need = step; } need -= d; px = P[i]; py = P[i + 1]; }
  const n = o.length; if (n > 2 && Math.hypot(o[n - 2] - px, o[n - 1] - py) < step * .35) { o[n - 2] = px; o[n - 1] = py; } else o.push(px, py); return o; }
// colouring in: one continuous back-and-forth scribble across a shape, the way you fill something with a pen
function scribble(P, gap, ang, seed, mess = 1.5) { const r = rng(seed || 1), Q = rot(P, -ang), o = []; let y0 = 1e9, y1 = -1e9, flip = false; for (let i = 1; i < Q.length; i += 2) { y0 = Math.min(y0, Q[i]); y1 = Math.max(y1, Q[i]); }
  for (let y = y0 + gap * .5; y < y1; y += gap * (.75 + r() * .5)) { const xs = []; for (let i = 0, n = Q.length / 2; i < n; i++) { const ax = Q[i * 2], ay = Q[i * 2 + 1], j = (i + 1) % n, bx = Q[j * 2], by = Q[j * 2 + 1]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }
    if (xs.length < 2) continue; xs.sort((a, b) => a - b); let xa = xs[0] + (r() - .7) * mess, xb = xs[xs.length - 1] + (r() - .3) * mess; const yy = y + (r() - .5) * mess * .3; if (flip) [xa, xb] = [xb, xa]; flip = !flip; o.push(xa, yy, xb, yy); }
  return rot(o, ang); }
// where a two-bone limb bends. returns [knee, end], the end pulled in if it's out of reach. dir: which way the joint points
function ik(ax, ay, tx, ty, l1, l2, dir) { let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .001; const mx = (l1 + l2) * .9995; if (d > mx) { tx = ax + dx / d * mx; ty = ay + dy / d * mx; dx = tx - ax; dy = ty - ay; d = mx; } const a = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * dir; return [ax + dx / d * a + dy / d * h, ay + dy / d * a - dx / d * h, tx, ty]; }
