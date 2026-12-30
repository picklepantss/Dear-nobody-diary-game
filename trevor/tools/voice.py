#!/usr/bin/env python3
"""Turns takes into the voices the page uses.

  python3 trevor/tools/voice.py --look          # one line about every take: how long, how high, how whispered
  python3 trevor/tools/voice.py                 # makes voice/out/<id>.mp3, and times the mouths and every word
  python3 trevor/tools/voice.py --words u10 f43 # when each word gets said

It uses a proper take if there's one that says what the script says now, and a stand-in if there isn't.
voice/picks.json says which take. If a line isn't in there, it's the first one. The words need pip install pocketsphinx.
"""
import json, pathlib, re, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent.parent / "living" / "tools"))
from kit import *
V = pathlib.Path(__file__).resolve().parent.parent / "voice"
rows = [l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:]]
picks = json.loads((V / "picks.json").read_text()) if (V / "picks.json").exists() else {}
ear = both(hp(38, 2), lambda f: 1 + .585 * f * f / (f * f + 1500. ** 2))
# how her voice should sit: a curve, and how loud it sounds. she's close to the paper
CLOSE = both(hp(85, 2), peak(190, .9, 1.12), peak(3000, .8, 1.1), lp(12000, 1))
OPEN = both(hp(95, 2), lp(12500, 1))
# she whispers for six nights. then she doesn't
KIND = {"dot": (CLOSE, -20.5), "dotmic": (OPEN, -19.5), "dotstairs": (CLOSE, -20), "dotloud": (OPEN, -15), "mom": (OPEN, -20), "court": (OPEN, -19), "jen": (OPEN, -19), "vice": (OPEN, -18.5), "doug": (OPEN, -19), "lou": (OPEN, -20)}
MORE = lambda how: (1.5 if re.search(r"shout|\bloud|shriek|calling out|laugh", how) else 0) - (1.5 if re.search(r"whisper|barely|\btiny|very quiet", how) else 0)  # a whisper as loud as talking sounds wrong
EXTRA = json.loads((V / "louder.json").read_text()) if (V / "louder.json").exists() else {}  # by hand, in dB, for one that's wrong anyway
READ = lambda f: json.loads(f.read_text()) if f.exists() else {}
TAKES, STAND = READ(V / "takes" / "said.json"), READ(V / "standin" / "said.json")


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
def best(r):  # a proper take if it says the right thing, or the stand-in
    i, who, words, how = r; T = sorted((k for k, v in TAKES.items() if k.rsplit("_", 1)[0] == i and v == words), key=lambda k: int(k.rsplit("_", 1)[1])); want = f"{i}_{picks.get(i, 0)}"
    if T: return V / "takes" / f"{want if want in T else T[0]}.mp3", 1
    return (V / "standin" / f"{i}.wav", 0) if STAND.get(i, [0, 0])[1] == words else (None, 0)
EAR = []
def ear_():
    if not EAR:
        try: from pocketsphinx import Decoder, get_model_path
        except ImportError: EAR.append(None); return None
        e = Decoder(hmm=get_model_path("en-us/en-us"), lm=None, dict=get_model_path("en-us/cmudict-en-us.dict"), samprate=16000, beam=1e-80, wbeam=1e-60, pbeam=1e-80, logfn="/dev/null"); EAR.append(e)
        for w, p in {"trevor's": "T R EH V ER Z", "trevor": "T R EH V ER", "gravy": "G R EY V IY", "ooooh": "UW", "jen's": "JH EH N Z", "lou's": "L UW Z", "courtney's": "K AO R T N IY Z", "doug's": "D AH G Z", "moose's": "M UW S IH Z", "yap": "Y AE P", "showoff": "SH OW AO F", "awwwwww": "AO", "awww": "AO", "um": "AH M", "ow": "AW", "ew": "IY UW"}.items():
            if e.lookup_word(w) is None: e.add_word(w, p, True)
    return EAR[0]
