#!/usr/bin/env python3
"""Every noise on the page that isn't a voice, worked out from numbers. Nothing to license.

  python3 notebook/tools/noises.py          # all of them
  python3 notebook/tools/noises.py fan tear # just these

It borrows its toolkit from living/tools/kit.py, and a few noises (the tv through the wall, the
house at night) from living/sound. Those are only copied.
"""
import json, pathlib, shutil, subprocess, sys
from multiprocessing import Pool
HERE = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE.parent / "living" / "tools"))
from kit import *
OUT = HERE / "sound"
N = {}
def noise(name, p=5, loop=0): return lambda f: N.__setitem__(name, (f, p, loop)) or f
pad = lambda x, d: np.pad(x, (0, max(0, n_(d) - len(x))))[:n_(d)]
def at(d, *q):  # (time, sound, how loud) ...
    o = np.zeros(n_(d))
    for t, x, g in q: i = n_(t); k = min(len(x), len(o) - i); o[i:i + k] += x[:k] * g
    return o

@noise("penclick", 1)
def _():
    a = lambda s, k: (modes(.03, (3150 * k, 1, .0035), (5300 * k, .6, .0025), (1650 * k, .5, .006), s=s) + filt(white(.03, s), bp(3800, 1)) * hit(.03, .002) * .5)
    return at(.22, (0, a(1, 1), .7), (.012, a(2, 1.13), .35), (.105, a(3, .9), .9), (.117, a(4, 1.05), .3))
@noise("cap", 1)
def _(): return at(.2, (0, filt(white(.05, 3), bp(1400, 1.2)) * hit(.05, .009), .5), (.03, bubble(640, .012), .6), (.032, modes(.04, (2300, 1, .006), (3900, .5, .004), s=4), .5))
for i in (1, 2, 3):
    def f(i=i):
        r = R(i * 5); return at(.3, (0, filt(white(.05, i), bp(1300 + 200 * i, .7)) * hit(.05, .006), 1), (0, tone(.09, 150 - i * 6, 80) * hit(.09, .022, .002), .9), (.002, modes(.05, (410 + 30 * i, 1, .010), (770, .5, .007), s=i), .4), (.07, filt(white(.16, i + 9), bp(2400, .8)) * env(.16, (0, 0), (.04, 1), (.09, .5), (.16, 0)), .10 + .04 * r.random()))
    noise(f"slap{i}", 1)(f)
for i in (1, 2, 3):
    def f(i=i):  # sticky stuff letting go: a lot of tiny snaps, close together
        d = .34; r = R(40 + i); o = np.zeros(n_(d)); t = 0.
        while t < d - .03: k = t / d; g = modes(.012, (r.uniform(1700, 5200), 1, .0016), (r.uniform(2500, 7000), .6, .001), s=int(r.integers(1e6))) * r.uniform(.15, 1) * (.35 + .65 * np.sin(np.pi * min(1, k * 1.05)) ** .7); j = n_(t); o[j:j + len(g)] += g[:len(o) - j]; t += r.exponential(.0042) + .0011
        return filt(o + filt(white(d, i), bp(3300, .8)) * env(d, (0, 0), (.05, .16), (.25, .12), (d, 0)), both(hp(700, 1), lp(8500, 1)))
    noise(f"peel{i}", 1)(f)
for i in (1, 2, 3): noise(f"tap{i}", 1)(lambda i=i: at(.12, (0, filt(white(.03, i + 60), bp(900 + 250 * i, .9)) * hit(.03, .004), .8), (0, tone(.05, 210, 120) * hit(.05, .010, .001), .5)))
@noise("flip", 1)
def _():
    d = .9; x = moving(white(d, 8), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (500 + 2600 * np.sin(np.pi * min(1, max(0, t / .36)))))) ** 2 / .9)) * env(d, (0, 0), (.05, .3), (.2, 1), (.33, .5), (.42, .05), (d, 0)); r = R(3); Q = [(0, x, .30), (.36, filt(white(.09, 5), lp(900, 1)) * hit(.09, .018), .8), (.36, tone(.12, 120, 70) * hit(.12, .03), .55)]
    for k in range(12): Q.append((.04 + r.random() * .42, modes(.05, (r.uniform(2300, 3400), 1, .007), (r.uniform(4600, 6800), .7, .005), (r.uniform(1100, 1500), .4, .005), s=k), r.uniform(.03, .11)))
    return at(d, *Q)
