"""SpeedNet promo: music + sound effects (no voiceover) -> audio/mix.wav
Run from the project folder:  ../../kit/.venv/bin/python audio.py"""
import numpy as np, soundfile as sf
from scipy import signal
SR, DUR = 44100, 20.0
N = int(DUR * SR); rng = np.random.default_rng(4)
def T(n): return np.arange(n) / SR
def nz(n): return rng.standard_normal(n)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f): b, a = signal.butter(2, min(f / (SR / 2), .99), 'low'); return signal.lfilter(b, a, x)
def hp(x, f): b, a = signal.butter(2, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def norm(x, g=1.0): return x / (np.max(np.abs(x)) + 1e-9) * g
def place(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, n): return 2 * ((np.cumsum(np.broadcast_to(f, (n,))) / SR) % 1) - 1
# ---- effects ----
def whoosh(dur=.45, up=True):
    n = int(dur * SR); t = T(n); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n); x = nz(n)
    return norm((bp(x, 300, 900) * (1 - k) + bp(x, 1800, 7000) * k) * np.sin(np.pi * t / dur) ** 1.5, .8)
def thud(f0=55, dur=.5):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 2 * np.exp(-t * 28))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + lp(nz(n), 900) * np.exp(-t * 40) * .5
def impact(): n = int(1.0 * SR); t = T(n); return norm(thud(48, 1.0) + bp(nz(n), 1500, 8000) * np.exp(-t * 25) * .6, 1)
def shatter():
    n = int(.9 * SR); t = T(n); x = np.zeros(n)
    for k in range(40):
        f = 2500 + rng.random() * 6000; at = rng.random() * .5; m = int(.15 * SR); tt = T(m)
        place(x, np.sin(2 * np.pi * f * tt) * np.exp(-tt * (30 + rng.random() * 40)) * rng.uniform(.2, 1), at)
    return norm(x + hp(nz(n), 3000) * np.exp(-t * 9) * .7, 1)
