"""The music. There's one tune, and the old man next door never gets to the end of it. Neither does anything else in here, until the last minute."""
from kit import *
TUNE = [0, 4, 7, 9, 7, 4, 2, 4, 5, 9, 12, 11, 7, 9, 11, 12]; LEN = [1, 1, 1, 2, 1, 1, 1, 1, 3.4, 1, 1, 1, 1, 1, 1, 5]; Q = .36; TON = 58  # b flat
def line(m, notes, t0, q, base, v=.8, pan=0., g=1., s=0, late=.0, vib=1, scoop=.6, gap=.0):  # [(semitone, beats)] on the clarinet
    t = .1; r = R(s); N = []
    for k, b in notes:
        d = b * q
        if k is not None: N.append((t + r.uniform(0, late), d * (.97 if b >= 1 else .9) + (.012 if not gap else -gap), hz(base + k), v * r.uniform(.85, 1.1)))
        t += d
    m.add(reedpipe(N, t + .25, s), t0 - .1, g, pan); return t0 + t - .1
def clarinet():  # through the wall: nine notes, a think, and from the top
    d = 15.4; m = Mix(d, 2, True); n = list(zip(TUNE[:9], LEN[:9])); line(m, n, .25, Q, TON, .7, -.1, .9, 3, .03); line(m, n[:-1] + [(5, 2.7)], 8.1, Q * 1.05, TON, .6, -.1, .9, 9, .035); m.add(modes(.1, (300, 1, .012)), 13.6, .12, .2); return m.room(.5, 1.1, 2600, 4)
def song():  # and tonight he does
    d = 11.6; m = Mix(d, 2); t = 0.; st = []
    for b in LEN: st.append(t); t += b * Q
    line(m, list(zip(TUNE, LEN)), 0, Q, TON, .75, -.12, 1.1, 21, 0); h = Mix(d, 2)
    for i, ch, L in ((9, (51, 58, 63, 67), 2), (11, (53, 57, 60, 65), 2), (13, (53, 57, 63, 65), 2), (15, (46, 58, 62, 65, 70), 7)):  # the part nobody's heard. it turns out it isn't lonely
        for j, k in enumerate(ch): h.add(pluck(hz(k + 12 if j else k), 2.4, .35, .3, .997, j), st[i] + j * .055, .26, .35 - j * .15)
    h.add(glock(hz(82), 2.5), st[15] + .03, .11, .3); h.add(glock(hz(89), 2.5), st[15] + .75, .06, .4); m.b += h.b; return m.room(.8, 2., 3600, 6)
# ---- a kitchen drum kit
kick = lambda s=0: tone(.2, 125, 46, .35) * hit(.2, .055, .002) + white(.2, s) * hit(.2, .002) * .15
brush = lambda s=0, d=.11: filt(white(d, s), both(bp(2600, .5), hp(500, 1))) * env(d, (0, 0), (.006, 1), (d * .4, .35), (d, 0))
shake = lambda s=0: filt(white(.06, s), hp(5200, 2)) * env(.06, (0, 0), (.018, 1), (.06, 0))
def clap(s=0):
    m = Mix(.16, 1); r = R(s)
    for i in range(4): m.add(filt(white(.09, s + i), bp(1250 + 90 * i, 1.6)) * hit(.09, .008 if i < 3 else .022), i * .009 + r.uniform(0, .003), .8)
    return m.b[0]
