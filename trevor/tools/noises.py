#!/usr/bin/env python3
"""Every noise that sunday didn't have. Worked out from numbers, so there's nothing to license.

  python3 trevor/tools/noises.py           # all of them
  python3 trevor/tools/noises.py crunch    # just that one

It borrows its toolkit from living/tools/kit.py. Everything goes in trevor/sound, and list.json says when each one loads.
"""
import json, pathlib, subprocess, sys
H = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(H.parent / "living" / "tools"))
from kit import *
N = {}
def noise(name, p=3, loop=0): return lambda f: N.__setitem__(name, (f, p, loop)) or f
def at(d, *q):  # (time, sound, how loud) ...
    o = np.zeros(n_(d))
    for t, x, g in q: i = n_(t); k = min(len(x), len(o) - i); o[i:i + k] += x[:k] * g
    return o

# somebody telling somebody. p, a lot of s, t
for i in (1, 2, 3, 4):
    def f(i=i):
        r = R(i * 7); a = r.uniform(.085, .13); s = filt(white(a + .05, i), both(bp(5200 + 500 * i, 1.1), hp(2600, 2))) * env(a + .05, (0, 0), (.02, .8), (a * .7, 1), (a, .25), (a + .05, 0))
        s2 = filt(white(.09, i + 20), both(bp(4300 + 400 * i, 1.0), hp(2200, 2))) * env(.09, (0, 0), (.015, .9), (.05, .6), (.09, 0)); t = filt(white(.03, i + 40), bp(3600, .8)) * hit(.03, .004); p = filt(white(.03, i + 60), lp(900, 2)) * hit(.03, .005)
        return at(.36, (0, p, .8), (.016, s, .8), (.016 + a + .035, s2, .6), (.016 + a + .115, t, .8))
    noise(f"psst{i}")(f)
# scissors. two blades sliding, then they meet
for i in (1, 2):
    def f(i=i):
        d = .16; slide = moving(white(.09, i), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (3000 + 26000 * max(0, t)))) ** 2 / .5)) * env(.09, (0, 0), (.03, .5), (.075, 1), (.09, 0))
        return at(d, (0, slide, .35), (.078, modes(.07, (4150 * (1 + .03 * i), 1, .012), (6320, .6, .008), (2480, .5, .006), (8900, .3, .005), s=i), .5), (.078, filt(white(.02, i + 9), bp(2600, .9)) * hit(.02, .002), .5))
    noise(f"snip{i}")(f)
# something sliding across paper
for i in (1, 2, 3):
    def f(i=i):
        d = .36; r = R(i * 3); a = moving(white(d, 70 + i), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (900 + 900 * np.sin(np.pi * min(1, max(0, t) / .24))))) ** 2 / 1.0)); return a * env(d, (0, 0), (.04, .5), (.1 + .02 * r.random(), 1), (.22, .35), (.3, 0), (d, 0)) * .5
    noise(f"slip{i}")(f)
# toast, in the dark. a lot of small breaks, then some chewing
@noise("crunch", 4)
def _():
    d = 1.25; r = R(11); Q = []
    for t0, n, g, w in ((0, 26, 1., .11), (.30, 12, .42, .09), (.56, 10, .34, .09), (.82, 8, .24, .09)):
        for k in range(n):
            t = t0 + w * r.random() ** 1.5; f0 = r.uniform(900, 3400); Q.append((t, modes(.03, (f0, 1, .0024), (f0 * 1.83, .5, .0015), (f0 * .47, .5, .004), s=int(r.integers(1e6))) + filt(white(.03, int(r.integers(1e6))), bp(2300, .6)) * hit(.03, .003) * .8, g * r.uniform(.2, 1)))
        Q.append((t0, filt(white(.12, int(t0 * 100) + 3), both(bp(620, .8), lp(1800, 1))) * env(.12, (0, 0), (.012, 1), (.06, .4), (.12, 0)), g * .8))
    return filt(at(d, *Q), lp(6500, 1))