@noise("flop", 3)
def _(): d = .7; return at(d, (0, moving(white(.3, 18), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (2300 - 5200 * min(.36, max(0, t))))) ** 2 / .9)) * env(.3, (0, 0), (.12, .5), (.24, 1), (.3, 0)), .26), (.25, filt(white(.12, 15), lp(1100, 1)) * hit(.12, .02), 1), (.25, tone(.16, 110, 58) * hit(.16, .04), .8), (.27, modes(.05, (2900, 1, .006), (5200, .6, .004), s=3), .1))
@noise("lamp", 2)
def _(): a = lambda s, k: modes(.06, (1250 * k, 1, .007), (2750 * k, .7, .005), (420 * k, .8, .011), (4300, .25, .012), s=s) + filt(white(.06, s), bp(2300, .8)) * hit(.06, .003) * .7; return at(.3, (0, a(1, 1), .6), (.034, a(2, .88), 1), (.036, tone(.08, 180, 110) * hit(.08, .016), .5))
@noise("switch", 3)
def _(): a = modes(.05, (900, 1, .006), (2100, .8, .005), (3500, .35, .003), s=8) + filt(white(.05, 4), bp(1500, .8)) * hit(.05, .004); return filt(at(.25, (0, a, 1), (.004, tone(.07, 160, 100) * hit(.07, .014), .6)), lp(2400, 1))
for i in (1, 2, 3, 4):
    def f(i=i):
        d = .42; r = R(i * 3); a = moving(white(d, 70 + i), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (620 + 500 * np.sin(np.pi * min(1, t / .26))))) ** 2 / 1.1)) * env(d, (0, 0), (.05, .5), (.11 + .02 * r.random(), 1), (.24, .35), (.33, 0), (d, 0)); return at(d, (0, a, .55), (.03, tone(.12, 92 + 4 * i, 55) * hit(.12, .035, .006), .8))
    noise(f"slip{i}", 3)(f)
@noise("pull", 3)
def _():
    d = 1.25; a = white(d, 81) * (.35 + .65 * wander(d, 26, 5)) * env(d, (0, 0), (.12, .8), (.45, .5), (.7, 1), (.95, .2), (d, 0)); x = moving(a, lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (900 + 700 * t))) ** 2 / 1.6)); r = R(6); Q = [(0, x, .5)] + [(.55 + r.random() * .5, modes(.05, (r.uniform(2300, 3400), 1, .006), (r.uniform(4600, 6400), .6, .004), s=k), r.uniform(.03, .08)) for k in range(6)] + [(.98, filt(white(.06, 2), lp(1200, 1)) * hit(.06, .014), .35)]
    return at(d, *Q)
