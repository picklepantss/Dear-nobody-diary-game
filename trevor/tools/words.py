#!/usr/bin/env python3
"""When she says each word, and which one every drawing is waiting for. It works offline and costs nothing.

  pip install pocketsphinx numpy
  python3 trevor/tools/words.py             # every line on tuesday, in order. "kill@0.28" means 28% of the way through the line
  python3 trevor/tools/words.py u151 u176   # only these

After the arrow are the places upto('u151', .3) waits for in the story. A drawing should start on its word, or just before.
"""
import json, pathlib, re, subprocess, sys
import numpy as np
from pocketsphinx import Decoder, get_model_path
H = pathlib.Path(__file__).resolve().parent.parent
rows = {l.split("\t")[0]: l.split("\t")[2] for l in (H / "voice/lines.tsv").read_text().strip().split("\n")[1:]}
ear = Decoder(hmm=get_model_path("en-us/en-us"), lm=None, dict=get_model_path("en-us/cmudict-en-us.dict"), samprate=16000, beam=1e-80, wbeam=1e-60, pbeam=1e-80, logfn="/dev/null")
for w, p in {"trevor's": "T R EH V ER Z", "trevor": "T R EH V ER"}.items():
    if ear.lookup_word(w) is None: ear.add_word(w, p, True)


def words(i):  # (word, when it starts), in seconds
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(H / f"voice/out/{i}.mp3"), "-ar", "16000", "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float); w = re.findall(r"[a-z']+", rows[i].lower())
    if any(ear.lookup_word(q) is None for q in w): return []
    r = np.random.RandomState(1); x = np.concatenate([r.randn(3200) * 6, x * 9000 / max(1, np.abs(x).max()), r.randn(3200) * 6]).astype("<i2") # it likes a bit of quiet on both ends
    ear.set_align_text(" ".join(w)); ear.start_utt(); ear.process_raw(x.tobytes(), full_utt=True); ear.end_utt()
    return [(re.sub(r"\(\d+\)$", "", s.word), max(0, s.start_frame / 100 - .2)) for s in (ear.seg() or []) if s.word[0] not in "<([" ]


if __name__ == "__main__":
    src, T = (H / "src/tuesday.js").read_text(), json.loads((H / "voice/out/timing.json").read_text()); wait = {}
    for i, u in re.findall(r"upto\('(\w+)', ([\d.]+)\)", src): wait.setdefault(i, []).append(u)
    for i in sys.argv[1:] or dict.fromkeys(re.findall(r"'([tmu]\d+)'", src)):
        if i in T: d = T[i]["d"]; print(f"{i:5}{d:5.2f}s  " + (" ".join(f"{w}@{t / d:.2f}" for w, t in words(i)) or "?") + ("   <- " + " ".join(wait[i]) if i in wait else ""))
