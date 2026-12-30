"""som.py — trilha sonora a partir do plano: efeitos por evento + ambiente + música por clima (3 trechos) + voz.
Uso: python som.py <plano.json> <voz.wav> <saida_dir>
Saídas: mix_bruto.wav (48 kHz, estéreo, duração exata), stems/{voz,sfx,musica}.wav, deixas.txt
A normalização final (-14 LUFS, pico -1 dBTP) é feita pelo cli com ffmpeg loudnorm em 2 passos."""
import json, sys, os
import numpy as np, soundfile as sf
import scipy.signal as ss

SR = 48000
plano = json.load(open(sys.argv[1], encoding='utf-8'))
voz_wav, out = sys.argv[2], sys.argv[3]
os.makedirs(os.path.join(out, 'stems'), exist_ok=True)
DUR = plano['duracao']; N = int(round(DUR * SR))
rng = np.random.default_rng(7)
deixas = []

def ruido(s): return rng.standard_normal(max(1, int(s * SR)))
def lp(x, f): b, a = ss.butter(2, min(0.99, f / (SR / 2))); return ss.lfilter(b, a, x)
def hp(x, f): b, a = ss.butter(2, min(0.99, f / (SR / 2)), 'high'); return ss.lfilter(b, a, x)
def bp(x, f1, f2): b, a = ss.butter(2, [f1 / (SR / 2), min(0.99, f2 / (SR / 2))], 'band'); return ss.lfilter(b, a, x)
def tt(s): return np.arange(int(s * SR)) / SR
def env(n, a=0.005, d=0.2): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def fade(x, fi=0.02, fo=0.1):
    n = len(x); e = np.ones(n); a = min(n, int(fi * SR)); b = min(n, int(fo * SR))
    if a: e[:a] = np.linspace(0, 1, a)
    if b: e[n - b:] *= np.linspace(1, 0, b)
    return x * e
def norm(x, g=1.0): return x / (np.abs(x).max() + 1e-9) * g

# ── efeitos (um sintetizador por nome do catálogo src/motor/som/catalogo.ts) ──
def s_whoosh(d=0.45):
    n = ruido(d); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2; out = np.zeros_like(n); seg = len(n) // 8
    for k in range(8): f = 300 + 2600 * (k / 7); out[k * seg:(k + 1) * seg] = bp(n, f * 0.7, f * 1.3)[k * seg:(k + 1) * seg]
    return norm(out * e, 0.7)
def s_crepita(d=1.5, dens=30):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * dens)):
        i = rng.integers(0, len(x) - 700); L = rng.integers(80, 600)
        x[i:i + L] += hp(rng.standard_normal(L), 1500) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1)
    return norm(x + lp(ruido(d), 250) * 0.15, 0.8)
def s_acende():
    n = ruido(0.9); w = lp(n, 1200) * env(len(n), 0.05, 0.3)
    return norm(np.concatenate([w, np.zeros(int(0.1 * SR))]) + np.pad(s_crepita(0.6), (int(0.3 * SR), int(0.1 * SR)))[:len(w) + int(0.1 * SR)] * 0.6, 0.9)
def s_boom():
    t = tt(1.4); f = 55 * np.exp(-t * 1.5) + 30
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5) * 1.2 + lp(ruido(1.4), 400)[:len(t)] * np.exp(-t * 3) * 0.8, 1.0)
def s_vidro():
    t = tt(0.9); o = np.zeros(len(t))
    for f in [2400, 3100, 3900, 4700, 5600]: o += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * rng.uniform(6, 12)) * 0.25
    return norm(o + hp(ruido(0.9), 3000)[:len(t)] * np.exp(-t * 25) * 0.8, 0.8)
def s_toque():
    t = tt(0.18); return np.sin(2 * np.pi * 140 * t) * np.exp(-t * 40) + lp(ruido(0.18), 1200)[:len(t)] * np.exp(-t * 60) * 0.6
def s_batida():
    a = s_toque(); x = np.zeros(int(0.5 * SR)); x[:len(a)] += a; x[int(0.22 * SR):int(0.22 * SR) + len(a)] += a; return norm(x, 0.9)
def s_passos(n=4, dt=0.45):
    t = tt(0.09); p = lp(ruido(0.09), 700)[:len(t)] * np.exp(-t * 45) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 60) * 0.5
    x = np.zeros(int((n * dt + 0.2) * SR))
    for k in range(n): i = int(k * dt * SR); x[i:i + len(p)] += p * rng.uniform(0.7, 1)
    return norm(x, 0.6)
