"""voz.py — narração + tempo por palavra.
Uso: python voz.py <entrada.json> <saida_dir>
entrada.json (feito pelo cli.ts): {"frases": [{"texto": str, "palavras": [[w, norm], ...]}], "voz": "am_adam",
  "velocidade": 1.15, "idioma": "en" | "pt" (padrão en), "modelos": dir, "wav": opcional (áudio já pronto, ex. ElevenLabs), "whisper": "small",
  "narracao": opcional (gravação do dono: é limpa e nivelada antes), "pausa": 0.4 (maior pausa que sobra na gravação),
  "alinhador": "whisper" | "comparar" | "auto" (Whisper e, se não abrir, comparação com o roteiro lido pelo espeak)}
Saídas: voz.wav (24 kHz mono) e tempos.json (palavras com s/e alinhadas ao roteiro, frases, amp por quadro).
"""
import json, sys, os, re, difflib, time, unicodedata
import numpy as np, soundfile as sf

sys.dont_write_bytecode = True
FPS = 30
cfg = json.load(open(sys.argv[1], encoding='utf-8'))
out = sys.argv[2]
SR = 24000
t_ini = time.time()
# idioma da história → (língua do Kokoro/espeak, língua do Whisper, voz padrão)
IDIOMAS = {'en': ('en-us', 'en', 'am_adam'), 'pt': ('pt-br', 'pt', 'pm_alex')}
LANG_TTS, LANG_WHISPER, VOZ_PADRAO = IDIOMAS[cfg.get('idioma') or 'en']

def norm(w):  # igual a normalizar() de src/motor/nucleo/palavras.ts: mantém os acentos
    w = unicodedata.normalize('NFC', w).lower().replace('\u2019', "'").replace('\u2018', "'")
    w = re.sub(r"[^a-z0-9'à-öø-ÿ]", '', w)
    return w.strip("'")

def trim(a, thr_rel=0.012):
    e = np.abs(a); thr = thr_rel * (e.max() + 1e-9); idx = np.where(e > thr)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - 120): idx[-1] + 600]

frases = cfg['frases']
partes, limites = [], []
limpeza = None
if cfg.get('narracao'):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import narracao
    cfg['wav'] = os.path.join(out, 'relatorios', 'narracao-limpa.wav')
    limpeza = narracao.limpar(cfg['narracao'], cfg['wav'], float(cfg.get('pausa', 0.4)))
if cfg.get('wav'):
    audio, sr = sf.read(cfg['wav'])
    if audio.ndim > 1: audio = audio.mean(1)
    if sr != SR:
        import scipy.signal as ss
        audio = ss.resample_poly(audio, SR, sr)
    audio = trim(audio)
else:
    from kokoro_onnx import Kokoro
    M = cfg['modelos']
    k = Kokoro(os.path.join(M, 'kokoro-v1.0.onnx'), os.path.join(M, 'voices-v1.0.bin'))
    t = 0.0
    for i, f in enumerate(frases):
        a, _ = k.create(f['texto'], voice=cfg.get('voz') or VOZ_PADRAO, speed=float(cfg.get('velocidade', 1.15)), lang=LANG_TTS)
        a = trim(np.asarray(a, dtype=np.float32))
        limites.append((t, t + len(a) / SR)); partes.append(a); t += len(a) / SR
        if i + 1 < len(frases):
            gap = 0.20 if f['texto'].rstrip().endswith(('?', '!')) else 0.16
            partes.append(np.zeros(int(SR * gap), dtype=np.float32)); t += gap
    audio = np.concatenate(partes)

if not limpeza: audio = audio / (np.abs(audio).max() + 1e-9) * 0.89   # a gravação já sai nivelada em -14 LUFS
sf.write(os.path.join(out, 'voz.wav'), audio.astype(np.float32), SR)
dur = len(audio) / SR
t_tts = time.time() - t_ini

# ── Whisper (palavras com tempo) ──
alinhador = cfg.get('alinhador') or 'whisper'
modelo = None; dispositivo = 'cpu'; err = ''
if alinhador != 'comparar':
    try:
        from faster_whisper import WhisperModel
        os.environ.setdefault('HF_HOME', cfg.get('hf', ''))
        for dev, ct in (('cuda', 'float16'), ('cpu', 'int8')):
            try:
                modelo = WhisperModel(cfg.get('whisper', 'small'), device=dev, compute_type=ct, download_root=cfg.get('hf_whisper'))
                segs, _ = modelo.transcribe(os.path.join(out, 'voz.wav'), language=LANG_WHISPER, word_timestamps=True, vad_filter=False, beam_size=5)
                segs = list(segs); dispositivo = dev; break
            except Exception as e:  # sem CUDA: cai para CPU
                modelo = None; err = str(e)[:120]
    except ImportError as e: err = str(e)[:120]
    if modelo is None and alinhador != 'auto': raise SystemExit('whisper falhou: ' + err)
