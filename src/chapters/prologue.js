// the prologue. friday, the last day before february break (design/game-bible.md, part D3: P01-P26).
// page 1: dear nobody, day eleven, her, beanpole (the gate: cross it out). page 2: the wrong boy, ok., the wings, otis and the lizard.
// page 3: dean, february break, pamela, trust. she draws gary in the margin and he blinks. i said ok.
(() => {
const strike = (it, o) => { const w = measure(it.s, it.size), x0 = it.x - 4, x1 = it.x + w + 4, y = it.y - it.size * .28; o = o || {};
  return o.hard ? poly(x0, y + 1, x1, y - 3, x0 + 6, y + 4, x1 - 2, y) : poly(x0, y, x1, y - 2); };
const OKB = { x: 300, y: 504, w: 62, h: 36, s: 'ok.', tip: [318, 556] };
const FLYP4 = [[222, 600], [222, 600], [186, 616], [134, 640], [80, 616], [50, 536], [44, 420], [58, 300], [104, 200], [190, 156], [282, 166], [342, 232], [356, 318], [330, 382], [262, 408], [176, 412], [120, 448], [118, 530], [140, 596], [180, 622], [214, 622], [230, 618], [230, 618]]; // the loop: low, round the page, back in to land where she stood

CHAPTER('prologue', { title: 'friday', build() {
  // ---------- page 1: dear nobody ----------
  TXT('dear diary,', 64, 113, 30, { mute: 1 }); W(.6);
  S('red', poly(60, 106, 176, 101, 64, 110, 178, 105), pg({ speed: 2.6, gap: .1, wob: .8 })); W(.5); // the diary's own red pen. no.
  SAY('p01', ['dear nobody,'], 60, 147, 40); W(.7);
  MUSIC('prologue');
  SAY('p02', ['mom gave me this on day one.', '"because you hold things in."'], 62, 178, 23); W(.5);
  SAY('p03', ["it's day eleven."], 62, 242, 23); W(.6);
  SAY('p04', ['so. this is me holding things out.'], 62, 274, 23); W(.8);
  DRAW_BEA(344, 530, .52, { look: [-.3, .3], head: .04 }, { wake: true, sp: 2.1, gp: .4 }); // small. she always draws herself small
  W(2.3); const t5 = TEND; SPEAK('p05'); W(.4); const t6 = TEND; SPEAK('p06'); W(.9);
  WRITE('pens: black (everything).', 58, 700, 15, { col: GRAPHITE, cps: 22 }); W(.15);
  WRITE('blue (water only).', 88, 718, 15, { col: BLUE, cps: 22 }); W(.15); // tried out in the blue
  WRITE('nobody needs a green.', 70, 736, 15, { col: GRAPHITE, cps: 22 }); W(.9);
  WRITE('new town. new school.', 62, 338, 23); W(.1);
  SAY('p07', [['mom says', 62 + measure('new town. new school. ', 23) + 6, 338], ['"fresh start" like it\'s a prize.', 64, 370]], 62, 338, 23); W(.9);
  const t8 = TEND; SAY('p08', ['first day, a boy behind me said it.'], 62, 402, 23); W(1.1);
  MUSIC(null); W(.4); // the music goes out before the word
  const bp = TXT('beanpole', 64, 466, 34, { mute: 1, cps: 6 }); W(.1); TXT('beanpole', 64.8, 466.5, 34, { mute: 1, cps: 11 }).seed = bp.seed; // and again, harder, over the same letters
  const tBp = TEND; W(1.2);
  SPEAK('p09'); W(3);
  ACT((q, t) => {
    const k5 = t - t5; if (k5 > 0 && t < t6) { q.look = [.15, .1]; q.mouth = 0; } // that's me. (at you)
    const k6 = t - t6; if (k6 > 0 && k6 < 2.4) { const e = sm(k6, .15, .45) * (1 - sm(k6, 1.6, 2.1)); q.y = -5 * e; q.fL = [0, 0, .7 * e]; q.fR = [0, 0, .7 * e]; q.armL = lerpA(q.armL, [-.04, 0], e); q.armR = lerpA(q.armR, [0, .04], e); q.head = -.06 * e; q.look = [.15, .1]; } // taller. in real life
    if (t > t8 && t < tBp + 4) { q.look = [-1, .35]; q.head = .07; q.mouth = 0; q.lean = .01; } // she doesn't look at you for this bit
  });
  GATE({ id: 'beanpole', kind: 'cross', targets: [{ id: 'word', text: bp }], penAt: [196, 592], aside: '(you do it.)', aside2: '(cross it out.)', save: 'prologueStroke', waitMusic: null, // the music is out on purpose: it stays out while she waits
    auto(g, res) { SAY('p10x', ["fine. i'll do it."], 62, 530, 22); W(.3); // no self-pity
      const P = strike(bp, { hard: 1 }); S('ink', P, pg({ speed: 1.3, gap: .1, wob: 1.6 })); W(.3);
      res.hits = ['word']; res.target = 'word'; res.path = [P.map(v => Math.round(v))]; },
    react: {
      cross: ['p10', ['thanks.'], 248, 498, 22, { col: GRAPHITE }], _: ['p10', ['thanks.'], 248, 498, 22, { col: GRAPHITE }],
      tick: () => { SAY('p10t', ['you ticked it.', "like it's correct?"], 62, 530, 22); W(.6); S('ink', strike(bp, { hard: 1 }), pg({ speed: 1.5, gap: .1, wob: 1.4 })); W(.4); }, // once only
      timeout: () => {} },
    then(res) { SET('prologueMark', res.kind); W(2); TURN(); page2(); } });
} });

// ---------- page 2: the wrong boy ----------
function page2() {
  const A = { x: 230, y: GY, s: 1.12 }, OT = 322;
  MUSIC('prologue');
  DRAW_BEA(A.x, A.y, A.s, { x: -100, lean: -.03, head: -.07, look: [.3, -.2], mouth: 2 }, { sp: 4.6, gp: .08, wob: .9, min: .02 }); W(.3); // quick and sure: she has drawn herself a hundred times
  SAY('p11', ['new plan. if i say it first,', "it's not an insult. it's a brand."], 62, 114, 23); W(.3);
  const ot = drawIn(parts('otisdrawn', () => otisParts({ flip: -1, arm: 'idle', mouth: 'smile', brow: 'none', look: [0, 0], arms: null, step: 0, blink: 0 })), (x, y) => [OT - A.s * x, GY + A.s * y], { speed: 3.4, gap: .035, min: .03, sc: A.s });
  const tOt = TEND; ot.forEach(it => { it.off = tOt; }); W(.35);
  const tWalk = TEND; SAY('p12', ['so at lunch i walked up and said', ['"yeah. beanpole. that\'s me."', 64, 210]], 62, 178, 23); W(1.5); // a full beat
  SAY('p13', ['it was the wrong boy.'], 62, 242, 23); W(.5);
  const tOk = TEND; W(2.3);
  SAY('p14', ['he said "ok."'], 62, 274, 23); W(.5);
  SAY('p15', [["that's it. just ok.", 64 + measure('he said "ok." ', 23) + 6, 274], ['like it was never a big deal.', 62, 306, .02]], 62, 274, 23); W(.8); // the moment the name stops hurting
  FLY({ land: 1, path: FLYP4, dur: 8.6 }); // (the wings bring their own music, and it stays out after) ★ her drawing takes the pen, draws herself wings, and goes round the whole page
  TXT('i did NOT draw that.', 40, 690, 24, { col: RED, mute: 1, tilt: -.02 }); W(1.1);
  const tHuh = TEND; SPEAK('p16'); W(1.3);
  MUSIC('prologue');
  SAY('p17', ['his name is otis. he has a lizard', 'in his backpack.'], 62, 338, 23); W(.15);
  const lz = drawIn(parts('liz', lizParts), (x, y) => [OT - A.s * (1.45 * (x + 12) - 12), GY + A.s * (1.45 * (y + 98) - 98)], { speed: 1.25, sc: A.s * 1.45 }); W(.15);
  const tLiz = TEND; lz.forEach(it => { it.off = tLiz; }); W(.6);
  const tNot = TEND; SAY('p18', ['i did not ask about the lizard.'], 62, 402, 23); W(1.4);
  const one = TXT('i asked one question', 64, 434, 23, { mute: 1 }); W(.35); S('ink', strike(one), pg({ speed: 1.6, gap: .1, wob: 1 })); W(.3);
  const tAsk = TEND; SAY('p19', ['...i asked eleven questions.'], 62, 466, 23); W(2.6);
  // her, once she's drawn: scheming, then right up to him. (after the flight, ACT's second half: she's landed)
  ACT((q, t) => {
    const w = t - tOt; if (t < tWalk && w > -3) { q.mouth = 2; q.look = [.3, -1]; q.armR = CHIN; q.hip = bounce(t, 2.6, 2); if (t > LN("it's not an insult") + 1.2) { q.armR = [-.38, 1.04]; q.armL = [.44, -.74]; q.head = -.1; q.lean = -.04; q.look = [.3, -.2]; q.hip = 0; } } // scheming. she bobs when she schemes. then, hands on hips: a brand
    const k = t - tWalk; if (k > 0) { q.x = -100 + 100 * sm(k, .2, 1.5); q.mouth = 2; q.look = [1, .5]; q.hip = 0; stride(q, q.x + 100, 100, { S: 50, lift: 10, arms: .5, lean: 1.8 }); if (k >= 1.5) { q.lean = -.07; q.head = -.07; q.armR = SELF; q.armL = [.2, .5]; } } else q.x = -100; // right up to him. hand on heart
    const ye = t - LN('"yeah'); if (ye > .1 && t < tOk + .5) { const e = sm(ye, .1, .4), pat = Math.abs(Math.sin((ye - .3) * 9)) * sm(ye, .3, .4) * (1 - sm(ye, 1.1, 1.5)); q.lean = -.13 * e; q.head = -.17 * e; q.armR = reach(7 + 7 * pat, -141); q.armL = lerpA(q.armL, [.44, -.74], e); q.hip = 0; q.mouth = 2; q.look = [1, .2]; if (ye > .6) q.blink = 1; } // yeah. beanpole. that's me. chin up, pat pat
    const wr = t - LN('it was the wrong'); if (wr > 0 && t < tOk + .5) { q.mouth = 0; q.look = [.15, .1]; q.head = 0; q.lean = 0; q.armR = base(0).armR; q.armL = base(0).armL; } // to you. it was the wrong boy
    const o = t - tOk; if (o > .5) { q.lean = 0; q.head = 0; q.mouth = 0; q.armR = base(0).armR; q.armL = base(0).armL; q.look = [1, .6]; q.hip = 2.5; if (o > 1.4) { q.head = -.11; q.mouth = 3; } if (o > 2.6) { q.mouth = 0; if ((o > 2.7 && o < 2.8) || (o > 2.95 && o < 3.05)) q.blink = 1; } } // ...ok? she had a whole speech
    if (t > LN("that's it. just") + .2) { q.look = [.15, .1]; q.head = 0; } // to you. just ok.
    const bd = t - LN('like it was never'); if (bd > .3 && bd < 2.4) { const e = sm(bd, .3, .6) * (1 - sm(bd, 1.8, 2.4)); q.armR = lerpA(q.armR, [.15, 1.25], e); q.armL = lerpA(q.armL, [-.1, -1.25], e); q.head = .1 * e; q.hip = 2.5 + 2 * e; } // a shrug. no big deal. apparently
  }, (q, t) => { // landed
    const h = t - tHuh; if (h > -.6 && t < tLiz) { q.look = [-.4, -1]; q.head = -.07; if (h > .15) { q.mouth = 2; q.hip = bounce(h - .15, 8, 2.5) * Math.max(0, 1 - (h - .15) * .8); } if (h > 2.6) { q.look = [1, .3]; q.head = 0; } } // huh. (the loop. she's not displeased)
    const l = t - tLiz; if (l > .5) { q.head = .06; q.lean = .05; q.hip = 2; q.look = [1, .3]; q.mouth = 0; } // she is not interested in the lizard
    const n = t - tNot; if (n > .2 && t < tAsk) { const e = sm(n, .2, .5); q.head = -.16; q.lean = -.04; q.blink = 1; q.look = [-.4, -.3]; q.mouth = 0; q.armR = lerpA(q.armR, reach(-1, -134), e); q.armL = lerpA(q.armL, reach(16, -131, 1), e); } // she did not. arms folded. nose up
    const a = t - tAsk; if (a > 0) { const dn = sm(a, 0, .6) * (1 - sm(a, 3.2, 3.8)); q.lean = .09 * dn; q.hip = 9 * dn + bounce(a, 6, 2) * dn; q.head = .1 * dn; q.look = [1, .4]; q.mouth = a < 3.2 ? (Math.floor(a * 7) % 2 ? 3 : 0) : 2; if (dn > .05) { q.armR = lerpA(q.armR, [.75 + Math.sin(a * 5) * .2, 1.5 + Math.sin(a * 5 + 1) * .25], dn); q.armL = lerpA(q.armL, [-.5 - Math.sin(a * 5 + 2) * .15, -1.2], dn); } } // eleven. both hands
  });
  // otis: drawn in, and then alive. he has to look a long way up
  PROP(boil => { if (T < tOt) return; const o = T - tOk, hop = o > .6 && o < 1.2 ? 4 * Math.sin((o - .6) / .6 * Math.PI) : 0, k = T - tWalk, l = T - tLiz, a = T - tAsk;
    const st = { flip: -1, arm: 'idle', mouth: 'smile', brow: 'none', look: [0, 0] };
    if (k > 1.3) { st.look = [1, -1]; st.brow = 'up'; st.mouth = 'flat'; }
    if (o > .6) { st.brow = 'none'; if (o < 2.6) { st.arm = 'shrug'; st.mouth = 'flat'; st.brow = 'up'; } else st.mouth = 'smile'; } // ok.
    if (a > .4) { const go = a < 3.6; st.mouth = go ? (Math.floor(a * 5) % 2 ? 'laugh' : 'grin') : 'grin'; st.brow = 'up'; st.arm = go ? 'talk' : 'idle'; } // somebody asked about the lizard. finally
    const pe = l > 0 ? sm(l, .3, .55) * (1 - sm(l, 1.9, 2.3)) : 0; if (pe > .3) st.look = [-1, -.6]; // he comes up out of the bag for a look round
    const fz = T - M.grab; if (FLCUR && fz > 1.9 && T < M.fly + FLYD + 1.5) { const F = T > M.fly ? flyState(Math.min(T - M.fly, FLYD)).c : [VI.x + 20, VI.y - 150 * A.s], ex = OT - 6 * A.s, ey = GY - 128 * A.s; st.look = [clamp(-(F[0] - ex) / 60, -1, 1), clamp((F[1] - ey) / 60, -1, 1)]; st.brow = 'up'; st.mouth = T > M.fly + .4 ? 'grin' : 'flat'; } // and he watches her go. all the way round
    drawOtis(OT, hop, st, boil, l >= 0 ? 1 + pe : 0);
    if (o > .6 && o < 4.2) drawBub(OKB, 7, boil, tOk + .6);
  });
  TURN(); page3();
}

// ---------- page 3: february break ----------
function page3() {
  MUSIC('prologue');
  WRITE('the beanpole boy (dean) went past', 62, 114, 22); W(.1);
  WRITE('and said "still got him then."', 62, 146, 22); W(.6);
  WRITE("otis didn't say anything.", 62, 178, 22); W(.5);
  WRITE('boys are weird.', 62, 210, 22); W(1.4);
  WRITE('today was the last day before', 62, 274, 22); W(.05);
  WRITE('february break.', 62, 306, 22); W(.3);
  SAY('p20', ["otis has to go to his nana's in maine"], 62, 338, 23); W(.1);
  WRITE('for 9 days. the top part.', 62, 370, 22); W(.25);
  WRITE("it's mostly trees.", 62, 402, 22); W(.7);
  SAY('p21', ['his nana has a cat named pamela.'], 62, 434, 23); W(.5);
  SAY('p22', ['pamela has killed before.'], 62, 466, 23); W(1.4);
  WRITE("so he asked if i'd mind gary.", 62, 530, 23); W(.6);
  SAY('p23', ["he said i'm the only person he trusts."], 62, 562, 23); W(.7);
  SAY('p24', ["he's known me eleven days."], 62, 594, 23); W(1.4);
  NOSKIP(() => { // the first time you see him: big, in the space at the bottom, drawn slowly. she stops and looks at him. he blinks (a slow one). ...he does that.
    LIZARD.draw({ x: 218, y: 700, a: Math.PI, scale: 2.1, speed: .5, stay: true, blink: 2.2 }); W(3); SPEAK('p25'); W(1.4);
    LIZARD.path([[218, 700], [150, 703], [95, 710], [62, 711], [49, 703], [47, 694]], 2.6, { ease: true, scaleTo: 1 }); W(2.8); LIZARD.home(694); W(.8); }); // and off to the margin, getting small: that's where he lives now. (and if your finger comes near, he edges toward it)
  MUSIC(null); SAY('p26', ['i said ok.'], 62, 658, 23); W(2.2); // and the music goes out with it
  CORNER(cornerText()); END_CHAPTER();
}
})();
