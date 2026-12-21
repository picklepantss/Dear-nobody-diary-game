// the prologue. friday, the last day before february break (design/game-bible.md, part D3: P01-P26). laid out by the rulebook (its appendix): seven pages.
// P1 dear nobody, and her, small. P2 beanpole (the gate: any mark on it; no asides), crumpled. P3 the wrong boy. P4 the wings, a page to themselves.
// P5 otis and the lizard; dean walks past. P6 february break, maine, pamela (boxed in). P7 she draws gary, big, and he goes to live in the margin. i said ok.
(() => {
const strikeBox = (x0, x1, y, hard) => hard ? poly(x0, y + 1, x1, y - 3, x0 + 6, y + 4, x1 - 2, y) : poly(x0, y, x1, y - 2);
const strike = (it, o) => { const w = measure(it.s, it.size); return strikeBox(it.x - 4, it.x + w + 4, it.y - it.size * .28, o && o.hard); };
const P_ = (pen, pts, o) => S(pen, pts, pg(Object.assign({ gap: .05, speed: 3 }, o || {})));
// time-squash whatever was just drawn (since item n0, which started at b) by K
const squash = (n0, b, K) => { for (const it of TL.slice(n0)) { it.t0 = b + (it.t0 - b) * K; it.dur *= K; } TEND = b + (TEND - b) * K; };
// pamela, sitting on the line at (x, y), looking straight at you: round, very still, very round eyes. one line, no fill. she has killed before
function CAT(x, y, s, o) { const I = (P, q) => P_('ink', P.map((v, i) => i % 2 ? y + v * s : x + v * s), Object.assign({ wob: .9, speed: 1.4 }, o, q)), F = (P, q) => I(P, Object.assign({ w: .65 }, q));
  I(join(bez(-13, -30, -20, -18, -21, -6, -17, 0, 10), poly(-17, 0, 17, 0), bez(17, 0, 21, -6, 20, -18, 13, -30, 10)));
  I(smooth([-15, -34, -17, -50, -8, -44, 0, -46, 8, -44, 17, -50, 15, -34, 13, -27, 0, -24, -13, -27], true));
  F(arc(-6, -36, 3.4, 3.4, 0, 360, 12)); F(arc(6, -36, 3.4, 3.4, 0, 360, 12)); P_('fill', [x - 6 * s, y - 35.6 * s, x - 6 * s + .4, y - 35.6 * s], { w: 1.4, wob: 0, speed: 1 }); P_('fill', [x + 6 * s, y - 35.6 * s, x + 6 * s + .4, y - 35.6 * s], { w: 1.4, wob: 0, speed: 1 }); // the eyes. round. not blinking
  F(poly(-1.5, -30.5, 1.5, -30.5, 0, -29, -1.5, -30.5)); F(poly(-12, -31, -24, -33)); F(poly(-12, -29.5, -24, -28)); F(poly(12, -31, 24, -33)); F(poly(12, -29.5, 24, -28));
  F(poly(-5, -14, -5, 0)); F(poly(5, -14, 5, 0)); F(arc(-7, 0, 4, 2.4, 180, 360, 6)); F(arc(7, 0, 4, 2.4, 180, 360, 6));
  I(bez(17, -3, 34, -2, 38, 14, 28, 22, 12), { w: .9 }); }
// dean: a hood and two eyebrows (the rulebook: that's all he is). feet at 0, about 130 tall at 1, facing left. ph, st: his walk
function deanParts(ph, st) { const out = [], A = (id, P, e) => out.push(Object.assign({ id: 36000 + id, P }, e)), PAP = { fill: PAPER }, BLK = { fill: INK };
  [[-1, 0], [1, Math.PI]].forEach(([sg, p0], i) => { const fx = -2 + sg * 0 + 7 * Math.sin(ph + p0) * st, fy = -4 * Math.max(0, Math.cos(ph + p0)) * st; // feet take turns
    A(1 + i * 2, sleeve(line(sg * 4, -48, fx, fy - 6), 3.4), BLK); A(2 + i * 2, smooth(poly(fx + 4, fy - 6, fx + 4, fy + 1, fx - 12, fy + 1, fx - 11, fy - 3, fx - 3, fy - 7), true), PAP); });
  A(10, join(bez(-14, -98, -17, -84, -17, -64, -15, -46, 10), line(-15, -46, 15, -46), bez(15, -46, 17, -64, 17, -84, 13, -98, 10), bez(13, -98, 6, -101, -6, -101, -14, -98, 6)), PAP); // the hoodie
  A(11, bez(-11, -62, -4, -59, 4, -59, 11, -62, 6), { pen: 'fine' }); A(12, line(-5, -98, -6, -86), { pen: 'fine', w: .8 }); A(13, line(1, -98, 0, -87), { pen: 'fine', w: .8 }); // the pocket, the strings
  A(14, join(bez(-3, -96, -24, -98, -26, -126, -10, -137, 12), bez(-10, -137, 6, -144, 20, -132, 17, -112, 12), bez(17, -112, 16, -102, 10, -97, 4, -96, 8)), PAP); // the hood, up
  A(15, smooth(poly(-17, -118, -16, -128, -8, -132, 0, -126, 0, -112, -4, -104, -13, -105), true), PAP); // his face, in it
  A(16, poly(-15.5, -121, -9.5, -119.2, -9.5, -117.4, -15.5, -118.8), BLK); A(17, poly(-7, -118.8, -1.4, -121.2, -1.2, -119, -7, -117.2), BLK); // two eyebrows
  return out; }
const GT = (() => { const A = [-27, -2.6, -35, -1.6, -42, -2.4, -48, -6, -50, -12, -46, -17, -40, -17, -37, -13, -39, -9.5, -42, -10.5], B = [-27, 2.6, -36, 3, -45, 1.4, -52, -4, -54.5, -12, -51, -19, -44, -22, -37, -20, -33.5, -14.5, -35.5, -8.5, -40, -6.5, -42, -10.5];
  const m = P => { const q = []; for (let i = 0; i < P.length; i += 2) q.push(-24 + P[i + 1] * 1.1, -58 - (P[i] + 27) * 1.1); return q; }; return [{ id: 36050, P: smooth(m(A)), w: .8 }, { id: 36051, P: smooth(m(B)), w: .8 }]; })(); // gary's tail, hanging out of the bottom of the backpack (otis's own units)
const OTIS0 = { arm: 'idle', mouth: 'smile', brow: 'none', look: [0, 0], arms: null, step: 0, blink: 0 };

CHAPTER('prologue', { title: 'friday', build() {
  // ---------- P1: dear nobody ----------
  TXT('dear diary,', 64, 113, 30, { mute: 1 }); W(.6);
  S('red', poly(60, 106, 176, 101, 64, 110, 178, 105), pg({ speed: 2.6, gap: .1, wob: .8 })); W(.5); // the diary's own red pen. no.
  SAY('p01', ['dear nobody,'], 60, 147, 40); W(.7);
  MUSIC('prologue');
  SAY('p02', ['mom gave me this on day one.', '"because you hold things in."'], 62, 210, 23); W(.5);
  SAY('p03', ["it's day eleven."], 62, 274, 23); W(.6);
  SAY('p04', ['so. this is me holding things out.'], 62, 338, 23); W(.8);
  DRAW_BEA(300, 466, .47, { look: [-.3, .3], head: .04 }, { wake: true, sp: 2.6, gp: .4 }); // 100 tall, two lines under the words. she always draws herself small
  W(.9); const t5 = TEND, t6 = TEND; SPEAK('p06'); W(1.1); // (p05, "that's me.", is cut for time: p06 stands alone)
  ACT((q, t) => {
    const k5 = t - t5; if (k5 > 0 && t < t6) { q.look = [.15, .1]; q.mouth = 0; } // that's me. (at you)
    const k6 = t - t6; if (k6 > 0 && k6 < 2.4) { const e = sm(k6, .15, .45) * (1 - sm(k6, 1.6, 2.1)); q.y = -5 * e; q.fL = [0, 0, .7 * e]; q.fR = [0, 0, .7 * e]; q.armL = lerpA(q.armL, [-.04, 0], e); q.armR = lerpA(q.armR, [0, .04], e); q.head = -.06 * e; q.look = [.15, .1]; } // taller. in real life
  });
  TURN(); page2();
} });

// ---------- P2: beanpole ----------
function page2() {
  MUSIC('prologue');
  const t8 = TEND; SAY('p08', ['first day, a boy behind me said it.'], 62, 114, 23); W(1.1);
  DRAW_BEA(318, 498, .47, { look: [-1, .35], head: .07 }, { sp: 3, gp: .3 }); W(.4); // little her, beside where it'll go. she doesn't look at it
  MUSIC(null); W(.4); // the music goes out before the word
  const BY = 402, bp = MARK('beanpole', 62, BY, 1.72, { seed: 3, cps: 5 }), BX1 = 62 + bp.w; // heavy, alone, mid-page. slower than her pen
  const tBp = TEND; W(1.2);
  SPEAK('p09'); W(1.2);
  ACT((q, t) => { if (t > t8 && t < tBp + 4) { q.look = [-1, .35]; q.head = .07; q.mouth = 0; q.lean = .01; } }); // she doesn't look at it, or you, for this bit
  GATE({ id: 'beanpole', kind: 'cross', targets: [{ id: 'word', box: [58, BY - 22, BX1 + 4, BY + 6] }], penAt: [214, 560], aside: null, aside2: null, arrow: false, timeout: 8, save: 'prologueStroke', waitMusic: null, // the music is out on purpose: it stays out while she waits
    auto(g, res) { SAY('p10x', ["fine. i'll do it."], 62, 466, 22); W(.3); // no self-pity
      const P = strikeBox(58, BX1 + 4, BY - 7, true); S('ink', P, pg({ speed: 1.3, gap: .1, wob: 1.6 })); W(.3);
      res.hits = ['word']; res.target = 'word'; res.path = [P.map(v => Math.round(v))]; },
    react: {
      cross: ['p10', ['thanks.'], 62, 466, 19, { col: GRAPHITE }], _: ['p10', ['thanks.'], 62, 466, 19, { col: GRAPHITE }],
      timeout: () => {} },
    then(res) { SET('prologueMark', res.kind); W(2); TURN({ crumple: 1 }); page3(); } }); // the one page she wants gone
}

// ---------- P3: the wrong boy ----------
function page3() {
  MUSIC('prologue');
  SAY('p11', ['new plan. if i say it first,', "it's not an insult. it's a brand."], 62, 114, 23); W(.5);
  SAY('p12', ['so at lunch i walked up and said', ['"yeah. beanpole. that\'s me."', 64, 210]], 62, 178, 23); W(1.5); // a full beat
  SAY('p13', ['it was the wrong boy.'], 62, 274, 23); W(.4);
  const OX = 150, OY = 498, OS = .71; // otis, 100 tall, right under the words: he arrives here. (she's the beanpole; he comes up to her shoulder)
  const ot = drawIn(parts('otisP3', () => otisParts(Object.assign({}, OTIS0, { flip: -1, mouth: 'flat' }))), (x, y) => [OX - OS * x, OY + OS * y], { speed: 2.6, gap: .03, min: .03, sc: OS });
  const tOt = TEND; ot.forEach(it => { it.off = tOt; }); W(1.2);
  SAY('p14', ['he said "ok."'], 62, 338, 23); // and straight on: no pause
  SAY('p15', [["that's it. just ok.", 64 + measure('he said "ok." ', 23) + 6, 338]], 62, 338, 23); W(.8); // the moment the name stops hurting
  const tOk = LN('he said "ok."');
  PROP(boil => { if (T < tOt) return; const o = T - tOk, st = Object.assign({}, OTIS0, { mouth: 'flat' }); if (o > 0 && o < 2.2) { st.arm = 'shrug'; st.brow = 'up'; } if (o > 3.4) st.mouth = 'smile';
    st.blink = ((T + 1.3) % 3.1) < .11 ? 1 : 0; drawParts(parts('otis3' + st.arm + st.mouth + st.brow + st.blink, () => otisParts(st)), OX, OY, OS, -1, boil); });
  W(.8); TURN(); page4();
}

// ---------- P4: the wings (the prologue's page to itself) ----------
const FLYP4 = [[200, 504], [200, 504], [164, 464], [108, 374], [80, 284], [100, 194], [160, 132], [250, 116], [326, 150], [352, 230], [334, 304], [268, 360], [196, 374], [136, 424], [128, 500], [160, 544], [200, 544]];
function page4() {
  MUSIC(null); W(.6);
  DRAW_BEA(200, 626, 1.42, { look: [.15, .1] }, { sp: 2.6, gp: .7, wob: 1 }); // she draws herself big, in silence (about five seconds)
  W(.8);
  FLY({ land: 1, path: FLYP4, dur: 8.6 }); // ★ her drawing takes the pen, draws herself wings, and goes once round the whole page. (the wings bring their own music)
  TXT('i did NOT draw that.', 62, 690, 24, { col: RED, mute: 1, tilt: -.02 }); W(1.1);
  const tHuh = TEND; SPEAK('p16'); W(1.8);
  ACT(() => {}, (q, t) => { const h = t - tHuh; if (h > -.6) { q.look = [-.4, -1]; q.head = -.07; if (h > .15) { q.mouth = 2; q.hip = bounce(h - .15, 8, 2.5) * Math.max(0, 1 - (h - .15) * .8); } } }); // huh. (the loop. she's not displeased)
  TURN(); page5();
}

// ---------- P5: otis and the lizard. dean ----------
function page5() {
  MUSIC('prologue');
  SAY('p17', ['his name is otis. he has a lizard', 'in his backpack.'], 62, 114, 23); W(.3);
  const OX = 300, OY = 530, OS = .71;
  const ot = drawIn(parts('otisP5', () => otisParts(Object.assign({}, OTIS0))), (x, y) => [OX + OS * x, OY + OS * y], { speed: 3, gap: .03, min: .03, sc: OS }); W(.1);
  const tl = drawIn(parts('gtail', () => GT.map(e => Object.assign({ pen: 'ink' }, e))), (x, y) => [OX + OS * x, OY + OS * y], { speed: 1.4, sc: OS }); // and his tail, out of the bottom of it
  const tOt = TEND; ot.concat(tl).forEach(it => { it.off = tOt; }); W(.6);
  SAY('p18', ['i did not ask about the lizard.'], 62, 210, 23); W(1);
  const one = TXT('i asked one question', 64, 274, 23, { mute: 1 }); W(.35); S('ink', strike(one), pg({ speed: 1.6, gap: .1, wob: 1 })); W(.3);
  const tAsk = TEND; SAY('p19', ['...i asked eleven questions.'], 62, 306, 23); W(.3);
  // the eleven, down the bottom of the page: tiny, numbered, fast. three got an answer, in his caps. the rest just got a "?"
  const nq = TL.length, bq = TEND, QX = 230, QY = 590, QL = 15, QS = [['does he bite —', 'NO.'], 0, 0, ['middle name? —', 'GARY.'], 0, 0, 0, 0, ['can i hold him —', 'LATER.'], 0, 0];
  QS.forEach((q, i) => { const y = QY + i * QL, s = (i + 1) + '. ' + (q ? q[0] : '?'); WRITE(s, QX, y, 14, { cps: 46, col: LEAD });
    if (q) MARK(q[1], QX + measure(s, 14) + 5, y + 1, .5, { pen: 'otis', slant: 0, wob: .25, cps: 16 }); });
  squash(nq, bq, .55); W(.4);
  // dean: in along otis's line, from behind him (the left). he stops. "still got him then." the tail goes in. otis's face does nothing. dean walks on past him and off the edge
  const tD = TEND, DS = .78, X0 = -70, XS = 228, X1 = 440, tStop = tD + 2.6, tBub = tStop + .5, tTail = tBub + 1.1, tGo = tBub + 2.6, tOff = tGo + 2.4; W(tOff - tD + .4);
  const dx = t => t < tStop ? lerp(X0, XS, sm(t, tD, tStop) * .25 + (t - tD) / (tStop - tD) * .75) : t < tGo ? XS : lerp(XS, X1, Math.min(1, (t - tGo) / (tOff - tGo)));
  const BUB = { x: 36, y: 416, w: 178, h: 40, s: 'still got him then.', tip: [212, 470] };
  PROP(boil => { if (T < tD || T > tOff + .2) return; const x = dx(T), d = Math.abs(x - X0), walking = (T < tStop || T > tGo) ? 1 : 0; drawParts(partsNow(deanParts(d / 9, walking)), x, OY, DS, -1, boil); }); // (from behind him, facing his way)
  PROP(boil => { if (T < tOt) return; const st = Object.assign({}, OTIS0), a = T - tAsk; if (a > .3 && a < 3) { st.mouth = Math.floor(a * 5) % 2 ? 'laugh' : 'grin'; st.brow = 'up'; st.arm = 'talk'; } // somebody asked about the lizard. finally
      if (T > tD + 1) { st.mouth = 'flat'; st.brow = 'none'; st.arm = 'idle'; st.look = [0, 0]; } // nothing. his face does nothing
      st.blink = ((T + 1.3) % 3.1) < .11 ? 1 : 0; drawParts(parts('otis5' + st.arm + st.mouth + st.brow + st.blink, () => otisParts(st)), OX, OY, OS, 1, boil);
      const k = sm(T, tTail, tTail + .9); if (k < 1) { ctx.save(); ctx.translate(OX, OY); ctx.scale(OS, OS); ctx.beginPath(); ctx.rect(-70, -56.5, 70, 80); ctx.clip(); ctx.translate(0, -52 * k); drawParts(parts('gtail', () => GT.map(e => Object.assign({ pen: 'ink' }, e))), 0, 0, 1, 1, boil); ctx.restore(); } // slides back in
      if (T > tBub && T < tGo + .6) drawBub(BUB, 9, boil, tBub); }, { z: 'over' });
  { const te = TEND; TEND = tStop + .2; // when he stops, her pen points him out: him. the beanpole boy
    P_('pencil', smooth([150, 594, 170, 578, 196, 560, 212, 546]), { speed: 1.8, wob: 1, w: 1.1 }); P_('pencil', poly(200, 548, 213, 545, 209, 558), { speed: 1.8, wob: .8, w: 1.1 });
    WRITE("(that's him.", 62, 616, 19, { col: GRAPHITE, cps: 18 }); WRITE('first-day one.)', 66, 640, 19, { col: GRAPHITE, cps: 18 }); TEND = Math.max(te, TEND); }
  WRITE("otis didn't say anything.", 62, 370, 23); W(.8);
  TURN(); page6();
}

// ---------- P6: february break. maine. pamela ----------
function page6() {
  MUSIC('prologue');
  SAY('p20', ["otis has to go to his nana's in maine"], 62, 210, 23); W(.1);
  const mx = 62 + measure("otis has to go to his nana's in ", 23) + measure('maine', 23) / 2;
  P_('pencil', smooth([mx, 190, mx - 6, 160, mx - 30, 128, mx - 62, 96, mx - 84, 58]), { speed: 1.4, wob: 1.2, w: 1.2 }); P_('pencil', poly(mx - 90, 72, mx - 84, 57, mx - 70, 66), { speed: 1.4, wob: .8, w: 1.2 }); // ↑ off the top of the page
  WRITE('maine (far)', mx - 96 - measure('maine (far)', 19), 82, 19, { col: GRAPHITE, cps: 16 }); W(.2);
  W(.4);
  SAY('p21', ['his nana has a cat named pamela.'], 62, 338, 23); W(.3);
  CAT(290, 530, 1.6); W(.3); // on the line. round. very still
  SAY('p22', ['pamela has killed before.'], 62, 402, 23); W(1);
  P_('ink', poly(244, 436, 342, 434, 344, 534, 242, 536, 244, 434), { speed: 1.5, wob: 1 }); W(.2); // a box round her
  WRITE('(in maine)', 252, 562, 19, { cps: 12 }); W(.6);
  P_('ink', poly(242, 433, 345, 431, 347, 537, 240, 539, 243, 430), { speed: 1.9, wob: 1.4, w: 1.15 }); W(1.1); // and again. harder
  TURN(); page7();
}

// ---------- P7: gary. i said ok. ----------
function page7() {
  MUSIC('prologue');
  LIZARD.shy(); // in the prologue he only edges toward a finger. he can't reach you till saturday
  WRITE("so he asked if i'd mind gary.", 62, 114, 23); W(.6);
  SAY('p23', ["he said i'm the only person he trusts."], 62, 146, 23); W(.7);
  SAY('p24', ["he's known me eleven days."], 62, 178, 23); W(1.4);
  NOSKIP(() => { // the first time you see him: big, in the middle of the page, drawn slowly. she stops and looks at him. he blinks (a slow one). ...he does that.
    LIZARD.draw({ x: 232, y: 330, a: Math.PI * 1.02, scale: 2.2, speed: .7, stay: true, blink: 2.2 }); W(1.5); SPEAK('p25'); W(1.4);
    LIZARD.path([[232, 330], [176, 340], [118, 372], [74, 400], [52, 404], [47, 406]], 2.2, { ease: true, scaleTo: 1.4 }); W(1.5); LIZARD.home(406); W(.8); }); // and off to the margin, getting smaller (not small: 1.4): that's where he lives now
  MUSIC(null); SAY('p26', ['i said ok.'], 62, 498, 23); W(2.5); // under where he was. her own hand, swallowed: the music going out does the work
  CORNER(cornerText()); END_CHAPTER();
}
})();
