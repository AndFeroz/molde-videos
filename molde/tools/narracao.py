"""narracao.py — apoio do voz.py para narração GRAVADA: limpeza em ffmpeg e alinhamento sem Whisper.
Alinhamento de reserva: o espeak-ng (já vem com o kokoro-onnx) lê o roteiro e diz quando começa cada palavra;
essa leitura é comparada com a gravação (MFCC + DTW) e os tempos são transferidos. Não baixa modelo nenhum."""
import ctypes, json, os, re, subprocess
import numpy as np, soundfile as sf, scipy.signal as ss
from scipy.fft import dct

SR = 24000

def _ff(args):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *args], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode: raise SystemExit('ffmpeg falhou: ' + r.stderr[-400:])
    return r.stderr

def medir(f):
    e = _ff(['-i', f, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'])
    j = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', e)[-1])
    return float(j['input_i']), float(j['input_tp'])

def _piso(f):
    a, _ = sf.read(f); q = a[:len(a) // 480 * 480].reshape(-1, 480)
    return 20 * np.log10(np.percentile(np.sqrt((q ** 2).mean(1)), 10) + 1e-9)

def limpar(entrada, saida, pausa=0.4):
    """grave de fundo, chiado, volume em -14 LUFS (pico ~-1 dB) e pausas de no máximo ~`pausa` s"""
    tmp = saida + '.tmp.wav'
    _ff(['-i', entrada, '-vn', '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=75', saida])
    nf = float(np.clip(_piso(saida), -80, -20))
    _ff(['-i', saida, '-af', f'afftdn=nr=12:nf={nf:.0f}', tmp])
    i, _ = medir(tmp)
    if i < -60: raise SystemExit('a gravação está muda ou quase muda')
    ganho = -14 - i
    # piso de ruído depois do ganho: define o que conta como silêncio
    piso = _piso(tmp) + ganho
    lim = float(np.clip(piso + 8, -42, -28))
    corte = (f'silenceremove=start_periods=1:start_silence=0.03:start_threshold={lim:.1f}dB:'
             f'stop_periods=-1:stop_duration={pausa / 2:.2f}:stop_silence={pausa / 2:.2f}:stop_threshold={lim:.1f}dB:detection=rms:window=0.03')
    limitar = 'alimiter=limit=0.75:level=false'
    _ff(['-i', tmp, '-af', f'volume={ganho:.2f}dB,{corte},{limitar}', '-ar', str(SR), saida])
    # o limitador e o corte das pausas mexem um pouco no volume: acerta o que faltou
    for _ in range(2):
        falta = -14 - medir(saida)[0]
        if abs(falta) < 0.3: break
        ganho += falta
        _ff(['-i', tmp, '-af', f'volume={ganho:.2f}dB,{corte.replace(f"{lim:.1f}dB", f"{lim + ganho - (-14 - i):.1f}dB")},{limitar}', '-ar', str(SR), saida])
    os.remove(tmp)
    i, tp = medir(saida)
    return {'lufs': round(i, 1), 'pico': round(tp, 1)}

# ── leitura de referência com o tempo de cada palavra (espeak-ng) ──
class _Id(ctypes.Union): _fields_ = [('number', ctypes.c_int), ('name', ctypes.c_char_p), ('string', ctypes.c_char * 8)]
class _Ev(ctypes.Structure):
    _fields_ = [('type', ctypes.c_int), ('uid', ctypes.c_uint), ('text_position', ctypes.c_int), ('length', ctypes.c_int),
                ('audio_position', ctypes.c_int), ('sample', ctypes.c_int), ('user_data', ctypes.c_void_p), ('id', _Id)]

def referencia(palavras, lingua):
    """palavras: lista na ordem do roteiro. Devolve (áudio, sr, início em s de cada palavra)"""
    import espeakng_loader
    lib = ctypes.CDLL(espeakng_loader.get_library_path())
    sr = lib.espeak_Initialize(1, 0, str(espeakng_loader.get_data_path()).encode('utf-8'), 0)
    if sr <= 0: raise RuntimeError('espeak-ng não abriu')
    if lib.espeak_SetVoiceByName(lingua.encode()) != 0: raise RuntimeError('espeak-ng sem a língua ' + lingua)
    pedacos, evs = [], []
    CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.POINTER(_Ev))
    def cb(wav, n, ev):
        if wav and n > 0: pedacos.append(np.ctypeslib.as_array(wav, shape=(n,)).copy())
        k = 0
        while ev[k].type != 0:
            if ev[k].type == 1: evs.append((ev[k].text_position - 1, ev[k].audio_position / 1000))
            k += 1
        return 0
    c = CB(cb); lib.espeak_SetSynthCallback(c)
    ini, pos = [], 0
    for w in palavras: ini.append(pos); pos += len(w) + 1
    txt = ' '.join(palavras).encode('utf-8') + b'\0'
    lib.espeak_Synth.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_uint, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_void_p, ctypes.c_void_p]
    lib.espeak_Synth(txt, len(txt), 0, 1, 0, 1, None, None); lib.espeak_Synchronize()
    a = np.concatenate(pedacos).astype(np.float64) / 32768
    S = [None] * len(palavras)
    for p, t in evs:
        k = int(np.searchsorted(ini, p, side='right')) - 1
        if 0 <= k < len(S) and S[k] is None: S[k] = t
    # palavra que o espeak juntou à vizinha: reparte o espaço
    conhecidas = [k for k, s in enumerate(S) if s is not None]
    if len(conhecidas) < 0.7 * len(S): raise RuntimeError('espeak-ng não marcou as palavras')
    S = np.interp(np.arange(len(S)), conhecidas, [S[k] for k in conhecidas])
    return a, sr, S

HOP = 0.01
def _mfcc(a, sr):
    R = 16000; a = ss.resample_poly(a, R, sr); a = np.append(a[0], a[1:] - 0.97 * a[:-1])
    n, h = 400, 160; a = np.pad(a, (n // 2, n)); q = 1 + (len(a) - n) // h
    F = np.stack([a[i * h:i * h + n] for i in range(q)]) * np.hamming(n)
    P = np.abs(np.fft.rfft(F, 512)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    pts = 700 * (10 ** (np.linspace(mel(80), mel(7000), 28) / 2595) - 1); fr = np.arange(257) * R / 512
    B = np.stack([np.clip(np.minimum((fr - pts[i]) / (pts[i + 1] - pts[i]), (pts[i + 2] - fr) / (pts[i + 2] - pts[i + 1])), 0, None) for i in range(26)])
    L = np.log(P @ B.T + 1e-8); C = dct(L, norm='ortho', axis=1)[:, 1:13]
    e = 10 * np.log10((F ** 2).mean(1) + 1e-10); fala = e > max(np.percentile(e, 95) - 38, np.percentile(e, 5) + 6)
    from scipy.ndimage import binary_opening; fala = binary_opening(fala, np.ones(5))   # estalo ou respingo de ruído não é voz
    C = (C - C[fala].mean(0)) / (C[fala].std(0) + 1e-6)
    D = np.gradient(C, axis=0)
    return np.hstack([C, 1.5 * D]).astype(np.float32), fala

def _dtw(A, B):
    """caminho de menor custo entre A (referência) e B (gravação), por antidiagonais"""
    n, m = len(A), len(B); INF = np.float32(1e9)
    passo = np.zeros((n, m), np.int8)
    ant = np.full(n, INF, np.float32); ant2 = ant.copy()
    for d in range(n + m - 1):
        i = np.arange(max(0, d - m + 1), min(n, d + 1)); j = d - i
        c = np.sqrt(((A[i] - B[j]) ** 2).sum(1))
        ok = i > 0
        cima = np.where(ok, ant[i - 1], INF) + c * 1.15
        lado = np.where(j > 0, ant[i], INF) + c * 1.15
        diag = np.where(ok & (j > 0), ant2[i - 1], INF) + c * 1.6
        if d == 0: v, k = c, np.zeros(1, np.int8)
        else:
            op = np.stack([diag, cima, lado]); k = op.argmin(0); v = op.min(0)
        novo = np.full(n, INF, np.float32); novo[i] = v; passo[i, j] = k
        ant2, ant = ant, novo
    i, j = n - 1, m - 1; cam = [(i, j)]
    while i or j:
        k = passo[i, j]
        if k == 0: i -= 1; j -= 1
        elif k == 1: i -= 1
        else: j -= 1
        cam.append((i, j))
    return np.array(cam[::-1])

def alinhar(audio, sr, palavras, frase_de, lingua):
    """tempos (S, E) por palavra e avisos de frase com duração estranha (pulada, repetida ou trocada)"""
    ra, rsr, rs = referencia(palavras, lingua)
    A, fa = _mfcc(ra, rsr); B, fb = _mfcc(np.asarray(audio, dtype=np.float64), sr)
    ia, ib = np.where(fa)[0], np.where(fb)[0]           # só os quadros com voz: pausa não entra na comparação
    cam = _dtw(A[ia], B[ib])
    prim = np.full(len(ia), len(ib)); np.minimum.at(prim, cam[:, 0], cam[:, 1])
    k0 = np.clip(np.searchsorted(ia, np.round(rs / HOP)), 0, len(ia) - 1)
    b0 = prim[k0]; n = len(palavras)
    # a comparação erra por poucos quadros: começo de frase (ou palavra depois de vírgula) encaixa na pausa mais próxima
    fr = np.asarray(frase_de); saltos = np.where(np.diff(ib) >= 6)[0] + 1; tam = np.diff(ib)[saltos - 1] if len(saltos) else np.array([])
    def encaixa(k, raio, lo, hi):
        d = np.abs(saltos - b0[k]); perto = np.where((d <= raio) & (saltos > lo) & (saltos < hi))[0]
        if len(perto): b0[k] = saltos[perto[np.argmax(np.minimum(tam[perto], 40) - 0.7 * d[perto])]]
    ini = [0] + [k for k in range(1, n) if fr[k] != fr[k - 1]]; b0[0] = 0
    for k in ini[1:]: encaixa(k, 35, 0, len(ib))
    for x, k1 in enumerate(ini):                         # as outras palavras ficam presas dentro da própria frase
        k2 = ini[x + 1] if x + 1 < len(ini) else n; lo = b0[k1]; hi = b0[k2] if k2 < n else len(ib)
        for k in range(k1 + 1, k2): encaixa(k, 20 if palavras[k - 1].rstrip('"\'”’')[-1:] in ',.;:!?' else 5, lo, hi)
        for k in range(k1 + 1, k2): b0[k] = max(b0[k], b0[k - 1] + 3)
        for k in range(k2 - 1, k1, -1): b0[k] = max(lo, min(b0[k], hi - 3 * (k2 - k)))
    b0 = np.minimum(np.maximum.accumulate(b0), len(ib) - 1)
    S = ib[b0] * HOP
    E = np.array([ib[max(b0[k], b0[k + 1] - 1)] * HOP + HOP if k + 1 < n else ib[-1] * HOP + HOP for k in range(n)])
    # o fim da voz some abaixo do limiar: antes de uma pausa, estica um pouco
    E = np.array([min(E[k] + 0.08, S[k + 1]) if k + 1 < n and S[k + 1] - E[k] > 0.06 else E[k] for k in range(n)])
    # duração de cada frase contra a referência, medida só na voz
    avisos = []; raz = []
    for f in range(fr.max() + 1):
        ks = np.where(fr == f)[0]; a1 = k0[ks[-1] + 1] if ks[-1] + 1 < n else len(ia); b1 = b0[ks[-1] + 1] if ks[-1] + 1 < n else len(ib)
        raz.append((b1 - b0[ks[0]]) / max(1, a1 - k0[ks[0]]))
    med = float(np.median(raz))
    for f, r in enumerate(raz):
        if r < 0.5 * med or r > 1.9 * med: avisos.append(f)
    return S.tolist(), E.tolist(), avisos
