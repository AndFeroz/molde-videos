# formato B (corrida de bolinhas originais). uso: python3 corrida.py out_dir 0 9999 | f1,f2,...
import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Matrix
import corrida_sim as C
random.seed(5); OUT=sys.argv[1]; FPS=24; SEED=863
F,EV=C.sim(SEED); HW=C.HW; L=C.L; R=C.R; NF=int(39.6*FPS)
CORES=[(232,45,55),(35,115,240),(45,190,80),(255,200,20),(245,80,175)]
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def lin(c): return tuple(((x/255)/12.92 if x/255<=0.04045 else (((x/255)+0.055)/1.055)**2.4) for x in c)+(1,)
M={}
def mat(c,rough=0.55):
    if (c,rough) not in M:
        m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=rough; M[(c,rough)]=m
    return M[(c,rough)]
ME={}
def mesh(kind,c,rough=0.55):
    k=(kind,c,rough)
    if k not in ME:
        me=bpy.data.meshes.new(kind); bm=bmesh.new()
        if kind=='ball': bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
        elif kind=='cube':
            bmesh.ops.create_cube(bm,size=1); bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=0.07,segments=2,affect='EDGES')
        elif kind=='cyl': bmesh.ops.create_cone(bm,cap_ends=True,segments=20,radius1=1,radius2=1,depth=1)
        else: bmesh.ops.create_cone(bm,cap_ends=True,segments=14,radius1=1,radius2=0,depth=1)
        for f in bm.faces: f.smooth = kind=='ball'
        bm.to_mesh(me); bm.free(); me.materials.append(mat(c,rough)); ME[k]=me
    return ME[k]
def obj(kind,c,loc,sc,par=None,rz=0,rough=0.55):
    o=bpy.data.objects.new(kind,mesh(kind,c,rough)); S.collection.objects.link(o); o.location=loc; o.scale=sc; o.rotation_euler=(0,0,rz); o.parent=par; return o
def empty(loc=(0,0,0),par=None):
    o=bpy.data.objects.new('e',None); S.collection.objects.link(o); o.location=loc; o.parent=par; return o
def frame(s):
    p=Vector(C.centro(s)); t=Vector(C.centro(s+0.5))-Vector(C.centro(s-0.5)); t.normalize()
    r=Vector((t.y,-t.x,0)).normalized(); return p,t,r
def P(s,u,h=0): p,t,r=frame(s); return p+r*u+Vector((0,0,h))
def yaw(s): p,t,r=frame(s); return math.atan2(t.y,t.x)
def strip(us,zs,c,s0=-10,s1=L+26,step=1.0,every=None,c2=None):
    V=[];Fa=[];mi=[];n=len(us); i=0; s=s0
    while s<=s1:
        for u,z in zip(us,zs): V.append(P(s,u,z))
        if i:
            for j in range(n-1):
                a=(i-1)*n+j; Fa.append((a,a+1,a+n+1,a+n)); mi.append(1 if every and (int(s/every)%2) else 0)
        i+=1; s+=step
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],Fa); me.materials.append(mat(c,0.7)); me.materials.append(mat(c2 or c,0.7))
    me.polygons.foreach_set('material_index',mi); o=bpy.data.objects.new('t',me); S.collection.objects.link(o)
# pista, muretas e morro
strip((-HW,HW),(0,0),(120,205,245),every=4,c2=(95,180,235))
for sg in (-1,1):
    strip((sg*HW,sg*(HW+0.0),sg*(HW+0.45),sg*(HW+0.45)),(0,0.75,0.75,-0.1),(232,60,70),every=2,c2=(250,250,245))
    strip((sg*(HW+0.45),sg*6,sg*22,sg*90),(-0.1,-0.5,-3,-30),(105,190,70),step=2.0,every=14,c2=(118,200,76))
# arvores, flores, pedras, torcida
def arvore(p,k):
    obj('cyl',(135,88,52),p+Vector((0,0,0.9*k)),(0.22*k,0.22*k,1.9*k))
    if random.random()<0.55:
        for dz,r in ((1.9,1.3),(2.8,1.0),(3.6,0.65)): obj('cone',(40,140,75),p+Vector((0,0,dz*k)),(r*k,r*k,1.5*k))
    else:
        c=random.choice([(80,180,70),(115,200,75),(255,150,175),(255,170,60)])
        for dx,dz,r in ((0,2.3,1.1),(-0.7,1.9,0.75),(0.7,2.0,0.8),(0.1,3.1,0.7)): obj('ball',c,p+Vector((dx*k,0,dz*k)),(r*k,)*3)
