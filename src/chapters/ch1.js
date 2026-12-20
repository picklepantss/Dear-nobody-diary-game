// chapter 1. saturday, the care sheet (design/game-bible.md, part D3: C101-C130).
// page 1, 8am: gary arrives, rule one (the lid clicks), goodbye, the car. page 2: the care sheet, taped in. you tick it, a box at a time.
// page 3, 6pm: mom goes to work. page 4, 9:34pm: the margin is empty, and so is the tank. page 5, 9:51pm: fine. the first lie. his sun stays on.
// the click is heard once, at C105, and not again until ch7: the lid box only ever gets a tap.
(() => {
const tickAt = (cx, cy, s) => { s = s || 1; return poly(cx - 6 * s, cy - 1 * s, cx - 1 * s, cy + 5 * s, cx + 10 * s, cy - 10 * s); };
const strikeOf = it => { const w = measure(it.s, it.size), y = it.y - it.size * .28; return poly(it.x - 3, y + 1, it.x + w + 3, y - 2); };
// a little drawing of her own, made of lines (page units), drawn in with her pen
const doodle = (Ps, o) => Ps.map(P => S((o && o.pen) || 'ink', P, pg(Object.assign({ speed: 1.5, gap: .06, wob: 1, min: .05 }, o))));
// the same lines as a parts list, for something that moves once it's drawn (the car)
let PID = 34000; const mkParts = Ps => Ps.map(P => ({ id: PID++, pts: resample(wob(P, .4, PID * 13, true), 2.4), p: PENS.ink, pen: 'ink', w: .9 }));
PENS.hover = { col: INK, w: .001, al: 0, jit: 0, speed: 14, hz: 3000, vol: 0 }; // her pen, held just off the paper: it goes somewhere and stays, and leaves nothing

CHAPTER('ch1', { title: 'saturday', days: 8, build() {
  LIZARD.show(); // he's in the book: he walks in
  BED('crickets', .55); // (alive) (loud)
  MUSIC('saturday');
  // ---------- page 1: 8am ----------
  WRITE('SATURDAY. 8am.', 62, 114, 26); W(.6);
  SAY('c101', ['gary arrived.'], 62, 146, 23); W(.3);
  SAY('c102', [['he came with:', 62 + measure('gary arrived. ', 23), 146], ['- a tank', 76, 178], ['- a lamp (his sun)', 76, 210], ['- crickets (alive)', 76, 242]], 62, 146, 23); W(.2);
  SAY('c103', [['(loud)', 82 + measure('- crickets (alive)', 23), 242]], 62, 242, 23); W(.4);
  SAY('c104', [['- a care sheet. 4 pages. both sides.', 76, 274]], 62, 274, 22); W(.5);
  WRITE('- otis', 76, 306, 23); W(.9);
  // the tank, as she sees it: glass, a branch, him on the branch (very small), and the lamp. his sun
  doodle([poly(280, 182, 366, 181, 367, 246, 281, 247, 280, 182), bez(282, 236, 306, 230, 334, 238, 365, 233, 10), poly(288, 236, 306, 222, 322, 214, 348, 196), poly(322, 214, 334, 198)], { speed: 1.8 });
  drawIn(LIZARD.parts({}), (x, y) => { const a = -.55, c = Math.cos(a), s = Math.sin(a); return [326 + (x * c - y * s) * .36, 204 + (x * s + y * c) * .36]; }, { speed: 1.4, sc: .5 });
  doodle([bez(304, 170, 308, 156, 336, 156, 340, 170, 8), poly(302, 170, 342, 170)], { speed: 1.6 });
  doodle([poly(312, 174, 310, 178), poly(322, 174, 322, 178), poly(332, 174, 334, 178)], { pen: 'fine', speed: 2 }); W(.5);
  MUSIC('hush'); // so the click lands in the quiet
  WRITE('otis showed me', 62, 338, 23); W(.1);
  SAY('c105', [['rule one.', 62 + measure('otis showed me ', 23), 338], ['the lid clicks.', 62, 370]], 62, 338, 23); W(.2);
  doodle([poly(276, 180, 370, 179)], { speed: .9, w: 1.3 }); SOUND('click'); W(.9); // the lid, on. click. (the only one until ch7)
  SAY('c106', ['"if it didn\'t click, it isn\'t on."'], 62, 402, 23); W(.4);
  MUSIC('saturday'); W(.8);
  SAY('c107', ['then he said goodbye to gary.', "quiet, so i couldn't hear."], 62, 466, 23); W(.8);
  SAY('c108', ['i went and looked at the fridge.'], 62, 530, 23); W(1.4);
  WRITE("he said there's no signal at his nana's.", 62, 594, 22); W(.3);
  WRITE("he said he'd find some.", 62, 626, 22); W(.8);
  WRITE('bus station →', 268, 690, 16, { col: GRAPHITE, cps: 18 }); W(.3);
  // his mom's car, otis in the back. and off it goes
  const CAR = [rr(70, 700, 88, 22, 7), poly(84, 700, 96, 684, 136, 684, 148, 700), poly(116, 684, 116, 700), arc(90, 722, 6.5, 6.5, 0, 360, 14), arc(138, 722, 6.5, 6.5, 0, 360, 14), arc(104, 693, 4, 4, 0, 360, 10), poly(100, 690, 103, 687, 106, 688, 108, 689)];
  const carP = mkParts(CAR), car = drawIn(carP, (x, y) => [x, y], { speed: 1.6, gap: .05, sc: 1 }); W(.5);
  const tCar = TEND; car.forEach(it => { it.off = tCar; }); SOUND('car');
  PROP(boil => { if (T < tCar) return; const k = T - tCar, dx = 320 * Math.pow(sm(k, .3, 3.6), 1.6) + 4 * sm(k, 0, .3), bump = Math.abs(Math.sin(k * 9)) * .8 * sm(k, .2, .5);
    if (dx > 340) return; ctx.save(); ctx.translate(dx, -bump); for (const e of carP) drawStroke(e, 1, boil + e.id); ctx.restore();
    for (let i = 0; i < 3; i++) { const t = k - .5 - i * .45; if (t > 0 && t < 1.4) { ctx.globalAlpha = .35 * (1 - t / 1.4); ctx.strokeStyle = GRAPHITE; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(64 + dx * .82 - 14 * t, 718 - 6 * t, 3 + 4 * t, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } } }); // a little cloud behind it
  W(4.2);
  TURN(); page2();
} });

// ---------- page 2: the care sheet ----------
function page2() {
  MUSIC('saturday');
  const sheet = TAPED({ x: 70, y: 112, w: 252, h: 236, rot: -.022, size: 15, fold: 0, tape: 2,
    lines: [['GARY. CARE SHEET.', 18, 30, 21], ['(1 of 4)', 196, 30, 12]],
    boxes: [{ id: 'lamp', x: 18, y: 106, label: 'LAMP 8–8' }, { id: 'crickets', x: 18, y: 132, label: 'CRICKETS (3, ALIVE)' }, { id: 'mist', x: 18, y: 158, label: 'MIST HIM' },
      { id: 'talk', x: 18, y: 184, label: 'TALK TO HIM (HE LIKES IT)' }, { id: 'lid', x: 18, y: 210, label: 'LID. SHUT.' }] });
  // otis's drawing of him, on page one. careful. really good
  const so = sheet.it.o, cs = Math.cos(so.rot), sn = Math.sin(so.rot), SP = (x, y) => [so.x + x * cs - y * sn, so.y + x * sn + y * cs], tSheet = sheet.it.t0;
  PROP(boil => { if (T < tSheet) return; ctx.save(); const p = SP(124, 66), k = 2.5; ctx.translate(p[0], p[1]); ctx.rotate(so.rot); ctx.globalAlpha = clamp((T - tSheet) / .45, 0, 1); drawParts(parts('lizfine', () => lizParts().map(e => Object.assign(e, { w: (e.w || 1) * .5 }))), 26 * k, 98 * k, k, 1, 0); ctx.restore(); ctx.globalAlpha = 1; });
  TAPED({ x: 290, y: 262, w: 86, h: 62, rot: .07, size: 15, fold: 1, tape: 2, lines: [['FACTS', 20, 38, 19]] }); W(.6); // page four, folded shut
  SAY('c109', ['page one has a drawing of gary on it.', "it's really good."], 62, 370, 23); W(.3);
  SAY('c110', [["i'm kind of annoyed.", 62 + measure("it's really good. ", 23), 402]], 62, 402, 23); W(.6);
  SAY('c111', ["page four's just facts. i'll read it later."], 62, 434, 21); W(.7); // like it's nothing at all
  const B = id => sheet.boxes.find(b => b.id === id);
  S('ink', tickAt(B('lamp').cx, B('lamp').cy), pg({ speed: 1.1, gap: .15, wob: .8 })); W(.7); // she does the first one
  let y = 466; const next = () => { const v = y; y += 32; return v; };
  const done = new Set(['lamp']); let mine = 0, lidYou = false;
  const left = () => ['crickets', 'mist', 'talk', 'lid'].filter(i => !done.has(i));
  function says(id) { done.add(id);
    if (id === 'crickets') SAY('c112', ['three crickets. they were not ready.'], 62, next(), 22);
    if (id === 'mist') { const a = next(), b = next(); SAY('c113', [['i misted him. he looked at me', 62, a], ["like i'd misted him.", 62, b]], 62, a, 22); }
    if (id === 'talk') { SAY('c114', ['i told him about wood frogs.'], 62, next(), 22); W(.3);
      WRITE('wood frogs freeze solid all winter.', 76, next(), 19, { cps: 21 }); W(.1); WRITE('their hearts just stop. for months.', 76, next(), 19, { cps: 21 }); W(.1);
      WRITE('then they thaw out and hop off.', 76, next(), 19, { cps: 21 }); W(.6);
      SAY('c115', ["he didn't interrupt once."], 62, next(), 22); }
    if (id === 'lid') { lidYou = true; W(.2); SOUND('tap'); W(.5); SAY('c116y', ['ok. you do the lid.'], 62, next(), 22); } // a tap. never the click
    W(.5); }
  // a tick lands on one box: the nearest of the ones it touched (they're close together, and a tick is bigger than a box)
  const picks = res => { const out = []; for (const m of res.marks) { if (!m.hit.length) continue; const cx = lerp(m.box[0], m.box[2], .35), cy = lerp(m.box[1], m.box[3], .65); // (where a tick's corner is)
    const b = m.hit.filter(i => !done.has(i) && !out.includes(i)).map(B).sort((p, q) => Math.hypot(p.cx - cx, p.cy - cy) - Math.hypot(q.cx - cx, q.cy - cy))[0]; if (b) out.push(b.id); } return out; };
  function tickGate(first) {
    GATE({ id: first ? 'care' : 'care' + done.size, kind: 'tick', targets: sheet.boxes.filter(b => !done.has(b.id)), need: 1, penAt: [350, 372],
      aside: first ? '(you do the rest.)' : null, aside2: null, arrow: first, timeout: first ? 45 : 22, waitMusic: first ? 'more3' : null,
      auto(g, res) { const ids = left().filter(i => i !== 'lid'); res.hits = ids; res.target = ids[0]; res.path = []; // left a while: she does the rest herself (not the lid)
        ids.forEach(i => { const P = tickAt(B(i).cx, B(i).cy); S('ink', P, pg({ speed: 1.3, gap: .2, wob: 1.6 })); res.path.push(P.map(v => Math.round(v))); }); W(.4); },
      react: { _: () => {}, timeout: () => {} }, // (each box has its own line: in then())
      then(res) { const hits = res.timedOut ? res.hits : picks(res); if (!res.timedOut) mine += hits.length; for (const i of hits) if (!done.has(i)) says(i);
        if (left().some(i => i !== 'lid')) tickGate(false); else lidLast(); } });
  }
  function lidLast() { SET('careTicks', mine); if (lidYou) SET('lidYou', true);
    if (!lidYou) { W(.3); S('ink', tickAt(B('lid').cx, B('lid').cy), pg({ speed: 1.6, gap: .1, wob: .6 })); SOUND('tap'); W(.5); done.add('lid'); // tap. no click
      const ly = next(); SAY('c116', ['lid. shut.'], 62, ly, 22); W(.3);
      const x0 = 70 + measure('lid. shut.', 22) + 18; doodle([poly(x0, ly - 18, x0, ly + 2, x0 + 38, ly + 2, x0 + 38, ly - 18), poly(x0 - 2, ly - 18.5, x0 + 40, ly - 20.3)], { speed: 1.4, w: .9 }); } // the lid, on. nearly: a hair open at one end. nobody says anything
    W(2.2); TURN(); page3(); }
  tickGate(true);
}

// ---------- page 3: 6pm ----------
function page3() {
  MUSIC('saturday');
  WRITE("he's been facing the wall since otis left.", 62, 114, 21); W(.4);
  WRITE("i don't know what normal is for him.", 62, 146, 22); W(.6);
  WRITE("i've known him one day.", 62, 178, 22); W(1.8);
  WRITE("6pm. mom's working nights all break.", 62, 242, 23); W(.3);
  SAY('c117', ['she yelled up "lock the door.', 'call me if anything happens."'], 62, 274, 23); W(.5);
  SAY('c118', ['i said ok.'], 62, 338, 23); W(1.1);
  MUSIC(null); SOUND('thud'); W(2.8); // the door. and then the house
  TURN(); LIZARD.gone(); page4(); // and the next page's margin is empty
}

// ---------- page 4: 9:34pm ----------
function page4() {
  BED('hum', .55); // his lamp, and the room
  W(2.8); // nothing walks in
  WRITE('9:34pm.', 62, 114, 26); W(.5);
  MUSIC(null);
  SAY('c119', ['went to say goodnight to gary.'], 62, 146, 23); W(.2);
  const hs = WRITE("he's", 64 + measure('went to say goodnight to gary. ', 23), 146, 23, { cps: 9 }); W(.4); S('ink', strikeOf(hs), pg({ speed: 1.2, gap: .1, wob: .7 }));
  W(3);
  SAY('c120', ['the tank is empty.'], 62, 210, 23); W(1.3);
  // the search: quick, everywhere, crooked
  SAY('c121', [['under the bark', 70, 268, -.04], ['under the bed', 214, 282, .05], ['in my shoes', 84, 322, .03], ["in mom's shoes", 208, 340, -.05]], 62, 268, 21); W(.1);
  WRITE('behind the radiator', 74, 384, 21, { tilt: -.03, cps: 24 }); W(.15);
  doodle([poly(256, 366, 256, 400), poly(268, 364, 268, 402), poly(280, 366, 280, 400), poly(292, 364, 292, 402), poly(252, 404, 298, 403)], { speed: 3, w: .8 }); W(.2); // the radiator
  SAY('c122', [['the cricket tub', 92, 436, .02]], 62, 436, 21); W(.1);
  SAY('c123', [['(no)', 252, 438, .04]], 62, 438, 19); W(.3);
  WRITE('(please no)', 222, 462, 17, { cps: 16, tilt: -.03 }); W(1.6);
  WRITE('the lid.', 62, 530, 23); W(.8);
  doodle([poly(66, 547, 81, 547, 81, 562, 66, 562, 66, 547)], { speed: 1.6, w: .9 }); doodle([tickAt(73, 555, .8)], { speed: 1.4 }); W(.1);
  WRITE('LID. SHUT.', 90, 562, 21, { cps: 12 }); W(1.2);
  SAY('c124', ['i ticked it.'], 62, 594, 23); W(1.1);
  SAY('c125', ['i TICKED it.'], 64, 626, 19); W(1.8); // smaller. not louder
  // her pen goes to the margin, where he sits, and stays there
  S('hover', poly(48, 680, 50, 684, 47, 688, 49, 683, 48, 680), pg({ speed: 1, gap: .3, min: .9, clean: 1 }));
  const t0 = TEND; SPEAK('c126'); const d = TEND - t0; TEND = t0; S('hover', poly(48, 680, 46, 683, 49, 686, 47, 682, 48, 680), pg({ speed: 1, gap: 0, min: d + 1.2, clean: 1 }));
  W(1.4); TURN(); page5();
}

// ---------- page 5: 9:51pm ----------
function page5() {
  BED('hum', .55);
  WRITE('9:51pm.', 62, 114, 26); W(.6);
  SAY('c127', ["he hasn't texted."], 62, 146, 22); W(.2);
  WRITE("no signal at his nana's.", 62, 178, 22); W(.2);
  WRITE("so he doesn't know.", 62, 210, 22); W(.3);
  SAY('c128', ['so nothing has happened yet.'], 62, 242, 22); W(1.2); // like it's a plan
  // the phone
  doodle([rr(110, 286, 136, 214, 16), poly(162, 297, 194, 297), rr(122, 310, 112, 168, 4), arc(178, 490, 4, 4, 0, 360, 10)], { speed: 2.2 }); W(.3);
  SOUND('buzz'); W(.6);
  WRITE('mom:', 130, 334, 14, { col: GRAPHITE, cps: 20 }); W(.05);
  doodle([rr(128, 340, 98, 50, 9)], { pen: 'fine', speed: 2 });
  WRITE("how's the lizard?", 134, 362, 16, { cps: 18 }); WRITE('love, mom', 134, 382, 16, { cps: 18 }); W(1.4);
  WRITE('me:', 188, 418, 14, { col: GRAPHITE, cps: 20 }); W(.05);
  doodle([rr(172, 424, 52, 30, 8)], { pen: 'fine', speed: 2 });
  SAY('c129', [['fine.', 182, 444]], 182, 444, 17); W(1.3); // in a perfectly normal voice
  TALLY(); W(1.6); // lies: |
  WRITE("mom's back at 8. otis is back in 8 days.", 62, 562, 22); W(.4);
  WRITE("i'm going to find him", 62, 594, 22); W(.1); WRITE('before either of those.', 62, 626, 22); W(1);
  MUSIC('night'); // one note, held
  SAY('c130', ["i'm leaving his sun on."], 62, 690, 22); BED('hum', .8); W(.3);
  doodle([bez(298, 676, 302, 660, 334, 660, 338, 676, 8), poly(296, 676, 340, 676)], { speed: 1.4 }); doodle([poly(306, 682, 302, 692), poly(318, 682, 318, 694), poly(330, 682, 334, 692)], { pen: 'fine', speed: 1.6 }); // his sun
  W(2.6);
  // and the page stays open until you turn it
  GATE({ id: 'leave', kind: 'mark', targets: [{ id: 'page', box: [40, 60, 390, 720] }], penAt: [306, 470], aside: null, aside2: null, arrow: false, timeout: 90, waitMusic: null, settle: .3,
    auto(g, res) { res.hits = ['page']; res.target = 'page'; res.path = []; },
    onMark(m) { if (m.kind === 'dot') for (const s of m.strokes) { const i = PL.indexOf(s); if (i >= 0) PL.splice(i, 1); } }, // a tap is a hand on the page, not ink
    then() { W(.6); END_CHAPTER(); } });
}
})();
