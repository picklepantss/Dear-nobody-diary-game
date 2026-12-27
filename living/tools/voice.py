#!/usr/bin/env python3
"""Turns recorded takes into the voices the page uses.

  python3 living/tools/voice.py            # every line that has a take
  python3 living/tools/voice.py n0 v       # only ids that start like that

Takes are living/voice/takes/<id>.mp3, exactly as they were recorded. Where there isn't one, it
uses living/voice/standins/<id>.mp3: free voices, only there until somebody real is cast. This
trims the ends, makes everybody the size they're supposed to be, evens out how loud they are, and
writes living/voice/out/<id>.mp3, plus how long each one is (lengths.json) and what a mouth does
while it's being said (mouths.json). The same thing tells her handwriting when to stop for breath.
"""
import json, pathlib, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *
V = pathlib.Path(__file__).resolve().parent.parent / "voice"
# semitones up or down, how much smaller a person (1 = as recorded), a curve, how loud it sounds (LUFS)
WHO = {"bea": (0, 1, both(hp(80, 2), peak(170, .9, 1.18), peak(3200, .8, 1.1), lp(11500, 1)), -20.5), "beam": (0, 1, both(hp(110, 2), lp(9000, 1)), -20), "dean": (3.2, 1.07, both(hp(120, 2), peak(2600, .8, 1.2)), -20.5), "mom": (0, 1, both(hp(130, 2), lp(5200, 1)), -22.5), "driver": (-2, .95, both(hp(100, 2), peak(420, 1, 1.25)), -19)}
QUIET = {"k15": -5, "e02": -2, "e13": -3, "h04": -1.5, "f02": -1.5, "a02": -1, "n12": 3} # on top of that, for a few
ear = both(hp(38, 2), lambda f: 1 + .585 * f * f / (f * f + 1500. ** 2)) # what an ear makes of it, roughly
def loud(x): # how loud it sounds, leaving out the gaps
    y = filt(x, ear); w = min(n_(.3), len(y)); h = max(1, w // 4); q = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, max(1, len(y) - w + 1), h)]); q = q[q > .1 * q.max()]; return -.691 + 10 * np.log10(q.mean())
def deess(x, size=1024): # whispers are mostly s. take the edge off the ones that spit
    hop = size // 4; w = np.hanning(size); n = len(x); X = np.pad(x, (size, size)); o = np.zeros(len(X)); f = np.fft.rfftfreq(size, 1 / SR); hi = (f > 4800) & (f < 11000); lo = (f > 250) & (f < 3600); sh = 1 / (1 + np.exp(-(f - 4600) / 260)); g = 1.
    for i in range(0, len(X) - size, hop): Y = np.fft.rfft(w * X[i:i + size]); r = (np.abs(Y[hi]) ** 2).sum() / max(1e-9, (np.abs(Y[lo]) ** 2).sum()); t = min(1, max(.4, (1.1 / max(r, 1e-6)) ** .4)); g += (t - g) * (.7 if t < g else .3); o[i:i + size] += w * np.fft.irfft(Y * (1 - sh * (1 - g)), size)
    return o[size:size + n] / 1.5
def mouths(x): # twelve little pictures a second: shut, a bit open, open, round
    y = filt(x, both(hp(180, 2), lp(3400, 2))); n = SR // 12; F = [y[i:i + n] for i in range(0, len(y), n)]; r = np.array([np.sqrt(np.mean(f ** 2)) for f in F]) + 1e-9; top = np.percentile(r, 95); o = ""
    for f, v in zip(F, r):
        d = 20 * np.log10(v / top)
        if d < -15 or len(f) < n // 3: o += "0"; continue
        P = np.abs(np.fft.rfft(f * np.hanning(len(f)))) ** 2; q = np.fft.rfftfreq(len(f), 1 / SR); hi = P[(q > 1050) & (q < 3000)].sum() / (P[(q > 200) & (q < 950)].sum() + 1e-12)
        o += "1" if d < -7.5 else "3" if hi < .035 else "2"
    return o
def lines(): return {r[0]: r for r in (l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:])}
def load(f, k=0, z=1.):
    af = ["-af", f"rubberband=pitch={2 ** (k / 12) / z:.4f}:formant=preserved:tempo={1 / z:.4f},aresample={SR},asetrate={int(SR * z)}"] if k or z != 1 else []
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), *af, "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768
where = lambda i: next((p for p in (V / "takes" / f"{i}.mp3", V / "standins" / f"{i}.mp3") if p.exists()), None)
def do(a):
    i, who, hush = a; k, z, H, lv = WHO[who]; x = load(where(i), k, z); e = np.sqrt(np.convolve(x * x, np.ones(882) / 882, "same")); on = np.flatnonzero(e > max(.02 * e.max(), 10 ** (-52 / 20))); a, b = max(0, on[0] - n_(.03)), min(len(x), on[-1] + n_(.09)); x = filt(x[a:b], H)
    if who in ("bea", "beam"): x = deess(x)
    x = x * 10 ** ((lv + (-2.5 if hush else 0) + QUIET.get(i, 0) - loud(x)) / 20); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .35 * np.tanh((np.abs(x) - .6) / .35)), x); x[:200] *= np.linspace(0, 1, 200); x[-900:] *= np.linspace(1, 0, 900)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(V / "out" / f"{i}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); return i, round(len(x) / SR, 3), mouths(x)
if __name__ == "__main__":
    (V / "out").mkdir(exist_ok=True); L = lines(); todo = [(i, r[1], len(r) > 4 and 'whisper' in r[4].split(']')[0]) for i, r in L.items() if where(i) and (len(sys.argv) < 2 or any(i.startswith(w) for w in sys.argv[1:]))]; f = V / "out" / "lengths.json"; old = json.loads(f.read_text()) if f.exists() else {}; fm = V / "out" / "mouths.json"; om = json.loads(fm.read_text()) if fm.exists() else {}
    with Pool(4) as p: got = p.map(do, todo)
    old.update({i: d for i, d, m in got}); om.update({i: m for i, d, m in got}); fm.write_text(json.dumps({k: om[k] for k in sorted(om) if k in L}, indent=0))
    f.write_text(json.dumps({k: old[k] for k in sorted(old) if k in L}, indent=0)); print(len(todo), "lines,", round(sum(old.values()), 1), "seconds altogether"); print("only a stand-in:", " ".join(i for i in L if where(i) and where(i).parent.name == "standins")); print("still missing:", " ".join(i for i in L if i not in old) or "nothing")
