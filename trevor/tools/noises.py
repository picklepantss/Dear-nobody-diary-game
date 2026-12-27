#!/usr/bin/env python3
"""The noises monday needs that sunday didn't have. Worked out from numbers, so there's nothing to license.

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

def out(name):
    f, p, loop = N[name]; x = f(); x = x / np.abs(x).max() * .8; info = {"p": p, "d": round(len(x) / SR, 3)}
    if loop: info["o"] = round(len(x) / SR, 5); x = cat([x, x[:n_(.7)]]) # it carries on past the end a bit, so the join can be blended
    (H / "sound").mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(H / "sound" / f"{name}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); return name, info
if __name__ == "__main__":
    J = H / "sound" / "list.json"; L = json.loads(J.read_text())
    for name in sys.argv[1:] or N: k, info = out(name); L[k] = info; print(k, info["d"], "s")
    J.write_text(json.dumps(L, indent=0))
