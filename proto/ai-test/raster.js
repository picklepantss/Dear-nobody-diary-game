// Pure-JS anti-aliased stroke rasterizer -> 28x28 Float32Array (ink=1, paper=0).
// Same code runs in Node (training) and the browser (game), so the model sees identical input.
export function raster28(strokes, { radius = 0.9, pad = 1.5 } = {}) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [xs, ys] of strokes) for (let i = 0; i < xs.length; i++) {
    if (xs[i] < x0) x0 = xs[i]; if (xs[i] > x1) x1 = xs[i]; if (ys[i] < y0) y0 = ys[i]; if (ys[i] > y1) y1 = ys[i];
  }
  const out = new Float32Array(784);
  if (!isFinite(x0)) return out;
  const w = x1 - x0, h = y1 - y0, size = Math.max(w, h) || 1;
  const span = 28 - 2 * (pad + radius), s = span / size;
  const ox = (28 - w * s) / 2, oy = (28 - h * s) / 2;
  const R = radius + 0.5;
  for (const [xs, ys] of strokes) {
    const n = xs.length;
    for (let i = 0; i < Math.max(1, n - 1); i++) {
      const ax = ox + (xs[i] - x0) * s, ay = oy + (ys[i] - y0) * s;
      const bx = n > 1 ? ox + (xs[i + 1] - x0) * s : ax, by = n > 1 ? oy + (ys[i + 1] - y0) * s : ay;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const px0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), px1 = Math.min(27, Math.ceil(Math.max(ax, bx) + R));
      const py0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), py1 = Math.min(27, Math.ceil(Math.max(ay, by) + R));
      for (let py = py0; py <= py1; py++) for (let px = px0; px <= px1; px++) {
        const cx = px + 0.5, cy = py + 0.5;
        let t = L2 ? ((cx - ax) * dx + (cy - ay) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + t * dx - cx, ey = ay + t * dy - cy;
        const v = R - Math.sqrt(ex * ex + ey * ey);
        if (v > 0) { const k = py * 28 + px; const c = v > 1 ? 1 : v; if (c > out[k]) out[k] = c; }
      }
    }
  }
  return out;
}
