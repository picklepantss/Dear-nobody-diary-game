// Can you hear them? Plays the real page in real time and measures, for every line, how loud the voice is and
// how loud everything else is underneath it. A line should be about 10 dB clear (6 in the middle of the frogs).
//
//   node living/tools/mix.js donuts 90            # place, seconds
//   node living/tools/mix.js page 60 curious
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), [place = 'page', secs = 60, who = 'good'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../../old/saturday.html'))); await p.waitForTimeout(300); await p.addScriptTag({ path: path.join(__dirname, 'players.js') });
  await p.evaluate(([place, who]) => {
    const d0 = window.draw; let n = 0; window.draw = function () { if (++n % 10 === 0) d0(); }; // hardly draw anything. this is about ears
    Snd.wake(); const a = Snd.a, M = window.__M = { f: [], says: [] }, K = { v: 0, b: 0, o: 0 }, ear = (k, src) => { const h = a.createBiquadFilter(), s = a.createBiquadFilter(), sp = a.createScriptProcessor(4096, 2, 1), z = a.createGain(); h.type = 'highpass'; h.frequency.value = 38; s.type = 'highshelf'; s.frequency.value = 1500; s.gain.value = 4; z.gain.value = 0; for (const q of src) q.connect(h); h.connect(s); s.connect(sp); sp.connect(z); z.connect(a.destination); sp.onaudioprocess = e => { let q = 0; const B = e.inputBuffer; for (let c = 0; c < B.numberOfChannels; c++) { const d = B.getChannelData(c); for (let i = 0; i < d.length; i++) q += d[i] * d[i]; } K[k] = q / B.length; if (k === 'b') M.f.push([a.currentTime, K.v, K.b, K.o, Snd.m.reduction]); }; };
    ear('v', [Snd.vo]); ear('b', [Snd.beds, Snd.fxb, Snd.mus, Snd.pg]); ear('o', [Snd.out]); const s0 = Voice.start; Voice.start = function (id, o) { M.says.push([a.currentTime, id, Voice.dur(id), (LINES[id] || {}).s]); return s0.call(this, id, o); };
    place === 'page' ? Book.open() : Book.from(place); const t0 = performance.now(); setInterval(() => { if (!Book.shut) PLAYER(who, (performance.now() - t0) / 1000); }, 16);
  }, [place, who]);
  await p.waitForTimeout(+secs * 1000); const M = await p.evaluate(() => window.__M); await b.close(); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(M));
  const db = q => -.7 + 10 * Math.log10(Math.max(q, 1e-9)), mean = l => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), f = x => x.toFixed(1).padStart(6); console.log(`${place}: everything together ${f(db(mean(M.f.map(r => r[3]))))}, the most the limiter had to pull ${f(Math.min(...M.f.map(r => r[4])))}`);
  for (const [s, id, d, line] of M.says) { const w = M.f.filter(r => r[0] > s + .05 && r[0] < s + d + .05); if (w.length < 2) continue; const top = Math.max(...w.map(r => r[1])), v = db(mean(w.map(r => r[1]).filter(q => q > .1 * top))), u = db(mean(w.map(r => r[2]))); console.log(`  ${id}  voice ${f(v)}  under it ${f(u)}  clear by ${f(v - u)}${v - u < 6 ? '  <<< ' : '       '}${line}`); }
})();