# lou's music, from the outside: all top, no bottom. it goes round
@noise("tinny", 4, 1)
def _():
    beat = 60 / 116; L = beat * 16; d = L; o = np.zeros(n_(d)); mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
    def add(t, x, g):
        i = n_(t % L); k = min(len(x), len(o) - i); o[i:i + k] += x[:k] * g
        if k < len(x): o[:len(x) - k] += x[k:] * g
    for b in range(32): add(b * beat / 2 + (.018 if b % 2 else 0), filt(white(.05, b % 5), hp(6500, 2)) * hit(.05, .014 if b % 2 else .008), .55 if b % 2 else .34)
    for b in range(16):
        if b % 2: add(b * beat, filt(white(.12, 40 + b % 3), bp(3300, .7)) * hit(.12, .03), .8)
        if b % 4 == 0 or b % 8 == 6: add(b * beat, filt(white(.04, 60), bp(1500, 1.4)) * hit(.04, .008), .5)
    tune = [(0, 76, 1), (1, 79, .5), (1.5, 81, 1.5), (3.5, 79, .5), (4, 76, 1), (5, 74, .5), (5.5, 72, 1.5), (7.5, 74, .5), (8, 76, 1), (9, 79, .5), (9.5, 84, 1.5), (11.5, 83, .5), (12, 79, 1), (13, 76, .5), (13.5, 74, 2)]
    for t, m, l in tune:
        n = l * beat * .92; tt = T(n); f = mtof(m) * (1 + .004 * np.sin(2 * np.pi * 5.5 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR; add(t * beat, (np.sign(np.sin(ph)) * .5 + np.sin(ph * 2) * .3) * env(n, (0, 0), (.01, 1), (n * .5, .6), (n, 0)), .30)
    return filt(o, both(hp(2100, 3), lp(9000, 1), peak(3400, 1.4, 1.7)), circ=True)

# ---------- tuesday
# a word coming undone and winding itself up into something else. a lot of quick little strokes, getting quicker
@noise("knit", 2)
def _():
    d = .42; r = R(21); Q = []; t = 0; g = .062
    while t < .3:
        w = g * .92; k = t / .3; f0 = 1500 + 2600 * k; Q.append((t, moving(white(w + .02, int(r.integers(1e6))), lambda f, u, f0=f0, w=w: np.exp(-(np.log2(np.maximum(f, 30) / (f0 * (1 + .5 * max(0, u) / w)))) ** 2 / .7)) * env(w + .02, (0, 0), (w * .25, .8), (w * .8, 1), (w + .02, 0)), .55 + .45 * r.random())); t += g; g *= .86
    return at(d, *Q, (.3, filt(white(.03, 5), bp(2100, .9)) * hit(.03, .004), .7))
# ink going back the way it came. the same scribbling, backwards, running out
@noise("gone", 3)
def _():
    d = 1.5; r = R(22); Q = []; t = 0; g = .058
    while t < 1.2:
        w = g * .9; k = t / 1.2; f0 = 3300 * (.36 ** k); Q.append((t, moving(white(w, int(r.integers(1e6))), lambda f, u, f0=f0, w=w: np.exp(-(np.log2(np.maximum(f, 30) / (f0 * (1.35 - .4 * max(0, u) / w)))) ** 2 / .55)) * env(w, (0, 0), (w * .82, 1), (w, 0), p=1.6), (1 - .72 * k) * (.7 + .3 * r.random()))); t += g; g *= 1.055
    return at(d, *Q)
# a very small motorcycle
@noise("rev", 4)
def _():
    d = 1.5; f = env(d, (0, 30), (.14, 34), (.34, 88), (.5, 104), (.72, 52), (.86, 78), (1.0, 112), (1.24, 58), (d, 34)); ph = np.cumsum(f) / SR; r = R(23); o = np.zeros(n_(d)); last = -1
    for i, p in enumerate(np.floor(ph).astype(int)):
        if p != last:
            last = p; k = min(1.25, .55 + f[i] / 160); x = filt(white(.028, int(r.integers(1e6))), both(bp(430 + 2.6 * f[i], .8), lp(2600, 1))) * hit(.028, .0052) * 2.2 + modes(.028, (172, 1, .009), (246, .5, .006), s=p); m = min(len(x), len(o) - i); o[i:i + m] += x[:m] * k * (.75 + .5 * r.random()) * (1 if p % 2 else .72)
    return filt(soft(o, 1.6), both(hp(115, 2), peak(640, 1.5, 1.8), lp(4200, 1))) * env(d, (0, 0), (.03, 1), (1.2, 1), (d, 0))
# the bear. he's nice
@noise("growl", 4)
def _():
    d = .95; f = env(d, (0, 62), (.18, 84), (.5, 74), (d, 52)) * (1 + .05 * (wander(d, 24, 3) - .5)); ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1; rough = 1 - .5 * (np.sin(2 * np.pi * ph / 2) > .2)
    x = filt(saw * rough, both(plus(bp(310, 3.4), lambda q: .6 * bp(640, 4)(q), lambda q: .22 * bp(1250, 4)(q)), hp(90, 2))) + filt(white(d, 24), both(bp(520, 1), lp(1600, 1))) * .05
    return x * env(d, (0, 0), (.07, .7), (.2, 1), (.55, .7), (.8, .2), (d, 0))
# somebody who has only just got a guitar. nothing held down, then an e minor, more or less, then he misses one
buzz = lambda x, on: x + filt(np.clip(x * 6, -.5, .5), both(hp(1500, 1), lp(5200, 1))) * .5 if on else x
for i, (N_, z) in enumerate((((82.4, 110, 146.8, 196, 246.9, 329.6), -1), ((82.4, 123.5, 164.8, 196, 246.9, 329.6), 1), ((98, 123.5, 146.8, 196, 261.6, 370), 4)), 1):
    def f(i=i, N_=N_, z=z):
        d = 1.5; r = R(30 + i); down = i != 3; O = list(enumerate(N_)); O = O if down else O[::-1]; Q = [(j * (.021 + .008 * r.random()), buzz(pluck(hz * 2 ** (r.uniform(-14, 14) / 1200), d - .2, .42, .2, .996, 100 * i + q), q == z), .8 + .25 * r.random() - .07 * q) for j, (q, hz) in enumerate(O)]
        x = at(d, *Q); x = x + filt(x, bp(105, 3)) * .6 + filt(x, bp(208, 4)) * .5; return filt(x, both(hp(85, 2), peak(2600, 1.2, 1.3), lp(5200, 1))) * env(d, (0, 1), (.7, .7), (d, 0))
    noise(f"strum{i}", 4)(f)
# the thing you get in a party bag. it goes out, and it comes back
@noise("fweee", 4)
def _():
    d = .92; f = env(d, (0, 300), (.05, 455), (.3, 520), (.52, 505), (.62, 380), (.74, 250), (d, 200)) * (1 + .035 * np.sin(2 * np.pi * 31 * T(d)) + .02 * (wander(d, 60, 4) - .5)); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.tanh(2.6 * (np.sin(ph) + .34 * np.sin(2 * ph + .5) + .2 * np.sin(3 * ph)))
    x = filt(x, both(peak(1150, 1.6, 2.4), peak(2300, 2, 1.8), hp(330, 2), lp(4300, 1))) * env(d, (0, 0), (.025, 1), (.5, .92), (.66, .35), (.76, 0), (d, 0)); p = moving(white(d, 26), lambda q, t: np.exp(-(np.log2(np.maximum(q, 30) / 3700)) ** 2 / .8)) * (wander(d, 70, 6) ** 3) * env(d, (0, 0), (.04, 1), (.3, .5), (.55, .4), (.62, 1), (.84, .3), (d, 0))
    return x * .5 + p * .5
# one sheet out of the copier
@noise("copier", 4)
def _():
    d = .5; whir = filt(np.sign(tone(d, 118, 124)) * .3 + white(d, 27) * .22, both(bp(720, .8), hp(200, 2))) * env(d, (0, 0), (.05, .7), (.2, 1), (.32, .3), (d, 0)); slide = moving(white(.24, 28), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (1900 + 7000 * max(0, t)))) ** 2 / .8)) * env(.24, (0, 0), (.06, .5), (.17, 1), (.24, 0))
    clunk = modes(.08, (190, 1, .018), (415, .6, .01), (980, .35, .006), s=2) + filt(white(.08, 29), bp(1300, .7)) * hit(.08, .007) * .8; return at(d, (0, whir, .55), (0, clunk, .7), (.1, slide, .22), (.33, clunk, .5), (.335, filt(white(.05, 31), bp(2900, .8)) * hit(.05, .009), .3))
