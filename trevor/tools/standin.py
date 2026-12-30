#!/usr/bin/env python3
"""A free voice for everybody, made right here, for the lines nobody's recorded properly yet.

  pip install kokoro-onnx soundfile
  KOKORO=/tmp/kok python3 trevor/tools/standin.py          # whatever's missing, or has been rewritten
  KOKORO=/tmp/kok python3 trevor/tools/standin.py u10 f43  # these again

KOKORO is a folder with kokoro-v1.0.onnx and voices-v1.0.bin in it, from github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0).
It's Apache 2.0, so the voices can be used. It takes about two minutes for the whole week. voice.py uses one of these only if there's no proper take.
"""
import json, os, pathlib, re, sys
import numpy as np, soundfile as sf
V = pathlib.Path(__file__).resolve().parent.parent / "voice"; OUT = V / "standin"
# who's mixed out of who, how small they are (1.07: a smaller throat), and how fast they talk
WHO = {"dot": (dict(af_nicole=.42, af_jessica=.58), 1.075, 1.06), "dotmic": (dict(af_nicole=.22, af_jessica=.78), 1.075, .94), "dotstairs": (dict(af_nicole=.34, af_jessica=.66), 1.08, 1.06), "dotloud": (dict(af_jessica=1), 1.09, .98),
       "mom": (dict(af_sarah=.6, af_heart=.4), .97, .98), "court": (dict(af_bella=.8, af_sky=.2), 1.06, 1.04), "jen": (dict(af_river=1), 1.03, .9), "vice": (dict(am_michael=.5, am_onyx=.5), .96, .94), "doug": (dict(am_liam=1), 1.0, .88), "lou": (dict(am_puck=.45, af_river=.4, af_nicole=.15), 1.07, .92)}


def main():
    from kokoro_onnx import Kokoro
    D = pathlib.Path(os.environ.get("KOKORO", "/tmp/kok")); K = Kokoro(str(D / "kokoro-v1.0.onnx"), str(D / "voices-v1.0.bin")); OUT.mkdir(exist_ok=True); J = OUT / "said.json"; said = json.loads(J.read_text()) if J.exists() else {}; n = 0
    for i, who, words, how in (l.split("\t") for l in (V / "lines.tsv").read_text().strip().split("\n")[1:]):
        if sys.argv[1:] and i not in sys.argv[1:] or not sys.argv[1:] and said.get(i) == [who, words, how]: continue
        mix, small, pace = WHO[who]; mix = dict(mix); soft = re.search(r"whisper|barely|breath|hush|murmur|mutter|crying|tears", how)
        if soft and who in ("mom", "court", "lou"): mix = {k: v * .72 for k, v in mix.items()} | {"af_nicole": .28 + mix.get("af_nicole", 0) * .72}
        if who.startswith("dot") and re.search(r"doing (an?|the|\w+) .*girl", how): mix, small = dict(af_jessica=.55, af_bella=.45), 1.13  # she's doing courtney
        elif who.startswith("dot") and "doing lou" in how: small = 1.0
        elif who.startswith("dot") and re.search(r"whisper|barely|tiny", how): mix = dict(af_nicole=.68, af_jessica=.32); pace *= 1.1
        pace *= (.88 if re.search(r"\bslow", how) else 1.1 if re.search(r"\bquick|fast|rush", how) else 1) * (1.12 if soft and who in ("mom", "court", "lou") else 1)
        x, sr = K.create(words, voice=sum(K.get_voice_style(k) * v for k, v in mix.items()) / sum(mix.values()), speed=pace / small, lang="en-us"); sf.write(OUT / f"{i}.wav", x, int(sr * small)); said[i] = [who, words, how]; n += 1
        if n % 40 == 0: J.write_text(json.dumps(said, indent=0)); print(n, flush=True)
    J.write_text(json.dumps(said, indent=0)); print(n, "lines")


if __name__ == "__main__": main()
