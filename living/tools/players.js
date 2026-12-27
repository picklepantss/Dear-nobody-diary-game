// Pretend people, for testing. They hold the light with real pointer events, each in their own way:
//   idle     opens it and never touches it
//   good     mostly shines it where something is happening
//   curious  looks at everything
//   mouse    has a mouse, not a finger
//   still    holds it in one place and leaves it there
//   tapper   taps everywhere
//   wild     waves it about
// The other tools here put this file into the page and call PLAYER(who, seconds) before every frame.
var _p = { x: 195, y: 500, tx: 195, ty: 500, next: 0, down: false, sp: 700, n: 0 }, _r = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
function _ev(type, x, y, kind) { canvas.dispatchEvent(new PointerEvent(type, { clientX: x * V.k, clientY: y * V.k, pointerType: kind || 'touch', bubbles: true, cancelable: true })); }
function PLAYER(who, t) {
  const p = _p, S = G.scene, dt = 1 / 60; if (!S || who === 'idle') return; const f = S.focus ? S.focus() : null, any = () => [30 + _r() * (V.w - 60), 60 + _r() * (V.h - 90)]; let press = true, sp = 800;
  if (who === 'curious' || who === 'good') { if (t > p.next) { const q = Hand.want && !Hand.flat && _r() < .8 ? [Hand.tx, Hand.ty] : f && _r() < (who === 'good' ? .82 : .5) ? f : any(); p.tx = q[0] + (_r() - .5) * 50; p.ty = q[1] + 50 + (_r() - .5) * 50; if (!Number.isFinite(p.tx + p.ty)) { p.tx = 195; p.ty = 400; } p.next = t + .4 + _r() * 1.5; p.lift = _r() < .18; p.sp = 500 + _r() * 900; } press = !p.lift; sp = p.sp; }
  else if (who === 'wild') { p.tx = V.w / 2 + Math.sin(t * 5) * V.w * .48; p.ty = V.h / 2 + Math.sin(t * 3.3) * V.h * .45; sp = 5000; }
  else if (who === 'still') { p.tx = V.w / 2; p.ty = V.h * .7; }
  else if (who === 'tapper') { p.tx = 40 + _r() * (V.w - 80); p.ty = 80 + _r() * (V.h - 120); if (Math.floor(t * 5) !== p.n) { p.n = Math.floor(t * 5); _ev('pointerdown', p.tx, p.ty); _ev('pointerup', p.tx, p.ty); } return; }
  else if (who === 'mouse') { if (t > p.next) { const q = f && _r() < .7 ? f : any(); p.tx = q[0]; p.ty = q[1]; p.next = t + .3 + _r() * 1.6; } }
  const d = Math.hypot(p.tx - p.x, p.ty - p.y), m = Math.min(d, sp * dt); if (d > .5) { p.x += (p.tx - p.x) / d * m; p.y += (p.ty - p.y) / d * m; }
  if (who === 'mouse') { if (d > .5) _ev('pointermove', p.x, p.y, 'mouse'); if (_r() < .004) { _ev('pointerdown', p.x, p.y, 'mouse'); _ev('pointerup', p.x, p.y, 'mouse'); } return; }
  if (press && !p.down) { p.down = true; _ev('pointerdown', p.x, p.y); } else if (!press && p.down) { p.down = false; _ev('pointerup', p.x, p.y); } else if (p.down && d > .5) _ev('pointermove', p.x, p.y);
}
if (typeof module !== 'undefined') module.exports = ['idle', 'good', 'curious', 'mouse', 'still', 'tapper', 'wild'];
