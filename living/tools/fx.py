"""One-off noises. Small and close, because it's the middle of the night."""
from kit import *
import frogs
F = {}
def fx(p=6):
    def w(f): F[f.__name__] = (f, p); return f
    return w
def puff(d, s, f0, f1=None, q=1.2, a=.25, pw=1.3, sz=512):  # moving air, or cloth
    f1 = f1 or f0; return moving(white(d, s), lambda f, t: bp(f0 * (f1 / f0) ** np.clip(t / d, 0, 1), q)(f), sz) * env(d, (0, 0), (d * a, 1), (d, 0), p=pw)
def knock(f, tau=.02, s=0, body=.5, d=None): d = d or max(.08, tau * 7); return modes(d, (f, 1, tau), (f * 1.58, .5, tau * .7), (f * 2.4, .3, tau * .5), (f * 3.9, .15, tau * .3), s=s) + body * filt(white(d, s), both(lp(f * 5, 1), hp(f * .5, 1))) * hit(d, tau * .4)
def m1(d): return Mix(d, 1)
def cloth(d, s, n, lo=500, hi=2600, soft_=.5):
    m = m1(d); r = R(s)
    for i in range(n): k = r.uniform(.06, .2); m.add(puff(k, s * 9 + i, r.uniform(lo, hi), r.uniform(lo, hi), .8, r.uniform(.2, .6)), r.uniform(0, max(.01, d - k)), r.uniform(.3, 1))
    m.b[0] += filt(white(d, s + 3), bp(900, .5)) * wander(d, 14, s, 0, 1) ** 2 * env(d, (0, 0), (d * .2, 1), (d, 0)) * soft_; return m.b[0]
# ---- under the blanket
for i in (1, 2, 3): F[f'rustle{i}'] = ((lambda i: lambda: cloth(.42 + .13 * i, i * 5, 4 + i, 300, 1700))(i), 1)
@fx(1)
def click(): m = m1(.12); m.add(knock(2300, .004, 1, .8), 0, .5); m.add(knock(3100, .0035, 2, .9), .022, 1); m.add(modes(.08, (620, .5, .012), (980, .3, .008)), .022, .7); return m.b[0]
@fx(1)
def thump(): return modes(.4, (78, 1, .07), (124, .5, .045), (210, .2, .02)) + filt(white(.4, 2), lp(520, 1)) * hit(.4, .03, .004) * .55
for i in (1, 2, 3): F[f'tap{i}'] = ((lambda i: lambda: modes(.09, (1250 + 130 * i, 1, .005), (2900 + 210 * i, .5, .003), (330 + 20 * i, .9, .011), s=i) + white(.09, i) * hit(.09, .0012, .0002) * .4)(i), 1)
for i in (1, 2): F[f'tick{i}'] = ((lambda i: lambda: modes(.07, (1750 + 260 * i, 1, .0045), (3900, .4, .0022), (720, .4, .007), s=i) + white(.07, i) * hit(.07, .0009, .0002) * .5)(i), 1)
for i in (1, 2, 3): F[f'drip{i}'] = ((lambda i: lambda: cat([bubble(560 + 190 * i, .02 + .004 * i, .6, .2), np.zeros(1500)]) + np.concatenate([white(.012, i) * hit(.012, .002) * .25, np.zeros(n_(.2) + 1500 - n_(.012))]))(i), 1)
@fx(1)
def skitter():
    m = m1(.2); r = R(4)
    for i in range(7): m.add(modes(.03, (r.uniform(2600, 4400), 1, .0018), (r.uniform(900, 1400), .4, .003), s=i), i * .023 + r.uniform(0, .006), r.uniform(.4, 1))
    return m.b[0]
@fx(1)
def pop(): return tone(.07, 420, 1150, .7) * env(.07, (0, 0), (.003, 1), (.03, .7), (.07, 0)) + np.concatenate([white(.01, 1) * hit(.01, .002) * .3, np.zeros(n_(.07) - n_(.01))])
@fx(1)
def gary(): d = .15; return tone(d, 1100, 2500, .5) * env(d, (0, 0), (.02, 1), (.06, .4), (d, 0)) * .45 + puff(d, 5, 1800, 4200, 1.5, .2) * .5
@fx(1)
def pounce(): return modes(.16, (240, 1, .018), (410, .4, .012)) + puff(.16, 6, 2200, 900, .8, .05) * .7
@fx(1)
def beep():  # a big digital watch, on the hour
    m = m1(.34)
    for k in (0, .125): d = .068; t = T(d); m.add((np.sin(2 * np.pi * 4096 * t) + .22 * np.sin(2 * np.pi * 8192 * t + 1) + .3 * np.sin(2 * np.pi * 2048 * t)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .004), k, .5)
    return m.room(.3, .5, 6000, 2).b[0]
