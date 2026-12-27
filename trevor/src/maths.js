'use strict';
// ---------- small maths. everything on the page is measured in millimetres: the page is 100 wide ----------
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (v, a, b) => clamp((v - a) / (b - a));
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const approach = (v, to, rate, dt) => lerp(to, v, Math.exp(-rate * dt)); // eases toward, the same at any frame rate
const dist = (x0, y0, x1, y1) => Math.hypot(x1 - x0, y1 - y0);
function rng(a) { a = a * 7919 + 13 | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = n => rng(n | 0)();
const wander = (x, seed) => { const i = Math.floor(x), f = x - i; return lerp(hash(i * 71 + seed * 1013), hash(i * 71 + 71 + seed * 1013), f * f * (3 - 2 * f)) * 2 - 1; }; // slow drift, -1..1
class Spring { constructor(x, k = 160, d = 16) { this.x = x; this.v = 0; this.k = k; this.d = d; } to(tx, dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (this.k * (tx - this.x) - this.d * this.v) * h; this.x += this.v * h; } return this.x; } }