def s_pop():
    t = tt(0.15); f = 900 * np.exp(-t * 25) + 200; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30), 0.8)
def s_ding(f0=1568):
    t = tt(1.6); return norm(sum(np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * (2 + m)) * a for m, a in [(1, 1), (2.01, 0.4), (3.02, 0.2)]), 0.6)
def s_papel():
    t = tt(0.5); f = 1800 * np.sin(np.pi * t / 0.5) + 200
    return norm(bp(ruido(0.5), 300, 3000)[:len(t)] * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 * np.exp(-t * 4), 0.6)
def s_wahwah():
    out = []
    for i, f in enumerate([392, 370, 349, 330]):
        d = 0.28 if i < 3 else 0.7; t = tt(d); vib = 1 + 0.01 * np.sin(2 * np.pi * 6 * t) * (i == 3)
        sq = np.sign(np.sin(2 * np.pi * f * vib * t)) * 0.3 + np.sin(2 * np.pi * f * t) * 0.4
        out.append(lp(sq, 1600) * np.minimum(1, t / 0.02) * np.exp(-t * 1.2))
    return norm(np.concatenate(out), 0.6)
def s_mastiga():
    t = tt(0.12); c = lp(ruido(0.12), 2500)[:len(t)] * np.exp(-t * 35); x = np.zeros(int(0.8 * SR))
    for k in range(4): i = int(k * 0.19 * SR); x[i:i + len(c)] += c
    return norm(x, 0.6)
def s_grito():
    t = tt(0.7); f = 600 + 500 * np.sin(np.pi * t / 0.7)
    return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 2500) * np.sin(np.pi * t / 0.7) ** 0.5, 0.5)
def s_pulo():
    t = tt(0.35); f = 180 + 600 * t / 0.35; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6), 0.7)
def s_queda():
    t = tt(0.5); return norm(np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) + lp(ruido(0.5), 500)[:len(t)] * np.exp(-t * 16), 0.9)
def s_agua():
    t = tt(0.8); return norm(bp(ruido(0.8), 400, 4000)[:len(t)] * np.exp(-t * 6) * (1 + 0.5 * np.sin(2 * np.pi * 9 * t)), 0.7)
def s_sino():
    t = tt(3.0); return norm(sum(np.sin(2 * np.pi * 220 * m * t) * np.exp(-t * (0.8 + m * 0.4)) * a for m, a in [(1, 1), (2.76, 0.5), (5.4, 0.25), (0.5, 0.4)]), 0.7)
def s_porta():
    t = tt(0.9); f = 300 + 120 * np.sin(2 * np.pi * 1.3 * t); return norm(bp(np.sin(2 * np.pi * np.cumsum(f) / SR) + ruido(0.9)[:len(t)] * 0.3, 200, 1800) * np.sin(np.pi * t / 0.9), 0.5)
def s_moeda():
    x = np.zeros(int(0.9 * SR))
    for k in range(5): d = s_ding(2600 + rng.uniform(-300, 300))[:int(0.3 * SR)] * 0.5; i = int(k * 0.11 * SR); x[i:i + len(d)] += d
    return norm(x, 0.6)
def s_trovao():
    t = tt(3.0); return norm(lp(ruido(3.0), 160)[:len(t)] * np.exp(-t * 1.1) * (1 + np.sin(2 * np.pi * 3 * t) * 0.3) + lp(ruido(3.0), 900)[:len(t)] * np.exp(-t * 6) * 0.4, 1.0)
def s_vento():
    t = tt(2.0); return norm(bp(ruido(2.0), 200, 900)[:len(t)] * np.sin(np.pi * t / 2.0) ** 2, 0.6)
def s_risada():
    x = np.zeros(int(1.0 * SR))
    for k in range(5):
        t = tt(0.12); f = 420 - k * 25; g = np.sin(2 * np.pi * f * t) * np.sin(np.pi * t / 0.12); i = int(k * 0.16 * SR); x[i:i + len(g)] += g
    return norm(lp(x, 2200), 0.5)
def s_apito():
    t = tt(0.6); return norm(np.sin(2 * np.pi * 2100 * t * (1 + 0.02 * np.sin(2 * np.pi * 30 * t))) * np.sin(np.pi * t / 0.6), 0.5)
def s_tic():
    t = tt(0.04); return norm(hp(ruido(0.04), 3000)[:len(t)] * np.exp(-t * 200), 0.5)