@fx(2)
def ring():
    d = 1.05; m = m1(d + .5)
    for i in range(int(d * 21)): m.add(modes(.5, *((1290, 1, .16), (2210, .6, .12), (3480, .35, .07), (5030, .2, .04)) if i % 2 else ((1545, 1, .16), (2690, .6, .11), (4120, .3, .06)), s=i), i / 21, .25); m.add(white(.004, i) * .15, i / 21)
    return m.b[0]
for i in (1, 2): F[f'whup{i}'] = ((lambda i: lambda: puff(.2 + .03 * i, i + 20, 260, 1100 + 200 * i, 1.4, .55, 1.5) + .4 * puff(.2 + .03 * i, i + 25, 1900, 3000, 1, .6))(i), 2)
def scr(d, rate, s):
    t = T(d); g = np.abs(np.sin(np.pi * rate * t + .5 * np.sin(5 * t))) ** .6 * (.7 + .3 * wander(d, rate, s)); return moving(white(d, s), lambda f, q: bp(2600 + 900 * np.sin(2 * np.pi * rate * .5 * q), 1.1)(f) + .35 * bp(520, 1.2)(f), 512) * g * env(d, (0, 0), (.02, 1), (d - .05, .9), (d, 0))
F['scratch1'] = (lambda: scr(.62, 11, 1), 2); F['scratch2'] = (lambda: scr(.52, 13, 7), 2)
# ---- the house
@fx(3)
def boing():
    d = .85; t = T(d); f = 118 + 60 * np.exp(-t / .12) + 16 * np.sin(2 * np.pi * 13 * t) * np.exp(-t / .3); p = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(p) + .6 * np.sin(2.76 * p + 1) + .35 * np.sin(5.1 * p)) * np.exp(-t / .19) * np.minimum(1, t / .004) + .5 * cloth(d, 9, 5, 200, 900) * np.exp(-t / .2)
@fx(3)
def boxopen(): m = m1(.75); m.add(puff(.3, 1, 380, 900, .9, .3), 0, .9); m.add(knock(210, .025, 3), .16, .8); m.add(puff(.3, 2, 700, 300, .9, .2), .3, .8); m.add(knock(170, .03, 5), .5, 1); return m.b[0]
@fx(3)
def rummage():
    m = m1(1.35); m.add(cloth(1.3, 31, 13, 350, 3000), 0, .8); r = R(3)
    for i in range(7): m.add(knock(r.uniform(180, 620), .014, i), r.uniform(.05, 1.15), r.uniform(.2, .6))
    return m.b[0]
@fx(3)
def dress():  # a stiff yellow raincoat, and four snaps
    m = m1(1.7); r = R(8); m.add(cloth(1.1, 41, 14, 1400, 5200, .8), 0, .8)
    for i in range(4): m.add(knock(2500 + 200 * i, .004, i, .9), 1.05 + i * .15 + r.uniform(0, .02), .9); m.add(modes(.05, (900, .5, .006)), 1.05 + i * .15, .6)
    return m.b[0]
