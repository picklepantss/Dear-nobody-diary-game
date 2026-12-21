// chapter 1. saturday, the care sheet (design/game-bible.md, part D3: C101-C130). laid out by the rulebook (its appendix): eleven pages.
// 1 8am, what came with him. 2 rule one: the lid clicks. 3 the car goes. 4 otis's care sheet, taped in: you tick it. 5 the ticks, written up.
// 6 6pm: mom goes to work (the last page he's in the margin). 7 9:34pm, the empty margin. 8 the empty tank, a page to itself. 9 the search, crumpled.
// 10 9:51pm: fine. the first lie. 11 his sun stays on.
// the click is heard once, at "the lid clicks.", and not again until ch7: the lid box only ever gets a tap.
(() => {
const tickAt = (cx, cy, s) => { s = s || 1; return poly(cx - 6 * s, cy - 1 * s, cx - 1 * s, cy + 5 * s, cx + 10 * s, cy - 10 * s); };
const strikeOf = it => { const w = measure(it.s, it.size), y = it.y - it.size * .28; return poly(it.x - 3, y + 1, it.x + w + 3, y - 2); };
const doodle = (Ps, o) => Ps.map(P => S((o && o.pen) || 'ink', P, pg(Object.assign({ speed: 1.5, gap: .06, wob: 1, min: .05 }, o))));
const P_ = (pen, pts, o) => S(pen, pts, pg(Object.assign({ gap: .05, speed: 3 }, o || {})));
let PID = 34000; const mkParts = Ps => Ps.map(P => ({ id: PID++, pts: resample(wob(P, .4, PID * 13, true), 2.4), p: PENS.ink, pen: 'ink', w: .9 }));
// the tank, always the same drawing from the same side (the rulebook): x, y its front bottom-left corner, w, h the front glass (236 x 168 when it's the point).
// the branch corner to corner, the half log, the dish, the lid (o.gap: a hair open at the right), and his sun, a clamp lamp on the lid
function TANK(x, y, w, h, o) { o = o || {}; const k = w / 236, dx = w * .085, dy = -h * .13, I = (P, q) => P_('ink', P, Object.assign({ wob: 1.1 * k, speed: 1.3 }, q)), F = (P, q) => P_('fine', P, Object.assign({ wob: .9 * k, speed: 1.6 }, q)), Z = (P, q) => P_('pencil', P, Object.assign({ wob: .8, speed: 2 }, q));
  I(poly(x, y - h, x + w, y - h - 1, x + w + 1, y, x, y + 1, x, y - h));
  I(poly(x + w, y - h - 1, x + w + dx, y - h + dy, x + w + dx + 1, y + dy)); I(poly(x + w + dx + 1, y + dy, x + w + 1, y));
  F(poly(x, y - h, x + dx, y - h + dy, x + w + dx, y - h + dy));
  if (k > .6) { F(poly(x + 10, y - 9, x + w - 8, y - 10), { wob: 2.2 }); F(bez(x + 6, y - 15, x + w * .3, y - 22, x + w * .6, y - 12, x + w - 4, y - 19, 14), { wob: 1.2 }); } // sand
  const BR = (u, v) => [x + w * u, y - h * v];
  I(smooth([...BR(.1, .1), ...BR(.24, .22), ...BR(.36, .3), ...BR(.5, .47), ...BR(.62, .55), ...BR(.76, .72), ...BR(.86, .8)]), { wob: 1.6 * k });
  I(smooth([...BR(.13, .06), ...BR(.27, .17), ...BR(.4, .26), ...BR(.53, .41), ...BR(.65, .5), ...BR(.79, .67), ...BR(.87, .78)]), { wob: 1.6 * k, w: .85 });
  if (k > .6) { F(arc(...BR(.865, .79), 2.5, 4, 0, 360, 8)); I(smooth([...BR(.5, .46), ...BR(.47, .58), ...BR(.42, .66), ...BR(.4, .76)]), { w: .9 }); I(smooth([...BR(.53, .44), ...BR(.5, .57), ...BR(.455, .66), ...BR(.43, .76)]), { w: .8 });
    F(join(bez(...BR(.41, .77), ...BR(.33, .9), ...BR(.25, .86), ...BR(.29, .76), 8), bez(...BR(.29, .76), ...BR(.33, .73), ...BR(.38, .74), ...BR(.41, .77), 6))); F(poly(...BR(.41, .77), ...BR(.31, .81))); F(smooth([...BR(.64, .54), ...BR(.68, .47), ...BR(.74, .45)])); }
  I(join(arc(x + w * .78, y - 12 * k, w * .1, h * .17, 180, 360, 12))); if (k > .6) F(arc(x + w * .78, y - 12, w * .065, h * .11, 180, 360, 10)); F(poly(x + w * .68, y - 12 * k, x + w * .88, y - 12 * k)); // the half log ("the bark")
  F(arc(x + w * .3, y - 13 * k, w * .07, 4 * k, 0, 360, 14)); // the dish
  const g = o.gap ? 8 : 0, lx0 = x - 4 * k, lx1 = x + w + 5 * k, ly = y - h - 3 * k;
  I(poly(lx0, ly, lx1, ly - g), { w: 1.25 }); I(poly(lx0 + dx, ly + dy, lx1 + dx, ly + dy - g * 1.2), { w: .9 }); I(poly(lx0, ly, lx0 + dx, ly + dy)); I(poly(lx1, ly - g, lx1 + dx, ly + dy - g * 1.2));
  const nm = k > .6 ? 9 : 5; for (let i = 1; i < nm; i++) { const u = i / nm; Z(poly(lerp(lx0, lx1, u), ly - g * u, lerp(lx0, lx1, u) + dx, ly + dy - g * 1.2 * u), { w: 1 }); } // mesh
  const cx = x + w * .3, cy = ly + dy * .5 - 4 * k; I(join(bez(cx - 26 * k, cy, cx - 24 * k, cy - 26 * k, cx + 24 * k, cy - 26 * k, cx + 26 * k, cy, 12), poly(cx + 26 * k, cy, cx - 26 * k, cy))); I(poly(cx, cy - 20 * k, cx + 4 * k, cy - 34 * k, cx + 40 * k, cy - 52 * k), { w: .9 });
  if (o.rays !== false) for (const [a, l] of [[-.5, 30], [-.25, 44], [0, 50], [.25, 44], [.5, 30]]) Z(poly(cx + Math.sin(a) * 16 * k, cy + 16 * k, cx + Math.sin(a) * (16 + l) * k, cy + (16 + l * Math.cos(a)) * k), { w: 1.3 });
  return { branch: BR(.66, .6) }; }
// time-squash whatever was just drawn (since item n0, which started at b) by K: her drawing a thing quicker or slower than her usual
const squash = (n0, b, K) => { for (const it of TL.slice(n0)) { it.t0 = b + (it.t0 - b) * K; it.dur *= K; } TEND = b + (TEND - b) * K; };

CHAPTER('ch1', { title: 'saturday', days: 8, build() {
  done.clear(); ORDER.length = 0; mine = 0; lidYou = false; y5 = 338; TG = null; // (a fresh build: a replay starts clean)
  LIZARD.shy(false); LIZARD.show(); // he's in the book: he walks in. and from today he can reach you
  BED('crickets', .55); // (alive) (loud)
  MUSIC('saturday');
  // ---------- 1: 8am ----------
  WRITE('SATURDAY. 8am.', 62, 114, 26); W(.6);
  SAY('c101', ['gary arrived.'], 62, 146, 23); W(.3);
  SAY('c102', [['he came with:', 62 + measure('gary arrived. ', 23) + 6, 146], ['- a tank', 76, 178], ['- a lamp (his sun)', 76, 210], ['- crickets (alive)', 76, 242]], 62, 146, 23); W(.2);
  SAY('c103', [['(loud)', 82 + measure('- crickets (alive)', 23), 242]], 62, 242, 23); W(.3);
  { const x0 = 76 + measure('- ', 23), w = measure('crickets', 23); LIZARD.visit({ x: x0 + w * .5 - 8, y: 235, a: 0 }, { speed: 90 }); } // once a page he walks into the writing: crickets. he stares at the word
  W(1.8);
  SAY('c104', [['- a care sheet. 4 pages. both sides.', 76, 274]], 62, 274, 22); W(.5);
  WRITE('- otis', 76, 306, 23); W(.6);
  TANK(272, 226, 90, 64, { rays: false }); W(.1); // the tank, small, beside the list, with his sun. and him on the branch, very small
  drawIn(LIZARD.parts({}), (x, y) => { const a = -.6, c = Math.cos(a), s = Math.sin(a); return [332 + (x * c - y * s) * .34, 188 + (x * s + y * c) * .34]; }, { speed: 1.6, sc: .5 }); W(1.4);
  TURN(); page2();
} });

// ---------- 2: rule one ----------
function page2() {
  MUSIC('saturday');
  WRITE('otis showed me rule one.', 62, 114, 23); W(.4);
  MUSIC('hush'); // so the click lands in the quiet
  const lc = MARKSAY('c105', 'the lid clicks.', 62, 178, 1.72, { seed: 5 });
  { const te = TEND; TEND = lc.t1 - MARKO.tail + .02; SOUND('click'); TEND = te; } W(.9); // click: on the full stop. (the only one until ch7)
  SAY('c106', ['"if it didn\'t click, it isn\'t on."'], 62, 242, 23); W(.4);
  MUSIC('saturday'); W(.6);
  SAY('c107', ['then he said goodbye to gary.', "quiet, so i couldn't hear."], 62, 306, 23); W(.8);
  SAY('c108', ['i went and looked at the fridge.'], 62, 402, 23); W(1.6);
  TURN(); page3();
}

// ---------- 3: the car ----------
function page3() {
  WRITE("he said there's no signal at his nana's.", 62, 114, 22); W(.3);
  WRITE("he said he'd find some.", 62, 146, 22); W(.9);
  WRITE('bus station →', 256, 338, 19, { col: GRAPHITE, cps: 16 }); W(.3);
  const CAR = [rr(70, 380, 88, 22, 7), poly(84, 380, 96, 364, 136, 364, 148, 380), poly(116, 364, 116, 380), arc(90, 402, 6.5, 6.5, 0, 360, 14), arc(138, 402, 6.5, 6.5, 0, 360, 14), arc(104, 373, 4, 4, 0, 360, 10), poly(100, 370, 103, 367, 106, 368, 108, 369)]; // his mom's car. otis in the back
  const carP = mkParts(CAR), car = drawIn(carP, (x, y) => [x, y], { speed: 1.6, gap: .05, sc: 1 }); W(.5);
  const tCar = TEND; car.forEach(it => { it.off = tCar; }); SOUND('car');
  PROP(boil => { if (T < tCar) return; const k = T - tCar, dx = 340 * Math.pow(sm(k, .3, 3.6), 1.6) + 4 * sm(k, 0, .3), bump = Math.abs(Math.sin(k * 9)) * .8 * sm(k, .2, .5);
    ctx.save(); ctx.strokeStyle = LEAD; ctx.globalAlpha = .55; ctx.lineWidth = .9; for (const [y0, x0] of [[409.5, 84], [411.5, 132]]) { ctx.beginPath(); ctx.moveTo(x0, y0); for (let x = x0 + 6; x <= Math.min(392, x0 + 10 + dx); x += 6) ctx.lineTo(x, y0 + Math.sin(x * .11 + y0) * .5); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1; // its two tyre lines, in pencil, all the way to the edge. they stay
    if (dx > 360) return; ctx.save(); ctx.translate(dx, -bump); for (const e of carP) drawStroke(e, 1, boil + e.id); ctx.restore();
    for (let i = 0; i < 3; i++) { const t = k - .5 - i * .45; if (t > 0 && t < 1.4) { ctx.globalAlpha = .35 * (1 - t / 1.4); ctx.strokeStyle = GRAPHITE; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(64 + dx * .82 - 14 * t, 398 - 6 * t, 3 + 4 * t, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } } }); // a little cloud behind it
  W(2.8); // and off the edge. the rest of the page is empty
  LIZARD.hint(); W(4.2); // (a quiet page, with him in the margin: if you haven't found out yet, her pencil tells you how, once)
  TURN(); page4();
}

// ---------- 4: the care sheet. otis's yellow legal paper, in otis's pencil ----------
const SH = { x: 66, y: 92, w: 250, h: 290, rot: -.022 }, ROWS = [['lamp', 'lamp 8-8', 150], ['crickets', 'crickets (3, alive)', 180], ['mist', 'mist him', 210], ['talk', 'talk to him (he likes it)', 240], ['lid', 'lid. shut.', 270]];
let mine = 0, lidYou = false, TG = null, y5 = 338; const done = new Set();
const B = id => TG.find(b => b.id === id), left = () => ['crickets', 'mist', 'talk', 'lid'].filter(i => !done.has(i));
// otis's own drawing of him, on page one of his sheet (sheet units): a proper one. side on, on a branch, every toe. better than hers, and she knows it.
// (the one-design rule is for her gary. this one is otis's)
function otisGary() { let id = 34500; const L = [], add = (P, o) => L.push(Object.assign({ id: id++, P, pen: 'fine', w: .5 }, o));
  const S = [214, 76, 205, 73.5, 194, 72.5, 182, 74.5, 170, 77.5, 152, 79.5, 132, 80.5, 112, 82, 96, 84.5, 82, 88, 66, 91.5, 50, 94, 36, 96, 26, 99, 20, 104, 22, 109];
  const W = [0, 3.6, 6.4, 7, 6, 9, 10.6, 10.2, 8.4, 5.6, 4, 2.9, 2, 1.4, .9, .3], up = [], dn = [];
  for (let i = 0; i < W.length; i++) { const a = Math.max(0, i - 1), b = Math.min(W.length - 1, i + 1), tx = S[2 * b] - S[2 * a], ty = S[2 * b + 1] - S[2 * a + 1], l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l;
    up.push(S[2 * i] + nx * W[i] * (i < 5 ? .7 : 1), S[2 * i + 1] + ny * W[i] * (i < 5 ? .7 : 1)); dn.push(S[2 * i] - nx * W[i] * (i < 5 ? 1.25 : .8), S[2 * i + 1] - ny * W[i] * (i < 5 ? 1.25 : .8)); }
  const rev = P => { const o = []; for (let i = P.length - 2; i >= 0; i -= 2) o.push(P[i], P[i + 1]); return o; };
  add(smooth(up.concat(rev(dn).slice(2)), false), { w: .6 }); // the outline: snout to the tip of the tail and back
  add(bez(2, 103, 70, 97, 160, 104, 252, 97, 24), { w: .7 }); add(bez(6, 109, 80, 103, 170, 110, 250, 103, 24), { w: .5 }); // the branch
  add(bez(222, 99, 228, 95, 234, 91, 238, 86, 6)); add(bez(238, 86, 239, 79, 245, 76, 248, 78, 8)); add(bez(248, 78, 248, 84, 243, 87, 238, 86, 8)); // a twig, and a leaf
  add(arc(195, 72, 2.6, 2.4, 0, 360, 14), { w: .55 }); L.push({ id: id++, dot: [195.6, 72.3, 1.05] }); L.push({ id: id++, dot: [209.5, 73.2, .45] }); // eye, nostril
  add(bez(213.5, 76.5, 208, 78, 202, 78.4, 197, 77.6, 6), { w: .45 }); // mouth
  add(bez(197, 80, 192, 83.5, 186, 84, 181, 82, 6), { w: .4 }); // the fold of his throat
  const leg = (P, toes) => { add(P, { w: .55 }); const n = P.length, fx = P[n - 2], fy = P[n - 1]; for (const [dx, dy] of toes) { add(poly(fx, fy, fx + dx, fy + dy), { w: .4 }); L.push({ id: id++, dot: [fx + dx * 1.08, fy + dy * 1.08, .6] }); } };
  leg(smooth([167, 85, 159, 92, 165, 97, 169, 98.5]), [[5, 0], [5.5, 2.2], [3.6, 3.6], [.6, 3.8], [-2.6, 2.6]]); // front, near side: elbow out, a crouch
  leg(smooth([181, 84, 187, 90, 190, 95, 192, 98]), [[4.6, -.6], [5, 1.6], [3.4, 3.2], [.4, 3.6]]); // front, far side (a bit behind)
  leg(smooth([106, 90, 119, 94, 112, 98, 108, 99.5]), [[5.4, .2], [6, 2.2], [4, 3.6], [.8, 3.8], [-2.8, 2.4]]); // back, near: knee out, foot forward
  leg(smooth([94, 90, 86, 95, 91, 99, 94, 100]), [[4.6, 0], [5, 2.2], [3, 3.4], [-.4, 3.4]]);
  for (let i = 4; i < 12; i++) { const x = S[2 * i], y = (up[2 * i + 1] + S[2 * i + 1]) / 2; add(bez(x - 3, y + .6, x - 1.5, y - 1.2, x + 1.5, y - 1.2, x + 3, y + .6, 4), { w: .35 }); } // scales down his back
  for (let i = 5; i < 10; i++) for (let k = 0; k < 3; k++) { const x = S[2 * i] + (k - 1) * 6 + (i % 2) * 3, y = S[2 * i + 1] + 1.5 + k * 1.2; L.push({ id: id++, dot: [x, y, .32] }); } // and freckles on his side
  return L; }
const otisPen = ps => ps.map(e => e.dot ? e : Object.assign({}, e, { pen: e.pen === 'pencil' ? 'pencil' : 'otis', w: (e.w || 1) * .9 })); // his drawing of gary: the same lizard, in his pencil. it's really good
function page4() {
  MUSIC('saturday');
  const f4 = PIECE({ x: 294, y: 258, w: 66, h: 56, rot: .11, col: '#efd767', rule: 'rgba(90,130,190,.42)', gap: 14, top: 20, tape: [], sound: null }); ON(f4, 'facts', 28, 34, .7, { cps: 120 }); // page four, folded shut, tucked in behind the sheet (it's not a tab: nothing to open)
  const sh = PIECE(Object.assign({ col: '#f2dc6b', rule: 'rgba(90,130,190,.42)', gap: 14, top: 44, margin: 'legal', torn: 'top', tape: [[30, 2, -.5, 40], [222, 2, .45, 40]] }, SH));
  ON(sh, 'gary. care sheet.', 38, 34, 1.12, { cps: 120, w: 1.3 }); ON(sh, '(1 of 4)', 200, 20, .62, { cps: 120 });
  ONS(sh, 'otis', [38, 39, 168, 38.4], { w: .9, wob: .1, speed: 8 }); ONS(sh, 'otis', [38, 42, 168, 41.4], { w: .9, wob: .1, speed: 8 }); // underlined twice. with a ruler
  drawIn(otisPen(parts('otisGary', otisGary)).map(e => e.dot ? e : Object.assign(e, { w: e.w * 1.8 })), (x, y) => sh.at(30 + x * .86, 8 + y), { speed: 7, sc: 1, gap: .01 }); // in his pencil
  const boxes = []; for (const [id, label, v] of ROWS) { ONS(sh, 'otis', [38, v - 14, 54, v - 14, 54, v + 2, 38, v + 2, 38, v - 14], { w: 1.1, wob: .08, speed: 10 }); ON(sh, label, 62, v, .82, { cps: 120 });
    const b = sh.box(38, v - 14, 54, v + 2); boxes.push({ id, box: [b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 }); }
  KEEP_PAGE('care'); TG = boxes; W(.6);
  const talk = sh.at(62 + MARKW('talk to him', .82) * .55, 236), pic = sh.at(136, 82);
  SAY('c109', ['page one has a drawing of gary on it.', "it's really good."], 62, 434, 23); W(.2);
  LIZARD.visit({ x: talk[0] - 6, y: talk[1], a: SH.rot }, { unmet: 1, speed: 110, via: [{ x: pic[0] - 40, y: pic[1] + 30, hold: .8 }] }); // he hasn't met you: he goes and looks at himself, then sits on "talk to him"
  SAY('c110', [["i'm kind of annoyed.", 62 + measure("it's really good. ", 23) + 6, 466]], 62, 466, 23); W(.6);
  SAY('c111', ["page four's just facts. i'll read it later."], 62, 530, 21); W(.7); // like it's nothing at all
  S('ink', tickAt(B('lamp').cx, B('lamp').cy), pg({ speed: 1.1, gap: .15, wob: .8 })); done.add('lamp'); W(.7); // she does the first one, in her pen on his paper
  tickGate(true);
}
// which boxes you ticked: each stroke lands on one box, the nearest of the ones it touched (they're close together, and a tick is bigger than a box). two quick ticks are two boxes
const picks = res => { const out = []; for (const m of res.marks) { if (!m.hit.length) continue;
    for (const st of m.strokes) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < st.pts.length; i += 2) { x0 = Math.min(x0, st.pts[i]); x1 = Math.max(x1, st.pts[i]); y0 = Math.min(y0, st.pts[i + 1]); y1 = Math.max(y1, st.pts[i + 1]); }
      const cx = lerp(x0, x1, .35), cy = lerp(y0, y1, .65); // (where a tick's corner is)
      const b = m.hit.filter(i => !done.has(i) && !out.includes(i)).map(B).filter(b => cx > b.box[0] - 14 && cx < b.box[2] + 14 && cy > b.box[1] - 14 && cy < b.box[3] + 14).sort((p, q) => Math.hypot(p.cx - cx, p.cy - cy) - Math.hypot(q.cx - cx, q.cy - cy))[0]; if (b) out.push(b.id); } }
  if (!out.length) for (const m of res.marks) if (m.hit.length) { const b = m.hit.filter(i => !done.has(i)); if (b.length) { out.push(b[0]); break; } } // (a mark that touched a box but no stroke of it is near one: the first it touched)
  return out; };
const MORE = ['(one more.)', '(two more.)', '(three more.)']; // what's left, in pencil
function tickGate(first) { const n = left().length;
  GATE({ id: first ? 'care' : 'care' + done.size, kind: 'tick', targets: TG.filter(b => !done.has(b.id)), need: 1, penAt: [276, 610], settle: 1.5, adopt: true,
    aside: first ? '(you do the rest.)' : MORE[clamp(n, 1, 3) - 1], aside2: n > 1 ? '(tick them.)' : '(tick it.)', arrow: first, timeout: first ? 45 : 30, waitMusic: first ? 'more3' : null,
    auto(g, res) { const ids = left().filter(i => i !== 'lid'); res.hits = ids; res.target = ids[0]; res.path = []; // left a while: she does the rest herself (not the lid)
      ids.forEach(i => { const P = tickAt(B(i).cx, B(i).cy); S('ink', P, pg({ speed: 1.3, gap: .2, wob: 1.6 })); res.path.push(P.map(v => Math.round(v))); }); W(.4); },
    react: { _: () => {}, timeout: () => {} }, // (each box has its own line: said now, written up on the next page)
    then(res) { const hits = res.timedOut ? res.hits : picks(res); if (!res.timedOut) mine += hits.length;
      const tk = B('talk'); if (!res.timedOut && hits.includes('talk') && LIZARD.near(tk.cx + 40, tk.cy, 95)) { LIZARD.reach(tk.cx + 4, tk.cy); W(2.8); } // the invitation: he puts his nose on your tick, and looks up at you
      for (const i of hits) if (!done.has(i)) says(i); if (left().some(i => i !== 'lid')) tickGate(false); else lidLast(); } });
}
// every tick is on the sheet itself, full size, where it is: she says each one as it's ticked, and writes them up on the next page
const ORDER = [];
function says(id) { done.add(id); ORDER.push(id);
  if (id === 'crickets') SPEAK('c112');
  if (id === 'mist') SPEAK('c113');
  if (id === 'talk') { SPEAK('c114'); W(.5); SPEAK('c115'); }
  if (id === 'lid') { lidYou = true; MUSIC('hush'); W(.9); SOUND('tap'); W(.7); SPEAK('c116y'); W(.4); MUSIC('saturday'); } // a tap, in the quiet: never the click
  W(.5); }
function lidLast() { SET('careTicks', mine); if (lidYou) SET('lidYou', true);
  if (!lidYou) { MUSIC('hush'); W(.8); S('ink', tickAt(B('lid').cx, B('lid').cy), pg({ speed: 1.6, gap: .1, wob: .6 })); W(.25); SOUND('tap'); W(.7); done.add('lid'); ORDER.push('lid'); // in the quiet, a moment after her pen: tap. no click. (the music comes back over the page)
    SPEAK('c116'); }
  W(2); TURN(); page5(); }

// ---------- 5: the ticks, written up (the sheet beside it, small, top right: just a picture of it now, all ticked) ----------
const next = (n) => { const v = y5; y5 += 32 * (n || 1); return v; };
function page5() {
  MUSIC('saturday');
  SHOW_PAGE('care', 194, 92, 180, { from: [56, 80, 336, 392], rot: .04 }); W(.6);
  const wr = (t, y, sz, o) => WRITE(t, 62, y, sz || 22, Object.assign({ cps: 24 }, o));
  for (const id of ORDER) {
    if (id === 'crickets') wr('three crickets. they were not ready.', next());
    if (id === 'mist') { wr('i misted him. he looked at me', next()); wr("like i'd misted him.", next()); }
    if (id === 'talk') { const a = next(); wr('i told him about wood frogs.', a); W(.2);
      drawIn(parts('frog', () => frogParts(0, 0, 0)), (x, y) => [340 + x * .9, a + 4 + y * .9], { speed: 2.4, sc: .9 }); W(.2); // a wood frog, small
      const f = y5 - 6; y5 += 70; WRITE('wood frogs freeze solid all winter.', 76, f, 17, { cps: 22, col: LEAD }); W(.1); WRITE('their hearts just stop. for months.', 76, f + 23, 17, { cps: 22, col: LEAD }); W(.1);
      WRITE('then they thaw out and hop off.', 76, f + 46, 17, { cps: 22, col: LEAD }); W(.4);
      wr("he didn't interrupt once.", next()); }
    if (id === 'lid') { const ly = next(); wr(lidYou ? 'you did the lid.' : 'lid. shut.', ly);
      if (!lidYou) { const x0 = 70 + measure('lid. shut.', 22) + 18; doodle([poly(x0, ly - 18, x0, ly + 2, x0 + 38, ly + 2, x0 + 38, ly - 18), poly(x0 - 2, ly - 18.5, x0 + 40, ly - 20.3)], { speed: 1.4, w: .9 }); } } // the lid, on. nearly: a hair open at one end
    W(.4); }
  W(2.2); TURN(); page6(); }

// ---------- 6: 6pm ----------
function page6() {
  MUSIC('saturday');
  WRITE("he's been facing the wall since otis left.", 62, 114, 21); W(.4);
  WRITE("i don't know what normal is for him.", 62, 146, 22); W(.6);
  WRITE("i've known him one day.", 62, 178, 22); W(1.8);
  WRITE("6pm. mom's working nights all break.", 62, 242, 23); W(.3);
  SAY('c117', ['she yelled up "lock the door.', 'call me if anything happens."'], 62, 274, 23); W(.5);
  SAY('c118', ['i said ok.'], 62, 370, 23); W(.4);
  const dx = 82 + measure('i said ok.', 23) + 20; doodle([poly(dx, 378, dx, 332, dx + 26, 332, dx + 26, 378), arc(dx + 20, 356, 1.8, 1.8, 0, 360, 8), poly(dx - 6, 378, dx + 32, 378)], { speed: 1.4, w: .9 }); W(.5); // the door, small
  MUSIC(null); SOUND('thud'); W(2.8); // the door. and then the house
  TURN(); LIZARD.gone(); page7(); // and the next page's margin is empty. it stays empty
}

// ---------- 7: 9:34pm ----------
function page7() { NOSKIP(() => {
  BED('hum', .55); W(1.2); // nothing walks in. her pen goes to the margin, where he'd be by now, and waits there. the page stays blank
  HOVER(50, 396, 4.4); W(.5);
  WRITE('9:34pm.', 62, 114, 26); W(.5);
  MUSIC(null);
  SAY('c119', ['went to say goodnight to gary.'], 62, 146, 23); W(.2);
  const hs = WRITE("he's", 64 + measure('went to say goodnight to gary. ', 23) + 6, 146, 23, { cps: 9 }); W(.5); S('ink', strikeOf(hs), pg({ speed: 1.2, gap: .1, wob: .7 }));
  W(2.4); });
  TURN(); page8();
}

// ---------- 8: the tank (saturday's page to itself) ----------
function page8() {
  BED('hum', .55); W(.7);
  const n0 = TL.length, b = TEND; TANK(72, 438, 236, 168, { gap: 1 }); squash(n0, b, .74); // she draws it the way she found it, in silence: about nine seconds
  W(1.3);
  MARKSAY('c120', 'the tank is empty.', 62, 530, 1.72, { seed: 4, w: .88 });
  W(2.6); TURN(); page9();
}

// ---------- 9: the search ----------
function page9() {
  BED('hum', .55); W(.5);
  SAY('c121', [['under the bark', 66, 150, -.05], ['under the bed', 206, 196, .06], ['in my shoes', 84, 262, .03], ["in mom's shoes", 196, 300, -.06]], 62, 150, 23); W(.1);
  WRITE('behind the radiator', 70, 366, 22, { tilt: -.03, cps: 24 }); W(.15);
  doodle([0, 1, 2, 3, 4].map(i => rr(268 + i * 9.5, 346, 8, 34, 3.6)).concat([poly(265, 350, 314, 350), poly(265, 376, 314, 376), poly(272, 380, 272, 386), poly(307, 380, 307, 386), poly(266, 363, 256, 363, 256, 390), arc(260, 363, 3.2, 3.2, 0, 360, 10)]), { speed: 3.4, w: .8 }); W(.2); // the radiator, small
  SAY('c122', [['the cricket tub', 96, 430, .02]], 62, 430, 23); W(.1);
  SAY('c123', [['(no)', 262, 432, .04]], 62, 432, 20); W(.3);
  WRITE('(please no)', 228, 460, 19, { cps: 16, tilt: -.03 }); W(1.8);
  WRITE('the lid.', 62, 530, 23); W(.8);
  doodle([poly(66, 547, 81, 547, 81, 562, 66, 562, 66, 547)], { speed: 1.6, w: .9 }); doodle([tickAt(73, 555, .8)], { speed: 1.4 }); W(.1);
  WRITE('LID. SHUT.', 90, 562, 21, { cps: 12 }); W(1.2);
  SAY('c124', ['i ticked it.'], 62, 594, 23); W(1.1);
  SAY('c125', ['i TICKED it.'], 64, 626, 19); // smaller. not louder
  W(2.4); // and then nothing. the page just stays there with it
  HOVER(48, 716, .9); // her pen goes to the margin, where he sits, and stays there
  const t0 = TEND; SPEAK('c126'); const d = TEND - t0; TEND = t0; HOVER(48, 716, d + 2, { travel: 0 });
  W(1.2); TURN({ crumple: 1 }); page10(); // the page she wants gone
}

// the bottom corner of the page, lifting: a page that wants turning. drawn as a PROP on the page (so it's in the picture the page turn takes, and the turn starts from it).
// while gate g waits it lifts and breathes; once you've touched the page it stays as it was, lifted, till the page goes
function corner(g, lift) { if (!g || !g.since) return; if (!g.done) { const w = (performance.now() - g.since) / 1000, k = sm(w, 2.2, 3.6); lift.L = k * (40 + 5 * Math.sin(Math.max(0, w - 3.6) * 1.3)); }
  const L = lift.L; if (L < .5) return;
  const X = SHEET.x1, Y = SHEET.y1, a = [X - L, Y], b = [X, Y - L], c = [X - L * .92, Y - L * .92];
  ctx.save(); ctx.fillStyle = 'rgba(70,50,25,.16)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(X, Y); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'rgba(60,40,15,.28)'; ctx.shadowBlur = 5 * DPR * LAY.s; ctx.shadowOffsetX = -1.5 * DPR * LAY.s; ctx.shadowOffsetY = -1.5 * DPR * LAY.s; ctx.fillStyle = '#efe1c4';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0] + L * .2, c[1] + L * .45, c[0], c[1]); ctx.quadraticCurveTo(c[0] + L * .45, c[1] + L * .2, b[0], b[1]); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(120,95,60,.55)'; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); }

// ---------- 10: 9:51pm ----------
function page10() { NOSKIP(() => {
  BED('hum', .55);
  WRITE('9:51pm.', 62, 114, 26); W(.6);
  SAY('c127', ["he hasn't texted."], 62, 146, 22); W(.2);
  WRITE("no signal at his nana's.", 62, 178, 22); W(.2);
  WRITE("so he doesn't know.", 62, 210, 22); W(.3);
  SAY('c128', ['so nothing has happened yet.'], 62, 242, 22); W(1.2); // like it's a plan
  // the phone, by hand: tilted a little, nothing quite straight, the outline going round and a bit past where it started, a pencil shine on the glass
  const PA = .05, Rp = (x, y) => { const c = Math.cos(PA), sn = Math.sin(PA); return [180 + (x - 180) * c - (y - 384) * sn, 384 + (x - 180) * sn + (y - 384) * c]; }, R = P => { const q = []; for (let i = 0; i < P.length; i += 2) q.push(...Rp(P[i], P[i + 1])); return q; };
  const body = rr(116, 292, 128, 184, 16); doodle([R(body.concat(body.slice(0, 14))), R(poly(166, 302, 194, 303)), R(rr(126, 312, 108, 150, 5)), R(arc(180, 468, 3.5, 3.5, 0, 360, 10))], { speed: 1.9, wob: 1 }); W(.2);
  P_('pencil', R(poly(214, 320, 229, 337)), { w: 1.4, wob: .6 }); P_('pencil', R(poly(221, 318, 230, 328)), { w: 1.1, wob: .6 }); W(.3); // the shine
  SOUND('buzz'); W(.6);
  const at = (t, x, y, sz, o) => { const p = Rp(x, y); return WRITE(t, p[0], p[1], sz, Object.assign({ tilt: PA }, o)); };
  at('mom:', 132, 332, 14, { col: GRAPHITE, cps: 20 }); W(.05);
  doodle([R(rr(128, 338, 104, 50, 9))], { pen: 'fine', speed: 2, wob: 1 });
  at("how's the lizard?", 133, 360, 15, { cps: 18 }); at('love, mom', 133, 380, 15, { cps: 18 }); W(1.4);
  at('me:', 186, 414, 14, { col: GRAPHITE, cps: 20 }); W(.05);
  doodle([R(rr(172, 420, 52, 30, 8))], { pen: 'fine', speed: 2, wob: 1 });
  { const f = Rp(182, 440); SAY('c129', [['fine.', f[0], f[1], PA]], f[0], f[1], 17); } W(1.3); // in a perfectly normal voice
  TALLY(); W(1.8); }); // lies: |
  TURN(); page11();
}

// ---------- 11: his sun ----------
function page11() {
  BED('hum', .55);
  WRITE("mom's back at 8. otis is back in 8 days.", 62, 114, 22); W(.4);
  WRITE("i'm going to find him", 62, 146, 22); W(.1); WRITE('before either of those.', 62, 178, 22); W(1);
  MARKSAY('c130', "i'm leaving his sun on.", 62, 242, 1.25, { seed: 9 }); W(.4); // (second size: it's a whisper, and it's long)
  MUSIC('night'); BED('hum', .8); // one note, held
  doodle([bez(180, 330, 184, 312, 220, 312, 224, 330, 8), poly(176, 330, 228, 330)], { speed: 1.4 }); W(.2); // his sun
  for (const [a, l] of [[-.5, 22], [-.25, 32], [0, 36], [.25, 32], [.5, 22]]) P_('pencil', poly(202 + Math.sin(a) * 14, 338, 202 + Math.sin(a) * (14 + l), 338 + Math.cos(a) * l), { w: 1.3, speed: 2 });
  W(2.6);
  // and the page stays open until you turn it. after a beat the corner of the page lifts a little: a tap, or a swipe, and it turns. or it turns itself, in a while
  const lift = { L: 0 }; let lg = null; PROP(() => corner(lg, lift), { z: 'over' });
  lg = GATE({ id: 'leave', kind: 'mark', targets: [{ id: 'page', box: [0, 0, 390, 780] }], pen: false, taps: true, aside: null, aside2: null, arrow: false, timeout: 20, waitMusic: null, settle: 0,
    auto(g, res) { res.hits = ['page']; res.target = 'page'; res.path = []; },
    then() { END_CHAPTER({ wait: 0 }); } }); // (straight over: from the lifted corner, no pause)
}
})();
