// Tuesday: the things she only says if you do something particular, on the night or the day before. Does every one of them really come out?
//   node trevor/tools/rare.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0;
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // ids: what she should say, in that order. code: what you do. said: what they said about him on monday
  const one = async (name, ids, code, said) => { const p = await b.newPage({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 1 }), err = []; p.on('pageerror', e => err.push(e.message)); await p.addInitScript(() => { window.TEST = 1; }); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')));
    const r = await p.evaluate(([code, said]) => { for (let i = 0; i < 90; i++) Loop.step(1 / 60); Ink.settle = Ink.awake = Ink.more = () => {}; Keep.day = 2; if (said) Keep.said = [said]; Cover.tap(50, 60); while (!Story.T) Loop.step(1 / 60);
      const S = Story, step = n => { for (let i = 0; i < n * 60; i++) Loop.step(1 / 60); }, ev = (x, y) => ({ pointerId: 1, pointerType: 'touch', clientX: View.ox + x * View.s, clientY: View.oy + (y + View.sy) * View.s }), till = (f, n = 200) => { const t = Loop.t; while (!f() && Loop.t - t < n && !S.over) Loop.step(1 / 60); return f(); };
      const line = (path, secs = .5) => { Finger.down(ev(...path[0])); const n = path.length - 1, m = Math.round(secs * 60); for (let i = 1; i <= m; i++) { const k = Math.min(n - 1e-6, i / m * n), a = path[Math.floor(k)], b = path[Math.floor(k) + 1], u = k % 1; Finger.move(ev(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)); Loop.step(1 / 60); } Finger.up(ev(...path[n])); }, tap = (x, y) => { Finger.down(ev(x, y)); step(.05); Finger.up(ev(x, y)); };
      const cloud = p => { const [x, y] = p.head; line([[x - 8, y - 17], [x - 4, y - 20], [x + 3, y - 21], [x + 8, y - 17], [x + 3, y - 15], [x - 8, y - 16.6]], .6); }, moustache = p => { const [x, y] = p.head, k = p.s; line([[x - 3.6 * k, y + 3 * k], [x - 1.6 * k, y + 1.6 * k], [x, y + 2.2 * k], [x + 1.6 * k, y + 1.6 * k], [x + 3.6 * k, y + 3 * k]], .35); }, calm = () => till(() => !Voice.now && !S.next), nowhere = () => { line([[70, 60], [80, 62], [88, 59]], .4); calm(); step(.3); calm(); };
      const lunch = () => till(() => S.girls && S.girls.length === 3 && S.girls[2].f > 1e8 && S.said && !Voice.now && S.stare), pull = () => { till(() => S.wool && S.wool.loose && !S.wool.busy && !S.fixing); line([S.wool.e.slice(), [60, 90], [20, 80], [80, 100]], 1); step(1.5); calm(); };
      const out = new Function('S,step,till,line,tap,cloud,moustache,calm,nowhere,lunch,pull', code)(S, step, till, line, tap, cloud, moustache, calm, nowhere, lunch, pull); step(7); return { out, said: Snd.log.filter(l => /^say/.test(l[1])).map(l => l[1].split(' ')[1]) }; }, [code, said]).catch(e => { err.push(e.message.split('\n')[0]); return { said: [] }; });
    let i = -1; const yes = ids.every(id => (i = r.said.indexOf(id, i + 1)) >= 0) && !err.length; if (!yes) bad++; console.log(yes ? 'ok  ' : 'NO  ', ids.join(' ').padEnd(12), name, yes ? '' : JSON.stringify(r.out || '') + ' ' + r.said.slice(-6).join(' ') + ' ' + err.join(' ')); await p.close(); };
  await Promise.all([
    one('poke your own name in the eye', ['u08'], `till(() => S.N && S.N.awake === 2 && !Voice.now); tap(...S.N.head);`),
    one('move him out of the title before she asks', ['u01', 'u04'], `till(() => S.T.f > 1e8); step(.4); line([S.T.at(0, -17), [80, 60]], .5); step(6); return Snd.log.some(l => l[1].startsWith('say u02'));`),
    one('draw something', ['u91', 'u92'], `lunch(); nowhere(); step(2);`),
    one('draw on courtney', ['u91', 'u92', 'u93'], `lunch(); nowhere(); step(2); calm(); moustache(S.girls[1]); return S.girls.map(g => (g.mine || []).length);`),
    one('draw on dot', ['u94'], `lunch(); nowhere(); step(2); calm(); moustache(S.me); return (S.me.mine || []).length;`),
    one('rain on courtney', ['u95'], `lunch(); cloud(S.girls[1]); step(3); return Yours.clouds.length;`),
    one('rain on dot', ['u96'], `lunch(); cloud(S.me); step(3);`),
    one('rain on her once she\'s told you', ['u113', 'u97'], `till(() => S.truth && !Voice.now); step(.2); cloud(S.me); step(3);`),
    one('rain on her at the end', ['u66', 'u97'], `till(() => S.truth && !S.hush && S.said && Snd.log.some(l => l[1].startsWith('say u66')) && !Voice.now); cloud(S.me); step(3);`),
    one('rain on lou', ['u51', 'u98'], `till(() => S.lou && S.lou.constructor.name === 'LouUp' && !S.lou.way && Voice.now && Voice.now.id === 'u51'); cloud(S.lou); step(3);`),
    one('draw a line through the phone call', ['u147'], `till(() => S.calling && !Voice.now); const q = S.wire.at(.35); line([[q[0] + 3, q[1] - 5], [q[0] - 3, q[1] + 6]], .4); step(4); return [S.wire.far, S.wire.on];`),
    one('pull the loose end', ['u99'], `lunch(); pull();`),
    one('and again. and again', ['u99', 'u100'], `lunch(); pull(); pull(); pull(); return S.wool.times;`),
    one('draw while she\'s out of the room', ['u109', 'u110', 'u111'], `till(() => S.away); step(2); line([[20, 60], [70, 64], [30, 70]], .6); till(() => !S.away); step(6);`),
    one('throw the ball about while she\'s out', ['u109', 'u110', 'u111'], `till(() => S.ball && Math.abs(S.ball.vx) < 5 && Math.abs(S.ball.vy) < 5); const B = S.ball; line([[B.x, B.y], [40, 110], [80, 120]], .3); till(() => !S.away); step(6);`),
    one('leave it all alone while she\'s out', ['u109', 'u111'], `till(() => S.away); till(() => !S.away); step(6); return 1;`),
    one('draw her a roof', ['u66', 'u117'], `till(() => S.truth && !S.hush && Yours.clouds.some(c => c.hers && c.raining)); line([[48, 138], [61, 129], [74, 138]], .6); step(8);`),
    ...Object.entries({ canada: 12, quiet: 13, reads: 14, tall: 15, hair: 16, dance: 17, falls: 18, name: 19, nice: 20, bin: 21, girl: 22, shy: 23 }).map(([k, n]) => one('he turns up as whatever they said on monday: ' + k, ['u04', 'u' + n, 'u05'], `step(4);`, k)),
  ]); await b.close(); console.log(bad ? bad + ' never came out' : 'she says every one of them'); process.exit(bad ? 1 : 0); })();
