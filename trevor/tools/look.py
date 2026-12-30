#!/usr/bin/env python3
"""A look at a noise, for when nobody can listen to it: how long, how loud, where most of it is, and a picture.
  python3 trevor/tools/look.py /tmp/a.png ice gasp awww
"""
import pathlib, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
H = pathlib.Path(__file__).resolve().parent.parent / "sound"; rows = []
for n in sys.argv[2:]:
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(H / f"{n}.mp3"), "-ar", "22050", "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768
    P = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / 22050); c = np.cumsum(P) / P.sum(); q = [int(f[np.searchsorted(c, k)]) for k in (.1, .5, .9)]; print(f"{n:9} {len(x) / 22050:5.2f} s  rms {20 * np.log10(np.sqrt(np.mean(x * x))):6.1f}  peak {np.abs(x).max():.2f}  most of it between {q[0]} and {q[2]} hz, middle {q[1]}")
    W = 420; h = max(1, (len(x) - 1024) // W); S = np.stack([np.abs(np.fft.rfft(x[i * h:i * h + 1024] * np.hanning(1024), 1024))[:512] if len(x[i * h:i * h + 1024]) == 1024 else np.zeros(512) for i in range(W)], 1); S = 20 * np.log10(S + 1e-4); S = np.clip((S - S.max() + 62) / 62, 0, 1)
    ys = np.minimum(511, (2 ** np.linspace(np.log2(4), np.log2(511), 130)).astype(int))[::-1]; im = Image.fromarray((S[ys] * 255).astype("uint8")); ImageDraw.Draw(im).text((4, 2), n, fill=255); rows.append(im)
C = 3; o = Image.new("L", (C * 426, (len(rows) + C - 1) // C * 136)); [o.paste(im, (i % C * 426, i // C * 136)) for i, im in enumerate(rows)]; o.save(sys.argv[1])