def glitch(dur=.55):
    n = int(dur * SR); t = T(n); gate = (rng.random(n // 900 + 1) > .4).repeat(900)[:n]
    return norm((saw(np.where(gate, 180, 95), n) * .5 + bp(nz(n), 800, 4000) * .5) * gate, .7)
def pop(f=700): n = int(.12 * SR); t = T(n); return np.sin(2 * np.pi * np.cumsum(f * (1 + 20 * t)) / SR) * np.exp(-t * 40)
def tick(): n = int(.05 * SR); t = T(n); return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 90) * .6 + hp(nz(n), 4000) * np.exp(-t * 200) * .4
def chime(f, dur=1.0):
    n = int(dur * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 5) * np.minimum(1, t / .003)
def riser(dur):
    n = int(dur * SR); t = T(n); f = 180 * 2 ** (t / dur * 3)
    return norm((saw(f, n) * .4 + bp(nz(n), 1000, 7000) * .6) * (t / dur) ** 2, .8)
# ---- music, 124 bpm in A minor -> bright ----
B = 60 / 124
def kick(): n = int(.35 * SR); t = T(n); return np.sin(2 * np.pi * np.cumsum(50 * (1 + 3 * np.exp(-t * 35))) / SR) * np.exp(-t * 9)
def hat(o=False): n = int((.16 if o else .05) * SR); return hp(nz(n), 7500) * np.exp(-T(n) * (20 if o else 90)) * .5
def clap(): n = int(.2 * SR); t = T(n); return bp(nz(n), 900, 5000) * (np.exp(-t * 30) + .5 * np.exp(-np.maximum(0, t - .012) * 30) * (t > .012))
def bass(m, dur):
    n = int(dur * SR); t = T(n); x = saw(midi(m), n) * .6 + np.sin(2 * np.pi * midi(m) / 2 * t)
    return lp(x, 300 + 1400 * np.exp(-t * 10).mean()) * np.minimum(1, t / .005) * np.exp(-t * 3)
def pluck(m, dur=.22):
    n = int(dur * SR); t = T(n); x = saw(midi(m) * 1.003, n) + saw(midi(m) * .997, n)
    return lp(x, 2600) * np.exp(-t * 14) * np.minimum(1, t / .003) * .5
def pad(ms, dur):
    n = int(dur * SR); t = T(n); x = sum(saw(midi(m) * d, n) for m in ms for d in (.996, 1, 1.004))
    return lp(x / (len(ms) * 3), 1500) * np.minimum(1, t / .3) * np.minimum(1, (dur - t) / .4)
PROG = [(45, (69, 72, 76)), (41, (69, 72, 77)), (36, (67, 72, 76)), (43, (67, 71, 74))]   # Am F C G
ARP = [0, 1, 2, 1, 2, 0, 1, 2]
music = np.zeros(N)
def groove(t0, t1, full=True):
    t, i = t0, 0
    while t < t1 - .01:
        bar, beat = (i // 4) % 4, i % 4
        root, ch = PROG[bar]
        place(music, kick(), t, .9)
        if full and beat in (1, 3): place(music, clap(), t, .35)
        place(music, hat(), t + B / 2, .5); place(music, hat(), t + B / 4, .2) if full else None
        place(music, bass(root, B / 2 * .9), t + B / 2, .55); place(music, bass(root, B / 2 * .9), t, .35)
        for k in range(2): place(music, pluck(ch[ARP[(i * 2 + k) % 8]] + 12, B / 2), t + k * B / 2, .3 if full else .18)
        if beat == 0: place(music, pad(ch, 4 * B), t, .22)
        t += B; i += 1
# intro (0-2.9): muffled, then it stalls like the frozen video
intro = np.zeros(N); keep = music; music = intro
groove(0, 2.9, full=False); music = keep
intro = lp(intro, 900)
stall = np.ones(N); i0, i1 = int(2.25 * SR), int(2.9 * SR); stall[i0:i1] = np.linspace(1, 0, i1 - i0) ** 2; stall[i1:] = 0
music += intro * stall
groove(2.92, 16.1, full=True)
groove(16.15, 19.0, full=True)
place(music, pad((69, 73, 76, 81), 1.0), 19.0, .4)   # bright A major ending
place(music, kick(), 19.0, 1); place(music, bass(45, 1.0), 19.0, .6)
for k, m in enumerate((81, 85, 88, 93)): place(music, chime(midi(m), 1.0), 19.0 + k * .06, .12)
sfx = np.zeros(N)
place(sfx, glitch(.55), 2.3, .35)
place(sfx, whoosh(.35), 2.6, .5); place(sfx, impact(), 2.9, .8); place(sfx, shatter(), 2.9, .55)
for tb in (5.2, 10, 13.5, 16): place(sfx, whoosh(.56), tb - .28, .55)
for k in range(3): place(sfx, pop(600 + 150 * k), 3.9 + k * .1, .3)
for k in range(4): place(sfx, pop(520 + 90 * k), 5.8 + k * .55, .45)
place(sfx, riser(1.5), 10.5, .45); place(sfx, impact(), 12.0, .6); place(sfx, chime(1760, 1.2), 12.02, .25)
for k in range(3): place(sfx, tick(), 14.0 + k * .5, .6); place(sfx, chime(1320 + 220 * k, .6), 14.02 + k * .5, .15)
place(sfx, chime(2093, 1.0), 15.45, .3)
place(sfx, whoosh(.6), 15.9, .5); place(sfx, impact(), 16.65, .7)
for at, f in [(17.5, 700), (18.0, 820), (18.2, 900)]: place(sfx, pop(f), at, .35)
mix = music * .55 + sfx * .7
fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.3) * .9
sf.write('audio/mix.wav', np.stack([mix, mix], 1), SR)
print('done', DUR, 'rms dB', round(20 * np.log10(np.sqrt(np.mean(mix ** 2))), 1))
