// chapter 1, saturday. STUB: a taped sheet, a tick gate (every box), the lid's click and tap, a tally mark, the phone.
// the real chapter (C101-C130) replaces it.
CHAPTER('ch1', { title: 'saturday', days: 8, build() {
  SAY('c101', null, 60, 114, 34); W(.3); BED('hum', 1); BED('crickets', .7); MUSIC('plan');
  const sheet = TAPED({ x: 72, y: 150, w: 248, h: 236, lines: [['GARY. CARE SHEET.', 24, 40, 24], ['EVERY DAY:', 24, 78]],
    boxes: [{ id: 'crickets', x: 26, y: 98, label: '3 CRICKETS' }, { id: 'mist', x: 26, y: 134, label: 'MIST HIM' }, { id: 'lid', x: 26, y: 170, label: 'LID. CLICK.' }] });
  W(.5); SAY('c105', null, 62, 434, 23); W(.2); SOUND('click'); W(.8);
  WRITE('your turn. tick them.', 62, 466, 23);
  GATE({ id: 'care', kind: 'tick', targets: sheet.boxes, need: 'all', penAt: [300, 640], aside: 'go on.', aside2: '(all of them.)',
    react: { tick: ['c124', null, 62, 498, 23], _: ['c126', null, 62, 498, 23] },
    then(res) { SET('careTicks', res.hits.length); W(.4); SOUND('tap'); W(.6); SAY('c116', null, 62, 530, 23); SOUND('click'); W(.8);
      WRITE("mum: how's the lizard? x", 62, 594, 22); W(.3); SOUND('buzz'); W(.9);
      SAY('c129', ['me: fine.'], 62, 626, 22); TALLY(); W(1.6);
      END_CHAPTER(); } });
} });
