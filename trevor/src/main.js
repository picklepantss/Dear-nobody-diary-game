// ---------- which nights you've read ----------
const NIGHTS = [['sun', () => sunday()], ['mon', () => monday()], ['tue', () => tuesday()], ['wed', () => wednesday()], ['thu', () => thursday()], ['fri', () => friday()]];
// day: which one's next. got: how far they've read
const Keep = { day: 0, got: 0, scar: false, said: [], load() { try { const o = JSON.parse(localStorage.getItem('dear-nobody-week')); if (o) Object.assign(this, { day: clamp(o.day | 0, 0, 5), got: clamp(o.got | 0, 0, 6), scar: !!o.scar, said: o.said || [] }); } catch (_) {} }, save() { try { localStorage.setItem('dear-nobody-week', JSON.stringify({ day: this.day, got: this.got, scar: this.scar, said: this.said })); } catch (_) {} },
  over() { const d = Story.day; this.got = Math.max(this.got, d + 1); if (!d) this.scar = !!(Story.T && Story.T.scar); if (d === 1) this.said = Story.used || []; this.day = Math.min(5, d + 1); this.save(); } };
Keep.load();
// ---------- the first page. it's only there to be turned ----------
const Cover = { on: true, t: 0, turning: 0, falling: 0,
  write() { const all = S => inked(S), big = { size: 5.2, r: .24, tilt: -.03 }, w = (s, x, y, seed, o) => { const S = words(s, x, y, Object.assign({ seed }, big, o)); all(S); return S; }, c = count; w('if found,', 17, 58, 3); w('do', 17, 72, 12); w('NOT', 34, 71.6, 5, { size: 6.4, r: .27, n: 2, tilt: -.05 }); w('give', 59, 70.6, 6); w('to my mom.', 17, 86, 8); all([75.2, 76, 76.8].map((y, i) => draw([33.6 + i * .6, y, 43 + i, y - 1, 53.4 - i * .6, y - 1.2], { r: .25, w: .5, flick: 2, id: 741 + i })));
    all([draw([7, 159.4, 7.1, 156.6, 9.8, 156.5, 9.9, 159.3, 6.8, 159.5], { r: .18, w: .1, hard: 1, flick: 0, id: 751 })]); w('subtitles', 11.8, 159.3, 3, { size: 2.2, r: .15, tilt: 0 }); if (Caps.on) all([draw([7.4, 157.6, 8.4, 159, 11.4, 154.8], { r: .24, flick: 1.4, id: 752 })]);
    NIGHTS.forEach(([n], i) => { w(n, this.days[i], 173.3, 31 + i, { size: 3.1, r: .185, tilt: 0 }); if (i === Keep.day && Keep.got < 6) all([loop(this.days[i] + 3.6, 171.6, 6.4, 4.6, { r: .2, id: 731 + i })]); });
    if (Keep.got > 1) { w('or courtney.', 17, 100, 9); w('(any of them)', 40, 109.4, 10, { size: 3.2, r: .18 }); }
    // that's you. you're allowed
    if (Keep.got > 2) { const N = w('nobody', 17, 128, 9, { r: .25 }); w('can', 47, 127.1, 13); w('read this.', 17, 142, 14); for (const c of [1, 3]) { const b = box(N.filter(s => s.c === c).flatMap(s => Array.from(s.p))), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; all([draw([x + .25, y + .1, x + .3, y + .15], { r: .46, flick: 0, hard: 1, id: 755 + c })]); } }
    // she's thought about it
    if (Keep.got > 5) all([...scratch(16.6, 72, 14.6, 3.4), ...scratch(33.4, 71.4, 21, 4)]); count = c; },
  days: [8, 23.4, 38.8, 54.2, 69.6, 85], night(x, y) { if (y < 163 || y > 182) return null; const i = Math.round((x - 11.6) / 15.4); return i >= 0 && i < 6 && Math.abs(x - 11.6 - i * 15.4) < 7.8 ? i : null; },
  begin() { Story.on = false; Object.assign(View, { rot: 0, off: [0, 0], zoom: 1 }); Ink.pink = [0, 0]; Ink.solid = false; Ink.room(); Live.all.length = 0; Live.n = 0; Ink.awake(0); Ink.clear(Ink.page); Ink.n = Ink.done = 0; Ink.dark = 0; this.write(); Ink.turn(); peel(-1); this.on = true; this.turning = this.falling = this.t = 0; },
  // and it falls shut again, with him still in there
  close() { if (this.on) return; if (Story.over) Keep.over(); Snd.fx('flip', { v: .4, rate: .9 }); Ink.settle(); Ink.swap(); Ink.pink[0] = 0; Ink.clear(Ink.page); Ink.n = Ink.done = 0; this.write(); Ink.settle(); Ink.swap(); Ink.n = Ink.done = 0; this.on = true; this.turning = 0; this.falling = .001; },
  box: (x, y) => x > 3 && x < 34 && y > 151 && y < 163,
  tap(x, y) { if (this.turning || this.falling) return; if (this.box(x, y)) { Caps.on = !Caps.on; Snd.fx('tap', { v: .3 }); const t = this.t; this.begin(); this.t = t; return; } const d = this.night(x, y); if (d != null) Keep.day = d; this.turning = .001; View.fit(View.w, View.h, View.dpr); Snd.fx('flip', { v: .5 }); Story.begin(Keep.day); Story.main.wait = .7; },
  // the page comes away in five drawings
  tick(dt) { if (!this.on) return; this.t += dt; if (this.falling) { this.falling += dt; peel(4 - Math.floor(this.falling / .075) < 0 ? -1 : 4 - Math.floor(this.falling / .075)); if (this.falling > 1.7) { Snd.fx('lamp', { v: .6 }); this.begin(); } return; } if (this.turning) { this.turning += dt; const k = Math.floor(this.turning / .075); peel(k); if (k > 5) this.on = false; return; } const u = this.t % 4.2, low = View.flat(0, View.h)[1], lift = 192.4 - Math.min(192, low) + 5; Ink.pull = u > 2.6 && u < 3 ? [0, -lift * (u > 2.72 && u < 2.9 ? 1 : .55), .012, 1] : [0, 0, 0, 1]; } };

