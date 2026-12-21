// node analyze-text.mjs results/text-q8-wasm-x1.json  -> accuracy, confusions, threshold sweep
import fs from 'node:fs';
const K = process.argv[5] || 'centroid'; // scoring: centroid | max | top2
const R = JSON.parse(fs.readFileSync(process.argv[2] || 'results/text-minilm-q8-wasm-x1.json'));
const SET = process.env.SET || 'dev'; // dev (63, used for tuning) | blind (34, untouched) | all
R.rows = R.rows.filter((r) => SET === 'all' || (r.set || 'dev') === SET);
const B = ['angry', 'hurt', 'kind', 'joking', 'question', 'other'];
const pct = (a, n) => (n ? ((100 * a) / n).toFixed(0) + '%' : '-');
function evaluate(key, useRules, minScore = -1, minMargin = -1) {
  let ok = 0, lenient = 0, answered = 0, okAnswered = 0, unsureOther = 0; const conf = {}; const wrong = [];
  for (const r of R.rows) {
    let pred, sure = true;
    if (useRules && r.rule) pred = r.rule.bucket;
    else {
      const m = r[key]; pred = m.pred;
      sure = m.s1 >= minScore && m.s1 - m.s2 >= minMargin;
    }
    // "not sure" -> neutral fallback; for scoring, a neutral fallback counts as correct only for 'other'
    const final = sure ? pred : 'NEUTRAL';
    const hit = final === r.y || (final === 'NEUTRAL' && r.y === 'other');
    if (hit) ok++;
    if (hit || final === r.alt) lenient++;
    if (sure) { answered++; if (pred === r.y || pred === r.alt) okAnswered++; }
    conf[r.y] ??= {}; conf[r.y][final] = (conf[r.y][final] || 0) + 1;
    if (!hit && final !== r.alt) wrong.push(`${JSON.stringify(r.t)} want ${r.y} got ${final}` + (r[key] ? ` (${r[key].s1.toFixed(2)} vs ${r[key].second} ${r[key].s2.toFixed(2)})` : ''));
  }
  const n = R.rows.length;
  return { strict: pct(ok, n), lenient: pct(lenient, n), answered: pct(answered, n), precisionWhenSure: pct(okAnswered, answered), conf, wrong };
}
console.log(`[set=${SET}] ${process.argv[2]}  load ${R.loadMs.toFixed(0)} ms, median ${R.inferMedianMs.toFixed(1)} ms/answer, n=${R.rows.length}`);
for (const key of ['centroid', 'max', 'top2']) for (const rules of [false, true]) {
  const e = evaluate(key, rules);
  console.log(`${key.padEnd(8)} rules=${rules ? 'y' : 'n'}  strict ${e.strict}  lenient ${e.lenient}`);
}
console.log('\nthreshold sweep (' + K + ' + rules): minScore/minMargin -> answered, precision when sure, strict overall');
for (const s of (process.env.SWEEP || '0,0.35,0.4,0.45,0.5').split(',').map(Number)) for (const m of [0, 0.03, 0.05, 0.08]) {
  const e = evaluate(K, true, s, m);
  console.log(`  ${s.toFixed(2)}/${m.toFixed(2)}  answered ${e.answered}  precision ${e.precisionWhenSure}  strict ${e.strict}`);
}
const best = evaluate(K, true, +(process.argv[3] || 0.4), +(process.argv[4] || 0.03));
console.log('\nconfusion (rows = truth) for ' + K + '+rules at chosen threshold:');
for (const y of B) console.log('  ' + y.padEnd(9), JSON.stringify(best.conf[y]));
console.log('\nmisses:'); best.wrong.forEach((w) => console.log('  ' + w));
const plain = evaluate(K, false);
console.log('\nmisses, model only (no rules, no threshold):'); plain.wrong.forEach((w) => console.log('  ' + w));
