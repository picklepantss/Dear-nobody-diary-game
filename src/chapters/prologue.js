// the prologue. STUB: this proves the engine (a cross-out gate, a reaction by the kind of mark, a kept stroke, a flight, the corner).
// the real chapter (P01-P26, design/game-bible.md D3) replaces it.
CHAPTER('prologue', { title: 'friday', build() {
  TXT('dear diary,', 64, 113, 30, { mute: 1 }); W(.6); S('red', poly(60, 106, 176, 101, 64, 110, 178, 105), pg({ speed: 2.6, gap: .1, wob: .8 })); W(.4); // no.
  SAY('p01', ['dear nobody,'], 60, 147, 40); W(.5);
  SAY('p04', null, 62, 210, 24); W(.4);
  MUSIC('draw'); DRAW_BEA(292, 704, 1.22, {}, { wake: true }); MUSIC('alive');
  SAY('p05', null, 64, 242, 24); W(2.4);
  SAY('p08', null, 62, 306, 23); W(.5);
  const word = TXT('beanpole.', 96, 392, 34, { mute: 1 }); W(.8); MUSIC('cut');
  WRITE('you do it. cross it out.', 62, 434, 23);
  GATE({ id: 'beanpole', kind: 'cross', targets: [{ id: 'word', text: word }], penAt: [288, 652], save: 'prologueStroke',
    react: { cross: ['p10', null, 220, 392, 24], tick: ['p10t', null, 62, 466, 23], timeout: ['p10x', null, 62, 466, 23], _: ['p10', null, 220, 392, 24] },
    then(res) { SET('prologueMark', res.kind); W(.8); MUSIC('calm');
      FLY(); // her drawing takes the pen, draws herself wings and goes
      WRITE('i did NOT draw that.', 40, 690, 24, { col: RED, tilt: -.02 }); W(1);
      CORNER(cornerText()); END_CHAPTER(); } });
} });
