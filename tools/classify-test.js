// The mark classifier, checked against hand-made marks of every kind (wobbly, different sizes, a few angles), the way fingers make them.
//   node tools/classify-test.js            prints a table and fails if any kind is recognised less than 90% of the time
const { open } = require('./lib');
// a few points per path, a little noise on each (a finger isn't a ruler), sampled like the game samples a finger
function shape(kind, r) { const J = (P, a) => P.map(v => v + (r() - .5) * a), lin = (pts, n) => { const o = []; for (let i = 0; i < pts.length - 2; i += 2) for (let k = 0; k < n; k++) { const t = k / n; o.push(pts[i] + (pts[i + 2] - pts[i]) * t, pts[i + 1] + (pts[i + 3] - pts[i + 1]) * t); } o.push(pts[pts.length - 2], pts[pts.length - 1]); return o; };
  const s = .7 + r() * 1.1, x = 150 + r() * 80, y = 300 + r() * 200, rot = (r() - .5) * .5, R = P => { const o = []; for (let i = 0; i < P.length; i += 2) { const dx = P[i] - x, dy = P[i + 1] - y; o.push(x + dx * Math.cos(rot) - dy * Math.sin(rot), y + dx * Math.sin(rot) + dy * Math.cos(rot)); } return o; };
  switch (kind) {
    case 'tick': { const a = 6 + r() * 6, b = 14 + r() * 12; return [J(R(lin([x - a * s, y - a * s * (.6 + r() * .6), x, y, x + b * s * (.5 + r() * .6), y - b * s * 1.1], 6)), 1.2)]; }
    case 'cross': { const w = (60 + r() * 120) * s, v = r(); if (v < .35) return [J(lin([x, y, x + w, y + (r() - .5) * 12], 20), 1.5)]; // a strike
      if (v < .7) { const h = w * (.5 + r() * .5); return [J(lin([x, y, x + w, y + h], 14), 1.5), J(lin([x + w, y, x, y + h], 14), 1.5)]; } // an X
      return [J(lin([x, y, x + w, y - 6, x + 4, y + 5, x + w + 4, y - 1], 12), 1.5)]; } // a zigzag through it
    case 'scribble': { const o = [], w = (40 + r() * 80) * s, h = (20 + r() * 40) * s; for (let k = 0; k < 9 + r() * 6; k++) o.push(x + (k % 2 ? w : 0) + (r() - .5) * 8, y + k * h / 12 + (r() - .5) * 6); return [J(lin(o, 8), 1.5)]; }
    case 'circle': { const o = [], rx = (18 + r() * 30) * s, ry = rx * (.6 + r() * .5), a0 = r() * 6; for (let k = 0; k <= 40; k++) { const a = a0 + k / 40 * Math.PI * 2.08; o.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } return [J(o, 1.5)]; }
    case 'route': { const P = [60 + r() * 30, 220 + r() * 60], n = 3 + Math.floor(r() * 3); for (let k = 1; k <= n; k++) P.push(80 + r() * 260, 220 + k * 340 / n + (r() - .5) * 60); return [J(lin(P, 26), 2)]; } // from place to place, down the map
    case 'dot': return [J([x, y, x + 1, y + 1, x + 2, y], .8)];
    case 'drawing': { const w = (40 + r() * 40) * s; return [J(lin([x, y, x + w, y, x + w, y + w, x, y + w, x, y], 10), 1.2), J(lin([x - 5, y, x + w / 2, y - w * .6, x + w + 5, y], 10), 1.2), J(lin([x + w * .4, y + w, x + w * .4, y + w * .6, x + w * .6, y + w * .6, x + w * .6, y + w], 6), 1)]; }
  } }
(async () => { const g = await open({ start: false }), { page } = g; let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const kinds = ['tick', 'cross', 'scribble', 'circle', 'route', 'dot', 'drawing'], N = 40, table = {}; let fail = false;
  for (const k of kinds) { const marks = Array.from({ length: N }, () => shape(k, r)), got = await page.evaluate(m => m.map(S => DBG.classify(S)), marks), c = {}; got.forEach(x => c[x] = (c[x] || 0) + 1);
    const ok = (c[k] || 0) / N; table[k] = { right: Math.round(ok * 100) + '%', got: c }; if (ok < .9) fail = true; }
  for (const [k, v] of Object.entries(table)) console.log(k.padEnd(9), v.right.padStart(5), JSON.stringify(v.got));
  // a route gate hints the classifier: a long single line there is a route, not a strike
  console.log('route hint, a long straight line:', await page.evaluate(() => DBG.classify([[60, 300, 200, 310, 340, 320]], 'route')));
  console.log('errors:', g.errors.length ? g.errors : 'none'); await g.close(); process.exit(fail || g.errors.length ? 1 : 0); })();
