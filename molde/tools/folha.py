"""folha.py — folha de contato. Uso: python folha.py saida.jpg colunas largura_celula img1::rotulo1 img2::rotulo2 ...
   ou: python folha.py saida.jpg colunas largura_celula @lista.txt  (uma "img::rotulo" por linha)"""
import sys
from PIL import Image, ImageDraw, ImageFont
saida, cols, larg = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
itens = sys.argv[4:]
if len(itens) == 1 and itens[0].startswith('@'):
    itens = [l.strip() for l in open(itens[0][1:], encoding='utf-8') if l.strip()]
pares = [(i.split('::')[0], i.split('::')[1] if '::' in i else '') for i in itens]
ims = [Image.open(p).convert('RGB') for p, _ in pares]
w0, h0 = ims[0].size; alt = int(larg * h0 / w0); faixa = 26
rows = (len(ims) + cols - 1) // cols
folha = Image.new('RGB', (cols * larg, rows * (alt + faixa)), (24, 22, 28))
d = ImageDraw.Draw(folha)
try: fonte = ImageFont.truetype('arial.ttf', 18)
except Exception: fonte = ImageFont.load_default()
for k, (im, (_, rot)) in enumerate(zip(ims, pares)):
    x, y = (k % cols) * larg, (k // cols) * (alt + faixa)
    folha.paste(im.resize((larg, alt), Image.LANCZOS), (x, y + faixa))
    d.text((x + 6, y + 3), rot[:60], fill=(255, 235, 160), font=fonte)
folha.save(saida, quality=88)
print(saida)
