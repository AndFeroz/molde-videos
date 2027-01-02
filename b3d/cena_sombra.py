# historia "sombra" (formato A). uso: python3 cena_sombra.py out_dir f0 f1 [passo]
import bpy, math, sys, json, os, random
from mathutils import Vector
random.seed(3)
OUT=sys.argv[1]; FPS=24
T=json.load(open(os.path.join(os.path.dirname(__file__),'../blocos/historias/sombra-en/tempos.json')))
def at(w,n=1):
    c=0
    for p in T['palavras']:
        if p['norm']==w:
            c+=1
            if c==n: return p['s']
    raise KeyError(w)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def lin(c): return tuple(((x/255)/12.92 if x/255<=0.04045 else (((x/255)+0.055)/1.055)**2.4) for x in c)+(1,)
M={}
def mat(c,rough=0.6,emit=0):
    k=(c,rough,emit)
    if k not in M:
        m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough
        if emit: b.inputs['Emission Color'].default_value=lin(c); b.inputs['Emission Strength'].default_value=emit
        M[k]=m
    return M[k]
MESH={}
def obj(me,c,loc,par=None,rough=0.6,rot=(0,0,0)):
    o=bpy.data.objects.new('o',me.copy()); o.data.materials.clear(); o.data.materials.append(mat(c,rough))
    S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=par; return o
def box(sx,sy,sz,c,loc=(0,0,0),par=None,bev=0.06,rough=0.55,rot=(0,0,0)):
    import bmesh
    me=bpy.data.meshes.new('b'); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    b=min(bev,min(sx,sy,sz)*0.45)
    if b>0: bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=b,segments=3,profile=0.5,affect='EDGES')
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free()
    o=obj(me,c,loc,par,rough,rot); m=o.modifiers.new('n','WEIGHTED_NORMAL'); m.keep_sharp=True; return o
def ball(r,c,loc,par=None,sc=(1,1,1),rough=0.5):
    import bmesh
    me=bpy.data.meshes.new('s'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=r)
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free(); o=obj(me,c,loc,par,rough); o.scale=sc; return o
def cyl(r,h,c,loc,par=None,rot=(0,0,0),r2=None,seg=24,rough=0.5):
    import bmesh
    me=bpy.data.meshes.new('c'); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h); bm.to_mesh(me); bm.free()
    return obj(me,c,loc,par,rough,rot)
def empty(loc=(0,0,0),par=None):
    o=bpy.data.objects.new('e',None); S.collection.objects.link(o); o.location=loc; o.parent=par; return o
def text(t,size,c,loc,par=None,ext=0.02):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=ext
    o=bpy.data.objects.new('t',cu); cu.materials.append(mat(c)); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(math.pi/2,0,0); o.parent=par; return o