@noise("put", 4)
def _(): d = .9; return at(d, (0, filt(white(.7, 82) * (.35 + .65 * wander(.7, 24, 9)), bp(1000, .6)) * env(.7, (0, 0), (.1, .7), (.4, 1), (.7, 0)), .4), (.62, tone(.14, 95, 60) * hit(.14, .04, .004), .5), (.62, filt(white(.1, 7), lp(700, 1)) * hit(.1, .02), .5))
@noise("tear", 3)
def _(): return at(.16, (0, filt(white(.02, 5), bp(2100, .8)) * hit(.02, .0025), 1), (0, tone(.06, 260, 140) * hit(.06, .011, .0008), .9), (.004, bubble(1500, .006), .28))
@noise("dab", 3)
def _(): g = lambda s, d: filt(white(d, s) * (.6 + .4 * wander(d, 60, s)), both(bp(1900, .7), lp(5000, 1))) * env(d, (0, 0), (d * .3, 1), (d * .7, .6), (d, 0)); return at(1.0, (0, g(1, .15), .5), (.2, g(2, .13), .4), (.42, g(3, .34), .75), (.44, tone(.2, 640, 520) * env(.2, (0, 0), (.06, 1), (.2, 0)), .012))
@noise("house", 3, 15.)
def _():  # a house with everybody in it pretending to be asleep: air, a clock down the hall, and a fridge so far away you'd only notice if it stopped
    d = 16; t = T(d); m = Mix(d, 2, True)
    for c in (0, 1): a = filt(white(d, 310 + c), both(hp(110, 1), lp(420, 1), tilt(-3)), True); m.b[c] += rms(a * (.8 + .4 * wander(d, .35, 60 + c, .6, 1.4)), .1)
    fr = sum(np.sin(2 * np.pi * f * t + k) * a for k, (f, a) in enumerate(((60, .5), (120, 1), (240, .2)))) * wander(d, .3, 3, .7, 1); m.b += filt(fr, lp(300, 1), True) / np.abs(fr).max() * .016
    for i in range(d): m.add(modes(.09, (1980 if i % 2 else 1700, 1, .004), (640, .8, .012), (310, .6, .02), s=i % 2) * .5, i + .2, .16 if i % 2 else .13, -.5)
    return m.b
@noise("fan", 4, 7.)
def _():  # a cheap bathroom fan with a loose cover, through a wall
    d = 7.6; t = T(d); w = 1 + .0016 * np.sin(2 * np.pi * .41 * t) + .001 * np.sin(2 * np.pi * 1.3 * t); ph = 2 * np.pi * np.cumsum(w) / SR; hum = sum(a * np.sin(f * ph + k) for k, (f, a) in enumerate(((59.6, .8), (119.2, 1.), (178.8, .28), (238.4, .42), (357.6, .22), (476.8, .10), (29.8, .35)))) * (1 + .07 * np.sin(2 * np.pi * 2.1 * t)); air = filt(white(d, 90), both(hp(180, 1), peak(520, 1.4, 2.4), peak(1150, 2, 1.7), lp(1500, 1))) * (.9 + .16 * wander(d, 3, 4)); r = R(8); rat = np.zeros(n_(d)); u = 0.
    while u < d - .03: g = modes(.02, (r.uniform(700, 820), 1, .004), (1630, .5, .003), s=int(u * 1e4)) * r.uniform(.2, 1); i = n_(u); rat[i:i + len(g)] += g; u += 1 / 14.9 + r.normal(0, .002)
    return filt(rms(hum, .062) + rms(air, .115) + rat * .035 * (.5 + .5 * wander(d, 1.2, 3)), lp(1700, 1))
@noise("birds", 4, 13.)
def _():
    d = 13.6; r = R(21); o = np.zeros(n_(d)); far = np.zeros(n_(d))
    def chirp(f0, f1, dd, tr=0): t = T(dd); f = f0 * (f1 / f0) ** (t / dd); y = np.sin(2 * np.pi * np.cumsum(f * (1 + tr * np.sin(2 * np.pi * 34 * t))) / SR); return (y + .12 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * np.minimum(1, t / dd)) ** .7
    u = .4
    while u < 12.2:  # a robin, up and down, never the same twice
        for k in range(int(r.integers(2, 6))):
            f = r.uniform(2300, 3500); dd = r.uniform(.09, .2); g = chirp(f, f * r.choice([.78, 1.24, 1.1]), dd, .012 * r.random()); i = n_(u); o[i:i + len(g)] += g[:len(o) - i] * r.uniform(.5, 1); u += dd + r.uniform(.03, .09)
        u += r.uniform(.6, 1.7)
    for k in range(15):
        u = r.uniform(0, 12.8); f = r.uniform(3900, 5400)
        for j in range(int(r.integers(2, 7))): g = chirp(f, f * .86, .05); i = n_(u + j * .085); far[i:i + len(g)] += g[:max(0, len(far) - i)] * .3
    x = filt(o, lp(5200, 1)) * .35 + filt(far, lp(6000, 1)) * .3; h = white(1.1, 5) * np.exp(-T(1.1) / .22); h = filt(h, both(hp(700, 1), lp(4200, 1))) * .05; return x + conv(x, h)[:len(x)] * 1.2 + filt(white(d, 4), both(hp(120, 1), lp(700, 1))) * .012
