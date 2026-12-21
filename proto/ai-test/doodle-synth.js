// Stroke tools: render Quick Draw-style strokes to the 28x28 input, make drawings sloppy,
// and synthesize deliberately rough "finger" drawings. Strokes: [[xs...], [ys...]] per stroke.

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const toPts = (st) => st[0].map((x, i) => [x, st[1][i]]);
const fromPts = (p) => [p.map((q) => q[0]), p.map((q) => q[1])];

function bbox(strokes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [xs, ys] of strokes) for (let i = 0; i < xs.length; i++) {
    x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]);
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, size: Math.max(x1 - x0, y1 - y0) || 1 };
}

// Render like the Quick Draw numpy bitmaps: fit the drawing into the frame (keep aspect, centred),
// white ink on black, thick line, then downsample to 28x28. Returns Float32Array(784) in 0..1.
let big, small;
export function render28(strokes, { lineWidth = 16, padding = 12 } = {}) {
  big ??= Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  small ??= Object.assign(document.createElement('canvas'), { width: 28, height: 28 });
  const g = big.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  const b = bbox(strokes); const pad = padding + lineWidth / 2; const s = (256 - 2 * pad) / b.size;
  const ox = (256 - b.w * s) / 2, oy = (256 - b.h * s) / 2;
  g.strokeStyle = '#fff'; g.lineWidth = lineWidth; g.lineCap = g.lineJoin = 'round';
  for (const [xs, ys] of strokes) {
    g.beginPath(); g.moveTo(ox + (xs[0] - b.x0) * s, oy + (ys[0] - b.y0) * s);
    if (xs.length === 1) g.lineTo(ox + (xs[0] - b.x0) * s + 0.1, oy + (ys[0] - b.y0) * s);
    for (let i = 1; i < xs.length; i++) g.lineTo(ox + (xs[i] - b.x0) * s, oy + (ys[i] - b.y0) * s);
    g.stroke();
  }
  const h = small.getContext('2d', { willReadFrequently: true });
  h.imageSmoothingEnabled = true; h.imageSmoothingQuality = 'high';
  h.drawImage(big, 0, 0, 28, 28);
  const d = h.getImageData(0, 0, 28, 28).data; const out = new Float32Array(784);
  let mx = 0; for (let i = 0; i < 784; i++) { out[i] = d[i * 4] / 255; mx = Math.max(mx, out[i]); }
  if (mx > 0) for (let i = 0; i < 784; i++) out[i] = Math.min(1, out[i] / mx); // stretch to full contrast
  return out;
}

