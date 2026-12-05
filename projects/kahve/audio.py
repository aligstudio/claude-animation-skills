"""Kahve reel: sound effects + procedural music + mix -> audio/mix.wav
Run from the reel folder:  ../../kit/.venv/bin/python audio.py
All times are seconds on the voiceover timeline, the same beats web/shots.js uses."""
import json, os
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
WARP = json.load(open('audio/warp.json')) if os.path.exists('audio/warp.json') else None
def toNew(x):
    if not WARP: return x
    A = WARP['anchors']
    if x <= A[0][0]: return x - A[0][0] + A[0][1]
    for i in range(len(A) - 1):
        if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
    return x - A[-1][0] + A[-1][1]
DUR = (WARP['new_end'] if WARP else 43.85) + 0.6          # same length as the video
N = int(DUR * SR)
rng = np.random.default_rng(7)

# ---------------- dsp helpers ----------------
def T(n): return np.arange(n) / SR
def nz(n): return rng.standard_normal(n)
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, min(f / (SR / 2), .99), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def norm(x, g=1.0): return x / (np.max(np.abs(x)) + 1e-9) * g
def edge(n, a=.005, r=.05):   # linear attack / release envelope
    t = T(n); d = n / SR; return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)
def place(buf, x, at, g=1.0):
    i = int(round(toNew(at) * SR))
    if i >= len(buf): return
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- sound effects ----------------
def whoosh(dur=.4, up=True, lo=300, hi=5000):
    n = int(dur * SR); t = T(n); x = nz(n); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    y = bp(x, lo, lo * 3) * (1 - k) + bp(x, hi / 3, hi) * k
    return norm(y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6, .8)
def thud(f0=70, dur=.35, g=1.0):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12) + lp(nz(n), 900) * np.exp(-t * 40) * .6
    return x * g
