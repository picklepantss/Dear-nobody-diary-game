// ---------- 5a. the first one. everything else in this diary she draws in a hurry ----------
// a wood frog, facing left, sitting. the ground is y = 0
function goodFrog(c) { const S = 5200, P2 = (P, s, o) => pen(c, P, S + s, Object.assign({ w: 1.9, wob: .35, over: 0 }, o)), S2 = (P, s, o) => shape(c, P, S + s, Object.assign({ w: 2, wob: .35, neat: 1 }, o)), B = (P, s, o) => black(c, P, S + s, Object.assign({ w: 1.1, wob: .3 }, o)), fine = (x, y, dx, dy, n, gx, gy, s) => { for (let i = 0; i < n; i++) { const k = .7 + .5 * hash(s + i); P2([x + gx * i, y + gy * i, x + gx * i + dx * k, y + gy * i + dy * k], s + i, { w: .95, wob: .2, t0: .3, t1: 0 }); } };
  // the shadow it's sitting in
  fine(-96, 5, 26, 5, 15, 13, .4, 900);
  // body
  S2(join(bez(-119, -106, -116, -122, -100, -134, -88, -139), bez(-88, -139, -78, -146, -64, -142, -58, -132), bez(-58, -132, -30, -128, 6, -116, 30, -96), bez(30, -96, 58, -78, 82, -48, 88, -16), bez(88, -16, 60, -2, -20, -2, -48, -12), bez(-48, -12, -66, -24, -76, -44, -84, -64), bez(-84, -64, -92, -76, -106, -86, -113, -95), bez(-113, -95, -119, -98, -121, -102, -119, -106)), 1, { w: 2.2 });
  // the hind leg, folded up like a chair
  S2(join(bez(78, -34, 60, -66, 20, -70, -6, -50), bez(-6, -50, -14, -42, -8, -32, 6, -32), bez(6, -32, 34, -32, 58, -22, 80, -10)), 2, { w: 2.1 }); S2(soft([-6, -40, -2, -28, 34, -16, 70, 0, 84, -2, 82, -14, 44, -28, 10, -38], true), 3, { w: 2 });
  S2(soft([80, -8, 86, 2, 70, 7, 30, 6, 2, 4, 0, -1, 30, -3, 62, -5], true), 4, { w: 1.9 }); for (const [x, y, a, b] of [[6, 1, -30, -3], [4, 3, -34, 4], [8, 5, -24, 10], [16, 6, -12, 13]]) { P2(bez(x, y, x - 10, y - 3, a + 10, b - 3, a, b, 8), 10 + a, { w: 1.9 }); dot(c, a, b, 1.9); }
  // front leg
  S2(soft([-62, -58, -46, -44, -48, -26, -62, -8, -74, -2, -80, -8, -68, -22, -66, -36, -76, -50], true), 5, { w: 2 }); for (const [a, b] of [[-101, -5], [-98, 3], [-86, 8], [-70, 8]]) { P2(bez(-74, -4, -80, -6, a + 8, b - 5, a, b, 7), 60 + a, { w: 1.8 }); dot(c, a, b, 1.8); }
  // the mask
  B(join(bez(-118, -107, -108, -116, -100, -122, -92, -122), bez(-92, -122, -76, -124, -62, -122, -52, -112), bez(-52, -112, -46, -104, -46, -92, -52, -84), bez(-52, -84, -60, -92, -74, -98, -90, -100), bez(-90, -100, -102, -102, -112, -104, -118, -107)), 6, { z: { ang: -.5, gap: 1.7, pw: 1.7 } });
  // mouth, and the pale stripe over it
  P2(join(bez(-117, -99, -104, -93, -86, -89, -66, -82), bez(-66, -82, -60, -80, -56, -82, -54, -86, 5)), 7, { w: 1.8 }); dot(c, -111, -110.5, 1.3);
  // the eye. she takes her time over the eye
  S2(ring(-84, -128, 14.5, 14, 26), 8, { w: 2.2 }); markerFill(c, ring(-84, -128, 12.6, 12.2, 20), 6, -.3, YEL, .85, S + 9); P2(ring(-84, -128, 10.6, 10.2, 20), 20, { w: .9 }); fill(c, ring(-85, -127.6, 7.2, 4.6, 16), BLK); P2(ring(-85, -127.6, 7.2, 4.6, 16), 21, { w: 1.4, col: BLK }); dot(c, -89, -131.6, 2.4, '#fffaf0'); P2(bez(-99, -134, -92, -145, -76, -146, -69, -134, 9), 22, { w: 1.7 });
  // the fold down its back, spots, stripes on the leg
  P2(join(bez(-62, -127, -30, -120, 0, -108, 24, -90), bez(24, -90, 40, -78, 54, -64, 60, -56)), 23, { w: 1.2 }); P2(bez(-60, -122, -30, -114, -2, -103, 20, -86), 24, { w: .8 });
  for (const [x, y, r] of [[-26, -98, 4.6], [2, -92, 3.6], [-38, -82, 3.4], [-12, -76, 5], [18, -78, 3], [-30, -62, 3]]) B(ring(x, y, r * 1.3, r, 12), 30 + x, { z: { ang: -.8, gap: 1.6, pw: 1.4 } });
  for (const [x, y, a] of [[52, -50, .5], [30, -57, .3], [8, -52, .1]]) B(rot(soft([x - 3, y - 9, x + 3, y - 10, x + 4, y + 12, x - 3, y + 13], true), a, x, y), 90 + x, { z: { ang: -.4, gap: 1.6, pw: 1.4 } }); for (const [x, y] of [[20, -26], [42, -18], [62, -9]]) B(rot(soft([x - 2.6, y - 6, x + 2.6, y - 6, x + 3, y + 6, x - 2.6, y + 6], true), .5, x, y), 130 + x, { z: { ang: -.4, gap: 1.6, pw: 1.4 } });
  // and shading, which she has never once bothered with
  fine(-82, -58, 13, 8, 9, 5.6, 5, 300); fine(-44, -16, 15, 7, 7, 6, .2, 340); fine(-52, -118, 9, 5, 9, 9, 3.6, 380); fine(34, -88, 10, 9, 8, 6, 7.2, 420); fine(62, -46, 9, 8, 4, 5, 8, 460); fine(-98, -128, 5, 4, 4, 4, -3, 480); }