def chao(s,u): 
    a=abs(u); z=-0.1 if a<=HW+0.45 else (-0.1-0.4*(a-HW-0.45)/(6-HW-0.45) if a<6 else (-0.5-2.5*(a-6)/16 if a<22 else -3-27*(a-22)/68))
    return P(s,u,z)
def olhos(par,x,y,z,k):
    for sg in (-1,1):
        obj('ball',(255,255,255),(x,sg*y,z),(k*0.6,k,k*1.15),par,rough=0.3); obj('ball',(20,20,28),(x+k*0.5,sg*y*0.9,z),(k*0.3,k*0.52,k*0.62),par,rough=0.15)
        obj('ball',(255,255,255),(x+k*0.78,sg*y*0.9+0.03,z+k*0.28),(k*0.1,)*3,par)
FAS=[]
def fa(s,u):
    e=empty(chao(s,u)); e.rotation_euler=(0,0,yaw(s)+(math.pi/2 if u>0 else -math.pi/2))
    c=random.choice([(255,140,50),(160,90,220),(40,200,200),(240,240,235),(255,110,110),(150,220,80)]); k=random.uniform(0.45,0.65)
    b=empty((0,0,k),e); obj('ball',c,(0,0,0),(k,k,k),b); olhos(b,k*0.82,k*0.36,k*0.22,k*0.24)
    obj('ball',(90,20,35),(k*0.93,0,-k*0.22),(k*0.12,k*0.28,k*0.2),b)
    if random.random()<0.4:
        obj('cyl',(90,70,60),(0,k*1.05,k*0.7),(0.05,0.05,k*2.4),b); obj('cube',random.choice(CORES),(0,k*1.05+0.4,k*1.75),(0.06,0.8,0.5),b)
    FAS.append((b,k,random.random()*6,s))
s=-8
while s<L+28:
    for sg in (-1,1):
        for _ in range(2): fa(s+random.random()*2.5, sg*random.uniform(3.9,6.2))
        arvore(chao(s+random.random()*4, sg*random.uniform(7.2,11)), random.uniform(0.8,1.3))
        arvore(chao(s+random.random()*4, sg*random.uniform(12,30)), random.uniform(1.2,2.0))
        for _ in range(4): obj('ball',random.choice([(255,120,160),(255,230,90),(255,255,255),(190,130,255)]),chao(s+random.random()*4,sg*random.uniform(3.3,8)),(0.16,0.16,0.12))
        if random.random()<0.4: obj('ball',(150,150,160),chao(s+random.random()*4,sg*random.uniform(6,14)),(1.0,0.8,0.6))
    s+=4.0
# casas e moinhos ao longe
for s in range(20,int(L),38):
    sg=random.choice((-1,1)); p=chao(s,sg*17); c=random.choice([(255,170,120),(120,190,230),(255,222,130),(190,160,230)])
    obj('cube',c,p+Vector((0,0,1.8)),(3.6,3.6,3.6),rz=yaw(s)); obj('cone',(190,75,70),p+Vector((0,0,4.7)),(3.2,3.2,2.2),rz=yaw(s))
for i in range(60):
    y=random.uniform(-20,420); x=random.choice((-1,1))*random.uniform(70,130); h=random.uniform(30,70)
    obj('cone',(110,150,190),(x,y,h/2-35),(h*0.7,h*0.7,h)); obj('cone',(245,248,255),(x,y,h-35-h*0.125),(h*0.18,h*0.18,h*0.26))
for i in range(45):
    y=random.uniform(0,500); p=Vector((random.uniform(-90,90),y,random.uniform(68,95)-y*0.14))
    for dx,dz,r in ((0,0,1),(1.0,-0.2,0.7),(-1.0,-0.25,0.65),(0.4,0.45,0.7)): obj('ball',(255,255,255),p+Vector((dx*4,0,dz*4)),(r*4,r*2.5,r*3),rough=1)