# a ball and chain, but not a very heavy one
@noise("clank", 4)
def _():
    d = .85; r = R(32); link = lambda s: modes(.2, (1870 * (1 + .12 * r.random()), 1, .03), (3120 * (1 + .1 * r.random()), .7, .022), (4710 * (1 + .1 * r.random()), .5, .014), (7300, .25, .008), s=s) + filt(white(.2, s), bp(4200, 1)) * hit(.2, .0025) * .6
    Q = [(t, link(40 + i), g) for i, (t, g) in enumerate(((0, .5), (.06, .34), (.1, .45), (.17, .3), (.21, .4), (.3, .22), (.47, .16), (.53, .1)))]; return at(d, *Q, (.27, modes(.3, (96, 1, .05), (152, .5, .03), s=3) + filt(white(.3, 33), lp(700, 2)) * hit(.3, .012) * .7, 1.0))
# one of those cameras you throw away afterwards. click, then you have to wind it on
@noise("shutter", 4)
def _():
    d = 1.05; r = R(34); tick = lambda s, f, g=.0022: filt(white(.03, s), bp(f, 1.1)) * hit(.03, g) + modes(.03, (f * .62, .5, .004), (f * 1.4, .3, .002), s=s) * .5; Q = [(0, tick(1, 2500, .0035), 1), (.034, tick(2, 3300), .7)]; t = .4
    for i in range(17): Q.append((t, tick(10 + i, 2850 + 90 * (i % 3)), .15 + .05 * r.random())); t += .024 + .004 * r.random() + (.05 if i == 8 else 0)
    return at(d, *Q, (.012, tone(.5, 7400, 8600) * env(.5, (0, 0), (.05, .02), (.5, 0)), 1), (.37, filt(white(.52, 36), bp(1900, 1)) * env(.52, (0, 0), (.05, .5), (.24, .5), (.27, .1), (.31, .5), (.5, .4), (.52, 0)), .035))
# she lives up there now
@noise("tweet", 4)
def _():
    def chirp(d, a, b, c): f = env(d, (0, a), (d * .35, b), (d, c)); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .12 * np.sin(2 * ph)) * env(d, (0, 0), (d * .2, 1), (d * .6, .7), (d, 0))
    return at(.62, (0, chirp(.07, 3100, 4700, 3900), .8), (.11, chirp(.06, 3300, 5100, 4300), .7), (.24, chirp(.05, 4200, 4700, 3600), .6), (.31, chirp(.05, 4200, 4800, 3600), .65), (.38, chirp(.09, 4100, 5000, 2900), .7)) + filt(white(.62, 37), bp(4200, .8)) * .004
# it's only a word. it's heavier than it looks
@noise("thud", 3)
def _():
    d = .8; body = tone(d, 128, 47, .35) * hit(d, .11, .002) * .55 + tone(d, 74, 41, .5) * hit(d, .16, .004) * .3 + modes(d, (236, 1, .05), (347, .7, .034), (508, .4, .02), s=5) * .5; smack = filt(white(.12, 38), both(lp(1500, 2), hp(160, 1))) * hit(.12, .018) * 1.2 + filt(white(.12, 39), bp(2100, .7)) * hit(.12, .006) * .35; rattle = filt(white(d, 41), bp(1500, .8)) * (wander(d, 46, 9) ** 4) * env(d, (0, 0), (.05, 0), (.09, .3), (.3, .08), (.5, 0), (d, 0))
    return at(d, (0, body, 1), (0, smack, .8), (0, rattle, .5))
# they've only got the one song
@noise("beat", 4)
def _():
    b = 60 / 106; d = b * 2 + .3; kick = tone(.22, 150, 48, .3) * hit(.22, .06, .001) + filt(white(.22, 1), bp(1900, 1)) * hit(.22, .003) * .25; sn = filt(white(.2, 2), both(bp(2300, .6), hp(300, 1))) * hit(.2, .05) + modes(.2, (190, .6, .03), (330, .4, .02), s=1); hh = lambda s: filt(white(.06, s), hp(7000, 2)) * hit(.06, .014)
    stab = lambda F, l: sum(np.tanh(1.8 * np.sin(2 * np.pi * f * T(l) + 2.2 * np.sin(2 * np.pi * f * 2 * T(l)) * np.exp(-T(l) / .05))) for f in F) * env(l, (0, 0), (.004, 1), (l * .6, .5), (l, 0)) * .16
    Q = [(0, kick, 1), (b * .75, kick, .7), (b * 1.5, kick, .85), (b, sn, .5), (b * 2, sn, .42)] + [(b * k / 4 + (.02 if k % 2 else 0), hh(50 + k), .2 if k % 4 == 2 else .12) for k in range(8)]; return filt(at(d, *Q, (0, stab((349.2, 440, 523.3), .17), 1), (b * .75, stab((349.2, 440, 523.3), .12), .9), (b * 1.25, stab((392, 493.9, 587.3), .3), 1)), both(hp(95, 1), lp(8500, 1)))
# where's the wind coming from
@noise("whoosh", 4)
def _():
    d = .95; a = moving(white(d, 42), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (360 + 1500 * np.sin(np.pi * min(1, max(0, t) / d)) ** 2))) ** 2 / .5)); return a * env(d, (0, 0), (.16, .45), (.42, 1), (.66, .4), (d, 0)) * (.8 + .4 * wander(d, 9, 5))

