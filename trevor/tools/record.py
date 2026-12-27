#!/usr/bin/env python3
"""Records the lines in trevor/voice/lines.tsv with free voices. Costs nothing.

  python3 trevor/tools/record.py            # three takes of everything that hasn't got any
  python3 trevor/tools/record.py w14 b01 5  # five takes of these

Takes go in trevor/voice/takes/<id>_<n>.mp3. Which one gets used is in voice/picks.json.
"""
import json, pathlib, re, subprocess, sys, time, urllib.error, urllib.request
V = pathlib.Path(__file__).resolve().parent.parent / "voice"
MODEL = "fish-audio/s3-pro:free"
WHO = {"dot": "933563129e564b19a115bedd57b7406a", "mom": "b347db033a6549378b48d00acb0d06cd"}


def one(who, words, how, out):
    body = {"model": MODEL, "voice": WHO[who], "input": f"[{how}] {words}", "response_format": "mp3"}
    for k in range(6):
        try:
            q = urllib.request.Request("https://openrouter.ai/api/v1/audio/speech", json.dumps(body).encode(), {"Content-Type": "application/json", "Authorization": "Bearer x"})
            raw = urllib.request.urlopen(q, timeout=60).read()
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-ar", "44100", "-ac", "1", "-b:a", "128k", str(out)], input=raw, check=True)
            return True
        except urllib.error.HTTPError as e:
            if e.code == 400:
                print("no:", out.name, e.read()[:200]); return False
            if e.code == 429 and b"per-day" in e.read(): sys.exit(f"{out.name}: that's all it does for free in a day. it starts again at midnight, UTC")
            time.sleep(21 if e.code == 429 else 4 + 3 * k)
        except Exception as e:
            print("..", out.name, e); time.sleep(4 + 3 * k)
    return False


if __name__ == "__main__":
    (V / "takes").mkdir(exist_ok=True)
    a = sys.argv[1:]; n = int(a.pop()) if a and re.fullmatch(r"\d+", a[-1]) else 3
    rows = [l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:]]
    for i, who, words, how in rows:
        if a and i not in a: continue
        have = [int(f.stem.split("_")[1]) for f in (V / "takes").glob(f"{i}_*.mp3")]
        if have and not a: continue
        top = max(have, default=0) # number on from the last one, so a take that's in use never gets recorded over
        for k in range(top + 1, top + n + 1):
            t = time.time(); ok = one(who, words, how, V / "takes" / f"{i}_{k}.mp3"); print("ok" if ok else "FAILED", i, k, flush=True); time.sleep(max(0, 3.2 - (time.time() - t)))
