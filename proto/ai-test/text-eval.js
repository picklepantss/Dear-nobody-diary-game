// Shared: nearest-prototype classification over any sentence-embedding function.
// emb(arrayOfStrings) -> Promise<array of normalized vectors>
import { BUCKETS, PROTOTYPES, TEST, TEST_BLIND, rules } from './text-data.js';

const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const norm = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };

export async function buildClassifier(emb) {
  const proto = {}, centroid = {};
  for (const b of BUCKETS) {
    proto[b] = await emb(PROTOTYPES[b]);
    centroid[b] = norm(proto[b][0].map((_, i) => proto[b].reduce((s, v) => s + v[i], 0)));
  }
  function score(v) {
    const out = {};
    for (const b of BUCKETS) {
      const sims = proto[b].map((p) => dot(v, p)).sort((x, y) => y - x);
      out[b] = { centroid: dot(v, centroid[b]), max: sims[0], top2: (sims[0] + (sims[1] ?? sims[0])) / 2 };
    }
    return out;
  }
  const rank = (s, key) => BUCKETS.map((b) => [b, s[b][key]]).sort((a, b) => b[1] - a[1]);
  // The function the game would call. Returns {bucket, sure, ...}; sure=false -> play the neutral line.
  async function classify(text, { key = 'centroid', minScore = 0.4, minMargin = 0.03 } = {}) {
    const rule = rules(text);
    if (rule) return { bucket: rule.bucket, sure: true, why: 'rule: ' + rule.why };
    const [v] = await emb([text]);
    const r = rank(score(v), key);
    const sure = r[0][1] >= minScore && r[0][1] - r[1][1] >= minMargin;
    return { bucket: r[0][0], sure, score: r[0][1], runnerUp: r[1][0], margin: r[0][1] - r[1][1], why: 'model' };
  }
  return { score, rank, classify };
}

export async function runEval(emb, C) {
  const times = [], rows = [];
  for (const ex of [...TEST.map((e) => ({ ...e, set: 'dev' })), ...TEST_BLIND.map((e) => ({ ...e, set: 'blind' }))]) {
    const t = performance.now();
    const [v] = await emb([ex.t]);
    times.push(performance.now() - t);
    const s = C.score(v);
    const row = { t: ex.t, y: ex.y, alt: ex.alt || null, set: ex.set, rule: rules(ex.t) };
    for (const key of ['centroid', 'max', 'top2']) {
      const r = C.rank(s, key);
      row[key] = { pred: r[0][0], s1: r[0][1], s2: r[1][1], second: r[1][0] };
    }
    rows.push(row);
  }
  times.sort((a, b) => a - b);
  return { rows, inferMedianMs: times[times.length >> 1], inferP90Ms: times[Math.floor(times.length * 0.9)] };
}

export function wireInput(C) {
  const q = document.getElementById('q'); q.disabled = false;
  document.getElementById('out').textContent = 'ready';
  q.onkeydown = async (e) => {
    if (e.key !== 'Enter') return;
    const r = await C.classify(q.value);
    document.getElementById('out').textContent = r.sure
      ? `${r.bucket} (${r.why}${r.score ? ', ' + r.score.toFixed(2) + ', next ' + r.runnerUp : ''})`
      : `NOT SURE -> neutral line (best guess ${r.bucket} ${r.score.toFixed(2)}, margin ${r.margin.toFixed(2)})`;
  };
}
