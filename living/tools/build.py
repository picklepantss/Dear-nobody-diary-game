#!/usr/bin/env python3
"""Builds the page from living/src: one HTML file with everything inside it.

  python3 living/tools/build.py              # writes index.html, the page the website serves
  python3 living/tools/build.py /tmp/x.html  # writes it somewhere else

The parts are joined in the order given by living/src/order.txt. The handwriting font, the
noises (living/sound/*.mp3, described in living/sound/list.json) and the voices
(living/voice/out/<id>.mp3, the lines in living/voice/lines.tsv) are packed in as text.
"""
import base64, json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent.parent
ROOT = HERE.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()


def sounds():
    f = HERE / "sound" / "list.json"
    if not f.exists():
        return {}
    out = {}
    for name, o in json.loads(f.read_text()).items():
        p = HERE / "sound" / f"{name}.mp3"
        if p.exists():
            out[name] = dict(o, b=b64(p))
    return out


def voices():
    rows = [l.split("\t") for l in (HERE / "voice" / "lines.tsv").read_text().strip().split("\n")[1:]]
    f = HERE / "voice" / "out" / "lengths.json"
    long = json.loads(f.read_text()) if f.exists() else {}
    f = HERE / "voice" / "out" / "mouths.json"
    mouths = json.loads(f.read_text()) if f.exists() else {}
    lines, vox = {}, {}
    for r in rows:
        i, who, s = r[0], r[1], r[2]
        lines[i] = {"who": who, "s": s}
        p = HERE / "voice" / "out" / f"{i}.mp3"
        if p.exists():
            vox[i] = b64(p)
            lines[i]["d"] = long.get(i)
            lines[i]["m"] = mouths.get(i)
    return lines, vox


def main():
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "index.html"
    js = "\n".join((HERE / "src" / f"{n}.js").read_text() for n in (HERE / "src" / "order.txt").read_text().split())
    font = b64(ROOT / "diary" / "assets" / "nanum-pen-script.woff2")
    lines, vox = voices()
    page = (HERE / "src" / "page.html").read_text()
    data = "window.SOUNDS=%s;window.LINES=%s;window.VOX=%s;" % tuple(json.dumps(o, separators=(",", ":")) for o in (sounds(), lines, vox))
    page = page.replace("__FONT__", font).replace("//__DATA__", data.replace("</", "<\\/")).replace("//__JS__", js.replace("</script", "<\\/script"))
    out.write_text(page)
    print(f"{out}  {len(page) / 1e6:.2f} MB  {len(vox)} spoken lines")


main()