SKIN=(255,204,150); W=(250,250,245); K=(28,28,34)
class Boneco:
    """frente = -Y. pernas crescem em blocos empilhados."""
    def __init__(s,shirt,pants,hair,emblem=None,kid=True):
        s.root=empty(); s.blocks=[]; s.pants=pants
        s.legs=empty(par=s.root); s.body=empty((0,0,0.9),s.root)
        for x in (-0.25,0.25):
            box(0.46,0.5,0.85,pants,(x,0,0.47),s.legs); box(0.48,0.66,0.2,(60,50,70),(x,-0.07,0.1),s.legs,0.08)
        b=s.body
        box(1.0,0.56,1.0,shirt,(0,0,0.5),b,0.1)
        if emblem: text(emblem,0.46,(255,230,80),(0,-0.3,0.52),b)
        s.arms=[]
        for x in (-0.72,0.72):
            a=empty((x,0,0.9),b); box(0.4,0.46,0.75,shirt,(0,0,-0.3),a,0.1); box(0.34,0.38,0.3,SKIN,(0,0,-0.82),a,0.09); s.arms.append(a)
        h=s.head=empty((0,0,1.04),b)
        box(1.18,0.9,0.98,SKIN,(0,0,0.5),h,0.3)
        box(1.26,0.98,0.34,hair,(0,0.02,0.98),h,0.16); box(1.26,0.3,0.7,hair,(0,0.4,0.62),h,0.12)
        for x,w in ((-0.4,0.5),(0.05,0.55),(0.45,0.36)): box(w,0.2,0.24,hair,(x,-0.42,0.94),h,0.09,rot=(0,math.radians(x*22),0))
        s.eyes=[]; s.brows=[]
        for x in (-0.24,0.24):
            e=empty((x,-0.455,0.55),h); ball(0.15,W,(0,0,0),e,(1,0.35,1.15)); p=ball(0.085,K,(0,-0.05,0),e,(1,0.35,1.15),0.15); ball(0.025,W,(0.03,-0.085,0.04),e); s.eyes.append(e)
            s.brows.append(box(0.28,0.06,0.07,(70,40,25),(x,-0.47,0.8),h,0.02))
        ball(0.09,(240,180,130),(0,-0.47,0.38),h,(1,0.8,0.9))
        s.mouth=empty((0,-0.46,0.18),h); ball(0.17,(110,30,45),(0,0,0),s.mouth,(1,0.25,0.7)); box(0.2,0.05,0.05,W,(0,-0.03,0.07),s.mouth,0.01)
    def grow(s,h):
        """h = altura extra em blocos (pode ser fracionaria)"""
        n=int(math.ceil(h-1e-3))
        while len(s.blocks)<n:
            i=len(s.blocks); e=empty(par=s.root)
            for x in (-0.25,0.25): box(0.47,0.51,0.6,s.pants if i%2==0 else (255,196,40),(x,0,0),e,0.07)
            s.blocks.append(e)
        for i,e in enumerate(s.blocks):
            k=max(0,min(1,h-i)); e.location=(0,0,0.9+i*0.6+0.3*k); e.scale=(1,1,max(k,0.001)); e.hide_render=k<=0
            for c in e.children: c.hide_render=k<=0
        s.body.location.z=0.9+h*0.6
    def pose(s,t,talk=0,look=0,brow=0,arms=(0,0),tilt=0):
        s.mouth.scale=(0.85+0.2*talk,1,0.3+1.1*talk)
        for a,v,side in zip(s.arms,arms,(1,-1)): a.rotation_euler=(0,side*v+side*0.06*math.sin(t*3),0)
        blink=0.12 if ((t+1.3)%2.7)<0.1 else 1
        for e in s.eyes: e.scale=(1,1,blink)
        for i,b in enumerate(s.brows): b.rotation_euler=(0,(1 if i==0 else -1)*brow,0); b.location.z=0.8+abs(brow)*0.08
        s.head.rotation_euler=(0.02*math.sin(t*2.3),tilt+0.03*math.sin(t*1.7),look)
        s.body.scale=(1,1,1+0.012*math.sin(t*4))
def janela(x,y,z,c,par=None):
    box(0.9,0.1,1.1,W,(x,y,z),par,0.03); box(0.72,0.1,0.92,(90,160,215),(x,y-0.03,z),par,0.02,0.15); box(0.06,0.06,0.92,W,(x,y-0.08,z),par,0.01); box(0.72,0.06,0.06,W,(x,y-0.08,z),par,0.01); box(1.05,0.25,0.1,W,(x,y-0.05,z-0.6),par,0.03)
