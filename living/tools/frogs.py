"""Wood frogs. They really do sound like ducks. And spring peepers, further off, who sound like somebody shaking a bag of bells."""
from kit import *
import functools
def note(f, d, rate, s, br=1.):  # one 'uack': a handful of throat pulses, each one ringing in a small round mouth
    r = R(s); g = np.zeros(n_(d + .03)); p = .001; k = 0; t = np.arange(n_(.016)) / SR
    while p < d:
        u = p / d; b = .86 + .3 * np.sin(np.pi * min(1, u * 1.25)) - .1 * u; a = min(1, (u + .08) / .2) * min(1, (1.04 - u) / .3) * (1 if k % 2 == 0 else .58) * r.uniform(.8, 1.1); f1, f2, f3 = f * b, f * 2.05 * (.95 + .08 * b), f * 3.3
        h = np.exp(-t / .0027) * np.sin(2 * np.pi * f1 * t) + .62 * br * np.exp(-t / .0017) * np.sin(2 * np.pi * f2 * t + .6) + .24 * br * np.exp(-t / .0011) * np.sin(2 * np.pi * f3 * t) + .3 * np.exp(-t / .005) * np.sin(2 * np.pi * f * .42 * t) + .22 * r.standard_normal(len(t)) * np.exp(-t / .0009)
        i = n_(p); m = min(len(g) - i, len(h)); g[i:i + m] += a * h[:m]; p += (1 + .07 * r.standard_normal()) / (rate * (1.15 - .4 * u)); k += 1
    return g
# but nothing does an 'uack' like a mouth does. these are people saying 'wack', with a much smaller throat
@functools.lru_cache(None)
def mouths():
    o = []
    for n, k in (("wack_gareth", 1.72), ("wack_vincent", 1.86), ("wack_nadine", 1.42), ("wack_fish3", 1.5), ("wack_fish2", 1.14)):
        x = take(n)
        for j, (a, b) in enumerate(bits(x)):
            y = speed(x[a:b], k); y = y[:n_(.15)]; e = np.abs(y); i = int(np.argmax(np.convolve(e, np.ones(200), "same"))); y = y * np.interp(np.arange(len(y)), (0, 90, max(91, i + n_(.03)), max(92, len(y) - 400), len(y)), (0, 1, 1, .5, 0)); t = np.arange(len(y)) / SR
            y = filt(y, both(hp(520, 2), peak(1150, 1.6, 2.6), peak(2250, 2.2, 1.7), lp(5200, 2))); y = soft(norm(y) * (1 - .34 * (.5 + .5 * np.sin(2 * np.pi * 66 * t + j))), 1.6); o.append(norm(y))
    return o
def quack(s, f=None, k=None):  # one frog, talking. it has one voice and it says its word a few times
    r = R(s); M = mouths(); me = r.integers(0, len(M)); k = k or r.choice([1, 2, 2, 3, 3, 4, 5]); sz = (f or r.uniform(860, 1240)) / 1050; m = Mix(1.4, 1); t = 0.
    for i in range(k): x = speed(M[(me + (i % 3 if i else 0)) % len(M)], sz * (1 + .025 * r.standard_normal() - .012 * i)); m.add(x, t, .7 + .3 * r.random()); t += len(x) / SR * r.uniform(.8, 1.05) + r.uniform(.02, .07)
    return norm(m.b[0][:n_(min(1.4, t + .03))])
def peep(s, f=None):
    r = R(s); f = f or r.uniform(2750, 3150); d = r.uniform(.11, .17); return tone(d, f * .94, f * 1.03, .6) * np.sin(np.pi * np.minimum(1, T(d) / d)) ** .7
def chorus(d, n, pn, s, near=0., wet=.5, dark=5200):  # n quacks and pn peeps, all round you
    m = Mix(d, 2, True); r = R(s); Q = [quack(s * 50 + i) for i in range(30)]; F = [(r.uniform(-1, 1), r.random() ** 1.6, r.uniform(0, d), r.uniform(.8, 2.6), r.integers(30)) for _ in range(max(6, n // 5))]
    swell = wander(d, .35, s + 2, .62, 1.)
    for i in range(n):  # they set each other off: one starts and then everybody's talking
        pan, dist, t0, gap, q = F[r.integers(len(F))]; t = r.uniform(0, d)
        if r.random() > swell[n_(t) % len(swell)]: continue
        x = Q[(q + r.integers(3)) % 30]; g = (1 - dist * .9) ** 1.7 * r.uniform(.5, 1); x = filt(x, lp(1500 + 7000 * (1 - dist), 1)); m.add(x, t, g * .8, pan * .92)
    P = [r.uniform(2700, 3200) for _ in range(9)]
    for i, f in enumerate(P):
        t = r.uniform(0, 1); pan = r.uniform(-1, 1); g = r.uniform(.012, .045) * pn
        while t < d: m.add(peep(i * 7 + int(t * 9), f * r.uniform(.995, 1.005)), t, g * (.6 + .4 * r.random()), pan); t += r.uniform(.72, 1.15) if r.random() < .93 else r.uniform(2, 4)
    return m.room(wet, 2.2, dark, s).eq(lp(dark * 1.6, 1))
