# python3 montar.py frames_dir saida.mp4 : legendas + efeitos + musica
import sys, os, json, glob, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../blocos/historias/sombra-en')
T=json.load(open(f'{D}/tempos.json')); W=T['palavras']
fr=sorted(glob.glob(sys.argv[1]+'/*.png')); N=len(fr); FPS=24; dur=N/FPS+0.5
voz,sr=sf.read(f'{D}/voz.wav',dtype='float32'); n=int(dur*sr); a=np.zeros(n,'f4'); m=min(n,len(voz),int((N/FPS)*sr)); a[:m]=voz[:m]
def add(t,x,g):
    i=int(t*sr); x=x[:n-i]; a[i:i+len(x)]+=x*g
def tone(f0,f1,d,dec):
    t=np.arange(int(d*sr))/sr; return (np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/sr)*np.exp(-t*dec)).astype('f4')
at=lambda w,k=1:[p['s'] for p in W if p['norm']==w][k-1]
rng=np.random.default_rng(1)
for p in (0,3,8):
    t=[q for q in W if q['frase']==p][0]['s']; add(t,tone(220,900,0.22,9),0.22)
add(at('playing'),tone(140,60,0.25,10),0.5); add(at('beach'),tone(600,1200,0.35,6),0.15); add(at('running'),tone(300,1100,0.5,4),0.18); add(at('licking'),tone(500,250,0.3,8),0.25)
add(at('lying'),tone(300,60,0.6,4),0.35); add(at('hugged')-0.6,tone(250,900,0.9,2),0.18)
for i in range(int(dur/0.28)): add(i*0.28,tone(*[[523]*2,[659]*2,[784]*2,[659]*2,[587]*2,[698]*2,[880]*2,[698]*2][i%8],0.25,14),0.045)
sf.write('/tmp/b3d/a.wav',np.clip(a,-1,1),sr)
g=[];gs=[]
for w in W:
    if w['s']>=N/FPS: break
    g.append(w)
    if len(g)==3 or w['w'][-1] in '.,?!': gs.append(g);g=[]
if g: gs.append(g)
f=ImageFont.truetype('/tmp/b3d/font.ttf',78)
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(FPS),'-i','-','-i','/tmp/b3d/a.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-t',str(dur),sys.argv[2]],stdin=subprocess.PIPE)
for k in range(int(dur*FPS)):
    t=k/FPS; im=Image.open(fr[min(k,N-1)]).convert('RGB').resize((1080,1920),Image.LANCZOS); d=ImageDraw.Draw(im)
    for i,g in enumerate(gs):
        fim=gs[i+1][0]['s'] if i+1<len(gs) else dur
        if g[0]['s']<=t<fim:
            ws=[w['w'].strip('.,!?').upper() for w in g]; cur=max(j for j,w in enumerate(g) if w['s']<=t)
            fo=f
            while d.textlength(' '.join(ws),font=fo)>980: fo=fo.font_variant(size=fo.size-4)
            x=540-d.textlength(' '.join(ws),font=fo)/2
            for j,s in enumerate(ws):
                d.text((x,1440),s,font=fo,fill=(255,214,10) if j==cur else 'white',stroke_width=9,stroke_fill='black',anchor='lm'); x+=d.textlength(s+' ',font=fo)
    ff.stdin.write(im.tobytes())
ff.stdin.close(); ff.wait()