# arcos, faixas
ARCOS=[]
def arco(s,txt,c,xad=False):
    antes=set(S.collection.objects)
    for sg in (-1,1): obj('cyl',c,P(s,sg*(HW+0.7),2.4),(0.28,0.28,5.0)); obj('ball',(255,210,50),P(s,sg*(HW+0.7),5.1),(0.45,)*3)
    y=yaw(s)
    if xad:
        for i in range(12):
            for j in range(3): obj('cube',(25,25,30) if (i+j)%2 else (250,250,250),P(s,-HW-0.4+(i+0.5)*(2*HW+0.8)/12,3.6+j*0.52),(0.15,0.55,0.52),rz=y)
    else: obj('cube',c,P(s,0,4.4),(0.2,2*HW+1.4,1.1),rz=y)
    cu=bpy.data.curves.new('t','FONT'); cu.body=txt; cu.size=0.85; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=0.03; cu.materials.append(mat((255,255,255) if not xad else (255,215,30)))
    o=bpy.data.objects.new('t',cu); S.collection.objects.link(o); o.location=P(s,0,4.4 if not xad else 5.7)+frame(s)[1]*0.18; o.rotation_euler=(math.pi/2,0,y+math.pi/2)
    ARCOS.append((s,[x for x in S.collection.objects if x not in antes]))
arco(-1.0,'START',(60,80,200)); arco(L,'FINISH',(40,40,50),True)
for s,n in ((62,'GO GO GO'),(162,'HOLD ON!'),(262,'HALFWAY+'),(357,'ALMOST!')): arco(s,n,random.choice([(150,80,210),(240,130,30),(30,160,150)]))
# obstaculos
for s,u in C.PINOS:
    obj('cyl',(250,245,235),P(s,u,0.45),(0.26,0.26,0.9)); obj('ball',(235,50,60),P(s,u,0.95),(0.42,0.42,0.28))
BARS=[]
for s,br,w in C.BARRAS:
    e=empty(P(s,0,0)); obj('cyl',(60,60,75),(0,0,0.6),(0.3,0.3,1.2),e); obj('cube',(255,140,20),(0,0,0.62),(2*br,0.34,0.5),e)
    for sg in (-1,1): obj('ball',(255,200,30),(sg*br,0,0.62),(0.36,)*3,e)
    BARS.append((e,s,w))
for s,u in C.BOOST:
    p,t,r=frame(s); q=t.to_track_quat('X','Z')
    for i in range(3):
        for sg in (-1,1):
            o=obj('cube',(255,225,30),P(s-0.9+i*0.8,u+sg*0.35,0.04),(0.28,0.9,0.05)); o.rotation_euler=(q@Matrix.Rotation(sg*0.75,3,'Z').to_quaternion()).to_euler()
for s,u in C.LAMA:
    for ds,du,k in ((0,0,1.3),(0.8,0.4,0.8),(-0.9,-0.3,0.9)): o=obj('ball',(110,70,40),P(s+ds,u+du,0.0),(k,k,0.06),rough=0.25)
# corredores
B=[]
for i,c in enumerate(CORES):
    e=empty(); b=empty(par=e); obj('ball',c,(0,0,0),(R,R,R),b,rough=0.25)
    olhos(b,R*0.80,R*0.40,R*0.30,R*0.30)
    boca=obj('ball',(80,15,30),(R*0.93,0,-R*0.22),(R*0.16,R*0.34,R*0.16),b)
    br=[obj('cube',(40,25,25),(R*0.86,sg*R*0.40,R*0.70),(0.07,0.3,0.08),b) for sg in (-1,1)]
    B.append((e,b,boca,br))
