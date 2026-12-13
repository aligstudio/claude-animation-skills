"""BZTP Software ad: the edited Pixabay track (music_edit.py) + a few sound effects -> audio/mix.wav
Run from the project folder:  ../../kit/.venv/bin/python music_edit.py && ../../kit/.venv/bin/python audio.py
Effect times are beats on the 120 BPM grid, the same b(n) the animation uses."""
import numpy as np, soundfile as sf
from scipy import signal
SR, DUR = 48000, 24.8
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
b = lambda n: .03 + n * .5
music, msr = sf.read('audio/music_edit.wav'); assert msr == SR
music = music.mean(1) if music.ndim > 1 else music
music = np.pad(music, (0, max(0, N - len(music))))[:N]
sfx = np.zeros(N)
place(sfx, glitch(.45), b(6), .25)
place(sfx, whoosh(.5), b(7) - .05, .5); place(sfx, shatter(), b(8), .5); place(sfx, impact(), b(8), .35)
for n in (12, 28): place(sfx, whoosh(.5), b(n) - .25, .45)
place(sfx, whoosh(.6, False), b(20) - .3, .35)
for n in range(13, 19): place(sfx, pop(500 + 40 * (n - 13)), b(n), .22)
place(sfx, impact(), b(26), .35); place(sfx, chime(1760, 1.2), b(26), .15)
for n in (29, 31, 33, 35): place(sfx, tick(), b(n), .4); place(sfx, chime(1568 + 100 * (n - 29), .6), b(n), .1)
place(sfx, impact(), b(40), .3); place(sfx, whoosh(.4), b(40) - .2, .35)
for n in (41, 46): place(sfx, chime(2637, 1.0), b(n) + .1, .12)
mix = music + sfx * .45
mix = mix / np.max(np.abs(mix)) * .95
sf.write('audio/mix.wav', np.stack([mix, mix], 1), SR)
print('done', DUR, 'rms dB', round(20 * np.log10(np.sqrt(np.mean(mix ** 2))), 1))
