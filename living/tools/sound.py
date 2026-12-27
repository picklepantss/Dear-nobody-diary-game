#!/usr/bin/env python3
"""Makes every noise and all the music, and writes them to living/sound.

  python3 living/tools/sound.py            # everything (about half a minute)
  python3 living/tools/sound.py frog run   # only the ones whose names start like that

list.json says, for each: d how long it is in seconds, p how soon it's needed, and for
anything that goes round and round, o the exact length of one time round.
"""
import json, pathlib, subprocess, sys
from multiprocessing import Pool
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *
import beds, fx, music
OUT = pathlib.Path(__file__).resolve().parent.parent / "sound"
LOOPS = {**beds.BEDS, **{k: v for k, v in music.TRACKS.items() if k not in ("rise", "song")}}; ONCE = {k: v for k, v in music.TRACKS.items() if k in ("rise", "song")}
QUIET = dict(click=.55, tap=.5, tick=.45, beep=.4, skitter=.45, latch=.6, sock=.6, step=.75, pop=.5, gary=.5, ring=.5, scratch=.45, hop=.5, rustle=.7, whup=.7)

def make(k):
    if k in LOOPS or k in ONCE:
        f, level, p = {**LOOPS, **ONCE}[k]; x = f().b; o = {"p": p}; x = x - x.mean(axis=1, keepdims=True); x = x * (level / np.sqrt(np.mean(x ** 2)))
        if k in LOOPS: o["o"] = round(x.shape[1] / SR, 5); x = np.concatenate([x, x[:, :n_(.7)]], axis=1)  # a bit extra, to join the ends with
        x = np.tanh(x * 1.05) / 1.05; rate = "80k" if x.shape[0] == 2 else "56k"
        if k in ("run", "rise", "song", "work"): rate = "112k"
    else:
        f, p = fx.F[k]; x = f(); x = x.b if hasattr(x, "b") else x[None]; lv = next((v for q, v in QUIET.items() if k.startswith(q)), .85); x = x * (lv / max(1e-9, np.abs(x).max())); x[:, -200:] *= np.linspace(1, 0, 200); o = {"p": p}; rate = "64k" if x.shape[0] == 1 else "96k"
    o["d"] = round(x.shape[1] / SR, 3); raw = (np.clip(x.T, -1, 1) * 32700).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", str(x.shape[0]), "-i", "-", "-c:a", "libmp3lame", "-b:a", rate, str(OUT / f"{k}.mp3")], input=raw, check=True)
    return k, o

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True); names = [*LOOPS, *ONCE, *fx.F]; want = sys.argv[1:]; todo = [n for n in names if not want or any(n.startswith(w) for w in want)]; todo.sort(key=lambda n: (n in fx.F, n)); f = OUT / "list.json"; old = json.loads(f.read_text()) if f.exists() else {}
    with Pool(4) as pool: old.update(dict(pool.imap_unordered(make, todo)))
    f.write_text(json.dumps({k: old[k] for k in sorted(old) if k in names or k.startswith(("joke", "laugh", "mom"))}, indent=0)); print(len(todo), "made,", round(sum(p.stat().st_size for p in OUT.glob("*.mp3")) / 1e6, 2), "MB in all")
