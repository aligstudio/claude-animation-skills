# Turkish voiceover with Kokoro (espeak 'tr' phonemes) + word timings without an English recogniser.
# Each sentence is synthesised alone; word times inside it are spread by phoneme length, with pauses at punctuation.
#   tts_tr.py [voice] [speed]  -> audio/vo.wav, audio/vo.words.json
import json, sys, os, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader
KIT = "/home/user/claude-animation-skills/kit/models/"
k = Kokoro(KIT + "kokoro-v1.0.onnx", KIT + "voices-v1.0.bin",
           espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=espeakng_loader.get_data_path()))
voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.05
os.makedirs("audio", exist_ok=True)
lines = json.load(open("script.json"))
out, words, t, sr = [], [], 0.0, 24000
for i, line in enumerate(lines):
    ph = k.tokenizer.phonemize(line, "tr").replace("ɫ", "l")
    s, sr = k.create(ph, voice=voice, speed=speed, is_phonemes=True)
    a = np.abs(s); idx = np.where(a > 0.01)[0]
    s = s[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]
    dur = len(s) / sr
    tw = line.split()
    pw = ph.split()
    if len(pw) != len(tw):  # fall back to letters when espeak splits differently
        pw = tw
    wt = [len(re.sub(r"[ˈˌ.,:;?!]", "", p)) + 1.5 for p in pw]
    gaps = [3.5 if re.search(r"[.,:;?!]$", w) and j < len(tw) - 1 else 0 for j, w in enumerate(tw)]
    tot = sum(wt) + sum(gaps)
    c = 0.0
    for j, w in enumerate(tw):
        st = t + 0.03 + c / tot * (dur - 0.08)
        c += wt[j]
        en = t + 0.03 + c / tot * (dur - 0.08)
        c += gaps[j]
        words.append({"w": w, "s": round(st, 3), "e": round(en, 3), "line": i})
    out.append(s)
    gap = 0.16 + (0.14 if i == 0 or line.rstrip().endswith(("?", "!")) else 0)
    out.append(np.zeros(int(gap * sr), dtype=s.dtype))
    print(f"{i:2d} {t:6.2f} {dur:5.2f}  {line}")
    t += dur + gap
sf.write("audio/vo.wav", np.concatenate(out), sr)
json.dump(words, open("audio/vo.words.json", "w"), ensure_ascii=False, indent=0)
print("total", round(t, 2))