@fx(3)
def snap(): return np.concatenate([knock(1900, .006, 4, 1.2, .1), np.zeros(200)]) + np.concatenate([np.zeros(n_(.018)), knock(2700, .004, 5, 1., .1)[:n_(.1) + 200 - n_(.018)]])
for i in (1, 2): F[f'thud{i}'] = ((lambda i: lambda: knock(118 + 22 * i, .045, i, .7, .3))(i), 3)
def wood(d, s, pts, lv, res, jit=.34):  # a stair, thinking about it: it sticks and slips, tick by tick, and the whole staircase listens
    r = R(s); g = np.zeros(n_(d) + n_(.12)); t = 0.; D = .07; tt = np.arange(n_(D)) / SR; prev = 1.
    while t < d:
        rate = np.interp(t, [q[0] for q in pts], [q[1] for q in pts]); v = np.interp(t, [q[0] for q in lv], [q[1] for q in lv]) * np.clip(np.exp(.55 * r.standard_normal()), .15, 2.4); st = 1 + .10 * (rate / 60) + .045 * r.standard_normal(); nz = r.standard_normal(len(tt)); h = .9 * nz * np.exp(-tt / .0007)
        for f, a, q in res: h = h + a * filt(nz * np.exp(-tt / (.35 * q)), bp(f * st * r.uniform(.95, 1.05), 9)) * 3.2 * np.exp(-tt / (q * r.uniform(.6, 1.3)))
        h[:12] *= np.linspace(0, 1, 12); i = n_(t); g[i:i + len(h)] += h * v
        if r.random() < .3: j = i + r.integers(60, 420); g[j:j + len(h)][:max(0, len(g) - j)] += (h * v * .4)[:max(0, min(len(h), len(g) - j))]
        t += max(.25, 1 + jit * r.standard_normal()) / rate
    return filt(g[:n_(d)] * env(d, (0, 0), (.004, 1), (d - .05, 1), (d, 0)), both(hp(170, 2), lp(6500, 1)))
F['creak1'] = (lambda: wood(1.15, 1, [(0, 9), (.3, 22), (.55, 46), (.8, 64), (1.0, 40), (1.15, 14)], [(0, .5), (.3, .7), (.6, 1), (.95, .9), (1.15, .3)], [(420, 1, .009), (930, .9, .006), (1650, .7, .0045), (2900, .4, .003)]), 3)
F['creak2'] = (lambda: wood(1.35, 5, [(0, 7), (.4, 15), (.8, 34), (1.1, 48), (1.35, 12)], [(0, .7), (.5, .7), (.95, 1), (1.35, .4)], [(310, 1, .012), (720, .9, .008), (1290, .7, .006), (2350, .35, .004)]), 3)
F['creak3'] = (lambda: wood(.85, 9, [(0, 16), (.2, 40), (.45, 72), (.7, 90), (.85, 60)], [(0, .5), (.25, .8), (.6, 1), (.85, .2)], [(520, 1, .007), (1180, .9, .005), (2100, .7, .004), (3400, .4, .0025)]), 3)
for i in (1, 2, 3): F[f'step{i}'] = ((lambda i: lambda: modes(.22, (92 + 9 * i, 1, .035), (188 + 12 * i, .5, .02)) + filt(white(.22, i), both(lp(1300, 1), hp(150, 1))) * hit(.22, .02, .006) * .6)(i), 3)
for i in (1, 2, 3): F[f'sock{i}'] = ((lambda i: lambda: modes(.18, (105 + 8 * i, 1, .025)) + puff(.18, 60 + i, 800, 500, .8, .25) * .5)(i), 3)
@fx(3)
def latch(): m = m1(.3); m.add(knock(1350, .008, 1, .8), 0, .7); m.add(knock(820, .014, 2, .8), .09, 1); m.add(modes(.12, (2600, .3, .02)), .09, .5); return m.b[0]
@fx(3)
def door(): m = m1(1.1); m.add(knock(900, .012, 1, .7), 0, .6); m.add(wood(.6, 21, [(0, 60), (.3, 110), (.6, 75)], [(0, 0), (.1, .7), (.45, .8), (.6, 0)], [(360, 1, .01), (820, .6, .007)]), .1, .4); m.add(knock(130, .05, 7, .9, .35), .72, 1); m.add(knock(1100, .01, 4, .8), .76, .5); return m.b[0]
# ---- outside
for i in (1, 2, 3, 4): F[f'wetstep{i}'] = ((lambda i: lambda: ws(.24, i, .55))(i), 4)
def ws(d, i, w):
    m = m1(d); m.add(modes(d, (112 + 11 * i, 1, .022), (240 + 9 * i, .35, .013)), 0, .8); m.add(puff(d * .8, 70 + i, 1300 + 170 * i, 3300, .7, .18), .008, w); m.add(bubble(640 + 110 * i, .01, .6), .05, .16); m.add(bubble(980 + 70 * i, .008, .6), .085, .1); return m.b[0]
