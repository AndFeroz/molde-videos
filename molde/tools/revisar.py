"""revisar.py — portão automático antes de postar. Uso: python revisar.py <projects/nome>
Confere o final.mp4 contra o plano e procura travadas, preto, áudio ruim. Sai com código 1 se reprovar.
Escreve relatorios/revisao-auto.json. Não substitui o revisor de imagem/lógica (.claude/agents/revisor.md)."""
import json, os, re, subprocess, sys

d = sys.argv[1]
mp4 = os.path.join(d, 'final.mp4')
falhas, avisos, info = [], [], {}

def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    return r.stdout, r.stderr

if not os.path.exists(mp4):
    falhas.append('final.mp4 não existe')
else:
    plano = {}
    pj = os.path.join(d, 'relatorios', 'plano.json')
    if os.path.exists(pj):
        plano = json.load(open(pj))
    out, _ = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,width,height,r_frame_rate:format=duration', '-of', 'json', mp4])
    j = json.loads(out)
    st, fm = j['streams'][0], j['format']
    dur = float(fm['duration']); nb = int(st.get('nb_frames') or 0)
    info.update(duracao=round(dur, 2), quadros=nb, resolucao=f"{st['width']}x{st['height']}")
    if (st['width'], st['height']) != (1080, 1920): falhas.append(f"resolução {st['width']}x{st['height']} (esperado 1080x1920)")
    if plano:
        if abs(dur - plano['duracao']) > 0.25: falhas.append(f"duração {dur:.2f}s ≠ plano {plano['duracao']:.2f}s (quadros faltando? vídeo travando)")
        if nb and nb != plano['quadros']: falhas.append(f"{nb} quadros ≠ {plano['quadros']} do plano")
    if dur < 35: falhas.append(f'vídeo curto demais ({dur:.1f}s); alvo 55–70 s')
    elif dur < 50 or dur > 75: avisos.append(f'duração {dur:.1f}s fora de 55–70 s')
    # travadas
    _, e = run(['ffmpeg', '-v', 'info', '-i', mp4, '-vf', 'freezedetect=n=-55dB:d=0.5', '-an', '-f', 'null', '-'])
    cong = re.findall(r'freeze_start: ([\d.]+)', e); dcong = re.findall(r'freeze_duration: ([\d.]+)', e)
    for s_, d_ in zip(cong, dcong): falhas.append(f'imagem congelada em {float(s_):.1f}s por {float(d_):.1f}s')
    # preto
    _, e = run(['ffmpeg', '-v', 'info', '-i', mp4, '-vf', 'blackdetect=d=0.2:pix_th=0.06', '-an', '-f', 'null', '-'])
    for s_, d_ in re.findall(r'black_start:([\d.]+) black_end:[\d.]+ black_duration:([\d.]+)', e): falhas.append(f'tela preta em {float(s_):.1f}s por {float(d_):.1f}s')
    # áudio
    _, e = run(['ffmpeg', '-v', 'info', '-i', mp4, '-vn', '-af', 'silencedetect=n=-45dB:d=1.2,loudnorm=I=-14:print_format=json', '-f', 'null', '-'])
    for s_, d_ in re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_duration: ([\d.]+)', e):
        falhas.append(f'silêncio de {float(d_):.1f}s em {float(s_):.1f}s')
    m = re.search(r'"input_i" : "(-?[\d.]+)"', e); tp = re.search(r'"input_tp" : "(-?[\d.]+)"', e)
    if m:
        lufs = float(m.group(1)); info['lufs'] = lufs
        if not -16 <= lufs <= -12: falhas.append(f'volume {lufs} LUFS (alvo -14)')
    if tp and float(tp.group(1)) > -0.5: falhas.append(f'pico {tp.group(1)} dBTP (estourado)')
    if not os.path.exists(os.path.join(d, 'fontes.md')): falhas.append('falta fontes.md (fatos não checados)')
    cj = os.path.join(d, 'relatorios', 'checar.json')
    if os.path.exists(cj):
        marcas = json.load(open(cj)).get('marcas', [])
        info['marcas_checar'] = len(marcas)
        leves = {'objeto-no-rosto', 'pe-desliza', 'objeto-ausente-leve'}  # falsos positivos comuns (golpe de picareta, passo); revisor confere no vídeo
        avisos_m = [m for m in marcas if m['tipo'] in leves]
        marcas = [m for m in marcas if m['tipo'] not in leves]
        if avisos_m: avisos.append(f'{len(avisos_m)} marca(s) leves do checar (objeto-no-rosto/pe-desliza/objeto citado 1x fora do quadro): revisor deve conferir')
        if marcas: falhas.append(f'{len(marcas)} marca(s) do checar não resolvidas: ' + '; '.join(f"q{m['de']} {m['tipo']}" for m in marcas[:6]))
    else:
        falhas.append('sem relatorios/checar.json (rode npm run checar)')

r = {'ok': not falhas, 'falhas': falhas, 'avisos': avisos, 'info': info}
os.makedirs(os.path.join(d, 'relatorios'), exist_ok=True)
json.dump(r, open(os.path.join(d, 'relatorios', 'revisao-auto.json'), 'w'), ensure_ascii=False, indent=1)
print(('APROVADO' if r['ok'] else 'REPROVADO') + ' ' + json.dumps(info, ensure_ascii=False))
for f in falhas: print(' FALHA:', f)
for a in avisos: print(' aviso:', a)
sys.exit(0 if r['ok'] else 1)
