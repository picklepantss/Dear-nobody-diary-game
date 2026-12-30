// Plays the whole story, fast, without watching it. Do this after any change.
//
//   node living/tools/pace.js                     # all seven pretend people (players.js), start to finish: about 20 seconds
//   node living/tools/pace.js donuts good idle    # from one place, only these two
//   LOG=1 node living/tools/pace.js page good     # everything that happens, when, and the long silences
//   WOBBLE=1 node living/tools/pace.js            # turns the phone round every couple of seconds
//
// It plays old/saturday.html, or PAGE=/some/other.html. Everybody has to reach THE END.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), ALL = require('./players.js');
const [from = 'page', ...who] = process.argv.slice(2), page = path.resolve(process.env.PAGE || path.join(__dirname, '../../old/saturday.html')), long = JSON.parse(fs.readFileSync(path.join(__dirname, '../voice/out/lengths.json')));
const run = async (b, who) => {
  const p = await b.newPage({ viewport: { width: 390, height: 780 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + page + '?test'); await p.evaluate(() => document.fonts.load('40px "Nanum Pen Script"')); await p.addScriptTag({ path: path.join(__dirname, 'players.js') });
  const r = await p.evaluate(([from, who, wobble]) => {
    const out = [], say = (t, s) => out.push([t, s]), W0 = Stage.prototype.write, P0 = Stage.prototype.pop; Stage.prototype.write = function* (s, ...a) { say(G.t, '   writes  ' + s); return yield* W0.call(this, s, ...a); }; Stage.prototype.pop = function (s, ...a) { say(G.t, '        ~ ' + s); return P0.call(this, s, ...a); };
    fit(); G.log = []; fresh(); if (from !== 'page') { Object.assign(L, { on: true, free: true, alone: false, guide: null, R: 104, r: 0, x: V.w / 2, y: V.h * .5, tx: V.w / 2, ty: V.h * .5 }); G.black = 0; } play(PLACES[from][0]()); let sc = null, li = 0;
    for (let i = 0; i < 1500 * 60; i++) {
      if (wobble && i % 130 === 0) { const q = [[390, 780], [390, 664], [844, 390], [390, 844], [1280, 720]][(i / 130) % 5]; for (const [k, v] of [['innerWidth', q[0]], ['innerHeight', q[1]]]) Object.defineProperty(window, k, { value: v, configurable: true, writable: true }); fit(); }
      try { PLAYER(who, i / 60); tick(1 / 60); if (i % 90 === 0) draw(); } catch (e) { say(G.t, 'CRASH ' + e.stack.split('\n').slice(0, 4).join(' | ')); break; }
      if (G.scene !== sc) { sc = G.scene; say(G.t, sc ? '=== ' + placeOf(sc) : '=== THE END'); if (!sc) break; }
      while (li < G.log.length) { const e = G.log[li++]; if (Array.isArray(e)) say(e[0], String(e[1]).startsWith('say ') ? '"' + e[1].slice(4) : '            . ' + e[1]); }
    }
    return { out: out.sort((a, b) => a[0] - b[0]), mem: Memory.creaks + ' creaks, ' + Memory.puddles + ' puddles, frogs ' + Memory.frogs + ' to his ' + Memory.his };
  }, [from, who, !!process.env.WOBBLE]); await p.close(); return Object.assign(r, { who, errs });
};
(async () => {
  const b = await chromium.launch(), list = who.length ? who : ALL; let bad = 0;
  for (const r of await Promise.all(list.map(w => run(b, w)))) {
    const t0 = r.out[0][0], S = r.out.filter(e => e[1].startsWith('===')), end = r.out[r.out.length - 1], done = end[1] === '=== THE END'; if (!done || r.errs.length) bad = 1;
    console.log(`${r.who.padEnd(8)}${done ? '' : 'DID NOT FINISH: ' + end[1] + ' '}${Math.floor((end[0] - t0) / 60)}:${String(Math.floor((end[0] - t0) % 60)).padStart(2, '0')}  ${S.slice(0, -1).map((e, i) => e[1].slice(4) + ' ' + Math.round(S[i + 1][0] - e[0])).join(', ')}  | ${r.mem}`); for (const e of r.errs) console.log('  error:', e);
    if (process.env.LOG) { const dull = /^ {12}\. (tick|step|splash|pop|scratch|hop|frog|plip|run|tk|flip|squeak|sock|rustle|drop|puddle|skitter|drip|wet|plop|pluck)/; let last = 0, id = 'the start'; for (const [t, s] of r.out) { if (!dull.test(s)) console.log((t - t0).toFixed(1).padStart(7) + ' ' + s); const m = s.match(/^"(\w+)/); if (m) { if (t - t0 - last > 9) console.log(`          (nobody has spoken for ${(t - t0 - last).toFixed(0)} seconds, since ${id})`); last = t - t0 + (long[m[1]] || 1); id = m[1]; } } }
  }
  await b.close(); process.exitCode = bad;
})();