for i in (1, 2, 3, 4): F[f'wetrun{i}'] = ((lambda i: lambda: ws(.26, i + 4, .95))(i), 4)
def spl(d, s, big):
    m = m1(d); r = R(s); m.add(modes(.2, (96, 1, .03)), 0, .7 * big); m.add(puff(d * .8, s, 900, 3600, .5, .06, 1.6), 0, 1.1)
    for i in range(int(20 * big)): t = r.uniform(.03, d * .7); m.add(bubble(r.uniform(420, 2100), r.uniform(.006, .02), .6), t, .34 * r.random() * (1 - t / d))
    return m.b[0]
for i in (1, 2, 3): F[f'splash{i}'] = ((lambda i: lambda: spl(.7, 80 + i, 1 + .1 * i))(i), 4)
@fx(4)
def hop(): return puff(.16, 3, 500, 1500, 1, .4) + .4 * modes(.16, (170, 1, .014))
@fx(4)
def land(): m = m1(.32); m.add(modes(.3, (84, 1, .045), (150, .5, .03), (330, .15, .012)), 0, 1); m.add(puff(.2, 11, 1100, 500, .7, .05), 0, .55); m.add(modes(.1, (150, .5, .02)), .035, .5); return m.b[0]
for i in (1, 2, 3): F[f'plop{i}'] = ((lambda i: lambda: plp(i))(i), 4)
def plp(i): m = m1(.3); m.add(puff(.05, 90 + i, 2600, 1500, .7, .1), 0, .3); m.add(bubble(300 + 26 * i, .036, 1.5, .24), .012, 1); m.add(bubble(820 + 60 * i, .012, .8), .075, .22); return m.b[0]
F['pluck'] = (lambda: pluck(hz(70), 1.5, .55, .2, .9968, 3) * .8 + glock(hz(82), 1.5) * .28, 3)
for i in (1, 2): F[f'scoop{i}'] = ((lambda i: lambda: puff(.17, 95 + i, 420, 1500, 2, .5, 1.2) * .9 + tone(.17, 210, 480, .8) * env(.17, (0, 0), (.05, .5), (.17, 0)) * .5)(i), 5)
for i in (1, 2, 3): F[f'squelch{i}'] = ((lambda i: lambda: moving(white(.22, 99 + i), lambda f, t: bp(380 + 1500 * t / .22, 4)(f), 512) * env(.22, (0, 0), (.05, 1), (.1, .4), (.16, .9), (.22, 0)))(i), 5)
@fx(4)
def bark():  # three doors down, through a window
    m = m1(1.); r = R(2)
    for t0, f0, g in ((0, 175, 1), (.3, 190, .9), (.62, 165, .7)):
        d = .16; t = T(d); f = f0 * (1 + .5 * np.exp(-((t - .035) / .03) ** 2)); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + white(d, int(t0 * 9)) * .5; m.add(filt(s, plus(bp(620, 3), lambda q: .7 * bp(1250, 4)(q), lambda q: .25 * bp(2500, 4)(q))) * env(d, (0, 0), (.02, 1), (.09, .7), (d, 0)), t0, g)
    m.b[0] = filt(m.b[0], lp(1500, 1)); return m.room(.8, .7, 1500).b[0]
@fx(3)
def whoosh(): d = .95; return puff(d, 14, 260, 1900, .9, .62, 1.7) + .35 * puff(d, 15, 1800, 5200, .9, .7, 2.)
for i in (1, 2, 3, 4, 5): F[f'frog{i}'] = ((lambda i: lambda: frogs.quack([0, 11, 27, 35, 48, 52][i], [0, 1010, 1160, 930, 1090, 1240][i], [0, 2, 3, 1, 2, 3][i]))(i), 2)
# ---- things with wheels
@fx(4)
def carpass():
    d = 4.2; t = T(d); u = (t - 1.55) / .5; near = 1 / (1 + u * u); dop = 1.09 - .16 / (1 + np.exp(-(t - 1.55) * 7)); m = Mix(d, 2); eng = np.sin(2 * np.pi * np.cumsum(96 * dop) / SR) + .7 * np.sin(2 * np.pi * np.cumsum(191 * dop) / SR + 1) + .4 * np.sin(2 * np.pi * np.cumsum(288 * dop) / SR); x = moving(white(d, 7), lambda f, q: both(lp(900 + 6500 / (1 + ((q - 1.6) / .5) ** 2), 1), hp(130, 1), tilt(-2))(f), 1024); x = x / x.std(); spray = puff(1.7, 8, 5200, 2600, .6, .12, 1.3); g = near ** .9 + .05
    pan = np.clip((1.55 - t) / .8, -1, 1) * .9; a = (pan + 1) * np.pi / 4; y = (x * .5 + eng * .22) * g * env(d, (0, 0), (.4, 1), (3.4, 1), (d, 0)); y[n_(1.6):n_(1.6) + len(spray)] += rms(spray, .55); m.b[0] = y * np.cos(a); m.b[1] = y * np.sin(a); return m
