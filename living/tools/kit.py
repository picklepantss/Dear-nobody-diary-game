"""Small sound kit: everything you hear that isn't a voice is worked out from numbers here. numpy only."""
import numpy as np
SR = 44100
R = lambda seed: np.random.default_rng(int(seed) + 1000)
n_ = lambda d: int(round(d * SR))
T = lambda d: np.arange(n_(d)) / SR
white = lambda d, s: R(s).standard_normal(n_(d))
cat = np.concatenate

# ---- filters are curves over frequency
lp = lambda f0, n=2: lambda f: 1 / np.sqrt(1 + (f / f0) ** (2 * n))
hp = lambda f0, n=2: lambda f: 1 / np.sqrt(1 + (f0 / f) ** (2 * n))
bp = lambda f0, q=1.: lambda f: 1 / np.sqrt(1 + (q * (f / f0 - f0 / f)) ** 2)
tilt = lambda db: lambda f: (np.maximum(f, 20) / 1000) ** (db / 6.02)
peak = lambda f0, q, g: lambda f: 1 + (g - 1) / (1 + (q * (f / f0 - f0 / f)) ** 2)
def both(*H):
    def h(f):
        o = 1.
        for q in H: o = o * q(f)
        return o
    return h
plus = lambda *H: lambda f: sum(q(f) for q in H)
def filt(x, H, circ=False):
    n = len(x); m = n if circ else 1 << int(np.ceil(np.log2(n + SR // 8)))
    f = np.fft.rfftfreq(m, 1 / SR); f[0] = 1
    return np.fft.irfft(np.fft.rfft(x, m) * H(f), m)[:n]
def moving(x, fn, size=1024):  # a filter that changes: fn(f, t) -> gain
    hop = size // 4; w = np.hanning(size); n = len(x); X = np.pad(x, (size, size)); o = np.zeros(len(X)); f = np.fft.rfftfreq(size, 1 / SR); f[0] = 1
    for i in range(0, len(X) - size, hop): o[i:i + size] += w * np.fft.irfft(np.fft.rfft(w * X[i:i + size]) * fn(f, (i - size / 2) / SR), size)
    return o[size:size + n] / 1.5
def conv(x, h):
    n = len(x) + len(h) - 1; m = 1 << int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[:n]
def cconv(x, h):  # round and round: for loops
    n = len(x); k = np.zeros(n)
    for i in range(0, len(h), n): q = h[i:i + n]; k[:len(q)] += q
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(k), n)

# ---- shapes
def env(d, *pts, p=1.):  # (time, level) ...
    t = T(d); a = np.interp(t, [q[0] for q in pts], [q[1] for q in pts]); return np.sign(a) * np.abs(a) ** p
hit = lambda d, tau, a=.001: np.minimum(1, T(d) / a) * np.exp(-T(d) / tau)
def wander(d, rate, s, lo=0., hi=1.):  # slow random movement. comes back round to where it started
    n = max(4, int(d * rate)); p = R(s).random(n); x = np.linspace(0, n, n_(d), endpoint=False); i = x.astype(int); u = x - i; u = u * u * (3 - 2 * u); return lo + (hi - lo) * (p[i % n] * (1 - u) + p[(i + 1) % n] * u)
def tone(d, f0, f1=None, curve=1.):
    f = np.full(n_(d), float(f0)) if f1 is None else f0 * (f1 / f0) ** ((T(d) / d) ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def modes(d, *M, s=0): t = T(d); r = R(s); return sum(a * np.sin(2 * np.pi * f * t + r.random() * 6.28) * np.exp(-t / tau) for f, a, tau in M) * np.minimum(1, t / .0006)
def bubble(f, tau, up=.35, d=None):  # a drop of water closing over a pocket of air
    d = d or tau * 6; t = T(d); return np.sin(2 * np.pi * f * (t + up * t * t / (2 * tau * 3))) * np.exp(-t / tau) * np.minimum(1, t / .0012)
def norm(x, p=.9): return x * (p / max(1e-9, np.abs(x).max()))
def rms(x, r=.1): return x * (r / max(1e-9, np.sqrt(np.mean(x * x))))
soft = lambda x, k=1.: np.tanh(x * k) / np.tanh(k)

# ---- a table to put sounds on. mono or stereo; loop=True wraps round the end
class Mix:
    def __init__(s, d, ch=2, loop=False): s.n = n_(d); s.b = np.zeros((ch, s.n)); s.loop = loop; s.ch = ch
    def add(s, x, t=0., g=1., pan=0.):
        i = n_(t); L = len(x)
        if s.ch == 1: G = [g]
        else: a = (pan + 1) * np.pi / 4; G = [g * np.cos(a) * 1.2, g * np.sin(a) * 1.2]
        if s.loop:
            while L > 0:
                i %= s.n; k = min(L, s.n - i)
                for c in range(s.ch): s.b[c, i:i + k] += x[:k] * G[c]
                x = x[k:]; L -= k; i += k
        else:
            if i < 0: x = x[-i:]; i = 0; L = len(x)
            k = min(L, s.n - i)
            if k > 0:
                for c in range(s.ch): s.b[c, i:i + k] += x[:k] * G[c]
        return s
    def room(s, wet=.2, d=1.2, dark=3000, seed=5, pre=.012):
        for c in range(s.ch):
            h = white(d, seed + c * 77) * np.exp(-T(d) / (d / 5)) * np.minimum(1, T(d) / .004); h = filt(h, both(lp(dark, 1), hp(160, 1))); h = cat([np.zeros(n_(pre + c * .003)), h]) * .035
            s.b[c] += wet * (cconv(s.b[c], h) if s.loop else conv(s.b[c], h)[:s.n])
        return s
    def eq(s, H):
        for c in range(s.ch): s.b[c] = filt(s.b[c], H, s.loop)
        return s

# ---- a plucked string
def pluck(f, d=1.6, bright=.5, pos=.17, loss=.9965, s=0, S=.42):
    N = max(4, int(SR / f - S)); r = R(s + int(f)); x = r.random(N) * 2 - 1; v = 0.
    for i in range(N): v += (x[i] - v) * bright; x[i] = v
    q = max(1, round(N * pos)); y = x.copy(); y[q:] -= x[:-q]; rate = f * (N + S) / SR; m = int(n_(d) * rate / N) + 3; o = np.empty((m, N)); p1 = y; last = 0.
    for k in range(m): prev = cat([[last], p1[:-1]]); last = p1[-1]; p1 = loss * ((1 - S) * p1 + S * prev); o[k] = p1
    o = o.ravel(); z = np.interp(np.arange(n_(d)) * rate, np.arange(len(o)), o); z = filt(z, hp(90, 1)); return norm(z) * np.minimum(1, T(d) / .0008) * np.minimum(1, (d - T(d)) / (d * .35))
# ---- a clarinet, by its physics: breath, a reed that shuts when you push it, and a tube with one end open.
# the whole line is one breath through one tube, so notes run into each other the way they do
def reedpipe(notes, d, s=0, air=.10, vib=.022):  # notes: (start, length, hz, how hard). returns d seconds
    r = R(s); n = n_(d); t = T(d); f = np.zeros(n); p = np.zeros(n); vb = np.zeros(n); notes = sorted(notes)
    for i, (t0, b, hz_, v) in enumerate(notes):
        a, e = n_(t0), min(n, n_(t0 + b)); nx = notes[i + 1][0] if i + 1 < len(notes) else 1e9; pv = notes[i - 1][0] + notes[i - 1][1] if i else -1; run = t0 - pv < .06; on = nx - (t0 + b) < .06; u = np.arange(max(0, e - a)) / SR
        c = hz_ * (1 + r.normal(0, .0016)) * (1 - (.016 if run else .034) * np.exp(-u / .028)) * (1 + .002 * np.sin(u * 6.28 * r.uniform(1, 2.4) + r.random() * 6)); f[a:e] = c
        g = np.interp(u, (0, .016 if run else .05, .16, max(.17, b * .7), b), (.80 if run else 0, 1, .95 + .04 * r.random(), .97, .86 if on else .8)) * (.60 + .13 * v); g *= 1 + .02 * np.sin(u * 6.28 * 3.1 + r.random() * 6)
        if not on: g *= np.minimum(1, (b - u) / .06)
        p[a:e] = g; vb[a:e] = np.clip((u - .35) / .5, 0, 1) if b > .7 else 0
    last = notes[0][2]; idx = np.where(f > 0, np.arange(n), 0); np.maximum.accumulate(idx, out=idx); f = f[idx]; f[f == 0] = last; L = SR / (2 * f) - 1.5
    p = p * (1 + air * filt(r.standard_normal(n), lp(6500, 1)) + vib * vb * np.sin(2 * np.pi * 4.8 * t)); N = 2048; m = N - 1; D = [0.] * N; w = 0; x1 = 0.; o = [0.] * n; Ll = L.tolist(); P = p.tolist()
    for i in range(n):
        q = Ll[i]; k = int(q); g = q - k; a = D[(w - k) & m]; b = D[(w - k - 1) & m]; y = a + (b - a) * g; z = -.475 * (y + x1); x1 = y; bp_ = P[i]; dp = z - bp_; h = .7 - .3 * dp
        if h > 1: h = 1.
        elif h < -1: h = -1.
        v = bp_ + dp * h; w = (w + 1) & m; D[w] = v; o[i] = v
    y = np.array(o); y = filt(y, both(hp(130, 2), lp(5600, 1), peak(1500, 1.2, 1.25))); keys = np.zeros(n)
    for t0, b, h, v in notes: a = n_(max(0, t0 - .012)); k = modes(.03, (1100 + h % 300, 1, .004), (2500, .5, .002), s=int(h)); e = min(n, a + len(k)); keys[a:e] += k[:e - a] * .02 * r.uniform(.3, 1)
    return y / .55 * .5 + keys
# ---- a toy glockenspiel
def glock(f, d=1.7, s=0): return modes(d, (f, 1, .42), (f * 2.756, .32, .13), (f * 5.404, .12, .05), (f * 8.93, .05, .02), s=s) * .8
# ---- a reed organ that's been in a church basement
def reed(f, d, a=.25, r=.3, s=0, br=.55, wob=.0024):
    t = T(d); o = np.zeros(len(t))
    for j, c in enumerate((-1, 1, .2)):
        ph = 2 * np.pi * np.cumsum(f * (1 + c * wob + .0009 * np.sin(2 * np.pi * (.6 + .2 * j) * t + j + s))) / SR
        for k in range(1, 15):
            if f * k > 7000: break
            o += np.sin(k * ph + j * k + s) * br ** (k - 1) * (1 if k != 2 else .8)
    return o * np.minimum(1, t / a) * np.minimum(1, (d - t) / r) * .2
hz = lambda m: 440. * 2 ** ((m - 69) / 12)

# ---- something somebody actually said, to cut up. living/sound/takes
import subprocess, pathlib, functools
TAKES = pathlib.Path(__file__).resolve().parent.parent / "sound" / "takes"
@functools.lru_cache(None)
def take(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(TAKES / f"{name}.mp3"), "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True).stdout, "<i2").astype(float) / 32768
def bits(x, th=.12, gap=.045, mn=.05):  # where the words are
    e = np.sqrt(np.convolve(x * x, np.ones(441) / 441, "same")); idx = np.flatnonzero(np.diff((e > th * e.max()).astype(int), prepend=0, append=0)); m = []
    for a, b in zip(idx[::2], idx[1::2]):
        if m and a - m[-1][1] < gap * SR: m[-1][1] = b
        else: m.append([a, b])
    return [(max(0, a - 300), min(len(x), b + 500)) for a, b in m if b - a > mn * SR]
def speed(x, k):  # a smaller throat: quicker, higher, everything
    n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), filt(x, lp(SR / 2 / max(1, k) * .9, 4)))
