"""Build the Pripyat assets. Run using Blender 5.2 --background --factory-startup --python tools/zone_models.py.
Pass -- DIRECTORY to save an editable .blend and an exchange GLB outside the game.
The runtime uses indexed millimetre positions and flat material slots instead of a general scene loader.
"""
import base64, json, math, sys, struct, random
from pathlib import Path
import bpy
from mathutils import Vector
from math import sin, cos, pi, tau

root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
slots=[]
def material(name,col,mode=0,metal=0,rough=.65):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    v=tuple((a/255)**2.2 for a in bytes.fromhex(col))+(1,)
    m.diffuse_color=v
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=v
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    m['slot']=len(mats)
    mats[name]=m
    slots.append(['#'+col,mode])
    return name

black=material('Seal','181e1c')
iron=material('Iron','343b3c',0,.6)
chrome=material('Nickel','a3aba2',0,.68,.33)
rust=material('Oxide','9d5838',9,.25)
red=material('Primer','9e3821',0,.26)
steel=material('Rail','80776a',9,.4)
ivory=material('Enamel','e5d4ac',15,.3)
paint=material('Ochre','e6ac3c',15,.3)
yellow=material('Canary','ffc63e',0,.34)
glass=material('Glass','354d53',6,.35,.2)
dark=material('Shade','14252b',0,.4)
tire=material('Tire','212326')
light=material('Headlight','ffefba',5)
clay=material('Brake','d93220')
cement=material('Concrete','9e9480',1)
ancient=material('Verdigris','47605e',9,.2)
taint=material('Drip','a06734')
faded=material('Porcelain','c0baa5')
# Right-handed game coordinates, metres. Blender Z points up.
def vec(p):return (p[0],-p[2],p[1])
class Part:
    def __init__(self,title):
        self.title=title
        self.v=[];self.faces=[];self.ids=[];self.indices={}
    def point(self,p):
        p=tuple(round(float(x),5) for x in p)
        if p not in self.indices:
            self.indices[p]=len(self.v); self.v.append(vec(p))
        return self.indices[p]
    def face(self,ps,c):
        self.faces.append(tuple(self.point(p) for p in ps))
        self.ids.append(mats[c]['slot'])
    def extrude(self,p1,p2,c,caps=True):
        n=len(p1)
        for i in range(n): self.face([p1[i-1],p1[i],p2[i],p2[i-1]],c)
        if caps:
            for i in range(1,n-1):
                self.face([p1[0],p1[i+1],p1[i]],c)
                self.face([p2[0],p2[i],p2[i+1]],c)
    def box(self,x,y,z,w,h,d,c,bevel=0):
        a,b=w/2,d/2;r=bevel
        ps=([(-a,b),(a,b),(a,-b),(-a,-b)] if not r else
            [(-a+r,b),(a-r,b),(a,b-r),(a,-b+r),(a-r,-b),(-a+r,-b),(-a,-b+r),(-a,b-r)])
        self.extrude(*[[(x+u,y+t*h/2,z+v) for u,v in ps] for t in (-1,1)],c)
    def shaft(self,p,q,r,c,k=6,r2=None,caps=True):
        p,q=Vector(p),Vector(q);d=(q-p).normalized()
        a=d.orthogonal().normalized();b=d.cross(a)
        def ring(o,r):return [o+r*(a*cos(i*tau/k)+b*sin(i*tau/k)) for i in range(k)]
        self.extrude(ring(p,r),ring(q,r if r2 is None else r2),c,caps)
    def finish(self):
        mesh=bpy.data.meshes.new(self.title)
        mesh.from_pydata(self.v,[],self.faces);mesh.update()
        for m in mats.values():mesh.materials.append(m)
        for f,i in zip(mesh.polygons,self.ids):f.material_index=i
        assert not mesh.validate(),self.title
        o=bpy.data.objects.new(self.title,mesh);bpy.context.collection.objects.link(o)
        return o

# Twin truss rings and a suspended open gondola. One sector is reused 24 times.
H=18.6
base=Part('Footings')
b=base.box;t=base.shaft
for s in (-1,1):
    for k in (-1,1):
        x,z=6.9*s,3.38*k
        b(x,.43,z,1.8,.86,1.98,cement,.15)
        b(x,.91,z,1.42,.14,1.55,iron)
        t((x,.94,z),(0,H,1.7*k),.47,ancient,8,.28)
        for j in (.07,.55,.82):
            t((x*(1-j),.94+j*(H-.94),z*(1-j)+1.7*k*j),(x*(.99-j),.94+(j+.01)*(H-.94),z*(.99-j)+1.7*k*(j+.01)),.51-.18*j,rust,8)
    t((s*6.9,.94,-3.38),(s*6.9,.94,3.38),.21,iron)
    t((-3.9,8.52,s*2.7),(3.9,8.52,s*2.7),.12,ancient)
    t((-3.9,8.52,s*2.7),(0,H,s*1.7),.065,steel)
    t((0,H,1.6*s),(0,H,2.4*s),1.1,rust,16,.91)
    t((0,H,2.4*s),(0,H,2.53*s),.64,paint,12)