@fx(5)
def horn():  # one short, by accident, and one that means it. two horns, not in tune with each other
    d = 1.95; o = 0
    for j, f in enumerate((338., 421.)):
        w = f * (1 + .004 * wander(d, 25, j, -1, 1)) * (1 - .05 * np.clip((T(d) - 1.5) / .4, 0, 1)); p = 2 * np.pi * np.cumsum(w) / SR + j; q = np.clip(np.sin(p) * 1.4 + .55, -.35, 1) + .5 * np.sin(p) ** 5; o = o + q * (1, .85)[j]
    o = o - o.mean(); o = filt(soft(o / np.abs(o).max(), 3.6), both(peak(1150, 1.1, 2.2), peak(2700, 1.8, 2.6), hp(280, 2), lp(6200, 2)))
    o = o * (1 + .12 * wander(d, 70, 4, -1, 1)); g = env(d, (0, 0), (.012, 1), (.15, .95), (.19, 0), (.30, 0), (.312, 1), (1.55, .92), (1.72, 0), (d, 0)); m = Mix(d, 1); m.add(norm(o) * g); return m.room(.22, .9, 3200, 5).b[0]
@fx(5)
def brakes():
    d = 1.9; t = T(d); f = 1010 - 260 * t / d + 40 * np.sin(2 * np.pi * 31 * t); sq = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) * a for k, a in ((1, 1), (2.01, .6), (3.02, .3))) * wander(d, 22, 3, .3, 1); h = puff(.75, 4, 5200, 3000, .5, .06, 1.2); m = m1(d + .6); m.add(sq * env(d, (0, 0), (.08, .8), (1.1, 1), (1.4, .3), (d, 0)), 0, .4); m.add(filt(white(d, 5), both(bp(700, .6))) * env(d, (0, .2), (.5, 1), (1.4, .7), (d, 0)), 0, .5); m.add(rms(h, .3), 1.55, .9); m.add(modes(.4, (55, 1, .08)), 1.4, .8); return m.b[0]
for i in (1, 2): F[f'wiper{i}'] = ((lambda i: lambda: wip(i))(i), 5)
def wip(i): d = .78; t = T(d); f = (640 + 60 * i) * (1 + .12 * np.sin(np.pi * t / d)) + 25 * np.sin(2 * np.pi * 47 * t); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * wander(d, 40, i, 0, 1) ** 2; m = m1(d); m.add(s * env(d, (0, 0), (.1, .5), (.55, 1), (d, 0)), 0, .13); m.add(puff(d, 30 + i, 900, 2300, .6, .5), 0, .8); m.add(knock(150, .03, i), .7, .6); return m.b[0]
@fx(5)
def key():
    m = m1(.5); r = R(5); m.add(knock(1500, .01, 1, .9), 0, .9)
    for i in range(6): m.add(modes(.12, (r.uniform(3200, 5600), 1, .02), (r.uniform(6000, 8000), .4, .012), s=i), .03 + r.uniform(0, .25), .22)
    m.add(knock(700, .015, 3), .1, .5); return m.b[0]
@fx(5)
def idleoff():  # it doesn't want to stop, and then it does
    m = m1(2.2); t = 0.; gap = .075; i = 0
    while t < 1.25: m.add(modes(.16, (70, 1, .035), (141, .6, .022), (420, .2, .008), s=i) + filt(white(.16, i), lp(520, 1)) * hit(.16, .015, .001) * .6, t, 1 - t * .35); t += gap; gap *= 1.13; i += 1
    m.add(puff(.8, 3, 1300, 420, .6, .1), 1.2, .3)
    for q in (1.55, 1.75, 2.02): m.add(modes(.08, (2900, .5, .006), (1700, .4, .01), s=int(q * 9)), q, .16)
    return m.b[0]
