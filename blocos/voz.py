"""python3 blocos/voz.py <historia>: roteiro.json [[quem, texto, pausa_depois_s]] -> voz.wav + tempos.json (vozes Kokoro, tempo por palavra pelo voz.py do molde)."""
import sys, os, json, re, subprocess, unicodedata, tempfile
import numpy as np, soundfile as sf
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{R}/blocos/historias/{sys.argv[1]}'; M = f'{R}/.voz/modelos'; SR = 24000
from kokoro_onnx import Kokoro
k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
EN = sys.argv[1].endswith('-en')   # pasta <historia>-en = inglês
VOZ = {'menino': ('am_puck', 1.2, 1.15), 'mae': ('af_heart', 1.05, 1.04), 'prefeito': ('am_santa', 1.1, 0.92), 'pai': ('am_adam', 1.05, 0.95)} if EN else {'menino': ('pm_alex', 1.12, 1.17), 'mae': ('pf_dora', 1.05, 1.04), 'prefeito': ('pm_santa', 1.1, 0.92), 'pai': ('pm_santa', 1.0, 0.95)}   # voz, velocidade final, tom
def tom(a, f):
    if f == 1: return a
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR*f)},aresample={SR}', '-f', 'f32le', '-'], input=a.astype('f4').tobytes(), capture_output=True); return np.frombuffer(p.stdout, 'f4')
rot = json.load(open(f'{D}/roteiro.json')); partes, seg, t = [], [], 0.0
for q, txt, pausa in rot:
    v, vel, f = VOZ[q]; a, _ = k.create(txt, voice=v, speed=vel / f, lang='en-us' if EN else 'pt-br'); a = tom(np.asarray(a, 'f4'), f)
    i = np.where(np.abs(a) > 0.012 * np.abs(a).max())[0]; a = a[max(0, i[0] - 120):i[-1] + 900]; a = a / np.abs(a).max() * 0.85
    seg.append((t, t + len(a) / SR)); partes += [a, np.zeros(int(pausa * SR), 'f4')]; t += len(a) / SR + pausa
voz = np.concatenate(partes); tmp = tempfile.mkdtemp(); sf.write(f'{tmp}/e.wav', voz, SR)
def norm(w): return re.sub(r"[^a-z0-9à-öø-ÿ]", '', unicodedata.normalize('NFC', w).lower())
json.dump({'frases': [{'texto': x[1], 'palavras': [[w, norm(w)] for w in x[1].split()]} for x in rot], 'idioma': 'en' if EN else 'pt', 'wav': f'{tmp}/e.wav'}, open(f'{tmp}/c.json', 'w'))
subprocess.run([sys.executable, f'{R}/molde/tools/voz.py', f'{tmp}/c.json', tmp], check=True, stdout=subprocess.DEVNULL)
T = json.load(open(f'{tmp}/tempos.json')); dur = len(voz) / SR
for p in T['palavras']:
    a, b = seg[p['frase']]; p['s'] = round(min(max(p['s'], a), b - 0.05), 3); p['e'] = round(min(max(p['e'], p['s'] + 0.05), b), 3); p['quem'] = rot[p['frase']][0]
n = int(np.ceil(dur * 30)); hop = SR // 30; e = np.array([np.sqrt(np.mean(voz[i*hop:(i+1)*hop] ** 2)) if i * hop < len(voz) else 0 for i in range(n)]); e = np.minimum(1, e / (np.percentile(e, 95) + 1e-9))
json.dump({'duracao': round(dur, 3), 'palavras': T['palavras'], 'amp': [round(float(x), 2) for x in e]}, open(f'{D}/tempos.json', 'w'), ensure_ascii=False); sf.write(f'{D}/voz.wav', voz, SR)
print(f'{dur:.1f}s'); print(' '.join(f"{p['norm']}@{p['s']:.2f}" for p in T['palavras']))
