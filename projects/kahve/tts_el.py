"""Turkish voiceover: Edge TTS (native Turkish pronunciation) -> ElevenLabs speech-to-speech (human timbre,
premade voice, works on the free plan) -> ElevenLabs forced alignment (word times).

Run from the reel folder:  python3 tts_el.py [sts_voice_id]
Writes audio/vo.wav, audio/words_new.json, audio/words_ref.json, audio/warp.json, web/words.js, web/warp.js.
The ElevenLabs key is added by the session's network proxy (header xi-api-key); nothing secret lives in this file.
"""
import json, os, subprocess, sys

STS_VOICE = sys.argv[1] if len(sys.argv) > 1 else 'TX3LPaxmHKxFdv7VOQHJ'   # Liam - energetic, social media creator
EDGE_VOICE, RATE, PITCH = os.environ.get('EDGE_VOICE', 'tr-TR-AhmetNeural'), os.environ.get('EDGE_RATE', '+6%'), os.environ.get('EDGE_PITCH', '+0Hz')
STS = {'stability': float(os.environ.get('STS_STABILITY', .45)), 'similarity_boost': .85,
       'style': float(os.environ.get('STS_STYLE', .35)), 'use_speaker_boost': True}

lines = json.load(open('script.json'))
text = ' '.join(lines)
os.makedirs('audio', exist_ok=True)
env = dict(os.environ, SSL_CERT_FILE='/root/.ccr/ca-bundle.crt')
POST_ONLY = bool(os.environ.get('POST_ONLY'))   # reuse audio/vo_el.mp3 + audio/el_alignment.json
edge = os.path.join(os.path.dirname(sys.executable), 'edge-tts')
cmd = [edge, '--voice', EDGE_VOICE, f'--rate={RATE}', f'--pitch={PITCH}', '--text', text, '--write-media', 'audio/edge.mp3']
if os.environ.get('HTTPS_PROXY'): cmd[1:1] = ['--proxy', os.environ['HTTPS_PROXY']]
if POST_ONLY: pass
elif not subprocess.run(cmd, check=True, env=env, capture_output=True): pass
if POST_ONLY: pass
elif os.environ.get('NO_STS'):
    subprocess.run(['cp', 'audio/edge.mp3', 'audio/vo_el.mp3'], check=True)
else:
    raw = subprocess.run(['curl', '-s', '--max-time', '240', '-X', 'POST', '-H', 'xi-api-key: proxy-injected', '-F', 'audio=@audio/edge.mp3',
        '--form-string', 'model_id=eleven_multilingual_sts_v2', '--form-string', 'voice_settings=' + json.dumps(STS),
        f'https://api.elevenlabs.io/v1/speech-to-speech/{STS_VOICE}?output_format=mp3_44100_128', '-o', 'audio/vo_el.mp3',
        '-w', '%{http_code}'], capture_output=True, text=True, check=True).stdout
    if raw.strip() != '200':
        sys.exit('speech-to-speech failed: HTTP ' + raw + ' ' + open('audio/vo_el.mp3', errors='replace').read()[:400])
al = json.load(open('audio/el_alignment.json')) if POST_ONLY else json.loads(subprocess.check_output(['curl', '-s', '--max-time', '240', '-X', 'POST', '-H', 'xi-api-key: proxy-injected',
    '-F', 'file=@audio/vo_el.mp3', '--form-string', f'text={text}', 'https://api.elevenlabs.io/v1/forced-alignment']))
if 'words' not in al:
    sys.exit('forced alignment failed: ' + json.dumps(al)[:400])
if not POST_ONLY: json.dump(al, open('audio/el_alignment.json', 'w'), ensure_ascii=False)

# words from the forced alignment, spelled as in the script
aw = [w for w in al['words'] if w['text'].strip()]
sw = text.split()
assert len(aw) == len(sw), f'alignment has {len(aw)} words, script {len(sw)}'
words = [{'w': w, 's': a['start'], 'e': a['end']} for w, a in zip(sw, aw)]
# line index per word
li = []
for i, L in enumerate(lines): li += [i] * len(L.split())
assert len(li) == len(words), (len(li), len(words))

