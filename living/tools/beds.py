"""The sounds that are simply there: rain, rooms, engines, frogs. Each comes back round to its own beginning."""
from kit import *
import frogs
def drops(d, rate, s, F, tau, ch=2, up=None, wide=.9, pw=2.4):  # rain on something. F: what the something rings at
    m = Mix(d, ch, True); r = R(s); K = 14; per = int(rate * d / K)
    for k in range(K):
        f = r.uniform(*F); tt = r.uniform(*tau); h = (bubble(f, tt, up) if up else modes(tt * 6, (f, 1, tt), (f * r.uniform(1.6, 2.4), .5, tt * .6), (f * r.uniform(2.8, 4), .25, tt * .4), s=s + k) + white(tt * 6, s + k) * hit(tt * 6, tt * .25) * .5); pan = r.uniform(-wide, wide); a = (pan + 1) * np.pi / 4
        for c in range(ch):
            x = np.zeros(m.n); i = r.integers(0, m.n, per); np.add.at(x, i, r.random(per) ** pw * r.choice([-1, 1], per)); m.b[c] += cconv(x, h) * (1 if ch == 1 else [np.cos(a), np.sin(a)][c]) * (1 if c == 0 else 1)
    return m
def rain(d, s, rate, H, heavy=5., move=.25, ch=2):  # not a hiss: thousands of separate drops, most of them tiny and a few of them not
    m = Mix(d, ch, True); r = R(s)
    for c in range(ch):
        n = int(rate * d); x = np.zeros(m.n); i = r.integers(0, m.n, n); np.add.at(x, i, r.random(n) ** heavy * r.choice([-1, 1], n) * (1 - move * wander(d, .5, s + 40 + c)[i])); np.add.at(x, (i + r.integers(8, 40, n)) % m.n, r.random(n) ** heavy * .5); m.b[c] = filt(x, H, True)
    return m
def splats(d, rate, s, F, tau, pw=3., wide=.9, K=44):  # the ones near enough to hear by themselves: a smack of noise, never a note, never the same twice
    m = Mix(d, 2, True); r = R(s); per = max(1, int(rate * d / K))
    for k in range(K):
        f = np.exp(r.uniform(np.log(F[0]), np.log(F[1]))); tt = r.uniform(*tau); D = max(.012, tt * 7); h = filt(white(D, s * 7 + k), bp(f, r.uniform(.8, 2.4))) * hit(D, tt, .0003); h /= np.sqrt((h ** 2).sum()); pan = r.uniform(-wide, wide); a = (pan + 1) * np.pi / 4; i = r.integers(0, m.n, per); v = r.random(per) ** pw + .03; x = np.zeros(m.n); np.add.at(x, i, v); y = cconv(x, h); m.b[0] += y * np.cos(a); m.b[1] += y * np.sin(a)
    return m
def hiss(d, s, H, ch=2, move=0.):
    m = Mix(d, ch, True)
    for c in range(ch): m.b[c] = filt(white(d, s + c * 13), H, True) * (1 - move * wander(d, .5, s + 40 + c))
    return m
def mixl(d, *P, ch=2):
    m = Mix(d, ch, True)
    for q, g in P: m.b += rms(q.b, 1.) * g
    return m
def blanket(): d = 14; return mixl(d, (rain(d, 1, 1500, both(lp(520, 1), hp(80), tilt(-2)), 4), .7), (splats(d, 34, 2, (170, 620), (.006, .016), 3), .8), (splats(d, 3, 3, (260, 520), (.012, .02), 2, K=20), .3))
def rain_win(): d = 13; return mixl(d, (rain(d, 11, 2600, both(lp(5200, 1), hp(420, 1), tilt(-2.5)), 5), .62), (splats(d, 46, 12, (900, 3600), (.0012, .005), 3), .72), (splats(d, 9, 15, (260, 640), (.007, .015), 2.4), .42))
def street(): d = 15; return mixl(d, (rain(d, 21, 3600, both(lp(7800, 1), hp(500, 1), tilt(-1.6)), 5), .8), (splats(d, 60, 22, (1400, 5200), (.001, .0035), 3.4), .6), (splats(d, 12, 23, (420, 1300), (.005, .014), 2.6), .3), (drops(d, 5, 24, (620, 1300), (.008, .016), up=.5, pw=2), .08))
def house():
    d = 16; m = Mix(d, 2, True); t = T(d); h = sum(np.sin(2 * np.pi * 60 * k * t + k) * a for k, a in ((1, .3), (2, 1), (3, .2), (4, .5), (6, .18), (8, .1))) * wander(d, .4, 3, .75, 1); m.add(h, 0, .1, .35)
    for i in range(d): m.add(modes(.09, (2050 if i % 2 else 1720, 1, .006), (3400, .5, .004), (640, .7, .012), s=i % 2), i + .2, .5 if i % 2 else .42, -.45)
    m.room(.6, .8, 2400, 8); r = hiss(d, 31, both(lp(500, 1), hp(90)), move=.3); m.b += rms(r.b, .06); return m