# gum. a name, really, coming off somebody
@noise("stretch", 3)
def _():
    d = .3; ph = 2 * np.pi * np.cumsum(env(d, (0, 150), (d * .6, 215), (d, 262))) / SR; saw = sum(np.sin(k * ph) / k for k in range(1, 16)); return filt(saw * (.4 + .6 * wander(d, 40, 7) ** 2), bp(1150, .9)) * env(d, (0, 0), (.03, .7), (d * .7, 1), (d, 0)) + filt(white(d, 71), bp(2600, 1.2)) * env(d, (0, 0), (.05, .1), (d * .6, .22), (d, 0)) * .35
@noise("pop", 3)
def _():
    d = .17; ph = 2 * np.pi * np.cumsum(env(d, (0, 290), (.016, 560), (.05, 1120), (d, 1240))) / SR; return at(d, (0, (np.sin(ph) + .16 * np.sin(2 * ph)) * env(d, (0, 0), (.003, 1), (.034, .62), (.08, .07), (d, 0)), 1), (0, filt(white(.03, 72), both(hp(1800, 1), lp(7000, 1))) * hit(.03, .005), .5))

# everything after this is downstairs, so it comes up through the floor
floor = lambda x, hz=820: filt(x, both(lp(hz, 1.4), hp(95, 1), peak(240, 1.2, 1.7), peak(520, 1.6, 1.4)))
# a phone with a bell in it
@noise("ring", 4)
def _():
    d = 1.75; o = np.zeros(n_(d)); r = R(83); bell = lambda f, s: modes(.5, (f, 1, .16), (f * 2.76, .5, .07), (f * 5.4, .25, .03), (f * .5, .3, .1), s=s) + filt(white(.5, s), bp(3000, 1)) * hit(.5, .0015) * .4
    A, B = bell(1180, 1), bell(1490, 2)
    for i in range(25): x = (A if i % 2 else B) * (.8 + .3 * r.random()); a = n_(.01 + i * .046); k = min(len(x), len(o) - a); o[a:a + k] += x[:k]
    return floor(o, 1250) * env(d, (0, 1), (1.3, .9), (d, 0))
# mom, but only the tune of it. do-ro-thy. phone.
@noise("yell", 4)
def _():
    d = 1.6; f = env(d, (0, 300), (.05, 392), (.22, 400), (.27, 330), (.36, 322), (.4, 350), (.5, 300), (.66, 262), (.78, 330), (.86, 440), (1.06, 452), (1.3, 370), (d, 300)) * (1 + .012 * np.sin(2 * np.pi * 5.6 * T(d))) * (1 + .02 * (wander(d, 30, 84) - .5)); ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1
    g = env(d, (0, 0), (.03, 1), (.2, .95), (.255, .25), (.29, .7), (.36, .62), (.385, .25), (.42, .85), (.55, .75), (.7, 0), (.775, 0), (.81, .12), (.85, 1), (1.12, 1), (1.32, .45), (1.42, .3), (1.5, 0), (d, 0)); F1, F2 = env(d, (0, 620), (.12, 800), (.3, 700), (.44, 640), (.7, 600), (.8, 620), (.9, 880), (1.2, 760), (d, 500)), env(d, (0, 1200), (.12, 950), (.3, 1300), (.46, 2100), (.7, 2200), (.8, 1000), (.9, 980), (1.2, 850), (d, 1500))
    at_ = lambda t: min(len(F1) - 1, max(0, int(t * SR))); x = moving(saw + white(d, 85) * .05, lambda q, t: .9 / np.sqrt(1 + ((q - F1[at_(t)]) / 90) ** 2) + .45 / np.sqrt(1 + ((q - F2[at_(t)]) / 130) ** 2) + .06); return floor(soft(filt(x, tilt(7)) * g * 1.4, 1.3), 1500)
# her, on the stairs. going away, and then coming back
def feet(d, hits, seed):
    r = R(seed); Q = []
    for i, (t, g) in enumerate(hits):
        f = 82 * r.uniform(.88, 1.14); Q.append((t, tone(.3, f * 1.5, f * .8, .4) * hit(.3, .05, .003) * .5 + modes(.3, (f * 2.7, .6, .034), (f * 5.3, .8, .026), (f * 7.9, .6, .018), (f * 12.4, .3, .01), s=seed + i) * 1.1 + filt(white(.3, seed + 30 + i), both(lp(2200, 1.5), hp(380, 1))) * hit(.3, .016) * 2.6, g))
        if i in (2, 5): k = .16; ph = 2 * np.pi * np.cumsum(env(k, (0, 420), (.07, 520), (k, 470)) * (1 + .03 * wander(k, 90, i))) / SR; Q.append((t + .03, filt(np.sign(np.sin(ph)) * (wander(k, 140, seed + i) > .45), bp(900, 1.4)) * env(k, (0, 0), (.03, .5), (.1, .35), (k, 0)), g * .16))
    return at(d, *Q)
@noise("stairsdn", 4)
def _(): t = [0]; [t.append(t[-1] + w) for w in (.3, .24, .2, .19, .18, .185, .18, .2, .21)]; return feet(2.3, [(a, .95 * .76 ** i) for i, a in enumerate(t)], 86)
@noise("stairsup", 4)
def _(): t = [0]; [t.append(t[-1] + w) for w in (.19, .18, .185, .18, .19, .2, .22, .27)]; return feet(2.1, [(a, .16 * 1.24 ** i) for i, a in enumerate(t)], 87)
# he can smell a sandwich
@noise("sniff", 4)
def _():
    d = .78; s = lambda l, f, i: moving(white(l, i), lambda q, t: np.exp(-(np.log2(np.maximum(q, 30) / (f * (1 + .7 * max(0, t) / l)))) ** 2 / .55)) * env(l, (0, 0), (l * .5, .8), (l * .86, 1), (l, 0)); return at(d, (0, s(.1, 1300, 88), .7), (.17, s(.1, 1450, 89), .8), (.36, s(.3, 1150, 90), 1))
