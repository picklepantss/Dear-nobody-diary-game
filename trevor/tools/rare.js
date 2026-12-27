// Tuesday: the things she only says if you do something particular. Does every one of them really come out?
//   node trevor/tools/rare.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0;
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // ids: what she should say, in that order. code: what you do. said: what they said about him on monday
  const one = async (name, ids, code, said) => { const p = await b.newPage({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 1 }), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(() => { window.TEST = 1; }); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')));
    const r = await p.evaluate(([code, said]) => { for (let i = 0; i < 90; i++) Loop.step(1 / 60); Ink.settle = Ink.awake = Ink.more = () => {}; Keep.day = 2; if (said) Keep.said = [said]; Cover.tap(50, 60); while (!Story.T) Loop.step(1 / 60);
      const S = Story, step = n => { for (let i = 0; i < n * 60; i++) Loop.step(1 / 60); }, ev = (x, y) => ({ pointerId: 1, pointerType: 'touch', clientX: View.ox + x * View.s, clientY: View.oy + (y + View.sy) * View.s }), till = (f, n = 200) => { const t = Loop.t; while (!f() && Loop.t - t < n && !S.over) Loop.step(1 / 60); return f(); };
      const line = (path, secs = .5) => { Finger.down(ev(...path[0])); const n = path.length - 1, m = Math.round(secs * 60); for (let i = 1; i <= m; i++) { const k = Math.min(n - 1e-6, i / m * n), a = path[Math.floor(k)], b = path[Math.floor(k) + 1], u = k % 1; Finger.move(ev(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)); Loop.step(1 / 60); } Finger.up(ev(...path[n])); }, tap = (x, y) => { Finger.down(ev(x, y)); step(.05); Finger.up(ev(x, y)); };
      const cloud = p => { const [x, y] = p.head; line([[x - 8, y - 17], [x - 4, y - 20], [x + 3, y - 21], [x + 8, y - 17], [x + 3, y - 15], [x - 8, y - 16.6]], .6); }, moustache = p => { const [x, y] = p.head, k = p.s; line([[x - 3.6 * k, y + 3 * k], [x - 1.6 * k, y + 1.6 * k], [x, y + 2.2 * k], [x + 1.6 * k, y + 1.6 * k], [x + 3.6 * k, y + 3 * k]], .35); }, calm = () => till(() => !Voice.now && !S.next), nowhere = () => { line([[58, 42], [70, 45], [84, 41]], .4); calm(); step(.3); calm(); };
      const lunch = () => till(() => S.heard.has('u158') && !Voice.now && !S.hold);
      const out = new Function('S,step,till,line,tap,cloud,moustache,calm,nowhere,lunch', code)(S, step, till, line, tap, cloud, moustache, calm, nowhere, lunch); step(7); return { out, said: Snd.log.filter(l => /^say/.test(l[1])).map(l => l[1].split(' ')[1]) }; }, [code, said]).catch(e => { err.push(e.message.split('\n')[0]); return { said: [] }; });
    let i = -1; const yes = ids.every(id => (i = r.said.indexOf(id, i + 1)) >= 0) && !err.length; if (!yes) bad++; console.log(yes ? 'ok  ' : 'NO  ', ids.join(' ').padEnd(12), name, yes ? '' : JSON.stringify(r.out || '') + ' ' + r.said.slice(-6).join(' ') + ' ' + err.join(' ')); await p.close(); };
  await Promise.all([
    one('poke your own name in the eye', ['u08'], `till(() => S.N && S.N.awake === 2 && !Voice.now); tap(...S.N.head);`),
    one('draw something', ['u91', 'u92'], `lunch(); nowhere(); step(2);`),
    one('draw on courtney', ['u91', 'u92', 'u93'], `lunch(); nowhere(); step(2); calm(); moustache(S.girls[1]); return S.girls.map(g => (g.mine || []).length);`),
    one('draw on dot', ['u94'], `lunch(); nowhere(); step(2); calm(); moustache(S.me); return (S.me.mine || []).length;`),
    one('rain on courtney', ['u95'], `lunch(); cloud(S.girls[1]); step(3); return Yours.clouds.length;`),
    one('rain on dot', ['u96'], `lunch(); cloud(S.me); step(3);`),
    one('rain on her once she\'s told you', ['u54', 'u97'], `till(() => S.truth && !S.hush && !Voice.now); cloud(S.me); step(3);`),
    one('rain on lou', ['u169', 'u98'], `till(() => S.heard.has('u169') && !Voice.now); cloud(S.lou); step(3);`),
    one('draw a line through the phone call', ['u147'], `till(() => S.calling && !Voice.now && !S.hold); const q = S.wire.at(.35); line([[q[0] + 3, q[1] - 5], [q[0] - 3, q[1] + 6]], .4); step(4); return [S.wire.far, S.wire.on];`),
    one('get in the way of what lou\'s saying', ['u137', 'u186', 'u176'], `till(() => S.crawling && S.wire.say != null); const q = S.wire.at(.5); tap(q[0], q[1]); step(4); return S.again;`),
    one('or draw a line in the way of it', ['u137', 'u186', 'u176'], `till(() => S.crawling && S.wire.say != null); const q = S.wire.at(.35); line([[q[0] + 3, q[1] - 5], [q[0] - 3, q[1] + 6]], .3); step(4); return S.again;`),
    one('pick up the phone at the end', ['u182', 'u184', 'u185', 'u117', 'u103'], `till(() => S.yours && S.heard.has('u182') && !Voice.now); tap(...S.booth.at(0, -5)); step(10); return S.answered;`),
    one('or don\'t', ['u182', 'u183', 'u103'], `till(() => S.yours && S.heard.has('u182') && !Voice.now); step(10); return S.answered;`),
    ...['canada', 'quiet', 'reads', 'tall', 'hair', 'dance', 'falls', 'name', 'nice', 'bin', 'girl', 'shy'].map(k => one('what they said about him on monday: ' + k, ['u153', 'u154'], `till(() => S.heard.has('u154')); return 1;`, k)),
  ]); await b.close(); console.log(bad ? bad + ' never came out' : 'she says every one of them'); process.exit(bad ? 1 : 0); })();
