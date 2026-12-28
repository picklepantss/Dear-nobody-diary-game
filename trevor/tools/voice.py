#!/usr/bin/env python3
"""Turns takes into the voices the page uses.

  python3 trevor/tools/voice.py --look      # one line about every take: how long, how high, how whispered
  python3 trevor/tools/voice.py             # makes voice/out/<id>.mp3 from the picks, and times the mouths

voice/picks.json says which take is used. If a line isn't in there, it's the first one.
"""
import json, pathlib, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent.parent / "living" / "tools"))
from kit import *
V = pathlib.Path(__file__).resolve().parent.parent / "voice"
rows = [l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:]]
picks = json.loads((V / "picks.json").read_text()) if (V / "picks.json").exists() else {}
ear = both(hp(38, 2), lambda f: 1 + .585 * f * f / (f * f + 1500. ** 2))
# how her voice should sit: a curve, and how loud it sounds. she's close to the paper
CLOSE = both(hp(85, 2), peak(190, .9, 1.12), peak(3000, .8, 1.1), lp(12000, 1))
KIND = {"t": (CLOSE, -20), "m": (CLOSE, -20), "u": (CLOSE, -20)}
MORE = {k: 1.5 for k in ("m04", "m17", "m21", "m24", "m25", "m26", "m29", "u28", "u29", "u44", "u127", "u129", "u135", "u171")} | {"m19": -2, "m28": -3, "u56": -1, "u57": -2, "u71": -1} | {k: -1.5 for k in ("u136", "u166", "u173", "u175", "u118")}  # louder than the rest, in dB. when she does courtney, she does it properly. a whisper as loud as talking sounds wrong
LOW = {k: .9 for k in ("u128", "u130", "u134", "u137", "u186")}  # lou being trevor. a bit lower and a bit slower than she can really go


def load(f, k=1): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), *([] if k == 1 else ["-af", f"aresample={SR},asetrate={int(SR * k)}"]), "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768
def loud(x):
    y = filt(x, ear); w = min(n_(.3), len(y)); h = max(1, w // 4); q = np.array([np.mean(y[i:i + w] ** 2) for i in range(0, max(1, len(y) - w + 1), h)]); q = q[q > .1 * q.max()]; return -.691 + 10 * np.log10(q.mean() + 1e-12)
def trim(x, a=.03, b=.1):
    e = np.sqrt(np.convolve(x * x, np.ones(882) / 882, "same")); on = np.flatnonzero(e > max(.025 * e.max(), 10 ** (-50 / 20))); return x[max(0, on[0] - n_(a)):min(len(x), on[-1] + n_(b))]
def deess(x, size=1024):
    hop = size // 4; w = np.hanning(size); n = len(x); X = np.pad(x, (size, size)); o = np.zeros(len(X)); f = np.fft.rfftfreq(size, 1 / SR); hi = (f > 4800) & (f < 11000); lo = (f > 250) & (f < 3600); sh = 1 / (1 + np.exp(-(f - 4600) / 260)); g = 1.
    for i in range(0, len(X) - size, hop): Y = np.fft.rfft(w * X[i:i + size]); r = (np.abs(Y[hi]) ** 2).sum() / max(1e-9, (np.abs(Y[lo]) ** 2).sum()); t = min(1, max(.4, (1.0 / max(r, 1e-6)) ** .4)); g += (t - g) * (.7 if t < g else .3); o[i:i + size] += w * np.fft.irfft(Y * (1 - sh * (1 - g)), size)
    return o[size:size + n] / 1.5
def pitch(x):  # middle of the voice in hz, and how much of it is voice at all
    P, tot = [], 0
    for i in range(0, len(x) - 2048, 1024):
        f = x[i:i + 2048] * np.hanning(2048)
        if np.sqrt(np.mean(f * f)) < .012: continue
        tot += 1; ac = np.fft.irfft(np.abs(np.fft.rfft(f, 4096)) ** 2); ac /= ac[0] + 1e-12; a, b = SR // 420, SR // 95; k = a + int(ac[a:b].argmax())
        if ac[k] > .5: P.append(SR / k)
    return (round(float(np.median(P))) if P else 0), round(len(P) / max(1, tot), 2)
def mouths(x):
    y = filt(x, both(hp(180, 2), lp(3400, 2))); n = SR // 12; r = np.array([np.sqrt(np.mean(y[i:i + n] ** 2)) for i in range(0, len(y), n)]) + 1e-9; top = np.percentile(r, 95); return "".join("0" if 20 * np.log10(v / top) < -16 else "1" if 20 * np.log10(v / top) < -7.5 else "2" for v in r)
def look(f): x = trim(load(f)); return f.stem, round(len(x) / SR, 2), round(loud(x), 1), *pitch(x)
def do(r):
    i = r[0]; f = V / "takes" / f"{i}_{picks.get(i, 1)}.mp3"
    if not f.exists(): return None
    H, lv = KIND[i[0]]; x = filt(trim(load(f, LOW.get(i, 1))), H); x = deess(x); x = x * 10 ** ((lv + MORE.get(i, 0) - loud(x)) / 20); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .35 * np.tanh((np.abs(x) - .6) / .35)), x); x[:200] *= np.linspace(0, 1, 200); x[-1500:] *= np.linspace(1, 0, 1500)
    (V / "out").mkdir(exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "80k", str(V / "out" / f"{i}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); return i, {"d": round(len(x) / SR, 3), "m": mouths(x)}
if __name__ == "__main__":
    with Pool(4) as p:
        if "--look" in sys.argv:
            for q in p.map(look, sorted((V / "takes").glob("*.mp3"))): print(*q, sep="\t")
        else:
            got = dict(q for q in p.map(do, rows) if q); (V / "out" / "timing.json").write_text(json.dumps(got, indent=0)); print(len(got), "lines,", round(sum(q["d"] for q in got.values()), 1), "seconds. missing:", " ".join(r[0] for r in rows if r[0] not in got) or "nothing")
