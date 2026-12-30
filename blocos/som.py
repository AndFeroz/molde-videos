"""python3 blocos/som.py <historia>: voz.wav + sons.json [[palavra, vez, atraso_s, som]] + música própria -> mix.wav. Tudo sintetizado aqui, sem direito de terceiros."""
import sys, os, json, numpy as np, soundfile as sf, scipy.signal as ss
D = f'{os.path.dirname(os.path.abspath(__file__))}/historias/{sys.argv[1]}'; SR = 48000; rng = np.random.default_rng(3)
v, sr = sf.read(f'{D}/voz.wav'); v = ss.resample_poly(v, SR, sr); T = json.load(open(f'{D}/tempos.json')); N = len(v); x = np.zeros(N)
tt = lambda s: np.arange(int(s * SR)) / SR
def filt(a, f, k): b, c = ss.butter(2, np.array(f) / (SR / 2), k); return ss.lfilter(b, c, a)
def pop(f=420): t = tt(.2); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.minimum(1, t / .07))) / SR) * np.exp(-t * 20) + .5 * np.sin(2 * np.pi * 95 * t) * np.exp(-t * 28)
def whoosh(d=.35): n = rng.standard_normal(int(d * SR)); return filt(n, [500, 2600], 'band') * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2 * .8
def crash(): t = tt(1.3); n = rng.standard_normal(len(t)); return .9 * filt(n, 900, 'low') * np.exp(-t * 4) * 2 + np.sin(2 * np.pi * np.cumsum(60 * np.exp(-t * 1.5) + 32) / SR) * np.exp(-t * 3)
def sobe(): t = tt(1.4); return .45 * np.sin(2 * np.pi * np.cumsum(220 * 2 ** (t * 2)) / SR) * np.minimum(1, t / .05) * np.minimum(1, (1.4 - t) / .3)
def treme(): t = tt(.55); return filt(rng.standard_normal(len(t)), 160, 'low') * 6 * (t / .55) ** 1.5
def grilo(): t = tt(.5); return .25 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * np.minimum(1, t / .05) * np.minimum(1, (.5 - t) / .1)
def chuva(): d = 4.8; n = filt(rng.standard_normal(int(d * SR)), [1200, 7000], 'band'); return .12 * n * np.minimum(1, tt(d)[:len(n)] / .3)
S = dict(pop=pop, pop2=lambda: pop(520), pop3=lambda: pop(640), whoosh=whoosh, crash=crash, sobe=sobe, treme=treme, grilo=grilo, chuva=chuva)
def poe(b, t, g=1):
    i = int(max(0, t) * SR); b = b[:max(0, N - i)]; x[i:i + len(b)] += b * g
def em(w, n): return [p for p in T['palavras'] if p['norm'] == w][n - 1]['s']
G = dict(pop=.5, pop2=.5, pop3=.5, whoosh=.22, crash=.55, sobe=.3, treme=.35, grilo=.5, chuva=.6); marca = {}
for w, n, d, s in json.load(open(f'{D}/sons.json')):
    if s == 'mudo': marca.setdefault('mudo', []).append(em(w, n) + d); continue
    poe(S[s](), em(w, n) + d, G[s])
# música: marimba simples em 112 bpm, para na hora do silêncio e volta depois
m = np.zeros(N); bt = 60 / 112 / 2; esc = [261.6, 329.6, 392, 523.3]; ac = [0, 5, -3, 7]
for k in range(int(N / SR / bt)):
    a = ac[(k // 8) % 4]; f = esc[[0, 2, 1, 2, 3, 2, 1, 2][k % 8]] * 2 ** (a / 12); t = tt(.35); n = np.sin(2 * np.pi * f * t) * np.exp(-t * 11) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)
    if k % 4 == 0: n += .9 * np.sin(2 * np.pi * f / 4 * t) * np.exp(-t * 6)
    i = int(k * bt * SR); n = n[:N - i]; m[i:i + len(n)] += n
if 'mudo' in marca: a, b = marca['mudo']; g = np.ones(N); g[int(a * SR):int(b * SR)] = 0; m *= ss.fftconvolve(g, np.ones(2400) / 2400, 'same')
mix = v * .85 + x * .75 + m * .055; mix /= max(1, np.abs(mix).max() / .97); sf.write(f'{D}/mix.wav', mix.astype('f4'), SR); print('mix', round(N / SR, 1), 's')