def s_canto():
    # canário: 5 trinados curtos subindo e descendo (1,2 s)
    out = np.zeros(int(1.2 * SR))
    for k, (f0, f1) in enumerate([(2600, 3600), (3400, 2500), (2800, 4000), (3900, 3000), (3000, 3800)]):
        d = 0.12; t = tt(d); f = np.linspace(f0, f1, len(t)) * (1 + 0.03 * np.sin(2 * np.pi * 40 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
        i = int(k * 0.22 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return norm(out, 0.45)

def s_torcida():
    # multidão vibrando: ruído em duas faixas de voz que incha + gritinhos + palmas
    t = tt(2.6); env = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 1.2) * 1.6)
    x = (bp(ruido(2.6), 500, 1100)[:len(t)] + 0.6 * bp(ruido(2.6), 1500, 2800)[:len(t)]) * (1 + 0.25 * np.sin(2 * np.pi * 5.3 * t))
    x = x / (np.abs(x).max() + 1e-9)
    for k in range(9):
        d = 0.35; u = tt(d); i = int(rng.uniform(0.1, 1.7) * SR); f = rng.uniform(500, 950) * (1 + 0.4 * np.sin(np.pi * u / d))
        g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u / d) * 0.14; x[i:i + len(g)] += g[:len(x) - i]
    return norm(x * env, 0.7)

SFX = {'boom': s_boom, 'acende': s_acende, 'crepita': s_crepita, 'vidro': s_vidro, 'batida': s_batida, 'passos': s_passos,
       'whoosh': s_whoosh, 'pop': s_pop, 'ding': s_ding, 'papel': s_papel, 'wahwah': s_wahwah, 'mastiga': s_mastiga,
       'grito': s_grito, 'pulo': s_pulo, 'queda': s_queda, 'agua': s_agua, 'sino': s_sino, 'porta': s_porta, 'moeda': s_moeda,
       'trovao': s_trovao, 'vento': s_vento, 'risada': s_risada, 'apito': s_apito, 'tic': s_tic, 'canto': s_canto, 'torcida': s_torcida}