def frogs_far(): return frogs.chorus(17, 58, .6, 4, wet=.42, dark=4200)
def frogs_near(): return frogs.chorus(15, 104, .3, 7, wet=.22, dark=7000)
def drip():
    d = 11; m = Mix(d, 2, True); r = R(6)
    for i in range(15): m.add(bubble(r.uniform(620, 1500), r.uniform(.012, .03), .5), r.uniform(0, d), r.uniform(.3, 1), r.uniform(-.8, .8))
    return m.room(.5, 1.2, 4200, 3)
def engine(d, rate, s, body, knock, jit=.03, rough=.4):  # one bang after another
    m = Mix(d, 1, True); r = R(s); n = int(rate * d); K = [filt(white(.09, s + i) * hit(.09, .012, .0006), body) + modes(.09, *knock, s=s + i) * .5 for i in range(6)]; K = [k / np.abs(k).max() for k in K]
    for i in range(n): m.add(K[r.integers(6)], (i + r.standard_normal() * jit * 2) / rate % d, (.7 + .3 * r.random()) * (1 if i % 4 else 1.25))
    return m.b[0]
def truck():
    d = 12; a = engine(d, 34, 1, both(lp(260, 2), hp(38)), ((62, 1, .02), (124, .6, .014), (430, .22, .006))); h = hiss(d, 51, both(lp(900, 1), hp(120, 1)), move=.3); t = hiss(d, 52, both(bp(2600, .8), tilt(-1)), move=.6); rt = drops(d, 22, 53, (700, 2300), (.004, .012)); m = Mix(d, 2, True); m.add(rms(a, 1), 0, .8); m.b += rms(h.b, .5) + rms(t.b, .16) + rms(rt.b, .16); return m
def idle():
    d = 10; a = engine(d, 13.4, 3, both(lp(420, 2), hp(42)), ((71, 1, .03), (143, .6, .02), (860, .3, .006), (1720, .12, .003)), .05); m = Mix(d, 2, True); m.add(rms(a, 1), 0, .85); m.b += rms(hiss(d, 61, both(lp(700, 1), hp(80, 1))).b, .28) + rms(drops(d, 13, 62, (1200, 2600), (.005, .012)).b, .1); return m
def car():
    d = 11; t = T(d); e = sum(np.sin(2 * np.pi * 47 * k * t + 2 * np.sin(2 * np.pi * t / d * 2) + k) / k for k in range(1, 9)); m = Mix(d, 2, True); m.add(rms(filt(e, both(lp(420, 1), hp(40)), True), 1), 0, .4); m.b += rms(hiss(d, 71, both(lp(3800, 1), hp(170, 1), tilt(-2.4)), move=.2).b, .8) + rms(hiss(d, 72, bp(5600, .8), move=.5).b, .18); return m
def cabrain(): d = 12; return mixl(d, (splats(d, 70, 81, (380, 1500), (.003, .010), 3), .85), (splats(d, 22, 82, (1700, 3900), (.002, .006), 3), .35), (rain(d, 83, 1800, both(lp(2400, 1), hp(180, 1), tilt(-2)), 4), .5))
def wind():
    d = 14; o = Mix(d, 2, True)
    for c in range(2):
        x = white(d, 91 + c)
        for i, (f, q) in enumerate(((210, 1.2), (340, 2.4), (620, 6), (980, 9))): o.b[c] += rms(filt(x, bp(f, q), True), 1) * wander(d, .45, 100 + i + c * 9, .05, 1) ** 1.6 * (1, .8, .35, .16)[i]
    return o
def rip():
    d = 6; m = Mix(d, 1, True); r = R(8); t = 0.
    while t < d: k = r.uniform(.004, .013); m.add(filt(white(.03, r.integers(9999)), both(hp(900, 1), lp(8200, 1), peak(2700, 2, 2.2))) * hit(.03, .0035, .0002), t, r.random() ** 1.5 + .12); t += k
    return m
def tv(): d = 9; return mixl(d, (hiss(d, 111, both(bp(900, .5), hp(260, 1), lp(3200, 1)), move=.4), .5), (hiss(d, 112, bp(120, 6)), .16))
BEDS = dict(tv=(tv, .045, 2), blanket=(blanket, .16, 1), rain_win=(rain_win, .15, 1), street=(street, .16, 2), house=(house, .1, 1), frogs_far=(frogs_far, .13, 2), frogs=(frogs_near, .16, 3), drip=(drip, .06, 5), truck=(truck, .22, 4), idle=(idle, .18, 5), car=(car, .18, 4), cabrain=(cabrain, .15, 5), wind=(wind, .15, 5), rip=(rip, .15, 2))