# tighten: start 0.06 s before the first word, and shorten the pauses between sentences (Edge leaves ~1.3 s)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/vo_el.mp3', '-ac', '1', '-ar', '44100', 'audio/vo_full.wav'], check=True)
import numpy as np, soundfile as sf
a, sr = sf.read('audio/vo_full.wav')
GAP = {6: .55}            # pause before line i (default below); a beat before "Ama bu sadece bir efsane."
DEFAULT_GAP, AFTER = .3, {7: .45}   # a little air after the "legend" line too
keep = []                  # (src_start, src_end) pieces of the source to keep
t0 = max(0, words[0]['s'] - .06)
cur = t0
for i in range(1, len(words)):
    if li[i] != li[i - 1]:
        e, s2 = words[i - 1]['e'], words[i]['s']
        want = GAP.get(li[i], AFTER.get(li[i], DEFAULT_GAP))
        if s2 - e > want:
            mid_a = e + want / 2; mid_b = s2 - want / 2
            keep.append((cur, mid_a)); cur = mid_b
keep.append((cur, min(len(a) / sr, words[-1]['e'] + .35)))
def src2dst(x):
    acc = 0.0
    for (p, q) in keep:
        if x <= q: return acc + max(0, x - p)
        acc += q - p
    return acc
fade = int(.008 * sr); parts = []
for (p, q) in keep:
    seg = a[int(p * sr):int(q * sr)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    parts.append(seg)
a = np.concatenate(parts)
sf.write('audio/vo.wav', a, sr)
dur = len(a) / sr
for w in words: w['s'], w['e'] = src2dst(w['s']), src2dst(w['e'])
off = 0.0

out = []
for w, l in zip(words, li):
    out.append({'w': w['w'], 's': round(max(0, w['s'] - off), 3), 'e': round(max(0, w['e'] - off), 3), 'line': l})
# caption swaps: "bin beş yüz elli dörtte" -> "1554'te", times from the spoken words
REPL = json.load(open('captions.json')) if os.path.exists('captions.json') else {}
for k, v in REPL.items():
    ks = k.split(); n = len(ks)
    i = 0
    while i <= len(out) - n:
        if [x['w'].lower() for x in out[i:i + n]] == [x.lower() for x in ks]:
            out[i:i + n] = [{'w': v, 's': out[i]['s'], 'e': out[i + n - 1]['e'], 'line': out[i]['line']}]
        i += 1
json.dump(out, open('audio/words_new.json', 'w'), ensure_ascii=False, indent=0)
if not os.path.exists('audio/words_ref.json'):
    json.dump(out, open('audio/words_ref.json', 'w'), ensure_ascii=False, indent=0)
ref = json.load(open('audio/words_ref.json'))
assert len(ref) == len(out), 'script changed since the shots were timed: delete audio/words_ref.json and re-time web/shots.js'
anchors = [[o['s'], n['s']] for o, n in zip(ref, out)]
clean = [anchors[0]]
for p in anchors[1:]:
    if p[0] > clean[-1][0] + 1e-3 and p[1] > clean[-1][1] + 1e-3: clean.append(p)
warp = {'anchors': clean, 'old_end': ref[-1]['e'], 'new_end': dur}
json.dump(warp, open('audio/warp.json', 'w'))
open('web/words.js', 'w').write('const WORDS=' + json.dumps(out, ensure_ascii=False) + ';')
open('web/warp.js', 'w').write('window.WARP=' + json.dumps(warp) + ';')
print(f'{len(text)} characters, edge {EDGE_VOICE} {RATE} -> sts {STS_VOICE}, {dur:.2f}s')
for l in range(len(lines)):
    ws = [w for w in out if w['line'] == l]
    print(f"{l:2d} {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  " + ' '.join(f"{w['w']}@{w['s']:.2f}" for w in ws))
