// A chapter of its own for the test tools: a page of each toy (RUB, PEEL, LIFT a corner, LIFT a drawn flap), one after another.
// Run in the page before it opens: node tools/play.js --extra tools/toys-chapter.js --ch toys [--route none]. Not part of the game.
CHAPTER('toys', { title: 'toys (a test)', tally: false, build() {
  const P = [[150, 430, 156, 422, 162, 430], [156, 422, 156, 414], [190, 470, 196, 462, 202, 470], [196, 462, 196, 454], [228, 440, 234, 432, 240, 440], [234, 432, 234, 424]];
  WRITE('something walked here.', 62, 146, 23); W(.5);
  RUB([110, 380, 310, 520], { id: 'prints', reveal: P, then() { W(.6); TURN(); peel(); } });
  function peel() { WRITE('under the note.', 62, 146, 23); const pc = PIECE({ x: 90, y: 330, w: 230, h: 170, rot: -.04, col: '#f2dc6b', lines: [['LOST: one lizard', 18, 40, 20, 'print']] }); W(.4);
    PEEL(pc, { id: 'note', under: ctx => { ctx.fillStyle = INK; ctx.font = '20px ' + FONT; ctx.fillText('(here)', 250, 480); }, then() { W(.6); TURN(); corner(); } }); }
  function corner() { WRITE('what is on the next page?', 62, 146, 23); W(.3);
    LIFT('br', { id: 'corner', under: ctx => { ctx.fillStyle = INK; ctx.font = '20px ' + FONT; ctx.fillText('sun', 330, 760); }, then() { W(.6); TURN(); shoe(); } }); }
  function shoe() { const S0 = [150, 470, 250, 470, 262, 440, 220, 430, 200, 400, 160, 402, 150, 470]; S('ink', S0, pg({ wob: 0 })); W(.3);
    LIFT({ poly: S0, hinge: [150, 470, 250, 470] }, { id: 'shoe', under: ctx => { ctx.fillStyle = INK; ctx.font = '20px ' + FONT; ctx.fillText('a cricket', 168, 455); }, then() { W(.6); END_CHAPTER(); } }); }
} });