t((0,H,-2.16),(0,H,2.16),.58,iron,14)
sector=Part('Truss_15deg')
t=sector.shaft
def pt(j,r,z):return (r*sin(j*tau/24),r*cos(j*tau/24),z)
for s in (-1,1):
    for radius,width,c in [(15.68,.17,rust),(14.59,.094,steel),(6,.082,red)]:
        t(pt(0,radius,s),pt(1,radius,s),width,c,5,caps=False)
    for i in range(4):
        t(pt(i/4,15.68 if i%2 else 14.59,s),pt((i+1)/4,14.59 if i%2 else 15.68,s),.046,steel,4,caps=False)
    t(pt(0,.6,s*.62),pt(0,15.68,s),.112,ancient,5,caps=False)
    t(pt(0,6,s),pt(1,14.6,s),.044,rust,4,caps=False)
    t(pt(1,6,s),pt(0,14.6,s),.035,steel,4,caps=False)
t(pt(0,15.68,-1.62),pt(0,15.68,1.62),.135,rust)
t(pt(0,15.68,-1),pt(1,15.68,1),.072,ancient,4,caps=False)
car=Part('Gondola')
t=car.shaft;b=car.box
t((0,-2.27,0),(0,-1.41,0),.82,paint,10,1.03)
t((0,-2.32,0),(0,-2.17,0),.74,rust,10,.89)
t((0,-1.52,0),(0,-1.39,0),1.06,yellow,10)
t((0,-1.38,0),(0,-1.32,0),.845,iron,10)
for s in (-1,1):
    t((0,0,s*.94),(0,-1.51,s*.94),.077,steel,4)
    t((0,0,s*.94),(.75*s,-1.51,s*.51),.045,rust,4)
    b(0,-1.14,s*.54,1.15,.42,.13,taint)
    b(0,-1.29,s*.36,1.15,.12,.43,red)
    for j in (-1,1): t((.58*s,-1.44,.57*j),(.58*s,-.94,.57*j),.045,iron,4)
    t((.58*s,-.94,-.57),(.58*s,-.94,.57),.048,yellow,4)

