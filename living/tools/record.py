#!/usr/bin/env python3
"""Records Bea. It costs money (well under a cent a line), so it only records what you name.

  python3 living/tools/record.py a03 e04              # those lines
  python3 living/tools/record.py a b --takes 2        # every line that starts with a or b, twice
  python3 living/tools/record.py --keep a03=2 e04=1   # that's the one. copies the take into living/voice/takes

Her voice is Leda. Each line is read with who she is and where she is, plus its own direction from
living/voice/lines.tsv. New takes land in living/voice/tryouts (not kept in git) until you pick one.
Needs OPENROUTER_API_KEY. Ask before you spend anybody's money on this.
"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request
V = pathlib.Path(__file__).resolve().parent.parent / "voice"; TRY = V / "tryouts"; URL = "https://openrouter.ai/api/v1/"
BEA = "Bea, a dry, deadpan, funny 14-year-old American girl, tall and awkward. Natural, unpolished, not a performer, not a narrator voice. Her accent is plain, everyday American, the way an ordinary teenager sounds talking to herself: not performed, not a regional caricature, never a newsreader or announcer voice. "
WHERE = {
    "bea": "She is hiding under her blanket at two in the morning, muttering to her diary while she writes, mouth close to the page, keeping it down so her mom won't hear. ",
    "beam": "It's late at night and she is not narrating: this is something she is actually saying, right now, to whoever is in front of her. ",
}
SAY = "Say only the words in the text, once. "
def lines(): return {r[0]: r for r in (l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:])}
def ask(path, body=None):
    q = urllib.request.Request(URL + path, json.dumps(body).encode() if body else None, {"Content-Type": "application/json", "Authorization": "Bearer " + os.environ.get("OPENROUTER_API_KEY", "x")}); h = urllib.request.urlopen(q, timeout=60); return h.read(), h.headers.get("Content-Type", "")
used = lambda: json.loads(ask("key")[0])["data"]["usage"]
def take(r, n, extra=""):
    f = TRY / f"{r[0]}_{n}.wav"; body = {"model": "google/gemini-3.8-flash-tts", "voice": "Leda", "input": r[4] if len(r) > 4 and r[4] else r[2], "instructions": BEA + WHERE[r[1]] + r[3] + " " + SAY + extra, "response_format": "wav"}
    for k in range(4):
        try:
            raw, ct = ask("audio/speech", body); m = re.search(r"rate=(\d+)", ct); a = [] if raw[:4] == b"RIFF" else ["-f", "s16le", "-ar", m.group(1) if m else "24000", "-ac", "1"]
            subprocess.run(["ffmpeg", "-v", "error", "-y", *a, "-i", "-", "-ar", "44100", "-ac", "1", str(f)], input=raw, check=True); return f
        except urllib.error.HTTPError as e:
            print("  ", r[0], e.code, e.read()[:200].decode("utf8", "replace"), flush=True)
            if e.code in (400, 401, 402, 403): raise SystemExit("stopped")
        except Exception as e: print("  ", r[0], e, flush=True)
        time.sleep(4 + 6 * k)
if __name__ == "__main__":
    a = sys.argv[1:]; TRY.mkdir(exist_ok=True); (V / "takes").mkdir(exist_ok=True); L = lines(); SKIP = {"a14", "e08", "r04", "r05"} # nobody says these any more
    if a and a[0] == "--keep":
        for q in a[1:]: i, n = q.split("="); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(TRY / f"{i}_{n}.wav"), "-c:a", "libmp3lame", "-b:a", "128k", str(V / "takes" / f"{i}.mp3")], check=True)
        print("kept", len(a) - 1); raise SystemExit
    n = int(a[a.index("--takes") + 1]) if "--takes" in a else 1; want = [w for w in a if not w.startswith("--") and not w.isdigit()]
    todo = [r for i, r in L.items() if r[1] in WHERE and i not in SKIP and any(i == w or (len(w) < 3 and i.startswith(w)) for w in want)]; u = used(); t0 = time.time()
    for r in todo:
        for _ in range(n):
            k = 1
            while (TRY / f"{r[0]}_{k}.wav").exists(): k += 1
            f = take(r, k); print(r[0], k, "ok" if f else "MISSED", flush=True)
    time.sleep(2); print(f"{len(todo) * n} takes in {time.time() - t0:.0f}s, {100 * (used() - u):.2f} cents (the meter can lag)")