# luz, ceu, camera
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree
tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],rp.inputs[0])
rp.color_ramp.elements[0].color=lin((200,235,255)); rp.color_ramp.elements[1].position=0.5; rp.color_ramp.elements[1].color=lin((60,140,235))
bg=nt.nodes['Background']; nt.links.new(rp.outputs[0],bg.inputs['Color']); bg.inputs['Strength'].default_value=0.85
su=bpy.data.lights.new('s','SUN'); su.energy=3.2; su.angle=math.radians(8); su.color=(1,0.93,0.82)
so=bpy.data.objects.new('s',su); S.collection.objects.link(so); so.rotation_euler=(math.radians(45),math.radians(-30),0)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.lens=30
def at(f,i): return F[min(f,len(F)-1)][i]
# foco: lider, com cortes no PINK (indice 4) quando a narracao fala dele
FOCO=[]; fs=None
for f in range(NF):
    t=f/FPS; lid=max(at(f,i)[0] for i in range(5)); alvo=min(lid,L)
    if 14.4<=t<18.3 or 31.0<=t<33.6: alvo=at(f,4)[0]
    fs=alvo if fs is None else fs+(alvo-fs)*0.22
    if fs<alvo-7 and not (14.4<=t<19.5): fs=alvo-7
    FOCO.append(min(fs,L))
def pose(f):
    t=f/FPS; bat={i for g,e,i in EV if e in ('bate','toc') and 0<=f-g<10}; win=next(i for g,e,i in EV if e=='fim'); tw=next(g for g,e,i in EV if e=='fim')
    for i,(e,b,boca,br) in enumerate(B):
        s,u=at(f,i); vel=(at(f+1,i)[0]-at(max(f-1,0),i)[0])*12
        hop=abs(math.sin(t*9+i*1.7))*0.12*min(1,vel/8)
        if i==win and f>tw: hop=abs(math.sin(t*6))*1.1
        e.location=P(s,u,R+hop); e.rotation_euler=(0,0,yaw(s))
        k=0.16*abs(math.sin(t*9+i*1.7)) if vel>3 else 0
        b.scale=(1+0.05*k,1-0.4*k*0.3,1+0.3*(0.08-k)); b.rotation_euler=(math.sin(t*4+i)*0.12,0,0)
        oo=i in bat; feliz=i==win and f>tw
        boca.scale=(R*0.16,R*(0.22 if oo else 0.38),R*(0.34 if oo else 0.2 if feliz else 0.13))
        for sg,x in zip((-1,1),br): x.rotation_euler=((-0.4 if oo else 0.28)*sg*(0 if feliz else 1),0,0)
    for e,s,wv in BARS:
        p,tg,r=frame(s); a=wv*t; d=tg*math.cos(a)+r*math.sin(a); e.rotation_euler=d.to_track_quat('X','Z').to_euler()
    fs=FOCO[f]
    for b,k,ph,s in FAS: b.location.z=k+abs(math.sin(t*(7 if f>tw else 4)+ph))*(0.7 if f>tw else 0.25) if abs(s-fs)<45 else k
    side=math.sin(t*0.23+0.6)*2.2
    ahead=8.6; up=5.6
    if t>=tw/FPS+0.4: k=min(1,(t-tw/FPS-0.4)/1.2); ws=at(f,win)[0]; fs=fs+(ws-fs)*k; ahead=8.6-2*k; up=5.6-2.4*k
    au=side*0.15
    if t>=tw/FPS+0.4: au=au+(at(f,win)[1]-au)*k; side=side+(at(f,win)[1]-side)*k
    pos=P(fs+ahead,side,up); alvo=P(fs-3.5*(1-k if t>=tw/FPS+0.4 else 1),au,0.2)
    for sa,os_ in ARCOS:
        h=sa-6<fs+ahead<sa+3.5
        for o in os_: o.hide_render=h
    co.location=pos; co.rotation_euler=(alvo-pos).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES'; c=S.cycles; c.samples=int(os.environ.get('SPP',6)); c.use_denoising=True
c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=2
S.render.resolution_x=int(os.environ.get('RX',432)); S.render.resolution_y=S.render.resolution_x*16//9
S.render.use_persistent_data=True; S.view_settings.view_transform='Standard'; S.view_settings.exposure=-0.05
fr=[int(a) for a in sys.argv[2].split(',')] if ',' in sys.argv[2] else range(int(sys.argv[2]),min(int(sys.argv[3]),NF))
for f in fr:
    p=f'{OUT}/{f:04d}.png'
    if os.path.exists(p): continue
    pose(f); S.render.filepath=p; bpy.ops.render.render(write_still=True)
