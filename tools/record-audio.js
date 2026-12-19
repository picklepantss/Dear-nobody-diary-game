// Records what the game actually plays (every Web Audio node that reaches the speakers), plus a log of voice lines and babble.
//   node tools/record-audio.js --secs 90 --out /tmp/rec [--from "M.cloud - 2"] [--open-gates] [--html path]
// Writes <out>.pcm (16-bit mono, sample rate in the json) and <out>.json, which includes tmap: [seconds into the recording, game T] for every
// audio block, so game time stays right even while T stands still at a gate. Then: python3 tools/audio-report.py /tmp/rec
const { open } = require('./lib'); const fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const TAP = () => { window.__rec = []; window.__ev = []; window.__tmap = []; window.__ns = 0; const oc = AudioNode.prototype.connect, taps = new WeakMap();
  AudioNode.prototype.connect = function (dst, ...r) { if (dst instanceof AudioDestinationNode) { const ctx = dst.context; let tap = taps.get(ctx); if (!tap) { tap = ctx.createGain(); taps.set(ctx, tap); const sp = ctx.createScriptProcessor(4096, 1, 1); window.__sr = ctx.sampleRate;
    sp.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0), o = new Int16Array(d.length / 2); let pk = 0; for (let i = 0; i < o.length; i++) { const v = (d[2 * i] + d[2 * i + 1]) / 2; o[i] = Math.max(-1, Math.min(1, v)) * 32767; } for (const v of d) pk = Math.max(pk, Math.abs(v)); window.__pk = Math.max(window.__pk || 0, pk); window.__rec.push(o); let t = null; try { t = T; } catch (_) {} window.__tmap.push([+(window.__ns / (ctx.sampleRate / 2)).toFixed(4), t]); window.__ns += o.length; };
    oc.call(tap, sp); oc.call(sp, dst); oc.call(tap, dst); } return oc.call(this, tap, ...r); } return oc.call(this, dst, ...r); }; };
(async () => { const out = arg('out', '/tmp/rec'), g = await open({ html: arg('html'), init: TAP }); const { page } = g;
  await page.evaluate(`(() => { const _p = playVo; playVo = function (k, v) { const r = _p(k, v); __ev.push([+T.toFixed(2), 'vo', k, r]); return r; }; const _s = say; let n = 0; say = function (c, w, a) { if (n++ % 6 === 0) __ev.push([+T.toFixed(2), 'babble', w]); return _s(c, w, a); }; })()`);
  if (process.argv.includes('--open-gates')) for (let i = 0; i < 8 && !(await page.evaluate("!!(GATE && GATE.open && GATE.kind === 'blank')")); i++) { await page.evaluate('T = Math.max(T, TEND - .05)'); await page.waitForTimeout(150); if (await page.evaluate('!!(GATE && !GATE.open)')) { await page.evaluate('INKLEN = 100; openGate()'); await page.waitForTimeout(150); } } // through both gates as if each was scribbled on (and no further), so --from can name the ending (N4.ps)
  if (arg('from')) await page.evaluate(`T = ${arg('from')}`); const T0 = await page.evaluate('T');
  await page.waitForTimeout(+arg('secs', 60) * 1000);
  const info = await page.evaluate(`({ sr: __sr, peak: __pk, ev: __ev, T: T, M, N, N3, N4, turns: TL.filter(i => i.k === 'turn').map(i => i.t0), vob: Object.keys(VOB).length, tmap: __tmap })`); info.T0 = T0;
  const b64 = await page.evaluate(`(() => { let n = 0; for (const a of __rec) n += a.length; const all = new Int16Array(n); let o = 0; for (const a of __rec) { all.set(a, o); o += a.length; } const u = new Uint8Array(all.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()`);
  fs.writeFileSync(out + '.pcm', Buffer.from(b64, 'base64')); fs.writeFileSync(out + '.json', JSON.stringify(info));
  console.log(`recorded T ${T0.toFixed(1)}..${info.T.toFixed(1)} | peak ${info.peak.toFixed(2)} | voice lines decoded ${info.vob} | errors:`, g.errors.length ? g.errors.slice(0, 5) : 'none');
  console.log('voice/babble log:', info.ev.map(e => e.join(' ')).join(' | ').slice(0, 2000)); await g.close(); })();
