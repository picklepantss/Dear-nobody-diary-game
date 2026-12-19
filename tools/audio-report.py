#!/usr/bin/env python3
"""Reads a recording from tools/record-audio.js and reports loudness over time.
    python3 tools/audio-report.py /tmp/rec [--every 1.0] [--png /tmp/rec-spec.png]
Columns: game time T, overall RMS dB, then dB in four bands (bass 60-250 Hz, low-mid 250-1200, presence 1.2-4k, air 4-11k).
Voice lines sit around -18 dB RMS. 'silence' (-120) means nothing at all was playing. Peak should stay below 1.0.
Also writes a spectrogram png (recording time across, labelled with game T every 5 s; 0-6 kHz up) with the voice lines marked. Needs numpy and Pillow (both installed)."""
import numpy as np, json, sys
from PIL import Image, ImageDraw
a = sys.argv[1]; every = float(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1.0
png = sys.argv[sys.argv.index('--png') + 1] if '--png' in sys.argv else a + '-spec.png'
info = json.load(open(a + '.json')); sr = info['sr'] // 2
x = np.frombuffer(open(a + '.pcm', 'rb').read(), dtype=np.int16).astype(np.float32) / 32767
db = lambda v: 20 * np.log10(max(1e-6, float(v)))
# game T at any moment of the recording. T stands still at a gate (the game waits for you), so it is mapped through the recorder's
# [seconds, T] log when there is one; older recordings fall back to assuming T ran without stopping
tm = [(w, t) for w, t in info.get('tmap', []) if t is not None]
if tm: tw, tt = np.array(tm).T; Tat = lambda s: float(np.interp(s, tw, tt))
else: Tat = lambda s, o=info['T'] - len(x) / sr: o + s
sAt = lambda T: float(tw[np.argmax(tt >= T - 1e-3)]) if tm and (tt >= T - 1e-3).any() else (T - Tat(0))  # first moment of the recording at game time T
off = Tat(0)
print(f"{len(x) / sr:.1f}s recorded, peak {np.abs(x).max():.2f}; game T {off:.1f}..{info['T']:.1f}" + ('' if tm else ' (no T log: labels assume T never stopped)'))
vo = [(e[0], e[2]) for e in info['ev'] if e[1] == 'vo']; win = int(sr * every)
print('     T    rms   bass lowmid  pres    air')
for i in range(0, len(x) - win, win):
    s = x[i:i + win]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)))) / len(s) * 2; f = np.fft.rfftfreq(len(s), 1 / sr)
    b = lambda lo, hi: db(np.sqrt((S[(f >= lo) & (f < hi)] ** 2).sum())); T = Tat(i / sr); T1 = Tat((i + win) / sr)
    tag = ' '.join(k for t, k in vo if T <= t < max(T1, T + 1e-3)) + ('  (waiting: T stands still)' if tm and abs(T1 - T) < 1e-4 else '')
    print('%6.1f %6.1f %6.1f %6.1f %6.1f %6.1f  %s' % (T, db(np.sqrt((s ** 2).mean())), b(60, 250), b(250, 1200), b(1200, 4000), b(4000, 11000), tag))
n = 1024; hop = max(1, sr // 25); fr = [np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n)))[: n * 6000 // sr] for i in range(0, len(x) - n, hop)]
A = 20 * np.log10(np.array(fr).T + 1e-4); A = np.clip((A + 45) / 70, 0, 1)[::-1]
W = min(2400, A.shape[1]); im = Image.fromarray((A * 255).astype(np.uint8)).resize((W, 360)).convert('RGB'); d = ImageDraw.Draw(im); dur = len(x) / sr
for t, k in vo: X = int(sAt(t) / dur * W); d.line([X, 0, X, 12], fill=(255, 80, 80)); d.text((X + 2, 0), k, fill=(255, 120, 120))
for s in range(0, int(dur) + 1, 5): X = int(s / dur * W); d.line([X, 344, X, 360], fill=(120, 200, 255)); d.text((X + 2, 346), '%.0f' % Tat(s), fill=(120, 200, 255))  # game T, every 5 s of recording
im.save(png); print('spectrogram:', png)
