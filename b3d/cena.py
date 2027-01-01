# blender (pip bpy): cidade blocuda 3D, historia "mentira". uso: python3 cena.py out_dir f0 f1 [passo]
import bpy, math, sys, json, os, random
from mathutils import Vector
random.seed(3)
OUT=sys.argv[1]; FPS=24
T=json.load(open(os.path.join(os.path.dirname(__file__),'../blocos/historias/mentira-en/tempos.json')))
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
# chao
box(80,40,0.2,(120,195,90),(0,18,-0.2),bev=0)
box(40,5,0.2,(196,190,182),(0,0.6,-0.1),bev=0.02)
for i in range(-20,21): box(0.04,5,0.01,(165,160,155),(i*1.2,0.6,0.005),bev=0)
box(40,0.3,0.24,(225,222,215),(0,-1.95,-0.09),bev=0.06)
box(40,14,0.2,(78,80,92),(0,-9,-0.2),bev=0)
for i in range(-10,11): box(1.1,0.22,0.02,(255,215,80),(i*2.2,-4.6,-0.09),bev=0)
# casas
X=-13.5
for w,h,c,r,n in ((3.6,4.2,(255,170,120),(190,75,70),None),(3.4,5.6,(120,190,230),(60,90,160),'BAKERY'),(3.8,3.8,(255,222,130),(200,110,50),None),(4.4,4.4,(236,120,110),(120,55,75),'SCHOOL'),(3.2,6.4,(190,160,230),(100,70,150),None),(3.6,4.0,(150,220,180),(60,130,110),'TOYS'),(3.4,5.2,(255,180,200),(180,70,120),None)):
    casa(X+w/2,4.6,w,h,c,r,n); X+=w+0.4
for x in (-9,-3.6,3.4,8.8): poste(x,2.2)
for x,y,s in ((-6.2,2.5,0.9),(6.1,2.4,1.0),(-14,3,1.2),(14,3,1.2)): arvore(x,y,s)
for x in range(-18,19,5): arvore(x+random.random(),11+random.random()*3,2.2)
for x,y,z,s in ((-10,30,14,2.4),(7,32,17,2.0),(0,34,12,1.5),(16,30,10,2.0),(-2,36,21,2.2)):
    for dx,dz,r in ((0,0,1),(1.0,-0.15,0.7),(-1.0,-0.2,0.65),(0.4,0.45,0.7)): ball(r*s,(255,255,255),(x+dx*s,y,z+dz*s),sc=(1,0.5,0.8),rough=1)
# props
cyl(0.22,0.55,(225,60,55),(2.5,1.0,0.28)); ball(0.22,(225,60,55),(2.5,1.0,0.56))
box(0.7,0.6,0.9,(45,90,200),(-2.5,1.2,0.6),bev=0.22); box(0.4,0.04,0.07,W,(-2.5,0.89,0.82),bev=0.01); text('MAIL',0.18,W,(-2.5,0.88,0.55))
for i in range(14): ball(0.05+random.random()*0.04,random.choice([(255,120,160),(255,230,90),(255,255,255)]),(random.uniform(-7,7),random.uniform(2.3,2.9),0.1))
# personagens
kid=Boneco((45,130,235),(40,55,110),(95,55,30),'★')
mom=Boneco((240,80,150),(120,80,170),(60,30,20))
mom.root.scale=(0.8,0.8,0.8); mom.root.location=(1.75,0.3,0)
box(0.5,0.5,0.45,(60,30,20),(0,0.35,1.25),mom.head,0.2)
# escova e cachorro
brush=empty((0,0,-0.95),kid.arms[1]); box(0.1,0.1,0.8,(60,210,190),(0,-0.22,0.2),brush,0.03); box(0.14,0.16,0.22,W,(0,-0.22,0.68),brush,0.03)
dog=empty((1.35,-0.6,0))
box(0.95,0.5,0.5,(205,140,70),(0,0,0.5),dog,0.18); 
for x in (-0.33,0.33):
    for y in (-0.15,0.15): box(0.18,0.18,0.35,(205,140,70),(x,y,0.17),dog,0.06)
dh=empty((-0.5,-0.15,0.95),dog); box(0.62,0.55,0.55,(220,158,85),(0,0,0),dh,0.2); box(0.32,0.3,0.24,(245,215,170),(0,-0.3,-0.1),dh,0.1); ball(0.07,K,(0,-0.47,-0.04),dh)
for x in (-0.15,0.15): ball(0.06,K,(x,-0.28,0.08),dh)
for x in (-0.36,0.36): box(0.16,0.25,0.42,(130,80,45),(x,0.02,0.05),dh,0.07)
paper=box(0.42,0.04,0.34,W,(0,-0.5,-0.28),dh,0.01,rot=(0,0.3,0)); text('A+',0.18,(220,40,40),(0,-0.04,0),paper,0.005)
def show(o,v):
    o.hide_render=not v
    for c in o.children: show(c,v)
