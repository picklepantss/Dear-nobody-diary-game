// A contact sheet: what a bit of the story looks like, frame by frame, without having to sit through it.
//
//   node living/tools/sheet.js /tmp/a.png donuts 20 40 1            # place, from second, to second, every so many seconds
//   node living/tools/sheet.js /tmp/a.png pond 0 60 2 good          # ...with one of the pretend people from players.js
//   W=1280 H=720 COLS=4 CW=380 node living/tools/sheet.js ...       # another screen, bigger pictures
//
// Places: page room stairs street frog pond boots pond2 truck glass driver donuts home last.
// Look at every fast moment before you show anybody. CAP=1 puts her words along the bottom.
const { chromium } = require('playwright'), path = require('path'), [out, from, a, z, step = 1, who = 'idle'] = process.argv.slice(2), W = +(process.env.W || 390), H = +(process.env.H || 780), CW = +(process.env.CW || 170), COLS = +(process.env.COLS || 9);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => console.log('error:', e.message)); await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../../old/saturday.html')) + '?test&dpr=' + (process.env.DPR || 1)); await p.evaluate(() => document.fonts.load('40px "Nanum Pen Script"')); await p.addScriptTag({ path: path.join(__dirname, 'players.js') });
  const r = await p.evaluate(([from, a, z, step, who, cap]) => {
    fit(); FW = {}; G.log = []; fresh(); Caps.on = cap; if (from !== 'page') { Object.assign(L, { on: true, free: true, alone: false, guide: null, R: 104, r: 0, x: V.w / 2, y: V.h * .5, tx: V.w / 2, ty: V.h * .5 }); G.black = 0; } play(PLACES[from][0]()); const c = document.getElementById('c'), imgs = [], k = Math.round(step * 60);
    for (let i = 1; i <= z * 60 && G.scene; i++) { PLAYER(who, i / 60); tick(1 / 60); const on = i >= a * 60 && i % k === 0; if (i % 30 === 0 || on) draw(); if (on) imgs.push([(i / 60).toFixed(1), c.toDataURL('image/jpeg', .82)]); } return imgs;
  }, [from, +a, +z, +step, who, !!process.env.CAP]);
  const CH = CW * H / W, q = await b.newPage({ viewport: { width: COLS * (CW + 4), height: Math.ceil(Math.ceil(r.length / COLS) * (CH + 4)) } }); await q.setContent(`<body style="margin:0;background:#555;display:flex;flex-wrap:wrap;gap:4px;font:11px sans-serif">${r.map(([t, i]) => `<div style="position:relative;width:${CW}px;height:${CH}px"><img style="width:100%;height:100%" src="${i}"><b style="position:absolute;left:2px;top:1px;color:#ff5;background:#000a;padding:0 2px">${t}</b></div>`).join('')}`); await q.waitForTimeout(200); await q.screenshot({ path: out }); console.log(out, r.length, 'pictures'); await b.close();
})();