# the seven buttons she pushes. each one's two notes at once, like a real phone
for i, (a, b) in {0: (941, 1336), 1: (697, 1209), 2: (697, 1336), 4: (770, 1209), 5: (770, 1336)}.items():
    def f(i=i, a=a, b=b):
        d = .17; t = T(d); x = np.sin(2 * np.pi * a * t) + 1.2 * np.sin(2 * np.pi * b * t); click = filt(white(.02, 95 + i), bp(2400, .9)) * hit(.02, .002); return filt(np.tanh(x * .9) * env(d, (0, 0), (.006, 1), (.13, 1), (.15, 0), (d, 0)), both(hp(420, 2), lp(3300, 2))) * .8 + at(d, (0, click, .5))
    noise(f"dial{i}", 3)(f)
# somebody picks it up. or puts it down
@noise("hook", 3)
def _():
    d = .5; clack = lambda s, g=.006: modes(.12, (820, 1, .014), (1730, .8, .01), (2950, .5, .007), (4300, .3, .004), s=s) + filt(white(.12, s + 60), bp(2100, .8)) * hit(.12, g) * .9; ding = modes(.4, (2140, 1, .13), (5200, .3, .05), s=7) * .16
    return at(d, (0, clack(1), .8), (.055, clack(2, .004), .55), (.07, ding, 1), (.13, clack(3, .003), .22))
# the line, when you've got hold of it
@noise("crackle", 4)
def _():
    d = .8; r = R(97); hiss = filt(white(d, 98), both(bp(1900, .6), hp(500, 2), lp(3300, 2))) * (wander(d, 34, 99) ** 3) * 1.4; o = hiss
    for i in range(60): a = r.random() * .7; x = filt(white(.02, 1200 + i), bp(r.uniform(900, 3200), 1.2)) * hit(.02, .0016) * (.3 + r.random()); k = n_(a); m = min(len(x), len(o) - k); o[k:k + m] += x[:m]
    return o * env(d, (0, 0), (.01, 1), (.5, .9), (.7, .25), (d, 0))

# ---------- the rest of the week ----------
def room(x, t=1.2, g=.35, top=3000, s=300, circ=False):  # how big the place is
    d = t * 1.4; r = np.random.default_rng(s).standard_normal(n_(d)) * np.exp(-T(d) / (t / 4.6)); r = filt(r, both(lp(top, 1), hp(160, 1))); r /= np.sqrt(np.sum(r * r)); x = x if circ else np.pad(x, (0, n_(t * .8))); return x + (cconv if circ else conv)(x, r)[:len(x)] * g * (2.4 if circ else 1.1)
AH = {"a": (760, 1180), "o": (520, 900), "e": (530, 1800), "i": (320, 2250), "u": (340, 880), "uh": (610, 1250)}
def gab(d, s, f0, busy=.8):  # somebody talking, too far off to hear what. goes round
    r = R(s); src = np.zeros(n_(d)); g = np.zeros(n_(d)); F1 = np.full(n_(d), 500.); F2 = np.full(n_(d), 1300.); t = r.uniform(0, .4); ph = 0.
    while t < d - .3:
        for _ in range(int(r.integers(3, 11))):
            l = r.uniform(.09, .24)
            if t + l > d - .12: break
            a, b = n_(t), n_(t + l); m = b - a; u = np.linspace(0, 1, m); f = f0 * (1.12 - .2 * u + .3 * r.random() * np.sin(3 * u)) * r.uniform(.9, 1.16); p = ph + np.cumsum(f) / SR; ph = p[-1]; src[a:b] = 2 * (p % 1) - 1; g[a:b] = np.sin(np.pi * u ** .7) * r.uniform(.4, 1); v = list(AH.values())[int(r.integers(6))]; F1[a:b], F2[a:b] = v; t += l * r.uniform(.95, 1.25)
        t += r.uniform(.15, 1.1) / busy
    at_ = lambda t: min(len(F1) - 1, max(0, int(t * SR))); src = src + white(d, s + 1) * .05
    return moving(src * g, lambda q, t: (1 / (1 + ((q - F1[at_(t)]) / 95) ** 2) + .5 / (1 + ((q - F2[at_(t)]) / 140) ** 2) + .04) / (1 + (q / 3200) ** 2))
def crowd(d, n, s, low=105, high=290, busy=.8):
    r = R(s); o = np.zeros(n_(d))
    for i in range(n): x = gab(d, s * 100 + i, low * (high / low) ** r.random(), busy); o += np.roll(x, int(r.integers(len(o)))) * r.uniform(.35, 1)
    return o
# everybody, at school
@noise("hall", 3, 1)
def _():
    d = 11.; r = R(5); o = crowd(d, 16, 21); o = filt(room(o, 1.1, .5, 2600, circ=True), both(lp(2600, 1), hp(150, 1)), True) ; o /= np.abs(o).max()
    for i in range(7): t = r.uniform(.2, d - 1); x = modes(.4, (r.uniform(1900, 3600), 1, .03), (r.uniform(4000, 6000), .5, .015), s=i) * r.uniform(.05, .14); k = n_(t); o[k:k + len(x)] += x
    return o
# three hundred people being quiet
@noise("gym", 4, 1)
def _():
    d = 13.; r = R(6); o = crowd(d, 11, 31, busy=.35) * .8; o = filt(room(o, 2.6, .9, 1500, circ=True), both(lp(1300, 1), hp(110, 1)), True); o /= np.abs(o).max(); air = filt(white(d, 61), both(lp(420, 1), hp(60, 1)), True); o += air / np.abs(air).max() * .22; Q = np.zeros(n_(d))
    for t in (2.1, 6.4, 9.9): f = r.uniform(180, 260); x = filt(white(.16, int(t * 10)), both(bp(f * 3, .8), hp(250, 1))) * env(.16, (0, 0), (.012, 1), (.06, .4), (.16, 0)); k = n_(t); Q[k:k + len(x)] += x * 1.5; k = n_(t + .24); Q[k:k + len(x)] += x
    for t in (4.4, 8.1, 11.2): x = filt(np.sign(tone(.3, r.uniform(110, 150), r.uniform(150, 210))) * (wander(.3, 120, int(t)) > .5), bp(700, 1.2)) * env(.3, (0, 0), (.1, .5), (.3, 0)); k = n_(t); Q[k:k + len(x)] += x * .2
    return o + room(Q, 2.4, .8, 1800, circ=True) * .22