for i in (1, 2, 3): noise(f"tink{i}", 4)(lambda i=i: filt(modes(.5, (1890 + 160 * i, 1, .08), (3970 + 90 * i, .6, .05), (6300, .3, .02), (810, .35, .03), s=i) + pad(filt(white(.02, i), bp(3000, .7)) * hit(.02, .002), .5) * .5, lp(4200, 1)))
@noise("mug", 4)
def _(): r = R(4); return at(1.5, *[(k * .19 + r.uniform(0, .02), modes(.2, (2350, 1, .03), (4700, .5, .02), (1210, .4, .02), s=k), r.uniform(.4, .8)) for k in range(6)], (1.24, modes(.26, (2350, 1, .06), (4900, .5, .03), (1210, .5, .03), s=9), 1))
@noise("ring", 4)
def _():  # a phone that's only a drawing
    d = .72; t = T(d); sq = np.sign(np.sin(2 * np.pi * 14 * t)); f = np.where(sq > 0, 1510., 1810.); return filt(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)), both(hp(900, 1), lp(3600, 2))) * env(d, (0, 0), (.02, 1), (d - .06, .9), (d, 0))
@noise("sniff", 4)
def _(): d = .42; return moving(white(d, 33), lambda f, t: np.exp(-(np.log2(np.maximum(f, 30) / (1500 + 1700 * t / d))) ** 2 / .7)) * env(d, (0, 0), (.05, .5), (.2, 1), (.28, .2), (.33, .55), (d, 0))
@noise("guitar", 5)
def _():  # four bars, on a guitar with old strings, by somebody who only knows these four
    d = 12.5; m = Mix(d, 2); b = .335; r = R(12); play = lambda t, k, v, pan=0., L=2.6: m.add(pluck(hz(k), L, .36 + .12 * v, .19, .9962, s=int(t * 977) + k), t + r.normal(0, .007), v * .5, pan)
    bars = [([50, 57, 62, 66, 62, 57], None), ([55, 59, 62, 67, 62, 59], 71), ([47, 54, 62, 66, 62, 54], 69), ([45, 57, 61, 64, 61, 57], 64)]
    t = .05
    for q, (low, top) in enumerate(bars):
        for i, k in enumerate(low): play(t + i * b * (1 + .004 * q), k, (.95 if i == 0 else .58 + .1 * r.random()) * (1 - .05 * q), -.15 + .3 * (i % 2))
        if top: play(t + 3 * b, top, .5, .2, 2.2)
        t += 6 * b * (1 + .012 * q)
    t += .12
    for i, k in enumerate((50, 57, 62, 66, 74)): play(t + i * .048, k, .85 - i * .06, -.2 + i * .1, 4.2)
    return m.eq(both(hp(95, 1), peak(210, 1, 1.25), peak(2700, .9, .8), lp(6500, 1))).room(.10, .8, 3800, 7).b