# Abandoned regional bus with split windscreen, clinker panels and wheel hubs.
bus=Part('Last_service')
b=bus.box;t=bus.shaft
b(0,.45,0,2.5,.51,7.99,iron,.2)
b(0,1.13,0,2.76,.99,8.37,paint,.21)
b(0,2.2,0,2.68,1.24,8.265,dark,.24)
b(0,2.871,0,2.785,.25,8.36,ivory,.23)
b(0,3.037,0,2.54,.1,8.11,faded,.31)
b(0,3.127,1.7,1.13,.14,1.58,iron,.08)
b(0,3.197,1.7,1.18,.042,1.64,steel,.14)
b(0,1.59,0,2.806,.093,8.437,ivory,.21)
b(0,1.312,0,2.777,.161,8.39,red,.21)
b(0,.604,0,2.796,.19,8.39,rust,.21)
b(0,.47,0,2.77,.079,8.34,iron,.18)
rng=random.Random(86)
for s in (-1,1):
    sign=4.14*s
    for a in (-1,1):
        b(.595*a,2.194,sign,1.121,1.014,.055,glass,.021)
        b(.58*a,2.19,sign+.04*s,.033,1.142,.022,iron)
        t((a*.28,1.68,4.198*s),(a*.85,2.114,4.198*s),.019,black,4)
        t((a*.57,1.93,4.215*s),(a*1.04,2.34,4.215*s),.026,iron,4)
        t((a*.983,.971,4.164*s),(a*.983,.971,4.227*s),.184,iron,10)
        t((a*.983,.971,4.226*s),(a*.983,.971,4.242*s),.126,light if s<0 else clay,10)
        b(a*1.068,2.873,4.17*s,.102,.069,.036,clay)
    b(0,2.87,4.192*s,1.042,.206,.051,black)
    b(0,2.865,4.225*s,.94,.16,.021,dark)
    # Enamel route plate with two large numerals and light route bars.
    for sign_x in (-1,1):
        b(sign_x*.297,2.868,4.24*s,.25,.018,.009,ivory)
    for number in (-1,1):
        cx=s*number*.071
        for cy in (-.058,0,.058):
            b(cx,2.868+cy,4.24*s,.089,.014,.009,ivory)
        b(cx-.042*s,2.868,4.24*s,.013,.124,.009,ivory)
        b(cx+.042*s,2.868-(.028 if number==1 else 0),4.24*s,.013,.064 if number==1 else .126,.009,ivory)
    b(0,.518,4.19*s,2.682,.197,.139,iron,.053)
    b(0,.512,4.262*s,.53,.136,.013,faded)
    b(0,.985,4.196*s,1.46,.394,.033,black)
    for i in range(5): b(0,.827+i*.077,4.22*s,1.406,.031,.027,chrome)
    for k in range(7):
        z=(k-3)*1.066
        if s==1 and k in (0,5):
            b(1.386,1.665,z, .039,2.32,1.038,black)
            for a in (-1,1):
                b(1.408,1.651,z+a*.249,.042,2.218,.453,faded)
                b(1.434,2.076,z+a*.249,.021,1.107,.354,glass)
                b(1.436,.956,z+a*.249,.021,.43,.294,iron)
            continue
        b(s*1.345,2.204,z,.045,1.085,1.043,ivory)
        b(s*1.373,2.209,z,.035,1.004,.979,black)
        b(s*1.393,2.209,z,.015,.94,.913,glass if (k+2*s)%4 else dark)
        b(s*1.409,2.465,z,.026,.041,.938,chrome)
        b(s*1.41,2.594,z,.022,.24,.046,steel)
        if k not in (1,5):
            b(s*1.393,.935,z,.021,.423,1.024,taint)
            b(s*1.408,.938,z,.016,.382,.983,paint)
            b(s*1.421,1.091,z,.012,.026,.153,iron)
        for i in range(4):
            h=rng.uniform(.09,.54)
            b(s*1.395,1.546-h*.5,z+rng.uniform(-.45,.45),.013,h,rng.uniform(.015,.056),taint)
    for z in (-2.23,2.34):
        for start,end,r,color,n in [(1.135,1.412,.593,tire,16),(1.408,1.432,.395,iron,16),(1.432,1.449,.289,steel,12),(1.449,1.48,.167,iron,8)]:
            t((s*start,.566,z),(s*end,.566,z),r,color,n)
        for j in range(6):
            y=.566+sin(j*pi/3)*.226;v=z+cos(j*pi/3)*.226
            t((s*1.444,y,v),(s*1.469,y,v),.036,black,5)
    b(s*1.448,2.22,-3.887,.115,.421,.235,iron,.02)
    b(s*1.448,2.22,-3.754,.095,.363,.041,glass)
    t((s*1.43,2.374,-3.917),(s*1.263,2.644,-3.877),.034,rust,5)

# Mesh data is shared between preview instances and the exported mobile asset.
assets={}
def pack(part):
    obj=part.finish();mesh=obj.data;body=bytearray(struct.pack('<HH',len(mesh.vertices),len(mesh.polygons)))
    for v in mesh.vertices:
        x,y,z=v.co
        body.extend(struct.pack('<hhh',round(1000*x),round(1000*z),round(-1000*y)))
    for f in mesh.polygons:
        a,b,c,*d=f.vertices
        body.extend(struct.pack('<HHHHB',a,b,c,d[0] if d else c,f.material_index))
    assets[part.title]=base64.b64encode(body).decode()
    return obj

st=pack(base);arc=pack(sector);seat=pack(car);coach=pack(bus)
coach.location=vec((0,0,7))
for j in range(24):
    a=j*tau/24
    for obj,pos,theta in [(arc,(0,H,0),-a),(seat,pt(j,15.68,0),0)]:
        o=obj if j==0 else bpy.data.objects.new(obj.name,obj.data)
        if j: bpy.context.collection.objects.link(o)
        o.location=vec(pos if obj==arc else (pos[0],H+pos[1],0));o.rotation_euler[1]=theta
if '--' in sys.argv:
    out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Pripyat.blend'))
    bpy.ops.export_scene.gltf(filepath=str(out/'Pripyat.glb'),export_format='GLB',export_animations=False)
(root/'zone-kit.js').write_text('// Generated from tools/zone_models.py with Blender. Local, offline asset pack.\nwindow.ZoneKit='+json.dumps([slots,assets],separators=(',',':'))+';\n',encoding='utf8')
print('Baked',[(k,len(v)) for k,v in assets.items()])
