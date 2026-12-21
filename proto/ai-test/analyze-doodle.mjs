// node analyze-doodle.mjs results/doodle-webgl-x1.json [minSubProb] [minGameMass]
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync(process.argv[2] || 'results/doodle-webgl-x1.json'));
const TH = +(process.argv[3] ?? 0.6), GM = +(process.argv[4] ?? 0.15);
const pct = (a, n) => (n ? ((100 * a) / n).toFixed(0) + '%' : '-').padStart(4);
console.log(`model ${R.model}, backend ${R.backendActual} x${R.throttle}: load ${R.loadMs.toFixed(0)} ms, median ${R.inferMedianMs.toFixed(1)} ms per drawing`);
console.log(`set                    n   full345 top1/top3   game20 top1/top3   gated(p>=${TH},mass>=${GM}): answered / right-when-answered`);
for (const [name, rows] of Object.entries(R.sets)) {
  if (name === 'junk') continue;
  const n = rows.length; let f1 = 0, f3 = 0, s1 = 0, s3 = 0, ans = 0, ansOk = 0;
  for (const r of rows) {
    if (r.full[0][0] === r.truth) f1++; if (r.full.some((x) => x[0] === r.truth)) f3++;
    if (r.sub[0][0] === r.truth) s1++; if (r.sub.some((x) => x[0] === r.truth)) s3++;
    if (r.sub[0][1] >= TH && r.gameMass >= GM) { ans++; if (r.sub[0][0] === r.truth) ansOk++; }
  }
  console.log(`${name.padEnd(22)} ${String(n).padStart(4)}   ${pct(f1, n)} / ${pct(f3, n)}        ${pct(s1, n)} / ${pct(s3, n)}        ${pct(ans, n)} / ${pct(ansOk, ans)}`);
}
// per-class game20 top1 on the sloppiest real set
const per = {}; for (const r of R.sets.strokes_wobbly_75pct) { per[r.truth] ??= [0, 0]; per[r.truth][1]++; if (r.sub[0][0] === r.truth) per[r.truth][0]++; }
console.log('\nper class, game20 top1, wobbly+75% strokes:', Object.entries(per).map(([c, [a, n]]) => `${c} ${pct(a, n).trim()}`).join(', '));
const conf = {}; for (const r of R.sets.strokes_wobbly_75pct) if (r.sub[0][0] !== r.truth) { const k = `${r.truth}->${r.sub[0][0]}`; conf[k] = (conf[k] || 0) + 1; }
console.log('most common confusions:', Object.entries(conf).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${v}`).join(', '));
console.log('\nsynthetic sloppy shapes:'); for (const r of R.sets.synthetic_sloppy) console.log(`  ${r.truth.padEnd(12)} -> ${r.sub[0][0].padEnd(12)} ${r.sub[0][1].toFixed(2)}  mass ${r.gameMass.toFixed(2)}  (model top: ${r.full[0][0]} ${r.full[0][1]})${r.sub[0][0] === r.truth ? '' : '   X'}`);
console.log('\njunk (should be NOT SURE):'); let rej = 0;
for (const r of R.sets.junk) { const acc = r.sub[0][1] >= TH && r.gameMass >= GM; if (!acc) rej++; console.log(`  ${r.truth.padEnd(14)} -> ${r.sub[0][0].padEnd(12)} ${r.sub[0][1].toFixed(2)} mass ${r.gameMass.toFixed(2)} model top ${r.full[0][0]}  ${acc ? 'ACCEPTED (bad)' : 'rejected'}`); }
console.log(`junk rejected: ${rej}/${R.sets.junk.length}`);
console.log('\nthreshold sweep on strokes_wobbly_75pct + junk: p / mass -> answered, right-when-answered, junk accepted');
for (const t of [0.4, 0.5, 0.6, 0.7, 0.8]) for (const m of [0, 0.15, 0.3]) {
  const rows = R.sets.strokes_wobbly_75pct; let a = 0, ok = 0;
  for (const r of rows) if (r.sub[0][1] >= t && r.gameMass >= m) { a++; if (r.sub[0][0] === r.truth) ok++; }
  const ja = R.sets.junk.filter((r) => r.sub[0][1] >= t && r.gameMass >= m).length;
  console.log(`  ${t.toFixed(1)} / ${m.toFixed(2)}   ${pct(a, rows.length)}  ${pct(ok, a)}  junk ${ja}/${R.sets.junk.length}`);
}

// Per-scene menus: if a scene only accepts k things, how often is the drawing read right?
const GAME = ['cat', 'dog', 'fish', 'bird', 'snake', 'crocodile', 'house', 'tree', 'sun', 'flower', 'star',
  'smiley_face', 'cloud', 'moon', 'umbrella', 'car', 'key', 'circle', 'triangle', 'square'];
if (R.sets.strokes_clean[0].g) {
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  console.log('\nscene menus (random k-option subsets containing the truth, 3000 trials): top1, and right-when-sure (p>=0.7 within menu)');
  for (const set of ['strokes_clean', 'strokes_wobbly', 'strokes_wobbly_75pct', 'synthetic_sloppy']) {
    const line = [];
    for (const k of [3, 5, 8]) {
      let ok = 0, sure = 0, sureOk = 0; const rows = R.sets[set];
      for (let t = 0; t < 3000; t++) {
        const r = rows[Math.floor(rnd() * rows.length)]; const ti = GAME.indexOf(r.truth);
        const menu = new Set([ti]); while (menu.size < k) menu.add(Math.floor(rnd() * 20));
        const m = [...menu]; const tot = m.reduce((s, i) => s + r.g[i], 0);
        const best = m.reduce((a, i) => (r.g[i] > r.g[a] ? i : a), m[0]);
        if (best === ti) ok++; if (r.g[best] / tot >= 0.7) { sure++; if (best === ti) sureOk++; }
      }
      line.push(`k=${k}: ${pct(ok, 3000)} top1, sure ${pct(sure, 3000)} -> ${pct(sureOk, sure)} right`);
    }
    console.log(`  ${set.padEnd(22)} ${line.join(' | ')}`);
  }
}
