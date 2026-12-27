// Tuesday: the things she only says if you do something particular. Does every one of them really come out?
//   node trevor/tools/rare.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0;
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // ids: what she should say, in that order. code: what you do. said: what they said about him on monday
  const one = async (name, ids, code, said) => { const p = await b.newPage({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 1 }), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(() => { window.TEST = 1; }); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')));
    const r = await p.evaluate(([code, said]) => { for (let i = 0; i < 90; i++) Loop.step(1 / 60); Ink.settle = Ink.awake = () => {}; Keep.day = 2; if (said) Keep.said = [said]; Cover.tap(50, 60); while (!Story.T) Loop.step(1 / 60);
      const S = Story, step = n => { for (let i = 0; i < n * 60; i++) Loop.step(1 / 60); }, ev = (x, y) => ({ pointerId: 1, pointerType: 'touch', clientX: View.ox + x * View.s, clientY: View.oy + (y + View.sy) * View.s }), till = (f, n = 200) => { const t = Loop.t; while (!f() && Loop.t - t < n && !S.over) Loop.step(1 / 60); return f(); };
      const tap = (x, y) => { Finger.down(ev(x, y)); step(.05); Finger.up(ev(x, y)); };
      const out = new Function('S,step,till,tap', code)(S, step, till, tap); step(7); return { out, said: Snd.log.filter(l => /^say/.test(l[1])).map(l => l[1].split(' ')[1]) }; }, [code, said]).catch(e => { err.push(e.message.split('\n')[0]); return { said: [] }; });
    let i = -1; const yes = ids.every(id => (i = r.said.indexOf(id, i + 1)) >= 0) && !err.length; if (!yes) bad++; console.log(yes ? 'ok  ' : 'NO  ', ids.join(' ').padEnd(12), name, yes ? '' : JSON.stringify(r.out || '') + ' ' + r.said.slice(-6).join(' ') + ' ' + err.join(' ')); await p.close(); };
  await Promise.all([
    one('poke your own name in the eye', ['u08'], `till(() => S.N && S.N.awake === 2 && !Voice.now); tap(...S.N.head);`),
    one('get in the way of what lou\'s saying', ['u137', 'u186', 'u176'], `till(() => S.crawling && S.wire.say != null); const q = S.wire.at(.5); tap(q[0], q[1]); step(4); return S.again;`),
    one('pick up the phone at the end', ['u182', 'u184', 'u185', 'u117', 'u103'], `till(() => S.yours && S.heard.has('u182') && !Voice.now); tap(...S.booth.at(0, -5)); step(10); return S.answered;`),
    one('or don\'t', ['u182', 'u183', 'u103'], `till(() => S.yours && S.heard.has('u182') && !Voice.now); step(10); return S.answered;`),
    ...['canada', 'quiet', 'reads', 'tall', 'hair', 'dance', 'falls', 'name', 'nice', 'bin', 'girl', 'shy'].map(k => one('what they said about him on monday: ' + k, ['u153', 'u154'], `till(() => S.heard.has('u154')); return 1;`, k)),
  ]); await b.close(); console.log(bad ? bad + ' never came out' : 'she says every one of them'); process.exit(bad ? 1 : 0); })();
