// Plays the whole diary in real time on a phone-sized screen, then opens it again, and reports any errors.
//   node diary/tools/live.js index.html
const { open } = require('./lib'); (async () => { const g = await open({ html: process.argv[2], touch: true, mobile: true, dpr: 2, args: ['--no-sandbox'] }); const o = [];
  for (let i = 0; i < 70; i++) { await g.page.waitForTimeout(10000); const s = await g.page.evaluate('[+T.toFixed(1), CURPAGE, FERR, started]'); o.push(s); if (!s[3]) break; }
  console.log(JSON.stringify(o)); await g.page.waitForTimeout(2500); await g.page.touchscreen.tap(195, 300); await g.page.waitForTimeout(3000); console.log('again', await g.page.evaluate('[+T.toFixed(1), CURPAGE, FERR, started]'), 'errors', g.errors); await g.close(); })();
