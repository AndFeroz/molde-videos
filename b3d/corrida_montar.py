# python3 corrida_montar.py frames_dir saida.mp4 : narracao, legendas, placar, efeitos
import sys, glob, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
from kokoro_onnx import Kokoro
import corrida_sim as C
F,EV=C.sim(863); FPS=24; N=int(39.6*FPS); dur=N/FPS; sr=24000; M='../.voz/modelos'
CORES=[(232,45,55),(35,115,240),(45,190,80),(255,200,20),(245,80,175)]
LINHAS=[(0.05,"Pick your ball! Comment the color!"),(3.2,"Green flies into the lead!"),(6.2,"Careful, mushrooms! Green stays on top."),
(10.4,"Spinning bar! Red and Yellow get smacked!"),(14.6,"And Pink is dead last. It's over for Pink."),(19.0,"Green, Red and Blue, side by side!"),
(23.6,"Blue sneaks into first!"),(28.0,"No! Yellow steals it!"),(30.8,"Wait. Look at Pink!"),(32.6,"Pink is passing everyone!"),
(34.9,"Pink wins! Did you pick Pink?"),(37.3,"Follow for the next race!")]
k=Kokoro(f'{M}/kokoro-v1.0.onnx',f'{M}/voices-v1.0.bin')
n=int(dur*sr); a=np.zeros(n,'f4'); caps=[]; prox=0
def add(t,x,g):
    i=int(t*sr); x=x[:n-i]; a[i:i+len(x)]+=x*g
for t0,txt in LINHAS:
    x,_=k.create(txt,voice='am_puck',speed=1.22,lang='en-us'); x=np.asarray(x,'f4')
    j=np.where(np.abs(x)>0.012*np.abs(x).max())[0]; x=x[max(0,j[0]-120):j[-1]+900]; x=x/np.abs(x).max()*0.85
    t0=max(t0,prox); d=len(x)/sr; prox=t0+d+0.05; add(t0,x,1.0); print(round(t0,2),round(t0+d,2),txt)
    ws=txt.upper().replace('.','').split(); gs=[ws[i:i+3] for i in range(0,len(ws),3)]
    tot=sum(len(w)+1 for w in ws); acc=0
    for g in gs:
        ts=[]
        for w in g: ts.append(t0+d*acc/tot); acc+=len(w)+1
        caps.append((ts[0],t0+d*acc/tot,g,ts))
rng=np.random.default_rng(1)
def tone(f0,f1,d,dec):
    t=np.arange(int(d*sr))/sr; return (np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/sr)*np.exp(-t*dec)).astype('f4')
ult={}
for f,e,i in EV:
    t=f/FPS
    if t>=dur or t-ult.get(e,-9)<(0.22 if e!='boost' else 0.5): continue
    ult[e]=t
    if e=='toc': add(t,tone(500,320,0.09,30),0.12)
    elif e=='bate': add(t,tone(260,90,0.25,12),0.4)
    elif e=='boost': add(t,tone(300,1100,0.3,6),0.12)
tw=next(f for f,e,i in EV if e=='fim')/FPS
c=rng.standard_normal(int(3.5*sr)).astype('f4'); c=np.convolve(c,np.ones(6)/6,'same'); tt=np.arange(len(c))/sr; c*=np.minimum(1,tt*4)*np.exp(-tt*0.8); add(tw,c.astype('f4'),0.18)
for i,f in enumerate((523,659,784,1047)): add(tw+i*0.12,tone(f,f,0.5,5),0.15)
rr=rng.standard_normal(n).astype('f4'); rr=np.convolve(rr,np.ones(60)/60,'same'); a+=(rr*0.09*(np.arange(n)/sr<tw+0.5)).astype('f4')
notas=(262,262,330,392,349,349,440,523)
for i in range(int(dur/0.25)): add(i*0.25,tone(notas[(i//2)%8]*(2 if i%2 else 1),notas[(i//2)%8]*(2 if i%2 else 1),0.22,14),0.05)
sf.write('/tmp/b3d/c.wav',np.clip(a,-1,1),sr)
fr=sorted(glob.glob(sys.argv[1]+'/*.png')); assert len(fr)==N,len(fr)
B='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
f1=ImageFont.truetype(B,76); f2=ImageFont.truetype(B,112); f3=ImageFont.truetype(B,44)
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r',str(FPS),'-i','-','-i','/tmp/b3d/c.wav','-af','loudnorm=I=-14:TP=-1.5','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-shortest',sys.argv[2]],stdin=subprocess.PIPE)
fim={i:f for f,e,i in EV if e=='fim'}
ys=[None]*5
def txt(d,xy,s,fo,fill,w=9): d.text(xy,s,font=fo,fill=fill,stroke_width=w,stroke_fill='black',anchor='mm')
for q in range(N):
    t=q/FPS; im=Image.open(fr[q]).convert('RGB').resize((1080,1920),Image.LANCZOS); d=ImageDraw.Draw(im)
    st=F[min(q,len(F)-1)]
    ordem=sorted(range(5),key=lambda i:(0,fim[i]) if i in fim and fim[i]<=q else (1,-st[i][0]))
    # placar
    for pos,i in enumerate(ordem):
        alvo=300+pos*92; ys[i]=alvo if ys[i] is None else ys[i]+(alvo-ys[i])*0.25; y=ys[i]
        d.ellipse((34,y-38,110,y+38),fill=CORES[i],outline='black',width=7); txt(d,(72,y),str(pos+1),f3,'white',5)
    if t<3.0:
        s=1+0.05*abs(np.sin(t*7)); txt(d,(540,170),'PICK YOUR BALL!',f2.font_variant(size=int(100*s)),(255,214,10),11)
    if t>=tw: txt(d,(540,200),'PINK WINS!',f2.font_variant(size=140),(255,90,180),12)
    for s0,s1,g,ts in caps:
        if s0<=t<s1+0.08:
            cur=max([j for j,x in enumerate(ts) if x<=t]); fo=f1
            while d.textlength(' '.join(g),font=fo)>940: fo=fo.font_variant(size=fo.size-4)
            x=540-d.textlength(' '.join(g),font=fo)/2
            for j,w in enumerate(g):
                d.text((x,1440),w,font=fo,fill=(255,214,10) if j==cur else 'white',stroke_width=9,stroke_fill='black',anchor='lm'); x+=d.textlength(w+' ',font=fo)
            break
    ff.stdin.write(im.tobytes())
ff.stdin.close(); ff.wait(); print('ok',ff.returncode)