if modelo is None: segs = []; dispositivo = 'não usado'
wh = [(norm(w.word), w.start, w.end) for s in segs for w in (s.words or []) if norm(w.word)]

roteiro = []
for fi, f in enumerate(frases):
    for w, n in f['palavras']: roteiro.append({'w': w, 'norm': n, 'frase': fi})
avisos_frase = []
A = [r['norm'] for r in roteiro]; B = [w[0] for w in wh]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
S = [None] * len(A); E = [None] * len(A)
casadas = 0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        S[blk.a + k] = wh[blk.b + k][1]; E[blk.a + k] = wh[blk.b + k][2]; casadas += 1
# opcodes 'replace' com mesmo tamanho (ex.: "nineteen" vs "19") também valem
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == 'replace' and (a1 - a0) == (b1 - b0):
        for k in range(a1 - a0): S[a0 + k] = wh[b0 + k][1]; E[a0 + k] = wh[b0 + k][2]
    elif tag == 'replace' and a1 > a0 and b1 > b0:
        s0, e0 = wh[b0][1], wh[b1 - 1][2]; L = [len(A[i]) + 1 for i in range(a0, a1)]; tot = sum(L); acc = 0
        for k, i in enumerate(range(a0, a1)): S[i] = s0 + (e0 - s0) * acc / tot; acc += L[k]; E[i] = s0 + (e0 - s0) * acc / tot
if modelo is None:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import narracao
    S, E, avisos_frase = narracao.alinhar(audio, SR, [r['w'] for r in roteiro], [r['frase'] for r in roteiro], LANG_TTS)
cobertura = sum(1 for s in S if s is not None) / max(1, len(S))
# preenche buracos por interpolação proporcional ao tamanho da palavra
i = 0
while i < len(S):
    if S[i] is not None: i += 1; continue
    j = i
    while j < len(S) and S[j] is None: j += 1
    t0 = E[i - 1] if i > 0 else 0.0
    t1 = S[j] if j < len(S) else dur
    L = [len(A[k]) + 1 for k in range(i, j)]; tot = sum(L); acc = 0
    for k in range(i, j): S[k] = t0 + (t1 - t0) * acc / tot; acc += L[k - i]; E[k] = t0 + (t1 - t0) * acc / tot
    i = j
# monotonia + limites por frase (quando a voz foi feita aqui, sabemos onde cada frase começa e termina)
for k in range(len(S)):
    if limites:
        a, b = limites[roteiro[k]['frase']]; S[k] = min(max(S[k], a), b - 0.05); E[k] = min(max(E[k], S[k] + 0.05), b)
    if k > 0 and S[k] < S[k - 1] + 0.03: S[k] = S[k - 1] + 0.03
    if E[k] < S[k] + 0.04: E[k] = S[k] + 0.04
S[0] = 0.0 if S[0] < 0.25 else S[0]

palavras = [{'w': r['w'], 'norm': r['norm'], 's': round(S[k], 3), 'e': round(E[k], 3), 'i': k, 'frase': r['frase']} for k, r in enumerate(roteiro)]
fr = []
for fi, f in enumerate(frases):
    ks = [p['i'] for p in palavras if p['frase'] == fi]
    fr.append({'texto': f['texto'], 's': palavras[ks[0]]['s'], 'e': palavras[ks[-1]]['e'], 'i': fi, 'palavras': [ks[0], ks[-1]]})
# envelope por quadro
n = int(np.ceil(dur * FPS)); hop = SR // FPS; amp = []
for q in range(n):
    seg = audio[q * hop:(q + 1) * hop]; amp.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
amp = np.array(amp); amp = np.clip(amp / (np.percentile(amp, 95) + 1e-9), 0, 1)
pausas = [round(palavras[k + 1]['s'] - palavras[k]['e'], 3) for k in range(len(palavras) - 1)]
json.dump({'palavras': palavras, 'frases': fr, 'duracao': round(dur, 3), 'amp': [round(float(x), 3) for x in amp]},
          open(os.path.join(out, 'tempos.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(json.dumps({'duracao': round(dur, 2), 'palavras': len(palavras), 'pps': round(len(palavras) / dur, 2),
                  'cobertura': round(cobertura, 3), 'maiorPausa': max(pausas) if pausas else 0,
                  'whisper': dispositivo, 'metodo': 'whisper' if modelo else 'comparar', 'limpeza': limpeza, 'avisosFrase': avisos_frase, 'erroWhisper': err if modelo is None else '', 'tts_s': round(t_tts, 1), 'total_s': round(time.time() - t_ini, 1)}))