sfx = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N)
def add(buf, t, x, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if i < N and j > i: buf[i:j] += x[:j - i] * g

# 1) eventos explícitos e das ações
for e in plano['eventos']:
    if e['tipo'] == 'som' and e['valor'] in SFX:
        add(sfx, e['t'] - 0.02, SFX[e['valor']](), 1.0); deixas.append((e['t'], e['valor'], e.get('ancora', '')))
    elif e['tipo'] == 'fx':
        nome = {'explosao': 'boom', 'estrelas': 'pop', 'poeira': 'queda', 'brilho': 'ding', 'faiscas': 'crepita', 'puff': 'pop', 'respingo': 'agua', 'velocidade': 'whoosh'}.get(e['valor'])
        if nome and not any(abs(d[0] - e['t']) < 0.05 for d in deixas): add(sfx, e['t'], SFX[nome](), 0.8); deixas.append((e['t'], nome, 'fx ' + e['valor']))
# 2) transições de câmera: whoosh nos chicotes, dissolves e glides grandes
for tm in plano['tomadas']:
    if tm['cena'] == 0: continue
    t0 = plano['cenas'][tm['cena']]['t0']
    if tm['transicao'] in ('chicote', 'dissolve'): add(sfx, t0 - 0.18, s_whoosh(0.4), 0.55); deixas.append((t0, 'whoosh', tm['transicao']))
# 3) passos de quem anda (um passo a cada ~0,45 s andando, 0,28 s correndo)
for pp in plano['personagens'].values():
    for s in pp['trilha']:
        if s['modo'] == 'parado': continue
        dt = 0.45 if s['modo'] == 'anda' else 0.28; n = max(1, int((s['t1'] - s['t0']) / dt))
        add(sfx, s['t0'], s_passos(n, dt), 0.35)
# 4) fogo: crepitar + ronco proporcional à área em chamas (global, ao longo do tempo)
if plano.get('fogo'):
    f = plano['fogo']; ch = np.array(f['chegada']); q = f['queima']; ok = ch < 1e8
    passo = 0.1; ts = np.arange(0, DUR, passo); area = np.array([np.sum(ok & (ch <= t) & (ch + q >= t)) for t in ts], dtype=float)
    if area.max() > 0:
        a = np.sqrt(area / area.max()); curva = np.interp(np.arange(N) / SR, ts, a)
        add(sfx, 0, (s_crepita(DUR + 0.1, 40)[:N] * 0.6 + lp(ruido(DUR + 0.1), 200)[:N] * 0.5) * curva, 0.5)
        for d in f['defs']: deixas.append((d['t0'], 'acende(fogo)', d['id']))
# 5) ambiente por lugar (baixo). Eventos do ambiente (pássaro, gota) são RAROS: ~1 a cada 3 s; nada com tom fixo repetido
AMB_EVENTOS_POR_S = 0.3
AMB = {'campo': 'passaros', 'vila': 'cidade', 'praca': 'cidade', 'rua': 'cidade', 'porto': 'ondas', 'mina': 'gotas', 'interior-casa': 'tic', 'estrada': 'vento'}
def ambiente(tipo, d):
    t = tt(d)
    if tipo == 'passaros':
        x = lp(ruido(d), 500)[:len(t)] * 0.05
        for k in range(int(d * AMB_EVENTOS_POR_S)):
            i = int(rng.uniform(0, max(0.01, d - 0.3)) * SR); tc = tt(0.12); fr = 3500 + 1500 * np.sin(2 * np.pi * 12 * tc)
            seg = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tc / 0.12) * 0.12; x[i:i + len(seg)] += seg[:len(x) - i]
        return x
    if tipo == 'cidade': return bp(ruido(d), 150, 1200)[:len(t)] * 0.12
    if tipo == 'ondas': return lp(ruido(d), 600)[:len(t)] * (0.5 + 0.5 * np.sin(2 * np.pi * 0.15 * t)) * 0.25
    if tipo == 'gotas':
        x = lp(ruido(d), 120)[:len(t)] * 0.08
        # gota real: 'plink' de 35 ms com o tom SUBINDO e sumindo rápido (o ding de 1800 Hz parecia um apito)
        for k in range(int(d * AMB_EVENTOS_POR_S)):
            i = int(rng.uniform(0, max(0.01, d - 0.2)) * SR); tg = tt(0.035); f = np.linspace(900, 2200, len(tg)) * rng.uniform(0.85, 1.15)
            g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tg * 90) * 0.05; x[i:i + len(g)] += g[:len(x) - i]
        return x
    if tipo == 'tic':
        x = np.zeros(len(t)); c = s_tic()
        for k in range(int(d)): i = int(k * SR); x[i:i + len(c)] += c[:len(x) - i] * 0.3
        return x
    return bp(ruido(d), 200, 800)[:len(t)] * 0.15
for c in plano['cenas']:
    tipo = AMB.get(c['lugar'], 'vento'); d = c['t1'] - c['t0']
    if any(x.startswith('chuva') for x in c['fx']): tipo = 'chuva'
    x = bp(ruido(d), 800, 8000)[:int(d * SR)] * 0.25 if tipo == 'chuva' else ambiente(tipo, d)
    add(amb, c['t0'], fade(x, 0.08, 0.08), 1.0)