class FirstFrog extends Stage { constructor() { super(195, 0, 1); this.k = new Sketch(c => goodFrog(c), { d: 8.4 }); this.notes = new Notes({ y: 96, size: 33, keep: 1 }); this.facts = []; this.dimless = 1; this.hopT = 0; }
  fit() { this.z = Math.min(1.36, V.w / 286, V.h / 530); }
  enter() { this.fit(); L.on = true; L.free = true; L.R = 158; const v = [V.w / 2 - 20, V.h * .5]; L.tx = v[0]; L.ty = v[1]; Snd.set('frogs', .3, { r: 1.5, lp: 5200 }); Snd.set('street', .22); }
  update(dt) { this.cam.z = this.z; this.cam.x = 195; this.cam.y = 30; this.notes.tick(dt); this.popTick(dt); if (this.jump) this.hopT += dt; this.br = this.alive ? 1 + .013 * Math.pow(Math.max(0, Math.sin(G.t * 2.3)), 3) : 1; }
  // its place on the page
  at(c) { const u = this.hopT, x = 211 + (u ? u * 520 : 0), y = 96 + (u ? -520 * u + 1150 * u * u : 0), q = this.crouch || 0; c.translate(x, y); c.rotate(u * .7); c.scale(1 + q * .05, this.br * (1 - q * .12)); }
  art(c) { Paper.draw(c, ...this.cam.box(6), { la: .5 }); for (const f of this.facts) f.draw(c); c.save(); this.at(c); this.k.draw(c); if (this.wink > 0) { fill(c, ring(-84, -128, 13.4, 12.8, 20), PAPER); pen(c, bez(-97, -128, -92, -121, -76, -121, -71, -128, 9), 5300, { w: 2.2, wob: .2 }); pen(c, bez(-95, -124, -90, -118, -78, -118, -73, -124, 9), 5301, { w: 1, wob: .2 }); } c.restore(); }
  lit(c) { this.art(c); } dark(c) { this.art(c); }
  draw(c) { picture(c, this, [pool()], { dim: 1, depth: 2.4, text: n => { this.cam.on(n); for (const f of this.facts) if (f.draw) f.draw(n); } }); flat(c); const u = INK; INK = CREAM; this.notes.draw(c); INK = u; }
  focus() { return this.cam.view(196, 34); }
  view1(p) { return this.cam.view(p[0] + 211, p[1] + 96); }
  // everything she knows about them, whether or not anyone asked
  *fact(s, x, y, z, from, to, d) { const w = new Words(s, x, y, { size: z, ang: (hash(x * 3 + y) - .5) * .12 }); this.facts.push(w); const t = G.t, D = d || s.length * .034; while (w.f < 1) { w.f = clamp((G.t - t) / D); const p = w.spot(w.f), v = this.cam.view(...p); Hand.nib(v[0], v[1], w.f % .2 < .16, null, 1); yield 0; } if (from) { const m = new Mark(bez(from[0], from[1], from[0] + (to[0] - from[0]) * .2 + 6, from[1] + (to[1] - from[1]) * .5, to[0] - (to[0] - from[0]) * .3, to[1] - 4, to[0], to[1], 10), { w: 1.6 }); this.facts.push(m); const h = Math.atan2(to[1] - from[1], to[0] - from[0]), a = t => [to[0] - Math.cos(h + t) * 9, to[1] - Math.sin(h + t) * 9], A = a(.5), B = a(-.5), q = new Mark([...A, to[0], to[1], ...B], { w: 1.6 }); const t2 = G.t; while (m.f < 1) { m.f = clamp((G.t - t2) / .13); yield 0; } this.facts.push(q); q.f = 1; yield .04; } }
  *script() { const S = this; L.free = true; G.black = 0; yield .35; yield* S.sketch(S.k); Hand.away(); yield .7; S.alive = 1; S.wink = 1; yield .16; S.wink = 0; yield .5; S.wink = 1; yield .13; S.wink = 0; yield .45; yield* say('e03', .55);
    const n = S.notes.write("new me doesn't talk much.", {}); yield* n; yield .5; const d = Voice.start('e04'), t = G.t; S.crouch = 0;
    for (const f of [['robber mask', 66, -94, 23, [100, -87], [118, -34]], ['a WOOD FROG', 192, -110, 30, null], ['frozen SOLID', 222, -62, 23, [292, -54], [262, 6]], ['heart: STOPS', 62, 146, 25, [118, 126], [148, 62]], ['no breathing.', 202, 134, 22, null], ['since november', 200, 162, 23, null], ['like a rock', 66, 176, 21, null], ['with EYES', 254, 186, 20, null]]) yield* S.fact(...f);
    if (G.t - t < d) yield d - (G.t - t); yield .15; yield* S.fact('and then it rains', 64, 216, 25); yield .18; yield* S.fact('and they get up.', 166, 246, 27); yield 1.1;
    for (let u = 0; u < .28; u += G.dt) { S.crouch = easeOut(u / .28); yield 0; } yield .16; S.crouch = 0; S.jump = 1; Snd.fx('hop', { v: .5 }); Snd.fx('frog', { v: .4 }); yield .52; play(new Pond()); }
}
