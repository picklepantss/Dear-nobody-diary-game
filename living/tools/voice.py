#!/usr/bin/env python3
"""Turns recorded takes into the voices the page uses.

  python3 living/tools/voice.py            # every line that has a take
  python3 living/tools/voice.py n0 v       # only ids that start like that

Takes are living/voice/takes/<id>.mp3, exactly as they were recorded. Where there isn't one, it
uses living/voice/standins/<id>.mp3: free voices, only there until somebody real is cast. This
trims the ends, makes everybody the size they're supposed to be, evens out how loud they are, and
writes living/voice/out/<id>.mp3 plus how long each one is.
"""
import json, pathlib, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *
V = pathlib.Path(__file__).resolve().parent.parent / "voice"
# semitones up or down, how much smaller a person (1 = as recorded), a curve, how loud
WHO = {"bea": (0, 1, both(hp(90, 2), peak(3200, .8, 1.12)), .105), "beam": (0, 1, both(hp(110, 2), lp(9000, 1)), .11), "dean": (3.2, 1.07, both(hp(120, 2), peak(2600, .8, 1.2)), .1), "mom": (0, 1, both(hp(130, 2), lp(5200, 1)), .085), "driver": (-2, .95, both(hp(100, 2), peak(420, 1, 1.25)), .115)}
def lines(): return {r[0]: r for r in (l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:])}
def load(f, k=0, z=1.):
    af = ["-af", f"rubberband=pitch={2 ** (k / 12) / z:.4f}:formant=preserved:tempo={1 / z:.4f},aresample={SR},asetrate={int(SR * z)}"] if k or z != 1 else []
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), *af, "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768
where = lambda i: next((p for p in (V / "takes" / f"{i}.mp3", V / "standins" / f"{i}.mp3") if p.exists()), None)
def do(a):
    i, who = a; k, z, H, lv = WHO[who]; x = load(where(i), k, z); e = np.sqrt(np.convolve(x * x, np.ones(882) / 882, "same")); on = np.flatnonzero(e > max(.02 * e.max(), 10 ** (-52 / 20))); a, b = max(0, on[0] - n_(.03)), min(len(x), on[-1] + n_(.09)); x = filt(x[a:b], H); e = np.sqrt(np.convolve(x * x, np.ones(4410) / 4410, "same")); x = x * (lv / np.sqrt(np.mean(e[e > .25 * e.max()] ** 2))); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .35 * np.tanh((np.abs(x) - .6) / .35)), x); x[:200] *= np.linspace(0, 1, 200); x[-900:] *= np.linspace(1, 0, 900)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "64k", str(V / "out" / f"{i}.mp3")], input=(np.clip(x, -1, 1) * 32700).astype("<i2").tobytes(), check=True); return i, round(len(x) / SR, 3)
if __name__ == "__main__":
    (V / "out").mkdir(exist_ok=True); L = lines(); todo = [(i, r[1]) for i, r in L.items() if where(i) and (len(sys.argv) < 2 or any(i.startswith(w) for w in sys.argv[1:]))]; f = V / "out" / "lengths.json"; old = json.loads(f.read_text()) if f.exists() else {}
    with Pool(4) as p: old.update(p.map(do, todo))
    f.write_text(json.dumps({k: old[k] for k in sorted(old) if k in L}, indent=0)); print(len(todo), "lines,", round(sum(old.values()), 1), "seconds altogether"); print("only a stand-in:", " ".join(i for i in L if where(i) and where(i).parent.name == "standins")); print("still missing:", " ".join(i for i in L if i not in old) or "nothing")
