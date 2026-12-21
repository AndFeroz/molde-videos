"""Gera um vídeo de teste com defeitos conhecidos: preto (q10), branco (q20), congelado (q50–65), faixas (q40), estourado (q30)."""
import sys, subprocess
import numpy as np
W, H, N = 540, 960, 80
out = sys.argv[1]
rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:H, 0:W]
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                      '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2.7', '-shortest', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p',
                      '-c:a', 'aac', '-af', 'volume=0.05', out], stdin=subprocess.PIPE)
def cena(k):
    # cena "natural": formas + gradiente + textura, mexendo com k
    img = np.zeros((H, W, 3), np.float32)
    img[..., 0] = 90 + 60 * np.sin((xx + k * 4) / 37.0) * np.cos(yy / 53.0)
    img[..., 1] = 110 + 50 * np.cos((yy - k * 3) / 41.0)
    img[..., 2] = 120 + 40 * np.sin((xx * 0.7 + yy * 0.3) / 29.0 + k * 0.1)
    for c in range(6):
        cx, cy, r = (97 * c + k * 3) % W, (173 * c + k * 2) % H, 40 + c * 9
        m = (xx - cx) ** 2 + (yy - cy) ** 2 < r * r; img[m] = [200 - c * 20, 60 + c * 25, 40 + c * 30]
    img += rng.normal(0, 6, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8)
for k in range(N):
    if k == 10: f = np.zeros((H, W, 3), np.uint8)
    elif k == 20: f = np.full((H, W, 3), 255, np.uint8)
    elif k == 30: f = cena(k); f[:H // 2] = 255
    elif k == 40: base = cena(k); tira = base[:, 100:160]; f = np.tile(tira, (1, W // 60 + 1, 1))[:, :W]
    elif 50 <= k <= 65: f = congelado if k > 50 else (congelado := cena(50))
    else: f = cena(k)
    p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