# all of them, in one kitchen
@noise("kitchen", 4, 1)
def _():
    d = 12.; r = R(8); o = crowd(d, 9, 41, 120, 330, 1.3); o = filt(room(o, .5, .5, 3600, circ=True), both(lp(3400, 1), hp(170, 1)), True); o /= np.abs(o).max()
    for i in range(15): t = r.uniform(.1, d - .7); f = r.uniform(2100, 4200); x = modes(.5, (f, 1, .05), (f * 1.52, .6, .03), (f * 2.3, .3, .015), s=i) * r.uniform(.1, .3); k = n_(t); o[k:k + len(x)] += x
    for t, n, f in ((2.7, 5, 310), (7.9, 6, 210)):  # somebody thinks something's funny
        for i in range(n): l = .12; x = gabha(l, f * (1.1 - .05 * i), i) * .55 * .86 ** i; k = n_(t + i * .185); o[k:k + len(x)] += x
    return o
def gabha(l, f, s):
    p = np.cumsum(np.linspace(f * 1.1, f * .9, n_(l))) / SR; x = 2 * (p % 1) - 1 + white(l, s + 700) * .4; return filt(x, both(plus(bp(760, 1.5), bp(1250, 1.6)), lp(3000, 1))) * env(l, (0, 0), (.02, 1), (.07, .6), (l, 0))
# the pipes, at night. it ticks when it's warming up
@noise("radiator", 3, 1)
def _():
    d = 14.; r = R(9); hiss = filt(white(d, 91), both(bp(3800, .7), hp(1500, 1)), True) * wander(d, .5, 92, .3, 1) * .10; hum = filt(white(d, 93), both(bp(118, 3), lp(300, 2)), True); o = hiss + hum / np.abs(hum).max() * .10; t = .6
    while t < d - .6:
        n = int(r.integers(1, 5))
        for i in range(n):
            if t > d - .5: break
            f = r.uniform(1250, 1700); x = modes(.22, (f, 1, .02), (f * 2.41, .5, .012), (f * .53, .6, .03), s=int(t * 100)) * r.uniform(.25, .9); k = n_(t); o[k:k + len(x)] += x; t += r.uniform(.09, .34)
        t += r.uniform(.7, 2.6)
    for t in (5.2, 11.1): x = sum(np.pad(bubble(r.uniform(150, 260), .03), (n_(i * .07), n_(.6 - i * .07)))[:n_(.6)] for i in range(6)) * .3; k = n_(t); o[k:k + len(x)] += x
    return o
# there's a fan in the bathroom, and it's as old as she is
@noise("fan", 3, 1)
def _():
    d = 6.; w = np.round(np.array([29, 58, 87, 116, 174, 232, 348]) * d) / d; o = sum(np.sin(2 * np.pi * f * T(d) + i) * a for i, (f, a) in enumerate(zip(w, (.2, .8, .3, .6, .3, .2, .1)))); air = filt(white(d, 71), both(lp(1500, 1), hp(140, 1)), True); o = o / np.abs(o).max() * .5 + air / np.abs(air).max() * .8; rat = np.zeros(n_(d)); k = 0
    for i in range(int(d * 7)): x = modes(.05, (2300, 1, .006), (3900, .5, .004), s=i % 3) * (.05 + .1 * (i % 7 == 0)); k = n_(i / 7); rat[k:k + len(x)] += x[:len(rat) - k]
    return o + rat
# snow doesn't make a noise. this is that
@noise("snow", 4, 1)
def _():
    d = 12.; a = filt(white(d, 81), both(lp(520, 1), hp(70, 1)), True) * wander(d, .4, 82, .55, 1); b = filt(white(d, 83), both(bp(5200, .8), hp(3000, 1)), True) * wander(d, 3, 84, .1, 1) ** 2; return a / np.abs(a).max() + b / np.abs(b).max() * .10
# off the pond
for i in (1, 2, 3):
    def f(i=i):  # a boot, in snow. it squeaks
        d = .4; r = R(i * 17); Q = [];
        for k in range(46): t = .01 + .2 * r.random() ** .8; Q.append((t, filt(white(.03, i * 100 + k), bp(r.uniform(900, 3600), 1.2)) * hit(.03, .0035), r.uniform(.2, 1)))
        body = filt(white(.3, i + 640), both(lp(700, 1), hp(120, 1))) * env(.3, (0, 0), (.02, 1), (.12, .5), (.3, 0)) * 2.4; return filt(at(d, (0, body, 1), *Q), lp(5200, 1))
    noise(f"step{i}", 4)(f)
for i in (1, 2, 3):
    def f(i=i):
        d = .5; x = moving(white(d, i + 650), lambda q, t: np.exp(-(np.log2(np.maximum(q, 30) / (2700 + 500 * i + 2600 * max(0, t)))) ** 2 / .42) + .25 * np.exp(-(np.log2(np.maximum(q, 30) / 900)) ** 2 / .5)); return x * (.7 + .3 * wander(d, 60, i)) * env(d, (0, 0), (.05, .7), (.16, 1), (.34, .4), (d, 0))
    noise(f"skate{i}", 4)(f)
# the ice, singing. the high part gets there first
@noise("ice", 4)
def _():
    d = 5.; o = np.zeros(n_(d))
    for t0, g, k in ((0, 1, 1.), (.42, .5, .86), (.95, .3, .74), (1.9, .55, .62), (2.5, .22, .55)):
        l = 1.7; t = T(l); f = 150 * k + 3400 * k * np.exp(-t / .052) + 420 * k * np.exp(-t / .3); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .42) * np.minimum(1, t / .002); i = n_(t0); m = min(len(x), len(o) - i); o[i:i + m] += x[:m] * g
    moan = tone(3.6, 96, 71) * env(3.6, (0, 0), (.6, .5), (1.6, .4), (3.6, 0)) + tone(3.6, 143, 109) * env(3.6, (0, 0), (.4, .25), (3.6, 0)); o[n_(.1):n_(.1) + len(moan)] += moan * .5; return room(o, 3.2, .8, 2600)[:n_(6.5)] * env(6.5, (0, 1), (5, 1), (6.5, 0))
