#!/usr/bin/env python3
"""Puts the page together: one HTML file with everything inside it.

  python3 trevor/tools/build.py              # writes trevor/index.html
  python3 trevor/tools/build.py /tmp/x.html  # writes it somewhere else
"""
import base64, json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
js = "\n".join((H / "src" / f"{n}.js").read_text() for n in (H / "src" / "order.txt").read_text().split())
S = {k: dict(o, b=b64(H / "sound" / f"{k}.mp3")) for k, o in json.loads((H / "sound" / "list.json").read_text()).items() if f"'{k.rstrip('0123456789')}'" in js}  # only what somebody uses
T = json.loads((H / "voice" / "out" / "timing.json").read_text()); story = "".join((H / "src" / f"{n}.js").read_text() for n in ("story", "monday", "tuesday", "things")); L, V = {}, {}
for i, who, words, how in (l.split("\t") for l in (H / "voice" / "lines.tsv").read_text().strip().split("\n")[1:]):
    if (n := story.find(f"'{i}'")) < 0: print("nobody says", i, words); continue
    L[i] = dict(T.get(i, {}), who=who, s=words, n=n)
    if (H / "voice" / "out" / f"{i}.mp3").exists(): V[i] = b64(H / "voice" / "out" / f"{i}.mp3")
data = "window.SOUNDS=%s;window.LINES=%s;window.VOX=%s;" % tuple(json.dumps(o, separators=(",", ":")) for o in (S, L, V))
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else H / "index.html"
page = (H / "src" / "page.html").read_text().replace("//__DATA__", data.replace("</", "<\\/")).replace("//__JS__", js.replace("</script", "<\\/script")); out.write_text(page)
print(out, round(len(page) / 1e6, 2), "MB,", len(V), "lines,", len(S), "sounds")
