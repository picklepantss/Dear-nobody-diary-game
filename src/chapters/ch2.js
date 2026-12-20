// chapter 2, sunday. STUB: a route gate through places on a map, a variant line from where you went first, the tally still there, the end.
// the real chapter (C201-C212) replaces it.
CHAPTER('ch2', { title: 'sunday', days: 7, build() {
  SAY('c202', null, 60, 114, 26); W(.3); MUSIC('tues');
  const places = [{ id: 'chip', at: [112, 262, 30], name: 'chip shop' }, { id: 'canal', at: [282, 352, 30], name: 'canal' }, { id: 'deans', at: [140, 470, 30], name: "dean's (?)" }];
  for (const p of places) { S('ink', arc(p.at[0], p.at[1], 26, 19, -80, 285), pg({ speed: 1.4, gap: .2 })); WRITE(p.name, p.at[0] - 30, p.at[1] + 44, 20); }
  DRAW_BEA(330, 716, .9, { look: [-1, -.4], armR: [-.2, .4] }, { sp: 4.2, gp: .15 });
  ACT((q, t, w) => { q.look = [-1, -.3 + .2 * Math.sin(t)]; }); // she looks at the map
  W(.3); WRITE('where do we look first?', 62, 594, 23); MUSIC('blank');
  GATE({ id: 'route', kind: 'route', places, targets: [{ id: 'map', box: [50, 200, 380, 560] }], penAt: [96, 660], aside: 'go on.',
    react: { _: res => SAY(...VAR(res.places[0] === 'chip' ? 1 : 0, { 1: ['c211', null, 62, 626, 23], _: ['c210', null, 62, 626, 23] })) },
    then(res) { SET('routePlaces', res.places); if (res.strays && ONCE('worse')) SAY('c212', null, 62, 658, 23); W(.6); MUSIC('fin2'); W(2);
      END_CHAPTER(); } }); // the last chapter there is: she closes the book
} });
