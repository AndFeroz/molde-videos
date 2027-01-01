# bash folha.sh t1,t2,...  (segundos) -> /tmp/b3d/q2/f.jpg
rm -rf /tmp/b3d/q2; mkdir -p /tmp/b3d/q2; F=$(python3 -c "print(','.join(str(int(float(t)*24)) for t in '$1'.split(',')))")
SPP=6 RX=324 python3 cena.py /tmp/b3d/q2 $F >/tmp/b3d/log 2>&1; grep -m3 -A3 Error /tmp/b3d/log
cd /tmp/b3d/q2 && python3 -I -c "
from PIL import Image
import glob
fs=sorted(glob.glob('*.png'));s=Image.new('RGB',(324*7,576*((len(fs)+6)//7)))
for i,f in enumerate(fs): s.paste(Image.open(f),((i%7)*324,(i//7)*576))
s.save('f.jpg');print(len(fs))"