for i in (1, 2): F[f'slide{i}'] = ((lambda i: lambda: puff(.42, 50 + i, 620, 980, .8, .4) + .4 * scr(.42, 17, i))(i), 5)
@fx(5)
def bite():
    m = m1(.3); r = R(3)
    for i in range(16): m.add(filt(white(.02, i), both(hp(900, 1), lp(5200, 1))) * hit(.02, .0025), r.uniform(0, .13), r.uniform(.2, .8))
    m.add(puff(.2, 9, 700, 420, 1, .3), .03, .7); return m.b[0]
# ---- the diary itself
@fx(1)
def bookopen(): m = m1(1.); m.add(puff(.55, 1, 260, 800, .8, .5), 0, .6); m.add(scr(.2, 9, 5) * .3, .1, .5); m.add(knock(230, .022, 3, .8), .42, .55); m.add(puff(.3, 6, 2600, 1500, .6, .2), .45, .4); return m.b[0]
@fx(2)
def bookshut(): m = m1(.7); m.add(puff(.24, 2, 700, 260, .8, .8), 0, .5); m.add(modes(.4, (96, 1, .05), (182, .6, .03), (660, .3, .009)), .2, 1); m.add(filt(white(.12, 4), both(lp(2400, 1), hp(200, 1))) * hit(.12, .014, .0006), .2, .8); return m.b[0]
# ---- downstairs, on the television: forty strangers, all laughing at once, and one of them always goes on too long
def crowd(d, s, swell):
    m = Mix(d, 1); r = R(s); T3 = [take(n) for n in ("laugh2_0", "laugh2_1", "laugh3_2", "laugh2_2")]
    for i in range(22): near = i < 7; x = T3[r.choice(3) if near else r.choice(4)]; x = speed(x, r.uniform(.72, 1.3)); a = int(np.argmax(np.abs(x) > .25 * np.abs(x).max())); x = x[a:] if near else x; x = x / (x.std() + 1e-6); m.add(x, r.uniform(0, d * .3) if near else r.uniform(-.5, d * .5), .1 * r.uniform(.6, 1) if near else .028)
    x = m.b[0] * env(d, *swell); m.b[0] = filt(x, both(hp(240, 1), lp(4200, 1), peak(1500, .8, 1.5))); return m.room(.25, .8, 3400, s).b[0]
F['laugh1'] = (lambda: crowd(2.6, 1, ((0, 0), (.16, .9), (.7, 1), (1.6, .55), (2.6, 0))), 3); F['laugh2'] = (lambda: crowd(2.2, 2, ((0, 0), (.12, 1), (.6, .8), (1.3, .4), (2.2, 0))), 3); F['laugh3'] = (lambda: crowd(3., 3, ((0, 0), (.2, .7), (.9, 1), (2., .6), (3., 0))), 3)
@fx(3)
def momlaugh(): x = take("mom_l"); q = bits(x, .1, .25)[0]; return filt(x[q[0]:q[1] + 2500], both(hp(170, 1), lp(5200, 1)))
# the programme. nobody in this house is really watching it
def joke(*L):
    m = Mix(9, 1); t = .02
    for n, gap in L: x = take(n); a, b = bits(x, .06, .3)[0][0], bits(x, .06, .3)[-1][1]; x = rms(x[a:b], .13); m.add(x, t); t += len(x) / SR + gap
    x = m.b[0][:n_(t)]; m = Mix(t + .02, 1); m.add(soft(x, 2.4) * .5); m.room(.35, .5, 3600, 12); return filt(m.b[0], both(hp(300, 2), lp(4300, 2), peak(1500, .9, 1.5)))
for i, L in enumerate(((("tv1a", .42), ("tv1b", 0)), (("tv2a", .2), ("tv2b", .5), ("tv2c", 0)), (("tv3a", .3), ("tv3b", .5), ("tv3c", 0)), (("tv4a", .25), ("tv4b", 0)), (("tv5a", .2), ("tv5b", 0)),
    (("tv6a", .3), ("tv6b", 0)), (("tv7a", .28), ("tv7b", 0)), (("tv8a", .4), ("tv8b", 0)), (("tv9a", .2), ("tv9b", .55), ("tv9c", 0)), (("tv10a", .3), ("tv10b", 0)), (("tv11a", .42), ("tv11b", 0)), (("tv12a", .35), ("tv12b", 0)))): F[f"joke{i + 1}"] = ((lambda L: lambda: joke(*L))(L), 3)
