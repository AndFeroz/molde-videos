# fisica simples da corrida (formato B). sim(seed) -> estados por quadro + eventos
import math, random
FPS=24; R=0.55; HW=2.7; L=420.0; NOMES=['RED','BLUE','GREEN','YELLOW','PINK']
def centro(s): return (7*math.sin(s/17.0)+2.5*math.sin(s/7.3), s*0.9, 60-s*0.14+0.5*math.sin(s/9.0))
PINOS=[(s,u) for s0 in (70,250) for k in range(4) for s,u in [(s0+k*3.6, x) for x in ((-2.15,0,2.15) if k%2==0 else (-1.07,1.07))]]
BARRAS=[(140,2.2,3.1),(310,2.2,-3.6),(370,2.3,4.2)]  # s, raio, rad/s
BOOST=[(45,-1.2),(115,1.3),(205,0),(285,-1.3),(345,1.2)]
LAMA=[(95,1.2),(180,-1.0),(230,0.9),(395,0)]
def sim(seed):
    rng=random.Random(seed)
    b=[dict(s=2.0-(i%2)*0.9,u=-2.0+i*1.0,vs=7.0+rng.random()*2,vu=0.0,n=0.0,fim=None) for i in range(5)]
    F=[]; ev=[]; t=0.0; dt=1/(FPS*4); k=0; used=set()
    while k<FPS*60*4:
        lider=max(x['s'] for x in b)
        for i,x in enumerate(b):
            x['n']+= -x['n']*dt*0.7+rng.gauss(0,1)*math.sqrt(dt)*3.2
            a=5.4-0.42*x['vs']+x['n']+min(3.0,(lider-x['s'])*0.16)
            cur=(centro(x['s']+2)[0]-2*centro(x['s'])[0]+centro(x['s']-2)[0])/4
            au=-cur*x['vs']**2*0.55-1.2*x['vu']+rng.gauss(0,1)*1.5
            for sl,ul in LAMA:
                if abs(x['s']-sl)<2.2 and abs(x['u']-ul)<1.3: a-=9.0*x['vs']/12
            for j,(sl,ul) in enumerate(BOOST):
                if abs(x['s']-sl)<1.4 and abs(x['u']-ul)<1.0 and (i,j) not in used: used.add((i,j)); x['vs']+=6; ev.append((k//4,'boost',i))
            if x['fim'] is not None: a=-x['vs']*1.6; 
            x['vs']=max(x['vs']+a*dt,1.5 if x['fim'] is None else 0); x['vu']+=au*dt
            x['s']+=x['vs']*dt; x['u']+=x['vu']*dt
            if abs(x['u'])>HW-R: x['u']=math.copysign(HW-R,x['u']); x['vu']*=-0.6
            if x['fim'] is None and x['s']>=L: x['fim']=k//4; ev.append((k//4,'fim',i))
            if x['fim'] is not None: x['s']=min(x['s'],L+14-2.4*sum(1 for y in b if y['fim'] is not None and y['fim']<x['fim']))
            for ps,pu in PINOS:
                ds,du=x['s']-ps,x['u']-pu; d=math.hypot(ds,du)
                if 0<d<R+0.3:
                    ns,nu=ds/d,du/d; v=x['vs']*ns+x['vu']*nu
                    if v<0: x['vs']-=1.6*v*ns; x['vu']-=1.6*v*nu; ev.append((k//4,'toc',i))
                    x['s']=ps+ns*(R+0.3); x['u']=pu+nu*(R+0.3)
                    if abs(x['vu'])<1: x['vu']+=rng.choice((-2,2))
            for bs,br,w in BARRAS:
                if x['fim'] is None and abs(x['s']-bs)<br+R:
                    an=w*t; ds,du=x['s']-bs,x['u']; cs,cu=math.cos(an),math.sin(an)
                    p=max(-br,min(br,ds*cs+du*cu)); es,eu=ds-p*cs,du-p*cu; d=math.hypot(es,eu)
                    if d<R+0.18 and d>0:
                        ns,nu=es/d,eu/d; x['s']=bs+p*cs+ns*(R+0.18); x['u']=p*cu+nu*(R+0.18)
                        vp=p*w; bvs,bvu=-cu*vp,cs*vp; rv=(x['vs']-bvs)*ns+(x['vu']-bvu)*nu
                        if rv<0: x['vs']-=1.5*rv*ns; x['vu']-=1.5*rv*nu; x['vs']=max(x['vs'],-7); ev.append((k//4,'bate',i))
        for i in range(5):
            for j in range(i+1,5):
                p,q=b[i],b[j]; ds,du=q['s']-p['s'],q['u']-p['u']; d=math.hypot(ds,du)
                if 0<d<2*R:
                    ns,nu=ds/d,du/d; o=(2*R-d)/2; p['s']-=ns*o;p['u']-=nu*o;q['s']+=ns*o;q['u']+=nu*o
                    rv=(q['vs']-p['vs'])*ns+(q['vu']-p['vu'])*nu
                    if rv<0:
                        imp=0.9*rv; p['vs']+=imp*ns;p['vu']+=imp*nu;q['vs']-=imp*ns;q['vu']-=imp*nu
                        if rv<-2: ev.append((k//4,'toc',i))
        if k%4==0: F.append([(x['s'],x['u']) for x in b])
        k+=1; t+=dt
        if all(x['fim'] is not None for x in b) and k//4>max(x['fim'] for x in b)+48: break
    return F,ev
def resumo(F,ev):
    fins=[(f,i) for f,e,i in ev if e=='fim']
    if len(fins)<5: return None
    win=fins[0]; troca=[]; cur=None; ult=0
    for f,st in enumerate(F[:win[0]]):
        l=max(range(5),key=lambda i:st[i][0])
        if cur is None or (l!=cur and st[l][0]-st[cur][0]>0.8 and f-ult>36): cur=l; ult=f; troca.append((round(f/FPS,1),NOMES[l]))
    ultimo=[min(range(5),key=lambda i:F[int(win[0]*fr)][i][0]) for fr in (0.3,0.5,0.65)]
    return win[0]/FPS, NOMES[win[1]], troca, [NOMES[u] for u in ultimo], (fins[1][0]-win[0])/FPS