// ---------- your finger ----------
const Finger = { x: 50, y: 90, t: -9, id: null, on: false, mouse: false, far: 0, near() { return Loop.t - this.t < (this.on ? 60 : this.mouse ? 2.6 : 1.3); },
  set(e) { const p = View.mm(clamp(e.clientX, 0, View.w), clamp(e.clientY, 0, View.h)); this.x = p[0]; this.y = p[1]; this.t = Loop.t; this.mouse = e.pointerType === 'mouse'; },
  down(e) { Snd.wake(); if (this.id != null) return; this.id = e.pointerId; this.set(e); this.on = true; this.far = 0; if (Cover.on) return; const T = Story.T, x = this.x, y = this.y; if (T && T.f > 1e8 && T.has(x, y)) { this.hold = true; T.grab(); return; } if (Story.stop && Story.stop.has(x, y)) { Story.stop.hit((x < Story.stop.x ? 1 : -1) * 120, -60); return; } (Story.poke || prod)(x, y); },
  move(e) { if (this.id != null && e.pointerId !== this.id) return; if (this.id == null && e.pointerType !== 'mouse') return; const x = this.x, y = this.y; this.set(e); this.far += dist(x, y, this.x, this.y); },
  up(e) { if (e.pointerId !== this.id) return; this.id = null; this.on = false; this.t = Loop.t; const T = Story.T; if (this.hold) { this.hold = false; if (T.mode === 'held') T.let(); } else if (Cover.on && this.far < 6) Cover.tap(this.x, this.y); else if (Story.over && this.far < 6) Cover.close(); else if (Story.free && T && !T.busy && T.mode === 'stand' && this.far < 4) T.do(T.go(clamp(this.x, 6, 94), clamp(line(Math.round((this.y + 11 - RULE0) / RULE)) - .4, 30, Story.floor || 174.7))); } };

// ---------- the loop ----------
const Loop = { dt: .016, t: 0,
  step(dt) { this.dt = dt; this.t += dt; Voice.tick(); Cover.tick(dt); Story.tick(dt); Pen.tick(dt); View.tick(dt); Live.tick(dt); Snd.tick(dt); Caps.tick(); }, show() { Ink.settle(); Ink.show(); } };
const Screen = { c: null, q: 1,
  fit() { const c = this.c, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, dpr = Math.min(2.6, window.devicePixelRatio || 1) * this.q, W = Math.round(w * dpr), H = Math.round(h * dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } View.fit(w, h, dpr); Ink.room(); },
  start() { const c = this.c = document.getElementById('page'); View.fit(c.clientWidth || innerWidth, c.clientHeight || innerHeight, Math.min(2.6, window.devicePixelRatio || 1)); Ink.K = clamp(View.s * View.dpr, 9, 12.5); if (!Ink.start(c)) { document.body.classList.add('no'); return; } this.fit(); Caps.c = document.getElementById('cap'); Cover.begin();
    c.addEventListener('pointerdown', e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) {} Finger.down(e); }); c.addEventListener('pointermove', e => Finger.move(e)); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, e => Finger.up(e)); for (const k of ['pointerup', 'touchend', 'click']) document.addEventListener(k, () => Snd.wake(), true); // a phone only lets sound start as the finger comes off
    for (const k of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(k, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && Cover.on) { Snd.wake(); Cover.tap(50, 60); } }); addEventListener('resize', () => this.fit()); if (window.visualViewport) visualViewport.addEventListener('resize', () => this.fit()); if (window.ResizeObserver) new ResizeObserver(() => this.fit()).observe(c);
    // if the phone throws the drawing away, draw it again
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); c.addEventListener('webglcontextrestored', () => { Ink.build(); if (Cover.on && !Cover.turning) Cover.begin(); else { Ink.settle(); for (const S of Ink.prints) Ink.print(S, true); } this.lost = false; });
    if (window.TEST) return; let last = 0, n = 0, sum = 0; const go = now => { requestAnimationFrame(go); if (this.lost) return; const raw = (now - last) / 1000; last = now; Loop.step(clamp(raw, .001, .05)); Loop.show(); if (raw < .2) { n++; sum += raw; } if (n >= 50) { if (sum / n > .026 && this.q > .55) { this.q *= .82; this.fit(); } n = sum = 0; } }; requestAnimationFrame(t => { last = t; go(t); }); } };
Screen.start();