def casa(x,y,w,h,wall,roof,nome=None):
    box(w,3,h,wall,(x,y,h/2),bev=0.08)
    box(w+0.35,3.35,0.3,roof,(x,y,h+0.1),bev=0.1); box(w+0.1,3.1,0.22,W,(x,y,0.14),bev=0.05)
    fy=y-1.52
    for zz in [z for z in (2.9,4.7,6.5) if z<h-0.5]:
        n=max(1,int(w//1.5))
        for i in range(n): janela(x+(i-(n-1)/2)*1.45,fy,zz,W)
    for j in range(int(h/0.32)):
        for i in range(int(w/0.7)):
            if random.random()<0.16: box(0.42,0.05,0.18,tuple(int(c*0.86) for c in wall),(x-w/2+0.4+i*0.7+0.3*(j%2),y-1.5,0.4+j*0.32),bev=0.02)
    for k in range(int((w+0.3)/0.4)): box(0.36,0.2,0.16,tuple(int(c*1.2) if k%2 else c for c in roof),(x-w/2+0.07+k*0.4,y-1.68,h+0.12),bev=0.05)
    box(0.5,0.5,0.8,(170,90,80),(x+w*0.28,y,h+0.55),bev=0.06)
    box(0.95,0.14,1.65,roof,(x-w*0.22,fy,0.95),bev=0.04); ball(0.07,(255,205,60),(x-w*0.22+0.28,fy-0.12,0.95))
    janela(x+w*0.24,fy,1.15,W)
    for k in range(int(w/0.36)):  # toldo listrado
        box(0.36,0.75,0.08,roof if k%2 else W,(x-w/2+0.18+k*0.36,fy-0.32,2.05),bev=0.03,rot=(math.radians(22),0,0))
    if nome: box(w*0.75,0.12,0.5,W,(x,fy-0.05,2.45),bev=0.05); text(nome,0.34,K,(x,fy-0.13,2.45))
def arvore(x,y,s=1):
    cyl(0.18*s,1.4*s,(140,90,55),(x,y,0.7*s))
    for dx,dz,r in ((0,1.9,0.75),(-0.5,1.55,0.5),(0.5,1.6,0.52),(0.1,2.5,0.5)): ball(r*s,(random.choice([(80,180,75),(105,200,80),(60,160,80)])),(x+dx*s,y,dz*s),rough=0.8)
def poste(x,y):
    cyl(0.07,3.2,(50,55,75),(x,y,1.6)); box(0.4,0.4,0.45,(255,225,140),(x,y,3.35),bev=0.1); box(0.55,0.55,0.12,(50,55,75),(x,y,3.65))
def moita(x,y,s=1):
    for dx,r_ in ((0,0.38),(-0.34,0.26),(0.34,0.28)): ball(r_*s,(70,170,75),(x+dx*s,y,r_*s*0.8),rough=0.9)
def cerca(x0,x1,y):
    for i in range(int((x1-x0)/0.35)): box(0.16,0.08,0.7,W,(x0+i*0.35,y,0.35),bev=0.03)
    box(x1-x0,0.06,0.1,W,((x0+x1)/2,y+0.05,0.48),bev=0.02)
def povo(x,y,cor,cab,sc=0.6):
    p=Boneco(cor,(70,70,95),cab); p.root.location=(x,y,0); p.root.scale=(sc,sc,sc); p.root.rotation_euler=(0,0,random.uniform(-.4,.4)); p.pose(x,0.4,brow=-0.3,arms=(random.choice([0.2,2.2]),random.choice([0.2,1.6]))); return p
def rua(ox):
    box(40,5,0.2,(196,190,182),(ox,0.6,-0.1),bev=0.02); box(40,0.3,0.24,(225,222,215),(ox,-1.95,-0.09),bev=0.06)
    box(40,14,0.2,(78,80,92),(ox,-9,-0.2),bev=0); box(60,40,0.2,(120,195,90),(ox,21,-0.25),bev=0)
    for i in range(-8,9): box(1.1,0.22,0.02,(255,215,80),(ox+i*2.2,-4.6,-0.09),bev=0); box(0.04,5,0.01,(165,160,155),(ox+i*1.2,0.6,0.005),bev=0)
    for x,y_,z,sz in ((-10,30,14,2.4),(8,32,19,2.0),(1,34,11,1.5),(-2,36,26,2.2)):
        for dx,dz,r_ in ((0,0,1),(1.0,-0.15,0.7),(-1.0,-0.2,0.65),(0.4,0.45,0.7)): ball(r_*sz,(255,255,255),(ox+x+dx*sz,y_,z+dz*sz),sc=(1,0.5,0.8),rough=1)
def vizinhanca(ox,cores=True):
    X=ox-9.5
    for w,h,c,r_,n in ((3.4,4.4,(255,222,130),(200,110,50),None),(3.6,5.4,(120,190,230),(60,90,160),'CAFE'),(3.2,4.0,(150,220,180),(60,130,110),None),(3.8,6.0,(190,160,230),(100,70,150),'BOOKS'),(3.4,4.6,(255,170,120),(190,75,70),None)):
        casa(X+w/2,5.2,w,h,c,r_,n); X+=w+0.5
    for x in (-6,5.5): poste(ox+x,2.3)
    for x in range(-8,9,3): moita(ox+x+random.random(),2.6)
    for x in range(-14,15,4): arvore(ox+x+random.random(),11+random.random()*3,2.2)
def show(o,v):
    o.hide_render=not v
    for c in o.children: show(c,v)
# ---- sombras
TT=T['palavras']; FR={}
for p in TT: FR.setdefault(p['frase'],[]).append(p)
I=[FR[i][0]['s'] for i in range(len(FR))]; END=T['duracao']+0.6
SOMBRA=(34,36,66)
def sombra(shirt=SOMBRA,hair=SOMBRA,sc=1.35):
    b=Boneco(SOMBRA,SOMBRA,SOMBRA)
    def pinta(o):
        if o.type in ('MESH','FONT'):
            c=o.data.materials[0]
            if c!=mat(W): o.data.materials.clear(); o.data.materials.append(mat(SOMBRA,1.0))
        for ch in o.children: pinta(ch)
    pinta(b.root); b.root.scale=(sc,0.05,sc); return b
def cabelo(b,c): box(0.5,0.5,0.45,c,(0,0.35,1.25),b.head,0.2)
def g(x,y,parts):
    for a in parts: box(*a[:3],a[3],(x+a[4],y,a[5]),bev=0.04)
def parede(ox,c,w=8.4,h=6.6,moldura=W):
    box(w,0.3,h,c,(ox,1.45,h/2),bev=0.06); box(w+0.3,0.5,0.28,moldura,(ox,1.4,h+0.1),bev=0.08); box(w+0.1,0.45,0.3,moldura,(ox,1.35,0.15),bev=0.05)
def piso(ox,c,c2):
    box(16,18,0.2,c,(ox,-5,-0.1),bev=0)
    for i in range(-8,9): box(0.05,18,0.01,c2,(ox+i,-5,0.005),bev=0)
def disco(x,y,z,r,c): cyl(r,0.06,c,(x,y,z),rot=(math.pi/2,0,0),seg=28,rough=1)
WY=1.24; G={}
def boy(x,y=-0.5): b=Boneco((45,130,235),(40,55,110),(95,55,30),'★'); b.root.location=(x,y,0); return b
# 0: rua, todo mundo com sombra
ox=0; rua(ox); vizinhanca(ox); parede(ox,(255,233,190))
a=boy(-1.5); s=sombra(); s.root.location=(0.9,WY,0.1); G['k0']=(a,s)
povo(ox-3.3,-0.2,(250,180,40),(40,30,30),0.6); povo(ox+3.3,0.2,(90,200,120),(190,120,50),0.6)
for x,c in ((-3.2,(0,0)),(3.1,(0,0))):
    q=sombra(sc=0.75); q.root.location=(x,WY,0.1); G.setdefault('s0',[]).append(q)
# 1: sala de aula
def sala(ox):
    piso(ox,(205,160,110),(175,132,90)); parede(ox,(190,222,200),h=7.2,moldura=(140,95,60))
    box(3.6,0.1,1.8,(40,95,70),(ox-1.7,1.22,4.9),bev=0.03); text('2 + 2 = 4',0.5,W,(ox-1.7,1.1,5.1)); 
    for x in (-3,3):
        for y in (-0.2,):
            box(1.2,0.7,0.1,(160,105,60),(ox+x,y,0.95)); box(0.1,0.6,0.9,(120,80,45),(ox+x,y,0.45))
    povo(ox-3,0.4,(240,80,150),(60,30,20),0.62)
def carteira(x,y):
    box(1.5,0.7,0.12,(176,118,68),(x,y,1.05)); 
    for d in (-0.65,0.65): box(0.12,0.6,1.0,(120,80,45),(x+d,y,0.5))
    box(0.5,0.4,0.07,W,(x-0.2,y,1.15)); box(0.08,0.4,0.08,(255,200,40),(x+0.3,y,1.15))
ox=30; sala(ox); a=boy(ox-1.5,-0.3); carteira(ox-1.5,-1.0); s=sombra(); s.root.location=(ox+0.5,WY,0.1); G['k1']=(a,s)
bola=empty((ox+1.8,WY-0.15,0.5)); disco(0,0,0,0.45,SOMBRA).__class__ if False else None
cyl(0.6,0.06,SOMBRA,(0,0,0),bola,rot=(math.pi/2,0,0),rough=1)
for dx in (2.35,3.45): box(0.14,0.06,2.4,SOMBRA,(ox+dx,WY,1.3),bev=0.02)
box(1.24,0.06,0.14,SOMBRA,(ox+2.9,WY,2.55),bev=0.02)
for i in range(1,5): box(0.04,0.04,2.4,SOMBRA,(ox+2.35+i*0.22,WY+0.04,1.3),bev=0)
# 2: professora / praia
ox=60; sala(ox); prof=Boneco((150,90,190),(70,70,95),(60,30,20)); cabelo(prof,(60,30,20)); prof.root.location=(ox-2.0,-0.6,0); G['k2']=prof
for x in (-0.24,0.24): 
    for d in ((0,0.15),(0,-0.15)): box(0.36,0.04,0.04,K,(x,-0.52,0.55+d[1]),prof.head,0.01)
    for d in (-0.17,0.17): box(0.04,0.04,0.32,K,(x+d,-0.52,0.55),prof.head,0.01)
sp=sombra(sc=1.0); cabelo(sp,SOMBRA); sp.root.location=(ox+1.1,WY,0.75); sp.root.rotation_euler=(0,-0.75,0); G['s2']=sp
disco(ox+2.9,WY,5.3,0.75,(255,170,30))
for i in range(8): box(0.14,0.05,0.55,(255,170,30),(ox+2.9+math.sin(i*.785)*1.15,WY,5.3+math.cos(i*.785)*1.15),bev=0.02,rot=(0,i*.785,0))
box(0.28,0.06,4.0,SOMBRA,(ox+3.2,WY,2.0),bev=0.05,rot=(0,math.radians(-6),0))
for ang in (-2.0,-1.2,-0.4,0.4,1.2,2.0): box(0.4,0.05,1.5,SOMBRA,(ox+3.4+math.sin(ang)*0.7,WY-0.02,4.0+math.cos(ang)*0.45),bev=0.15,rot=(0,ang,0))
box(2.6,0.06,0.16,SOMBRA,(ox+1.0,WY,0.75),bev=0.03,rot=(0,math.radians(-14),0))
for dx in (0.1,1.9): box(0.12,0.06,0.8,SOMBRA,(ox+dx,WY,0.35),bev=0.02)
for i in range(7): box(0.9,0.05,0.14,SOMBRA,(ox-0.4+i*0.75,WY,0.4+0.08*(i%2)),bev=0.06)
# 3: prefeito
ox=90; rua(ox); vizinhanca(ox); parede(ox,(215,210,235))
may=Boneco((45,45,60),(60,60,75),(225,225,225)); cyl(0.5,0.7,K,(0,0,1.5),may.head); cyl(0.72,0.08,K,(0,0,1.17),may.head); box(0.16,0.06,0.5,(220,40,50),(0,-0.3,0.6),may.body,0.02); box(0.5,0.08,0.12,W,(0,-0.5,0.27),may.head,0.04)
may.root.location=(ox-1.6,-0.4,0); G['k3']=may
box(1.5,0.6,1.35,(150,95,55),(ox-1.6,-1.1,0.68),bev=0.08); box(1.7,0.75,0.12,(190,130,80),(ox-1.6,-1.1,1.4)); cyl(0.06,0.6,K,(ox-1.25,-1.15,1.75)); ball(0.12,K,(ox-1.25,-1.15,2.05))
text('VOTE',0.36,W,(ox-1.6,-1.43,0.7))
for i in range(13):
    x=ox-3.9+i*0.65; cyl(0.2,0.5,[(220,50,60),(40,110,220),(255,200,30)][i%3],(x,1.2,6.15-0.25*math.sin(i/12*math.pi)),rot=(math.pi,0,0),r2=0,seg=3)
for x,c,h_ in ((0.2,(240,80,150),(60,30,20)),(1.5,(250,180,40),(40,30,30)),(2.8,(90,200,120),(190,120,50))): povo(ox+x,-0.4,c,h_,0.55)
sm=sombra(sc=1.35); cyl(0.5,0.7,SOMBRA,(0,0,1.5),sm.head); cyl(0.72,0.08,SOMBRA,(0,0,1.17),sm.head)
saco=empty((-0.9,0,0.9),sm.body); ball(0.62,SOMBRA,(0,0,0),saco,rough=1); box(0.3,0.5,0.3,SOMBRA,(0.25,0,0.6),saco); text('$',0.75,(255,205,40),(0,-0.7,0),saco); G['s3']=sm; sm.root.location=(ox-0.2,WY,0.1)
notas=[box(0.4,0.04,0.22,(80,180,90),(ox,WY-0.1,0),bev=0.02) for i in range(7)]
for n in notas: n.hide_render=True
# 4: cozinha
ox=120; piso(ox,(225,215,200),(200,190,175)); parede(ox,(255,214,170),h=7.0,moldura=(140,95,60))
for i in range(-4,5):
    for j in range(3): box(0.85,0.04,0.55,(250,250,245) if (i+j)%2 else (120,190,200),(ox+i*0.9,1.28,3.9+j*0.6),bev=0.02)
for dx,c in ((-2.6,(220,70,60)),(-1.8,(90,140,210)),(-1.0,(240,190,60))): cyl(0.3,0.55,c,(ox+dx,1.05,6.0))
box(4,0.6,0.14,(150,100,60),(ox-1.8,1.15,5.65))
gm=Boneco((170,120,200),(90,80,110),(210,210,215)); ball(0.32,(210,210,215),(0,0.2,1.3),gm.head); box(0.8,0.06,0.8,W,(0,-0.31,0.35),gm.body,0.05); gm.root.location=(ox-2.2,-0.3,0); G['k4']=gm
box(1.7,0.9,0.12,(176,118,68),(ox-0.35,-0.7,1.2)); box(1.5,0.75,1.15,(140,92,52),(ox-0.35,-0.7,0.58))
cyl(0.5,0.6,(200,60,60),(ox-0.35,-0.7,1.57)); cyl(0.46,0.05,(240,170,60),(ox-0.35,-0.7,1.88))
vapor=[ball(0.11,W,(ox-0.35,-0.7,2),rough=1) for i in range(5)]
povo(ox+1.1,-0.2,(250,180,40),(40,30,30),0.55); povo(ox+2.2,0.3,(90,200,120),(190,120,50),0.55)
box(1.7,0.07,1.6,SOMBRA,(ox+2.4,WY,1.0),bev=0.5); box(2.0,0.07,0.22,SOMBRA,(ox+2.4,WY,1.88),bev=0.08)
sg=sombra(sc=1.25); ball(0.32,SOMBRA,(0,0.2,1.3),sg.head); lingua=box(0.22,0.4,0.7,(235,90,120),(0,-0.9,-0.05),sg.head,0.1); sg.root.location=(ox+0.4,WY-0.05,0.1); G['s4']=sg
# 5-9: sala de casa
ox=150; piso(ox,(190,140,100),(165,118,82)); parede(ox,(170,205,235),h=7.0)
box(1.7,0.16,3.4,(150,95,60),(ox-2.9,1.25,1.7)); ball(0.1,(255,205,60),(ox-2.35,1.12,1.6))
janela(ox+0.2,1.28,5.2,W); box(1.4,0.1,1.0,(150,95,55),(ox+2.6,1.25,5.0)); box(1.15,0.1,0.75,(255,222,130),(ox+2.6,1.2,5.0)); ball(0.2,(240,80,150),(ox+2.4,1.1,5.0)); ball(0.24,(45,130,235),(ox+2.85,1.1,5.05))
for x in (3.3,): cyl(0.35,0.6,(200,110,80),(ox+x,0.8,0.3)); ball(0.55,(70,170,75),(ox+x,0.8,1.1))
cyl(2.2,0.04,(220,90,90),(ox-0.2,-0.9,0.02),seg=40); cyl(1.6,0.05,(245,215,170),(ox-0.2,-0.9,0.02),seg=40)
dad=Boneco((70,130,110),(55,60,80),(50,35,25)); box(0.9,0.08,0.22,(110,80,60),(0,-0.44,0.16),dad.head,0.03); box(0.16,0.06,0.6,(220,60,50),(0,-0.3,0.55),dad.body,0.02); G['dad']=dad
mala=empty((0,0,-1.1),dad.arms[0]); box(0.7,0.3,0.5,(120,75,45),(0,-0.1,0),mala,0.08); box(0.3,0.1,0.14,K,(0,-0.1,0.3),mala,0.03)
kk=boy(ox+1.6); G['kid']=kk
sd=sombra(sc=1.3); box(0.9,0.08,0.22,SOMBRA,(0,-0.44,0.16),sd.head,0.03); G['sd']=sd
sk=sombra(sc=0.95); G['sk']=sk; sd.root.location=(ox,WY,-8); sk.root.location=(ox,WY,-8); dad.root.location=(ox-2.9,-0.4,0)
# 10-12: rua final
ox=180; rua(ox); vizinhanca(ox); parede(ox,(255,233,190))
d2=Boneco((70,130,110),(55,60,80),(50,35,25)); box(0.9,0.08,0.22,(110,80,60),(0,-0.44,0.16),d2.head,0.03); d2.root.location=(ox-1.7,-0.4,0)
k2=boy(ox-0.1); s1=sombra(sc=1.35); s1.root.location=(ox-0.3,WY,0.1); s2=sombra(sc=1.0); s2.root.location=(ox+2.3,WY,0.1); G['fim']=(d2,k2,s1,s2)
povo(ox+3.2,-0.3,(250,180,40),(40,30,30),0.55); povo(ox-3.5,0.2,(90,200,120),(190,120,50),0.55)
# luz e ceu
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree
tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],rp.inputs[0])
rp.color_ramp.elements[0].position=0.0; rp.color_ramp.elements[0].color=lin((196,232,255)); rp.color_ramp.elements[1].position=0.55; rp.color_ramp.elements[1].color=lin((60,140,235))
bg=nt.nodes['Background']; nt.links.new(rp.outputs[0],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.85
su=bpy.data.lights.new('s','SUN'); su.energy=3.2; su.angle=math.radians(8); su.color=(1,0.93,0.82)
so=bpy.data.objects.new('s',su); S.collection.objects.link(so); so.rotation_euler=(math.radians(50),math.radians(-28),0)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
def look(pos,tgt,lens):
    co.location=pos; co.rotation_euler=(Vector(tgt)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); cam.lens=lens
    cam.dof.use_dof=True; cam.dof.focus_distance=(Vector(tgt)-Vector(pos)).length; cam.dof.aperture_fstop=0.9
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def pop(t,t0,d=0.3):  # 0->1 com ultrapassagem
    x=(t-t0)/d
    if x<=0: return 0
    if x>=1: return 1
    c=2.2; x-=1; return 1+(c+1)*x**3+c*x**2
def cam_(ox,k=0,tx=0.0,tz=2.5,d=12.0,lens=38,px=0.6,pz=3.3):
    look((ox+tx+px*(1-2*k),-d+0.9*k,pz),(ox+tx,0,tz),lens); cam.dof.aperture_fstop=1.6
def pose_at(t):
    amp=T['amp'][min(len(T['amp'])-1,int(t*30))]
    f=max([i for i in range(len(I)) if t>=I[i]-0.15]+[0])
    u=t-I[f]; k=ease(u/max(0.5,(I[f+1] if f+1<len(I) else END)-I[f]))
    w=math.sin(t*11)
    if f==0:
        a,s=G['k0']; a.pose(t,amp,brow=0.1,look=0.4*ease((t-0.8)/0.4))
        j=abs(math.sin(t*6)); s.root.location=(0.9+0.25*math.sin(t*3),WY,0.1+0.7*j); s.pose(t,0,arms=(2.2+0.5*w,2.2-0.5*w),tilt=0.2*math.sin(t*6))
        for i,q in enumerate(G['s0']): q.pose(t+i,0,arms=(1.4+w*(1 if i else -1),1.4-w))
        cam_(0,k,-0.1,2.7,12.5-1.0*k)
    elif f in (1,2):
        a,s=G['k1']; a.pose(t,amp if f==1 else 0,brow=0.1,arms=(0.5,0.5))
        v=max(0,t-I[2]); chute=(v%0.9)/0.9 if v<1.6 else 1
        gol=v>1.5
        s.root.location=(30+0.5+(0.25 if not gol else 0),WY,0.1+(abs(math.sin(t*7))*(0.6 if gol else 0.18)))
        s.pose(t,0,arms=(2.6,2.6) if gol else (1.1+0.6*w,1.1-0.6*w)); s.root.rotation_euler=(0,0 if gol else 0.18*math.sin(t*7),0)
        if f==1: bola.location=(30+1.7,WY-0.15,1.3+abs(math.sin(t*5))*0.9)
        elif not gol: p=ease(v/1.5); bola.location=(30+1.7+1.2*p,WY-0.15,1.3+1.6*math.sin(p*3.14)+0.2*p)
        else: bola.location=(30+2.9,WY-0.15,1.5)
        cam_(30,k,0.4,2.4,12.2,38)
    elif f==3:
        prof=G['k2']; s=G['s2']; prof.pose(t,amp,brow=0.15,arms=(0.3,1.8+0.2*w) if u<1.4 else (0.9,0.9))
        s.pose(t,0,arms=(2.5,0.9+0.15*math.sin(t*2)),tilt=0.08*math.sin(t*2)); cam_(60,k,0.5,3.0,12.6)
    elif f==4:
        may,s=G['k3'],G['s3']; may.pose(t,amp,brow=0.1,arms=(1.9+0.3*math.sin(t*4),0.4))
        r=ease((t-I[4]-1.6)/1.5); x=-0.2+3.0*r
        s.root.location=(90+x,WY,0.1+abs(math.sin(t*10))*0.35*(1 if r>0 else 0.1)); s.root.rotation_euler=(0,0.22 if r>0 else 0,0); s.pose(t,0,arms=(1.2+w,1.2-w) if r>0 else (0.9,0.3))
        for i,n in enumerate(notas):
            a=t-I[4]-2.0-i*0.14; n.hide_render=a<0
            if a>=0: n.location=(90+x-1.2-a*0.8,WY-0.1,max(0.15,2.2+1.2*a-3.5*a*a)); n.rotation_euler=(0,a*5+i,0)
        cam_(90,k,0.2,2.7,12.6)
    elif f==5:
        gm,s=G['k4'],G['s4']; gm.pose(t,amp,brow=0.2,arms=(0.5,1.5+0.2*w))
        lk=ease((t-I[5]-1.5)/0.6); s.root.location=(120+0.4+0.55*lk,WY-0.05,0.1); s.root.rotation_euler=(0,0.42*lk+0.08*math.sin(t*9)*lk,0); s.pose(t,0,arms=(1.0,1.0),tilt=0.25*lk)
        lingua.hide_render=lk<0.5; lingua.location.z=-0.05+0.12*math.sin(t*12)
        for i,o in enumerate(vapor):
            a=(t*0.8+i*0.2)%1; o.location=(120-0.35+0.15*math.sin(a*6+i),-0.7,1.95+a*1.1); o.scale=(1-a,)*3
        cam_(120,k,0.1,2.5,12.0)
    elif f in (6,7,8,9,10):
        dad,kk,sd,sk=G['dad'],G['kid'],G['sd'],G['sk']; ox=150
        show(mala,f<9)
        if f in (6,7,8):
            p=ease((t-I[6])/1.6); x=-2.9+1.6*p; dad.root.location=(ox+x,-0.4,abs(math.sin(t*9))*0.08*(1-p)); dad.body.location.z=0.9
            dad.pose(t,amp if f==7 else 0,brow=0.15 if f==7 else 0,arms=(0.1,2.6) if f==7 else (0.1,0.1))
            kk.root.location=(ox+1.7,-0.5,0); kk.body.location.z=0.9; show(kk.legs,True); kk.pose(t,amp if f==6 else 0,look=-0.5,arms=(2.0,0.2) if f==6 else (0.1,0.1))
        else:
            dad.root.location=(ox-1.7,-0.4,-0.65); show(dad.legs,False); dad.pose(t,0,brow=-0.1 if f==9 else 0.2,tilt=-0.12 if f==9 else 0.1,arms=(0.15,0.15) if f==9 else (0.3,1.3))
            p=ease((t-I[9])/1.5); sit=ease((t-I[9]-1.5)/0.5); kx=1.7-1.7*p
            kk.root.location=(ox+kx,-0.5,-0.65*sit+abs(math.sin(t*10))*0.08*(p<1)); show(kk.legs,sit<0.5); kk.pose(t,amp if f==9 else 0,look=-0.4,brow=0.1,tilt=-0.15*sit if f==10 else 0,arms=(0.1,0.1))
        # sombra do pai: caida no chao, depois levanta e abraca
        show(sk.root,False); show(sd.root,f>=8)
        chao=Vector((ox-1.4,-1.9,0.09))
        if f in (8,9):
            sd.root.location=chao; sd.root.rotation_euler=(-math.pi/2,0,-math.pi/2); sd.pose(t,0,arms=(0.2,0.2))
        if f==10:
            up=ease((t-I[10]+0.1)/0.7); hug=ease((t-I[10]-0.6)/0.5)
            sd.root.location=chao.lerp(Vector((ox+0.15,WY-0.05,0.35)),up); sd.root.rotation_euler=(-math.pi/2*(1-up),0,-math.pi/2*(1-up))
            sd.root.scale=(1.3+0.35*hug,0.05,1.3+0.35*hug); sd.pose(t,0,arms=(0.3+0.8*hug,0.3+0.8*hug),tilt=0.18*hug)
        else: sd.root.scale=(1.3,0.05,1.3)
        if f in (8,9): look((ox+0.7-0.5*k,-11.5+0.8*k,6.0),(ox+0.1,-0.8,1.0),40); cam.dof.aperture_fstop=1.6
        elif f==10: cam_(ox,k,0.3,2.6,11.5-1.2*k,40)
        else: cam_(ox,k,-0.2,2.4,12.0)
    else:
        d2,k2,s1,s2=G['fim']; down=f==11
        d2.pose(t,0,brow=0.2,arms=(0.2,0.2) if f==11 else (0.2,2.4+0.3*w),tilt=0.1*math.sin(t))
        k2.pose(t,amp,brow=0.15,arms=(0.2,2.5+0.3*w) if f==12 else (0.3,0.3),look=-0.3 if f==11 else 0)
        h=ease((t-I[12])/0.8)
        s1.root.location=(180-0.6,WY,0.1+0.5*(1-h)); s1.root.rotation_euler=(0,(1-h)*math.pi/2,0); s1.pose(t,0,arms=(0.2,2.5+0.4*w) if h>0.9 else (0.2,0.2))
        s2.root.location=(180+1.9,WY,0.1+abs(math.sin(t*7))*0.4*h); s2.pose(t,0,arms=(2.4+0.4*w,2.4-0.4*w) if f==12 else (0.4,0.4))
        cam_(180,k,0.0,2.8,13.0-1.5*(1-k) if f==12 else 12.0,38)
S.render.engine='CYCLES'; c=S.cycles; c.samples=int(os.environ.get('SPP',20)); c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=0.04
c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2
S.render.resolution_x=int(os.environ.get('RX',720)); S.render.resolution_y=S.render.resolution_x*16//9
S.render.use_persistent_data=True
S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.view_settings.exposure=-0.05
S.render.image_settings.file_format='PNG'
fr=[int(a) for a in sys.argv[2].split(',')] if ',' in sys.argv[2] else range(int(sys.argv[2]),min(int(sys.argv[3]),int(END*FPS)))
for f in fr:
    p=f'{OUT}/{f:04d}.png'
    if os.path.exists(p): continue
    pose_at(f/FPS); S.render.filepath=p; bpy.ops.render.render(write_still=True)
print('END',END,int(END*FPS))