@noise("foil", 4)
def _():
    d = 1.0; r = R(12); Q = []
    for k in range(150): t = min(.9, abs(r.choice([.12, .38, .62], p=[.4, .35, .25]) + r.normal(0, .06))); f = r.uniform(3200, 9000); Q.append((t, modes(.012, (f, 1, .0011), (f * 1.4, .5, .0008), s=k) + filt(white(.012, k + 900), bp(f, 1)) * hit(.012, .001), r.uniform(.1, 1) ** 2))
    return at(d, *Q)
@noise("yap", 4)
def _():
    def one(s, k):
        l = .13; f = env(l, (0, 480 * k), (.03, 980 * k), (.07, 900 * k), (l, 420 * k)); p = np.cumsum(f) / SR; x = 2 * (p % 1) - 1 + white(l, s) * .5; return filt(x, plus(bp(1150, 1.3), bp(2300, 1.5))) * env(l, (0, 0), (.008, 1), (.07, .8), (l, 0))
    return at(.5, (0, one(1, 1.), 1), (.21, one(2, 1.08), .8))
# three hundred people, all at once
def sung(d, s, f, v, breath=.06):  # f: hz at each moment
    p = np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * (5 + s % 3 * .4) * T(d) + s) + .006 * (wander(d, 9, s) - .5))) / SR + (s * .37) % 1; x = 2 * (p % 1) - 1 + white(d, s) * breath; F1, F2 = AH[v]; return filt(x, both(plus(bp(F1, 2.2), lambda q: .5 * bp(F2, 2.6)(q), lambda q: .12 * bp(2700, 2)(q)), lp(3600, 1)))
@noise("awww", 4)
def _():
    d = 1.7; r = R(14); o = np.zeros(n_(d + .3))
    for i in range(22): b = r.choice([1, 1, 2, .55]) * r.uniform(190, 250); f = env(d, (0, b * .96), (.25, b * 1.14), (1.1, b * .86), (d, b * .72)); x = sung(d, 40 + i, f, "o", .12) * env(d, (0, 0), (.16, .8), (.5, 1), (1.1, .6), (d, 0)); k = n_(r.uniform(0, .22)); o[k:k + len(x)] += x * r.uniform(.4, 1)
    return room(o, 1.3, .4, 3000)
@noise("gasp", 4)
def _():
    d = .62; r = R(15); o = np.zeros(n_(d + .3))
    for i in range(26): f1 = r.uniform(650, 1100); x = moving(white(d, 800 + i), lambda q, t: np.exp(-(np.log2(np.maximum(q, 30) / (f1 * (1 + 1.1 * max(0, t) / d)))) ** 2 / .3) + .5 * np.exp(-(np.log2(np.maximum(q, 30) / (f1 * 2.6))) ** 2 / .22)) * env(d, (0, 0), (.09, .5), (.36, 1), (.44, .2), (d, 0)); k = n_(r.uniform(0, .16)); o[k:k + len(x)] += x * r.uniform(.4, 1)
    for i in range(7): f = r.uniform(280, 420); x = sung(.4, 900 + i, env(.4, (0, f), (.3, f * 1.5), (.4, f * 1.6)), "uh", .5) * env(.4, (0, 0), (.1, .4), (.28, .7), (.4, 0)); k = n_(r.uniform(.02, .2)); o[k:k + len(x)] += x * .25
    return room(o, 1.8, .4, 3200)
@noise("choir", 4)
def _():  # it's four people
    d = 4.2; o = np.zeros(n_(d)); N4 = [[(0, 60), (1.4, 62), (2.6, 60)], [(0, 64), (1.4, 65), (2.6, 64)], [(0, 67), (1.4, 67), (2.6, 67)], [(0, 72), (1.4, 71), (2.6, 72)]]
    for i, L in enumerate(N4):
        for off, g in ((0, 1), (.013, .7)):
            f = np.zeros(n_(d)) + 440.; 
            for t, m in L: f[n_(t):] = 440 * 2 ** ((m - 69 + (.0, .12, -.1, .26)[i] + off * 6) / 12)
            f = filt(f - f[0], lp(9, 1)) + f[0]; o += sung(d, 60 + i * 2 + int(off * 100), f, "u" if i % 2 else "o", .05) * env(d, (0, 0), (.25, .9), (1.3, 1), (1.42, .75), (1.7, 1), (2.6, .8), (2.9, 1), (3.5, .8), (d, 0)) * g
    return room(o, 2.2, .5, 2800)
@noise("nose", 4)
def _():
    r = R(16); o = np.zeros(n_(2.4))
    for i, (t, g, f) in enumerate(((0, 1, 210), (.5, .5, 330), (.72, .4, 160), (1.15, .35, 260), (1.3, .5, 380))):
        l = .42; p = np.cumsum(env(l, (0, f), (.1, f * 1.5), (l, f * .9)) * (1 + .25 * wander(l, 70, i))) / SR; x = (np.sign(np.sin(2 * np.pi * p)) * .5 + white(l, 760 + i) * .9) * (wander(l, 60, i + 3) > .25); x = filt(x, plus(bp(800, 1), bp(1900, 1.2))) * env(l, (0, 0), (.03, .8), (.2, 1), (.33, .5), (l, 0)); k = n_(t); o[k:k + len(x)] += x * g
    return room(o, 1.5, .3, 2600)
@noise("mic", 4)
def _():
    d = 1.8; thump = lambda s: filt(white(.2, s), lp(300, 2)) * hit(.2, .03) * 6 + modes(.2, (92, 1, .05), (140, .6, .03), s=s) * .9; t = T(d); sq = np.sin(2 * np.pi * np.cumsum(2380 + 60 * np.minimum(1, t / .9)) / SR) * env(d, (0, 0), (.62, 0), (.95, .12), (1.18, .34), (1.26, .05), (1.4, 0), (d, 0)); return room(at(d, (0, thump(1), .8), (.21, thump(2), 1)) + sq, 1.6, .3, 3800)