CH = {'I': (58, 62, 65, 70), 'vi': (55, 62, 67, 70), 'IV': (58, 63, 67, 70), 'V': (57, 63, 65, 72), 'I/3': (62, 65, 70, 74), 'ii': (60, 63, 67, 70)}; BS = {'I': (34, 41), 'vi': (31, 38), 'IV': (39, 34), 'V': (41, 36), 'I/3': (38, 41), 'ii': (36, 43)}
def run():  # she runs, and it turns out he had a band
    B = 16; d = B * 4 * Q; m = Mix(d, 2, True); r = R(12); hu = lambda a=.007: r.uniform(-a, a)
    P = ['I', 'vi', 'IV', 'V'] * 2 + ['vi', 'IV', 'I/3', 'V'] + ['I', 'vi', 'IV', 'V']; uk = {}
    def U(k, v): key = (k, v > .6); uk.setdefault(key, pluck(hz(k), .62, .62 if v > .6 else .4, .16, .994, k)); return uk[key]
    for b, c in enumerate(P):
        t = b * 4 * Q; hot = b >= 4; last = b % 4 == 3
        for i, k in ((0, BS[c][0]), (2, BS[c][1])): m.add(filt(pluck(hz(k + 12), .7, .3, .3, .99, k), lp(900, 1)) + tone(.7, hz(k + 12)) * hit(.7, .16, .006) * .5, t + i * Q + hu(), .62, -.05)
        if last: m.add(filt(pluck(hz(BS[c][0] + 14), .4, .3, .3, .99, 5), lp(900, 1)), t + 3.5 * Q, .42)
        for i in range(8):  # oom pah
            on = i % 2; v = (.8 if on else .3) * r.uniform(.8, 1.05)
            if i in (1, 3, 5, 7) or (hot and i in (2, 6)):
                ks = CH[c] if on else CH[c][::-1][:2]
                for j, k in enumerate(ks): m.add(U(k + 12, v), t + i * Q / 2 + j * .009 + hu(), .16 * v, .38)
            if on and b >= 2: [m.add(reed(hz(k), .13, .012, .05, k, .5), t + i * Q / 2 + hu(), .2, -.42) for k in CH[c][:3]]
            m.add(shake(i + b * 8), t + i * Q / 2 + hu(), (.1 if on else .055) * (1 if hot else .6), .6)
        m.add(kick(b), t + hu(.004), .62); m.add(kick(b + 50), t + 2 * Q + hu(.004), .55)
        if hot: m.add(kick(b + 90), t + 2.5 * Q + hu(), .3)
        for i in (1, 3): m.add(brush(b * 4 + i), t + i * Q + hu(), .34, .12)
        for i in ((.75, 2.25, 2.75) if hot else (2.75,)): m.add(brush(b * 9 + int(i * 4), .07), t + i * Q + hu(), .12, .12)
        if last:
            for i in range(6): m.add(brush(b * 11 + i, .08), t + (2.5 + i * .25) * Q + hu(.004), .12 + .05 * i, .12)
        if 8 <= b < 12 or b >= 12: m.add(clap(b), t + Q + hu(), .2, -.2); m.add(clap(b + 7), t + 3 * Q + hu(), .2, -.15)
    A = [(0, 1), (4, 1), (7, 1), (9, 2), (7, 1), (4, 1), (2, 1), (4, 1), (5, 4), (None, 3)]; A2 = [(0, .5), (2, .5), (4, 1), (7, 1), (9, 2), (7, .5), (9, .5), (7, .5), (4, .5), (2, 1), (4, 1), (5, 3), (4, .5), (5, .5), (7, 1), (9, .5), (7, .5), (None, 1)]
    line(m, A, 0, Q, TON + 12, .95, -.12, .5, 1, .008, 1, .9); line(m, A2, 16 * Q, Q, TON + 12, 1., -.12, .5, 40, .008, 1, .9); line(m, A, 48 * Q, Q, TON + 12, 1., -.12, .52, 80, .008, 1, .9)
    x = 48 * Q
    for k, b in A:
        if k is not None: m.add(glock(hz(TON + 24 + k), 1.2), x + hu(), .13, .3)
        x += b * Q
    x = 32 * Q
    for k, b in [(9, .5), (7, .5), (9, .5), (12, 1.5), (9, 1), (7, .5), (5, .5), (7, .5), (9, 1.5), (5, 1), (4, .5), (2, .5), (4, .5), (7, 1.5), (4, 1), (5, .5), (4, .5), (5, .5), (7, .5), (9, .5), (11, .5), (9, 1)]: m.add(glock(hz(TON + 12 + k), 1.1), x + hu(), .2, .25); m.add(U(TON + 12 + k, .9), x + hu(), .26, .3); x += b * Q
    return m.room(.45, .8, 5200, 7).eq(both(lp(10500, 1), hp(48)))