# escola: a cabeca sai do telhado
sch=empty((0,16,-40))  # conjunto separado para o plano final
base=(0,-30,0)
# ---- plano final: telhado da escola (montado longe, em y=-40 deslocado em x)
OX=60
def B(*a,**k): return box(*a,**k)
box(30,30,0.2,(120,195,90),(OX,5,-0.2),bev=0)
casa(OX,1.6,6.4,4.6,(236,120,110),(120,55,75),'SCHOOL')
for x,y in ((-5.5,1),(5.5,1),(-7,5),(7,5)): arvore(OX+x,y,1.4)
for x,y,z,s in ((-9,30,13,2.4),(6,30,17,2.0),(12,30,9,1.6),(-2,32,22,2)):
    for dx,dz,r in ((0,0,1),(1.0,-0.15,0.7),(-1.0,-0.2,0.65),(0.4,0.45,0.7)): ball(r*s,(255,255,255),(OX+x+dx*s,y,z+dz*s),sc=(1,0.5,0.8),rough=1)
kid2=Boneco((45,130,235),(40,55,110),(95,55,30),'★'); kid2.root.location=(OX,0.6,0); kid2.root.scale=(1.25,1.25,1.25)
tiles=[box(random.uniform(.3,.6),random.uniform(.3,.6),0.14,(120,55,75),(OX,0,0),bev=0.04) for i in range(16)]
vel=[(random.uniform(-2.4,2.4),random.uniform(-2.2,0.3),random.uniform(1.5,5),random.uniform(-4,4)) for i in range(16)]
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
TB=at('i'); TD=at('i',3); TS=at('by'); END=at('the',3)-0.05
def pose_at(t):
    amp=T['amp'][min(len(T['amp'])-1,int(t*30))]
    h=pop(t,-0.12,0.5)+pop(t,at('grow'))+pop(t,at('grew'))+pop(t,at('grew',2))+pop(t,at('grew',2)+0.3)
    kid.grow(h); mom.grow(0)
    H=kid.body.location.z
    surpresa = any(0<=t-x<0.8 for x in (at('grow'),at('grew'),at('grew',2)))
    kid.pose(t,amp,look=0,brow=-0.3 if surpresa else 0.05,arms=(1.9,1.9) if surpresa else ((0.15,2.3) if TB<=t<at('grew') else (0.15,0.15)))
    mom.pose(t+1,0,look=-0.5,brow=0.25 if t>TB else 0,arms=(0.1,0.1),tilt=-0.08)
    show(brush,TB<=t<TD); show(dog,TD<=t<TS); show(mom.root,t<TD)
    dh.rotation_euler=(0,0.15*math.sin(t*9),0)
    u=t
    if t<TB:   # gancho: rosto grande, cresce e a camera sobe junto
        a=ease((t-0.25)/0.6); b=ease((t-at('grow')+0.15)/0.6)
        d=9.2-4.4*a+3.6*b; zz=(H*0.5+1.25)*(1-a)+(H+1.3)*a-0.9*b
        look((0.5+0.6*(1-a),-d,zz-0.4),(0.5*(1-a)+0.15*b,0,zz),45)
    elif t<at('i',2):
        look((-2.4+0.3*(u-TB),-7.4,2.6),(0.6,0,1.7),45)
    elif t<TD:
        d=ease((t-at('i',2))/1.5); look((1.6,-6.6-1.2*d,1.6),(0.3,0,2.1),42)
    elif t<at('i',4):
        look((2.6-0.35*(t-TD),-6.8,1.9),(0.4,-0.2,1.5),42)
    elif t<TS:
        d=ease((t-at('i',4))/.5); z=1.0+H*0.75
        look((-1.0,-8.4-2*d,1.1),(0.2,0,z),34)
    else:
        g=ease((t-TS)/(at('roof')-TS))
        hh=(0.4+3.1*pop(t,at('head')-0.1,0.9))
        kid2.grow(hh/1.0); kid2.pose(t,amp,brow=-0.25,arms=(0.5+0.2*math.sin(t*5),0.5-0.2*math.sin(t*5)))
        t0=at('head')+0.25
        for i,o in enumerate(tiles):
            vx,vy,vz,vr=vel[i]; a=t-t0
            o.hide_render=a<0
            if a>=0: o.location=(OX+vx*a+vx*0.3,0.3+vy*a,5.0+vz*a-4.9*a*a); o.rotation_euler=(vr*a,vr*a*0.7,0)
        k=ease((t-TS)/2.2); look((OX+4.5-3.0*k,-16+2.0*k,3.2+1.6*k),(OX,0.6,3.9+1.2*k),42)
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