function resample(p, step) {
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i]; const L = Math.hypot(bx - ax, by - ay); const n = Math.max(1, Math.ceil(L / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}
const strokeLen = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

// wobble: smooth hand-shake + jitter; rot/stretch: a careless hand; keep: fraction of ink kept (partial drawing)
export function sloppy(strokes, seed, { wobble = 0.04, jitter = 0.01, rot = 0.25, stretch = 0.2, keep = 1 } = {}) {
  const r = rng(seed); const b = bbox(strokes); const S = b.size;
  const a = (r() * 2 - 1) * rot, sx = 1 + (r() * 2 - 1) * stretch, cx = b.x0 + b.w / 2, cy = b.y0 + b.h / 2;
  let pts = strokes.map((st) => resample(toPts(st), S * 0.02));
  const total = pts.reduce((s, p) => s + strokeLen(p), 0); let budget = total * keep; const kept = [];
  for (const p of pts) {
    if (budget <= 0) break; const L = strokeLen(p);
    if (L <= budget) { kept.push(p); budget -= L; continue; }
    let acc = 0, i = 1; for (; i < p.length && acc < budget; i++) acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    kept.push(p.slice(0, Math.max(2, i))); budget = 0;
  }
  return kept.map((p) => {
    const f1 = 2 + r() * 3, f2 = 5 + r() * 6, ph = r() * 6.28;
    return fromPts(p.map(([x, y], i) => {
      const t = i / p.length;
      const nx = Math.sin(t * f1 * 6.28 + ph) * wobble * S + Math.sin(t * f2 * 6.28) * wobble * 0.4 * S + (r() - 0.5) * jitter * S;
      const ny = Math.cos(t * f1 * 6.28 + ph * 1.3) * wobble * S + Math.cos(t * f2 * 6.28 + 1) * wobble * 0.4 * S + (r() - 0.5) * jitter * S;
      let X = (x - cx) * sx, Y = y - cy;
      return [cx + X * Math.cos(a) - Y * Math.sin(a) + nx, cy + X * Math.sin(a) + Y * Math.cos(a) + ny];
    }));
  });
}

// ---- hand-made rough shapes (what a player scribbles with a thumb) ----
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => fromPts(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }));
const line = (...p) => fromPts(p);
const PI = Math.PI;
export const SHAPES = {
  circle: () => [arc(50, 50, 40, 36, -0.3, 2 * PI - 0.6)],
  triangle: () => [line([50, 8], [92, 85], [6, 88], [55, 3])],
  square: () => [line([10, 12], [88, 10], [90, 86], [12, 90], [9, 15])],
  star: () => [line(...Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + (i * 4 * PI) / 5; return [50 + 45 * Math.cos(a), 50 + 45 * Math.sin(a)]; }))],
  sun: () => [arc(50, 50, 20, 20, 0, 2 * PI - 0.2), ...Array.from({ length: 8 }, (_, i) => { const a = (i * PI) / 4; return line([50 + 28 * Math.cos(a), 50 + 28 * Math.sin(a)], [50 + 45 * Math.cos(a), 50 + 45 * Math.sin(a)]); })],
  smiley_face: () => [arc(50, 50, 44, 44, 0, 2 * PI - 0.3), line([35, 35], [36, 38]), line([65, 35], [66, 38]), arc(50, 55, 22, 16, 0.3, PI - 0.3, 12)],
  moon: () => [arc(50, 50, 40, 44, PI / 2, PI * 1.5), arc(38, 50, 22, 44, PI * 1.5, PI / 2, 24)],
  house: () => [line([15, 45], [15, 95], [85, 95], [85, 45], [15, 45]), line([8, 48], [50, 8], [92, 48]), line([42, 95], [42, 70], [58, 70], [58, 95])],
  tree: () => [line([42, 98], [44, 60]), line([58, 98], [56, 60]), arc(50, 38, 34, 28, PI * 0.65, PI * 2.35, 30)],
  fish: () => [arc(42, 50, 32, 20, 0.5, 2 * PI - 0.5), line([70, 40], [96, 25], [94, 75], [70, 60]), line([22, 46], [23, 48])],
  snake: () => [fromPts(Array.from({ length: 40 }, (_, i) => [5 + i * 2.3, 50 + 18 * Math.sin(i / 4)])), arc(98, 48, 6, 5, 0, 2 * PI, 10)],
  cloud: () => [line(...[0, 1, 2, 3, 4].flatMap((k) => arc(20 + k * 15, k % 2 ? 40 : 45, 12, 14, PI, 2 * PI, 8)[0].map((x, i, xs) => [x, arc(20 + k * 15, k % 2 ? 40 : 45, 12, 14, PI, 2 * PI, 8)[1][i]])), [88, 60], [12, 60], [8, 45])],
  umbrella: () => [arc(50, 45, 44, 36, PI, 2 * PI), line([6, 45], [94, 45]), line([50, 45], [50, 88]), arc(42, 88, 8, 8, 0, PI, 8)],
  flower: () => [arc(50, 35, 9, 9, 0, 2 * PI), ...Array.from({ length: 5 }, (_, i) => { const a = (i * 2 * PI) / 5; return arc(50 + 20 * Math.cos(a), 35 + 20 * Math.sin(a), 10, 10, 0, 2 * PI, 12); }), line([50, 56], [52, 98]), arc(60, 80, 10, 5, PI, 2 * PI, 8)],
  cat: () => [arc(50, 58, 36, 32, 0, 2 * PI - 0.2), line([22, 38], [20, 8], [40, 28]), line([60, 28], [80, 8], [78, 38]), line([38, 52], [39, 55]), line([62, 52], [63, 55]), line([10, 62], [40, 66]), line([60, 66], [90, 62]), line([46, 70], [50, 74], [54, 70])],
  car: () => [line([5, 70], [5, 50], [25, 50], [35, 30], [70, 30], [80, 50], [95, 52], [95, 70], [5, 70]), arc(25, 72, 10, 10, 0, 2 * PI, 12), arc(75, 72, 10, 10, 0, 2 * PI, 12)],
  key: () => [arc(20, 50, 15, 15, 0, 2 * PI - 0.2), line([35, 50], [95, 50]), line([80, 50], [80, 62]), line([90, 50], [90, 64])],
};
// Junk the game should NOT accept as anything
export const JUNK = {
  scribble: (r) => [fromPts(Array.from({ length: 60 }, () => [r() * 100, r() * 100]))],
  oneLine: () => [line([5, 50], [95, 55])],
  dot: () => [line([50, 50], [51, 51])],
  hatch: () => Array.from({ length: 6 }, (_, i) => line([10 + i * 15, 10], [5 + i * 15, 90])),
  tangle: (r) => [fromPts(Array.from({ length: 30 }, (_, i) => [50 + 40 * Math.cos(i * 2.4) * r(), 50 + 40 * Math.sin(i * 1.7) * r()]))],
};
