// Train a tiny doodle CNN for the game's 20 things + "other", with heavy sloppiness augmentation.
// Data: Quick Draw simplified strokes (CC BY 4.0), first ~4.5 MB of each class file (test uses the file tails).
// usage: node train-doodle.mjs   (needs @tensorflow/tfjs-node; writes models/own-doodle/)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { raster28 } from './raster.js';
import { sloppy, rng, JUNK } from './doodle-synth.js';
const tf = createRequire(import.meta.url)('@tensorflow/tfjs-node');

export const OWN_CLASSES = ['cat', 'dog', 'fish', 'bird', 'snake', 'crocodile', 'house', 'tree', 'sun', 'flower', 'star',
  'smiley_face', 'cloud', 'moon', 'umbrella', 'car', 'key', 'circle', 'triangle', 'square', 'other'];
const DIR = 'models/quickdraw/train';
const PER_CLASS = +(process.env.PER_CLASS || 2500), EPOCHS = +(process.env.EPOCHS || 10);
const r = rng(12345);
const lerp = (a, b) => a + (b - a) * r();
const read = (f, max) => fs.readFileSync(`${DIR}/${f}`, 'utf8').split('\n').slice(0, -1)
  .flatMap((l) => { try { return [JSON.parse(l).drawing]; } catch { return []; } }).slice(0, max);

function augment(d, heavy) {
  const s = heavy
    ? sloppy(d, Math.floor(r() * 1e9), { wobble: lerp(0.01, 0.06), jitter: lerp(0, 0.015), rot: 0.35, stretch: 0.25, keep: r() < 0.5 ? lerp(0.6, 1) : 1 })
    : sloppy(d, Math.floor(r() * 1e9), { wobble: lerp(0, 0.015), jitter: 0.004, rot: 0.15, stretch: 0.1, keep: 1 });
  return raster28(s, { radius: lerp(0.55, 1.4), pad: lerp(0.5, 2.5) });
}
const X = [], Y = [];
OWN_CLASSES.forEach((c, ci) => {
  let ds;
  if (c === 'other') {
    ds = fs.readdirSync(DIR).filter((f) => f.startsWith('other_')).flatMap((f) => read(f, 220));
    for (let k = 0; k < 900; k++) { const names = Object.keys(JUNK); ds.push(JUNK[names[k % names.length]](rng(k + 99))); }
  } else ds = read(`${c}.ndjson`, PER_CLASS);
  for (const d of ds) { X.push(augment(d, false)); Y.push(ci); X.push(augment(d, true)); Y.push(ci); }
  console.log(c, ds.length);
});
// shuffle
const idx = [...X.keys()]; for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
const N = idx.length, buf = new Float32Array(N * 784); idx.forEach((k, i) => buf.set(X[k], i * 784));
const xs = tf.tensor4d(buf, [N, 28, 28, 1]); const ys = tf.oneHot(tf.tensor1d(idx.map((k) => Y[k]), 'int32'), OWN_CLASSES.length);

const m = tf.sequential();
m.add(tf.layers.conv2d({ inputShape: [28, 28, 1], filters: 16, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.conv2d({ filters: 32, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.conv2d({ filters: 64, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.flatten());
m.add(tf.layers.dropout({ rate: 0.3 }));
m.add(tf.layers.dense({ units: 128, activation: 'relu' }));
m.add(tf.layers.dropout({ rate: 0.3 }));
m.add(tf.layers.dense({ units: OWN_CLASSES.length, activation: 'softmax' }));
m.compile({ optimizer: tf.train.adam(0.002), loss: 'categoricalCrossentropy', metrics: ['accuracy'] });
console.log('samples', N, 'params', m.countParams());
await m.fit(xs, ys, { epochs: EPOCHS, batchSize: 128, validationSplit: 0.05, verbose: 0,
  callbacks: { onEpochEnd: (e, l) => console.log(`epoch ${e + 1} loss ${l.loss.toFixed(3)} acc ${l.acc.toFixed(3)} val_acc ${l.val_acc.toFixed(3)}`) } });
fs.mkdirSync('models/own-doodle', { recursive: true });
await m.save('file://models/own-doodle');
fs.writeFileSync('models/own-doodle/classes.json', JSON.stringify(OWN_CLASSES));
console.log('saved');