def said_at(x, words):  # when each word starts, in seconds, one for every word in the script. None if it can't hear them
    e = ear_(); W = words.split(" "); P = [re.sub(r"[^a-z']", "", w.lower().replace("\u2019", "'")).strip("'") for w in W]
    if e is None: return None
    if (no := [q for q in P if q and e.lookup_word(q) is None]): return "?" + " ".join(no)
    n = int(len(x) * 16000 / SR); y = np.interp(np.arange(n) * SR / 16000, np.arange(len(x)), filt(x, lp(7000, 4))); r = np.random.RandomState(1); y = np.concatenate([r.randn(3200) * 6, y * 9000 / max(1e-6, np.abs(y).max()), r.randn(3200) * 6]).astype("<i2")
    e.set_align_text(" ".join(q for q in P if q)); e.start_utt(); e.process_raw(y.tobytes(), full_utt=True); e.end_utt(); G = [max(0, s.start_frame / 100 - .2) for s in (e.seg() or []) if s.word[0] not in "<(["]
    if len(G) != sum(1 for q in P if q): return "?"
    out, k = [], 0
    for q in P: out.append(round(G[min(k, len(G) - 1)], 2)); k += bool(q)
    return out
def airy(x, words):  # a stand-in never stops for breath, so she gets some between sentences, and more for a "..."
    w = said_at(x, words); W = words.split(" ")
    if not isinstance(w, list): return x
    h = n_(.01); e = np.sqrt(np.convolve(x * x, np.ones(h) / h, "same"))[::h]; th = max(.02 * e.max(), 1e-4); cuts = []
    for j in range(1, len(W)):
        want = .62 if W[j - 1].endswith("...") else .4 if W[j - 1][-1] in ".?!" and len(W[j - 1]) > 2 else 0
        if not want: continue
        a, b = max(0, int(w[j] * 100) - 22, int(w[j - 1] * 100) + 9), min(len(e) - 1, int(w[j] * 100) + 6); a = min(a, b); k = a + int(np.argmin(e[a:b + 1])); l = r_ = k
        while l > 0 and e[l - 1] < th: l -= 1
        while r_ < len(e) - 1 and e[r_ + 1] < th: r_ += 1
        if (gap := want - (r_ - l) / 100) > .03: cuts.append((k * h, n_(gap)))
    for k, g in reversed(cuts): a, b = x[:k].copy(), x[k:].copy(); f = min(200, len(a), len(b)); a[-f:] *= np.linspace(1, 0, f); b[:f] *= np.linspace(0, 1, f); x = np.concatenate([a, np.zeros(g), b])
    return x
def do(r):
    i, who, words, how = r; f, real = best(r)
    if not f: return None
    H, lv = KIND[who]; x = trim(load(f)); x = filt(x if real else airy(x, words), H); x = deess(x); x = x * 10 ** ((lv + MORE(how) + EXTRA.get(i, 0) - loud(x)) / 20); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .35 * np.tanh((np.abs(x) - .6) / .35)), x); x[:200] *= np.linspace(0, 1, 200); x[-1500:] *= np.linspace(1, 0, 1500)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "56k", "-ar", "32000", str(V / "out" / f"{i}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); w = said_at(x, words)
    return i, {"d": round(len(x) / SR, 3), "m": mouths(x), "s": words, "real": real, **({"w": w} if isinstance(w, list) else {"no": w} if w else {})}
if __name__ == "__main__":
    J = V / "out" / "timing.json"
    if "--words" in sys.argv:
        for i, t in READ(J).items():
            if i in sys.argv or len(sys.argv) < 3: print(f"{i:5}{t['d']:5.2f}s  " + " ".join(f"{a}@{b}" for a, b in zip(t["s"].split(" "), t.get("w", []))))
        sys.exit()
    with Pool(4) as p:
        if "--look" in sys.argv:
            for q in p.map(look, sorted((V / "takes").glob("*.mp3"))): print(*q, sep="\t")
        else:
            (V / "out").mkdir(exist_ok=True); got = dict(q for q in p.map(do, rows) if q); no = {i: t.pop("no") for i, t in got.items() if "no" in t}; J.write_text(json.dumps(got, indent=0, sort_keys=True)); [f.unlink() for f in (V / "out").glob("*.mp3") if f.stem not in got]
            print(len(got), "lines,", sum(t["real"] for t in got.values()), "of them properly recorded,", round(sum(q["d"] for q in got.values()), 1), "seconds. missing:", " ".join(r[0] for r in rows if r[0] not in got) or "nothing"); print("couldn't time the words in:", no or "none of them")
