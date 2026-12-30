// Films the real page in real time, with its sound, and measures how smoothly it ran.
//
//   node living/tools/film.js /tmp/a donuts 60 good            # /tmp/a.mp4 and a contact sheet /tmp/a.png: place, seconds, who's playing
//   node living/tools/film.js /tmp/a page 30 good 1280 720     # another size
//
// Two at a time at most: this container has no graphics card, and a busy one gives you a slideshow.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execSync } = require('child_process'), [out, place, secs, who = 'good', W = 390, H = 844, dpr = 1] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +dpr }), errs = [], webm = out + '.webm'; p.on('pageerror', e => errs.push(e.message)); fs.rmSync(webm, { force: true }); await p.exposeFunction('chunk', s => fs.appendFileSync(webm, Buffer.from(s, 'base64')));
  await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../../old/saturday.html'))); await p.waitForTimeout(300); await p.addScriptTag({ path: path.join(__dirname, 'players.js') });
  await p.evaluate(([place, who]) => {
    window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; f(); Snd.wake(); const d = Snd.a.createMediaStreamDestination(); Snd.out.connect(d); const st = document.querySelector('canvas').captureStream(30); d.stream.getAudioTracks().forEach(t => st.addTrack(t));
    const m = window.__m = new MediaRecorder(st, { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: 3e6 }); m.ondataavailable = async e => { const u = new Uint8Array(await e.data.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); await window.chunk(btoa(s)); window.__done && window.__done(); }; m.start(1000);
    place === 'page' ? Book.open() : Book.from(place); const t0 = performance.now(); setInterval(() => { if (!Book.shut) PLAYER(who, (performance.now() - t0) / 1000); }, 16);
  }, [place, who]); const t0 = Date.now(); await p.waitForTimeout(+secs * 1000); const n = await p.evaluate(() => window.__n), fps = n / ((Date.now() - t0) / 1000); await p.evaluate(() => new Promise(r => { window.__done = r; __m.stop(); setTimeout(r, 2500); })); await p.waitForTimeout(150); await b.close();
  execSync(`ffmpeg -v error -y -fflags +genpts -i ${webm} -vf 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p' -c:v libx264 -preset veryfast -crf 21 -c:a aac -b:a 128k ${out}.mp4`); fs.rmSync(webm); const every = Math.max(1, secs / 28); execSync(`ffmpeg -v error -y -i ${out}.mp4 -vf "fps=1/${every},scale=${W > H ? 380 : 220}:-2,tile=7x4:padding=3:color=0x555555" -frames:v 1 ${out}.png`); console.log(place, who, W + 'x' + H, Math.round(fps), 'frames a second', out + '.mp4'); for (const e of errs) console.log('  error:', e);
})();
