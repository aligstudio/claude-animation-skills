"""Cut the 24.8 s ad edit out of the Pixabay track (120 BPM, bars every 2 s) -> audio/music_edit.wav
music/gr0za-energetic-637366.mp3: "Energetic" by Gr0za, Pixabay Content License (not stored in git)."""
import numpy as np, soundfile as sf, subprocess, io
SRC = 'music/gr0za-energetic-637366.mp3'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'wav', '-ar', '48000', '-'], capture_output=True, check=True).stdout
y, sr = sf.read(io.BytesIO(raw))
PIECES = [(44.0, 48.0), (48.0, 64.0), (108.0, 112.8)]   # source seconds, all on bar lines
XF = int(.012 * sr)
out = None
for a, b in PIECES:
    seg = y[int(a * sr):int(b * sr)].copy()
    if out is None: out = seg; continue
    fade = np.linspace(0, 1, XF)[:, None]
    out[-XF:] = out[-XF:] * (1 - fade) + seg[:XF] * fade
    out = np.concatenate([out, seg[XF:]])
fi = int(.03 * sr); out[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(1.2 * sr); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
sf.write('audio/music_edit.wav', out, sr)
print('edit', round(len(out) / sr, 3), 's')