def work():  # two people who don't know each other, not talking about it. a small high one and a lower one
    q = .47; B = 24; d = B * 3 * q; m = Mix(d, 2, True); r = R(5); hu = lambda a=.011: r.uniform(0, a); P = ['I', 'IV', 'vi', 'IV', 'I/3', 'IV', 'ii', 'V'] * 3
    for b, c in enumerate(P):
        t = b * 3 * q; a = CH[c]; m.add(filt(pluck(hz(BS[c][0] + 12), 1.6, .28, .3, .994, b), lp(1000, 1)), t + hu(), .46)
        for i, k in ((1, a[1]), (2, a[2])) if b % 2 else ((1, a[2]), (1.5, a[3]), (2, a[1])): m.add(pluck(hz(k + 12), 1.5, .3, .28, .996, k), t + i * q + hu(), .15, -.3)
        if b >= 8: [m.add(reed(hz(k), 3 * q + .3, .5, .5, k + b, .32), t, .075 if b < 16 else .11, .45) for k in a[:3]]
    hi = [(0, 1), (4, 1), (7, 1), (9, 2), (7, 1), (4, 1), (2, 1), (4, 1), (5, 3)]; lo = [(4, 1), (2, 1), (4, 1), (5, 3), (7, 1), (5, 1), (3, 1), (5, 3)]
    for k in range(3):
        x = k * 24 * q
        for s, b in hi: m.add(pluck(hz(TON + 12 + s), 1.9, .6, .2, .997, s), x + hu(), .5, .22); k > 0 and m.add(glock(hz(TON + 24 + s), 1.6), x + hu(), .085, .4); x += b * q
        for s, b in lo: m.add(filt(pluck(hz(TON + s), 1.7, .42, .3, .996, s + 3), lp(2400, 1)), x + hu(), .52, -.28); x += b * q
        if k == 2:
            y = k * 24 * q + 12 * q
            for s, b in [(7, 1), (5, 1), (7, 1), (9, 3), (12, 1), (9, 1), (7, 1), (9, 3)]: m.add(pluck(hz(TON + 12 + s), 1.9, .55, .2, .997, s), y + hu(), .3, .22); y += b * q
    return m.room(.7, 1.6, 4200, 9)
