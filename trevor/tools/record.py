#!/usr/bin/env python3
"""Records the lines in trevor/voice/lines.tsv with Gemini. It costs about a tenth of a cent a line. The owner said yes to that for this game.

  python3 trevor/tools/record.py            # a take of everything that hasn't got one, or has been rewritten since
  python3 trevor/tools/record.py w14 b01 3  # three more takes of these
  python3 trevor/tools/record.py --hear     # gets a free model to write down what it hears in every take that's in use, to catch wrong words

Takes go in trevor/voice/takes/<id>_<n>.mp3, and said.json says what's being said in each. Which one gets used is in voice/picks.json.
One at a time on purpose: asking for several at once gets refused when there isn't much money on the account.
"""
import base64, io, json, pathlib, re, subprocess, sys, time, urllib.error, urllib.request
V = pathlib.Path(__file__).resolve().parent.parent / "voice"; TAKES = V / "takes"; API = "https://openrouter.ai/api/v1/"
HER = "She's a dry, deadpan, funny 14-year-old American girl called Dot. Natural, unpolished, not a performer, not a narrator voice. Her accent is plain, everyday American, the way an ordinary teenager sounds talking to herself: not performed, not a regional caricature, never a newsreader or announcer voice. "
PLACE = {"t": "It's late on Sunday night and she's whispering into her notebook under the covers. Her mouth is close to the paper.", "m": "It's late on Monday night and she's whispering into her notebook, lying in an empty bathtub with the door locked. Her mouth is close to the paper.", "u": "It's late on Tuesday night and she's whispering into her notebook, sitting in a closet under the coats. Her mouth is close to the paper.", "w": "It's late on Wednesday night, snowing, and she's whispering into her notebook with her back against the radiator. Her mouth is close to the paper.", "h": "It's Thursday afternoon and she's hiding under the bleachers in a school gym, whispering into her notebook very fast and very low, because there are people sitting right above her.", "f": "It's late at night on Thursday, she's sitting in bed, and she's whispering while she writes."}
REST = "An ordinary American voice, natural and unpolished, never a newsreader or announcer. "
WHO = {"dot": ("Leda", HER), "dotmic": ("Leda", HER + "She's standing on a stage in a school gym, talking into a microphone in front of everybody, and she's terrified."), "dotstairs": ("Leda", HER + "It's Friday evening, there's a loud dinner going on downstairs, and she's whispering into her notebook at the top of the stairs, close to the paper."), "dotloud": ("Leda", HER + "She has whispered all week. Now, for the first time, she's shouting, down the stairs, over a noisy kitchen."),
       "mom": ("Sulafat", "She's Dot's mom, about 40, warm, a bit tired, hopeful, sweet without trying to be funny. " + REST), "court": ("Zephyr", "She's Courtney, 14, the most popular girl in school, bright and sure of herself. " + REST), "jen": ("Autonoe", "She's Jen, 14. Loud, flat, no expression at all, and completely certain. " + REST), "vice": ("Algenib", "He's a middle-aged vice principal who wishes he was at home. " + REST), "doug": ("Puck", "He's Doug, 14, the new kid, really from Canada, friendly and unhurried. A light, everyday Canadian accent, never exaggerated. "), "lou": ("Achird", "This is Lou, 14, Dot's best friend. Soft, shy, a light voice that could be a boy's or a girl's. " + REST)}


def ask(path, body):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(API + path, json.dumps(body).encode() if body else None, {"Content-Type": "application/json", "Authorization": "Bearer x"}), timeout=90)
        except urllib.error.HTTPError as e:
            t = e.read()[:300]
            if e.code in (400, 401, 402, 403): sys.exit(f"{e.code}: {t.decode(errors='replace')}")
            time.sleep(20 if e.code == 429 else 4 + 3 * k)
        except Exception as e: print("..", e); time.sleep(4 + 3 * k)
    return None
def one(i, who, words, how, out):
    voice, character = WHO[who]; place = PLACE.get(i[0], "") if who == "dot" else ""
    r = ask("audio/speech", {"model": "google/gemini-3.8-flash-tts", "voice": voice, "input": words, "instructions": f"{character}{place} This line: {how}. Say only the words in the text, once.", "response_format": "wav"})
    if not r: return False
    raw, kind = r.read(), r.headers.get("Content-Type", ""); rate = (re.search(r"rate=(\d+)", kind) or [0, "24000"])[1]
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *([] if raw[:4] == b"RIFF" else ["-f", "s16le", "-ar", rate, "-ac", "1"]), "-i", "-", "-ar", "44100", "-ac", "1", "-b:a", "128k", str(out)], input=raw).returncode == 0 and out.stat().st_size > 2000
used = lambda: json.load(ask("key", None))["data"]["usage"]


if __name__ == "__main__":
    TAKES.mkdir(exist_ok=True); J = TAKES / "said.json"; said = json.loads(J.read_text()) if J.exists() else {}; picks = json.loads((V / "picks.json").read_text()) if (V / "picks.json").exists() else {}
    a = sys.argv[1:]; hear = "--hear" in a; a = [q for q in a if q != "--hear"]; n = int(a.pop()) if a and re.fullmatch(r"\d+", a[-1]) else 1; before = used()
    for i, who, words, how in (l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:]):
        if a and i not in a: continue
        have = [int(k.rsplit("_", 1)[1]) for k in said if k.rsplit("_", 1)[0] == i]; good = sorted(k for k in have if said[f"{i}_{k}"] == words)
        if hear:
            if not good: continue
            f = TAKES / f"{i}_{picks.get(i) if picks.get(i) in good else good[0]}.mp3"; r = ask("chat/completions", {"model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", "messages": [{"role": "user", "content": [{"type": "text", "text": "Write down exactly the words you hear, and nothing else."}, {"type": "input_audio", "input_audio": {"data": base64.b64encode(f.read_bytes()).decode(), "format": "mp3"}}]}]})
            got = json.load(r)["choices"][0]["message"].get("content") or "" if r else "?"; w = lambda s: re.sub(r"[^a-z ]", "", s.lower()).split(); print("ok " if w(got) == w(words) else "LOOK", f.stem, "|", words, "" if w(got) == w(words) else "| heard: " + got.strip(), flush=True); time.sleep(3); continue
        if good and not a: continue
        top = max(have, default=0)  # number on from the last one, so a take that's in use never gets recorded over
        for k in range(top + 1, top + n + 1):
            ok = one(i, who, words, how, TAKES / f"{i}_{k}.mp3"); print("ok" if ok else "FAILED", i, k, flush=True)
            if ok: said[f"{i}_{k}"] = words; J.write_text(json.dumps(said, indent=0))
    if not hear: print(f"that cost ${used() - before:.3f}")
