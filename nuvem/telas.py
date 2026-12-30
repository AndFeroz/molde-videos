"""telas.py — peças de tela por cima do vídeo pronto (sem renderizar de novo).
Uso: python3 nuvem/telas.py projects/<nome> saida.mp4
 1. faixa do gancho nos primeiros 2,6 s (projects/<nome>/capa.json: {"texto": "LINHA 1\\nLINHA 2", "parte": 1})
 2. botão SEGUIR/FOLLOW e coração na hora em que a voz fala "follow/segue" e "like/curte" (última frase do roteiro)."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
d, saida = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
FONTE = subprocess.run(['fc-match', '-f', '%{file}', 'DejaVu Sans:bold'], capture_output=True, text=True).stdout
fonte = lambda t: ImageFont.truetype(FONTE, t)
tmp = os.path.join(d, 'relatorios', 'telas'); os.makedirs(tmp, exist_ok=True)
capa = json.load(open(os.path.join(d, 'capa.json'), encoding='utf-8')) if os.path.exists(os.path.join(d, 'capa.json')) else None
pal = json.load(open(os.path.join(d, 'tempos.json'), encoding='utf-8'))['palavras']
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(d, 'final.mp4')], capture_output=True, text=True).stdout)
camadas = []  # (png, x, y, t0, t1)

def salvar(img, nome, y, t0, t1):
    f = os.path.join(tmp, nome); img.save(f); camadas.append((f, (W - img.width) // 2, y, t0, t1))

if capa:
    linhas = capa['texto'].split('\n'); tam = 82
    while max(fonte(tam).getlength(l) for l in linhas) > 900: tam -= 2
    larg = int(max(fonte(tam).getlength(l) for l in linhas)) + 70; alt = int(len(linhas) * tam * 1.18) + 44
    extra = 74 if capa.get('parte') else 0
    im = Image.new('RGBA', (larg, alt + extra), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    if extra:
        r = ('PARTE ' if capa.get('idioma') == 'pt' else 'PART ') + str(capa['parte']); lw = int(fonte(42).getlength(r)) + 44
        g.rounded_rectangle([(larg - lw) // 2, 0, (larg + lw) // 2, 62], 16, fill=(216, 40, 40, 255)); g.text((larg // 2, 31), r, font=fonte(42), fill='white', anchor='mm')
    g.rounded_rectangle([0, extra, larg - 1, alt + extra - 1], 26, fill=(255, 255, 255, 255), outline=(15, 13, 16, 255), width=7)
    for i, l in enumerate(linhas):
        g.text((larg // 2, extra + 22 + tam * 1.18 * (i + 0.5)), l, font=fonte(tam), fill=(216, 40, 40, 255) if i == len(linhas) - 1 and i else (15, 13, 16, 255), anchor='mm')
    salvar(im, 'capa.png', 250, 0, 2.6)

ult = pal[max(0, len(pal) - 45):]
def quando(nomes): return next((p['s'] for p in reversed(ult) if p['norm'] in nomes), None)
seg, cur = quando({'follow', 'segue', 'siga'}), quando({'like', 'curte', 'curta'})
if seg is not None:
    pt = any(p['norm'] in ('segue', 'siga') for p in ult); txt = '+ SEGUIR' if pt else '+ FOLLOW'
    im = Image.new('RGBA', (560, 140), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    g.rounded_rectangle([4, 4, 555, 135], 66, fill=(232, 34, 58, 255), outline='white', width=7); g.text((280, 70), txt, font=fonte(68), fill='white', anchor='mm')
    salvar(im, 'seguir.png', 270, seg, dur)
if cur is not None:
    im = Image.new('RGBA', (420, 400), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    def cor(c, e):
        g.ellipse([20 - e + 20, 20 - e, 210 + e, 200 + e], fill=c); g.ellipse([210 - e, 20 - e, 380 + e, 200 + e], fill=c); g.rectangle([170, 100, 250, 200], fill=c)
        g.polygon([(48 - 1.6 * e, 150), (372 + 1.6 * e, 150), (210, 340 + 1.6 * e)], fill=c); g.rectangle([170, 100, 250, 200], fill=c)
    g.rectangle([190, 90, 230, 200], fill=(232, 34, 58, 255)); cor((255, 255, 255, 255), 12); cor((232, 34, 58, 255), 0); im = im.resize((252, 240))
    salvar(im, 'curtir.png', 430, cur, dur)

ent = ['-i', os.path.join(d, 'final.mp4')]; fil = []; v = '0:v'
for i, (f, x, y, t0, t1) in enumerate(camadas, 1):
    ent += ['-loop', '1', '-t', f'{dur:.3f}', '-r', '30', '-i', f]
    # entra "pulando" (sobe 40 px em 0,15 s)
    yy = f"{y}+40*max(0\\,1-(t-{t0:.3f})/0.15)" if t0 > 0 else str(y)
    fil.append(f"[{v}][{i}:v]overlay=x={x}:y='{yy}':enable='between(t,{t0:.3f},{t1:.3f})':eof_action=pass[v{i}]"); v = f'v{i}'
fc = (';'.join(fil) + ';' if fil else '') + f'[{v}]format=yuv420p[vo]'
r = subprocess.run(['ffmpeg', '-y', '-v', 'error', *ent, '-filter_complex', fc, '-map', '[vo]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '6M', '-bufsize', '12M', '-t', f'{dur:.3f}', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', saida], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr[-600:])
print('telas:', ', '.join(os.path.basename(c[0]) for c in camadas) or 'nenhuma')