def rise():  # up, a step at a time, and then the air's too thin for music
    S = 14.9 / 8; m = Mix(18.5, 2); bass = (34, 36, 38, 39, 41, 43, 45, 46); C = ((58, 62, 65), (57, 60, 65), (58, 62, 65, 70), (58, 63, 67, 70), (60, 65, 69, 72), (62, 67, 70, 74), (65, 69, 72, 77), (63, 69, 72, 77, 81)); M = (0, 2, 4, 5, 7, 9, 11, 14); r = R(4)
    for i in range(8):
        t = i * S; g = .28 + .72 * (i / 7) ** 1.3; m.add(filt(pluck(hz(bass[i] + 12), 2.2, .35, .3, .995, i), lp(1300, 1)), t, .75 * (.5 + g / 2)); m.add(sum(np.sin(2 * np.pi * hz(bass[i] + 12) * h * T(S + .1)) / h ** 1.6 for h in range(1, 7)) * env(S + .1, (0, 0), (.15, 1), (S - .05, .8), (S + .1, 0)), t, .16 * g)
        for b in range(4): m.add(kick(i * 4 + b), t + b * S / 4, (.75 if b % 2 == 0 else .42) * (.35 + .65 * g)); i > 2 and m.add(kick(b + 70), t + (b + .5) * S / 4, .3 * g)
        for j, k in enumerate(C[i]): m.add(reed(hz(k), S + .12, .3 if i < 6 else .12, .12, j + i, .42 + .02 * i), t, .24 * g * (0 if i < 1 else 1), -.5 + j * .3)
        for b in range(16):
            if i >= 1 or b % 2 == 0: k = C[i][(b * 3) % len(C[i])] + 12; m.add(pluck(hz(k), .5, .5, .15, .993, b), t + b * S / 16 + r.uniform(0, .008), .2 * (.4 + .6 * g), .45)
        if i >= 5: [m.add(glock(hz(C[i][b % len(C[i])] + 24), .9), t + b * S / 8, .11 * g, .55) for b in range(8)]
    c1 = Mix(18.5, 1); line(c1, [(M[i], 1) for i in range(2, 8)], 2 * S, S, TON + 12, .9, 0, 1, 7); c2 = Mix(18.5, 1); line(c2, [(M[i], 1) for i in range(5, 8)], 5 * S, S, TON, .9, 0, 1, 8); up_ = env(18.5, (0, 0), (2 * S, .22), (14.9, .62), (18.5, .62)); m.add(c1.b[0] * up_, 0, 1, -.15); m.add(c2.b[0] * up_, 0, .8, .25)
    t = 4 * S; k = 0
    while t < 14.88: u = (t - 4 * S) / (4 * S); m.add(brush(k, .07), t, .05 + .5 * u ** 2, .1); t += .0775; k += 1
    x = filt(white(5.5, 3), both(hp(1800, 1), lp(9000, 1))) * env(5.5, (0, 0), (5.48, 1), (5.5, 0)) ** 2.4; m.add(x, 14.9 - 5.5, .16)
    for c in range(2): m.b[c][n_(14.9):] *= np.exp(-T(18.5 - 14.9)[:m.n - n_(14.9)] / .03)
    m.add(glock(hz(94), 2.4), 15.35, .16, .3); return m.room(.8, 2.6, 5000, 11)
def radio():  # a truck radio, between stations
    q = .44; d = 16 * 3 * q; m = Mix(d, 1, True); P = ['I', 'I', 'IV', 'IV', 'I', 'vi', 'V', 'V'] * 2
    for b, c in enumerate(P):
        t = b * 3 * q; m.add(pluck(hz(BS[c][0] + 24), .9, .4, .3, .993, b), t, .6)
        for i in (1, 2): [m.add(pluck(hz(k), .5, .5, .2, .992, k), t + i * q + j * .01, .2) for j, k in enumerate(CH[c][1:])]; m.add(brush(b + i, .08), t + i * q, .1)
    mel = [(0, 1), (4, 1), (7, 1), (9, 3), (7, 1), (4, 1), (2, 1), (4, 3), (5, 6), (4, 3), (2, 3)]; seq = []; x = 0
    for s, b in mel * 2: seq.append((x, s, b)); x += b
    t = T(d); f = np.zeros(len(t)); a = np.zeros(len(t))  # a steel guitar: it gets to each note by sliding there
    for x, s, b in seq:
        i = n_(x * q); j = min(len(t), n_((x + b) * q)); u = np.arange(j - i) / SR; p = f[i - 1] if i else hz(TON + s); f[i:j] = hz(TON + 12 + s) * (1 - (1 - (p / hz(TON + 12 + s) if i else 1)) * np.exp(-u / .06)); a[i:j] = np.minimum(1, u / .02) * np.exp(-u / 1.3)
    ph = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 5.6 * t))) / SR; m.add(sum(np.sin(k * ph) * .5 ** k for k in range(1, 7)) * a, 0, .7); w = Mix(d, 1, True); w.b[0] = filt(soft(m.b[0], 1.4), both(hp(420, 2), lp(2500, 2), peak(1300, 1.4, 1.7)), True) + .012 * white(d, 4) * wander(d, 3, 2, .2, 1); return w
TRACKS = dict(clarinet=(clarinet, .16, 1), run=(run, .17, 2), work=(work, .15, 3), radio=(radio, .1, 5), rise=(rise, .19, 4), song=(song, .15, 5))