def impact(g=1.0):
    n = int(.7 * SR); t = T(n)
    x = thud(52, .7, 1.0) + bp(nz(n), 1200, 6000) * np.exp(-t * 45) * .7 + lp(nz(n), 160) * np.exp(-t * 6) * .8
    return norm(x, g)
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle(g=1.0):
    out = np.zeros(int(.8 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out * g
def clink(f=2600, dur=.4):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for r, a, d in [(1, 1, 18), (2.32, .6, 26), (3.9, .4, 34), (5.1, .25, 40)]: x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d)
    return norm(x + hp(nz(n), 4000) * np.exp(-t * 200) * .4, .6)
def tick():
    n = int(.04 * SR); t = T(n); return hp(nz(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet(n_chirps=4):
    out = np.zeros(int(1.2 * SR))
    for i in range(n_chirps):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .23)
    return out
def buzzer(dur=.5):
    n = int(dur * SR); t = T(n)
    x = np.sign(np.sin(2 * np.pi * 110 * t)) + .6 * np.sign(np.sin(2 * np.pi * 166 * t)) + .3 * np.sign(np.sin(2 * np.pi * 220.7 * t))
    return norm(lp(x, 2600) * edge(n, .005, .06), .7)
def bleat(dur=.55, f0=330, g=1.0):   # goat "meh-eh-eh"
    n = int(dur * SR); t = T(n)
    f = f0 * (1 + .05 * np.sin(2 * np.pi * 5 * t)) * (1 + .18 * np.exp(-t * 9)) * (1 - .08 * t / dur)
    src = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = src * (.5 + .5 * np.sin(2 * np.pi * 23 * t) ** 2)
    y = bp(x, 480, 820) + bp(x, 1500, 2100) * .75 + bp(x, 2400, 3100) * .35
    return norm(y * edge(n, .03, .14), g)
def slide_whistle(f0, f1, dur, g=.5):
    n = int(dur * SR); t = T(n); f = f0 * (f1 / f0) ** (t / dur) * (1 + .025 * np.sin(2 * np.pi * 6 * t))
    return norm((np.sin(2 * np.pi * np.cumsum(f) / SR) + .03 * nz(n)) * edge(n, .02, .08), g)
def hoof():
    n = int(.05 * SR); t = T(n); return bp(nz(n), 1200, 4200) * np.exp(-t * 130) + np.sin(2 * np.pi * 380 * t) * np.exp(-t * 90) * .5
def step(g=1.0):
    n = int(.09 * SR); t = T(n); return (lp(nz(n), 700) * np.exp(-t * 55) + thud(90, .09, .4)[:n]) * g
def crowd(dur, g=1.0, bright=0.0):
    n = int(dur * SR); t = T(n)
    x = bp(nz(n), 250, 1400) + bp(nz(n), 900, 3200) * (.3 + bright)
    am = .65 + .35 * np.abs(lp(nz(n), 3)) * 4
    return norm(x * np.clip(am, 0, 1.4) * edge(n, .3, .4), g)
def applause(dur, density=420, g=1.0):
    n = int(dur * SR); x = np.zeros(n); k = rng.integers(0, n, int(density * dur))
    x[k] = rng.uniform(.3, 1, len(k)) * rng.choice([-1, 1], len(k))
    burst = nz(int(.006 * SR)) * np.exp(-T(int(.006 * SR)) * 600)
    y = bp(np.convolve(x, burst)[:n], 900, 6000)
    return norm(y * edge(n, .08, .5), g)
def cymbal(dur=1.6, g=1.0):
    n = int(dur * SR); t = T(n); return norm(hp(nz(n), 5000) * np.exp(-t * 3.2) + bp(nz(n), 3000, 9000) * np.exp(-t * 9) * .5, g)
def record_scratch(g=1.0):
    dur = .45; n = int(dur * SR); t = T(n)
    f = np.interp(t, [0, .1, .17, .3, .45], [900, 140, 620, 260, 60])
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = lp(saw, 2500) * .7 + bp(nz(n), 1200, 5000) * (f / 900) * .8
    return norm(x * edge(n, .004, .08), g)
def pour_sfx(dur, g=1.0):
    n = int(dur * SR); t = T(n)
    x = bp(nz(n), 350, 2600) * (.55 + .45 * np.clip(np.abs(lp(nz(n), 22)) * 6, 0, 1))
    gl = np.zeros(n)
    for k in range(int(dur / .075)):
        m = int(.05 * SR); tt = T(m); fq = 220 + 140 * rng.random()
        place(gl, np.sin(2 * np.pi * fq * (1 + 2 * tt) * tt) * np.exp(-tt * 60), k * .075 + .02 * rng.random())
    return norm((x + gl * .5) * edge(n, .05, .12), g)
def slurp(dur=.38, g=1.0):
    n = int(dur * SR); t = T(n); k = t / dur
    x = bp(nz(n), 500, 1300) * (1 - k) + bp(nz(n), 1600, 3600) * k
    return norm(x * (.6 + .4 * np.sin(2 * np.pi * 32 * t)) * np.sin(np.pi * k) ** .7, g)
def crackle(dur, density=14, g=1.0):
    n = int(dur * SR); x = np.zeros(n); k = rng.integers(0, n, int(density * dur))
    x[k] = rng.uniform(.2, 1, len(k)) * rng.choice([-1, 1], len(k))
    burst = nz(int(.003 * SR)); y = hp(np.convolve(x, burst)[:n], 1500)
    return norm(y + lp(nz(n), 180) * .12, g) * edge(n, .2, .3)
def crickets(dur, g=1.0):
    n = int(dur * SR); t = T(n); out = np.zeros(n)
    for f0, per, ph in [(4300, .55, 0), (4700, .71, .2)]:
        e = np.zeros(n)
        for c in np.arange(ph, dur, per):
            for k in range(3):
                i = int((c + k * .045) * SR); m = int(.025 * SR)
                if i + m < n: e[i:i + m] += np.sin(np.pi * np.arange(m) / m)
        out += np.sin(2 * np.pi * f0 * t) * e
    return norm(out, g) * edge(n, .3, .3)
def snore(dur, g=1.0):
    n = int(dur * SR); t = T(n); ph = (t % 1.5) / 1.5
    inhale = np.where(ph < .5, np.sin(np.pi * ph / .5), 0) * (.6 + .4 * np.sin(2 * np.pi * 34 * t))
    exhale = np.where(ph >= .55, np.sin(np.pi * (ph - .55) / .45), 0) * .45
    return norm(lp(nz(n), 420) * inhale + bp(nz(n), 300, 1200) * exhale, g) * edge(n, .2, .2)
def door_creak(dur=.6, g=1.0):
    n = int(dur * SR); t = T(n); f = 170 + 110 * np.sin(2 * np.pi * 1.4 * t) + 15 * lp(nz(n), 30) * 30
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    am = .5 + .5 * np.sign(np.sin(2 * np.pi * (38 + 10 * np.sin(2 * np.pi * 3 * t)) * t))
    return norm(bp(saw * am, 300, 2600) * edge(n, .05, .1), g)
def steam_whistle(dur, g=1.0):
    n = int(dur * SR); t = T(n); f = 2300 * (1 + .01 * np.sin(2 * np.pi * 7 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + hp(nz(n), 3000) * .4
    return norm(x * np.clip(t / (dur * .6), 0, 1) * edge(n, .1, .15), g)
def stamp_sfx(g=1.0):
    n = int(.4 * SR); t = T(n)
    return norm(thud(75, .4, 1.0) + bp(nz(n), 700, 3000) * np.exp(-t * 35) * .9, g)
def paper(dur, g=1.0):
    n = int(dur * SR); x = bp(nz(n), 1500, 6500) * np.clip(np.abs(lp(nz(n), 40)) * 5, 0, 1)
    return norm(x * edge(n, .03, .1), g)
def gong(f=110, dur=2.8, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for r, a, d in [(1, 1, 1.2), (1.47, .6, 1.6), (2.09, .45, 2.2), (2.56, .3, 2.8), (3.2, .2, 3.4)]: x += a * np.sin(2 * np.pi * f * r * t * (1 + .002 * np.sin(2 * np.pi * .8 * t)))  * np.exp(-t * d)
    return norm(x * np.minimum(1, t / .02), g)
def projector(dur, g=1.0):
    out = np.zeros(int(dur * SR))
    for k in np.arange(0, dur, 1 / 14): place(out, tick() * .6, k)
    return out * g + lp(nz(len(out)), 140) * .08 * g
def fire_roar(g=1.0):
    n = int(1.0 * SR); t = T(n)
    x = lp(nz(n), 900) * np.minimum(1, t / .05) * np.exp(-t * 3.5) + bp(nz(n), 1500, 5000) * np.exp(-t * 9) * .5
    return norm(x + thud(48, 1.0, .8), g)
def crunch(dur=.1, g=1.0):
    n = int(dur * SR); gate = (rng.random(n // 200 + 1) > .45).repeat(200)[:n]
    return norm(bp(nz(n), 700, 4200) * gate * np.exp(-T(n) * 25), g)
def snap(g=1.0):
    n = int(.06 * SR); t = T(n); return norm(hp(nz(n), 2500) * np.exp(-t * 120) + np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 160) * .4, g)
def pat(g=1.0):
    n = int(.07 * SR); return norm(lp(nz(n), 2200) * np.exp(-T(n) * 60), g)
def poof(g=1.0):
    n = int(.4 * SR); t = T(n); return norm(lp(nz(n), 1400) * np.minimum(1, t / .01) * np.exp(-t * 9), g)
def ding(f=1568, g=1.0):
    x = chime(f, 1.2); x[:int(.8 * SR)] += chime(f * 2, .8) * .3; return norm(x, g)

# ---------------- instruments ----------------
def ks(f, dur, decay=.996, bright=1.0):   # Karplus-Strong string, vectorised with lfilter
    n = int(dur * SR); p = max(2, int(round(SR / f)))
    b0 = rng.uniform(-1, 1, p)
    if bright < 1: b0 = lp(b0, 300 + 9000 * bright)
    x = np.zeros(n); x[:p] = b0
    a = np.zeros(p + 2); a[0] = 1.0; a[p] = -.5 * decay; a[p + 1] = -.5 * decay
    return signal.lfilter([1.0], a, x)
_cache = {}
def cached(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]
def pizz(m, dur=.45, g=1.0):
    def mk():
        x = ks(midi(m), dur, .994, .7); n = len(x); t = T(n)
        return norm(bp(x, 150, 3500) * np.exp(-t * 7) + bp(nz(n), 1500, 5000) * np.exp(-t * 300) * .12)
    return cached(('pz', m, round(dur, 2)), mk) * g
def oud(m, dur=.6, g=1.0):
    def mk():
        x = ks(midi(m), dur, .997, .95); n = len(x); t = T(n)
        y = bp(x, 110, 5200) * np.exp(-t * 3.2) + hp(nz(n), 2500) * np.exp(-t * 250) * .25
        return norm(y * edge(n, .002, .05))
    return cached(('oud', m, round(dur, 2)), mk) * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * np.exp(-t * 3.5) * np.minimum(1, t / .002) * .5 * g
def reed(m, dur=.22, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m); ph = (f * t) % 1
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .6 + (2 * ph - 1) * .4, 900)
    return x * np.minimum(1, t / .015) * np.exp(-t * 6) * np.minimum(1, (dur - t) / .03) * .5 * g
def zurna(m, dur=.3, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m) * (1 + .006 * np.sin(2 * np.pi * 6 * t))
    ph = np.cumsum(f) / SR; x = (2 * (ph % 1) - 1) * .6 + np.sign(np.sin(2 * np.pi * ph)) * .4
    return norm(bp(x, 600, 3800) * edge(n, .025, .05), .5 * g)
def strings(ms, dur, g=1.0, bright=1100):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / (len(ms) * 3), bright) * np.minimum(1, t / .45) * np.minimum(1, (dur - t) / .45) * g
def brass(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.003, .003):
            ph = np.cumsum(midi(m) * (1 + d)) / SR; x += 2 * (ph % 1) - 1
    fe = np.exp(-t * 7)
    y = lp(x, 3600) * fe + lp(x, 900) * (1 - fe)
    return norm(y * edge(n, .015, .12), .6 * g)
def kick(g=1.0): return thud(52, .28, g)
def hat(g=1.0, open_=False):
    n = int((.18 if open_ else .05) * SR); return hp(nz(n), 7000) * np.exp(-T(n) * (18 if open_ else 90)) * .6 * g
def snare(g=1.0):
    n = int(.18 * SR); t = T(n); return (bp(nz(n), 1500, 6500) * np.exp(-t * 22) + thud(190, .18, .35)[:n]) * g
def dum(g=1.0): n = int(.4 * SR); return (thud(85, .4, .9) + lp(nz(n), 400) * np.exp(-T(n) * 30) * .3) * g
def tek(g=1.0): n = int(.12 * SR); t = T(n); return (bp(nz(n), 2000, 7000) * np.exp(-t * 60) + np.sin(2 * np.pi * 950 * t) * np.exp(-t * 70) * .5) * g
def davul(g=1.0): n = int(.55 * SR); return (thud(46, .55, 1.0) + lp(nz(n), 260) * np.exp(-T(n) * 16) * .5) * g
def timp(f0=62, g=1.0): return norm(thud(f0, 1.1, 1.0), g)

sfx = np.zeros(N); music = np.zeros(N)

# ---------------- SFX timeline ----------------
for w in [3.8, 7.96, 10.98, 14.24, 25.84, 30.56, 34.82, 37.0, 39.58]: place(sfx, whoosh(.44), w - .22, .32)   # whip pans
# A — award show: drumroll, the guy grabs the cup, buzzer, the goat headbutts him, cheers
place(sfx, crowd(2.5, 1.0), 0, .14)
for s_ in [.15, .44, .72, 1.01]: place(sfx, step(), s_, .25)
place(sfx, boing(260, .35), 1.27, .25); place(sfx, thud(80, .3), 1.6, .4)
place(sfx, sparkle(), 1.95, .3)
place(sfx, buzzer(.5), 2.4, .45)
for k in range(7): place(sfx, hoof(), 2.42 + k * .033, .35)
place(sfx, whoosh(.3), 2.6, .3)
place(sfx, impact(), 2.76, .6); place(sfx, slide_whistle(1400, 260, .4), 2.8, .22)
place(sfx, thud(70, .3), 2.92, .45)
place(sfx, clink(2900), 3.1, .5); place(sfx, applause(.9), 3.1, .4); place(sfx, crowd(.9, 1.0, .6), 3.1, .25)
for k, f in enumerate([700, 900, 650, 1000]): place(sfx, pop(f), 3.12 + k * .05, .18)
place(sfx, bleat(.55, 360), 3.3, .5)
# B1 — Ethiopia, Kaldi
place(sfx, pop(520), 3.84, .35); place(sfx, tweet(), 4.0, .2)
for s_ in [3.86, 4.17]: place(sfx, step(), s_, .2)
place(sfx, pop(640), 4.42, .35)
# B2 — goats dancing, disco ball, Kaldi's jaw drops
for at, f in [(5.45, 360), (5.97, 300), (6.45, 410), (7.02, 330)]: place(sfx, bleat(.5, f), at, .32)
place(sfx, whoosh(.32, False), 6.6, .25); place(sfx, ding(1760), 6.9, .2)
place(sfx, slide_whistle(900, 300, .3), 7.28, .3)
place(sfx, thud(150, .15), 7.62, .3); place(sfx, tick(), 7.68, .5); place(sfx, tick(), 7.74, .35)
# C — the culprit
place(sfx, whoosh(.45, True, 600, 7000), 8.02, .22); place(sfx, pop(560), 8.34, .35)
for at in np.arange(8.1, 10.95, .42): place(sfx, crunch(), at, .14)
place(sfx, whoosh(.3), 9.5, .22); place(sfx, pop(450), 9.56, .35)
for k, f in enumerate([700, 820, 980]): place(sfx, pop(f), 9.6 + k * .12, .3)
place(sfx, sparkle(), 10.22, .35)
# D — Kaldi tries one
place(sfx, snap(), 11.55, .35); place(sfx, crunch(.14), 11.98, .55); place(sfx, pop(380), 11.98, .25)
for at in [12.12, 12.27, 12.42]: place(sfx, crunch(.09), at, .25)
place(sfx, impact(), 12.58, .55); place(sfx, sparkle(), 12.6, .35); place(sfx, slide_whistle(400, 1600, .3), 12.62, .25)
place(sfx, boing(240, .55), 13.0, .32); place(sfx, whoosh(.3), 13.0, .15); place(sfx, thud(75, .3), 13.44, .4)
place(sfx, bleat(.45, 380), 13.62, .25)
# E — to the monastery
for s_ in [14.3, 14.61, 14.93, 15.24, 15.55]: place(sfx, step(), s_, .2)
place(sfx, tweet(3), 14.5, .12)
place(sfx, door_creak(.55), 15.98, .4)
# F — "Bu şeytan işi!", into the fire
place(sfx, crackle(2.3, 10), 16.8, .22)
place(sfx, steam_whistle(1.55), 16.82, .1)
place(sfx, thud(60, .4), 17.4, .25)
place(sfx, whoosh(.25), 17.75, .3); place(sfx, whoosh(.32, False), 18.02, .45)
place(sfx, fire_roar(), 18.36, .75)
for at in [18.74, 18.86, 18.98]: place(sfx, pat(), at, .25)
# G1 — roasting beans, the smell
place(sfx, crackle(2.6, 16), 19.1, .3)
for i in range(7): place(sfx, pop(1100 + 90 * i), 19.3 + i * .17, .16)
for k, m in enumerate([74, 78, 81, 85, 86, 90]): place(sfx, glock(m, .9, .5), 19.6 + k * .07, .3)
place(sfx, whoosh(.6, True, 400, 4000), 20.25, .15); place(sfx, chime(1318, 1.0), 20.3, .18)
# G2 — the first coffee
place(sfx, pour_sfx(.6), 22.2, .4); place(sfx, sparkle(), 22.48, .3)
place(sfx, slurp(.36), 22.86, .45)
place(sfx, impact(), 23.25, .35); place(sfx, sparkle(), 23.27, .35); place(sfx, boing(300, .4), 23.28, .3)
# H — record scratch, "just a legend"
place(sfx, record_scratch(), 23.9, .45)
place(sfx, projector(1.8), 24.02, .1)
place(sfx, whoosh(.3), 24.0, .25)
place(sfx, reed(43, .22, 1.0), 24.36, .5); place(sfx, reed(40, .34, 1.0), 24.56, .5)
place(sfx, stamp_sfx(), 24.95, .55)
# I1/I2 — Yemen at night, dervishes
place(sfx, crickets(4.72), 25.84, .1)
place(sfx, paper(.45), 26.28, .35); place(sfx, gong(98, 2.6), 26.74, .22)
place(sfx, snore(1.45), 28.18, .22)
place(sfx, clink(2400), 29.46, .35); place(sfx, slurp(.3), 29.66, .4)
place(sfx, impact(), 29.78, .25); place(sfx, sparkle(), 29.8, .3); place(sfx, boing(280, .4), 29.8, .25)
# J — the route on the map
for at, f in [(30.6, 520), (31.36, 600), (32.0, 680), (33.66, 760)]: place(sfx, pop(f), at, .4); place(sfx, ding(f * 3), at + .03, .12)
for a, b in [(30.75, 31.36), (31.4, 32.0), (32.1, 33.66)]:
    for at in np.arange(a, b, .11): place(sfx, tick(), at, .1)
place(sfx, stamp_sfx(), 32.6, .4)
# K — Istanbul coffeehouse
place(sfx, crowd(2.2, 1.0), 34.82, .1); place(sfx, clink(3100), 35.0, .12); place(sfx, clink(2700), 35.95, .1)
place(sfx, pour_sfx(.85), 35.36, .4)
place(sfx, slurp(.34), 36.44, .45)
for k, m in enumerate([79, 83, 86, 91]): place(sfx, glock(m, .8, .5), 36.62 + k * .06, .3)
# L — word cards
for at, f in [(37.0, 560), (38.2, 620), (38.45, 700)]: place(sfx, pop(f), at, .42)
for at in [38.32, 38.6]: place(sfx, whoosh(.2, True, 800, 6000), at, .2)
place(sfx, sparkle(), 38.9, .4)
# M — the kitchen, the goats come to dance
place(sfx, tweet(3), 39.7, .1)
place(sfx, slurp(.34), 39.66, .4); place(sfx, chime(1046, 1.0), 40.12, .15)
place(sfx, poof(), 41.22, .5); place(sfx, poof(), 41.26, .4)
place(sfx, bleat(.5, 380), 41.36, .32); place(sfx, bleat(.45, 300), 41.62, .28)
place(sfx, clink(3000), 42.5, .5); place(sfx, sparkle(), 42.55, .3)
place(sfx, ding(2093), 42.96, .35); place(sfx, bleat(.4, 340), 43.08, .22)
place(sfx, sparkle(), 43.6, .3)

# ---------------- music ----------------
B104 = 60 / 104
DMAJ = [(38, (62, 66, 69)), (43, (62, 67, 71)), (45, (61, 64, 69)), (38, (62, 66, 69))]   # D G A D
DMIN = [(38, (62, 65, 69)), (43, (62, 67, 70)), (38, (62, 65, 69)), (45, (61, 64, 67))]   # Dm Gm Dm A
MOTIF = [(0, 74), (.5, 78), (1, 81), (2, 79), (2.5, 78), (3, 76)]
def playful(t0, t1, prog, g=1.0, glock_on=True, stabs=True, beat=B104):
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = prog[bar % 4]
        place(music, pizz(root, .5, .9), t, g)
        if t + 2 * beat < t1: place(music, pizz(root + 7, .5, .7), t + 2 * beat, g)
        if stabs:
            for bt in (1, 3):
                if t + bt * beat < t1:
                    for m in ch: place(music, pizz(m - 12, .3, .28), t + bt * beat, g)
        if glock_on and bar % 2 == 0:
            for bt, m in MOTIF:
                if t + bt * beat < t1: place(music, glock(m, 1.0, .33), t + bt * beat, g)
        t += 4 * beat; bar += 1
def groove(t0, t1, bpm=120, g=1.0, disco=False):
    b = 60 / bpm; t = t0; i = 0
    while t < t1 - .02:
        place(music, kick(.9), t, g)
        if i % 2: place(music, snare(.5), t, g)
        place(music, hat(.5, open_=disco), t + b / 2, g)
        if disco: place(music, hat(.3), t + b / 4, g); place(music, hat(.3), t + 3 * b / 4, g)
        t += b; i += 1
def sneak(t0, t1, g=1.0):
    steps = [38, 38, 41, 40, 39, 38, 36, 37]; t = t0; i = 0
    while t < t1 - .05:
        place(music, reed(steps[i % 8] + 12, .2, .8), t, g); place(music, pizz(steps[i % 8], .35, .6), t, g)
        t += B104; i += 1
HICAZ_PHRASE = [(0, 69), (.5, 70), (1, 69), (1.5, 67), (2, 66), (2.5, 63), (3, 62), (4, 62), (4.5, 63), (5, 66), (5.5, 67), (6, 69), (6.5, 70), (7, 69), (7.5, 67)]
def hicaz_oud(t0, t1, beat, g=1.0, inst=oud, octave=0):
    t = t0
    while t < t1 - .1:
        for bt, m in HICAZ_PHRASE:
            at = t + bt * beat
            if at < t1 - .05: place(music, inst(m + octave, min(.7, beat * 1.2), 1.0), at, g)
        t += 8 * beat
def usul(t0, t1, beat, g=1.0, big=False):   # düm . tek tek  (sofyan feel)
    t = t0
    while t < t1 - .05:
        place(music, (davul if big else dum)(1.0), t, g)
        for bt in (1.5, 2.0, 3.0):
            if t + bt * beat < t1: place(music, tek(.7), t + bt * beat, g)
        if big: place(music, davul(.7), t + 2 * beat, g)
        t += 4 * beat

# A: drumroll that cuts at the buzzer, fanfare when the goat takes the cup
roll = np.zeros(int(2.25 * SR))
for k, at in enumerate(np.arange(0, 2.23, 1 / 26)): place(roll, snare(.25 + .6 * at / 2.23), at)
place(music, roll, .15, .55)
place(music, cymbal(1.6), 3.1, .5)
place(music, brass((62, 66, 69, 74), .22, 1.0), 3.1, .7); place(music, brass((64, 67, 71, 76), .2, 1.0), 3.33, .6); place(music, brass((62, 66, 69, 74), .5, 1.0), 3.53, .6)
place(music, timp(55), 3.1, .5)
# B1-B2: sunny pizzicato, a dance beat under the goats, disco hats when the ball drops
playful(3.8, 7.28, DMAJ, .8, glock_on=True)
groove(5.4, 7.28, 120, .45); groove(6.68, 7.28, 120, .35, disco=True)
# C: sneaky
sneak(7.96, 10.95, .75); place(music, brass((38, 45), .45, 1.0), 7.98, .55); place(music, brass((37, 44), .6, 1.0), 8.32, .55)
# D: sparse, then the energy hits
for k in range(5): place(music, pizz([38, 45][k % 2], .6, .5), 10.98 + k * B104 * 1.5)
playful(12.58, 14.24, DMAJ, .9, glock_on=True); groove(13.0, 14.24, 120, .5)
# E: walking along, then the suspicious monk
playful(14.24, 16.2, DMAJ, .55, glock_on=False, stabs=False)
place(music, strings((50, 56, 62), 1.2, .5), 16.26); place(music, timp(48), 16.26, .6)
# F: angry tension
place(music, strings((38, 45, 50, 53), 1.7, .5), 16.8)
for at in [17.4, 18.04]: place(music, timp(44), at, .6)
# G1: dreamy roast and float
place(music, strings((50, 57, 62, 66), 2.8, .45), 19.15); place(music, strings((62, 66, 69, 73), 1.6, .35), 20.25)
for k, m in enumerate([62, 66, 69, 73, 74, 78, 81]): place(music, glock(m, 1.0, .25), 20.3 + k * .16)
# G2: warm, building to the first sip
playful(21.68, 23.95, DMAJ, .65, glock_on=True, stabs=False)
place(music, strings((50, 57, 62, 66), 2.0, .4), 21.9)
# H: the music stops dead (record scratch) — handled by the gate below
# I1-I2: Hicaz night
B92 = 60 / 92
place(music, strings((38, 45), 4.75, .55, 700), 25.84)
hicaz_oud(26.1, 30.5, B92, .6)
usul(26.1, 30.5, B92, .5)
# J: mehter-flavoured march along the route
B120 = .5
place(music, strings((38, 45, 50), 4.3, .4, 900), 30.56)
hicaz_oud(30.6, 34.8, B120, .45, inst=zurna, octave=0)
usul(30.6, 34.8, B120, .55, big=True)
place(music, brass((62, 66, 69, 74), .5, 1.0), 33.66, .6); place(music, cymbal(1.2), 33.66, .3)
# K: coffeehouse oud
hicaz_oud(34.85, 36.95, B92, .55); usul(34.85, 36.95, B92, .35)
# L: bright and playful
playful(37.0, 39.58, DMAJ, .85, glock_on=True)
# M: soft, then the goats bring the beat, then a bright ending
playful(39.58, 41.22, DMAJ, .55, glock_on=False)
playful(41.22, 43.5, DMAJ, .85, glock_on=True); groove(41.22, 43.5, 120, .5)
place(music, strings((50, 57, 62, 66, 69), DUR - 43.5, .55), 43.5)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .8, .5), 43.5); place(music, glock(m + 12, 1.4, .3), 43.5)
place(music, cymbal(1.4), 43.5, .25)

# gates: silence for the record scratch (H), and a quick drop when Kaldi's jaw falls
gate = np.ones(N)
def mute(a, b, fade=.04):
    i, j, f = int(toNew(a) * SR), int(toNew(b) * SR), int(fade * SR)
    gate[i:j] = 0; gate[max(0, i - f):i] *= np.linspace(1, 0, min(f, i)); gate[j:j + f] *= np.linspace(0, 1, len(gate[j:j + f]))
mute(23.97, 25.84); mute(7.28, 7.96); mute(18.4, 19.12)
music = lp(music, 7000) * gate

# ---------------- VO + mix ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
if vsr != SR: vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 80)
envv = lp(np.abs(signal.hilbert(vo)), 20)
vo = vo * np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0)   # gentle compression
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
venv = lp(np.abs(VO), 6); talk = np.clip(venv / .05, 0, 1); duck = 1 - .55 * talk
mix = VO + music * .22 * duck + sfx * .62 * (1 - .3 * talk)   # effects dip a little under the voice too
fl = int(.45 * SR); mix[-fl:] *= np.linspace(1, 0, fl)
mix = mix / np.max(np.abs(mix)) * .89
sf.write('audio/mix.wav', np.stack([mix, mix], 1), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f'done {DUR:.2f}s  mix {db(mix):.1f} dB  vo {db(VO):.1f}  music {db(music * .22):.1f}  sfx {db(sfx * .62):.1f}')
