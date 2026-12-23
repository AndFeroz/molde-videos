"""video.py — checagem do vídeo renderizado (números, não imagens).
Uso: python video.py <video.mp4> <saida.json> [--quadros-dir DIR]   (com --quadros-dir checa JPGs soltos: só faixas)
Mede por quadro: luma média, p2/p98, % > 250, saturação, congelado, preto/branco, quebrado em faixas.
E no arquivo: resolução, fps, duração, áudio, LUFS integrado e pico verdadeiro."""
import sys, json, subprocess, os, re
import numpy as np

W, H = 540, 960                    # análise em meia resolução
DESLOC = [40, 48, 60, 80, 96, 120] # autossemelhança (px na imagem reduzida)
LIM_FAIXA = 3.0

def faixas_quebradas(g):
    """quadro repetido em faixas: a imagem é quase igual a ela mesma deslocada (horizontal ou vertical)"""
    g = g.astype(np.float32)
    if g.std() < 8: return 0          # quadro liso (preto/branco) não é "faixa"
    ref_h = np.mean(np.abs(g[:, 37:] - g[:, :-37])) + 1e-6
    ref_v = np.mean(np.abs(g[37:, :] - g[:-37, :])) + 1e-6
    for d in DESLOC:
        dh = np.mean(np.abs(g[:, d:] - g[:, :-d])); dv = np.mean(np.abs(g[d:, :] - g[:-d, :]))
        if (dh < LIM_FAIXA and dh / ref_h < 0.5) or (dv < LIM_FAIXA and dv / ref_v < 0.5): return d
    return 0

def stats_quadro(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx = rgb.max(2).astype(np.float32); mn = rgb.min(2).astype(np.float32)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    p2, p98 = np.percentile(luma, [2, 98])
    # a legenda (branca de propósito, faixa ~55–63 % da altura) não conta como estouro
    H = mx.shape[0]; fora = np.ones(H, bool); fora[int(H * 0.55):int(H * 0.63)] = False
    return luma, {'luma': float(luma.mean() / 255), 'p2': float(p2), 'p98': float(p98), 'acima250': float(np.mean(mx[fora] > 250) * 100),
                  'sat': float(sat.mean()), 'faixa': faixas_quebradas(luma)}

def sondar(video):
    pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration', '-of', 'json', video], capture_output=True, text=True)
    j = json.loads(pr.stdout); v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    num, den = v['r_frame_rate'].split('/')
    return {'largura': v['width'], 'altura': v['height'], 'fps': round(int(num) / int(den), 3), 'duracao': float(j['format']['duration']),
            'audio': any(s['codec_type'] == 'audio' for s in j['streams'])}

def loudness(video):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    txt = r.stderr; i = re.findall(r'I:\s+(-?[\d.]+) LUFS', txt); p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', txt)
    return (float(i[-1]) if i else None), (float(p[-1]) if p else None)

def main():
    video, saida = sys.argv[1], sys.argv[2]
    quadros_dir = sys.argv[sys.argv.index('--quadros-dir') + 1] if '--quadros-dir' in sys.argv else None
    marcas, por = [], []
    if quadros_dir:
        from PIL import Image
        arqs = sorted(f for f in os.listdir(quadros_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png')))
        ruins = []
        for f in arqs:
            im = np.asarray(Image.open(os.path.join(quadros_dir, f)).convert('L').resize((W, H)))
            d = faixas_quebradas(im)
            if d: ruins.append({'arquivo': f, 'desloc': d})
        json.dump({'quebrados': ruins}, open(saida, 'w')); print(json.dumps({'quebrados': len(ruins)})); return
    info = sondar(video)
    proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    n = 0; ant = None; congel = 0; ini_cong = 0; mudando = 0
    tam = W * H * 3
    while True:
        buf = proc.stdout.read(tam)
        if len(buf) < tam: break
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        luma, s = stats_quadro(rgb); s['q'] = n; por.append(s)
        if s['luma'] < 0.03: marcas.append({'tipo': 'preto', 'de': n, 'ate': n, 'detalhe': f"luma {s['luma']:.3f}"})
        if s['luma'] > 0.95: marcas.append({'tipo': 'branco', 'de': n, 'ate': n, 'detalhe': f"luma {s['luma']:.3f}"})
        if s['faixa']: marcas.append({'tipo': 'faixas', 'de': n, 'ate': n, 'detalhe': f"autossemelhança em {s['faixa']} px"})
        if s['acima250'] > 0.8 or s['p98'] > 245: marcas.append({'tipo': 'estourado', 'de': n, 'ate': n, 'detalhe': f"p98 {s['p98']:.0f}, {s['acima250']:.1f}% > 250"})
        if s['p2'] < 6 and s['luma'] > 0.05: marcas.append({'tipo': 'esmagado', 'de': n, 'ate': n, 'detalhe': f"p2 {s['p2']:.0f}"})
        if ant is not None:
            dif = float(np.mean(np.abs(luma[::4, ::4] - ant[::4, ::4])))
            if dif < 0.25:
                if congel == 0: ini_cong = n - 1
                congel += 1
            else:
                if congel + 1 >= 12: marcas.append({'tipo': 'congelado', 'de': ini_cong, 'ate': n - 1, 'detalhe': f'{congel + 1} quadros iguais'})
                congel = 0
            if dif > 0.5: mudando += 1
        ant = luma; n += 1
    proc.wait()
    if congel + 1 >= 12: marcas.append({'tipo': 'congelado', 'de': ini_cong, 'ate': n - 1, 'detalhe': f'{congel + 1} quadros iguais'})
    # junta faixas vizinhas do mesmo tipo
    jm = []
    for m in sorted(marcas, key=lambda x: (x['tipo'], x['de'])):
        if jm and jm[-1]['tipo'] == m['tipo'] and m['de'] - jm[-1]['ate'] <= 2: jm[-1]['ate'] = max(jm[-1]['ate'], m['ate'])
        else: jm.append(dict(m))
    lufs, pico = loudness(video) if info['audio'] else (None, None)
    L = np.array([p['luma'] for p in por]) if por else np.zeros(1)
    res = {
        'arquivo': info, 'quadros': n, 'lufs': lufs, 'picoDBFS': pico,
        'luma': round(float(L.mean()), 3), 'p2': round(float(np.median([p['p2'] for p in por])), 1) if por else 0,
        'p98': round(float(np.median([p['p98'] for p in por])), 1) if por else 0,
        'saturacao': round(float(np.mean([p['sat'] for p in por])), 3) if por else 0,
        'acima250': round(float(np.mean([p['acima250'] for p in por])), 2) if por else 0,
        'mudando': round(mudando / max(1, n - 1), 2),
        'lumaPorTrecho': [round(float(x.mean()), 2) for x in np.array_split(L, 6)] if len(L) >= 6 else [],
        'marcas': jm, 'porQuadro': [{k: (round(v, 3) if isinstance(v, float) else v) for k, v in p.items()} for p in por],
    }
    json.dump(res, open(saida, 'w'))
    print(json.dumps({k: res[k] for k in ['quadros', 'lufs', 'picoDBFS', 'luma', 'p2', 'p98', 'saturacao', 'acima250', 'mudando']} | {'marcas': len(jm)}))

if __name__ == '__main__': main()