# the pen
@noise("roll", 4)
def _():
    d = 1.9; r = R(18); tick = lambda s: modes(.05, (3100 * r.uniform(.95, 1.05), 1, .005), (5400, .5, .003), (1500, .5, .006), s=s); Q = [(0, tick(1), 1), (.09, tick(2), .6), (.15, tick(3), .4)]; t = .22; w = .034; g = .42
    while t < 1.75: Q.append((t, tick(int(t * 100)), g * r.uniform(.7, 1))); t += w; w *= 1.052; g *= .97
    return at(d, *Q)
@noise("away", 4)
def _():
    r = R(19); o = np.zeros(n_(3.4)); t = 0; g = 1.
    for i in range(10): x = modes(.16, (118, 1, .03), (240, .5, .02), s=i) + filt(white(.16, 820 + i), both(bp(1500, .8), hp(300, 1))) * hit(.16, .008) * 1.4; k = n_(t); m = min(len(x), len(o) - k); o[k:k + m] += filt(x, lp(5200 * g + 500, 1))[:m] * g; t += .27 * r.uniform(.94, 1.08); g *= .83
    return room(o, 2.2, .45, 2600)[:n_(4)]
for i in (1, 2, 3):
    def f(i=i): d = .2; return modes(d, (150 * (1 + .1 * i), 1, .02), (320, .5, .014), (900, .3, .006), s=i) + filt(white(d, 830 + i), both(bp(1300 + 200 * i, .9), hp(300, 1))) * hit(d, .009) * 1.2
    noise(f"shoe{i}", 4)(f)
for i in (1, 2):
    def f(i=i): d = .34; return filt(white(d, 840 + i), both(bp(1000 + 250 * i, .7), lp(2600, 1))) * env(d, (0, 0), (.05, .5), (.16, 1), (.2, .3), (d, 0)) * (.6 + .4 * wander(d, 40, i)) + at(d, (.19, modes(.14, (105, 1, .025), s=i), .55))
    noise(f"slipper{i}", 4)(f)
@noise("shut", 4)
def _(): d = .6; return at(d, (0, moving(white(.1, 850), lambda q, t: np.exp(-(np.log2(np.maximum(q, 30) / (900 + 9000 * max(0, t)))) ** 2 / .8)) * env(.1, (0, 0), (.08, 1), (.1, .2)), .5), (.085, modes(.4, (74, 1, .06), (131, .7, .04), (210, .4, .025), s=4) * 1.2 + filt(white(.4, 851), both(lp(1800, 1), hp(90, 1))) * hit(.4, .022) * 2.2, 1))
@noise("doorbell", 4)
def _(): d = 2.6; q = lambda f: modes(1.9, (f, 1, .6), (f * 2.01, .3, .3), (f * 2.99, .12, .14), (f * 4.2, .05, .06), s=3); return at(d, (0, q(659.3), 1), (.62, q(523.3), 1)) * env(d, (0, 1), (2.1, 1), (d, 0))
def rap(Q, body, s): return at(1.1, *[(t, modes(.16, (body, 1, .022), (body * 2.3, .6, .013), (body * 4.1, .3, .007), s=s + i) + filt(white(.16, 860 + s + i), bp(1500, .8)) * hit(.16, .005) * .9, g) for i, (t, g) in enumerate(Q)])
@noise("knock", 3)
def _(): return rap(((0, 1), (.17, .85), (.34, .95)), 210, 1)
# it's a small one
@noise("tapdoor", 4)
def _(): return filt(rap(((0, .55), (.3, .5)), 290, 5), lp(2600, 1))
@noise("scrape", 4)
def _():
    d = .62; r = R(20); f = env(d, (0, 74), (.2, 96), (.45, 88), (d, 60)) * (1 + .1 * (wander(d, 26, 1) - .5)); p = np.cumsum(f) / SR; x = (2 * (p % 1) - 1) ** 3 + white(d, 870) * .25; return filt(x, both(plus(bp(420, 1.6), bp(1050, 2.2), lambda q: .5 * bp(2300, 2)(q)), hp(120, 1))) * env(d, (0, 0), (.04, .8), (.4, 1), (.52, .5), (d, 0))
@noise("bell", 4)
def _():
    d = 1.7; o = np.zeros(n_(d)); t = 0
    while t < 1.15: x = modes(.4, (1870, 1, .09), (2960, .7, .06), (4420, .5, .035), (6100, .25, .02), s=int(t * 1000) % 5) * hit(.4, .5, .0004); k = n_(t); m = min(len(x), len(o) - k); o[k:k + m] += x[:m] * (.8 + .2 * (int(t * 1000) % 3 == 0)); t += .043
    return room(o, 1.4, .4, 4200)
# the ones saturday had already
import shutil
LEND = {"creak1": 3, "creak2": 3, "creak3": 3, "drip1": 3, "drip2": 3, "drip3": 3, "door": 4, "wind": 4}
def lend():
    M = json.loads((H.parent / "living/sound/list.json").read_text()); L = {}
    for k, p in LEND.items(): shutil.copy(H.parent / "living/sound" / f"{k}.mp3", H / "sound" / f"{k}.mp3"); L[k] = {"p": p, **{q: v for q, v in M[k].items() if q in ("d", "o")}}
    return L

def out(name):
    f, p, loop = N[name]; x = f(); x = x / np.abs(x).max() * .8; info = {"p": p, "d": round(len(x) / SR, 3)}
    if loop: info["o"] = round(len(x) / SR, 5); x = cat([x, x[:n_(.7)]]) # it carries on past the end a bit, so the join can be blended
    (H / "sound").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(H / "sound" / f"{name}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); return name, info
if __name__ == "__main__":
    J = H / "sound" / "list.json"; L = json.loads(J.read_text())
    from multiprocessing import get_context
    with get_context("fork").Pool(3) as pool:
        for k, info in pool.imap(out, [a for a in sys.argv[1:] if a in N] or list(N)): L[k] = info; print(k, info["d"], "s")
    if not sys.argv[1:] or "lend" in sys.argv: L.update(lend())
    J.write_text(json.dumps(L, indent=0))
