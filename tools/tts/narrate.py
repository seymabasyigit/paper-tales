"""Pre-renders narration with Piper and writes one MP3 per book + language with word-level timings.
Voices (ONNX + .json next to it) are looked up in $PIPER_VOICES. See LICENSES.md for sources.
Swap in studio recordings by replacing public/audio/<book>-<lang>.mp3 and its .json (same shape)."""
import json, os, re, subprocess, sys, wave, numpy as np
from piper_tts import PiperVoice, SynthesisConfig
V = os.environ.get('PIPER_VOICES', 'voices')
VOICE = {'en': os.environ.get('VOICE_EN', 'en_GB-cori-high')}
CFG = {'en': SynthesisConfig(length_scale=1.14, noise_scale=.62, noise_w_scale=.8)}
OUT = 'public/audio'; os.makedirs(OUT, exist_ok=True); only = sys.argv[1:]
books = json.load(open('tools/tts/text.json')); stats = {}
def regroup(v, sent, spans, lens, total):
    """The phonemiser says 'of the' as one word: match spoken spans to runs of 1-3 written words by phoneme count."""
    n, m = len(sent), len(spans); wl = [max(1, sum(len(re.findall(r'[^\W\d_]', x)) for x in ([''.join(p) for p in v.phonemize(re.sub(r'[“”".,!?;:]', '', w))]))) for w in sent]
    INF = 1e9; D = np.full((n + 1, m + 1), INF); B = {}; D[0, 0] = 0
    for i in range(n):
        for j in range(m):
            if D[i, j] >= INF: continue
            for g in (1, 2, 3):
                if i + g <= n:
                    c = D[i, j] + abs(sum(wl[i:i + g]) - lens[j]) + (g - 1) * .4
                    if c < D[i + g, j + 1]: D[i + g, j + 1] = c; B[i + g, j + 1] = g
    if D[n, m] >= INF: return None
    out, i, j = [], n, m
    while j > 0:
        g = B[i, j]; a = spans[j - 1]; e = spans[j] if j < m else total; w = np.array(wl[i - g:i], float)
        out = list(a + np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum() * (e - a)) + out; i -= g; j -= 1
    return out
def sentences(t):
    out, cur = [], []
    for w in t.split():
        cur.append(w)
        if re.search(r'[.!?…]["”’)]*$', w) or w.endswith(':'): out.append(cur); cur = []
    if cur: out.append(cur)
    return out
for lang in ('en',):
    n = VOICE[lang]; v = PiperVoice.load(f'{V}/vits-piper-{n}/{n}.onnx', include_alignments=True); sr = v.config.sample_rate
    for b in books:
        if only and b['id'] not in only: continue
        audio, pages, T = [], [], 0
        def push(a):
            global T
            audio.append(a); T += len(a)
        push(np.zeros(int(sr * .15), np.float32))
        for text in b[lang]:
            start, words = T, []
            for sent in sentences(text):
                clean = re.sub(r'[“”"]', '', ' '.join(sent)).replace('…', '...')
                for ch in v.synthesize(clean, CFG[lang], include_alignments=True):
                    a = ch.audio_float_array; al = ch.phoneme_alignments or []; spans, lens, t, cur = [], [], 0, None
                    for p in al:
                        if p.phoneme in (' ', '^', '$', '_'): 
                            if p.phoneme == ' ': cur = None
                        elif re.match(r'[^\W\d_]|[ˈˌ]', p.phoneme):
                            if cur is None: cur = len(spans); spans.append(t); lens.append(0)
                            if re.match(r'[^\W\d_]', p.phoneme): lens[-1] += 1
                        t += p.num_samples
                    k = (lang, len(spans) == len(sent)); stats[k] = stats.get(k, 0) + 1
                    if len(spans) != len(sent): spans = regroup(v, sent, spans, lens, len(a) - sr * .1) or spans; k = (lang, 'regrouped', len(spans) == len(sent)); stats[k] = stats.get(k, 0) + 1
                    if len(spans) != len(sent):  # clitics merged by the phonemiser: spread by word length instead
                        w = np.array([len(re.sub(r'\W', '', x)) + 1.6 for x in sent], float); f = spans[0] if spans else 0; spans = list(f + np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum() * (len(a) - f - sr * .12))
                    words += [round((T - start + s) / sr, 3) for s in spans]; push(a)
                push(np.zeros(int(sr * (.3 if sent[-1].endswith(':') else .46)), np.float32))
            pages.append({'s': round(start / sr, 3), 'd': round((T - start) / sr, 3), 'w': words}); push(np.zeros(int(sr * .4), np.float32))
            assert len(words) == len(text.split()), (b['id'], lang, len(words), len(text.split()))
        pcm = (np.clip(np.concatenate(audio), -1, 1) * 32767).astype('<i2')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=6500:t=q:w=1.2:g=-2.5,acompressor=threshold=-20dB:ratio=2:attack=15:release=180,volume=1.6,alimiter=limit=0.9', '-c:a', 'libmp3lame', '-b:a', '48k', f"{OUT}/{b['id']}-{lang}.mp3"], input=pcm.tobytes(), check=True)
        json.dump({'pages': pages}, open(f"{OUT}/{b['id']}-{lang}.json", 'w')); print(b['id'], lang, round(T / sr, 1), 's', flush=True)
print(stats)