# ── música: 3 trechos por clima, 112 bpm ──
BPM = 112; BEAT = 60 / BPM
def pluck(f, d=0.35): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 9)
def baixo(f, d=0.4): t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 5)
def pad(fs, d): t = tt(d); x = sum(np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t + 1) for f in fs); return lp(x, 1500) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3) * 0.25
def metal(f, d): t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 8)); return lp(x, 2400) * np.minimum(1, t / 0.03) * np.exp(-t * 2.5)
MAIOR = [[220, 261.6, 329.6, 392], [146.8, 220, 293.7, 349.2], [164.8, 246.9, 329.6, 415.3], [220, 261.6, 329.6, 440]]
C_MAIOR = [[130.8, 196, 261.6, 329.6], [174.6, 220, 261.6, 349.2], [196, 246.9, 293.7, 392], [130.8, 196, 261.6, 329.6]]
MENOR = [[110, 220, 261.6, 329.6], [87.3, 174.6, 261.6, 349.2], [98, 196, 246.9, 293.7], [82.4, 164.8, 246.9, 329.6]]
def trecho(clima, t0, t1, g):
    t = t0; i = 0
    while t < t1 - 0.05:
        if clima == 'aventura':
            ch = MAIOR[(i // 4) % 4]; add(mus, t, baixo(ch[0] / 2 if ch[0] > 200 else ch[0]), 0.5 * g)
            add(mus, t + BEAT * 0.5, pluck(ch[1 + i % 3]), 0.35 * g); add(mus, t + BEAT * 0.75, pluck(ch[1 + (i + 1) % 3] * 2), 0.18 * g)
        elif clima == 'tensao':
            ch = MENOR[(i // 8) % 4]; add(mus, t, baixo(ch[0] / 2, 0.25), 0.6 * g); add(mus, t + BEAT / 2, baixo(ch[0] / 2, 0.2), 0.4 * g)
            if i % 2 == 0: add(mus, t, pluck(ch[2] * 2, 0.2), 0.15 * g)
        elif clima == 'misterio':
            ch = MENOR[(i // 4) % 4]
            if i % 4 == 0: add(mus, t, pad(ch[1:], BEAT * 4), 0.5 * g)
            if i % 2 == 1: add(mus, t, pluck(ch[1 + (i // 2) % 3] * 2, 0.6), 0.2 * g)
        elif clima == 'calmo':
            ch = C_MAIOR[(i // 4) % 4]
            if i % 4 == 0: add(mus, t, pad(ch, BEAT * 4), 0.55 * g)
            add(mus, t, pluck(ch[1 + i % 3] * 2, 0.5), 0.12 * g)
        elif clima == 'triunfo':
            ch = C_MAIOR[(i // 4) % 4]; add(mus, t, baixo(ch[0] / 2), 0.5 * g)
            if i % 2 == 0: add(mus, t, metal(ch[2], BEAT * 1.6), 0.22 * g)
            add(mus, t + BEAT / 2, pluck(ch[3] * 2, 0.25), 0.15 * g)
        else:  # comico
            ch = C_MAIOR[(i // 4) % 4]; add(mus, t, lp(np.sign(np.sin(2 * np.pi * ch[0] / 2 * tt(0.15))) * np.exp(-tt(0.15) * 12), 900), 0.35 * g)
            add(mus, t + BEAT / 2, pluck(ch[2] * 2, 0.15), 0.25 * g)
        t += BEAT; i += 1
cenas = plano['cenas']; climas = plano.get('musica') or ['aventura', 'misterio', 'triunfo']
def corte(fr):  # início de cena mais perto da fração fr
    alvo = DUR * fr; return min((c['t0'] for c in cenas), key=lambda x: abs(x - alvo))
b1, b2 = corte(0.45), corte(0.8)
if b2 <= b1: b2 = DUR * 0.8
for (a, b, cl, g) in [(0, b1, climas[0], 1.0), (b1, b2, climas[1], 0.85), (b2, DUR, climas[2], 1.0)]:
    trecho(cl, a, b, g); deixas.append((a, 'musica:' + cl, ''))
mus = fade(mus, 0.02, 0.5)

# ── voz + ducking + mix ──
v, vsr = sf.read(voz_wav)
if v.ndim > 1: v = v.mean(1)
v = ss.resample_poly(v, SR, vsr); V = np.zeros(N); V[:min(N, len(v))] = v[:N]
envv = ss.lfilter([1], [1, -0.9993], np.abs(V)); envv = np.clip(envv / (np.percentile(envv, 95) + 1e-9), 0, 1)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
V = V / rms(V[V != 0]) * 0.1
sfx_g = sfx / (rms(sfx[np.abs(sfx) > 1e-4]) if np.any(np.abs(sfx) > 1e-4) else 1) * 0.1 * 10 ** (-6 / 20)   # SFX ~ -6 dB da voz
amb_g = amb / (rms(amb) + 1e-9) * 0.1 * 10 ** (-24 / 20)
mus_g = mus / (rms(mus) + 1e-9) * 0.1 * 10 ** (-15 / 20) * (1 - 0.5 * envv)                             # música ~ -15 dB, ducking
mix = V + sfx_g + amb_g + mus_g
lim = 0.95; pico = np.abs(mix).max()
if pico > lim: mix = np.tanh(mix / pico * 1.4) / np.tanh(1.4) * lim
est = np.stack([mix, mix], 1)
sf.write(os.path.join(out, 'mix_bruto.wav'), est.astype(np.float32), SR, subtype='FLOAT')
for nome, x in [('voz', V), ('sfx', sfx_g + amb_g), ('musica', mus_g)]: sf.write(os.path.join(out, 'stems', nome + '.wav'), x.astype(np.float32), SR, subtype='FLOAT')
deixas.sort()
open(os.path.join(out, 'deixas.txt'), 'w', encoding='utf-8').write('\n'.join(f'{t:7.2f}  {n:14s} {a}' for t, n, a in deixas))
print(json.dumps({'dur': round(DUR, 3), 'deixas': len(deixas), 'climas': climas}))
