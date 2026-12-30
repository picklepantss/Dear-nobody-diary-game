#!/usr/bin/env python3
"""Puts the page together: one HTML file with everything inside it.

  python3 trevor/tools/build.py              # writes trevor/index.html, and the index.html next to it that the website serves
  python3 trevor/tools/build.py /tmp/x.html  # writes it somewhere else
"""
import base64, json, pathlib, re, sys
H = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
js = "\n".join((H / "src" / f"{n}.js").read_text() for n in (H / "src" / "order.txt").read_text().split())
# it's all one script, so a name in one night is that name in every night. the browser wouldn't say a word about it
seen = {}
for n in (H / "src" / "order.txt").read_text().split():
    for w in re.findall(r"^(?:async )?(?:function\*?|class|const|let|var) ([\w$]+)", (H / "src" / f"{n}.js").read_text(), re.M):
        if w in seen: sys.exit(f"{w} is in {seen[w]}.js and in {n}.js. one of them needs another name")
        if w in "name top self parent status event length closed origin screen history location opener frames external stop close open focus blur print find scroll alert confirm prompt fetch".split(): sys.exit(f"{w} in {n}.js belongs to the browser")
        seen[w] = n
S = {k: dict(o, b=b64(H / "sound" / f"{k}.mp3")) for k, o in json.loads((H / "sound" / "list.json").read_text()).items() if f"'{k.rstrip('0123456789')}'" in js}  # only what somebody uses
T = json.loads((H / "voice" / "out" / "timing.json").read_text()); story = js; L, V = {}, {}
for i, who, words, how in (l.split("\t") for l in (H / "voice" / "lines.tsv").read_text().strip().split("\n")[1:]):
    if (n := story.find(f"'{i}'")) < 0: print("nobody says", i, words); continue
    said = T.get(i, {}); fits = said.get("s", words) == words; L[i] = dict({k: v for k, v in said.items() if k != "s"} if fits else {}, who=who, s=words, n=n)
    if fits and (H / "voice" / "out" / f"{i}.mp3").exists(): V[i] = b64(H / "voice" / "out" / f"{i}.mp3")
data = "window.SOUNDS=%s;window.LINES=%s;window.VOX=%s;" % tuple(json.dumps(o, separators=(",", ":")) for o in (S, L, V))
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else H / "index.html"
page = (H / "src" / "page.html").read_text().replace("//__DATA__", data.replace("</", "<\\/")).replace("//__JS__", js.replace("</script", "<\\/script")); out.write_text(page)
if len(sys.argv) < 2: (H.parent / "index.html").write_text(page)
print(out, round(len(page) / 1e6, 2), "MB,", len(V), "lines,", len(S), "sounds")