# ---- somebody else's tv, and somebody else's laughing. free voices, laughing for real, over and over at once
import functools
LAUGHS = HERE / "voice" / "laughs"
@functools.lru_cache(None)
def laugh(n): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(LAUGHS / f"{n}.mp3"), "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768; return x / max(1e-6, np.sqrt(np.mean(x[np.abs(x) > .02] ** 2))) * .12
def ha(n):  # only the laughing out of a take that says something first
    x = laugh(n); return x[n_(1.75):n_(3.3)] if n.startswith("g_") else x
def crowd(d, s, big, last):
    r = R(s); m = Mix(d, 1); names = ["f_d0", "f_d1", "f_m0", "f_m1", "f_m2", "aud1", "aud2", "f_m1", "f_d1", "g_bram", "g_gareth", "g_nadine", "g_sabrina", "g_weston"]
    for i in range(big): x = speed(ha(names[i % len(names)]), r.choice([.74, .82, .9, 1., 1.08, 1.16]) * r.uniform(.96, 1.04)); k = r.random() ** 1.6; t = .02 + k * (d - 1.5); y = x * np.minimum(1, T(len(x) / SR)[:len(x)] / .03) * np.interp(np.arange(len(x)) / len(x), (0, .6, 1), (1, .8, 0)); m.add(y, t, r.uniform(.35, 1) * (1 - .55 * k))
    x = speed(ha(last), .93); m.add(x * np.interp(np.arange(len(x)) / len(x), (0, .8, 1), (1, .9, 0)), d - len(x) / SR - .12, .55)
    m.room(.5, 1.1, 4200, s); return filt(m.b[0], both(hp(170, 1), lp(5200, 1))) * env(d, (0, 0), (.07, 1), (d - .4, 1), (d, 0))
noise("laugh1", 3)(lambda: crowd(3.1, 3, 34, "f_m1")); noise("laugh2", 3)(lambda: crowd(2.9, 11, 34, "f_m1")); noise("laugh3", 3)(lambda: crowd(2.6, 14, 34, "f_m0"))
@noise("momlaugh", 3)
def _(): x = laugh("mom2"); return filt(x[:n_(1.6)], both(hp(150, 1), lp(5200, 1)))
@noise("momhm", 3)
def _(): x = laugh("mom0"); return filt(x, both(hp(150, 1), lp(5200, 1)))

BORROW = {"tv": (2, 0), "joke1": (3, 0), "joke3": (4, 0), "joke6": (4, 0), "joke7": (4, 0), "click": (3, 0), "door": (3, 0), "latch": (3, 0)}
def make(name):
    f, p, loop = N[name]; x = np.atleast_2d(f()); x = x * (.82 / max(1e-9, np.abs(x).max())); n = x.shape[1]
    if not loop: k = min(n // 4, n_(.02)); x[:, n - k:] *= np.linspace(1, 0, k)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", str(len(x)), "-i", "-", "-c:a", "libmp3lame", "-b:a", "80k" if len(x) == 1 else "112k", str(OUT / f"{name}.mp3")], input=(np.clip(x.T, -1, 1) * 32700).astype("<i2").tobytes(), check=True)
    return name, {"p": p, "d": round(n / SR, 3), **({"o": loop} if loop else {})}
if __name__ == "__main__":
    OUT.mkdir(exist_ok=True); want = [k for k in N if len(sys.argv) < 2 or any(k.rstrip("0123456789") == a or k == a for a in sys.argv[1:])]; f = OUT / "list.json"; L = json.loads(f.read_text()) if f.exists() else {}
    with Pool(4) as p: L.update(dict(p.map(make, want)))
    old = json.loads((HERE.parent / "living" / "sound" / "list.json").read_text())
    for k, (p, _) in BORROW.items(): shutil.copy(HERE.parent / "living" / "sound" / f"{k}.mp3", OUT / f"{k}.mp3"); L[k] = dict(old[k], p=p)
    f.write_text(json.dumps(L, indent=0)); print(len(want), "made;", len(L), "altogether;", round(sum((OUT / f"{k}.mp3").stat().st_size for k in L) / 1e3), "kB")
